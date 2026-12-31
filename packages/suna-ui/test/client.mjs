// Minimal event target and host tree for React DOM unit tests. Browser fixtures
// independently verify platform behavior, native focus, rendering and geometry.
import { act, createElement as h } from "react";
import { createRequire } from "node:module";
import { ThemeProvider } from "@huzstudio/suna-themes/react";

class Target {
  listeners = new Map();
  addEventListener(name, fn, options) {
    const capture = options === true || !!options?.capture;
    const key = name + capture;
    if (!this.listeners.has(key)) this.listeners.set(key, new Set());
    this.listeners.get(key).add(fn);
  }
  removeEventListener(name, fn, options) {
    this.listeners.get(name + (options === true || !!options?.capture))?.delete(fn);
  }
  emit(type, props = {}) {
    const path = [];
    for (let item = this; item; item = item.parentNode) path.push(item);
    const event = {
      type,
      target: this,
      bubbles: true,
      cancelable: true,
      defaultPrevented: false,
      timeStamp: Date.now(),
      button: 0,
      preventDefault() {
        this.defaultPrevented = true;
      },
      stopPropagation() {
        this.cancelBubble = true;
      },
      composedPath: () => path,
      ...props,
    };
    for (const capture of [true, false]) {
      for (const item of capture ? [...path].reverse() : path) {
        event.currentTarget = item;
        for (const fn of item.listeners.get(type + capture) ?? []) fn.call(item, event);
        if (event.cancelBubble) return event;
      }
    }
    return event;
  }
}

class Host extends Target {
  [Symbol.for("nodejs.util.inspect.custom")]() {
    return this.localName + "#" + this.id;
  }
  attributes = new Map();
  childNodes = [];
  style = {
    setProperty(key, val) {
      this[key] = val;
    },
    getPropertyValue(key) {
      return this[key] ?? "";
    },
    getPropertyPriority() {
      return "";
    },
    removeProperty(key) {
      delete this[key];
    },
  };
  constructor(name, owner, nodeType = 1) {
    super();
    this.ownerDocument = owner;
    this.nodeType = nodeType;
    this.localName = name;
    this.tagName = name.toUpperCase();
    this.nodeName = this.tagName;
    this.namespaceURI = "http://www.w3.org/1999/xhtml";
    this.parentNode = null;
  }
  get children() {
    return this.childNodes.filter((node) => node.nodeType === 1);
  }
  get firstChild() {
    return this.childNodes[0] ?? null;
  }
  get lastChild() {
    return this.childNodes.at(-1) ?? null;
  }
  get nextSibling() {
    return this.parentNode?.childNodes[this.parentNode.childNodes.indexOf(this) + 1] ?? null;
  }
  get parentElement() {
    return this.parentNode?.nodeType === 1 ? this.parentNode : null;
  }
  get isConnected() {
    return document.contains(this);
  }
  get textContent() {
    return this.nodeType === 3
      ? this.nodeValue
      : this.childNodes.map((x) => x.textContent).join("");
  }
  set textContent(value) {
    this.childNodes = [];
    if (value) this.appendChild(this.ownerDocument.createTextNode(value));
  }
  appendChild(child) {
    return this.insertBefore(child, null);
  }
  insertBefore(child, before) {
    child.parentNode?.removeChild(child);
    child.parentNode = this;
    this.childNodes.splice(
      before ? this.childNodes.indexOf(before) : this.childNodes.length,
      0,
      child,
    );
    return child;
  }
  removeChild(child) {
    const index = this.childNodes.indexOf(child);
    if (index < 0) throw Error("Not a child");
    this.childNodes.splice(index, 1);
    child.parentNode = null;
    return child;
  }
  remove() {
    this.parentNode?.removeChild(this);
  }
  contains(node) {
    for (let item = node; item; item = item.parentNode) if (item === this) return true;
    return false;
  }
  setAttribute(name, value) {
    this.attributes.set(name.toLowerCase(), String(value));
  }
  setAttributeNS(ns, name, value) {
    this.setAttribute(name, value);
  }
  getAttribute(name) {
    return this.attributes.get(name.toLowerCase()) ?? null;
  }
  hasAttribute(name) {
    return this.attributes.has(name.toLowerCase());
  }
  removeAttribute(name) {
    this.attributes.delete(name.toLowerCase());
  }
  get id() {
    return this.getAttribute("id") ?? "";
  }
  get className() {
    return this.getAttribute("class") ?? "";
  }
  get type() {
    return this.getAttribute("type") ?? (this.localName === "input" ? "text" : "");
  }
  set type(v) {
    this.setAttribute("type", v);
  }
  get options() {
    return this.localName === "select" ? this.querySelectorAll("option") : undefined;
  }
  get selectedOptions() {
    return this.options?.filter((option) => option.selected);
  }
  get index() {
    return this.closest("select")?.options.indexOf(this);
  }
  dispatchEvent(event) {
    return !this.emit(event.type).defaultPrevented;
  }
  get value() {
    if (this.localName === "option") return this.getAttribute("value") ?? this.textContent;
    return this._value ?? "";
  }
  set value(v) {
    this._value = String(v);
  }
  get checked() {
    return this._checked ?? false;
  }
  set checked(v) {
    this._checked = !!v;
  }
  get disabled() {
    return this.hasAttribute("disabled");
  }
  set disabled(v) {
    if (v) this.setAttribute("disabled", "");
    else this.removeAttribute("disabled");
  }
  get tabIndex() {
    return Number(
      this.getAttribute("tabindex") ??
        (this.matches("button,input,select,textarea,a[href]") ? 0 : -1),
    );
  }
  set tabIndex(n) {
    this.setAttribute("tabindex", n);
  }
  get dataset() {
    return Object.fromEntries(
      [...this.attributes]
        .filter(([k]) => k.startsWith("data-"))
        .map(([k, v]) => [k.slice(5).replace(/-([a-z])/g, (_, letter) => letter.toUpperCase()), v]),
    );
  }
  matches(selector) {
    return selector.split(",").some((part) => {
      let s = part.trim();
      const split = s.lastIndexOf(" ");
      if (split !== -1) {
        if (!this.parentElement?.closest(s.slice(0, split))) return false;
        s = s.slice(split + 1);
      }
      for (const [, negative] of s.matchAll(/:not\(([^)]+)\)/g))
        if (this.matches(negative)) return false;
      s = s.replace(/:not\([^)]+\)/g, "");
      if (s.includes(":disabled") && !this.disabled) return false;
      if (s.includes(":enabled") && this.disabled) return false;
      s = s.replace(/:(enabled|disabled)/g, "");
      const tag = s.match(/^[a-z0-9-]+/i)?.[0];
      if (tag && tag !== this.localName) return false;
      for (const [, key, op, value] of s.matchAll(
        /\[([^\]=~^$*]+)(?:([~^$*]?=)["']?([^"'\]]*)["']?)?\]/g,
      )) {
        const actual = this.getAttribute(key);
        if (actual === null) return false;
        if (op === "=" && actual !== value) return false;
        if (op === "^=" && !actual.startsWith(value)) return false;
        if (op === "$=" && !actual.endsWith(value)) return false;
        if (op === "*=" && !actual.includes(value)) return false;
      }
      const prefix = s.split("[")[0];
      if (prefix.includes("#") && prefix.split("#")[1] !== this.id) return false;
      if (prefix.includes(".") && !this.className.split(" ").includes(prefix.split(".")[1]))
        return false;
      return true;
    });
  }
  closest(s) {
    return this.matches(s) ? this : (this.parentElement?.closest(s) ?? null);
  }
  querySelectorAll(s) {
    return this.children.flatMap((c) => [...(c.matches(s) ? [c] : []), ...c.querySelectorAll(s)]);
  }
  querySelector(s) {
    return this.querySelectorAll(s)[0] ?? null;
  }
  focus() {
    if (this.disabled || document.activeElement === this) return;
    const prev = document.activeElement;
    document.activeElement = this;
    prev?.emit("focusout", { relatedTarget: this });
    this.emit("focusin", { relatedTarget: prev });
  }
  blur() {
    if (document.activeElement === this) document.body.focus();
  }
  click() {
    if (this.disabled) return;
    if (this.type === "checkbox") this._checked = !this.checked;
    this.emit("click");
  }
  getBoundingClientRect() {
    return { width: 120, height: 36, left: 20, top: 20, bottom: 56, right: 140, x: 20, y: 20 };
  }
  getClientRects() {
    return [this.getBoundingClientRect()];
  }
  getAnimations() {
    return [];
  }
  getRootNode() {
    return document;
  }
  scrollIntoView() {}
  select() {
    this.setSelectionRange(0, this.value.length);
  }
  setSelectionRange(start, end) {
    this.selectionStart = start;
    this.selectionEnd = end;
  }
  get open() {
    return this.hasAttribute("open");
  }
  set open(v) {
    if (v) this.setAttribute("open", "");
    else this.removeAttribute("open");
  }
  showModal() {
    this.open = true;
  }
  close() {
    this.open = false;
    this.emit("close");
  }
}
const frames = new Map();
let frame = 0;
const view = Object.assign(new Target(), {
  Node: Host,
  HTMLElement: Host,
  Element: Host,
  HTMLInputElement: Host,
  HTMLIFrameElement: class {},
  CompositionEvent: class {},
  setTimeout,
  clearTimeout: globalThis.clearTimeout,
  getSelection: () => ({
    anchorNode: doc.activeElement,
    anchorOffset: doc.activeElement?.selectionStart,
    focusNode: doc.activeElement,
    focusOffset: doc.activeElement?.selectionEnd,
  }),
  innerWidth: 1024,
  innerHeight: 768,
  getComputedStyle: (node) => ({
    display: "block",
    visibility: "visible",
    direction: "ltr",
    ...node.style,
  }),
  matchMedia: () => Object.assign(new Target(), { matches: false }),
  requestAnimationFrame: (fn) => {
    frames.set(++frame, fn);
    return frame;
  },
  cancelAnimationFrame: (id) => frames.delete(id),
});
const doc = Object.assign(new Host("#document", null, 9), {
  defaultView: view,
  parentNode: view,
  oninput: null,
  createElement: (name) => new Host(name, doc),
  createElementNS: (ns, name) => Object.assign(new Host(name, doc), { namespaceURI: ns }),
  createTextNode: (value) => Object.assign(new Host("#text", doc, 3), { nodeValue: value }),
  getElementById: (id) => doc.querySelectorAll("[id]").find((n) => n.id === id) ?? null,
  elementFromPoint: () => doc.activeElement,
});
doc.documentElement = doc.appendChild(doc.createElement("html"));
doc.head = doc.documentElement.appendChild(doc.createElement("head"));
doc.body = doc.documentElement.appendChild(doc.createElement("body"));
doc.activeElement = doc.body;
view.document = doc;
Object.assign(globalThis, {
  document: doc,
  window: view,
  IS_REACT_ACT_ENVIRONMENT: true,
  Node: Host,
  Element: Host,
  HTMLElement: Host,
  HTMLInputElement: Host,
  getComputedStyle: view.getComputedStyle,
  requestAnimationFrame: view.requestAnimationFrame,
  cancelAnimationFrame: view.cancelAnimationFrame,
});
const { createRoot } = createRequire(new URL("../../suna-themes/package.json", import.meta.url))(
  "react-dom/client",
);
async function run(action) {
  let result;
  await act(async () => {
    result = await action();
  });
  if (frames.size)
    await act(async () => {
      for (const [id, fn] of [...frames]) {
        frames.delete(id);
        fn(globalThis.performance.now());
      }
    });
  return result;
}
export async function mount(element) {
  const container = doc.body.appendChild(doc.createElement("div"));
  const root = createRoot(container);
  const render = (next) => run(() => root.render(h(ThemeProvider, null, next)));
  const fire = (node, type, props) =>
    run(() => {
      if (type === "focusin") doc.activeElement = node;
      if (type === "focusout") doc.activeElement = props?.relatedTarget ?? doc.body;
      const event = node.emit(type, props);
      if (type === "select") doc.emit("selectionchange");
      return event;
    });
  await render(element);
  return {
    render,
    container,
    get: (s) => doc.body.querySelector(s),
    all: (s) => doc.body.querySelectorAll(s),
    fire,
    key: (node, key, props) => fire(node, "keydown", { key, ...props }),
    click: (node) => run(() => node.click()),
    input: (node, value) =>
      run(() => {
        Object.getOwnPropertyDescriptor(Host.prototype, "value").set.call(node, value);
        node.emit("input");
      }),
    unmount: () =>
      run(() => {
        root.unmount();
        container.remove();
        doc.activeElement = doc.body;
      }),
  };
}
