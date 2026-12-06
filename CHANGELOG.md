# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [2.1.1] - 2026-12-06

### Added

- Expanded `AGENTS.md` into a full agent guide with a project overview,
  documentation links, a source map, API usage examples, development
  commands, code conventions, testing guidance, and contribution boundaries.
- Added a Publish Check section to `AGENTS.md` covering dist output hygiene,
  documentation and manifest consistency, test validation with full coverage,
  and tooling and workflow requirements, including the Deno remnants check and
  the npm, pnpm, bun, and vp installation guide order.

### Changed

- Excluded Istanbul coverage hints from the dist output through a
  build-time-only transform; source-level directives remain available for
  coverage instrumentation.
- Ships the license banner only in the UMD bundle; the ESM output no longer
  embeds one, since `/*!` legal comments survive downstream minification and
  would otherwise leak into the builds of dependent libraries.
- Updated the installation guide to list npm, pnpm, bun, and vp (Vite+) in
  that order.
- Improved the docs demo with a styled, dark-mode-aware interface, per-event
  trigger counters, instance add and remove controls, and live `registry` and
  `version` stats; fixed the `DOMContentLoaded` fallback passing a string as
  the listener target.

### Fixed

- Fixed the ESM and UMD builds inlining the entire `package.json` (including
  `scripts` and `devDependencies`) just to expose the `version` export:
  `src/index.ts` now reads `pkg.version` directly instead of destructuring,
  which lets the bundler tree-shake the manifest. The ESM build shrinks from
  ~4.9Kb to ~2.6Kb and the UMD build from ~2.9Kb to ~1Kb, and neither ships
  development metadata anymore.

## [2.1.0] - 2026-12-04

### Added

- Added Vite+ as the unified toolchain for formatting, linting, type checking,
  testing, packaging, and task execution, replacing Deno, standalone Vite and
  Vitest, tsdown, and the pnpm-only script layer.
- Added a single `vite.config.ts` holding staged-file hooks, `vp fmt` and
  `vp lint` settings, browser Vitest (Playwright, Chromium) with istanbul
  coverage, and `vp pack` library builds.
- Added `pnpm-workspace.yaml` with the shared Vite+ toolchain catalog and
  supply-chain policy settings.
- Added `AGENTS.md` with generated Vite+ guidance and included it, together
  with `CHANGELOG.md`, `CLAUDE.md`, and `llms.txt`, in the published files.

### Changed

- Replaced tsdown with `vp pack` for library packaging; the ESM and UMD
  outputs, declarations, and source maps keep their existing file names.
- Updated npm scripts to Vite+ commands: `vp dev`, `vp test`, `vp pack`,
  `vp fmt`, `vp lint`, and `vpx`; `format` now runs `vp fmt src` instead of
  `deno fmt src`.
- Updated TypeScript to `7.0.2`, `@types/node` to `^26`, and Playwright to
  `^1.65`; dev dependencies are versioned through the workspace catalog with
  `vite-plus` as the only direct toolchain dependency.
- Migrated tests to `vite-plus/test` imports and Vitest v5 while preserving
  mock call history and partial, case-insensitive locator matching through
  documented compatibility settings.
- Enabled `declaration`, `declarationMap`, and `isolatedModules` in the
  TypeScript configuration; tests are now covered by `tsc --noEmit` and the
  type-aware linter.
- Rewrote the GitHub Actions workflows for Vite+: `voidzero-dev/setup-vp`
  replaces the separate pnpm, Deno, Node.js, and dependency-cache steps; CI
  runs `vp check`, `vp test` with coverage, and `vpr build`; publishing uses
  `vp pm publish` with provenance; CodeQL triggers on the full toolchain
  configuration paths.
- Applied `vp fmt` (Oxfmt) formatting across sources, tests, docs, README,
  and workflow files.
- Excluded generated `dist/` output and the `docs/` demo scripts from lint,
  and generated bundle copies from formatting.

### Fixed

- Fixed the ESM build failing to emit declarations by importing the package
  manifest with `with { type: "JSON" }` import attributes; `vp pack` now
  produces `index.js`, `index.d.ts`, and their source maps again.
- Fixed type re-exports in `src/types.ts` to use `export type` as required
  by `isolatedModules`.
- Restored the Playwright Chromium installation step in CI, without which the
  browser test suite cannot run on the Vite+ runner.
- Fixed the `tsc -noEmit` script typo to `--noEmit`.
- Converted Chai property assertions in tests to explicit equality
  assertions, removed unused parameters, and added explicit types to the
  test fixtures to satisfy the type-aware linter.
