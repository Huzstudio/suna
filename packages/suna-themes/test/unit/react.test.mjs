import assert from "node:assert/strict";
import { createElement } from "react";
import { renderToString } from "react-dom/server";
import test from "node:test";
import { resolveServerTheme } from "../../dist/server/index.js";
import { resolveTheme } from "../../dist/core/index.js";
import { ThemeProvider, ThemePortal, ThemeScope, useTheme } from "@huzstudio/suna-themes/react";
import { ThemeController } from "../../dist/react/provider.js";
import {
  createThemeScopeTransitionEffect,
  resolveThemeScopeTransition,
} from "../../dist/react/scope.js";

test("React provider and nested scope render deterministic server snapshots", () => {
  const initialState = resolveServerTheme({ cookiePreference: "dark", brand: "fixture-brand" });
  const html = renderToString(
    createElement(ThemeProvider, {
      initialState,
      brand: "fixture-brand",
      children: createElement(ThemeScope, {
        theme: "light",
        brand: null,
        className: "server-scope",
        children: createElement("span", null, "Readable server content"),
      }),
    }),
  );
  assert.match(html, /data-theme-preference="light"/);
  assert.match(html, /data-theme="light"/);
  assert.match(html, /data-suna-theme="light"/);
  assert.match(html, /class="server-scope"/);
  assert.match(html, /Readable server content/);
  assert.doesNotMatch(html, /data-brand=/);
});

test("useTheme rejects calls outside a provider", () => {
  assert.throws(() => renderToString(createElement(() => useTheme())), /within a ThemeProvider/);
});

test("ThemePortal preserves its server boundary instead of flattening a React portal", () => {
  const portal = createElement(ThemeProvider, {
    theme: "dark",
    children: createElement(ThemePortal, {
      container: { nodeType: 1 },
      theme: "light",
      brand: "portal-brand",
      children: createElement("span", null, "Portal content"),
    }),
  });
  assert.throws(
    () => renderToString(portal),
    /Portals are not currently supported by the server renderer/,
  );
});

test("scope transition state follows resolved mode and opt-in changes", () => {
  const initial = { resolvedTheme: "light", active: false };
  assert.deepEqual(resolveThemeScopeTransition(initial, "dark", true), {
    resolvedTheme: "dark",
    active: true,
  });
  assert.deepEqual(
    resolveThemeScopeTransition({ resolvedTheme: "dark", active: true }, "dark", false),
    { resolvedTheme: "dark", active: false },
  );
  assert.equal(resolveThemeScopeTransition(initial, "light", false), initial);
  assert.equal(
    resolveThemeScopeTransition({ resolvedTheme: "dark", active: true }, "dark", true).active,
    true,
  );
});

test("scope transition effect handles reduced motion, timeout and listener cleanup", () => {
  const previousWindow = globalThis.window;
  let current = { resolvedTheme: "dark", active: true };
  const updates = [];
  const setTransition = (update) => {
    current = typeof update === "function" ? update(current) : update;
    updates.push(current);
  };
  let reducedListener;
  let removedListener;
  let timeoutCallback;
  let clearedTimer;
  const media = {
    matches: false,
    addEventListener(_type, listener) {
      reducedListener = listener;
    },
    removeEventListener(_type, listener) {
      removedListener = listener;
    },
  };
  globalThis.window = {
    matchMedia: () => media,
    setTimeout(callback, delay) {
      assert.equal(delay, 300);
      timeoutCallback = callback;
      return 42;
    },
    clearTimeout(id) {
      clearedTimer = id;
    },
  };
  try {
    const initialTransition = current;
    const cleanup = createThemeScopeTransitionEffect(initialTransition, setTransition);
    assert.equal(typeof cleanup, "function");
    assert.equal(typeof reducedListener, "function");
    reducedListener({ matches: false });
    assert.equal(current.active, true);
    reducedListener({ matches: true });
    assert.equal(current.active, false);
    current = initialTransition;
    timeoutCallback();
    assert.equal(current.active, false);
    const latestTransition = { resolvedTheme: "light", active: true };
    current = latestTransition;
    timeoutCallback();
    assert.equal(current, latestTransition);
    cleanup();
    assert.equal(clearedTimer, 42);
    assert.equal(removedListener, reducedListener);
    assert.equal(updates.length, 3);
  } finally {
    if (previousWindow === undefined) delete globalThis.window;
    else globalThis.window = previousWindow;
  }
});

test("scope transition effect supports legacy listeners and blocked media queries", () => {
  const previousWindow = globalThis.window;
  let current = { resolvedTheme: "light", active: true };
  const setTransition = (update) => {
    current = typeof update === "function" ? update(current) : update;
  };
  let legacyListener;
  let removedLegacyListener;
  const timers = [];
  globalThis.window = {
    matchMedia: () => ({
      matches: false,
      addListener(listener) {
        legacyListener = listener;
      },
      removeListener(listener) {
        removedLegacyListener = listener;
      },
    }),
    setTimeout(callback) {
      timers.push(callback);
      return timers.length;
    },
    clearTimeout() {},
  };
  try {
    const cleanup = createThemeScopeTransitionEffect(current, setTransition);
    legacyListener({ matches: true });
    assert.equal(current.active, false);
    cleanup();
    assert.equal(removedLegacyListener, legacyListener);

    globalThis.window.matchMedia = () => {
      throw new Error("reduced-motion query unavailable");
    };
    assert.equal(createThemeScopeTransitionEffect(current, setTransition), undefined);
    const noMediaCleanup = createThemeScopeTransitionEffect(
      { ...current, active: true },
      setTransition,
    );
    assert.equal(typeof noMediaCleanup, "function");
    assert.equal(timers.length, 2);
    noMediaCleanup();

    const matchingReduced = {
      matches: true,
      addEventListener() {
        assert.fail("An already active reduced-motion preference should not subscribe.");
      },
      removeEventListener() {},
    };
    globalThis.window.matchMedia = () => matchingReduced;
    const immediateCleanup = createThemeScopeTransitionEffect(
      { ...current, active: true },
      setTransition,
    );
    assert.equal(typeof immediateCleanup, "function");
    immediateCleanup();

    globalThis.window.matchMedia = () => ({ matches: false });
    const noListenerCleanup = createThemeScopeTransitionEffect(
      { ...current, active: true },
      setTransition,
    );
    assert.equal(typeof noListenerCleanup, "function");
    noListenerCleanup();
  } finally {
    if (previousWindow === undefined) delete globalThis.window;
    else globalThis.window = previousWindow;
  }
});

function createDocument(initial = {}) {
  const attributes = new Map(Object.entries(initial));
  return {
    documentElement: {
      getAttribute(name) {
        return attributes.get(name) ?? null;
      },
      setAttribute(name, value) {
        attributes.set(name, value);
      },
      removeAttribute(name) {
        attributes.delete(name);
      },
    },
    attributes,
  };
}

function createMedia(matches) {
  const listeners = new Set();
  return {
    matches,
    addEventListener(_type, listener) {
      listeners.add(listener);
    },
    removeEventListener(_type, listener) {
      listeners.delete(listener);
    },
    emit(next) {
      this.matches = next;
      for (const listener of listeners) listener({ matches: next });
    },
    listeners,
  };
}

function installBrowserGlobals(
  document,
  systemMedia = createMedia(true),
  reducedMedia = createMedia(false),
) {
  const previousDocument = globalThis.document;
  const previousWindow = globalThis.window;
  const browserWindow = {
    location: { protocol: "http:" },
    matchMedia(query) {
      return query.includes("color-scheme") ? systemMedia : reducedMedia;
    },
    setTimeout: globalThis.setTimeout,
    clearTimeout: globalThis.clearTimeout,
    addEventListener() {},
    removeEventListener() {},
  };
  globalThis.document = document;
  globalThis.window = browserWindow;
  return () => {
    if (previousDocument === undefined) delete globalThis.document;
    else globalThis.document = previousDocument;
    if (previousWindow === undefined) delete globalThis.window;
    else globalThis.window = previousWindow;
  };
}

function createStorage(initial = null) {
  const listeners = new Set();
  const writes = [];
  let preference = initial;
  let removals = 0;
  return {
    writes,
    listeners,
    get removals() {
      return removals;
    },
    read() {
      return preference;
    },
    write(value) {
      preference = value;
      writes.push(value);
    },
    remove() {
      preference = null;
      removals += 1;
      for (const listener of listeners) listener(null);
    },
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    emit(value) {
      preference = value;
      for (const listener of listeners) listener(value);
    },
  };
}

test("uncontrolled React controller synchronizes storage, system preference, transitions and cleanup", async () => {
  const document = createDocument({ "data-theme": "server-value", "data-brand": "server-brand" });
  const systemMedia = createMedia(true);
  const reducedMedia = createMedia(false);
  const restore = installBrowserGlobals(document, systemMedia, reducedMedia);
  const storage = createStorage("dark");
  const changes = [];
  const controller = new ThemeController({
    defaultTheme: "light",
    enableTransitions: true,
    storage,
    onThemeChange: (value) => changes.push(value),
  });
  try {
    const cleanup = controller.mount({
      defaultTheme: "light",
      enableTransitions: true,
      storage,
      onThemeChange: (value) => changes.push(value),
    });
    assert.equal(controller.getSnapshot().theme, "dark");
    assert.equal(document.attributes.get("data-theme"), "dark");
    controller.setTheme("system");
    assert.equal(controller.getSnapshot().resolvedTheme, "dark");
    assert.deepEqual(storage.writes, ["system"]);
    systemMedia.emit(false);
    assert.equal(controller.getSnapshot().resolvedTheme, "light");
    assert.deepEqual(storage.writes, ["system"]);
    controller.setTheme("dark");
    controller.setTheme("light");
    assert.equal(document.attributes.get("data-theme-transition"), "enabled");
    assert.deepEqual(changes, ["system", "dark", "light"]);
    reducedMedia.emit(true);
    assert.equal(document.attributes.has("data-theme-transition"), false);
    await new Promise((resolveDelay) => setTimeout(resolveDelay, 320));
    assert.equal(document.attributes.has("data-theme-transition"), false);
    storage.emit("dark");
    assert.equal(controller.getSnapshot().theme, "dark");
    controller.resetTheme();
    assert.equal(storage.removals, 1);
    assert.equal(controller.getSnapshot().theme, "light");
    assert.deepEqual(storage.writes, ["system", "dark", "light"]);
    cleanup();
    assert.equal(systemMedia.listeners.size, 0);
    assert.equal(reducedMedia.listeners.size, 0);
    assert.equal(document.attributes.get("data-theme"), "server-value");
    assert.equal(document.attributes.get("data-brand"), "server-brand");
  } finally {
    restore();
  }
});

test("React controller keeps in-memory state when storage and matchMedia fail", () => {
  const document = createDocument();
  const restore = installBrowserGlobals(document);
  globalThis.window.matchMedia = () => {
    throw new Error("media preference unavailable");
  };
  const storage = {
    read() {
      throw new Error("storage blocked");
    },
    write() {
      throw new Error("storage blocked");
    },
    remove() {
      throw new Error("storage blocked");
    },
  };
  const controller = new ThemeController({
    defaultTheme: "light",
    storage,
    enableTransitions: true,
  });
  let notifications = 0;
  try {
    const cleanup = controller.mount({ defaultTheme: "light", storage, enableTransitions: true });
    const unsubscribe = controller.subscribe(() => {
      notifications += 1;
    });
    assert.equal(controller.getServerSnapshot().resolvedTheme, "light");
    controller.setTheme("dark");
    assert.equal(controller.getSnapshot().resolvedTheme, "dark");
    assert.equal(document.attributes.has("data-theme-transition"), false);
    assert.equal(notifications, 1);
    unsubscribe();
    controller.resetTheme();
    controller.resetTheme();
    assert.equal(controller.getSnapshot().theme, "light");
    assert.equal(notifications, 1);
    cleanup();
  } finally {
    restore();
  }
});

test("controlled React controller delegates ownership and rejects conflicting roots", () => {
  const document = createDocument();
  const restore = installBrowserGlobals(document);
  const storage = createStorage("dark");
  const requests = [];
  let resets = 0;
  const props = {
    theme: "light",
    storage,
    onThemeChange: (value) => requests.push(value),
    onThemeReset: () => {
      resets += 1;
    },
  };
  const controller = new ThemeController(props);
  try {
    const cleanup = controller.mount(props);
    controller.setTheme("dark");
    controller.setTheme("light");
    controller.resetTheme();
    assert.deepEqual(requests, ["dark"]);
    assert.equal(resets, 1);
    assert.deepEqual(storage.writes, []);
    assert.equal(storage.removals, 0);
    controller.updateProps({ ...props, enableTransitions: true, theme: "dark" });
    assert.equal(document.attributes.get("data-theme-transition"), "enabled");
    controller.updateProps({ ...props, enableTransitions: true, theme: "dark", onThemeReset() {} });
    assert.equal(document.attributes.get("data-theme-transition"), "enabled");
    controller.updateProps({ ...props, theme: "dark", forcedTheme: "light" });
    assert.equal(controller.getSnapshot().theme, "dark");
    assert.equal(controller.getSnapshot().resolvedTheme, "light");
    controller.updateProps({ ...props, theme: "dark", enableTransitions: true });
    assert.equal(document.attributes.get("data-theme"), "dark");
    assert.equal(document.attributes.has("data-theme-transition"), false);
    assert.throws(() => controller.updateProps({ ...props, theme: undefined }), /cannot switch/);
    assert.throws(
      () => controller.updateProps({ ...props, storageKey: "other-key" }),
      /storageKey cannot change/,
    );
    assert.throws(
      () => new ThemeController({ defaultTheme: "system", storageKey: "bad key" }),
      /storage keys/,
    );
    assert.throws(() => new ThemeController({ forcedTheme: "system" }), /mode must be/);
    const conflicting = new ThemeController({ defaultTheme: "system" });
    assert.throws(() => conflicting.mount({ defaultTheme: "system" }), /Only one ThemeProvider/);
    cleanup();
  } finally {
    restore();
  }
});

test("React controller mount is inert without a document", () => {
  const previousDocument = globalThis.document;
  const previousWindow = globalThis.window;
  delete globalThis.document;
  delete globalThis.window;
  try {
    const controller = new ThemeController({ defaultTheme: "system" });
    const cleanup = controller.mount({ defaultTheme: "system" });
    assert.equal(controller.getSnapshot().resolvedTheme, "light");
    cleanup();
  } finally {
    if (previousDocument !== undefined) globalThis.document = previousDocument;
    if (previousWindow !== undefined) globalThis.window = previousWindow;
  }
});

test("controller supports legacy reduced-motion listeners and deduplicates observed snapshots", () => {
  const document = createDocument();
  const systemMedia = createMedia(true);
  let reducedListener;
  let removedReducedListener;
  const reducedMedia = {
    matches: false,
    addListener(listener) {
      reducedListener = listener;
    },
    removeListener(listener) {
      removedReducedListener = listener;
    },
  };
  const restore = installBrowserGlobals(document, systemMedia, reducedMedia);
  const initialState = resolveTheme({
    theme: "system",
    systemTheme: { status: "observed", theme: "dark" },
  });
  const props = { defaultTheme: "system", initialState };
  const controller = new ThemeController(props);
  try {
    const cleanup = controller.mount(props);
    controller.updateProps(props);
    assert.equal(controller.getSnapshot().resolvedTheme, "dark");
    systemMedia.emit(true);
    assert.equal(controller.getSnapshot().resolvedTheme, "dark");
    assert.equal(typeof reducedListener, "function");
    reducedListener({ matches: true });
    cleanup();
    assert.equal(removedReducedListener, reducedListener);

    globalThis.window.matchMedia = undefined;
    const withoutMedia = new ThemeController({ defaultTheme: "system" });
    const cleanupWithoutMedia = withoutMedia.mount({ defaultTheme: "system" });
    assert.equal(withoutMedia.getSnapshot().resolvedTheme, "light");
    cleanupWithoutMedia();
  } finally {
    restore();
  }
});

test("uncontrolled prop updates recompute state and suppress identical snapshots", () => {
  const controller = new ThemeController({ defaultTheme: "light" });
  let notifications = 0;
  const unsubscribe = controller.subscribe(() => {
    notifications += 1;
  });
  controller.setTheme("light");
  assert.equal(notifications, 0);
  const darkProps = { defaultTheme: "light", forcedTheme: "dark", brand: "fixture-brand" };
  controller.updateProps(darkProps);
  assert.equal(controller.getSnapshot().resolvedTheme, "dark");
  assert.equal(controller.getSnapshot().brand, "fixture-brand");
  controller.updateProps(darkProps);
  assert.equal(notifications, 1);
  controller.updateProps({ defaultTheme: "light", brand: null });
  assert.equal(controller.getSnapshot().resolvedTheme, "light");
  assert.equal(controller.getSnapshot().brand, undefined);
  assert.equal(notifications, 2);
  unsubscribe();
});

test("a replacement storage adapter owns both reads and subscriptions", () => {
  const document = createDocument();
  const restore = installBrowserGlobals(document);
  const initial = createStorage("dark");
  const replacement = createStorage("invalid");
  const props = { defaultTheme: "light", storage: initial };
  const controller = new ThemeController(props);
  try {
    const cleanup = controller.mount(props);
    controller.updateProps({ ...props, storage: replacement });
    assert.equal(controller.getSnapshot().theme, "dark");
    assert.equal(initial.listeners.size, 0);
    assert.equal(replacement.listeners.size, 1);
    initial.emit("light");
    replacement.emit("invalid");
    assert.equal(controller.getSnapshot().theme, "dark");
    replacement.emit("light");
    assert.equal(controller.getSnapshot().theme, "light");
    assert.deepEqual(replacement.writes, []);
    controller.setTheme("dark");
    assert.deepEqual(replacement.writes, ["dark"]);
    controller.updateProps({
      ...props,
      storage: {
        ...replacement,
        subscribe() {
          throw new Error("subscription unavailable");
        },
      },
    });
    assert.equal(replacement.listeners.size, 0);
    assert.equal(controller.getSnapshot().theme, "dark");
    controller.updateProps({ ...props, storage: undefined });
    assert.equal(controller.getSnapshot().theme, "dark");
    cleanup();
  } finally {
    restore();
  }
});
