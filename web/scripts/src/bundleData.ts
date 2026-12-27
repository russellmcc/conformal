import { z } from "zod";
import * as path from "path";

const BundleDataParser = z.object({
  rustPackage: z.string(),
  name: z.string(),
  vendor: z.string(),
  id: z.string(),
  sig: z.string(),
  version: z.string(),
  windowsInstallerBanner: z.string().optional(),
  windowsInstallerDialog: z.string().optional(),
});

export type BundleData = z.infer<typeof BundleDataParser>;

export const getBundleData = async (
  packageRoot: string,
  pluginVersion?: string,
): Promise<BundleData> => {
  const data = await BundleDataParser.parseAsync(
    (await Bun.file(path.join(packageRoot, "bundle.json")).json()) as unknown,
  );
  if (pluginVersion !== undefined) {
    // Installer versions use only the numeric part of a release tag.
    const match = /^v?(\d+\.\d+\.\d+)(?:-[\w.-]+)?(?:\+[\w.-]+)?$/.exec(
      pluginVersion,
    );
    if (!match?.[1]) {
      throw new Error(
        `Invalid plug-in version: ${pluginVersion}. Expected v1.2.3 or 1.2.3.`,
      );
    }
    data.version = match[1];
  }
  return data;
};

export default getBundleData;
