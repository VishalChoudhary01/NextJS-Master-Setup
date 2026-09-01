#!/usr/bin/env node

import process from "node:process";
import { realpathSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { VERSION } from "../src/core/constants.js";
import { collectConfig } from "../src/wizard/index.js";
import { dependencyNames } from "../src/packages/manifest.js";
import { resolveVersions } from "../src/packages/registry.js";
import { validateGeneratedFiles, verifyInstalledPackages } from "../src/validation/integrity.js";
import { writeArchitecture } from "../src/generator/architecture.js";
import { preflightConfig, capabilitySummary } from "../src/cli/summary.js";
import { runCli } from "../src/cli/main.js";

export {
  VERSION,
  collectConfig,
  dependencyNames,
  resolveVersions,
  validateGeneratedFiles,
  verifyInstalledPackages,
  writeArchitecture,
  preflightConfig,
  capabilitySummary,
};

function invokedDirectly() {
  if (!process.argv[1]) return false;

  try {
    return realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url));
  } catch {
    return false;
  }
}

if (invokedDirectly()) {
  runCli().catch(async (error) => {
    console.error("nextjs-master-setup failed");
    console.error(error instanceof Error ? error.message : String(error));
    process.exitCode = 1;
    await Promise.resolve();
  });
}

