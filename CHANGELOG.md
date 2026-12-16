# Changelog

## 0.4.3

### Added

- Refreshed the public README with the NextJS Master brand, product feature documentation, and live website links.
- Added light and dark brand logo assets to the published package.

### Fixed

- Synchronized the CLI `--version` output with the package version.
- Replaced outdated website links in the README with the live Vercel site.

## 0.4.0

### Added

- Added conditional shadcn/ui support for Tailwind CSS v4 projects.
- Added `components.json` generation aligned with the generated project language and source aliases.
- Added selective shadcn primitives: Button, Card, Input, Label, Separator, and Skeleton.
- Added shadcn dependency implications without changing existing independent capability choices.
- Added regression coverage for shadcn off/on, selected component generation, and Redux + Zustand + shadcn combinations.

### Compatibility

- Existing Motion, Lenis, Theme, Redux Toolkit, Zustand, React Query, RHF/Zod, icon, utility, Navbar, and project-type conditions remain independent.
- shadcn/ui is intentionally limited to Tailwind CSS v4 in this release; Global CSS + shadcn is rejected during configuration preflight.


## 0.3.11

### Improved

- **The wizard's live terminal output showed the internal temp staging
  path instead of your actual project location.** Because generation
  always happens in a temp staging directory first (validated, then
  moved to your real destination), every tool invoked during the
  process -- `create-next-app` ("Creating a new Next.js app in
  C:\...\Temp\...", "Success! Created X at ..."), `npm install`, `next
  build`, `tsc`, `eslint`, `biome` -- streamed its own console output
  live, and that output naturally referenced the staging path it was
  actually running against. This was confusing and made the internal
  staging mechanism visible when it's meant to be an implementation
  detail. Fixed: every line of live-streamed output from every step is
  now rewritten in place so it shows your real, final destination path
  instead of the staging path -- both the native-separator form and the
  forward-slash form some tools print regardless of OS. Verified end-to-
  end with a full real run (scaffold through promotion) and confirmed
  zero remaining staging-path references anywhere in the captured
  output.

## 0.3.10

### Critical

- **A fully generated, installed, and validated project could get stuck
  in (or in the worst case, deleted from) the temporary staging
  directory** if the final "promote to destination" step hit a
  filesystem error -- which is quite plausible on Windows immediately
  after `next build`/`eslint`/`tsc` have just touched hundreds of files
  (antivirus real-time scanning, brief OS file-handle retention). Two
  compounding bugs:
  1. `moveDirectory()` had no retry logic at all -- a single transient
     `EBUSY`/`EACCES`/`ENOTEMPTY` on the first attempt was fatal.
  2. Worse, the failure handler in `main()` treated *any* error at *any*
     stage identically: it unconditionally deleted the staging directory
     and printed "generation did not finish successfully" -- even when
     generation, install, build, typecheck, and lint had all already
     succeeded and only the final move failed. In the worst case this
     silently destroyed a fully working project over a transient
     filesystem hiccup, while telling the user generation itself had
     failed.

  Fixed both: `moveDirectory()` now retries with backoff (up to ~7
  attempts, several seconds) on transient errors before giving up, which
  should make this essentially a non-issue in practice. And the failure
  handler now tracks whether validation actually completed -- if a
  failure happens only during promotion after that point, the staged
  project is never deleted, and the error message clearly states the
  project is fully valid and exactly where to find it (with a ready-to-
  run `move`/`mv` command), instead of the previous "failed" message.
  Verified the retry/backoff and cp+rm fallback logic directly against
  simulated EBUSY/EXDEV/permanent-error scenarios (rename retried and
  recovered; EXDEV fell back to copy+remove immediately without wasted
  retries; a genuinely permanent error still fails fast; a cleanup-only
  failure after a successful copy no longer destroys the promoted
  project).

## 0.3.9

### Critical (Windows)

- **Windows: project names/paths got corrupted with a stray embedded quote,
  causing valid names to be rejected** (e.g. a project named `test` created
  under a path containing a space, such as
  `C:\Users\VISHAL KUMAR\Desktop\...\test`, failed with `Could not create a
  project called "test""` even though `test` is a perfectly valid name).
  Root cause: `commandSpec()` manually builds and quotes the full `cmd.exe
  /d /s /c "<command line>"` string itself (needed to invoke `npx.cmd`
  correctly on Windows), but Node's `spawn()` applies its *own* default
  argument escaping on Windows regardless (`windowsVerbatimArguments`
  defaults to `false`) — so the already-quoted string got re-escaped a
  second time, corrupting embedded quotes in any argument containing a
  space (which includes any project path under a directory with a space in
  it, e.g. most `C:\Users\<First Last>\...` home directories). Fixed by
  passing `windowsVerbatimArguments: true` on Windows, telling Node to pass
  the pre-built, pre-escaped command line through untouched. Verified by
  implementing the actual Windows/MSVCRT command-line parsing algorithm and
  confirming our constructed command line round-trips back to the exact
  original argument list (including a project path containing a space)
  with no corruption.

## 0.3.8


All items below were found by actually running the generator end-to-end
(real `npm install`, real `next build`, real `eslint`/`tsc`/`biome`, real
`npm pack` + install of the packed tarball) — not by code review alone.

### Critical

- **The CLI never ran when installed and invoked normally.** npm's `bin`
  mechanism installs the CLI as a symlink
  (`node_modules/.bin/nextjs-master-setup -> ../nextjs-master-setup/bin/cli.js`).
  The entry-point guard compared the raw, unresolved `process.argv[1]`
  against `import.meta.url`, which never matched through that symlink, so
  `main()` silently never ran — `npx nextjs-master-setup@latest my-app`,
  or the installed binary, produced no output and no project, with exit
  code 0. Fixed by resolving both sides with `fs.realpathSync` before
  comparing. Verified against the actual packed tarball via both `npm
  install <tarball>` + the installed `.bin` symlink, and `npx <tarball>`.

- **React Compiler was installed but never enabled.** Selecting "Use React
  Compiler? Yes" added `babel-plugin-react-compiler` as a devDependency,
  but `next.config` never set `reactCompiler: true`, so the capability was
  dead weight — installed but unused. Fixed, and added a validation check
  (`reactCompiler` must appear in `next.config` iff selected) so this
  class of bug can't silently recur.

### Correctness

- **Two validation checks were silently disabled.** Double-escaped regex
  literals (`\\s`, `\\.`, `\\b` instead of `\s`, `\.`, `\b`) meant the
  "TypeScript syntax in a JS project" check and the "route file has no
  default export" check could never match anything. Fixed; both now
  correctly catch broken output (verified with a deliberately broken
  fixture).

- **`--yes` (non-interactive mode) didn't skip most prompts.** Only 6 of
  ~20 questions respected `--yes`; the 13 capability yes/no prompts and
  the section/page/feature multiselects still prompted interactively,
  making `--yes` unusable for CI or scripting despite being documented in
  `--help`. Fixed — `--yes` now fully bypasses the wizard with sensible
  defaults.

- **`bun build` silently ran the wrong thing.** `build` is a reserved Bun
  subcommand (its bundler), so `bun build` never executed the
  `package.json` "build" script. Unified all validation-step script
  invocations to the explicit `run` form (`<manager> run build`, `run
  lint`, `run typecheck`), which works identically and correctly across
  npm/pnpm/yarn/bun.

- **`tsc --noEmit` was generated but never run.** The `typecheck` script
  existed in `package.json` for TypeScript projects but `runValidation()`
  never executed it. It's now a real gate, run after the Next.js build.

- **ESLint 10.x currently crashes when paired with `eslint-config-next`**
  (`contextOrFilename.getFilename is not a function` — an open upstream
  incompatibility between ESLint 10's removed `context.getFilename()` API
  and `eslint-config-next`'s bundled `eslint-plugin-react`, which hasn't
  been updated for it yet). Resolving `eslint`'s "latest" dist-tag blindly
  produced a broken install. Pinned `eslint` to the `maintenance` dist-tag
  (ESLint's own last-working-9.x release published for exactly this
  transition) instead of a hardcoded version, so the pin tracks upstream
  maintenance releases and can be dropped once the ecosystem catches up.

- **A real ESLint failure in generated code.** `react-hooks/set-state-in-
  effect` flags the standard next-themes hydration-guard pattern (`useEffect
  (() => setMounted(true), [])`) — also an open, unresolved upstream
  disagreement (this is the officially documented next-themes pattern).
  Scoped a single, explained `eslint-disable-next-line` to that one line
  rather than weakening the rule project-wide.

- **Biome was effectively unusable.** The generated `biome.json` had no
  file exclusions, so once a project was built, `biome check` scanned the
  entire `.next` build output and `node_modules`, producing thousands of
  false diagnostics. It also lacked Tailwind v4 CSS parser support
  (`css.parser.tailwindDirectives`), causing parse errors on the generated
  `globals.css`, and had no exclusion for `public/`, so Next.js's own
  default placeholder SVGs failed an accessibility rule. Fixed the
  generated config (excludes `.next`/`node_modules`/`out`/`build`/`public`,
  enables Tailwind directive parsing, uses the non-deprecated `rules.preset`
  key) and added an auto-fix step (`biome check --write --unsafe`) before
  the final read-only gate, since Biome's default formatting/import-order
  opinions (tabs, sorted imports) will never exactly match hand-authored
  template strings and hand-tuning every template to match would break
  again on Biome's next default change.

### Minor

- Reordered `layout.tsx`/`layout.jsx` generation so all imports precede
  the `metadata` export (was previously valid JS but poor practice and a
  potential lint-rule trip-up).
- Removed a dead-code no-op check
  (`config.useReactQuery && !config.useReactQuery`, always `false`).
- `biome.json`'s `$schema` URL now uses the actual resolved Biome version
  instead of a hardcoded, drift-prone one.
- Bumped version to 0.3.8 and added `test:smoke` / `test:fixtures` / `test`
  scripts to `package.json` so the existing test files are actually
  reachable via `npm test`.

### Verification performed

- Full non-interactive (`--yes`) run through the real, unmodified `main()`
  pipeline (scaffold → resolve → generate → install → validate → build →
  typecheck → lint → promote) for a maximal-capability config (TS,
  Tailwind, ESLint, Motion, Lenis, Theme, Lucide, tailwind-merge, Navbar).
- Full run for Dashboard + JS + Redux + React Query + React Hook Form +
  Zod + Biome, confirming Redux slice/reducer registration exactly matches
  selected dashboard features and the RHF+Zod resolver is actually wired
  into the generated form.
- `npm pack`, then `npm install <tarball>` into a clean consumer project
  and invocation via the real `node_modules/.bin` symlink, and separately
  via `npx <tarball>` — both produce a fully working, validated project.

### Added
- Added optional Zustand state management support.
- When enabled, the generator installs `zustand` and creates `src/state/zustand/app-store.<ext>` plus `src/state/zustand/index.<ext>`.
- Zustand is isolated from the existing Redux `src/store` architecture, so Redux and Zustand can be selected together without path collisions.
- Added conditional dependency and generated-file integrity tests for Zustand on/off behavior.

## 0.4.0 — Theme Token Button Fix

- Fixed primary action foreground/background theming across Tailwind CSS v4, Global CSS, and shadcn/ui templates.
- Standardized light/dark primary tokens: light uses a dark primary with white foreground; dark uses a white primary with black foreground.
- Removed hard-coded `dark:bg-white` / `dark:text-black` button overrides from generated templates.
- Added a defensive CSS-variable fallback to the generated shadcn default Button.
- Kept Navbar CTA styling token-driven and theme-aware.
