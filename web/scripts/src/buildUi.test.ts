import { expect, test } from "bun:test";
import { join } from "node:path";
import { withDir } from "tmp-promise";
import { collectLicenses } from "./buildUi";

test("preserves complete notices for nested, scoped and isolated packages", async () => {
  await withDir(
    async ({ path }) => {
      const first = join(
        path,
        "node_modules/.bun/pkg@1.0.0/node_modules/@scope/pkg",
      );
      const second = join(first, "node_modules/pkg");
      for (const [root, name, version, license] of [
        [first, "@scope/pkg", "1.0.0", "ISC"],
        [second, "pkg", "2.0.0", "MIT"],
      ] as const) {
        await Bun.write(
          join(root, "package.json"),
          JSON.stringify({ name, version, license }),
        );
      }
      await Bun.write(join(first, "v4/package.json"), '{"type":"module"}');
      await Bun.write(
        join(first, "license"),
        "First copyright\n\nFull terms\n",
      );
      await Bun.write(join(first, "NOTICE.txt"), "Attribution");
      await Bun.write(
        join(second, "LICENSE.md"),
        "Second copyright\r\nMore terms",
      );
      const inputs = [
        join(first, "v4/index.js"),
        join(first, "other.js"),
        join(second, "file.css"),
      ];
      expect(await collectLicenses(inputs, path)).toBe(
        "-----\n@scope/pkg 1.0.0 (ISC)\n\nFirst copyright\n\nFull terms\n\nAttribution\n\n-----\npkg 2.0.0 (MIT)\n\nSecond copyright\r\nMore terms\n",
      );
    },
    { unsafeCleanup: true },
  );
});

test("rejects missing metadata, missing files and blank license text", async () => {
  await withDir(
    async ({ path }) => {
      const root = join(path, "node_modules/pkg");
      const check = () => collectLicenses([join(root, "index.js")], path);
      const meta = { name: "pkg", version: "1.0.0", license: "MIT" };
      for (const field of Object.keys(meta)) {
        await Bun.write(
          join(root, "package.json"),
          JSON.stringify({ ...meta, [field]: undefined }),
        );
        await expect(check()).rejects.toThrow("Invalid package metadata");
      }
      await Bun.write(join(root, "package.json"), JSON.stringify(meta));
      await expect(check()).rejects.toThrow("Missing license text");
      await Bun.write(join(root, "LICENSE"), " \n");
      await expect(check()).rejects.toThrow("Empty LICENSE");
    },
    { unsafeCleanup: true },
  );
});

test("build-ui fails when a transitive dependency has a disallowed license", async () => {
  await withDir(
    async ({ path }) => {
      const build = async () =>
        Bun.$`bun ${join(import.meta.dir, "index.ts")} build-ui`
          .cwd(path)
          .quiet()
          .nothrow();
      await Bun.write(join(path, "bun.lock"), "{}");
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
      await pkg("forbidden", "GPL-3.0-only", 'console.log("forbidden")');
      await pkg("allowed", "MIT", 'import "forbidden";');
      const failed = await build();
      expect(failed.exitCode).not.toBe(0);
      expect(failed.stderr.toString()).toContain(
        "forbidden 1.0.0 has a disallowed license (GPL-3.0-only)",
      );
      expect(await notices.exists()).toBe(false);
    },
    { unsafeCleanup: true },
  );
});
