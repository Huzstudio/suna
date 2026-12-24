"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactNode,
  type RefObject,
} from "react";

export type RovingFocusOrientation = "horizontal" | "vertical" | "both";
export type RovingFocusDirection = "ltr" | "rtl";

export interface RovingFocusItemRecord {
  id: string;
  disabled: boolean;
  order: number;
  ref: RefObject<HTMLElement | null>;
}

export interface RovingFocusRegistry {
  getItems(): readonly RovingFocusItemRecord[];
  register(item: RovingFocusItemRecord): () => void;
}

/** Keeps stable, ordered item records for one composite without reading the DOM. */
export function createRovingFocusRegistry(): RovingFocusRegistry {
  const records = new Map<string, { item: RovingFocusItemRecord; sequence: number }>();
  let sequence = 0;

  return {
    getItems() {
      return [...records.values()]
        .sort((left, right) => left.item.order - right.item.order || left.sequence - right.sequence)
        .map(({ item }) => item);
    },
    register(item) {
      if (item.id.length === 0) throw new Error("Roving focus item IDs must be non-empty.");
      if (!Number.isFinite(item.order)) throw new Error("Roving focus item order must be finite.");
      if (records.has(item.id)) throw new Error(`Duplicate roving focus item ID: ${item.id}`);

      records.set(item.id, { item, sequence: sequence++ });
      let registered = true;
      return () => {
        if (!registered) return;
        registered = false;
        if (records.get(item.id)?.item === item) records.delete(item.id);
      };
    },
  };
}

export interface RovingFocusTargetOptions {
  currentId: string;
  key: string;
  orientation: RovingFocusOrientation;
  direction: RovingFocusDirection;
  loop: boolean;
  homeEnd: boolean;
}

/** Resolves a focus destination without changing selection or activation state. */
export function getRovingFocusTarget(
  items: readonly Pick<RovingFocusItemRecord, "id" | "disabled" | "order">[],
  options: RovingFocusTargetOptions,
): string | null {
  const enabled = [...items]
    .filter((item) => !item.disabled)
    .sort((left, right) => left.order - right.order);
  if (enabled.length === 0) return null;

  if (options.homeEnd && options.key === "Home") return enabled[0]?.id ?? null;
  if (options.homeEnd && options.key === "End") return enabled.at(-1)?.id ?? null;

  let movement = 0;
  if (options.orientation !== "vertical" && options.key === "ArrowRight") {
    movement = options.direction === "rtl" ? -1 : 1;
  } else if (options.orientation !== "vertical" && options.key === "ArrowLeft") {
    movement = options.direction === "rtl" ? 1 : -1;
  } else if (options.orientation !== "horizontal" && options.key === "ArrowDown") {
    movement = 1;
  } else if (options.orientation !== "horizontal" && options.key === "ArrowUp") {
    movement = -1;
  } else {
    return null;
  }

  const currentIndex = enabled.findIndex((item) => item.id === options.currentId);
  const startIndex = currentIndex < 0 ? (movement > 0 ? -1 : enabled.length) : currentIndex;
  const nextIndex = startIndex + movement;
  if (options.loop) {
    return enabled[(nextIndex + enabled.length) % enabled.length]?.id ?? null;
  }
  return enabled[nextIndex]?.id ?? null;
}

interface RovingFocusContextValue {
  activeId: string | null;
  items: readonly RovingFocusItemRecord[];
  orientation: RovingFocusOrientation;
  direction: RovingFocusDirection;
  loop: boolean;
  homeEnd: boolean;
  initialTabStopOrder: number;
  register(item: RovingFocusItemRecord): () => void;
  activate(id: string): void;
}

const RovingFocusContext = createContext<RovingFocusContextValue | null>(null);

export interface RovingFocusProviderProps {
  children?: ReactNode;
  activeId?: string;
  defaultActiveId?: string;
  onActiveIdChange?: (id: string) => void;
  orientation?: RovingFocusOrientation;
  direction?: RovingFocusDirection;
  loop?: boolean;
  homeEnd?: boolean;
  /** Items use this stable order as the initial server-rendered tab stop. */
  initialTabStopOrder?: number;
}

/** Supplies focus mechanics to one composite; selection remains with its consumer. */
export function RovingFocusProvider({
  children,
  activeId: controlledActiveId,
  defaultActiveId,
  onActiveIdChange,
  orientation = "horizontal",
  direction = "ltr",
  loop = true,
  homeEnd = true,
  initialTabStopOrder = 0,
}: RovingFocusProviderProps) {
  const registryRef = useRef<RovingFocusRegistry | null>(null);
  if (registryRef.current === null) registryRef.current = createRovingFocusRegistry();
  const registry = registryRef.current;
  const [items, setItems] = useState<readonly RovingFocusItemRecord[]>([]);
  const [internalActiveId, setInternalActiveId] = useState<string | null>(defaultActiveId ?? null);
  const activeId = controlledActiveId ?? internalActiveId;

  const register = useCallback(
    (item: RovingFocusItemRecord) => {
      const unregister = registry.register(item);
      setItems(registry.getItems());
      return () => {
        unregister();
        setItems(registry.getItems());
      };
    },
    [registry],
  );

  const activate = useCallback(
    (id: string) => {
      if (controlledActiveId === undefined) setInternalActiveId(id);
      onActiveIdChange?.(id);
    },
    [controlledActiveId, onActiveIdChange],
  );

  const firstEnabled = items.find((item) => !item.disabled)?.id ?? null;
  const activeIdIsEnabled =
    activeId !== null && items.some((item) => item.id === activeId && !item.disabled);
  const effectiveActiveId =
    items.length === 0 ? activeId : activeIdIsEnabled ? activeId : firstEnabled;

  return (
    <RovingFocusContext.Provider
      value={{
        activeId: effectiveActiveId,
        items,
        orientation,
        direction,
        loop,
        homeEnd,
        initialTabStopOrder,
        register,
        activate,
      }}
    >
      {children}
    </RovingFocusContext.Provider>
  );
}

export interface RovingFocusItemOptions {
  id: string;
  /** Stable within the group; controls order and the initial server-rendered tab stop. */
  order: number;
  disabled?: boolean;
}

export interface RovingFocusItemProps<T extends HTMLElement = HTMLElement> {
  ref: RefObject<T | null>;
  tabIndex: 0 | -1;
  onFocus(): void;
  onKeyDown(event: ReactKeyboardEvent<HTMLElement>): void;
}

/** Registers one native focus target and supplies its roving keyboard behavior. */
export function useRovingFocusItem<T extends HTMLElement = HTMLElement>({
  id,
  order,
  disabled = false,
}: RovingFocusItemOptions): RovingFocusItemProps<T> {
  const context = useContext(RovingFocusContext);
  if (context === null)
    throw new Error("useRovingFocusItem must be used inside RovingFocusProvider.");

  const { register, activate } = context;
  const ref = useRef<T | null>(null);
  useEffect(
    () => register({ id, disabled, order, ref: ref as RefObject<HTMLElement | null> }),
    [register, disabled, id, order, ref],
  );

  const fallbackId =
    context.items.find((item) => !item.disabled)?.id ??
    (order === context.initialTabStopOrder && !disabled ? id : null);
  const tabIndex = !disabled && (context.activeId ?? fallbackId) === id ? 0 : -1;

  const onFocus = useCallback(() => {
    if (!disabled) activate(id);
  }, [activate, disabled, id]);

  const onKeyDown = useCallback(
    (event: ReactKeyboardEvent<HTMLElement>) => {
      if (disabled || event.defaultPrevented) return;
      const targetId = getRovingFocusTarget(context.items, {
        currentId: id,
        key: event.key,
        orientation: context.orientation,
        direction: context.direction,
        loop: context.loop,
        homeEnd: context.homeEnd,
      });
      if (targetId === null) return;

      const target = context.items.find((item) => item.id === targetId);
      if (!target?.ref.current) return;
      event.preventDefault();
      target.ref.current.focus();
    },
    [context, disabled, id],
  );

  return { ref, tabIndex, onFocus, onKeyDown };
}
