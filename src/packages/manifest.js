function dependencyNames(config) {
  const dependencies = [];
  const devDependencies = [];

  if (config.useMotion) dependencies.push("motion");
  if (config.useLenis) dependencies.push("lenis");
  if (config.useTheme) dependencies.push("next-themes");
  if (config.useRedux) {
    dependencies.push("@reduxjs/toolkit", "react-redux");
  }
  if (config.useReactQuery) {
    dependencies.push("@tanstack/react-query");
  }
  if (config.useZustand) dependencies.push("zustand");
  if (config.useHookForm) dependencies.push("react-hook-form");
  if (config.useZod) dependencies.push("zod");
  if (config.useHookForm && config.useZod) {
    dependencies.push("@hookform/resolvers");
  }
  if (config.useLucide) dependencies.push("lucide-react");
  if (config.useReactIcons) dependencies.push("react-icons");
  if (config.styling === "tailwind" && config.useClsx) {
    dependencies.push("clsx");
  }
  if (config.styling === "tailwind" && config.useTailwindMerge) {
    dependencies.push("tailwind-merge");
  }

  if (config.useShadcn) {
    dependencies.push("clsx", "tailwind-merge");
    if (config.shadcnComponents?.includes("button")) {
      dependencies.push("class-variance-authority", "@radix-ui/react-slot");
    }
    if (config.shadcnComponents?.includes("separator")) {
      dependencies.push("@radix-ui/react-separator");
    }
  }

  if (config.codeQuality === "eslint") {
    devDependencies.push("eslint", "eslint-config-next");
  }
  if (config.codeQuality === "biome") {
    devDependencies.push("@biomejs/biome");
  }
  if (config.styling === "tailwind") {
    devDependencies.push("tailwindcss", "@tailwindcss/postcss");
  }
  if (config.useReactCompiler) {
    devDependencies.push("babel-plugin-react-compiler");
  }

  return {
    dependencies: [...new Set(dependencies)],
    devDependencies: [...new Set(devDependencies)],
  };
}

export { dependencyNames };
