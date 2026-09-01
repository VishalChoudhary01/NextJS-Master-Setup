import * as p from "@clack/prompts";

import { projectPath, validateProjectName } from "../core/files.js";
import { cancelled, detectPackageManager } from "../core/process.js";
import { hint, option, question } from "../cli/ui.js";

async function yesNo(message, initialValue, nonInteractive = false) {
  if (nonInteractive) return Boolean(initialValue);

  return Boolean(
    cancelled(
      await p.confirm({
        message: question(message),
        initialValue,
      }),
    ),
  );
}

async function select(message, options, initialValue) {
  return cancelled(
    await p.select({
      message: question(message),
      options,
      ...(initialValue === undefined ? {} : { initialValue }),
    }),
  );
}

async function multiselect(message, options, initialValues) {
  return cancelled(
    await p.multiselect({
      message: question(message),
      options,
      initialValues,
      required: false,
    }),
  );
}

function projectTypeOptions() {
  return [
    option("Landing Page", "single-page marketing site"),
    option("Website", "multi-page public site"),
    option("Dashboard", "application shell + domain features"),
  ].map((item, index) => ({
    ...item,
    value: ["landing", "website", "dashboard"][index],
  }));
}

function languageOptions() {
  return [
    { value: "ts", label: "TypeScript", hint: hint("typed application source") },
    { value: "js", label: "JavaScript", hint: hint("standard JavaScript source") },
  ];
}

function packageManagerOptions() {
  return [
    { value: "npm", label: "npm", hint: hint("default Node package manager") },
    { value: "pnpm", label: "pnpm", hint: hint("fast, space-efficient installs") },
    { value: "yarn", label: "Yarn", hint: hint("classic Yarn workflow") },
    { value: "bun", label: "Bun", hint: hint("Bun runtime + package manager") },
  ];
}

function stylingOptions() {
  return [
    { value: "tailwind", label: "Tailwind CSS v4", hint: hint("utility-first styling") },
    { value: "global-css", label: "Global CSS", hint: hint("semantic CSS classes and variables") },
  ];
}

function qualityOptions() {
  return [
    { value: "eslint", label: "ESLint", hint: hint("Next.js-compatible linting") },
    { value: "biome", label: "Biome", hint: hint("linting and formatting") },
    { value: "none", label: "None", hint: hint("no project lint tool") },
  ];
}

async function collectBaseConfig({ projectArg, nonInteractive, forceJs, forceTs }) {
  const projectName =
    projectArg ??
    cancelled(
      await p.text({
        message: question("Project name"),
        placeholder: hint("my-site"),
        validate: validateProjectName,
      }),
    );

  const projectType = nonInteractive
    ? "landing"
    : await select("What are you building?", projectTypeOptions());

  const language =
    forceJs || forceTs
      ? forceTs
        ? "ts"
        : "js"
      : nonInteractive
        ? "ts"
        : await select("Language", languageOptions());

  const packageManager = nonInteractive
    ? detectPackageManager()
    : await select(
        "Package manager",
        packageManagerOptions(),
        detectPackageManager(),
      );

  const styling = nonInteractive
    ? "tailwind"
    : await select("Styling", stylingOptions());

  const codeQuality = nonInteractive
    ? "eslint"
    : await select("Code quality", qualityOptions());

  return {
    projectName,
    projectPath: projectPath(projectName),
    projectType,
    language,
    packageManager,
    styling,
    codeQuality,
  };
}

async function collectCoreCapabilities({ projectType, nonInteractive }) {
  return {
    useReactCompiler: await yesNo("Use React Compiler?", true, nonInteractive),
    useMotion: await yesNo(
      "Add Motion?",
      projectType !== "dashboard",
      nonInteractive,
    ),
    useLenis: await yesNo(
      "Add Lenis smooth scrolling?",
      projectType !== "dashboard",
      nonInteractive,
    ),
    useTheme: await yesNo(
      "Add dark / light / system theme?",
      true,
      nonInteractive,
    ),
  };
}

async function collectStateAndData({ projectType, nonInteractive }) {
  return {
    // Keep global state choices adjacent. Redux and Zustand are independent;
    // React Query handles server state and follows them as a separate concern.
    useRedux: await yesNo(
      "Add Redux Toolkit?",
      false,
      nonInteractive,
    ),
    useZustand: await yesNo(
      "Add Zustand state management?",
      false,
      nonInteractive,
    ),
    useReactQuery: await yesNo(
      "Add TanStack React Query?",
      false,
      nonInteractive,
    ),
    useHookForm: await yesNo(
      "Add React Hook Form?",
      false,
      nonInteractive,
    ),
    useZod: await yesNo(
      "Add Zod validation?",
      false,
      nonInteractive,
    ),
  };
}

async function collectUiCapabilities({ styling, nonInteractive }) {
  const useReactIcons = await yesNo(
    "Add React Icons?",
    true,
    nonInteractive,
  );

  const useLucide = await yesNo(
    "Add Lucide Icons?",
    false,
    nonInteractive,
  );
  // Tailwind utility libraries are only meaningful on the Tailwind path.
  // shadcn owns its own clsx + tailwind-merge chain, so those questions are
  // intentionally skipped when shadcn is selected.
  const useShadcn =
    styling === "tailwind"
      ? await yesNo("Add shadcn/ui?", false, nonInteractive)
      : false;

  const useClsx =
    styling === "tailwind" && !useShadcn
      ? await yesNo("Add clsx?", false, nonInteractive)
      : false;

  const useTailwindMerge =
    styling === "tailwind" && !useShadcn
      ? await yesNo("Add tailwind-merge?", true, nonInteractive)
      : false;

  const shadcnComponents = useShadcn
    ? nonInteractive
      ? ["button", "card"]
      : await multiselect(
          "shadcn/ui components",
          [
            {
              value: "button",
              label: "Button",
              hint: hint("actions and CTAs"),
            },
            {
              value: "card",
              label: "Card",
              hint: hint("content containers"),
            },
            {
              value: "input",
              label: "Input",
              hint: hint("text input control"),
            },
            {
              value: "label",
              label: "Label",
              hint: hint("form labels"),
            },
            {
              value: "separator",
              label: "Separator",
              hint: hint("visual dividers"),
            },
            {
              value: "skeleton",
              label: "Skeleton",
              hint: hint("loading placeholders"),
            },
          ],
          ["button", "card"],
        )
    : [];

  return {
    useLucide,
    useReactIcons,
    useShadcn,
    shadcnComponents,
    useClsx,
    useTailwindMerge,
  };
}

async function collectProjectTemplates({ projectType, nonInteractive }) {
  const generateNavbar = await yesNo(
    "Generate a Navbar?",
    true,
    nonInteractive,
  );

  const sections =
    projectType === "landing"
      ? nonInteractive
        ? ["hero", "features", "cta"]
        : await multiselect(
            "Landing sections",
            [
              { value: "hero", label: "Hero" },
              { value: "features", label: "Features" },
              { value: "testimonials", label: "Testimonials" },
              { value: "pricing", label: "Pricing" },
              { value: "faq", label: "FAQ" },
              { value: "cta", label: "CTA" },
            ],
            ["hero", "features", "cta"],
          )
      : [];

  const pages =
    projectType === "website"
      ? nonInteractive
        ? ["about", "contact"]
        : await multiselect(
            "Website pages",
            [
              { value: "about", label: "About" },
              { value: "contact", label: "Contact" },
              { value: "projects", label: "Projects" },
              { value: "blog", label: "Blog" },
            ],
            ["about", "contact"],
          )
      : [];

  const dashboardFeatures =
    projectType === "dashboard"
      ? nonInteractive
        ? ["overview", "users", "settings"]
        : await multiselect(
            "Dashboard features",
            [
              { value: "overview", label: "Overview" },
              { value: "users", label: "Users" },
              { value: "settings", label: "Settings" },
              { value: "products", label: "Products" },
              { value: "orders", label: "Orders" },
            ],
            ["overview", "users", "settings"],
          )
      : [];

  return {
    generateNavbar,
    sections,
    pages,
    dashboardFeatures,
  };
}

async function collectConfig(projectArg, argv) {
  const nonInteractive = argv.includes("--yes") || argv.includes("-y");
  const forceJs = argv.includes("--js") || argv.includes("--javascript");
  const forceTs = argv.includes("--ts") || argv.includes("--typescript");

  const base = await collectBaseConfig({
    projectArg,
    nonInteractive,
    forceJs,
    forceTs,
  });

  const core = await collectCoreCapabilities({
    projectType: base.projectType,
    nonInteractive,
  });

  const stateAndData = await collectStateAndData({
    projectType: base.projectType,
    nonInteractive,
  });

  const ui = await collectUiCapabilities({
    styling: base.styling,
    nonInteractive,
  });

  const templates = await collectProjectTemplates({
    projectType: base.projectType,
    nonInteractive,
  });

  return {
    ...base,
    ...core,
    ...stateAndData,
    ...ui,
    ...templates,
  };
}

export { collectConfig };
