import { capitalize } from "../helpers.js";

function rootPage(config) {
  if (config.projectType === "landing") {
    const imports = config.sections
      .map((section) => {
        const component = section === "cta" ? "CTA" : capitalize(section);
        return `import { ${component} } from "@/sections/${section}";`;
      })
      .join("\n");
    const elements = config.sections
      .map((section) => {
        const component = section === "cta" ? "CTA" : capitalize(section);
        return `      <${component} />`;
      })
      .join("\n");

    return `${imports ? `${imports}\n\n` : ""}export default function Home() {\n  return (\n    <>\n${elements}\n    </>\n  );\n}\n`;
  }

  const title =
    config.projectType === "dashboard"
      ? "Your dashboard starts here."
      : "Your website starts here.";
  return `export default function Home() {\n  return (\n    <main className="${
    config.styling === "tailwind"
      ? "mx-auto flex min-h-[70vh] w-[min(100%-2rem,72rem)] items-center py-20"
      : "page"
  }">\n      <section>\n        <p className="${
    config.styling === "tailwind" ? "text-sm text-muted-foreground" : "muted"
  }">${config.projectType === "dashboard" ? "Dashboard" : "Website"}</p>\n        <h1 className="${
    config.styling === "tailwind"
      ? "mt-2 text-5xl font-bold tracking-tight"
      : "section-title"
  }">${title}</h1>\n      </section>\n    </main>\n  );\n}\n`;
}


export { rootPage };
