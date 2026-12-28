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

const packageNameRegex =
  /^(@[a-z0-9-~][a-z0-9-._~]*\/)?[a-z0-9-~][a-z0-9-._~]*$/;

const workspaceManifest = z.object({
  workspaces: z.array(z.string()).default([]),
});

const dependencyManifestSchema = z.object({
  name: z.string().trim().min(1),
  version: z.string().trim().min(1),
  license: z.string().min(1),
});

const readNotice = async (
  root: string,
  pkg: z.infer<typeof dependencyManifestSchema>,
) => {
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

const packageCandidateSchema = z.union([
  z.object({
    name: z.string().regex(packageNameRegex),
    version: z.string().min(1),
  }),
  z.object({ license: z.string().min(1) }),
  z.object({ licenses: z.array(z.unknown()).min(1) }),
]);

export const parseDependencyManifest = (data: unknown, dir: string) => {
  if (!packageCandidateSchema.safeParse(data).success) return undefined;

  const parsed = dependencyManifestSchema.safeParse(data);
  if (!parsed.success) {
    throw new Error(
      `Invalid package metadata in ${dir}: ${parsed.error.message}`,
    );
  }
  return parsed.data;
};

const findPackages = async (inputs: string[], workspace: string) => {
  const { workspaces: workspacePackages } = workspaceManifest.parse(
    await Bun.file(join(workspace, "package.json")).json(),
  );
  const isWorkspacePackage = (dir: string) => {
    const thisPackage = relative(workspace, dir);
    if (thisPackage.split(sep).includes("node_modules")) return false;
    return workspacePackages.some((workspacePackage) =>
      matchesGlob(thisPackage, workspacePackage),
    );
  };
  const seen = new Set([workspace]);
  const packages = new Map<string, z.infer<typeof dependencyManifestSchema>>();

  const visit = async (dir: string): Promise<void> => {
    if (seen.has(dir)) return;
    if (basename(dir) === "node_modules" || dir === dirname(dir)) {
      throw new Error(`Cannot determine package at ${dir}`);
    }
    seen.add(dir);
    const file = Bun.file(join(dir, "package.json"));
    if (!(await file.exists())) return visit(dirname(dir));
    if (isWorkspacePackage(dir)) return;

    const pkg = parseDependencyManifest(await file.json(), dir);
    if (!pkg) return visit(dirname(dir));
    packages.set(dir, pkg);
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
