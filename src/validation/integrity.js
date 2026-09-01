import path from "node:path";
import { promises as fs } from "node:fs";

import { ext, componentExt, exists } from "../core/files.js";
import { collectImportPackages } from "./imports.js";

async function validateGeneratedFiles(config) {
  const packagePath = path.join(
    config.projectPath,
    "package.json",
  );
  const packageJson = JSON.parse(
    await fs.readFile(packagePath, "utf8"),
  );
  const problems = [];
  const packageNames = new Set([
    ...Object.keys(packageJson.dependencies || {}),
    ...Object.keys(packageJson.devDependencies || {}),
  ]);

  const sourceRoot = path.join(
    config.projectPath,
    "src",
  );

  async function findModuleImport(
    importPath,
    importer,
  ) {
    const relative = importPath.startsWith("@/")
      ? importPath.slice(2)
      : importPath;

    const base = importPath.startsWith("@/")
      ? path.join(sourceRoot, relative)
      : path.resolve(path.dirname(importer), relative);

    const candidates = [
      base,
      `${base}.js`,
      `${base}.ts`,
      `${base}.tsx`,
      `${base}.mjs`,
      path.join(base, "index.js"),
      path.join(base, "index.ts"),
      path.join(base, "index.tsx"),
    ];

    for (const candidate of candidates) {
      if (await exists(candidate)) {
        return true;
      }
    }

    return false;
  }

  async function walk(directory) {
    const entries = await fs.readdir(directory, {
      withFileTypes: true,
    });

    for (const entry of entries) {
      const target = path.join(directory, entry.name);

      if (entry.isDirectory()) {
        await walk(target);
        continue;
      }

      if (!/[.]m?[jt]sx?$/.test(entry.name)) {
        continue;
      }

      const source = await fs.readFile(
        target,
        "utf8",
      );

      const relative = path.relative(
        config.projectPath,
        target,
      );

      if (
        config.language === "js" &&
        /[.]jsx$/.test(entry.name)
      ) {
        problems.push(
          `${relative}: .jsx is not allowed; use .js.`,
        );
      }

      for (
        const pkg of collectImportPackages(source)
      ) {
        if (!packageNames.has(pkg)) {
          problems.push(
            `${relative}: imports package "${pkg}" but it is not declared.`,
          );
        }
      }

      const localImportPattern =
        /from\s+["'](@\/[^"']+)["']/g;

      let localMatch;
      while (
        (localMatch =
          localImportPattern.exec(source))
      ) {
        const imported =
          localMatch[1];

        if (
          !(await findModuleImport(
            imported,
            target,
          ))
        ) {
          problems.push(
            `${relative}: local import "${imported}" does not resolve to a generated file.`,
          );
        }
      }

      if (
        config.language === "js" &&
        /:\s*(?:ReactNode|React\.ReactNode|[A-Z][A-Za-z]+Props)\b/.test(
          source,
        )
      ) {
        problems.push(
          `${relative}: TypeScript-style type annotation found in a JavaScript project.`,
        );
      }

      if (
        /src[\\/]app[\\/].*page\.(?:tsx|js)$/.test(
          relative,
        ) &&
        !/export\s+default\s+(?:async\s+)?function\s+/.test(
          source,
        ) &&
        !/export\s+default\s+function/.test(source)
      ) {
        problems.push(
          `${relative}: route file does not contain a default React component function.`,
        );
      }
    }
  }

  await walk(sourceRoot);

  const required = [];

  if (config.generateNavbar) {
    required.push(
      `src/components/shared/navbar.${componentExt(config.language)}`,
    );
  }

  if (config.useTheme) {
    required.push(
      `src/components/shared/theme-toggle.${componentExt(
        config.language,
      )}`,
    );
    required.push(
      `src/app/providers.${componentExt(config.language)}`,
    );
  }

  if (config.useMotion) {
    required.push(
      `src/lib/motion/variants.${ext(config.language)}`,
      `src/lib/motion/transitions.${ext(config.language)}`,
      `src/lib/motion/presets.${ext(config.language)}`,
      `src/lib/motion/index.${ext(config.language)}`,
      `src/components/motion/reveal.${componentExt(
        config.language,
      )}`,
    );
  }

  if (config.useLenis) {
    required.push(
      `src/lib/lenis/config.${ext(config.language)}`,
      `src/lib/lenis/lenis-provider.${componentExt(
        config.language,
      )}`,
      `src/lib/lenis/index.${ext(config.language)}`,
      `src/app/providers.${componentExt(config.language)}`,
    );
  }

  if (config.useReactQuery) {
    required.push(
      `src/components/providers/query-provider.${componentExt(
        config.language,
      )}`,
      `src/app/providers.${componentExt(config.language)}`,
    );
  }

  if (config.useHookForm) {
    required.push(
      `src/forms/example-form.${componentExt(
        config.language,
      )}`,
    );

    if (config.useZod) {
      required.push(
        `src/forms/schema.${ext(
          config.language,
        )}`,
      );
    }
  }

  if (
    config.useZod &&
    !config.useHookForm
  ) {
    required.push(
      `src/schemas/common.schema.${ext(
        config.language,
      )}`,
    );
  }

  if (config.useZustand) {
    required.push(
      `src/state/zustand/app-store.${ext(config.language)}`,
      `src/state/zustand/index.${ext(config.language)}`,
    );
  }

  if (config.useShadcn) {
    required.push(`components.json`, `src/lib/utils.${ext(config.language)}`);
    for (const component of config.shadcnComponents || []) {
      required.push(`src/components/ui/${component}.${componentExt(config.language)}`);
    }
    if ((config.shadcnComponents || []).length) required.push(`src/components/ui/index.${ext(config.language)}`);
  }

  if (config.useRedux) {
    required.push(
      `src/store/store.${ext(config.language)}`,
      `src/store/root-reducer.${ext(
        config.language,
      )}`,
      `src/store/hooks.${ext(config.language)}`,
      `src/store/provider.${componentExt(
        config.language,
      )}`,
      `src/store/index.${ext(config.language)}`,
      `src/store/slices/index.${ext(
        config.language,
      )}`,
      `src/app/providers.${componentExt(
        config.language,
      )}`,
    );

    const features =
      config.projectType === "dashboard"
        ? config.dashboardFeatures.length
          ? config.dashboardFeatures
          : ["ui"]
        : ["ui"];

    for (const feature of features) {
      required.push(
        `src/features/${feature}/${feature}.slice.${ext(
          config.language,
        )}`,
        `src/features/${feature}/index.${ext(
          config.language,
        )}`,
      );
    }
  }

  for (const relative of required) {
    if (
      !(await exists(
        path.join(
          config.projectPath,
          relative,
        ),
      ))
    ) {
      problems.push(
        `${relative}: required by selected configuration but missing.`,
      );
    }
  }

  const absent = [];

  if (!config.useMotion) {
    absent.push(
      "src/lib/motion",
      "src/components/motion",
    );
  }

  if (!config.useLenis) {
    absent.push("src/lib/lenis");
  }

  if (!config.useRedux) {
    absent.push("src/store");
  }

  if (!config.useZustand) {
    absent.push("src/state/zustand");
  }

  if (!config.useShadcn) {
    absent.push("components.json", "src/components/ui");
  }

  if (!config.useReactQuery) {
    absent.push(
      "src/components/providers",
    );
  }

  if (!config.useHookForm) {
    absent.push("src/forms");
  }

  if (!config.useZod && !config.useHookForm) {
    absent.push("src/schemas");
  }

  if (!config.generateNavbar) {
    absent.push(
      "src/components/shared/navbar.js",
      "src/components/shared/navbar.tsx",
    );
  }

  if (!config.useTheme) {
    absent.push(
      "src/components/shared/theme-toggle.js",
      "src/components/shared/theme-toggle.tsx",
    );
  }

  for (const relative of absent) {
    if (
      await exists(
        path.join(
          config.projectPath,
          relative,
        ),
      )
    ) {
      problems.push(
        `${relative}: generated while disabled.`,
      );
    }
  }

  if (config.useShadcn) {
    const componentsJsonPath = path.join(config.projectPath, "components.json");
    if (!(await exists(componentsJsonPath))) {
      problems.push("components.json: required when shadcn/ui is enabled.");
    } else {
      try {
        const parsed = JSON.parse(await fs.readFile(componentsJsonPath, "utf8"));
        if (parsed.tsx !== (config.language === "ts")) problems.push("components.json: tsx setting does not match the selected language.");
        if (parsed.tailwind?.css !== "src/app/globals.css") problems.push("components.json: Tailwind CSS path is incorrect.");
      } catch {
        problems.push("components.json: invalid JSON.");
      }
    }
    const utils = path.join(config.projectPath, `src/lib/utils.${ext(config.language)}`);
    if (!(await exists(utils))) problems.push(`src/lib/utils.${ext(config.language)}: required by shadcn/ui but missing.`);
    for (const component of config.shadcnComponents || []) {
      const file = path.join(config.projectPath, "src/components/ui", `${component}.${componentExt(config.language)}`);
      if (!(await exists(file))) problems.push(`${path.relative(config.projectPath, file)}: selected shadcn/ui component is missing.`);
    }
  }

  if (!config.useShadcn) {
    // handled by absent checks below
  }

  if (config.styling === "global-css") {
    const css = await fs.readFile(
      path.join(
        config.projectPath,
        "src/app/globals.css",
      ),
      "utf8",
    );

    if (css.includes("@import \"tailwindcss\"")) {
      problems.push(
        "Global CSS mode still contains the Tailwind v4 import.",
      );
    }

    if (
      await exists(
        path.join(
          config.projectPath,
          "postcss.config.mjs",
        ),
      )
    ) {
      problems.push(
        "Global CSS mode still contains postcss.config.mjs.",
      );
    }
  }

  if (config.styling === "tailwind") {
    const css = await fs.readFile(
      path.join(
        config.projectPath,
        "src/app/globals.css",
      ),
      "utf8",
    );

    if (
      !css.includes(
        '@import "tailwindcss"',
      )
    ) {
      problems.push(
        "Tailwind mode is missing the Tailwind v4 import.",
      );
    }
  }

  const nextConfigRelative =
    config.language === "ts" ? "next.config.ts" : "next.config.mjs";
  const nextConfigPath = path.join(
    config.projectPath,
    nextConfigRelative,
  );

  if (await exists(nextConfigPath)) {
    const nextConfigSource = await fs.readFile(
      nextConfigPath,
      "utf8",
    );

    if (
      config.useReactCompiler &&
      !nextConfigSource.includes("reactCompiler")
    ) {
      problems.push(
        `${nextConfigRelative}: React Compiler is selected but not enabled in next.config.`,
      );
    }

    if (
      !config.useReactCompiler &&
      nextConfigSource.includes("reactCompiler")
    ) {
      problems.push(
        `${nextConfigRelative}: reactCompiler configuration present while disabled.`,
      );
    }
  }

  if (problems.length) {
    throw new Error(
      [
        "Generated project integrity check failed.",
        "",
        ...problems.map(
          (problem) =>
            `- ${problem}`,
        ),
      ].join("\n"),
    );
  }
}

async function verifyInstalledPackages(config, manifest) {
  if (
    config.packageManager === "yarn" &&
    (await exists(path.join(config.projectPath, ".pnp.cjs")))
  ) {
    return;
  }

  const missing = [];
  for (const name of [
    ...manifest.dependencies,
    ...manifest.devDependencies,
  ]) {
    const packagePath = path.join(
      config.projectPath,
      "node_modules",
      ...name.split("/"),
      "package.json",
    );

    if (!(await exists(packagePath))) {
      missing.push(name);
    }
  }

  if (missing.length) {
    throw new Error(
      [
        "Package manager exited successfully, but selected packages could not be verified.",
        "",
        "Missing from node_modules:",
        ...missing.map((name) => `- ${name}`),
        "",
        "The package-manager output above should be checked for warnings or skipped scripts.",
      ].join("\n"),
    );
  }
}


export { validateGeneratedFiles, verifyInstalledPackages };
