import type { ThemeState } from "./types.js";

export interface ThemeDomControllerOptions {
  readonly brand?: string;
}

export interface ThemeDomLease {
  apply(state: ThemeState, options?: ThemeDomControllerOptions): void;
  setTransition(enabled: boolean): void;
  release(): void;
}

const documentOwners = new WeakMap<Document, object>();
const managedAttributes = [
  "data-theme-preference",
  "data-theme",
  "data-suna-theme",
  "data-brand",
  "data-theme-transition",
] as const;

export function acquireThemeDomController(documentValue: Document, owner: object): ThemeDomLease {
  const currentOwner = documentOwners.get(documentValue);
  if (currentOwner && currentOwner !== owner)
    throw new Error("Only one ThemeProvider may own document theme attributes.");
  if (currentOwner === owner)
    throw new Error("Theme document ownership cannot be acquired twice by one controller.");
  const root = documentValue.documentElement;
  if (!root) throw new Error("The document does not have a root element.");
  const previousAttributes = new Map(
    managedAttributes.map((name) => [name, root.getAttribute(name)]),
  );
  documentOwners.set(documentValue, owner);
  let released = false;

  return Object.freeze({
    apply(state: ThemeState, options: ThemeDomControllerOptions = {}) {
      if (released || documentOwners.get(documentValue) !== owner) return;
      root.setAttribute("data-theme-preference", state.theme);
      root.setAttribute("data-theme", state.resolvedTheme);
      root.setAttribute("data-suna-theme", state.resolvedTheme);
      const brand = options.brand ?? state.brand;
      if (brand) root.setAttribute("data-brand", brand);
      else root.removeAttribute("data-brand");
    },
    setTransition(enabled: boolean) {
      if (released || documentOwners.get(documentValue) !== owner) return;
      if (enabled) root.setAttribute("data-theme-transition", "enabled");
      else root.removeAttribute("data-theme-transition");
    },
    release() {
      if (released) return;
      released = true;
      if (documentOwners.get(documentValue) !== owner) return;
      for (const [name, value] of previousAttributes) {
        if (value === null) root.removeAttribute(name);
        else root.setAttribute(name, value);
      }
      documentOwners.delete(documentValue);
    },
  });
}
