import assert from "node:assert/strict";

import {
  VERSION,
  dependencyNames,
} from "../bin/cli.js";

assert.equal(VERSION, "0.4.3");

const allOn = {
  projectType: "landing",
  language: "ts",
  styling: "tailwind",
  codeQuality: "eslint",
  useReactCompiler: true,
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
  useShadcn: true,
  shadcnComponents: ["button", "card"],
  generateNavbar: true,
  sections: ["hero", "features", "cta"],
  pages: [],
  dashboardFeatures: [],
};

const manifest = dependencyNames(allOn);

const expectedDeps = [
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
  "class-variance-authority",
  "@radix-ui/react-slot",
];

for (const name of expectedDeps) {
  assert.ok(
    manifest.dependencies.includes(name),
    `missing dependency: ${name}`,
  );
}

for (const name of [
  "eslint",
  "eslint-config-next",
  "tailwindcss",
  "@tailwindcss/postcss",
  "babel-plugin-react-compiler",
]) {
  assert.ok(
    manifest.devDependencies.includes(name),
    `missing dev dependency: ${name}`,
  );
}

const minimal = dependencyNames({
  ...allOn,
  useMotion: false,
  useLenis: false,
  useTheme: false,
  useRedux: false,
  useReactQuery: false,
  useZustand: false,
  useHookForm: false,
  useZod: false,
  useLucide: false,
  useReactIcons: false,
  useClsx: false,
  useTailwindMerge: false,
  useShadcn: false,
  shadcnComponents: [],
  generateNavbar: false,
  styling: "global-css",
  codeQuality: "none",
  useReactCompiler: false,
});

assert.deepEqual(
  minimal.dependencies,
  [],
);

assert.deepEqual(
  minimal.devDependencies,
  [],
);

console.log("Generator preflight manifest test passed.");
