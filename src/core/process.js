import process from "node:process";
import path from "node:path";
import { spawn } from "node:child_process";

import * as p from "@clack/prompts";
import pc from "picocolors";

import {
  COMMAND_TIMEOUT_MS,
} from "./constants.js";
import { runtimeState } from "./state.js";
import { removeIfExists } from "./files.js";

function detectPackageManager() {
  const ua = process.env.npm_config_user_agent || "";
  if (ua.startsWith("pnpm")) return "pnpm";
  if (ua.startsWith("yarn")) return "yarn";
  if (ua.startsWith("bun")) return "bun";
  return "npm";
}

function executableFor(manager) {
  if (process.platform !== "win32") return manager;
  if (manager === "npm") return "npm.cmd";
  if (manager === "pnpm") return "pnpm.cmd";
  if (manager === "yarn") return "yarn.cmd";
  return "bun.exe";
}

function npxExecutable() {
  return process.platform === "win32" ? "npx.cmd" : "npx";
}

function localBinPath(projectPath, name) {
  const binName = process.platform === "win32" ? `${name}.cmd` : name;
  return path.join(projectPath, "node_modules", ".bin", binName);
}

function quoteWindowsArg(value) {
  const text = String(value);
  if (/^[A-Za-z0-9_./:@=+,-]+$/.test(text)) return text;
  return `"${text.replace(/(\\*)"/g, "$1$1\"").replace(/(\\+)$/g, "$1$1")}"`;
}

function commandSpec(command, args) {
  if (process.platform !== "win32") {
    return { command, args, shell: false };
  }

  const line = [command, ...args].map(quoteWindowsArg).join(" ");

  return {
    command: process.env.ComSpec || "cmd.exe",
    args: ["/d", "/s", "/c", line],
    shell: false,
  };
}

function elapsed(ms) {
  const totalSeconds = Math.max(0, Math.floor(ms / 1000));
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

function pathRewritesFor(config) {
  if (!config.finalProjectPath || !config.stagingRoot) return [];

  const pairs = [
    [config.projectPath, config.finalProjectPath],
    [config.stagingRoot, path.dirname(config.finalProjectPath)],
  ];

  const withSlashVariant = [];
  for (const [from, to] of pairs) {
    withSlashVariant.push([from, to]);
    const fromSlash = from.split(path.sep).join("/");
    if (fromSlash !== from) {
      withSlashVariant.push([
        fromSlash,
        to.split(path.sep).join("/"),
      ]);
    }
  }

  return withSlashVariant.sort((a, b) => b[0].length - a[0].length);
}

function applyPathRewrites(text, rewrites) {
  if (!rewrites || !rewrites.length) return text;

  let result = text;
  for (const [from, to] of rewrites) {
    if (!from) continue;
    result = result.split(from).join(to);
  }
  return result;
}

async function killTree(pid) {
  if (!pid) return;

  if (process.platform === "win32") {
    await new Promise((resolve) => {
      const killer = spawn(
        "taskkill.exe",
        ["/PID", String(pid), "/T", "/F"],
        { windowsHide: true, stdio: "ignore" },
      );
      killer.once("close", resolve);
      killer.once("error", resolve);
    });
    return;
  }

  try {
    process.kill(pid, "SIGTERM");
  } catch {
    return;
  }

  await new Promise((resolve) => {
    setTimeout(() => {
      try {
        process.kill(pid, "SIGKILL");
      } catch {}
      resolve();
    }, 1000);
  });
}

async function runCommand(command, args, options = {}) {
  const {
    cwd,
    timeoutMs = COMMAND_TIMEOUT_MS,
    label = command,
    onOutput,
    pathRewrite,
  } = options;

  return await new Promise((resolve, reject) => {
    const spec = commandSpec(command, args);
    const startedAt = Date.now();
    const child = spawn(spec.command, spec.args, {
      cwd,
      shell: spec.shell,
      windowsHide: true,
      windowsVerbatimArguments: process.platform === "win32",
      env: {
        ...process.env,
        NEXT_TELEMETRY_DISABLED: "1",
      },
      stdio: ["inherit", "pipe", "pipe"],
    });

    runtimeState.activeChild = child;
    runtimeState.activePid = child.pid;

    let stdout = "";
    let stderr = "";
    let settled = false;
    let timer = null;

    function finish(fn, value) {
      if (settled) return;
      settled = true;
      if (timer) clearTimeout(timer);
      if (runtimeState.activeChild === child) {
        runtimeState.activeChild = null;
        runtimeState.activePid = null;
      }
      fn(value);
    }

    child.stdout?.on("data", (chunk) => {
      const text = applyPathRewrites(chunk.toString(), pathRewrite);
      stdout += text;
      onOutput?.(text, "stdout");
      process.stdout.write(text);
    });

    child.stderr?.on("data", (chunk) => {
      const text = applyPathRewrites(chunk.toString(), pathRewrite);
      stderr += text;
      onOutput?.(text, "stderr");
      process.stderr.write(text);
    });

    child.once("error", (error) => {
      const detail = new Error(
        `${label} could not start.
Command: ${spec.command} ${spec.args.join(" ")}
${error.message}`,
      );
      detail.cause = error;
      finish(reject, detail);
    });

    child.once("close", (code, signal) => {
      finish(resolve, {
        code,
        signal,
        stdout,
        stderr,
        elapsedMs: Date.now() - startedAt,
      });
    });

    timer = setTimeout(async () => {
      const pid = child.pid;
      await killTree(pid);
      finish(
        reject,
        new Error(`${label} timed out after ${elapsed(timeoutMs)}.`),
      );
    }, timeoutMs);
  });
}

async function cancelActiveProcess() {
  if (!runtimeState.activePid) return;
  const pid = runtimeState.activePid;
  runtimeState.activeChild = null;
  runtimeState.activePid = null;
  await killTree(pid);
}

async function handleSignal() {
  if (runtimeState.cancelling) return;
  runtimeState.cancelling = true;
  p.cancel("Setup cancelled. Stopping active processes...");
  await cancelActiveProcess();
  if (runtimeState.activeStagingRoot) {
    await removeIfExists(runtimeState.activeStagingRoot);
  } else if (runtimeState.activeProjectPath) {
    await removeIfExists(runtimeState.activeProjectPath);
  }
  process.exit(130);
}

function installSignalHandlers() {
  process.on("SIGINT", handleSignal);
  process.on("SIGTERM", handleSignal);
}

function cancelled(value) {
  if (p.isCancel(value)) {
    void handleSignal();
  }
  return value;
}

function warn(message) {
  console.log(pc.yellow(`⚠ ${message}`));
}

export {
  detectPackageManager,
  executableFor,
  npxExecutable,
  localBinPath,
  elapsed,
  pathRewritesFor,
  runCommand,
  cancelActiveProcess,
  installSignalHandlers,
  cancelled,
  warn,
};
