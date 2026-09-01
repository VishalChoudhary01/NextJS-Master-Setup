function collectImportPackages(source) {
  const packages = new Set();
  const patterns = [
    /from\s+["']([^"']+)["']/g,
    /import\s+["']([^"']+)["']/g,
    /require\(\s*["']([^"']+)["']\s*\)/g,
  ];

  for (const pattern of patterns) {
    let match;
    while ((match = pattern.exec(source))) {
      const value = match[1];
      if (value.startsWith(".") || value.startsWith("@/")) continue;
      const name = value.startsWith("@")
        ? value.split("/").slice(0, 2).join("/")
        : value.split("/")[0];
      packages.add(name);
    }
  }

  return packages;
}

export { collectImportPackages };
