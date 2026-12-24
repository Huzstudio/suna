import assert from "node:assert/strict";
import test from "node:test";
import {
  createBrowserThemeStorage,
  createExpiredThemeCookie,
  createThemeCookie,
  parseThemeCookie,
} from "../../dist/storage/index.js";
import { assertThemeStorageKey, isThemePreference } from "../../dist/core/index.js";

function createDocument(initialCookie = "") {
  let value = initialCookie;
  return {
    get cookie() {
      return value;
    },
    set cookie(write) {
      if (write.includes("Max-Age=0")) {
        value = "";
        return;
      }
      value = write.split(";")[0];
    },
  };
}

function createWindow({
  protocol = "https:",
  localStorage = new Map(),
  storageThrows = false,
  localStorageAccessThrows = false,
} = {}) {
  const listeners = new Map();
  const timers = new Map();
  let timerId = 0;
  const area = {
    getItem(key) {
      if (storageThrows) throw new Error("blocked");
      return localStorage.get(key) ?? null;
    },
    setItem(key, value) {
      if (storageThrows) throw new Error("blocked");
      localStorage.set(key, value);
    },
    removeItem(key) {
      if (storageThrows) throw new Error("blocked");
      localStorage.delete(key);
    },
  };
  return {
    location: { protocol },
    get localStorage() {
      if (localStorageAccessThrows) throw new Error("blocked");
      return area;
    },
    addEventListener(type, callback) {
      listeners.set(type, callback);
    },
    removeEventListener(type) {
      listeners.delete(type);
    },
    dispatch(type, event) {
      listeners.get(type)?.(event);
    },
    setTimeout(callback) {
      timers.set(++timerId, callback);
      return timerId;
    },
    clearTimeout(id) {
      timers.delete(id);
    },
    flushTimers() {
      for (const [id, callback] of timers) {
        timers.delete(id);
        callback();
      }
    },
    area,
    listeners,
    timers,
  };
}

test("preference and storage key validation reject unsafe values", () => {
  for (const value of ["light", "dark", "system"]) assert.equal(isThemePreference(value), true);
  for (const value of [null, "LIGHT", "auto", "dark "])
    assert.equal(isThemePreference(value), false);
  assertThemeStorageKey("suna-theme_1");
  for (const value of ["", "contains space", "x=y", ".", "a".repeat(129)])
    assert.throws(() => assertThemeStorageKey(value));
});

test("cookie parser matches exact names and handles malformed values", () => {
  assert.equal(parseThemeCookie("other=dark; suna-theme=system"), "system");
  assert.equal(parseThemeCookie("suna-theme=dark", "suna"), null);
  assert.equal(parseThemeCookie("suna-theme=%ZZ"), null);
  assert.equal(parseThemeCookie("suna-theme=invalid"), null);
  assert.equal(parseThemeCookie("suna-theme"), null);
  assert.equal(parseThemeCookie(undefined), null);
});

test("cookies use the documented host-only, client-readable policy", () => {
  assert.equal(
    createThemeCookie("suna-theme", "dark", true),
    "suna-theme=dark; Path=/; Max-Age=31536000; SameSite=Lax; Secure",
  );
  assert.equal(
    createThemeCookie("suna-theme", "system", false),
    "suna-theme=system; Path=/; Max-Age=31536000; SameSite=Lax",
  );
  assert.equal(
    createExpiredThemeCookie("suna-theme", false),
    "suna-theme=; Path=/; Max-Age=0; SameSite=Lax",
  );
  assert.throws(() => createThemeCookie("bad key", "light", false));
  assert.throws(() => createThemeCookie("suna-theme", "invalid", false));
});

test("browser adapter uses cookie before localStorage and writes both independently", () => {
  const localValues = new Map([["suna-theme", "light"]]);
  const document = createDocument("suna-theme=dark");
  const window = createWindow({ localStorage: localValues });
  const storage = createBrowserThemeStorage({ document, window });
  assert.equal(storage.read(), "dark");
  assert.throws(() => storage.write("invalid"));
  storage.write("system");
  assert.equal(document.cookie, "suna-theme=system");
  assert.equal(localValues.get("suna-theme"), "system");
  storage.remove();
  assert.equal(storage.read(), null);
  assert.equal(localValues.has("suna-theme"), false);
});

test("browser adapter degrades to per-controller memory when storage is denied", () => {
  const storage = createBrowserThemeStorage({
    document: {
      get cookie() {
        throw new Error("denied");
      },
      set cookie(_) {
        throw new Error("denied");
      },
    },
    window: createWindow({ storageThrows: true }),
  });
  storage.write("dark");
  assert.equal(storage.read(), "dark");
  storage.remove();
  assert.equal(storage.read(), null);
});

test("browser adapter handles missing globals, invalid stored values and guarded accessors", () => {
  const memoryOnly = createBrowserThemeStorage();
  assert.equal(memoryOnly.read(), null);
  memoryOnly.write("system");
  assert.equal(memoryOnly.read(), "system");
  assert.equal(memoryOnly.subscribe(() => assert.fail("No window is available."))(), undefined);

  const localValues = new Map([["suna-theme", "system"]]);
  const invalidCookie = createDocument("suna-theme=invalid");
  const storage = createBrowserThemeStorage({
    document: invalidCookie,
    window: createWindow({ localStorage: localValues }),
  });
  assert.equal(storage.read(), "system");

  const localAccessDenied = createBrowserThemeStorage({
    document: createDocument(),
    window: createWindow({ localStorageAccessThrows: true }),
  });
  const updates = [];
  localAccessDenied.subscribe((value) => updates.push(value));
  const deniedWindow = createWindow({ localStorageAccessThrows: true });
  const guardedStorage = createBrowserThemeStorage({
    document: createDocument(),
    window: deniedWindow,
  });
  guardedStorage.subscribe((value) => updates.push(value));
  deniedWindow.dispatch("storage", {
    storageArea: deniedWindow.area,
    key: "suna-theme",
    newValue: "dark",
  });
  assert.deepEqual(updates, []);
  assert.equal(localAccessDenied.read(), null);

  const brokenHttpsWindow = {
    get location() {
      throw new Error("blocked");
    },
    get localStorage() {
      return {
        getItem() {
          return null;
        },
        setItem() {},
        removeItem() {},
      };
    },
    addEventListener() {},
    removeEventListener() {},
  };
  const fallbackCookie = createDocument();
  createBrowserThemeStorage({ document: fallbackCookie, window: brokenHttpsWindow }).write("dark");
  assert.equal(fallbackCookie.cookie, "suna-theme=dark");
});

test("storage events propagate only matching same-origin localStorage keys", () => {
  const localValues = new Map([["suna-theme", "dark"]]);
  const window = createWindow({ localStorage: localValues });
  const storage = createBrowserThemeStorage({ document: createDocument(), window });
  const updates = [];
  const unsubscribe = storage.subscribe((value) => updates.push(value));
  window.dispatch("storage", { storageArea: window.area, key: "other", newValue: "light" });
  window.dispatch("storage", { storageArea: {}, key: "suna-theme", newValue: "light" });
  window.dispatch("storage", { storageArea: window.area, key: "suna-theme", newValue: "light" });
  assert.deepEqual(updates, ["dark"]);
  localValues.clear();
  window.dispatch("storage", { storageArea: window.area, key: null, newValue: null });
  assert.deepEqual(updates, ["dark", null]);
  unsubscribe();
  assert.equal(window.listeners.has("storage"), false);
});

test("storage events keep a valid cookie ahead of changed localStorage values", () => {
  const localValues = new Map([["suna-theme", "light"]]);
  const window = createWindow({ localStorage: localValues });
  const document = createDocument("suna-theme=dark");
  const storage = createBrowserThemeStorage({ document, window });
  const updates = [];
  storage.subscribe((value) => updates.push(value));
  window.dispatch("storage", {
    storageArea: window.area,
    key: "suna-theme",
    newValue: "light",
  });
  window.flushTimers();
  assert.deepEqual(updates, ["dark"]);
  assert.equal(storage.read(), "dark");
});

test("cross-tab removal reconciles a temporarily stale cookie and cancels superseded reads", () => {
  const localValues = new Map();
  const window = createWindow({ localStorage: localValues });
  const document = createDocument("suna-theme=dark");
  const updates = [];
  const storage = createBrowserThemeStorage({ document, window });
  const unsubscribe = storage.subscribe((value) => updates.push(value));
  const removal = { storageArea: window.area, key: "suna-theme", newValue: null };
  window.dispatch("storage", removal);
  window.dispatch("storage", removal);
  assert.equal(window.timers.size, 1);
  document.cookie = createExpiredThemeCookie("suna-theme");
  window.flushTimers();
  assert.deepEqual(updates, ["dark", "dark", null]);
  assert.equal(storage.read(), null);

  document.cookie = createThemeCookie("suna-theme", "dark");
  window.dispatch("storage", removal);
  assert.equal(window.timers.size, 1);
  unsubscribe();
  window.flushTimers();
  assert.equal(window.timers.size, 0);
  assert.deepEqual(updates, ["dark", "dark", null, "dark"]);
});
