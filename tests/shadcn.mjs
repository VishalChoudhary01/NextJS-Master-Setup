import assert from "node:assert/strict";
import { promises as fs } from "node:fs";
import os from "node:os";
import path from "node:path";

import { dependencyNames, preflightConfig, validateGeneratedFiles, writeArchitecture } from "../bin/cli.js";

function baseConfig(projectPath, overrides = {}) {
  return {
    projectName: "shadcn-test",
    projectPath,
    projectType: "landing",
    packageManager: "npm",
    language: "ts",
    styling: "tailwind",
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
    useShadcn: false,
    shadcnComponents: [],
    generateNavbar: false,
    sections: [],
    pages: [],
    dashboardFeatures: [],
    ...overrides,
  };
}

async function seedPackage(projectPath, dependencies = {}) {
  await fs.writeFile(
    path.join(projectPath, "package.json"),
    JSON.stringify({
      name: "fixture",
      dependencies: {
        next: "0.0.0",
        react: "0.0.0",
        "react-dom": "0.0.0",
        ...dependencies,
      },
    }),
  );
}

const offPath = await fs.mkdtemp(path.join(os.tmpdir(), "nextjs-master-shadcn-off-"));
const off = baseConfig(offPath);
await seedPackage(offPath);
const offManifest = dependencyNames(off);
assert.equal(offManifest.dependencies.includes("clsx"), false);
assert.equal(offManifest.dependencies.includes("tailwind-merge"), false);
await writeArchitecture(off);
await validateGeneratedFiles(off);
assert.equal(await fs.access(path.join(offPath, "components.json")).then(() => true).catch(() => false), false);
assert.equal(await fs.access(path.join(offPath, "src/components/ui")).then(() => true).catch(() => false), false);

assert.throws(
  () => preflightConfig(baseConfig("/tmp/invalid", { styling: "global-css", useShadcn: true, shadcnComponents: ["button"] })),
  /shadcn\/ui currently requires Tailwind CSS v4/,
);

const buttonPath = await fs.mkdtemp(path.join(os.tmpdir(), "nextjs-master-shadcn-button-"));
const button = baseConfig(buttonPath, {
  useShadcn: true,
  shadcnComponents: ["button"],
});
await seedPackage(buttonPath, {
  clsx: "0.0.0",
  "tailwind-merge": "0.0.0",
  "class-variance-authority": "0.0.0",
  "@radix-ui/react-slot": "0.0.0",
});
const buttonManifest = dependencyNames(button);
for (const name of ["clsx", "tailwind-merge", "class-variance-authority", "@radix-ui/react-slot"]) {
  assert.ok(buttonManifest.dependencies.includes(name), `missing shadcn dependency: ${name}`);
}
await writeArchitecture(button);
await validateGeneratedFiles(button);
const buttonSource = await fs.readFile(path.join(buttonPath, "src/components/ui/button.tsx"), "utf8");
assert.match(buttonSource, /from "@\/lib\/utils"/);
assert.match(buttonSource, /class-variance-authority/);
assert.equal(await fs.access(path.join(buttonPath, "src/components/ui/card.tsx")).then(() => true).catch(() => false), false);
assert.equal(await fs.access(path.join(buttonPath, "components.json")).then(() => true).catch(() => false), true);

const themedPlainPath = await fs.mkdtemp(path.join(os.tmpdir(), "nextjs-master-plain-theme-"));
const themedPlain = baseConfig(themedPlainPath, {
  useTheme: true,
  generateNavbar: true,
  sections: ["hero", "features", "cta"],
});
await seedPackage(themedPlainPath, { "next-themes": "0.0.0", "lucide-react": "0.0.0" });
await writeArchitecture(themedPlain);
await validateGeneratedFiles(themedPlain);
const plainHero = await fs.readFile(path.join(themedPlainPath, "src/sections/hero/index.tsx"), "utf8");
const plainNavbar = await fs.readFile(path.join(themedPlainPath, "src/components/shared/navbar.tsx"), "utf8");
const plainCss = await fs.readFile(path.join(themedPlainPath, "src/app/globals.css"), "utf8");
assert.doesNotMatch(plainHero, /@\/components\/ui/);
assert.doesNotMatch(plainNavbar, /@\/components\/ui/);
assert.match(plainHero, /text-muted-foreground/);
assert.match(plainNavbar, /text-foreground/);
assert.match(plainCss, /html\.dark/);

const themedShadPath = await fs.mkdtemp(path.join(os.tmpdir(), "nextjs-master-shadcn-theme-"));
const themedShad = baseConfig(themedShadPath, {
  useTheme: true,
  useShadcn: true,
  shadcnComponents: ["button", "card", "skeleton"],
  generateNavbar: true,
  sections: ["hero", "features", "cta"],
});
await seedPackage(themedShadPath, {
  "next-themes": "0.0.0",
  "lucide-react": "0.0.0",
  clsx: "0.0.0",
  "tailwind-merge": "0.0.0",
  "class-variance-authority": "0.0.0",
  "@radix-ui/react-slot": "0.0.0",
});
await writeArchitecture(themedShad);
await validateGeneratedFiles(themedShad);
const shadHero = await fs.readFile(path.join(themedShadPath, "src/sections/hero/index.tsx"), "utf8");
const shadFeatures = await fs.readFile(path.join(themedShadPath, "src/sections/features/index.tsx"), "utf8");
const shadNavbar = await fs.readFile(path.join(themedShadPath, "src/components/shared/navbar.tsx"), "utf8");
assert.match(shadHero, /@\/components\/ui\/button/);
assert.match(shadHero, /<Button/);
assert.doesNotMatch(shadHero, /\\n/);
assert.match(shadFeatures, /@\/components\/ui\/card/);
assert.match(shadFeatures, /<Card>/);
assert.match(shadFeatures, /@\/components\/ui\/skeleton/);
assert.match(shadNavbar, /@\/components\/ui\/button/);
assert.ok(shadNavbar.includes('<Button asChild variant="default"><Link href="/#cta">Get started</Link></Button>'));
assert.match(plainCss, /--primary-foreground: #ffffff/);

const themedToggle = await fs.readFile(path.join(themedShadPath, "src/components/shared/theme-toggle.tsx"), "utf8");
assert.match(themedToggle, /@\/components\/ui\/button/);
assert.match(themedToggle, /onClick=\{\(\) => setTheme\(isDark \? "light" : "dark"\)\}/);

for (const [redux, zustand, expected] of [
  [false, false, []],
  [true, false, ["@reduxjs/toolkit", "react-redux"]],
  [false, true, ["zustand"]],
  [true, true, ["@reduxjs/toolkit", "react-redux", "zustand"]],
]) {
  const manifest = dependencyNames(baseConfig("/tmp/unused", { useShadcn: true, shadcnComponents: ["card"], useRedux: redux, useZustand: zustand }));
  for (const name of expected) assert.ok(manifest.dependencies.includes(name), `${name} missing in state combination`);
  if (!redux) assert.equal(manifest.dependencies.includes("@reduxjs/toolkit"), false);
  if (!zustand) assert.equal(manifest.dependencies.includes("zustand"), false);
}

const jsPath = await fs.mkdtemp(path.join(os.tmpdir(), "nextjs-master-shadcn-js-"));
const jsConfig = baseConfig(jsPath, { language: "js", useShadcn: true, shadcnComponents: ["button", "card"] });
await seedPackage(jsPath, {
  clsx: "0.0.0",
  "tailwind-merge": "0.0.0",
  "class-variance-authority": "0.0.0",
  "@radix-ui/react-slot": "0.0.0",
});
await writeArchitecture(jsConfig);
await validateGeneratedFiles(jsConfig);
assert.equal(await fs.access(path.join(jsPath, "src/components/ui/button.js")).then(() => true).catch(() => false), true);
assert.equal(await fs.access(path.join(jsPath, "src/components/ui/button.jsx")).then(() => true).catch(() => false), false);
const jsUtils = await fs.readFile(path.join(jsPath, "src/lib/utils.js"), "utf8");
assert.equal(jsUtils.includes("ClassValue"), false);

const comboPath = await fs.mkdtemp(path.join(os.tmpdir(), "nextjs-master-shadcn-combo-"));
const combo = baseConfig(comboPath, {
  useShadcn: true,
  shadcnComponents: ["card", "separator", "skeleton"],
  useRedux: true,
  useZustand: true,
});
await seedPackage(comboPath, {
  clsx: "0.0.0",
  "tailwind-merge": "0.0.0",
  "@radix-ui/react-separator": "0.0.0",
  "@reduxjs/toolkit": "0.0.0",
  "react-redux": "0.0.0",
  zustand: "0.0.0",
});
const comboManifest = dependencyNames(combo);
assert.ok(comboManifest.dependencies.includes("zustand"));
assert.ok(comboManifest.dependencies.includes("@reduxjs/toolkit"));
assert.ok(comboManifest.dependencies.includes("react-redux"));
assert.ok(comboManifest.dependencies.includes("@radix-ui/react-separator"));
await writeArchitecture(combo);
await validateGeneratedFiles(combo);

const contactPath = await fs.mkdtemp(path.join(os.tmpdir(), "nextjs-master-shadcn-contact-"));
const contact = baseConfig(contactPath, {
  projectType: "website",
  useShadcn: true,
  shadcnComponents: ["input", "label", "button"],
  pages: ["contact"],
  generateNavbar: false,
});
await seedPackage(contactPath, {
  clsx: "0.0.0",
  "tailwind-merge": "0.0.0",
  "class-variance-authority": "0.0.0",
  "@radix-ui/react-slot": "0.0.0",
});
await writeArchitecture(contact);
await validateGeneratedFiles(contact);
const contactSource = await fs.readFile(path.join(contactPath, "src/app/contact/page.tsx"), "utf8");
assert.match(contactSource, /@\/components\/ui\/input/);
assert.match(contactSource, /@\/components\/ui\/label/);
assert.match(contactSource, /@\/components\/ui\/button/);
assert.match(contactSource, /<Input/);
assert.match(contactSource, /<Label/);
assert.match(contactSource, /<Button/);

// Theme-aware CTA contract: both native Tailwind and shadcn buttons must use semantic primary tokens.
const navbarTemplate = await fs.readFile(new URL("../src/templates/components/navbar.js", import.meta.url), "utf8");
const commonTemplate = await fs.readFile(new URL("../src/templates/components/common.js", import.meta.url), "utf8");
assert.match(commonTemplate, /bg-primary px-4 py-2 text-sm font-medium text-primary-foreground/);
assert.match(navbarTemplate, /<Button asChild variant="default">/);
assert.doesNotMatch(navbarTemplate, /bg-foreground[^\n]*text-background/);

console.log("shadcn conditional generation test passed.");
