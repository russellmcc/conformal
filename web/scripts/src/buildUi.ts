import type { Command } from "@commander-js/extra-typings";
import { rm } from "node:fs/promises";
import { join } from "node:path";
import { getBundleData } from "./bundleData";
import { collectLicenses } from "./uiLicenses";
import { findWorkspaceRoot } from "./workspaceRoot";

export const buildUi = async () => {
  const licensePath = "installer_resources/license.txt";
  await rm(licensePath, { force: true });
  const { allowedUiLicenses } = await getBundleData(process.cwd());
  if (!allowedUiLicenses) {
    throw new Error("Set allowedUiLicenses in bundle.json to build the UI.");
  }

  const result = await Bun.build({
    entrypoints: ["./index.html"],
    target: "browser",
    reactCompiler: true,
    minify: true,
    define: { "process.env.NODE_ENV": JSON.stringify("production") },
    metafile: true,
  });
  if (!result.metafile || !Object.keys(result.metafile.inputs).length) {
    throw new Error("Missing UI build metadata");
  }
  // Check every resolved input, including assets and modules that Bun may
  // inline without attributing output bytes to the original file.
  const licenses = await collectLicenses(
    Object.keys(result.metafile.inputs),
    await findWorkspaceRoot(process.cwd()),
    allowedUiLicenses,
  );
  await rm("dist", { recursive: true, force: true });
  for (const output of result.outputs) {
    await Bun.write(join("dist", output.path), output);
  }
  await Bun.write(licensePath, licenses);
};

export const addBuildUiCommand = (command: Command) =>
  command
    .command("build-ui")
    .description("Build the plug-in UI and installer license file")
    .action(buildUi);
