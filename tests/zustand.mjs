import assert from "node:assert/strict";
import { promises as fs } from "node:fs";
import os from "node:os";
import path from "node:path";

import { dependencyNames, validateGeneratedFiles, writeArchitecture } from "../bin/cli.js";

const base = {
  projectName: "zustand-test",
  projectPath: await fs.mkdtemp(path.join(os.tmpdir(), "nextjs-master-zustand-")),
  projectType: "website",
  language: "ts",
  styling: "global-css",
  codeQuality: "none",
  useReactCompiler: false,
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
  generateNavbar: false,
  sections: [],
  pages: [],
  dashboardFeatures: [],
};

const offManifest = dependencyNames(base);
assert.ok(!offManifest.dependencies.includes("zustand"));

const off = await fs.mkdtemp(path.join(os.tmpdir(), "nextjs-master-zustand-off-"));
await fs.writeFile(path.join(off, "package.json"), JSON.stringify({ dependencies: { next: "0.0.0", react: "0.0.0", "react-dom": "0.0.0" } }));
await writeArchitecture({ ...base, projectPath: off });
await validateGeneratedFiles({ ...base, projectPath: off });
assert.equal(await fs.stat(path.join(off, "src/state/zustand")).then(() => true).catch(() => false), false);

const on = await fs.mkdtemp(path.join(os.tmpdir(), "nextjs-master-zustand-on-"));
await fs.writeFile(path.join(on, "package.json"), JSON.stringify({ dependencies: { next: "0.0.0", react: "0.0.0", "react-dom": "0.0.0", zustand: "0.0.0" } }));
const onConfig = { ...base, projectPath: on, useZustand: true };
const onManifest = dependencyNames(onConfig);
assert.ok(onManifest.dependencies.includes("zustand"));
await writeArchitecture(onConfig);
await validateGeneratedFiles(onConfig);
assert.equal(await fs.readFile(path.join(on, "src/state/zustand/app-store.ts"), "utf8").then((s) => s.includes('from "zustand"')), true);
assert.equal(await fs.readFile(path.join(on, "src/state/zustand/index.ts"), "utf8").then((s) => s.includes("useAppStore")), true);

console.log("Zustand conditional generation test passed.");
