import type { Command } from "@commander-js/extra-typings";
import { readdir, readFile, rm } from "node:fs/promises";
import { isAbsolute, join, relative, resolve, sep } from "node:path";
import { z } from "zod";
import { findWorkspaceRoot } from "./workspaceRoot";

const manifest = z.object({
  name: z.string().trim().min(1),
  version: z.string().trim().min(1),
  license: z.string().min(1),
});

const notice = async (root: string) => {
  const result = manifest.safeParse(
    await Bun.file(join(root, "package.json")).json(),
  );
  if (!result.success) {
    throw new Error(
      `Invalid package metadata in ${root}: ${result.error.message}`,
    );
  }
  const { name, version, license } = result.data;
  if (license !== "MIT" && license !== "ISC") {
    throw new Error(
      `${name} ${version} has a disallowed license (${license}). Expected MIT or ISC.`,
    );
  }
  const files = (await readdir(root)).sort();
  const licenses = files.filter((file) =>
    /^(licen[cs]e|copying)([.-].+)?$/i.test(file),
  );
  if (!licenses.length) {
    throw new Error(`Missing license text for ${name} ${version}`);
  }
  const texts = [];
  for (const file of [
    ...licenses,
    ...files.filter((file) => /^notice([.-].+)?$/i.test(file)),
  ]) {
    const text = new TextDecoder("utf-8", { fatal: true }).decode(
      await readFile(join(root, file)),
    );
    if (!text.trim()) throw new Error(`Empty ${file} for ${name} ${version}`);
    texts.push(text);
  }
  return `-----\n${name} ${version} (${license})\n\n${texts.join("\n")}\n`;
};

export const collectLicenses = async (inputs: string[], workspace: string) => {
  const roots = new Set<string>();
  for (const input of inputs) {
    // Use the innermost installed package, even with isolated installs and
    // subpath manifests (e.g. zod/v4/package.json).
    const parts = resolve(input).split(sep);
    const index = parts.lastIndexOf("node_modules");
    if (index === -1) {
      const local = relative(workspace, resolve(input));
      if (isAbsolute(local) || local.startsWith(`..${sep}`)) {
        throw new Error(`Cannot determine package for ${input}`);
      }
      continue;
    }
    const end = index + (parts[index + 1]?.startsWith("@") ? 3 : 2);
    roots.add(parts.slice(0, end).join(sep));
  }
  const notices = new Set<string>();
  for (const root of roots) notices.add(await notice(root));
  return [...notices].join("\n");
};

export const buildUi = async () => {
  const licensePath = "installer_resources/license.txt";
  await rm(licensePath, { force: true });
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
  );
  await rm("dist", { recursive: true, force: true });
  for (const output of result.outputs)
    await Bun.write(join("dist", output.path), output);
  await Bun.write(licensePath, licenses);
};

export const addBuildUiCommand = (command: Command) =>
  command
    .command("build-ui")
    .description("Build the plug-in UI and installer license file")
    .action(buildUi);
