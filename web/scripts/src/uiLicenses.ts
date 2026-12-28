import { readdir, readFile } from "node:fs/promises";
import {
  basename,
  dirname,
  join,
  matchesGlob,
  relative,
  resolve,
  sep,
} from "node:path";
import { z } from "zod";

const workspaceManifest = z.object({
  workspaces: z.array(z.string()).default([]),
});

const manifest = z.object({
  name: z.string().trim().min(1),
  version: z.string().trim().min(1),
  license: z.string().min(1),
});

const readNotice = async (root: string, pkg: z.infer<typeof manifest>) => {
  const { name, version, license } = pkg;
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

// Subpaths like zod/v4 have a package.json for module resolution only.
const isSubpathManifest = (data: unknown) =>
  typeof data === "object" &&
  data !== null &&
  ("type" in data || "main" in data || "exports" in data) &&
  !("name" in data || "version" in data || "license" in data);

// Follow resolved inputs to their package manifests, including symlink targets.
// Once a directory has been checked, every file beneath it shares that result
// unless a closer manifest was found first.
const findPackages = async (inputs: string[], workspace: string) => {
  const { workspaces } = workspaceManifest.parse(
    await Bun.file(join(workspace, "package.json")).json(),
  );
  const isWorkspace = (dir: string) => {
    const local = relative(workspace, dir);
    // Broad workspace patterns must never exempt installed dependencies.
    if (local.split(sep).includes("node_modules")) return false;
    return workspaces.some((pattern) => matchesGlob(local, pattern));
  };
  const seen = new Set([workspace]);
  const packages = new Map<string, z.infer<typeof manifest>>();

  const visit = async (dir: string): Promise<void> => {
    if (seen.has(dir)) return;
    // Don't silently attribute a broken installation to its parent.
    if (basename(dir) === "node_modules" || dir === dirname(dir)) {
      throw new Error(`Cannot determine package at ${dir}`);
    }
    seen.add(dir);
    const file = Bun.file(join(dir, "package.json"));
    if (!(await file.exists())) return visit(dirname(dir));
    if (isWorkspace(dir)) return;

    const data: unknown = await file.json();
    if (isSubpathManifest(data)) return visit(dirname(dir));
    const parsed = manifest.safeParse(data);
    if (!parsed.success) {
      throw new Error(
        `Invalid package metadata in ${dir}: ${parsed.error.message}`,
      );
    }
    packages.set(dir, parsed.data);
  };

  for (const input of inputs) await visit(dirname(resolve(input)));
  return packages;
};

export const collectLicenses = async (
  inputs: string[],
  workspace: string,
  allowed: readonly string[],
) => {
  const packages = await findPackages(inputs, workspace);
  const notices = new Set<string>();
  for (const [root, pkg] of packages) {
    if (!allowed.includes(pkg.license)) {
      throw new Error(
        `${pkg.name} ${pkg.version} has a disallowed license (${pkg.license}). Allowed licenses in bundle.json: ${allowed.join(", ")}.`,
      );
    }
    notices.add(await readNotice(root, pkg));
  }
  return [...notices].join("\n");
};
