import { defineConfig } from "vite-plus";
import { playwright } from "vite-plus/test/browser-playwright";
import pkg from "./package.json" with { type: "JSON" };

const NAME = "EventListener";

const year = new Date().getFullYear();
const banner = `/*!
* @thednp/event-listener $package v${pkg.version} (${pkg.homepage})
* Copyright ${year} © ${pkg.author}
* Licensed under MIT (https://github.com/thednp/event-listener/blob/main/LICENSE)
*/`;
const miniBanner = `/*! @thednp/event-listener $package v${pkg.version} | ${pkg.author} © ${year} | ${pkg.license}-License */`;

export default defineConfig({
  staged: {
    "*": "vp check --fix",
  },
  optimizeDeps: {
    include: ["@vitest/coverage-istanbul"],
  },
  fmt: {
    ignorePatterns: ["dist/**", "docs/index.umd.js", "docs/index.umd.js.map"],
  },
  lint: {
    jsPlugins: [{ name: "vite-plus", specifier: "vite-plus/oxlint-plugin" }],
    rules: { "vite-plus/prefer-vite-plus-imports": "error" },
    ignorePatterns: ["dist/**", "docs/**"],
    options: { typeAware: true, typeCheck: true },
  },
  test: {
    // Vitest v4 compatibility: preserve mock call history.
    // Remove after tests no longer rely on calls from setup or earlier tests.
    // https://viteplus.dev/guide/vitest-v5#remove-unneeded-compatibility-settings
    // https://vitest.dev/guide/migration/#clearmocks-is-enabled-by-default
    clearMocks: false,
    globals: true,
    browser: {
      locators: {
        // Vitest v4 compatibility: keep partial, case-insensitive locator matching.
        // Remove after updating locators for full, case-sensitive matches.
        // https://viteplus.dev/guide/vitest-v5#remove-unneeded-compatibility-settings
        // https://vitest.dev/guide/migration/#locators-are-strict-by-default
        exact: false,
      },
      enabled: true,
      provider: playwright({}),
      instances: [{ browser: "chromium" }],
      ui: false,
      headless: true,
    },
    coverage: {
      provider: "istanbul",
      reporter: ["html", "text", "lcov"],
      enabled: true,
      include: ["src/**/*.{ts,tsx}"],
    },
  },
  pack: [
    {
      // ES
      entry: {
        index: "src/index.ts",
      },
      target: "esnext",
      platform: "browser",
      exports: true,
      format: ["esm"],
      dts: true,
      clean: true,
      sourcemap: true,
      globalName: NAME,
      banner: banner.replace("$package", "ESM"),
      deps: {
        // tsdown <0.23 compatibility: resolve external dependency subpaths.
        // Remove to preserve subpath imports as written (the new default).
        // https://tsdown.dev/options/dependencies#deps-resolvedepsubpath
        resolveDepSubpath: true,
        neverBundle: true,
      },
    },
    {
      // UMD
      entry: {
        index: "src/index.ts",
      },
      platform: "browser",
      target: "esnext",
      minify: true,
      format: ["umd"],
      sourcemap: true,
      banner: miniBanner.replace("$package", "UMD"),
      globalName: NAME,
      deps: {
        // tsdown <0.23 compatibility: resolve external dependency subpaths.
        // Remove to preserve subpath imports as written (the new default).
        // https://tsdown.dev/options/dependencies#deps-resolvedepsubpath
        resolveDepSubpath: true,
      },
    },
  ],
});
