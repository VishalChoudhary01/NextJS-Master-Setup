import * as p from "@clack/prompts";

import { INSTALL_TIMEOUT_MS, COMMAND_TIMEOUT_MS, HEARTBEAT_MS, QUIET_WARNING_MS } from "../core/constants.js";
import { formatPackageList, COLORS } from "../cli/ui.js";
import { executableFor, elapsed, pathRewritesFor, runCommand, warn } from "../core/process.js";
import { verifyInstalledPackages } from "../validation/integrity.js";

function printInstallPlan(config, manifest, versions) {
  const total =
    manifest.dependencies.length + manifest.devDependencies.length;

  p.log.step(
    COLORS.label(
      `${COLORS.phase("Installing")} ${total} selected package${total === 1 ? "" : "s"}`,
    ),
  );

  console.log(
    `${COLORS.label(COLORS.package("Dependencies"))}\n${formatPackageList(
      manifest.dependencies,
      versions,
    )}\n`,
  );
  console.log(
    `${COLORS.label(COLORS.package("Dev dependencies"))}\n${formatPackageList(
      manifest.devDependencies,
      versions,
    )}\n`,
  );
  console.log(
    COLORS.muted(
      `Using ${config.packageManager}. One install pass. Maximum wait: ${elapsed(INSTALL_TIMEOUT_MS)}.`,
    ),
  );
}

async function installProject(config, prepared) {
  const { manifest, versions } = prepared;
  printInstallPlan(config, manifest, versions);

  if (manifest.dependencies.length + manifest.devDependencies.length === 0) {
    p.log.info("No optional packages selected. Installing the base Next.js dependencies.");
  }

  const manager = executableFor(config.packageManager);
  const installArgs =
    config.packageManager === "npm"
      ? [
          "install",
          "--no-audit",
          "--no-fund",
          "--fetch-timeout=30000",
          "--fetch-retries=2",
          "--fetch-retry-mintimeout=1000",
          "--fetch-retry-maxtimeout=10000",
        ]
      : ["install"];

  const started = Date.now();
  let lastOutputAt = started;
  let quietWarningShown = false;

  p.log.info(
    COLORS.muted(
      "Package-manager output is shown directly below. Quiet installs report elapsed time instead of appearing frozen.",
    ),
  );

  const heartbeat = setInterval(() => {
    const now = Date.now();
    p.log.info(
      COLORS.muted(
        `Installing... ${elapsed(now - started)} elapsed.`,
      ),
    );

    if (
      !quietWarningShown &&
      now - lastOutputAt >= QUIET_WARNING_MS
    ) {
      quietWarningShown = true;
      warn(
        `No package-manager output for ${elapsed(
          now - lastOutputAt,
        )}. The process is still running; slow network access, registry delays, or a lifecycle script can cause this.`,
      );
    }
  }, HEARTBEAT_MS);

  try {
    const result = await runCommand(
      manager,
      installArgs,
      {
        cwd: config.projectPath,
        timeoutMs: INSTALL_TIMEOUT_MS,
        label: "Package installation",
        pathRewrite: pathRewritesFor(config),
        onOutput: () => {
          lastOutputAt = Date.now();
          quietWarningShown = false;
        },
      },
    );

    lastOutputAt = Date.now();

    if (result.code !== 0) {
      throw new Error(
        [
          "Package installation failed.",
          "",
          `Package manager: ${config.packageManager}`,
          `Command: ${manager} ${installArgs.join(" ")}`,
          `Elapsed: ${elapsed(result.elapsedMs)}`,
          "",
          "Possible causes:",
          "- a slow or blocked internet connection",
          "- npm registry/proxy/VPN/firewall issues",
          "- a package lifecycle script failing",
          "- a peer-dependency conflict",
          "",
          "The original package-manager output appears above.",
        ].join("\n"),
      );
    }

    await verifyInstalledPackages(
      config,
      manifest,
    );

    p.log.success(
      COLORS.success(
        `Package installation completed in ${elapsed(result.elapsedMs)}.`,
      ),
    );
  } catch (error) {
    throw error;
  } finally {
    clearInterval(heartbeat);
  }
}

export { installProject, printInstallPlan };
