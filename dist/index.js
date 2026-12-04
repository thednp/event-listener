/*!
* @thednp/event-listener ESM v2.1.0 (https://thednp.github.io/event-listener)
* Copyright 2026 © thednp
* Licensed under MIT (https://github.com/thednp/event-listener/blob/main/LICENSE)
*/
// src/index.ts
/**
* Advanced event listener based on subscribe / publish pattern.
*
* @see https://www.patterns.dev/posts/classic-design-patterns/#observerpatternjavascript
* @see https://gist.github.com/shystruk/d16c0ee7ac7d194da9644e5d740c8338#file-subpub-js
* @see https://hackernoon.com/do-you-still-register-window-event-listeners-in-each-component-react-in-example-31a4b1f6f1c8
*/
const { version } = {
	name: "@thednp/event-listener",
	version: "2.1.0",
	description: "🚅 Modern event listener for efficient web applications based on subscribe-publish pattern.",
	keywords: [
		"addEventListener",
		"event",
		"javascript-events",
		"listener",
		"publish",
		"removeEventListener",
		"subscribe",
		"typescript"
	],
	homepage: "https://thednp.github.io/event-listener",
	bugs: { "url": "https://github.com/thednp/event-listener/issues" },
	license: "MIT",
	author: "thednp",
	repository: {
		"type": "git",
		"url": "git+https://github.com/thednp/event-listener.git"
	},
	source: "./src/index.ts",
	files: [
		"dist",
		"LICENSE",
		"README.md",
		"AGENTS.md",
		"CHANGELOG.md",
		"CLAUDE.md",
		"llms.txt",
		"package.json"
	],
	type: "module",
	sideEffects: false,
	browser: "./dist/index.umd.js",
	types: "./dist/index.d.cts",
	exports: {
		".": "./dist/index.js",
		"./package.json": "./package.json"
	},
	publishConfig: {
		"access": "public",
		"registry": "https://registry.npmjs.org/"
	},
	scripts: {
		"dev": "vp dev --open ./docs/index-dev.html --port 8577",
		"pre-test": "vpr clean-coverage",
		"prepublishOnly": "vp up --latest && vpr format && vpr lint && vpr build && vp check",
		"test": "vpr pre-test && vp test --browser.headless",
		"test-ui": "vpr pre-test && vp test --browser --ui",
		"clean-coverage": "rm -rf coverage .nyc_output",
		"format": "vp fmt src",
		"lint": "vpr lint:types && vpr lint:ts",
		"lint:ts": "vp lint src",
		"fix:ts": "vp lint src --fix",
		"lint:types": "tsc --noEmit",
		"build": "vp pack && vpr copy-docs",
		"copy-docs": "cp dist/index.umd.js docs/index.umd.js && cp dist/index.umd.js.map docs/index.umd.js.map",
		"prepare": "vp config"
	},
	devDependencies: {
		"@types/node": "^26.6.11",
		"@vitest/browser-playwright": "catalog:",
		"@vitest/coverage-istanbul": "catalog:",
		"@vitest/ui": "catalog:",
		"playwright": "^1.65.2",
		"typescript": "7.0.2",
		"vite-plus": "catalog:"
	}
};
const registry = {};
/**
* The global event listener.
*
* @see https://developer.mozilla.org/en-US/docs/Web/API/Event/currentTarget
*/
const globalListener = (e) => {
	const { type, currentTarget } = e;
	registry[type].forEach((listenersMap, element) => {
		/* istanbul ignore else @preserve */
		if (currentTarget === element) listenersMap.forEach((options, listener) => {
			listener.apply(element, [e]);
			if (typeof options === "object" && options.once) removeListener(element, type, listener, options);
		});
	});
};
/**
* Register a new listener with its options and attach the `globalListener`
* to the target if this is the first listener.
*/
const addListener = (element, eventType, listener, options) => {
	/* istanbul ignore else @preserve */
	if (!registry[eventType]) registry[eventType] = /* @__PURE__ */ new Map();
	const oneEventMap = registry[eventType];
	/* istanbul ignore else @preserve */
	if (!oneEventMap.has(element)) oneEventMap.set(element, /* @__PURE__ */ new Map());
	const oneElementMap = oneEventMap.get(element);
	const { size } = oneElementMap;
	oneElementMap.set(listener, options);
	/* istanbul ignore else @preserve */
	if (!size) element.addEventListener(eventType, globalListener, options);
};
/**
* Remove a listener from registry and detach the `globalListener`
* if no listeners are found in the registry.
*/
const removeListener = (element, eventType, listener, options) => {
	const oneEventMap = registry[eventType];
	const oneElementMap = oneEventMap && oneEventMap.get(element);
	const savedOptions = oneElementMap && oneElementMap.get(listener);
	const eventOptions = savedOptions !== void 0 ? savedOptions : options;
	/* istanbul ignore else @preserve */
	if (oneElementMap && oneElementMap.has(listener)) oneElementMap.delete(listener);
	/* istanbul ignore else @preserve */
	if (oneEventMap && (!oneElementMap || !oneElementMap.size)) oneEventMap.delete(element);
	/* istanbul ignore else @preserve */
	if (!oneEventMap || !oneEventMap.size) delete registry[eventType];
	/* istanbul ignore else @preserve */
	if (!oneElementMap || !oneElementMap.size) element.removeEventListener(eventType, globalListener, eventOptions);
};
const on = addListener;
const off = removeListener;
export { addListener, globalListener, off, on, registry, removeListener, version };

//# sourceMappingURL=index.js.map