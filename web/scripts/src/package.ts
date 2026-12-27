import runShell from "./runShell";
import getBundleData from "./bundleData";
import { Config, configArgs, parseConfigArg } from "./configArg";
import { createBundle } from "./bundle";
import { createInstaller } from "./installer";
import { createWindowsVstBundle } from "./windowsVstBundle";
import { createWindowsInstaller } from "./windowsInstaller";
import { findWorkspaceRoot } from "./workspaceRoot";
import { Command } from "@commander-js/extra-typings";

/** Must be called from a package. */
export const execute = async (
  config: Config,
  dist: boolean,
  linkToLibrary: boolean,
  adHocSign = false,
  pluginVersion?: string,
) => {
  const packageRoot = process.cwd();
  const workspaceRoot = await findWorkspaceRoot(packageRoot);
  if (dist) {
    config = "release";
  }

  await runShell(["bun", "run", "build"]);
  process.chdir(workspaceRoot);

  const bundleData = await getBundleData(packageRoot, pluginVersion);
  const windows = process.platform === "win32";
  const targets =
    dist && !windows
      ? [
          ["--target", "aarch64-apple-darwin"],
          ["--target", "x86_64-apple-darwin"],
        ]
      : [[]];
  for (const targetArgs of targets) {
    await runShell(
      [
        "bun",
        "run",
        "rust-build",
        ...configArgs(config),
        ...targetArgs,
        "--package",
        bundleData.rustPackage,
      ],
      { env: { ...process.env, CONFORMAL_PLUGIN_VERSION: bundleData.version } },
    );
  }

  const options = { packageRoot, bundleData, config, linkToLibrary };
  if (windows) {
    await createWindowsVstBundle(options);
    if (dist) {
      await createWindowsInstaller({ packageRoot, bundleData });
    }
  } else {
    await createBundle({ ...options, dist });
    if (dist) {
      await createInstaller({ packageRoot, bundleData, adHocSign });
    }
  }
};

export const addPackageCommand = (command: Command) => {
  command
    .command("package")
    .description("Package a plug-in")
    .option(
      "-d, --dist",
      "Whether to create a distributable package, including an installer",
    )
    .option(
      "--ad-hoc-sign",
      "When creating a distributable package, use ad-hoc codesigning (no certs or notarization; for local use only). This only applied to macOS, conformal installers are always unsigned.",
    )
    .option(
      "--plugin-version <version>",
      "Override bundle.json with a semantic version or release tag (e.g. v1.2.3)",
    )
    .option("--release", "Build with optimizations")
    .action(async (options) => {
      const { dist, release, adHocSign } = options;
      if (adHocSign && !dist) {
        throw new Error(
          "Ad-hoc signing is only relevant when creating a distributable package",
        );
      }
      await execute(
        parseConfigArg(release),
        dist ?? false,
        !dist,
        adHocSign ?? false,
        options.pluginVersion,
      );
    });
};
