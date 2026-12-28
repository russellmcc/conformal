import { expect, test } from "bun:test";
import { join } from "node:path";
import { withDir } from "tmp-promise";
import { collectLicenses } from "./uiLicenses";

test("preserves complete notices for nested, scoped and isolated packages", async () => {
  await withDir(
    async ({ path }) => {
      await Bun.write(join(path, "package.json"), "{}");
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
      expect(await collectLicenses(inputs, path, ["MIT", "ISC"])).toBe(
        "-----\n@scope/pkg 1.0.0 (ISC)\n\nFirst copyright\n\nFull terms\n\nAttribution\n\n-----\npkg 2.0.0 (MIT)\n\nSecond copyright\r\nMore terms\n",
      );
    },
    { unsafeCleanup: true },
  );
});

test("only exempts workspace code, including with broad workspace patterns", async () => {
  await withDir(
    async ({ path }) => {
      await Bun.write(join(path, "package.json"), '{"workspaces":["web/**"]}');
      const ui = join(path, "web/ui");
      await Bun.write(join(ui, "package.json"), '{"name":"ui","private":true}');
      const source = join(ui, "src/main.ts");
      expect(await collectLicenses([source], path, ["MIT"])).toBe("");
      const dependency = join(ui, "node_modules/pkg");
      const inputs = [source, join(dependency, "index.js")];
      await expect(collectLicenses(inputs, path, ["MIT"])).rejects.toThrow(
        "Cannot determine package",
      );
      await Bun.write(
        join(dependency, "package.json"),
        '{"name":"pkg","version":"1.0.0","license":"GPL-3.0-only"}',
      );
      await expect(collectLicenses(inputs, path, ["MIT"])).rejects.toThrow(
        "disallowed license",
      );
    },
    { unsafeCleanup: true },
  );
});

test("rejects missing metadata, missing files and blank license text", async () => {
  await withDir(
    async ({ path }) => {
      await Bun.write(join(path, "package.json"), "{}");
      const root = join(path, "node_modules/pkg");
      const check = () =>
        collectLicenses([join(root, "index.js")], path, ["MIT"]);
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
