import { expect, test } from "bun:test";
import { withDir } from "tmp-promise";
import getBundleData from "./bundleData";

test("release tags override the bundle version for one build", async () => {
  await withDir(
    async ({ path }) => {
      const bundle = {
        rustPackage: "test_vst",
        name: "Test",
        vendor: "Example",
        id: "com.example.test",
        sig: "Test",
        version: "0.0.0",
      };
      await Bun.write(`${path}/bundle.json`, JSON.stringify(bundle));
      for (const version of ["1.2.3", "v1.2.3", "v1.2.3-beta.1+build"]) {
        expect(await getBundleData(path, version)).toEqual({
          ...bundle,
          version: "1.2.3",
        });
      }
      await expect(getBundleData(path, "v1.2")).rejects.toThrow(
        "Invalid plug-in version",
      );
      expect(await getBundleData(path)).toEqual(bundle);
    },
    { unsafeCleanup: true },
  );
});
