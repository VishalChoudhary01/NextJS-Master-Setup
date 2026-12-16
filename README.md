<div align="center">

<a href="https://nextjs-master-setup.vercel.app">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./assets/brand/nextjs-master-dark.svg" />
    <img src="./assets/brand/nextjs-master-light.svg" width="330" alt="NextJS Master — Adaptive Next.js Project Generator" />
  </picture>
</a>

<p><strong>Build the Next.js project you actually need.</strong></p>

<p>
  Choose your project shape, language, styling, tools, integrations and application content.
  Generate a focused Next.js foundation that follows those decisions.
</p>

<p>
  <a href="https://nextjs-master-setup.vercel.app"><strong>Live website</strong></a>
  ·
  <a href="https://www.npmjs.com/package/nextjs-master-setup"><strong>npm package</strong></a>
  ·
  <a href="https://github.com/VishalChoudhary01/NextJS-Master-Setup"><strong>Source code</strong></a>
</p>

<p>
  <a href="https://www.npmjs.com/package/nextjs-master-setup"><img src="https://img.shields.io/npm/v/nextjs-master-setup?style=flat-square&label=npm" alt="npm version" /></a>
  <a href="https://www.npmjs.com/package/nextjs-master-setup"><img src="https://img.shields.io/npm/dm/nextjs-master-setup?style=flat-square&label=monthly%20downloads" alt="monthly npm downloads" /></a>
  <a href="./LICENSE"><img src="https://img.shields.io/badge/license-MIT-89703B?style=flat-square" alt="MIT license" /></a>
  <a href="https://nodejs.org"><img src="https://img.shields.io/badge/Node.js-%3E%3D20.12-89703B?style=flat-square&logo=node.js&logoColor=white" alt="Node.js 20.12 or newer" /></a>
</p>

</div>

---

## What is nextjs-master-setup?

<code>nextjs-master-setup</code> is an interactive CLI that helps you create a Next.js application around the choices you make.

It starts with the official <code>create-next-app</code> scaffold, then conditionally adds the dependencies, configuration, providers, components and application structure that match your selections. It can also validate the generated project before moving it into your chosen destination.

> **Define the project. Choose the stack. Generate only what belongs. Validate before you build.**

A small marketing site does not need the same architecture as a data-heavy dashboard. Instead of giving every project one oversized starter and asking you to remove what you do not use, the generator lets you decide first.

## Get started

You only need one command:

~~~bash
npx nextjs-master-setup@latest my-project
~~~

The interactive wizard guides you through the project configuration. When generation completes:

~~~bash
cd my-project
npm run dev
~~~

Open [http://localhost:3000](http://localhost:3000) to start working on your application.

The CLI installs dependencies with the package manager you selected. Use that package manager's development command if you chose pnpm, Yarn or Bun.

### See the workflow

The landing page includes an interactive walkthrough and a recorded CLI demonstration.

- [Explore the live product and feature walkthrough](https://nextjs-master-setup.vercel.app)
- [Watch the recorded CLI demo](./assets/nextjs-master-setup.mp4)

---

## Why use it?

A new Next.js project often needs more than the initial scaffold. Developers repeatedly configure styling, state, data fetching, animation, themes, forms, icons, UI primitives, providers and folder structure.

<code>nextjs-master-setup</code> turns that repeated setup into explicit project decisions.

| Without a conditional generator | With nextjs-master-setup |
|---|---|
| Start from a large fixed starter | Start by choosing the project you are building |
| Remove dependencies you do not need | Add only the capabilities you select |
| Delete unused providers and files | Generate matching integrations and structure |
| Manually wire libraries together | Generate the selected provider and configuration setup |
| Adapt a fixed page or dashboard template | Select the sections, pages or dashboard areas |
| Discover setup problems later | Build and run relevant checks before promotion |

### What this gives you

- **A project shaped around its purpose.** Choose a landing page, multi-page website or dashboard.
- **Less dependency overhead.** Optional packages are tied to the capabilities you select.
- **A cleaner starting structure.** Generated files and integrations follow the selected configuration.
- **Independent technology choices.** Redux Toolkit and Zustand can be selected separately.
- **JavaScript or TypeScript.** Keep the generated source in the language you prefer.
- **A checked result.** The generator validates generated files and runs the applicable build, type and lint checks.
- **A repeatable setup flow.** Use the same configuration process for different projects without maintaining a personal mega-starter.

---

## Choose what your project needs

Every option below is configurable in the wizard. Supporting a technology does not mean it is automatically included in every generated project.

| Area | Available choices |
|---|---|
| **Project type** | Landing Page · Website · Dashboard |
| **Language** | JavaScript · TypeScript |
| **Package manager** | npm · pnpm · Yarn · Bun |
| **Styling** | Tailwind CSS v4 · Global CSS |
| **Code quality** | ESLint · Biome · None |
| **React Compiler** | Optional |
| **Animation** | Motion |
| **Smooth scrolling** | Lenis |
| **Theme** | Light · Dark · System support with <code>next-themes</code> |
| **Client state** | Redux Toolkit · Zustand · Both · Neither |
| **Server state** | TanStack React Query |
| **Forms** | React Hook Form |
| **Validation** | Zod |
| **Icons** | React Icons · Lucide React · Both · Neither |
| **Utilities** | <code>clsx</code> · <code>tailwind-merge</code> |
| **UI primitives** | Optional shadcn/ui components |
| **Navigation** | Optional generated Navbar |
| **Application content** | Select sections, pages or dashboard features |

### Independent state management

Redux Toolkit and Zustand are separate choices. You can use one, both or neither.

| Redux Toolkit | Zustand | Generated state setup |
|:---:|:---:|---|
| Off | Off | No optional global-state library |
| On | Off | Redux Toolkit |
| Off | On | Zustand |
| On | On | Redux Toolkit + Zustand |

TanStack React Query is a separate option for server-state and asynchronous data workflows. It does not require you to select either global-state library.

### Motion and smooth scrolling are separate

Choose the combination that suits the experience:

- Motion only
- Lenis only
- Motion + Lenis
- Neither

### Forms and validation

React Hook Form and Zod can be selected independently. When both are selected, the generator includes the resolver integration that connects them. Selecting Zod without React Hook Form can still generate a reusable schema.

### Icons and utility helpers

React Icons and Lucide React can be used independently or together. On the Tailwind CSS path, <code>clsx</code> and <code>tailwind-merge</code> are also selectable utility choices. shadcn/ui manages the utility dependencies it requires.

---

## Generate the application structure too

The generator does not stop at choosing packages. You can also choose which application content should exist in the generated project.

### Landing Page

Choose from:

- Hero
- Features
- Testimonials
- Pricing
- FAQ
- Call to action

### Website

Choose the pages you need:

- About
- Contact
- Projects
- Blog

### Dashboard

Choose the product areas you want to start with:

- Overview
- Users
- Settings
- Products
- Orders

The Navbar is optional. Unselected sections, pages and dashboard features are not generated just because the CLI supports them.

---

## Optional shadcn/ui setup

Choose shadcn/ui when you want its component primitives in your project. The generator creates the shadcn configuration, utility helper and only the components you select.

Available primitives:

| Component | Use |
|---|---|
| Button | Actions and calls to action |
| Card | Grouped content surfaces |
| Input | Form input |
| Label | Form labels |
| Separator | Visual separation |
| Skeleton | Loading placeholders |

The generated files follow your selected language:

- TypeScript projects receive <code>.ts</code> and <code>.tsx</code> files.
- JavaScript projects receive <code>.js</code> and <code>.jsx</code> files.

**Compatibility:** shadcn/ui currently requires **Tailwind CSS v4** in this generator. The combination of shadcn/ui and Global CSS is rejected during configuration preflight instead of generating an unsupported setup.

---

## How generation works

The CLI follows a staged workflow:

~~~text
Your project choices
        ↓
Configuration preflight
        ↓
Create the Next.js scaffold
        ↓
Resolve selected package versions
        ↓
Generate matching files and integrations
        ↓
Install selected dependencies
        ↓
Validate the generated project
        ↓
Move the validated project to your destination
~~~

### Conditional by design

A selected capability should have the dependency, files and configuration needed to use it.

An unselected capability should not leave behind its optional package or integration.

Package versions are resolved from the npm registry at generation time using the configured distribution tags. This avoids treating the generator as a fixed bundle of old dependency versions.

### Validation before promotion

Generation takes place in a temporary staging directory. The project is moved to the requested destination only after the validation pipeline succeeds.

Depending on your selected language and code-quality tool, validation includes:

- Generated-file and import integrity checks.
- Verification of the selected installed packages.
- A Next.js production build.
- TypeScript type checking for TypeScript projects.
- ESLint or Biome checks when selected.

The generator does not overwrite an existing destination directory. Choose a new project name or destination before running it.

---

## Example configurations

These are examples of combinations you can build, not fixed presets.

### Minimal landing page

~~~text
Landing Page
JavaScript
Global CSS
No optional state library
Navbar
Hero + Features + CTA
~~~

### Animated marketing website

~~~text
Landing Page
TypeScript
Tailwind CSS v4
Motion + Lenis
Theme
React Icons
Navbar
Hero + Features + Pricing + FAQ + CTA
~~~

### Lightweight website

~~~text
Website
JavaScript
Tailwind CSS v4
Zustand
TanStack React Query
React Hook Form + Zod
About + Contact + Projects
~~~

### Structured dashboard

~~~text
Dashboard
TypeScript
Tailwind CSS v4
ESLint
Redux Toolkit
TanStack React Query
Theme
Overview + Users + Products + Orders + Settings
~~~

### shadcn-enabled application

~~~text
Landing Page
TypeScript
Tailwind CSS v4
Theme
shadcn/ui
Button + Card + Input
Hero + Features + CTA
~~~

---

## Generated project structure

The final tree depends on your choices. A project may include the following areas:

~~~text
my-project/
├── src/
│   ├── app/
│   │   ├── layout.*
│   │   ├── page.*
│   │   └── globals.css
│   ├── components/
│   │   ├── common/
│   │   ├── providers/
│   │   └── ui/             # selected shadcn primitives only
│   ├── config/
│   ├── features/
│   ├── lib/
│   ├── sections/           # selected landing sections
│   ├── state/              # selected Zustand setup
│   └── store/              # selected Redux setup
├── package.json
├── next.config.*
└── README.md
~~~

Some directories are conditional. For example, the generated project does not receive Redux files when Redux Toolkit is not selected, and the <code>ui/</code> directory is created only when shadcn components are selected.

---

## Requirements

Before running the CLI, make sure you have:

- **Node.js 20.12.0 or newer.**
- One supported package manager: npm, pnpm, Yarn or Bun.
- An internet connection to download the CLI, create the Next.js scaffold and retrieve the selected packages.

The CLI uses the package manager you choose for the generated application.

## CLI options

Show the available commands:

~~~bash
npx nextjs-master-setup@latest --help
~~~

Choose the generated language directly:

~~~bash
# JavaScript
npx nextjs-master-setup@latest my-project --js

# TypeScript
npx nextjs-master-setup@latest my-project --ts
~~~

Skip the interactive wizard and use its non-interactive defaults:

~~~bash
npx nextjs-master-setup@latest my-project --yes
~~~

Check the CLI version:

~~~bash
npx nextjs-master-setup@latest --version
~~~

---

## After generation

The CLI installs the selected dependencies before it reports success. Move into the generated project and start its development server with the package manager you selected.

| Package manager | Development command |
|---|---|
| npm | <code>npm run dev</code> |
| pnpm | <code>pnpm dev</code> |
| Yarn | <code>yarn dev</code> |
| Bun | <code>bun dev</code> |

To create a production build later, use the package manager's <code>build</code> script.

---

## Frequently asked questions

<details>
  <summary><strong>Does this replace create-next-app?</strong></summary>

  No. The CLI uses <code>create-next-app</code> to create the base Next.js application, then adds the selected integrations, dependencies and application structure.
</details>

<details>
  <summary><strong>Does every generated project include every supported library?</strong></summary>

  No. Optional dependencies, providers, components and templates follow the choices you make. The purpose is to avoid shipping a fixed stack to every project.
</details>

<details>
  <summary><strong>Can I use both Redux Toolkit and Zustand?</strong></summary>

  Yes. They are independent choices, so you can select Redux Toolkit, Zustand, both or neither.
</details>

<details>
  <summary><strong>Can I use JavaScript instead of TypeScript?</strong></summary>

  Yes. Choose JavaScript in the wizard or use the <code>--js</code> flag. The generated files and optional UI components follow the selected language.
</details>

<details>
  <summary><strong>Can I select shadcn/ui with Global CSS?</strong></summary>

  Not currently. The supported shadcn/ui generation path requires Tailwind CSS v4. The CLI checks this before generation and explains unsupported combinations.
</details>

<details>
  <summary><strong>Will it overwrite a folder with the same project name?</strong></summary>

  No. The CLI stops when the destination directory already exists. Choose a different name or remove the existing directory yourself before retrying.
</details>

<details>
  <summary><strong>Is nextjs-master-setup a runtime dependency?</strong></summary>

  No. It is a project-generation CLI. The generated application receives only the packages required by the configuration you selected.
</details>

---

## Project links

- **Live website:** [nextjs-master-setup.vercel.app](https://nextjs-master-setup.vercel.app)
- **npm package:** [nextjs-master-setup](https://www.npmjs.com/package/nextjs-master-setup)
- **Source repository:** [VishalChoudhary01/NextJS-Master-Setup](https://github.com/VishalChoudhary01/NextJS-Master-Setup)
- **Landing-page repository:** [VishalChoudhary01/NextJS-Master](https://github.com/VishalChoudhary01/NextJS-Master)
- **Changelog:** [CHANGELOG.md](./CHANGELOG.md)
- **License:** [MIT](./LICENSE)

## Contributing

Issues, ideas and pull requests are welcome.

For local development:

~~~bash
git clone https://github.com/VishalChoudhary01/NextJS-Master-Setup.git
cd NextJS-Master-Setup
npm install
~~~

Run the available checks:

~~~bash
npm test
~~~

The test script runs the CLI syntax check, manifest/preflight checks, smoke tests, capability tests, regression wizard tests and generated fixtures.

When contributing, keep conditional generation intact: a selected capability should be integrated, and an unselected capability should not leave unnecessary files or dependencies behind.

## Author

**Vishal Kumar Choudhary**  
Creator and maintainer of <code>nextjs-master-setup</code>.

## License

MIT © 2026 Vishal Kumar Choudhary. See [LICENSE](./LICENSE) for details.

<div align="center">

**Choose the stack. Generate the architecture. Start building.**

<a href="https://nextjs-master-setup.vercel.app">nextjs-master-setup.vercel.app</a>

</div>
