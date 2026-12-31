"use client";

import {
  type ElementType,
  useCallback,
  useLayoutEffect,
  type RefObject,
  createContext,
  useContext,
  useRef,
  useState,
  type ReactElement,
  type Ref,
} from "react";

export interface DismissableLayerProps {
  readonly children: ReactElement;
  readonly enabled?: boolean;
  readonly branches?: readonly (Element | null | undefined)[];
  readonly onPointerDownOutside?: (event: PointerEvent) => void;
  readonly onFocusOutside?: (event: FocusEvent) => void;
  readonly onEscapeKeyDown?: (event: KeyboardEvent) => void;
}

function forwardRefValue(ref: Ref<HTMLElement> | undefined, node: HTMLElement | null) {
  if (typeof ref === "function") return ref(node);
  if (ref) ref.current = node;
}

type RefElementProps = { readonly ref?: Ref<HTMLElement> };
type LayerCallbacks = Pick<
  DismissableLayerProps,
  "onPointerDownOutside" | "onFocusOutside" | "onEscapeKeyDown"
>;

interface LayerRecord {
  root: HTMLElement | null;
  parent: LayerRecord | null;
  readonly children: Set<LayerRecord>;
  order: number;
  readonly branches: () => readonly (Element | null | undefined)[];
  readonly callbacks: () => LayerCallbacks;
}

interface LayerManager {
  readonly document: Document;
  readonly layers: LayerRecord[];
  nextOrder: number;
  readonly onPointerDown: (event: PointerEvent) => void;
  readonly onFocusIn: (event: FocusEvent) => void;
  readonly onKeyDown: (event: KeyboardEvent) => void;
}

const managersByDocument = new WeakMap<Document, LayerManager>();
const LayerContext = createContext<RefObject<LayerRecord> | null>(null);

function isInsideLayer(layer: LayerRecord, event: Event): boolean {
  const path = event.composedPath();
  const nodes = getLayerNodes(layer);
  if (nodes.some((node) => path.includes(node))) return true;

  const target = event.target;
  return (
    target !== null &&
    typeof (target as Node).nodeType === "number" &&
    nodes.some((node) => node === target || node.contains(target as Node))
  );
}

function getLayerNodes(layer: LayerRecord): Element[] {
  const nodes: Element[] = [];
  if (layer.root) nodes.push(layer.root);
  nodes.push(...layer.branches().filter((branch): branch is Element => !!branch));
  for (const child of layer.children) nodes.push(...getLayerNodes(child));
  return nodes;
}

function topLayer(manager: LayerManager): LayerRecord | undefined {
  const isAncestor = (ancestor: LayerRecord, candidate: LayerRecord) => {
    for (let parent = candidate.parent; parent; parent = parent.parent) {
      if (parent === ancestor) return true;
    }
    return false;
  };
  const leaves = manager.layers.filter(
    (layer) => !manager.layers.some((candidate) => isAncestor(layer, candidate)),
  );
  return leaves.reduce<LayerRecord | undefined>(
    (top, layer) => (!top || layer.order > top.order ? layer : top),
    undefined,
  );
}

function createManager(document: Document): LayerManager {
  const manager: LayerManager = {
    document,
    layers: [],
    nextOrder: 0,
    onPointerDown(event) {
      const layer = topLayer(manager);
      const callback = layer?.callbacks().onPointerDownOutside;
      if (layer && callback && !isInsideLayer(layer, event)) callback(event);
    },
    onFocusIn(event) {
      const layer = topLayer(manager);
      const callback = layer?.callbacks().onFocusOutside;
      if (layer && callback && !isInsideLayer(layer, event)) callback(event);
    },
    onKeyDown(event) {
      if (event.key === "Escape" && !event.defaultPrevented) {
        topLayer(manager)?.callbacks().onEscapeKeyDown?.(event);
      }
    },
  };

  document.addEventListener("pointerdown", manager.onPointerDown, true);
  document.addEventListener("focusin", manager.onFocusIn, true);
  document.addEventListener("keydown", manager.onKeyDown, true);
  return manager;
}

function registerLayer(record: LayerRecord): () => void {
  const root = record.root;
  if (!root) return () => {};
  let manager = managersByDocument.get(root.ownerDocument);
  if (!manager) {
    manager = createManager(root.ownerDocument);
    managersByDocument.set(root.ownerDocument, manager);
  }
  record.order = ++manager.nextOrder;
  record.parent?.children.add(record);
  manager.layers.push(record);

  return () => {
    const current = managersByDocument.get(root.ownerDocument);
    if (!current) return;
    const index = current.layers.indexOf(record);
    if (index !== -1) current.layers.splice(index, 1);
    record.parent?.children.delete(record);
    if (current.layers.length === 0) {
      current.document.removeEventListener("pointerdown", current.onPointerDown, true);
      current.document.removeEventListener("focusin", current.onFocusIn, true);
      current.document.removeEventListener("keydown", current.onKeyDown, true);
      managersByDocument.delete(root.ownerDocument);
    }
  };
}

/** Reports outside interaction to the topmost enabled layer; the consumer owns close policy. */
export function DismissableLayer({
  children,
  enabled = true,
  branches = [],
  onPointerDownOutside,
  onFocusOutside,
  onEscapeKeyDown,
}: DismissableLayerProps) {
  const parent = useContext(LayerContext);
  const [root, setRoot] = useState<HTMLElement | null>(null);
  const branchesRef = useRef(branches);
  const callbacksRef = useRef<LayerCallbacks>({
    onPointerDownOutside,
    onFocusOutside,
    onEscapeKeyDown,
  });
  const recordRef = useRef<LayerRecord>({
    root: null,
    parent: null,
    children: new Set(),
    order: 0,
    branches: () => branchesRef.current,
    callbacks: () => callbacksRef.current,
  });
  useLayoutEffect(() => {
    branchesRef.current = branches;
    callbacksRef.current = { onPointerDownOutside, onFocusOutside, onEscapeKeyDown };
  });

  useLayoutEffect(() => {
    const record = recordRef.current;
    record.parent = parent?.current ?? null;
    if (!enabled || !record.root) return;
    return registerLayer(record);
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
    <LayerContext value={recordRef}>
      <Component {...element.props} ref={ref} key={element.key} />
    </LayerContext>
  );
}
