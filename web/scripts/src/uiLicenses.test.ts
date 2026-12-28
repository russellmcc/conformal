import { expect, test } from "bun:test";
import { dirname, join, resolve } from "node:path";
import { version } from "zod/package.json";
import { collectLicenses } from "./uiLicenses";

const workspace = resolve(import.meta.dir, "../../..");
const zod = Bun.resolveSync("zod", import.meta.dir);
const subpath = Bun.resolveSync("zod/v4", import.meta.dir);

test("multiple Zod inputs produce one complete notice from the package root", async () => {
  const root = dirname(Bun.resolveSync("zod/package.json", import.meta.dir));
  const text = await Bun.file(join(root, "LICENSE")).text();
  expect(await collectLicenses([subpath, zod], workspace, ["MIT"])).toBe(
    `-----\nzod ${version} (MIT)\n\n${text}\n`,
  );
});

test("a subpath alone still checks the package license", async () => {
  await expect(collectLicenses([subpath], workspace, ["ISC"])).rejects.toThrow(
    "disallowed license (MIT)",
  );
});

test("workspace code is exempt but its installed dependencies are checked", async () => {
  const scoped = Bun.resolveSync(
    "@commander-js/extra-typings",
    import.meta.dir,
  );
  expect(await collectLicenses([import.meta.path], workspace, ["ISC"])).toBe(
    "",
  );
  await expect(
    collectLicenses([import.meta.path, scoped], workspace, ["ISC"]),
  ).rejects.toThrow("@commander-js/extra-typings");
});

test("unresolved installed packages cannot inherit the workspace exemption", async () => {
  const input = join(workspace, "node_modules/missing-fixture/index.js");
  await expect(collectLicenses([input], workspace, ["MIT"])).rejects.toThrow(
    "Cannot determine package",
  );
});
