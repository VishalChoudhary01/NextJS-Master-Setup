import { componentExt } from "../../core/files.js";
import { shadcnSelected } from "../shadcn.js";

function themeToggle(config) {
  const iconImport = config.useLucide
    ? `import { Moon, Sun } from "lucide-react";\n`
    : "";
  const dark = config.useLucide ? "<Sun size={17} />" : '"☀"';
  const light = config.useLucide ? "<Moon size={17} />" : '"☾"';
  const useShadcnButton = shadcnSelected(config, "button");
  const className =
    config.styling === "tailwind"
      ? "inline-flex size-10 items-center justify-center"
      : "theme-toggle";
  const buttonOpen = useShadcnButton
    ? `<Button
      type="button"
      aria-label={isDark ? "Switch to light theme" : "Switch to dark theme"}
      onClick={() => setTheme(isDark ? "light" : "dark")}
      className="${className}"
    >`
    : `<button\n      type="button"\n      aria-label={isDark ? "Switch to light theme" : "Switch to dark theme"}\n      onClick={() => setTheme(isDark ? "light" : "dark")}\n      className="${className}"\n    >`;
  const buttonClose = useShadcnButton ? "</Button>" : "</button>";
  const importBlock = `${useShadcnButton ? `import { Button } from "@/components/ui/button";\n` : ""}${iconImport}`;
  const mountedFallback = useShadcnButton
    ? `<Button type="button" aria-label="Toggle theme" className="${className}" disabled />`
    : `<button type="button" aria-label="Toggle theme" className="${className}" disabled />`;

  return `"use client";

import { useEffect, useState } from "react";
import { useTheme } from "next-themes";
${importBlock}
export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time mount flag to avoid a hydration mismatch.
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      ${mountedFallback}
    );
  }

  const isDark = resolvedTheme === "dark";

  return (
    ${useShadcnButton ? `<Button\n      type="button"\n      aria-label={isDark ? "Switch to light theme" : "Switch to dark theme"}\n      onClick={() => setTheme(isDark ? "light" : "dark")}\n      className="${className}"\n    >\n      {isDark ? ${dark} : ${light}}\n    ${buttonClose}` : `${buttonOpen}\n      {isDark ? ${dark} : ${light}}\n    ${buttonClose}`}
  );
}
`;
}

export { themeToggle };
