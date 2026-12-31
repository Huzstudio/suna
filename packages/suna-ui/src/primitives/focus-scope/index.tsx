"use client";

import {
  type ElementType,
  useCallback,
  useLayoutEffect,
  type RefObject,
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactElement,
  type Ref,
} from "react";

export interface FocusScopeEvent {
  readonly target: HTMLElement;
  readonly defaultPrevented: boolean;
  preventDefault(): void;
}

export interface FocusScopeProps {
  readonly children: ReactElement;
  readonly enabled?: boolean;
  readonly trapped?: boolean;
  readonly loop?: boolean;
  readonly branches?: readonly (Element | null | undefined)[];
  readonly onMountAutoFocus?: (event: FocusScopeEvent) => void;
  readonly onUnmountAutoFocus?: (event: FocusScopeEvent) => void;
  /** Allows an intentional application focus change outside the active trapped scope. */
  readonly onFocusOutside?: (event: FocusScopeEvent) => void;
}

function forwardRefValue(ref: Ref<HTMLElement> | undefined, node: HTMLElement | null) {
  if (typeof ref === "function") return ref(node);
  if (ref) ref.current = node;
}

type RefElementProps = { readonly ref?: Ref<HTMLElement> };

interface ScopeRecord {
  root: HTMLElement | null;
  document: Document | null;
  returnTarget: HTMLElement | null;
  parent: ScopeRecord | null;
  readonly children: Set<ScopeRecord>;
  readonly branches: () => readonly (Element | null | undefined)[];
  readonly trapped: () => boolean;
  readonly loop: () => boolean;
  readonly onFocusOutside: () => FocusScopeProps["onFocusOutside"];
  lastFocused: HTMLElement | null;
  addedTabIndex: boolean;
}

const scopesByDocument = new WeakMap<Document, ScopeRecord[]>();
const ScopeContext = createContext<RefObject<ScopeRecord> | null>(null);

function createScopeEvent(target: HTMLElement): FocusScopeEvent {
  let defaultPrevented = false;
  return {
    target,
    get defaultPrevented() {
      return defaultPrevented;
    },
    preventDefault() {
      defaultPrevented = true;
    },
  };
}

function contains(record: ScopeRecord, node: Node | null): boolean {
  if (!node) return false;
  const root = record.root;
  if (root && (root === node || root.contains(node))) return true;
  if (record.branches().some((branch) => branch === node || Boolean(branch?.contains(node)))) {
    return true;
  }
  return [...record.children].some((child) => contains(child, node));
}

function topTrappedScope(document: Document): ScopeRecord | undefined {
  const scopes = scopesByDocument.get(document);
  if (!scopes) return undefined;
  const isAncestor = (ancestor: ScopeRecord, candidate: ScopeRecord) => {
    for (let parent = candidate.parent; parent; parent = parent.parent) {
      if (parent === ancestor) return true;
    }
    return false;
  };
  const trapped = scopes.filter((scope) => scope.trapped());
  const leaves = trapped.filter(
    (scope) => !trapped.some((candidate) => isAncestor(scope, candidate)),
  );
  return leaves.at(-1);
}

const focusableSelector = [
  "a[href]",
  "area[href]",
  "button:not([disabled])",
  "input:not([disabled]):not([type=hidden])",
  "select:not([disabled])",
  "textarea:not([disabled])",
  "iframe",
  "summary",
  "[contenteditable]:not([contenteditable=false])",
  "[tabindex]",
].join(",");

function getTabStops(record: ScopeRecord): HTMLElement[] {
  const root = record.root;
  if (!root) return [];
  const roots = [root, ...record.branches().filter((branch): branch is Element => !!branch)];
  const candidates = roots.flatMap((element) => {
    const descendants = Array.from(element.querySelectorAll<HTMLElement>(focusableSelector));
    const HTMLElement = element.ownerDocument.defaultView?.HTMLElement;
    if (HTMLElement && element instanceof HTMLElement && element.matches(focusableSelector)) {
      descendants.unshift(element);
    }
    return descendants;
  });

  return [...new Set(candidates)]
    .filter(
      (element) =>
        element.tabIndex >= 0 && canFocus(element) && element.getClientRects().length > 0,
    )
    .sort(
      (left, right) => (left.tabIndex || Number.MAX_VALUE) - (right.tabIndex || Number.MAX_VALUE),
    );
}

function canFocus(element: HTMLElement | null): element is HTMLElement {
  if (!element?.isConnected || element.closest("[hidden], [inert], [aria-hidden=true]"))
    return false;
  if (element.matches(":disabled")) return false;
  const style = element.ownerDocument.defaultView?.getComputedStyle(element);
  return (
    style?.display !== "none" && style?.visibility !== "hidden" && style?.visibility !== "collapse"
  );
}

function focusElement(element: HTMLElement | null): boolean {
  if (!canFocus(element)) return false;
  element.focus({ preventScroll: true });
  const root = element.getRootNode();
  return "activeElement" in root && root.activeElement === element;
}

function focusScopeRoot(record: ScopeRecord): void {
  const root = record.root;
  if (!root) return;
  if (!root.matches(focusableSelector) && !root.hasAttribute("tabindex")) {
    root.setAttribute("tabindex", "-1");
    record.addedTabIndex = true;
  }
  focusElement(root);
}

function handleTrappedFocus(record: ScopeRecord, target: HTMLElement): void {
  const outsideEvent = createScopeEvent(target);
  record.onFocusOutside()?.(outsideEvent);
  if (outsideEvent.defaultPrevented) return;

  const lastFocused = record.lastFocused;
  if (!lastFocused || !contains(record, lastFocused) || !focusElement(lastFocused)) {
    focusScopeRoot(record);
  }
}

function registerScope(record: ScopeRecord): () => void {
  const document = record.document;
  if (!document) return () => {};
  let scopes = scopesByDocument.get(document);
  if (!scopes) {
    scopes = [];
    scopesByDocument.set(document, scopes);
  }
  scopes.push(record);
  record.parent?.children.add(record);

  return () => {
    const current = scopesByDocument.get(document);
    if (!current) return;
    const index = current.indexOf(record);
    if (index !== -1) current.splice(index, 1);
    record.parent?.children.delete(record);
    if (current.length === 0) scopesByDocument.delete(document);
  };
}

function listenForTrappedFocus(record: ScopeRecord, document: Document): () => void {
  const onFocusIn = (event: FocusEvent) => {
    const view = document.defaultView;
    if (
      topTrappedScope(document) !== record ||
      !view ||
      !(event.target instanceof view.HTMLElement)
    ) {
      return;
    }
    const target = event.target as HTMLElement;
    if (contains(record, target)) {
      record.lastFocused = target;
      return;
    }
    handleTrappedFocus(record, target);
  };

  const onKeyDown = (event: KeyboardEvent) => {
    if (
      event.key !== "Tab" ||
      event.defaultPrevented ||
      !record.loop() ||
      topTrappedScope(document) !== record
    ) {
      return;
    }

    const tabStops = getTabStops(record);
    if (tabStops.length === 0) {
      event.preventDefault();
      focusScopeRoot(record);
      return;
    }

    const first = tabStops[0];
    const last = tabStops.at(-1);
    const active = document.activeElement;
    const outside = !contains(record, active);
    if (event.shiftKey && (active === first || outside)) {
      event.preventDefault();
      focusElement(last ?? null);
    } else if (!event.shiftKey && (active === last || outside)) {
      event.preventDefault();
      focusElement(first ?? null);
    }
  };

  document.addEventListener("focusin", onFocusIn, true);
  document.addEventListener("keydown", onKeyDown, true);

  return () => {
    document.removeEventListener("focusin", onFocusIn, true);
    document.removeEventListener("keydown", onKeyDown, true);
  };
}

/** Adds optional focus containment to one existing root without introducing a wrapper. */
export function FocusScope({
  children,
  enabled = true,
  trapped = false,
  loop = false,
  branches = [],
  onMountAutoFocus,
  onUnmountAutoFocus,
  onFocusOutside,
}: FocusScopeProps) {
  const parent = useContext(ScopeContext);
  const [root, setRoot] = useState<HTMLElement | null>(null);
  const callbacks = useRef({ onMountAutoFocus, onUnmountAutoFocus, onFocusOutside });
  const config = useRef({ trapped, loop });
  const branchNodes = useRef(branches);
  useLayoutEffect(() => {
    callbacks.current = { onMountAutoFocus, onUnmountAutoFocus, onFocusOutside };
    config.current = { trapped, loop };
    branchNodes.current = branches;
  });

  const recordRef = useRef<ScopeRecord>({
    root: null,
    document: null,
    returnTarget: null,
    parent: null,
    children: new Set(),
    branches: () => branchNodes.current,
    trapped: () => config.current.trapped,
    loop: () => config.current.loop,
    onFocusOutside: () => callbacks.current.onFocusOutside,
    lastFocused: null,
    addedTabIndex: false,
  });

  useEffect(() => {
    if (enabled && trapped && root)
      return listenForTrappedFocus(recordRef.current, root.ownerDocument);
  }, [enabled, trapped, root]);

  useEffect(() => {
    const record = recordRef.current;
    record.parent = parent?.current ?? null;
    if (!enabled || !root) return;

    const document = root.ownerDocument;
    const activeElement = document.activeElement;
    const view = document.defaultView;
    record.document = document;
    record.returnTarget = view && activeElement instanceof view.HTMLElement ? activeElement : null;
    record.addedTabIndex = false;
    record.lastFocused = null;
    const unregister = registerScope(record);
    const mountEvent = createScopeEvent(root);
    callbacks.current.onMountAutoFocus?.(mountEvent);

    return () => {
      const unmountEvent = createScopeEvent(root);
      callbacks.current.onUnmountAutoFocus?.(unmountEvent);
      unregister();
      if (record.addedTabIndex && root.getAttribute("tabindex") === "-1") {
        root.removeAttribute("tabindex");
      }
      const parentScope = record.parent;
      const returnTarget = record.returnTarget;
      const restorationTarget =
        parentScope?.root && returnTarget && !contains(parentScope, returnTarget)
          ? (parentScope.lastFocused ?? parentScope.root)
          : returnTarget;
      if (!unmountEvent.defaultPrevented) focusElement(restorationTarget);
    };
  }, [enabled, parent, root]);

  const element = children as ReactElement<RefElementProps>;
  const Component = element.type as ElementType;
  const existingRef = element.props.ref;
  const ref = useCallback(
    (node: HTMLElement | null) => {
      recordRef.current.root = node;
      setRoot(node);
      const cleanup = forwardRefValue(existingRef, node);
      if (cleanup)
        return () => {
          recordRef.current.root = null;
          setRoot(null);
          cleanup();
        };
    },
    [existingRef],
  );
  return (
    <ScopeContext value={recordRef}>
      <Component {...element.props} ref={ref} key={element.key} />
    </ScopeContext>
  );
}
