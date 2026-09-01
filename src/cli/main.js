import process from "node:process";

import * as p from "@clack/prompts";
import pc from "picocolors";

import { VERSION } from "../core/constants.js";
import { runtimeState } from "../core/state.js";
import { exists, removeIfExists } from "../core/files.js";
import { cancelActiveProcess, installSignalHandlers } from "../core/process.js";
import { collectConfig } from "../wizard/index.js";
import { preflightConfig, capabilitySummary } from "./summary.js";
import { createNextProject } from "../generator/scaffold.js";
import { preparePackageJson } from "../generator/package-json.js";
import { writeArchitecture } from "../generator/architecture.js";
import { installProject } from "../generator/install.js";
import { createStagingProject, moveDirectory } from "../generator/staging.js";
import { runValidation } from "../validation/pipeline.js";

async function main() {
  const argv = process.argv.slice(2);

  if (argv.includes("--version")) {
    console.log(VERSION);
    return;
  }

  if (argv.includes("--help") || argv.includes("-h")) {
    console.log(
      `nextjs-master-setup ${VERSION}

Usage:
  npx nextjs-master-setup@latest [project-name]
  npx nextjs-master-setup@latest [project-name] --js
  npx nextjs-master-setup@latest [project-name] --ts
  npx nextjs-master-setup@latest [project-name] --yes

Environment:
  NEXTJS_MASTER_SETUP_INSTALL_TIMEOUT_MS
  NEXTJS_MASTER_SETUP_COMMAND_TIMEOUT_MS
`,
    );
    return;
  }

  const projectArg = argv.find(
    (arg) => !arg.startsWith("-"),
  );

  const config = await collectConfig(
    projectArg,
    argv,
  );

  preflightConfig(config);

  const finalProjectPath =
    config.projectPath;

  if (await exists(finalProjectPath)) {
    throw new Error(
      `Directory already exists: ${finalProjectPath}`,
    );
  }

  const staging = await createStagingProject(
    config,
  );

  runtimeState.activeProjectPath = staging.stagingProjectPath;
  runtimeState.activeStagingRoot = staging.stagingRoot;

  const stagedConfig = {
    ...config,
    projectPath:
      staging.stagingProjectPath,
    finalProjectPath,
    stagingRoot:
      staging.stagingRoot,
  };

  p.intro(
    pc.white(
      pc.bold(
        `nextjs-master-setup ${VERSION}`,
      ),
    ),
  );

  const stylingSummary =
    config.styling === "tailwind"
      ? `Tailwind CSS v4${config.useShadcn ? " • shadcn/ui" : ""}`
      : "Global CSS";

  p.log.info(
    `${config.packageManager} • ${
      config.language === "ts"
        ? "TypeScript"
        : "JavaScript"
    } • ${stylingSummary}`,
  );

  p.log.info(
    pc.dim(
      `Selected capabilities: ${
        capabilitySummary(
          config,
        ).join(", ") ||
        "base Next.js only"
      }`,
    ),
  );

  let validated = false;

  try {
    await createNextProject(
      stagedConfig,
    );

    const prepared =
      await preparePackageJson(
        stagedConfig,
      );

    p.log.step(
      pc.cyan(
        "Generating conditional architecture in a staging project...",
      ),
    );

    await writeArchitecture(
      stagedConfig,
      prepared.versions,
    );

    await installProject(
      stagedConfig,
      prepared,
    );

    await runValidation(
      stagedConfig,
    );

    validated = true;

    p.log.step(
      "Promoting validated project...",
    );

    await moveDirectory(
      stagedConfig.projectPath,
      finalProjectPath,
    );

    stagedConfig.projectPath =
      finalProjectPath;

    await removeIfExists(
      stagedConfig.stagingRoot,
    );
    runtimeState.activeProjectPath = null;
    runtimeState.activeStagingRoot = null;

    p.outro(
      pc.green(
        `Created and validated ${config.projectName}.

  cd ${config.projectName}
  ${
    config.packageManager === "npm"
      ? "npm run dev"
      : `${config.packageManager} dev`
  }`,
      ),
    );
  } catch (error) {
    if (validated) {
      // Generation, install, build, typecheck and lint all already
      // succeeded -- only the final move into the requested destination
      // failed (moveDirectory already retried several times before
      // reaching here). The staged project is complete and valid, so it
      // must never be deleted; deleting it here would destroy fully
      // working output over what is almost always a transient
      // filesystem issue (e.g. a brief Windows file lock).
      runtimeState.activeProjectPath = null;
      runtimeState.activeStagingRoot = null;

      if (runtimeState.cancelling) return;

      console.error();
      console.error(
        pc.yellow(
          "nextjs-master-setup: project generated and validated, but could not be moved automatically",
        ),
      );
      console.error();
      console.error(
        error instanceof Error
          ? error.message
          : String(error),
      );
      console.error();
      console.error(
        `Your project was fully generated, installed, built, and validated. Nothing was lost -- it is sitting here:`,
      );
      console.error(
        `  ${stagedConfig.projectPath}`,
      );
      console.error();
      console.error(
        `Move it to the intended location yourself, e.g.:`,
      );
      console.error(
        process.platform === "win32"
          ? `  move "${stagedConfig.projectPath}" "${finalProjectPath}"`
          : `  mv "${stagedConfig.projectPath}" "${finalProjectPath}"`,
      );
      process.exitCode = 1;
      return;
    }

    await removeIfExists(
      stagedConfig.stagingRoot,
    );
    runtimeState.activeProjectPath = null;
    runtimeState.activeStagingRoot = null;

    if (runtimeState.cancelling) return;

    console.error();
    console.error(
      pc.red(
        "nextjs-master-setup failed",
      ),
    );
    console.error();
    console.error(
      error instanceof Error
        ? error.message
        : String(error),
    );
    console.error();
    console.error(
      pc.yellow(
        "The validated project was not promoted because generation did not finish successfully.",
      ),
    );
    process.exitCode = 1;
  }
}

async function runCli() {
  installSignalHandlers();
  return main();
}

export { main, runCli };
