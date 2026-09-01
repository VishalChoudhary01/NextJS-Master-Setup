import os from "node:os";
import path from "node:path";
import { promises as fs } from "node:fs";

async function createStagingProject(config) {
  const prefix = path.join(
    os.tmpdir(),
    "nextjs-master-setup-",
  );
  const stagingRoot = await fs.mkdtemp(prefix);
  const stagingProjectPath = path.join(
    stagingRoot,
    config.projectName,
  );

  return {
    stagingRoot,
    stagingProjectPath,
  };
}

function isTransientFsError(error) {
  return (
    error?.code === "EBUSY" ||
    error?.code === "EPERM" ||
    error?.code === "EACCES" ||
    error?.code === "ENOTEMPTY" ||
    error?.code === "EXDEV"
  );
}

async function delay(ms) {
  await new Promise((resolve) => setTimeout(resolve, ms));
}

async function moveDirectory(source, destination) {
  await fs.mkdir(path.dirname(destination), {
    recursive: true,
  });

  const backoffMs = [200, 400, 800, 1600, 3200, 3200, 3200];
  let lastError = null;

  for (let attempt = 0; attempt <= backoffMs.length; attempt++) {
    try {
      await fs.rename(source, destination);
      return;
    } catch (error) {
      if (error?.code !== "EXDEV" && !isTransientFsError(error)) {
        throw error;
      }

      // EXDEV (cross-device) is expected and not retried via rename;
      // fall through to the copy+remove strategy immediately. Other
      // transient errors (EBUSY/EPERM/EACCES/ENOTEMPTY) are typically a
      // brief Windows file lock (antivirus scan, an OS handle not yet
      // released right after the build/lint tooling that just ran) and
      // are worth retrying before falling back.
      if (error.code !== "EXDEV" && attempt < backoffMs.length) {
        lastError = error;
        await delay(backoffMs[attempt]);
        continue;
      }
    }

    try {
      await fs.cp(source, destination, { recursive: true });
      await removeWithRetry(source, backoffMs);
      return;
    } catch (error) {
      lastError = error;
      if (attempt >= backoffMs.length || !isTransientFsError(error)) {
        throw error;
      }
      await delay(backoffMs[attempt]);
    }
  }

  throw lastError || new Error(`Could not move ${source} to ${destination}.`);
}

async function removeWithRetry(target, backoffMs) {
  let lastError = null;

  for (let attempt = 0; attempt <= backoffMs.length; attempt++) {
    try {
      await fs.rm(target, { recursive: true, force: true });
      return;
    } catch (error) {
      lastError = error;
      if (attempt >= backoffMs.length || !isTransientFsError(error)) {
        // The destination copy already succeeded at this point (the
        // caller only reaches here after fs.cp resolved), so failing to
        // clean up the staging copy is not fatal to the user's project
        // -- it just leaves a harmless leftover copy in the temp
        // directory. Log and move on rather than losing the promoted
        // project over a cleanup failure.
        return;
      }
      await delay(backoffMs[attempt]);
    }
  }

  void lastError;
}

export { createStagingProject, moveDirectory };
