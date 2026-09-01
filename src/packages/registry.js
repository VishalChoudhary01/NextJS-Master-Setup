import { REGISTRY_TIMEOUT_MS, PINNED_DIST_TAGS } from "../core/constants.js";

async function npmLatest(packageName, distTag = "latest") {
  const encoded = packageName
    .split("/")
    .map(encodeURIComponent)
    .join("/");

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REGISTRY_TIMEOUT_MS);

  try {
    const response = await fetch(
      `https://registry.npmjs.org/${encoded}/${distTag}`,
      {
        signal: controller.signal,
        headers: { accept: "application/json" },
      },
    );

    if (!response.ok) {
      throw new Error(`registry returned HTTP ${response.status}`);
    }

    const data = await response.json();
    if (!data.version) {
      throw new Error("registry returned no version");
    }

    return data.version;
  } catch (error) {
    const message =
      error?.name === "AbortError"
        ? `registry request timed out after ${REGISTRY_TIMEOUT_MS / 1000}s`
        : error?.message || String(error);
    throw new Error(`${packageName}: ${message}`);
  } finally {
    clearTimeout(timer);
  }
}

async function resolveVersions(names) {
  const unique = [...new Set(names)];
  const result = {};

  await Promise.all(
    unique.map(async (name) => {
      result[name] = await npmLatest(name, PINNED_DIST_TAGS[name] || "latest");
    }),
  );

  return result;
}

export { npmLatest, resolveVersions };
