<div align="center">

<p align="center">
  <img
    src="https://github.com/VishalChoudhary01/NextJS-Master-Setup/blob/main/assets/nextjs_master_setup.png"
    alt="nextjs-master-setup"
    width="104"
  />
</p>

<br />

# nextjs-master-setup

### Build the Next.js project you actually need.

<p align="center">
  A condition-driven Next.js CLI generator that turns project decisions into a focused, working application — without starting from a giant stack you have to clean up later.
</p>

<br />

<pre>npx nextjs-master-setup@latest my-project</pre>

<br />

[![npm](https://img.shields.io/npm/v/nextjs-master-setup?style=flat-square&label=npm)](https://www.npmjs.com/package/nextjs-master-setup)
[![license](https://img.shields.io/badge/license-MIT-black?style=flat-square)](./LICENSE)

<br />

`Conditional setup` · `Latest official releases` · `Validated output`

<br />

**One setup. One command. A project shaped around what you actually selected.**

</div>

---

## See it in action

Watch `nextjs-master-setup` move from project decisions to a generated and validated Next.js foundation.

<div align="center">

<video controls width="900">
  <source src="./assets/nextjs-master-setup.mp4" type="video/mp4" />
  Your browser does not support the video element.
</video>

</div>

<p align="center">
  <sub>Select your requirements → generate the stack → validate the result → start building.</sub>
</p>



---

## Why nextjs-master-setup?

Starting a Next.js project is easy.

The repetitive part is everything around it:

- Which styling system?
- Which state library?
- Do I need server-state management?
- Should animation be included?
- Do I need smooth scrolling?
- Do I need a theme system?
- Which icon library?
- Do I need forms and validation?
- Should shadcn/ui be included?
- Which sections, pages, or dashboard features belong in this project?

Many starter templates answer those questions by shipping one large stack and asking you to remove what you do not need.

`nextjs-master-setup` takes the opposite approach:

<div align="center">

### Decide first. Generate second.

</div>

You choose the project requirements first. The generated project is then shaped around those decisions.

---

## What it solves

A landing page does not necessarily need Redux.

A small application may need Zustand but not React Query.

A dashboard may benefit from Redux Toolkit, React Query, and a theme.

Another project may intentionally use both Redux and Zustand.

`nextjs-master-setup` makes those decisions explicit instead of forcing every project into the same starter architecture.

### Before

```text
Start with a large starter
        ↓
Remove packages you do not need
        ↓
Remove files and providers
        ↓
Fix configuration
        ↓
Adjust the structure
        ↓
Start building
```

### With nextjs-master-setup

```text
Choose what the project needs
        ↓
Generate the selected stack
        ↓
Generate matching files + configuration
        ↓
Integrate selected capabilities
        ↓
Validate the result
        ↓
Start building
```

---

## One setup. The pieces you actually need.

`nextjs-master-setup` is built around **conditional generation**.

A capability is not included simply because the generator supports it.

```text
Selected capability
        ↓
Relevant dependency
        ↓
Relevant files
        ↓
Relevant configuration
        ↓
Relevant integration
        ↓
Validated project
```

And when a capability is not selected:

```text
Capability = No
        ↓
No unnecessary dependency
No unnecessary architecture
No unnecessary integration
```

The same idea applies to both **technology choices** and **application templates**.

---

## Dependency freshness

When a capability is selected, `nextjs-master-setup` is designed to prefer the **current stable release available from the official package registry**, where a compatible release is available.

The goal is to avoid turning the generator into a frozen dependency bundle while keeping generation conditional and validated.

```text
Selected capability
        ↓
Resolve current official release
        ↓
Install only what was selected
        ↓
Generate matching integration
        ↓
Validate
```

> **Latest where available. Conditional by design.**

Because package releases and compatibility can change over time, unsupported combinations should be rejected or handled explicitly rather than silently producing a broken project.

---

## What you can choose

| Area | Options |
|---|---|
| **Project** | Landing Page / Website / Dashboard |
| **Language** | JavaScript / TypeScript |
| **Styling** | Tailwind CSS v4 / Global CSS |
| **Code quality** | ESLint / Biome / None |
| **Animation** | Motion |
| **Smooth scrolling** | Lenis |
| **Theme** | next-themes |
| **State** | Redux Toolkit / Zustand / both / neither |
| **Server state** | TanStack React Query |
| **Forms** | React Hook Form |
| **Validation** | Zod |
| **Icons** | Lucide React / React Icons / both / neither |
| **Utilities** | `clsx` / `tailwind-merge` |
| **UI** | shadcn/ui + selected primitives |
| **Navigation** | Optional Navbar |
| **Structure** | Selected sections / pages / dashboard features |

> **Supporting a technology does not mean every generated project contains it.**

---

## A quick mental model

Think of the generator as a project decision layer:

```text
                         Your requirements
                                 │
                 ┌───────────────┼───────────────┐
                 │               │               │
              Project           Stack          Content
                 │               │               │
          Landing / Website   Tailwind          Hero
          Dashboard           Global CSS        Features
                              Motion            Pricing
                              Lenis             FAQ
                              Zustand           CTA
                              Redux             Pages
                              Theme             Dashboard
                 │               │               │
                 └───────────────┼───────────────┘
                                 ↓
                         Generated application
                                 ↓
                            Validation
                                 ↓
                          Ready to develop
```

---

## State management stays independent

Redux Toolkit and Zustand are independent selections.

| Redux | Zustand | Result |
|:---:|:---:|---|
| No | No | No global state library |
| Yes | No | Redux architecture |
| No | Yes | Zustand architecture |
| Yes | Yes | Redux + Zustand |

That means you can intentionally choose **either, both, or neither**.

---

## Animation + smooth scrolling

These are separate capabilities.

```text
Motion only
Lenis only
Motion + Lenis
Neither
```

Choose Motion when the project needs an animation layer.

Choose Lenis when the project needs smooth scrolling.

The two capabilities do not have to travel together.

---

## Theme support

Theme support is optional.

When selected, the generated project can include theme infrastructure such as:

- `next-themes`
- a theme provider
- a theme toggle
- semantic theme tokens

Example semantic values:

```text
--primary
--primary-foreground
--background
--foreground
--muted
--muted-foreground
```

This gives generated UI a consistent semantic foundation across light and dark themes.

---

## shadcn/ui when you actually need it

`shadcn/ui` is an optional capability.

When enabled, the generator handles the supported shadcn setup as part of project generation and generates only the primitives you selected.

```text
Choose shadcn
      ↓
Choose primitives
      ↓
Configure the project
      ↓
Resolve required dependencies
      ↓
Generate selected UI
      ↓
Integrate with templates
      ↓
Validate
```

### Current primitives

| Component | Purpose |
|---|---|
| **Button** | Actions, CTAs, navigation actions |
| **Card** | Structured content surfaces |
| **Input** | Form controls |
| **Label** | Form labels |
| **Separator** | Visual boundaries |
| **Skeleton** | Loading placeholders |

### JavaScript or TypeScript

The shadcn setup follows the language you selected:

```text
TypeScript → .ts / .tsx
JavaScript  → .js / .jsx
```

For example:

```text
TypeScript
→ button.tsx
→ card.tsx
→ utils.ts
```

```text
JavaScript
→ button.jsx
→ card.jsx
→ utils.js
```

A JavaScript project is not silently converted to TypeScript.

### shadcn + Tailwind CSS v4

The supported shadcn path in this release is:

```text
Tailwind CSS v4 + shadcn/ui → supported
Global CSS + shadcn/ui      → not supported
```

Unsupported combinations are rejected instead of producing a partially configured project.

### `cn()` and utility composition

Generated shadcn projects can use the standard composition pattern:

```text
shadcn/ui
    ↓
  cn()
    ↓
clsx + tailwind-merge
```

For plain Tailwind projects, `clsx` and `tailwind-merge` can remain independently selectable.

---

## Selective application templates

Conditional generation is not limited to npm packages.

It also applies to the actual application content.

### Landing pages

Possible sections include:

```text
Hero
Features
Testimonials
Pricing
FAQ
CTA
```

Selecting:

```text
Hero
Features
CTA
```

means those are the sections generated for the project.

### Websites

Website projects can select the pages they need instead of receiving every available page.

### Dashboards

Dashboard projects can select product areas such as:

```text
Overview
Users
Products
Orders
Settings
```

Only selected features belong in the generated application.

---

## Example setups

These examples show how different requirements can produce different foundations.

### Minimal landing page

```text
Landing Page
+ TypeScript
+ Global CSS
+ ESLint
+ Navbar
+ Hero
```

### Animated marketing site

```text
Landing Page
+ TypeScript
+ Tailwind CSS v4
+ ESLint
+ Motion
+ Lenis
+ Theme
+ Navbar
+ Selected sections
```

### Lightweight client-state application

```text
Website
+ TypeScript
+ Tailwind CSS v4
+ Zustand
+ Selected pages
```

### Structured dashboard

```text
Dashboard
+ TypeScript
+ Tailwind CSS v4
+ ESLint
+ Redux Toolkit
+ React Query
+ Theme
+ Selected features
```

### shadcn project

```text
Landing Page
+ TypeScript
+ Tailwind CSS v4
+ Theme
+ Zustand
+ React Icons
+ shadcn/ui
+ Button
+ Card
+ Navbar
+ Hero
+ Features
+ CTA
```

---

## What a generated project can look like

The exact tree is conditional on the choices made during generation.

A shadcn-enabled example can look like:

```text
my-project/
├── components.json
└── src/
    ├── app/
    ├── components/
    │   ├── common/
    │   ├── motion/
    │   ├── providers/
    │   ├── shared/
    │   └── ui/
    │       ├── button.*
    │       ├── card.*
    │       ├── input.*
    │       ├── label.*
    │       ├── separator.*
    │       └── skeleton.*
    ├── config/
    ├── features/
    ├── lib/
    ├── sections/
    ├── state/
    └── store/
```

> The real tree is conditional. A project does not receive every folder simply because the generator supports it.

---

## Built for developer trust

A generator is only useful when the generated result can be trusted.

The validation flow is designed around the selected configuration rather than treating successful package installation as the definition of success.

```text
Developer choices
        ↓
Generated project
        ↓
Validation
        ↓
Build
        ↓
Lint / typecheck
        ↓
Ready to develop
```

The contract is simple:

```text
Selected capability
→ should exist and work
```

```text
Unselected capability
→ should not leave unnecessary architecture behind
```

The npm artifact is also tested separately from the development checkout so the packaged CLI is verified as a real consumer experience.

---

## What gets validated

Generated projects can be checked for:

```text
✓ package configuration
✓ selected dependencies
✓ absence of unselected dependencies
✓ generated files
✓ imports
✓ provider wiring
✓ selected templates
✓ Next.js build
✓ ESLint / Biome
✓ TypeScript typecheck where applicable
```

A capability should be both **present** and **usable**.

---

## One command to get started

The core workflow is intentionally simple:

```bash
npx nextjs-master-setup@latest my-project
```

Then:

```text
Choose the project
        ↓
Choose the language
        ↓
Choose the styling
        ↓
Choose the capabilities
        ↓
Choose the application structure
        ↓
Generate
        ↓
Validate
        ↓
Start building
```

---

## Installation

Create a project directly from npm:

```bash
npx nextjs-master-setup@latest my-project
```

Then follow the interactive choices.

The generator builds the corresponding project foundation from those selections.

---

## Supported package managers

| Package manager | Install | Development |
|---|---|---|
| **npm** | `npm install` | `npm run dev` |
| **pnpm** | `pnpm install` | `pnpm dev` |
| **Yarn** | `yarn install` | `yarn dev` |
| **Bun** | `bun install` | `bun dev` |

---

## Why this approach is different

| Traditional starter | `nextjs-master-setup` |
|---|---|
| Start with everything | Start with your requirements |
| Remove unused packages | Generate selected packages |
| Clean up unused architecture | Generate matching architecture |
| Manually wire integrations | Wire selected integrations |
| Receive a fixed template | Select project content |
| Validate after cleanup | Validate the generated result |

> The goal is not to maximize the number of included technologies.
>
> The goal is to generate the project that belongs to the decisions you made.

---

## What `nextjs-master-setup` is not

It is not:

- a giant static starter containing every possible technology
- a UI component library
- a runtime dependency for generated applications
- a replacement for Next.js
- a tool for silently upgrading an existing application

It is a:

> **Conditional Next.js project generator.**

---

## In one sentence

> **`nextjs-master-setup` turns developer choices into a focused Next.js application by selecting the stack, generating the architecture and templates that belong in the project, wiring the selected integrations, and validating the result.**

---

## Requirements

Use the runtime and tooling requirements supported by the current project configuration.

The generated application follows the language, styling, tooling, and capability selections made during setup.

---

## Documentation & project files

Useful project resources:

- [Changelog](./CHANGELOG.md)
- [License](./LICENSE)
- [nextjs-master-setup on npm](https://www.npmjs.com/package/nextjs-master-setup)

---

## Contributing

A practical contribution flow is:

```text
Clone
  ↓
Install
  ↓
Run locally
  ↓
Make changes
  ↓
Test
  ↓
Open a PR
```

Use the repository's existing scripts and test setup when working on changes.

---

## Author

**Vishal Kumar Choudhary**

Creator and developer of `nextjs-master-setup`.

---

## License

MIT License — Copyright (c) 2026 Vishal Kumar Choudhary

See [`LICENSE`](./LICENSE) for the full license text.

<br />

<div align="center">

<sub>Choose the stack. Generate the architecture. Start building.</sub>

</div>
