import assert from "node:assert/strict";
import { promises as fs } from "node:fs";
import os from "node:os";
import path from "node:path";
import { collectConfig, dependencyNames, writeArchitecture, validateGeneratedFiles } from "../bin/cli.js";

const source = await fs.readFile(new URL("../src/wizard/index.js", import.meta.url), "utf8");
const summarySource = await fs.readFile(new URL("../src/cli/main.js", import.meta.url), "utf8");
const stylesSource = await fs.readFile(new URL("../src/templates/styles/index.js", import.meta.url), "utf8");
const navbarSource = await fs.readFile(new URL("../src/templates/components/navbar.js", import.meta.url), "utf8");
const commonSource = await fs.readFile(new URL("../src/templates/components/common.js", import.meta.url), "utf8");

// Wizard hierarchy: state-management choices must stay together and in order.
const reduxIndex = source.indexOf('"Add Redux Toolkit?"');
const zustandIndex = source.indexOf('"Add Zustand state management?"');
const queryIndex = source.indexOf('"Add TanStack React Query?"');
assert.ok(reduxIndex >= 0 && zustandIndex >= 0 && queryIndex >= 0, "state prompts missing");
assert.ok(reduxIndex < zustandIndex, "Redux must appear before Zustand");
assert.ok(zustandIndex < queryIndex, "Zustand must appear before React Query");

// Default-choice contract: these defaults are deliberate and stable.
assert.match(source, /"Use React Compiler\?"\s*[,\n]+\s*true\s*,\s*nonInteractive/);
assert.match(source, /"Add Redux Toolkit\?"\s*[,\n]+\s*false\s*,\s*nonInteractive/);
assert.match(source, /"Add Zustand state management\?"\s*[,\n]+\s*false\s*,\s*nonInteractive/);
assert.match(source, /"Add TanStack React Query\?"\s*[,\n]+\s*false\s*,\s*nonInteractive/);
assert.match(source, /"Add React Hook Form\?"\s*[,\n]+\s*false\s*,\s*nonInteractive/);
assert.match(source, /"Add React Icons\?"\s*[,\n]+\s*true\s*,\s*nonInteractive/);
assert.match(source, /"Add Lucide Icons\?"\s*[,\n]+\s*false\s*,\s*nonInteractive/);

// Global CSS must not expose Tailwind-only utility questions.
const globalGuard = 'styling === "tailwind" && !useShadcn';
assert.ok(source.includes(globalGuard), "Tailwind-only utility guard missing");

const globalConfig = await collectConfig("global-css-regression", ["--yes"]);
assert.equal(globalConfig.styling, "tailwind", "--yes baseline should remain Tailwind");
// Also verify the actual wizard source gates both Tailwind-only utility prompts.
assert.ok(source.includes('styling === "tailwind" && !useShadcn'), "Tailwind-only prompt gating missing");
assert.ok(summarySource.includes('Tailwind CSS v4${config.useShadcn ? " • shadcn/ui" : ""}'), "Dynamic Tailwind/shadcn summary missing");
assert.ok(summarySource.includes("stylingSummary"), "Dynamic styling summary missing");

// Defensive dependency resolver: invalid Tailwind-only flags must not leak into Global CSS projects.
const tmp = await fs.mkdtemp(path.join(os.tmpdir(), "nextjs-master-regression-"));
const manifest = dependencyNames({
  styling: "global-css",
  useClsx: true,
  useTailwindMerge: true,
  useShadcn: false,
  useMotion: false,
  useLenis: false,
  useTheme: false,
  useRedux: false,
  useZustand: false,
  useReactQuery: false,
  useHookForm: false,
  useZod: false,
  useLucide: false,
  useReactIcons: false,
  codeQuality: "none",
  useReactCompiler: false,
});
assert.equal(manifest.dependencies.includes("clsx"), false, "clsx leaked into Global CSS mode");
assert.equal(manifest.dependencies.includes("tailwind-merge"), false, "tailwind-merge leaked into Global CSS mode");

// Project name is the brand/logo source and the navbar CTA remains theme-aware.
const projectPath = await fs.mkdtemp(path.join(os.tmpdir(), "nextjs-master-brand-"));
await fs.writeFile(path.join(projectPath, "package.json"), JSON.stringify({ dependencies: { next: "0.0.0", react: "0.0.0", "react-dom": "0.0.0", "next-themes": "0.0.0", "lucide-react": "0.0.0" } }));
const config = {
  projectName: "AcmeStudio",
  projectPath,
  projectType: "landing",
  language: "js",
  styling: "global-css",
  codeQuality: "none",
  useReactCompiler: false,
  useMotion: false,
  useLenis: false,
  useTheme: true,
  useRedux: false,
  useZustand: false,
  useReactQuery: false,
  useHookForm: false,
  useZod: false,
  useLucide: false,
  useReactIcons: false,
  useClsx: false,
  useTailwindMerge: false,
  useShadcn: false,
  shadcnComponents: [],
  generateNavbar: true,
  sections: ["hero"],
  pages: [],
  dashboardFeatures: [],
};
await writeArchitecture(config);
await validateGeneratedFiles(config);
const navbar = await fs.readFile(path.join(projectPath, "src/components/shared/navbar.js"), "utf8");
const metadata = await fs.readFile(path.join(projectPath, "src/app/layout.js"), "utf8");
const css = await fs.readFile(path.join(projectPath, "src/app/globals.css"), "utf8");
assert.match(navbar, /\{["\']AcmeStudio["\']\}/);
assert.doesNotMatch(navbar, />["\']AcmeStudio["\']</);
assert.doesNotMatch(navbar, />AcmeStudio</);
assert.match(navbar, /className="button"/);
assert.match(navbar, /site-nav-controls/);
assert.match(navbar, /ThemeToggle/);
assert.match(metadata, /title: "AcmeStudio"/);
assert.match(css, /\.button\s*\{/);
assert.match(css, /background: var\(--primary\)/);
assert.match(css, /color: var\(--primary-foreground\)/);
assert.match(css, /\.eyebrow \{ color: var\(--muted-foreground\)/);
assert.match(css, /\.muted \{ color: var\(--muted-foreground\)/);
assert.match(css, /html\.dark/);
assert.match(navbar, /className="button"/);
assert.doesNotMatch(navbar, /bg-foreground[^"]*text-background/);
const plainHero = await fs.readFile(path.join(projectPath, "src/sections/hero/index.js"), "utf8");
assert.match(plainHero, /muted/);
assert.doesNotMatch(navbarSource, /bg-foreground px-4 py-2 text-sm font-medium text-background/);

// Tailwind v4 utility classes must be able to override the global anchor reset.
// Keep the reset in the base layer so shadcn/Tailwind CTA text color is not flattened to body color.
assert.match(stylesSource, /@layer base \{\n  a \{ color: inherit; text-decoration: none; \}/);
assert.doesNotMatch(commonSource, /style=\{resolvedStyle\}/, "shadcn Button must not inject inline theme colors");


console.log("Wizard / global CSS / branding regression test passed.");
