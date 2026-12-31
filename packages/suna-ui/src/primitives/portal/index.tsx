"use client";

import { ThemePortal } from "@huzstudio/suna-themes/react";
import { createContext, useContext, useSyncExternalStore, type ReactNode } from "react";

export interface PortalProps {
  readonly children: ReactNode;
  readonly container?: Element | null;
}

const subscribe = () => () => {};
const clientSnapshot = () => true;
const serverSnapshot = () => false;

/** Native modal descendants must portal inside the top-layer dialog to stay interactive. */
export function createPortalScope() {
  let target: Element | null = null;
  const listeners = new Set<() => void>();
  return {
    getSnapshot: () => target,
    subscribe(listener: () => void) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    setTarget(next: Element | null) {
      if (next === target) return;
      target = next;
      for (const listener of listeners) listener();
    },
  };
}

export const PortalContainerContext = createContext<ReturnType<typeof createPortalScope> | null>(
  null,
);
const noTarget = () => null;

/** Places overlay content after mount and restores the active Suna theme at the target. */
export function Portal({ children, container }: PortalProps) {
  const ready = useSyncExternalStore(subscribe, clientSnapshot, serverSnapshot);
  const scope = useContext(PortalContainerContext);
  const scoped = useSyncExternalStore(
    container ? subscribe : (scope?.subscribe ?? subscribe),
    container ? noTarget : (scope?.getSnapshot ?? noTarget),
    noTarget,
  );
  if (!ready) return null;
  const target = container ?? (scope ? scoped : document.body);
  if (!target) return null;

  return <ThemePortal container={target}>{children}</ThemePortal>;
}
