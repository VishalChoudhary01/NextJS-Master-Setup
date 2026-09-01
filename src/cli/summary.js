import { SHADCN_COMPONENTS } from "../templates/shadcn.js";

function capabilitySummary(config) {
  const selected = [];
  if (config.useMotion) selected.push("Motion");
  if (config.useLenis) selected.push("Lenis");
  if (config.useTheme) selected.push("Theme");
  if (config.useRedux) selected.push("Redux Toolkit");
  if (config.useZustand) selected.push("Zustand");
  if (config.useReactQuery) selected.push("TanStack React Query");
  if (config.useHookForm) selected.push("React Hook Form");
  if (config.useZod) selected.push("Zod");
  if (config.useLucide) selected.push("Lucide Icons");
  if (config.useReactIcons) selected.push("React Icons");
  if (config.useClsx) selected.push("clsx");
  if (config.useTailwindMerge) selected.push("tailwind-merge");
  if (config.useShadcn) {
    const count = config.shadcnComponents?.length || 0;
    selected.push(`shadcn/ui${count ? ` (${count} components)` : ""}`);
  }
  if (config.generateNavbar) selected.push("Navbar");
  return selected;
}

function preflightConfig(config) {
  const problems = [];

  if (!["landing", "website", "dashboard"].includes(config.projectType)) {
    problems.push(`Unsupported project type: ${config.projectType}`);
  }

  if (!["js", "ts"].includes(config.language)) {
    problems.push(`Unsupported language: ${config.language}`);
  }

  if (!["tailwind", "global-css"].includes(config.styling)) {
    problems.push(`Unsupported styling mode: ${config.styling}`);
  }

  if (!["npm", "pnpm", "yarn", "bun"].includes(config.packageManager)) {
    problems.push(`Unsupported package manager: ${config.packageManager}`);
  }

  if (!["eslint", "biome", "none"].includes(config.codeQuality)) {
    problems.push(`Unsupported code-quality mode: ${config.codeQuality}`);
  }

  if (config.styling === "global-css") {
    if (config.useShadcn) {
      problems.push("shadcn/ui is not supported with Global CSS; select Tailwind CSS v4 first.");
    }
    if (config.useClsx || config.useTailwindMerge) {
      problems.push("clsx and tailwind-merge are not user-selectable in Global CSS mode.");
    }
  }

  if (config.useShadcn) {
    if (config.styling !== "tailwind") {
      problems.push("shadcn/ui currently requires Tailwind CSS v4 in this generator.");
    }
    if (!Array.isArray(config.shadcnComponents)) {
      problems.push("shadcn/ui components must be an array.");
    } else {
      const allowed = new Set(Object.keys(SHADCN_COMPONENTS));
      for (const component of config.shadcnComponents) {
        if (!allowed.has(component)) {
          problems.push(`Unsupported shadcn/ui component: ${component}`);
        }
      }
    }
  }

  if (config.projectType === "landing" && !Array.isArray(config.sections)) {
    problems.push("Landing sections must be an array.");
  }

  if (config.projectType === "website" && !Array.isArray(config.pages)) {
    problems.push("Website pages must be an array.");
  }

  if (
    config.projectType === "dashboard" &&
    !Array.isArray(config.dashboardFeatures)
  ) {
    problems.push("Dashboard features must be an array.");
  }

  if (problems.length) {
    throw new Error(
      [
        "Configuration preflight failed.",
        "",
        ...problems.map((problem) => `- ${problem}`),
      ].join("\n"),
    );
  }
}

export { capabilitySummary, preflightConfig };
