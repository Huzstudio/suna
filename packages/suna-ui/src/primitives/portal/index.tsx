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
export const PortalContainerContext = createContext<Element | null | undefined>(undefined);

/** Places overlay content after mount and restores the active Suna theme at the target. */
export function Portal({ children, container }: PortalProps) {
  const ready = useSyncExternalStore(subscribe, clientSnapshot, serverSnapshot);
  const scope = useContext(PortalContainerContext);
  if (!ready) return null;
  const target = container ?? (scope === undefined ? document.body : scope);
  if (!target) return null;

  return <ThemePortal container={target}>{children}</ThemePortal>;
}
