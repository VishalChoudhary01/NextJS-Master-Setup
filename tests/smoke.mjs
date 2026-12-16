import assert from "node:assert/strict";
import { VERSION, dependencyNames } from "../bin/cli.js";

assert.equal(VERSION, "0.4.3");

const manifest = dependencyNames({
  useMotion: true,
  useLenis: true,
  useTheme: true,
  useRedux: true,
  useReactQuery: true,
  useZustand: true,
  useHookForm: true,
  useZod: true,
  useLucide: true,
  useReactIcons: true,
  useClsx: true,
  useTailwindMerge: true,
  codeQuality: "eslint",
  styling: "tailwind",
  useReactCompiler: true,
});

for (const name of [
  "motion",
  "lenis",
  "next-themes",
  "@reduxjs/toolkit",
  "react-redux",
  "@tanstack/react-query",
  "zustand",
  "react-hook-form",
  "zod",
  "@hookform/resolvers",
  "lucide-react",
  "react-icons",
  "clsx",
  "tailwind-merge",
]) {
  assert.ok(manifest.dependencies.includes(name), name);
}

assert.ok(manifest.devDependencies.includes("eslint"));
assert.ok(manifest.devDependencies.includes("eslint-config-next"));
assert.ok(manifest.devDependencies.includes("tailwindcss"));
assert.ok(manifest.devDependencies.includes("@tailwindcss/postcss"));
assert.ok(
  manifest.devDependencies.includes("babel-plugin-react-compiler"),
);

console.log("Smoke test passed.");
