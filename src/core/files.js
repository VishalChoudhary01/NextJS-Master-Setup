import path from "node:path";
import { promises as fs } from "node:fs";

function ext(language) {
  return language === "ts" ? "ts" : "js";
}

function componentExt(language) {
  return language === "ts" ? "tsx" : "js";
}

function validateProjectName(value) {
  if (!value.trim()) return "Project name is required.";
  if (!/^[a-z0-9][a-z0-9-_]*$/i.test(value)) {
    return "Use letters, numbers, hyphens or underscores.";
  }
  return undefined;
}

function projectPath(name) {
  return path.resolve(process.cwd(), name);
}

async function exists(target) {
  try {
    await fs.access(target);
    return true;
  } catch {
    return false;
  }
}

async function removeIfExists(target) {
  try {
    await fs.rm(target, { recursive: true, force: true });
  } catch {
    // Best effort only.
  }
}

async function write(root, relative, content) {
  const target = path.resolve(root, relative);
  const rootResolved = path.resolve(root);

  if (
    target !== rootResolved &&
    !target.startsWith(`${rootResolved}${path.sep}`)
  ) {
    throw new Error(`Unsafe generated path: ${relative}`);
  }

  await fs.mkdir(path.dirname(target), { recursive: true });
  await fs.writeFile(target, content, "utf8");
}

export {
  ext,
  componentExt,
  validateProjectName,
  projectPath,
  exists,
  removeIfExists,
  write,
};
