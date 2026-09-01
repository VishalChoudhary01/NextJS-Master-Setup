function nextConfigFile(config) {
  const reactCompilerField = config.useReactCompiler
    ? "\n  reactCompiler: true,"
    : "";

  return config.language === "ts"
    ? `import type { NextConfig } from "next";\n\nconst nextConfig: NextConfig = {\n  turbopack: { root: process.cwd() },${reactCompilerField}\n};\n\nexport default nextConfig;\n`
    : `/** @type {import("next").NextConfig} */\nconst nextConfig = {\n  turbopack: { root: process.cwd() },${reactCompilerField}\n};\n\nexport default nextConfig;\n`;
}


export { nextConfigFile };
function eslintConfig(config) {
  return `import { defineConfig, globalIgnores } from "eslint/config";\nimport nextVitals from "eslint-config-next/core-web-vitals";\n${
    config.language === "ts"
      ? `import nextTs from "eslint-config-next/typescript";\n`
      : ""
  }\nconst eslintConfig = defineConfig([\n  ...nextVitals,\n  ${config.language === "ts" ? "...nextTs," : ""}\n  globalIgnores([\n    ".next/**",\n    "out/**",\n    "build/**",\n    "next-env.d.ts",\n  ]),\n]);\n\nexport default eslintConfig;\n`;
}



export { eslintConfig };
