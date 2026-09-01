function providersFile(config) {
  const imports = [];
  const wrappers = [];

  if (config.useTheme) {
    imports.push(`import { ThemeProvider } from "next-themes";`);
    wrappers.push({
      open: `<ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>`,
      close: `</ThemeProvider>`,
    });
  }
  if (config.useRedux) {
    imports.push(`import { StoreProvider } from "@/store/provider";`);
    wrappers.push({ open: `<StoreProvider>`, close: `</StoreProvider>` });
  }
  if (config.useReactQuery) {
    imports.push(
      `import { QueryProvider } from "@/components/providers/query-provider";`,
    );
    wrappers.push({
      open: `<QueryProvider>`,
      close: `</QueryProvider>`,
    });
  }
  if (config.useLenis) {
    imports.push(`import { LenisProvider } from "@/lib/lenis";`);
    wrappers.push({
      open: `<LenisProvider>`,
      close: `</LenisProvider>`,
    });
  }

  if (!wrappers.length) return null;

  let content = "{children}";
  for (let i = wrappers.length - 1; i >= 0; i -= 1) {
    content = `${wrappers[i].open}\n      ${content}\n    ${wrappers[i].close}`;
  }

  const types =
    config.language === "ts"
      ? `\nimport type { ReactNode } from "react";\n\ntype ProvidersProps = { children: ReactNode };\n`
      : "";

  return `"use client";

${imports.join("\n")}
${types}
export function Providers({ children }${
    config.language === "ts" ? ": ProvidersProps" : ""
  }) {
  return (
    ${content}
  );
}
`;
}


export { providersFile };
