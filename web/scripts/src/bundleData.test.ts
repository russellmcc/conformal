import { expect, test } from "bun:test";
import { withDir } from "tmp-promise";
import getBundleData from "./bundleData";

test("a numeric override sets the bundle version for one build", async () => {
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
      expect(await getBundleData(path, "1.2.3")).toEqual({
        ...bundle,
        version: "1.2.3",
      });
      for (const version of ["v1.2.3", "1.2.3-beta.1", "1.2"]) {
        await expect(getBundleData(path, version)).rejects.toThrow(
          "Invalid plug-in version",
        );
      }
      expect(await getBundleData(path)).toEqual(bundle);
    },
    { unsafeCleanup: true },
  );
});
