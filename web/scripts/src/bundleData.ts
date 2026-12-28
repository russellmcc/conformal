import { z } from "zod";
import * as path from "path";

const BundleDataParser = z.object({
  rustPackage: z.string(),
  name: z.string(),
  vendor: z.string(),
  id: z.string(),
  sig: z.string(),
  version: z.string(),
  allowedUiLicenses: z.array(z.string().trim().min(1)).min(1).optional(),
  windowsInstallerBanner: z.string().optional(),
  windowsInstallerDialog: z.string().optional(),
});

export type BundleData = z.infer<typeof BundleDataParser>;

export const parseBundleData = (
  input: unknown,
  pluginVersion?: string,
): BundleData => {
  const data = BundleDataParser.parse(input);
  if (pluginVersion !== undefined) {
    if (!/^\d+\.\d+\.\d+$/.test(pluginVersion)) {
      throw new Error(
        `Invalid plug-in version: ${pluginVersion}. Expected 1.2.3.`,
      );
    }
    data.version = pluginVersion;
  }
  return data;
};

export const getBundleData = async (
  packageRoot: string,
  pluginVersion?: string,
): Promise<BundleData> =>
  parseBundleData(
    await Bun.file(path.join(packageRoot, "bundle.json")).json(),
    pluginVersion,
  );

export default getBundleData;
