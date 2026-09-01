import { shadcnSelected } from "../shadcn.js";

function navbar(config) {
  const tailwind = config.styling === "tailwind";
  // Render the project name as a JSX expression, not raw text. JSON.stringify
  // safely represents the JavaScript string while avoiding react/no-unescaped-entities
  // when the generated brand contains characters such as quotes.
  const brandName = `{${JSON.stringify(config.projectName)}}`;
  const classes = tailwind
    ? {
        header:
          "sticky top-0 z-20 border-b border-border bg-background/90 backdrop-blur",
        nav:
          "mx-auto flex min-h-18 w-[min(100%-2rem,72rem)] items-center justify-between gap-4",
        brand: "font-bold tracking-tight text-foreground",
        links: "flex items-center gap-5 text-sm",
        link: "text-foreground/80 hover:text-foreground",
        actions: "flex items-center gap-4",
      }
    : {
        header: "site-header",
        nav: "site-nav",
        brand: "site-brand",
        links: "site-nav-links",
        link: "nav-link",
        actions: "site-nav-actions",
      };

  const imports = [`import Link from "next/link";`];
  if (config.useTheme) {
    imports.push(`import { ThemeToggle } from "@/components/shared/theme-toggle";`);
  }
  if (shadcnSelected(config, "button")) {
    imports.push(`import { Button } from "@/components/ui/button";`);
  }

  const cta = shadcnSelected(config, "button")
    ? `<Button asChild variant="default"><Link href="/#cta">Get started</Link></Button>`
    : `<Link href="/#cta" className="${tailwind ? "inline-flex items-center justify-center gap-2 rounded-md border border-border bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90" : "button"}">Get started</Link>`;
  const controlsClass = tailwind
    ? "flex items-center gap-2"
    : "site-nav-controls";

  return `${imports.join("\n")}
export function Navbar() {
  return (
    <header className="${classes.header}">
      <div className="${classes.nav}">
        <Link href="/" className="${classes.brand}">
          ${brandName}
        </Link>

        <div className="${classes.actions}">
          <nav className="${classes.links}">
            <Link href="/" className="${classes.link}">Home</Link>
          </nav>
          <div className="${controlsClass}">
            ${cta}
            ${config.useTheme ? "<ThemeToggle />" : ""}
          </div>
        </div>
      </div>
    </header>
  );
}
`;
}


export { navbar };
