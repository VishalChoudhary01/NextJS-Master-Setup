import { promises as fs } from "node:fs";
import path from "node:path";
import { tmpdir } from "node:os";
import { pathToFileURL } from "node:url";
import { writeArchitecture } from "../bin/cli.js";

const root = path.join(tmpdir(), `nextjs-master-setup-fixture-${Date.now()}`);
await fs.mkdir(root, { recursive: true });

const configs = [
  { projectType:"landing", language:"ts", styling:"tailwind", codeQuality:"eslint", useReactCompiler:false, useMotion:true, useLenis:true, useTheme:true, useRedux:true, useReactQuery:true, useHookForm:true, useZod:true, useLucide:true, useReactIcons:true, useClsx:true, useTailwindMerge:true, generateNavbar:true, sections:["hero","features","cta"], pages:[], dashboardFeatures:[] },
  { projectType:"landing", language:"js", styling:"global-css", codeQuality:"none", useReactCompiler:false, useMotion:false, useLenis:false, useTheme:false, useRedux:false, useReactQuery:false, useHookForm:false, useZod:true, useLucide:false, useReactIcons:false, useClsx:false, useTailwindMerge:false, generateNavbar:true, sections:["hero","faq"], pages:[], dashboardFeatures:[] },
  { projectType:"dashboard", language:"ts", styling:"tailwind", codeQuality:"eslint", useReactCompiler:false, useMotion:false, useLenis:false, useTheme:true, useRedux:true, useReactQuery:true, useHookForm:true, useZod:true, useLucide:true, useReactIcons:false, useClsx:true, useTailwindMerge:true, generateNavbar:true, sections:[], pages:[], dashboardFeatures:["overview","users","settings"] },
];

for (let i=0;i<configs.length;i++) {
  const project = { ...configs[i], projectName:`fixture-${i}`, projectPath:path.join(root, `fixture-${i}`) };
  await fs.mkdir(project.projectPath, { recursive:true });
  await fs.writeFile(path.join(project.projectPath,"package.json"), JSON.stringify({dependencies:{next:"0.0.0",react:"0.0.0","react-dom":"0.0.0"},devDependencies:{}}));
  await writeArchitecture(project);
}

console.log(root);
