import { ext, componentExt } from "../../core/files.js";

function lenisSystem(config) {
  const component = componentExt(config.language);
  const types =
    config.language === "ts"
      ? `import type { ReactNode } from "react";\n\ntype LenisProviderProps = {\n  children: ReactNode;\n};\n\n`
      : "";
  return {
    config: `export const lenisConfig = { autoRaf: true };\n`,
    provider: `"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import { lenisConfig } from "./config";

${types}export function LenisProvider({ children }${
      config.language === "ts"
        ? ": LenisProviderProps"
        : ""
    }) {
  useEffect(() => {
    const lenis = new Lenis(lenisConfig);
    return () => lenis.destroy();
  }, []);

  return children;
}
`,
    index: `export { LenisProvider } from "./lenis-provider";\nexport { lenisConfig } from "./config";\n`,
    component,
  };
}


export { lenisSystem };
