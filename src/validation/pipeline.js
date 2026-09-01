import * as p from "@clack/prompts";
import pc from "picocolors";

import { COMMAND_TIMEOUT_MS } from "../core/constants.js";
import { executableFor, localBinPath, pathRewritesFor, runCommand } from "../core/process.js";
import { validateGeneratedFiles } from "./integrity.js";

async function runValidation(config) {
  p.log.step("Validating generated project integrity...");
  await validateGeneratedFiles(config);
  p.log.success(
    pc.green("Generated files and imports passed integrity checks."),
  );

  p.log.step("Building generated Next.js project...");
  const buildArgs = ["run", "build"];
  const build = await runCommand(
    executableFor(config.packageManager),
    buildArgs,
    {
      cwd: config.projectPath,
      timeoutMs: COMMAND_TIMEOUT_MS,
      label: "Next.js build",
      pathRewrite: pathRewritesFor(config),
    },
  );

  if (build.code !== 0) {
    throw new Error(
      `Generated Next.js build failed with exit code ${build.code ?? "unknown"}.`,
    );
  }

  p.log.success(pc.green("Next.js build passed."));

  if (config.language === "ts") {
    p.log.step("Running TypeScript type checking...");
    const typecheck = await runCommand(
      executableFor(config.packageManager),
      ["run", "typecheck"],
      {
        cwd: config.projectPath,
        timeoutMs: COMMAND_TIMEOUT_MS,
        label: "TypeScript type checking",
        pathRewrite: pathRewritesFor(config),
      },
    );

    if (typecheck.code !== 0) {
      throw new Error(
        `TypeScript type checking failed with exit code ${typecheck.code ?? "unknown"}.`,
      );
    }

    p.log.success(pc.green("TypeScript type checking passed."));
  }

  if (config.codeQuality === "eslint") {
    p.log.step("Running ESLint...");
    const args = ["run", "lint"];
    const lint = await runCommand(
      executableFor(config.packageManager),
      args,
      {
        cwd: config.projectPath,
        timeoutMs: COMMAND_TIMEOUT_MS,
        label: "ESLint",
        pathRewrite: pathRewritesFor(config),
      },
    );
    if (lint.code !== 0) {
      throw new Error(
        `ESLint failed with exit code ${lint.code ?? "unknown"}.`,
      );
    }
    p.log.success(pc.green("ESLint passed."));
  }

  if (config.codeQuality === "biome") {
    p.log.step("Applying Biome formatting and safe fixes...");
    const biomeBin = localBinPath(config.projectPath, "biome");
    const fix = await runCommand(
      biomeBin,
      ["check", "--write", "--unsafe", "."],
      {
        cwd: config.projectPath,
        timeoutMs: COMMAND_TIMEOUT_MS,
        label: "Biome auto-fix",
        pathRewrite: pathRewritesFor(config),
      },
    );
    // biome check --write exits non-zero if any diagnostic remains after
    // fixing (e.g. something genuinely unfixable); that case is caught by
    // the read-only gate below, so a non-zero exit here is not fatal on
    // its own.
    void fix;

    p.log.step("Running Biome...");
    const args = ["run", "lint"];
    const lint = await runCommand(
      executableFor(config.packageManager),
      args,
      {
        cwd: config.projectPath,
        timeoutMs: COMMAND_TIMEOUT_MS,
        label: "Biome",
        pathRewrite: pathRewritesFor(config),
      },
    );
    if (lint.code !== 0) {
      throw new Error(
        `Biome failed with exit code ${lint.code ?? "unknown"}.`,
      );
    }
    p.log.success(pc.green("Biome passed."));
  }
}


export { runValidation };
