import { capitalize } from "../helpers.js";
import { shadcnSelected, templateButton } from "../shadcn.js";

function sectionSource(config, section) {
  const copy = {
    hero: [
      "Launch faster.",
      "A focused starting point with only the capabilities you selected.",
    ],
    features: [
      "Everything starts here.",
      "Keep sections isolated, reusable and easy to replace.",
    ],
    testimonials: [
      "Loved by early users.",
      "A testimonial section ready for your customer stories.",
    ],
    pricing: [
      "Simple pricing.",
      "A pricing section ready for your plans and positioning.",
    ],
    faq: [
      "Frequently asked questions.",
      "A focused place for common questions and answers.",
    ],
    cta: [
      "Ready to build?",
      "Your generated project is editable from the first file.",
    ],
  }[section];
  const component = section === "cta" ? "CTA" : capitalize(section);

  if (section === "hero") {
    if (config.styling === "tailwind") {
      const imports = [];
      if (config.useMotion) imports.push(`import { Reveal } from "@/components/motion/reveal";`);
      if (shadcnSelected(config, "button")) imports.push(`import { Button } from "@/components/ui/button";`);
      const content = `<p className="text-sm font-semibold uppercase tracking-[0.08em] text-muted-foreground">Next.js Starter</p>\n\n<h1 className="mt-3 max-w-[13ch] text-6xl font-bold leading-[0.95] tracking-[-0.055em] text-foreground">${copy[0]}</h1>\n\n<p className="mt-5 max-w-2xl text-lg text-muted-foreground">${copy[1]}</p>\n\n<div className="mt-8 flex flex-wrap gap-3">\n          ${templateButton(config, "Start building", { className: "", type: "button" })}\n          <a href="#features" className="inline-flex items-center justify-center rounded-md border border-border px-4 py-2 text-sm font-medium text-foreground">Explore</a>\n        </div>`;
      const inner = config.useMotion ? `<Reveal>\n          ${content}\n        </Reveal>` : content;
      return `${imports.length ? `${imports.join("\n")}\n\n` : ""}export function Hero() {\n  return (\n    <section className="min-h-[72vh] flex items-center">\n      <div className="mx-auto w-[min(100%-2rem,72rem)] py-20">\n        ${inner}\n      </div>\n    </section>\n  );\n}\n`;
    }
    const imports = shadcnSelected(config, "button")
      ? `import { Button } from "@/components/ui/button";\n`
      : "";
    const action = shadcnSelected(config, "button")
      ? `<Button asChild><a href="#features">Explore</a></Button>`
      : `<a href="#features" className="button">Explore</a>`;
    return `${imports}export function Hero() {\n  return (\n    <section className="hero">\n      <div className="container hero-inner">\n        <p className="eyebrow">Next.js Starter</p>\n        <h1 className="hero-title">${copy[0]}</h1>\n        <p className="muted">${copy[1]}</p>\n        <div style={{ marginTop: "1.5rem", display: "flex", gap: "0.75rem", flexWrap: "wrap" }}>\n          ${shadcnSelected(config, "button") ? `<Button>Start building</Button>` : `<a href="#features" className="button">Start building</a>`}\n          ${action}\n        </div>\n      </div>\n    </section>\n  );\n}\n`;
  }

  const imports = [];
  if (section === "features" && shadcnSelected(config, "card")) {
    imports.push(`import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";`);
  }
  if (section === "faq" && shadcnSelected(config, "separator")) {
    imports.push(`import { Separator } from "@/components/ui/separator";`);
  }
  if (shadcnSelected(config, "button") && section === "cta") {
    imports.push(`import { Button } from "@/components/ui/button";`);
  }
  if (section === "features" && shadcnSelected(config, "skeleton")) {
    imports.push(`import { Skeleton } from "@/components/ui/skeleton";`);
  }

  const classes =
    config.styling === "tailwind"
      ? {
          section: "mx-auto w-[min(100%-2rem,72rem)] py-20",
          title: "text-4xl font-bold tracking-tight text-foreground",
          grid: "mt-8 grid gap-4 md:grid-cols-3",
          card: "rounded-xl border border-border bg-card p-5 text-card-foreground",
          muted: "mt-2 text-muted-foreground",
        }
      : {
          section: "section container",
          title: "section-title",
          grid: "card-grid",
          card: "card",
          muted: "muted",
        };

  if (section === "features" && shadcnSelected(config, "card")) {
    const cards = ["Focused", "Composable", "Ready"];
    return `${imports.join("\n")}\n\nexport function ${component}() {\n  return (\n    <section id="features" className="${classes.section}">\n      <h2 className="${classes.title}">${copy[0]}</h2>\n      <div className="${classes.grid}">\n        ${cards.map((title, index) => `<Card>\n          <CardHeader><CardTitle>${title}</CardTitle></CardHeader>\n          <CardContent><p className="${classes.muted}">${index === 0 ? copy[1] : index === 1 ? "Each section remains independently replaceable." : "The generator maps selected options into real files."}</p></CardContent>\n        </Card>`).join("\n        ")}\n        ${shadcnSelected(config, "skeleton") ? `<Card>\n          <CardHeader><CardTitle>Loading state</CardTitle></CardHeader>\n          <CardContent><Skeleton className="h-4 w-2/3" /><Skeleton className="mt-2 h-4 w-full" /></CardContent>\n        </Card>` : ""}\n      </div>\n    </section>\n  );\n}\n`;
  }

  if (section === "faq" && shadcnSelected(config, "separator")) {
    return `${imports.join("\n")}\n\nexport function ${component}() {\n  return (\n    <section id="faq" className="${classes.section}">\n      <h2 className="${classes.title}">${copy[0]}</h2>\n      <div className="mt-8">\n        <p className="${classes.muted}">${copy[1]}</p>\n        <Separator className="my-6" />\n        <p className="${classes.muted}">The generated section remains easy to replace with your own content.</p>\n      </div>\n    </section>\n  );\n}\n`;
  }

  if (section === "cta" && shadcnSelected(config, "button")) {
    return `${imports.join("\n")}\n\nexport function ${component}() {\n  return (\n    <section id="cta" className="${classes.section}">\n      <h2 className="${classes.title}">${copy[0]}</h2>\n      <p className="${classes.muted}">${copy[1]}</p>\n      <div className="mt-6">\n        <Button>Continue</Button>\n      </div>\n    </section>\n  );\n}\n`;
  }

  return `${imports.length ? `${imports.join("\n")}\n\n` : ""}export function ${component}() {\n  return (\n    <section id="${section}" className="${classes.section}">\n      <h2 className="${classes.title}">${copy[0]}</h2>\n      <div className="${classes.grid}">\n        <article className="${classes.card}">\n          <h3>Focused</h3>\n          <p className="${classes.muted}">${copy[1]}</p>\n        </article>\n        <article className="${classes.card}">\n          <h3>Composable</h3>\n          <p className="${classes.muted}">Each section remains independently replaceable.</p>\n        </article>\n        <article className="${classes.card}">\n          <h3>Ready</h3>\n          <p className="${classes.muted}">The generator maps selected options into real files.</p>\n        </article>\n      </div>\n    </section>\n  );\n}\n`;
}


export { sectionSource };
