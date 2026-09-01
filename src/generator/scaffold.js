import path from "node:path";
import * as p from "@clack/prompts";

import { COMMAND_TIMEOUT_MS } from "../core/constants.js";
import { npxExecutable, pathRewritesFor, runCommand } from "../core/process.js";

async function createNextProject(config) {
  p.log.step("Creating the current Next.js scaffold...");

  const args = [
    "create-next-app@latest",
    config.projectPath,
    config.language === "ts" ? "--ts" : "--js",
    "--app",
    "--src-dir",
    "--import-alias",
    "@/*",
    "--skip-install",
    "--disable-git",
    config.packageManager === "npm"
      ? "--use-npm"
      : `--use-${config.packageManager}`,
    config.styling === "tailwind"
      ? "--tailwind"
      : "--no-tailwind",
    config.codeQuality === "eslint"
      ? "--eslint"
      : "--no-eslint",
    config.useReactCompiler
      ? "--react-compiler"
      : "--no-react-compiler",
    "--no-agents-md",
  ];

  const result = await runCommand(
    npxExecutable(),
    ["--yes", ...args],
    {
      cwd: path.dirname(config.projectPath),
      timeoutMs: COMMAND_TIMEOUT_MS,
      label: "create-next-app",
      pathRewrite: pathRewritesFor(config),
    },
  );

  if (result.code !== 0) {
    throw new Error(
      `create-next-app failed with exit code ${result.code ?? "unknown"}.`,
    );
  }
}


export { createNextProject };
