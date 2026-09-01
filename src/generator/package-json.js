import path from "node:path";
import { promises as fs } from "node:fs";

import { MANAGED_PACKAGES } from "../core/constants.js";
import { removeIfExists } from "../core/files.js";
import { resolveVersions } from "../packages/registry.js";
import { dependencyNames } from "../packages/manifest.js";
import { COLORS, startSpinner, stopSpinner } from "../cli/ui.js";

async function preparePackageJson(config) {
  const file = path.join(
    config.projectPath,
    "package.json",
  );
  const packageJson = JSON.parse(
    await fs.readFile(file, "utf8"),
  );

  for (const packageName of MANAGED_PACKAGES) {
    delete packageJson.dependencies?.[packageName];
    delete packageJson.devDependencies?.[packageName];
  }

  for (const lock of [
    "package-lock.json",
    "pnpm-lock.yaml",
    "yarn.lock",
    "bun.lock",
    "bun.lockb",
  ]) {
    await removeIfExists(
      path.join(config.projectPath, lock),
    );
  }

  if (config.styling === "global-css") {
    await removeIfExists(
      path.join(config.projectPath, "postcss.config.mjs"),
    );
    await removeIfExists(
      path.join(config.projectPath, "postcss.config.js"),
    );
  }

  if (config.codeQuality !== "eslint") {
    await removeIfExists(
      path.join(config.projectPath, "eslint.config.mjs"),
    );
    await removeIfExists(
      path.join(config.projectPath, "eslint.config.js"),
    );
  }

  if (config.codeQuality !== "biome") {
    await removeIfExists(
      path.join(config.projectPath, "biome.json"),
    );
  }

  const names = dependencyNames(config);
  const all = [
    ...names.dependencies,
    ...names.devDependencies,
  ];

  const spinner = startSpinner(
    COLORS.phase("Resolving selected package versions from npm..."),
  );

  let versions;
  try {
    versions = await resolveVersions(all);
    stopSpinner(
      spinner,
      COLORS.success(`Resolved ${all.length} package version${all.length === 1 ? "" : "s"}.`),
    );
  } catch (error) {
    stopSpinner(spinner, COLORS.error("Package version resolution failed."));
    throw error;
  }

  packageJson.dependencies ??= {};
  packageJson.devDependencies ??= {};

  for (const name of names.dependencies) {
    packageJson.dependencies[name] = versions[name];
  }

  for (const name of names.devDependencies) {
    packageJson.devDependencies[name] = versions[name];
  }

  packageJson.scripts ??= {};

  if (config.codeQuality === "eslint") {
    packageJson.scripts.lint = "eslint .";
  } else if (config.codeQuality === "biome") {
    packageJson.scripts.lint = "biome check .";
    packageJson.scripts.format = "biome format --write .";
  } else {
    delete packageJson.scripts.lint;
  }

  if (config.language === "ts") {
    packageJson.scripts.typecheck = "tsc --noEmit";
  } else {
    delete packageJson.scripts.typecheck;
  }

  await fs.writeFile(
    file,
    `${JSON.stringify(packageJson, null, 2)}\n`,
    "utf8",
  );

  return { packageJson, manifest: names, versions };
}

export { preparePackageJson };
