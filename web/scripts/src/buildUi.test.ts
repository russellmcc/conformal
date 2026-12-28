import { expect, test } from "bun:test";
import { symlink, rename } from "node:fs/promises";
import { join } from "node:path";
import { withDir } from "tmp-promise";

test("build-ui fails when a transitive dependency has a disallowed license", async () => {
  await withDir(
    async ({ path }) => {
      const build = async () =>
        Bun.$`bun ${join(import.meta.dir, "index.ts")} build-ui`
          .cwd(path)
          .quiet()
          .nothrow();
      await Bun.write(join(path, "bun.lock"), "{}");
      await Bun.write(join(path, "package.json"), '{"workspaces":["web/*"]}');
      const configure = async (allowedUiLicenses: string[]) =>
        Bun.write(
          join(path, "bundle.json"),
          JSON.stringify({
            name: "Test",
            vendor: "Example",
            version: "1.0.0",
            id: "test",
            sig: "Test",
            rustPackage: "test_vst",
            allowedUiLicenses,
          }),
        );
      await configure(["MIT"]);
      await Bun.write(
        join(path, "index.html"),
        '<script type="module" src="./index.js"></script>',
      );
      await Bun.write(join(path, "index.js"), 'import "allowed";');
      const pkg = async (name: string, license: string, source: string) => {
        const dir = join(path, "node_modules", name);
        await Bun.write(
          join(dir, "package.json"),
          JSON.stringify({ name, version: "1.0.0", license, main: "index.js" }),
        );
        await Bun.write(join(dir, "index.js"), source);
        await Bun.write(join(dir, "LICENSE"), license + " fixture text");
      };
      await pkg("allowed", "MIT", 'console.log("allowed")');
      const notices = Bun.file(join(path, "installer_resources/license.txt"));
      expect((await build()).exitCode).toBe(0);
      expect(await notices.text()).toBe(
        "-----\nallowed 1.0.0 (MIT)\n\nMIT fixture text\n",
      );
      await configure(["ISC"]);
      expect((await build()).stderr.toString()).toContain(
        "disallowed license (MIT)",
      );
      expect(await notices.exists()).toBe(false);
      await configure(["MIT"]);
      await pkg("forbidden", "GPL-3.0-only", 'console.log("forbidden")');
      await pkg("allowed", "MIT", 'import "forbidden";');
      const failed = await build();
      expect(failed.exitCode).not.toBe(0);
      expect(failed.stderr.toString()).toContain(
        "forbidden 1.0.0 has a disallowed license (GPL-3.0-only)",
      );
      expect(await notices.exists()).toBe(false);

      // A link resolves outside node_modules but still belongs to the dependency.
      const installed = join(path, "node_modules/forbidden");
      const linked = join(path, "linked");
      await rename(installed, linked);
      await symlink(linked, installed, "junction");
      const linkedBuild = await build();
      expect(linkedBuild.exitCode).not.toBe(0);
      expect(linkedBuild.stderr.toString()).toContain(
        "disallowed license (GPL-3.0-only)",
      );
    },
    { unsafeCleanup: true },
  );
});
