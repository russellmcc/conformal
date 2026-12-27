import { expect, test } from "bun:test";
import { parseBundleData } from "./bundleData";

const bundle = {
  rustPackage: "test_vst",
  name: "Test",
  vendor: "Example",
  id: "com.example.test",
  sig: "Test",
  version: "0.0.0",
};

test("a version override applies only to the current build", () => {
  expect(parseBundleData(bundle, "1.2.3")).toEqual({
    ...bundle,
    version: "1.2.3",
  });
  expect(parseBundleData(bundle).version).toBe("0.0.0");
});

test("version overrides require three numeric components", () => {
  for (const version of ["v1.2.3", "1.2.3-beta.1", "1.2"]) {
    expect(() => parseBundleData(bundle, version)).toThrow(
      "Invalid plug-in version",
    );
  }
});
