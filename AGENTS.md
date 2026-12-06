# @thednp/event-listener

## Project Overview

`@thednp/event-listener` is a TypeScript-sourced event listener for efficient
web applications, built on the subscribe-publish pattern. The library is
around 700 bytes when minified and is browser-first: it targets `Element`,
`Document`, `Window`, and `MediaQueryList` targets.

The implementation is organized around native `Map` registries, which provide
exact add/remove behavior without deconstructing function objects. Multiple
listeners can register on the same target, even for the same event type; a
single `globalListener` per target dispatches to all of them when the event
fires. Listener options such as `once` are honored at registration, listeners
are detached with the options they were attached with, and removal can be
lazy. The public surface is `addListener` and `removeListener` with the `on`
and `off` aliases, the `globalListener` dispatcher, the `registry` store, the
`version` string, and event types adapted from React. Builds are ESM
(`dist/index.js`) and UMD (`dist/index.umd.js`) with declarations and source
maps.

## Documentation

- [README](README.md): features, installation, CDN links, and usage examples.
- [Changelog](CHANGELOG.md): release history using Keep a Changelog structure.
- [llms.txt](llms.txt): curated documentation and source map for LLMs.
- [Documentation site](https://thednp.github.io/event-listener): live demo
  backed by the pages in `docs/`.
- [Vite+ guide](https://viteplus.dev/guide/): official documentation for the
  development toolchain.

## Project Map

- `src/index.ts`: public API — `addListener`, `removeListener`, `on`, `off`,
  `globalListener`, `registry`, `version` — and all dispatch internals.
- `src/types.ts`: event, event handler, and registry type definitions
  adapted from React.
- `test/`: browser-mode suites covering adding, removing, binding to class
  instances, and listener options.
- `test/fixtures/`: listeners and DOM helpers shared by the tests.
- `docs/`: GitHub Pages demo. The demo scripts are plain script-tag code and
  are lint-ignored; `docs/index.umd.js` is a generated copy of the UMD build.
- `vite.config.ts`: single Vite+ configuration for staged checks, formatting,
  linting, browser testing with coverage, and library packaging.
- `dist/`: generated package bundles and declarations; never edit by hand.

## API Usage

The package exports `addListener` and `removeListener` with the `on` and
`off` aliases, the `globalListener` dispatcher, the `registry` store, the
`version` string, and React-adapted event types. Handlers are invoked with
the registered target as `this` and receive the DOM event typed as
`NativeEvent`. Multiple listeners per target and event type are allowed;
they share a single native `addEventListener` through `globalListener`,
which is attached when the first listener registers and detached when the
last one is removed.

```js
import * as Listener from "@thednp/event-listener";

// register and remove; `on`/`off` alias `addListener`/`removeListener`
function handleClick(e: Listener.NativeEvent) {
  console.log(e.currentTarget, this === e.currentTarget); // `this` is the target
}
Listener.on(document.getElementById("app"), "click", handleClick);
Listener.off(document.getElementById("app"), "click", handleClick);

// options pass through to `addEventListener`, plus `once` handling
Listener.on(target, "click", handleClick, { once: true }); // auto-removed after one invoke
Listener.on(window, "scroll", handleScroll, { passive: true });
Listener.on(target, "click", handleClick, true); // capture

// lazy removal: detaching reuses the options saved at registration
Listener.on(target, "click", handleClick, { passive: true });
Listener.off(target, "click", handleClick); // removed with the saved options

// inspect the exported registry: Record<string, Map<target, Map<listener, options>>>
Object.keys(Listener.registry); // event types that have registered listeners
Listener.version; // package version string
```

The UMD build exposes the same API as the `EventListener` global:

```html
<script src="https://cdn.jsdelivr.net/npm/@thednp/event-listener/dist/index.umd.js"></script>
<script>
  EventListener.on(document, "click", handler, { once: true });
</script>
```

Valid targets are `Element`, `Document`, `Window`, and `MediaQueryList`
(see the `PossibleEventTarget` type). Handler and event types such as
`NativeEventHandler` and `MouseEvent` are exported for consumer typing, as
shown in the README.

## Development Commands

Use Vite+ commands from the repository root:

```sh
vp install                 # Install dependencies after pulling changes.
vp check                   # Check formatting, lint, and TypeScript types.
vp check --fix             # Apply safe formatting and lint fixes.
vp test                    # Run the browser test suite once.
vpr test                   # Clean coverage, then run the test suite.
vp test watch              # Run tests in watch mode.
vpr build                  # Pack the library and copy bundles into docs/.
vp run dev                 # Serve the docs demo from package.json.
vp toolchain               # Inspect active Vite+ tool versions.
```

`vp test`, `vp build`, and `vp dev` are built-in commands. Use
`vp run <name>` when intentionally invoking a `package.json` script with that
name. Tests run in Chromium through the Vitest browser mode; run
`vpx playwright install --with-deps chromium` when browser binaries are
missing.

## Code Conventions

- Follow the existing strict TypeScript configuration and avoid `any` in new
  library code.
- Keep relative source imports consistent with existing files, including
  their `.ts` extensions (for example `./types.ts`).
- Keep the public API in `src/index.ts` and shared types in `src/types.ts`;
  re-export types with `export type` as required by `isolatedModules`.
- Preserve `/* istanbul ignore ... @preserve */` hints on defensive branches;
  the `@preserve` token is required for coverage instrumentation. The publish
  check verifies these hints never leak into `dist/`.
- Preserve the public exports, method signatures, and options behavior unless
  a reviewed change explicitly requires it. Add or update JSDoc for public
  API changes, and update README and CHANGELOG when consumer-facing behavior
  changes.

## Testing

Import test APIs from `vite-plus/test`. Add regression coverage for every bug
fix and tests for every new public behavior. Tests run in Chromium through
the Vitest browser mode provider; use `test/fixtures/` for listeners and DOM
setup shared across suites, and `vi.waitUntil`/`vi.waitFor` for asynchronous
event assertions.

Run `vp check` and `vp test` for source or test changes. Also run `vpr build`
when changing package entry points, build configuration, declarations, or
public exports. Use `vp check --continue-on-error` when collecting multiple
independent diagnostics. Coverage must stay at 100%; a drop is a blocker, not
a setting to relax.

## Publish Check

Run this checklist before creating a release tag or publishing to npm. Work
through it in order from the repository root, run every command listed, and
fix any finding before moving on. Never report an item as complete without
running its command.

### Build and dist output

- Run `vpr build` and confirm it succeeds, regenerating `dist/` and the
  `docs/` bundle copies from the code being released.
- Confirm no `istanbul ignore` comments leak into the bundles:
  `grep -l "istanbul ignore" dist/*.js` returns nothing. Source maps may still
  contain them through `sourcesContent`; that is expected and must not be
  stripped.
- Confirm `dist/` contains all six artifacts (`index.js`, `index.d.ts`, and
  their source maps, plus `index.umd.js` and its source map), and the ESM
  build keeps JSDoc.
- Confirm only the UMD bundle carries a license banner:
  `head -1 dist/index.umd.js` starts with
  `/*! @thednp/event-listener UMD v<version> ... */` with no `$package`
  placeholder, while `head -1 dist/index.js` starts with source content, not a
  banner. Banners are `/*!` legal comments that downstream minifiers preserve,
  so an ESM or CJS banner would leak into the builds of dependent libraries.
- Confirm the public exports resolve at runtime:
  `node -e "import('./dist/index.js').then((m) => console.log(m.version))"`
  prints the version from `package.json`.

### Documentation and manifest

- README, AGENTS.md, llms.txt, and CHANGELOG.md describe the implementation
  as it ships: exports, commands, and release notes match the built output.
  Update `wiki/` the same way when the folder exists.
- README and other `*.md` guides include an installation section listing npm,
  pnpm, bun, and vp (Vite+), in that exact order, each with its package
  manager's add command.
- `CHANGELOG.md` has a dated entry for the release version describing
  user-visible changes.
- `package.json` `version` is bumped from the latest release tag. Run
  `vp up --latest` and commit lockfile changes so dependencies and catalog
  entries are current.
- Preview the published tarball with `vp pm pack -- --dry-run` and confirm
  its contents match the `files` list exactly, with nothing missing, extra,
  or stale.

### Validation

- `vp check` passes with no formatting issues, warnings, lint errors, or type
  errors.
- `vp test` passes with 100% statement, branch, function, and line coverage.
  Coverage is enabled in `vite.config.ts`; treat a drop below 100% as a
  blocker, not a setting to relax.

### Tooling and workflows

- No Deno tooling remains in live project surfaces:
  `grep -rniE "deno (fmt|lint|run|test|add)|setup-deno" package.json pnpm-workspace.yaml vite.config.ts .github/workflows README.md llms.txt`
  returns nothing. Some repositories previously used `deno fmt` or
  `deno lint`; Vite+ replaces both with `vp fmt` and `vp lint`. Historical
  mentions inside CHANGELOG release notes or this checklist are allowed.
- `.github/workflows/ci.yml` and `publish.yml` use the current
  `voidzero-dev/setup-vp` release and only commands that exist (`vp`, `vpr`,
  `vp exec`, `vp pm`).
- Both workflows install the Playwright browser before testing with
  `vpx playwright install --with-deps chromium` only when `playwright` is
  listed in the `package.json` dependencies; remove the step when it is not.
- The publish workflow runs the same commands validated locally (`vpr test`,
  `vp pm publish --provenance`) and nothing else.

## Boundaries

- Always preserve unrelated and uncommitted user work.
- Always add regression tests for correctness fixes.
- Ask before adding dependencies, changing public API compatibility, altering
  package exports, or making broad architectural changes.
- Never commit secrets or edit `node_modules/`, `coverage/`, or `dist/` by
  hand.
- Do not mechanically "fix" the script-tag demo code in `docs/`; it is
  intentionally lint-ignored.
- Do not modify the generated Vite+ section by hand; `vp config` owns the
  content between its markers. Keep project-specific guidance outside them.

<!--VITE PLUS START-->

# Using Vite+, the Unified Toolchain for the Web

This project is using Vite+, a unified toolchain built on top of Vite, Rolldown, Vitest, tsdown, Oxlint, Oxfmt, and Vite Task. Vite+ wraps runtime management, package management, and frontend tooling in a single global CLI called `vp`. Vite+ is distinct from Vite, and it invokes Vite through `vp dev` and `vp build`. Run `vp help` to print a list of commands and `vp <command> --help` for information about a specific command.

Docs are local at `node_modules/vite-plus/docs` or online at https://viteplus.dev/guide/.

## Built-in Commands vs Scripts

`vp <name>` runs a built-in command. `vp run <name>` runs a `package.json` script or a `vite.config.ts` task. Scripts cannot overwrite built-ins, so `vp dev` and `vp run dev` may do different things. Check `package.json` and `vite.config.ts` first, and run `vp run <name>` when the project defines a script or task with that name.

## Running Scripts

Run TypeScript and JavaScript files with `vpx <file>`, for example `vpx ./scripts/seed.ts --dry-run`. It handles enums, decorators, JSX, and tsconfig `paths`, so do not add `tsx` or `ts-node` to run scripts. `vpx --watch <file>` reruns the file when a file it uses changes, in place of `tsx watch`. `vp node <file>` runs plain Node.js.

## Tool Versions

Run `vp toolchain` to show versions and relationships in the active Vite+
release. Add a tool name to select part of the graph. For example, run
`vp toolchain vite`. Use `--global` to ignore the local `vite-plus` package. Use
`vp why <package>` to show the package-manager dependency graph.

## Review Checklist

- [ ] Run `vp install` after pulling remote changes and before getting started.
- [ ] Run `vp check` and `vp test` to format, lint, type check and test changes.
- [ ] Check if there are `vite.config.ts` tasks or `package.json` scripts necessary for validation, run via `vp run <script>`.
- [ ] If setup, runtime, or package-manager behavior looks wrong, run `vp env doctor` and include its output when asking for help.

<!--VITE PLUS END-->
