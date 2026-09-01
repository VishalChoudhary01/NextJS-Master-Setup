function cssFor(config) {
  if (config.styling === "tailwind") {
    return `@import "tailwindcss";

@custom-variant dark (&:where(.dark, .dark *));

:root {
  --background: #ffffff;
  --foreground: #111827;
  --card: #ffffff;
  --card-foreground: #111827;
  --popover: #ffffff;
  --popover-foreground: #111827;
  --primary: #111827;
  --primary-foreground: #ffffff;
  --secondary: #f2f4f7;
  --secondary-foreground: #111827;
  --muted: #f2f4f7;
  --muted-foreground: #667085;
  --surface: #f8fafc;
  --border: #e4e7ec;
  --input: #e4e7ec;
  --ring: #98a2b3;
  --accent: #f2f4f7;
  --accent-foreground: #111827;
  --destructive: #dc2626;
  --destructive-foreground: #ffffff;
  --radius: 0.75rem;
}

html {
  scroll-behavior: smooth;
  color-scheme: light;
}

${
  config.useTheme
    ? `html.dark {
  color-scheme: dark;
  --background: #0b0d10;
  --foreground: #f5f7fa;
  --card: #12161d;
  --card-foreground: #f5f7fa;
  --popover: #12161d;
  --popover-foreground: #f5f7fa;
  --primary: #ffffff;
  --primary-foreground: #000000;
  --secondary: #1a1f27;
  --secondary-foreground: #f5f7fa;
  --muted: #1a1f27;
  --muted-foreground: #98a2b3;
  --surface: #12161d;
  --border: #2a2f38;
  --input: #2a2f38;
  --ring: #667085;
  --accent: #1a1f27;
  --accent-foreground: #f5f7fa;
  --destructive: #ef4444;
  --destructive-foreground: #ffffff;
}
`
    : ""
}
@theme inline {
  --color-background: var(--background);
  --color-foreground: var(--foreground);
  --color-card: var(--card);
  --color-card-foreground: var(--card-foreground);
  --color-popover: var(--popover);
  --color-popover-foreground: var(--popover-foreground);
  --color-primary: var(--primary);
  --color-primary-foreground: var(--primary-foreground);
  --color-secondary: var(--secondary);
  --color-secondary-foreground: var(--secondary-foreground);
  --color-muted: var(--muted);
  --color-muted-foreground: var(--muted-foreground);
  --color-surface: var(--surface);
  --color-border: var(--border);
  --color-input: var(--input);
  --color-ring: var(--ring);
  --color-accent: var(--accent);
  --color-accent-foreground: var(--accent-foreground);
  --color-destructive: var(--destructive);
  --color-destructive-foreground: var(--destructive-foreground);
}

html {
  scroll-behavior: smooth;
  color-scheme: light;
}
${config.useTheme ? "html.dark { color-scheme: dark; }" : ""}

*, *::before, *::after { box-sizing: border-box; }

body {
  min-height: 100vh;
  margin: 0;
  background: var(--background);
  color: var(--foreground);
  font-family: Arial, Helvetica, sans-serif;
}

@layer base {
  a { color: inherit; text-decoration: none; }
  button, input, textarea, select { font: inherit; }
  button { cursor: pointer; }
}
`;
  }

  return `:root {
  --background: #ffffff;
  --foreground: #111827;
  --card: #ffffff;
  --card-foreground: #111827;
  --popover: #ffffff;
  --popover-foreground: #111827;
  --primary: #111827;
  --primary-foreground: #ffffff;
  --secondary: #f2f4f7;
  --secondary-foreground: #111827;
  --muted: #f2f4f7;
  --muted-foreground: #667085;
  --surface: #f8fafc;
  --border: #e4e7ec;
  --input: #e4e7ec;
  --ring: #98a2b3;
  --accent: #f2f4f7;
  --accent-foreground: #111827;
  --destructive: #dc2626;
  --destructive-foreground: #ffffff;
  --radius: 0.75rem;
}

${
  config.useTheme
    ? `html.dark {
  color-scheme: dark;
  --background: #0b0d10;
  --foreground: #f5f7fa;
  --card: #12161d;
  --card-foreground: #f5f7fa;
  --popover: #12161d;
  --popover-foreground: #f5f7fa;
  --primary: #ffffff;
  --primary-foreground: #000000;
  --secondary: #1a1f27;
  --secondary-foreground: #f5f7fa;
  --muted: #1a1f27;
  --muted-foreground: #98a2b3;
  --surface: #12161d;
  --border: #2a2f38;
  --input: #2a2f38;
  --ring: #667085;
  --accent: #1a1f27;
  --accent-foreground: #f5f7fa;
  --destructive: #ef4444;
  --destructive-foreground: #ffffff;
}
`
    : ""
}
* { box-sizing: border-box; }
body {
  min-height: 100vh;
  margin: 0;
  background: var(--background);
  color: var(--foreground);
  font-family: Arial, Helvetica, sans-serif;
  text-rendering: optimizeLegibility;
}
@layer base {
  a { color: inherit; text-decoration: none; }
  button, input, textarea, select { font: inherit; }
  button { cursor: pointer; }
}
::selection { background: var(--foreground); color: var(--background); }
.container { width: min(100% - 2rem, 72rem); margin-inline: auto; }
.section { padding-block: clamp(4rem, 9vw, 8rem); }
.page { width: min(100% - 2rem, 72rem); margin-inline: auto; padding-block: 5rem; }
.site-header { position: sticky; top: 0; z-index: 20; border-bottom: 1px solid var(--border); background: color-mix(in srgb, var(--background) 92%, transparent); backdrop-filter: blur(12px); }
.site-nav { width: min(100% - 2rem, 72rem); min-height: 4.5rem; margin-inline: auto; display: flex; align-items: center; justify-content: space-between; gap: 1rem; }
.site-brand { font-weight: 700; }
.site-nav-actions { display: flex; align-items: center; gap: 1rem; }
.site-nav-controls { display: flex; align-items: center; gap: .5rem; }
.site-nav-links { display: flex; align-items: center; gap: 1.25rem; font-size: .95rem; }
.nav-link { opacity: .82; }
.nav-link:hover { opacity: 1; }
.theme-toggle { display: inline-flex; align-items: center; justify-content: center; width: 2.5rem; height: 2.5rem; border: 1px solid var(--border); border-radius: .65rem; background: var(--surface); color: var(--foreground); }
.hero { min-height: 72vh; display: grid; align-items: center; }
.hero-inner { padding-block: 5rem; }
.hero-title { max-width: 13ch; margin: .75rem 0 1rem; font-size: clamp(2.75rem, 8vw, 6rem); line-height: .95; letter-spacing: -.055em; }
.eyebrow { color: var(--muted-foreground); font-size: .85rem; font-weight: 600; letter-spacing: .08em; text-transform: uppercase; }
.muted { color: var(--muted-foreground); }
.section-title { margin: 0; font-size: clamp(2rem, 5vw, 3.5rem); line-height: 1; letter-spacing: -.04em; }
.card-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 1rem; margin-top: 2rem; }
.card { padding: 1.25rem; border: 1px solid var(--border); border-radius: 1rem; background: var(--surface); }
/* Primary actions use the active primary/primary-foreground theme pair. */
.button { display: inline-flex; align-items: center; justify-content: center; gap: .5rem; padding: .65rem 1rem; border: 1px solid var(--border); border-radius: .65rem; background: var(--primary); color: var(--primary-foreground); transition: opacity .2s ease; }
.button:hover { opacity: .9; }
@media (max-width: 768px) { .site-nav-links { display: none; } .card-grid { grid-template-columns: 1fr; } }
`;
}

export { cssFor };
