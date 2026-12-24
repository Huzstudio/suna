"use client";

import { ThemePortal } from "@huzstudio/suna-themes/react";
import { useSyncExternalStore, type ReactNode } from "react";

export interface PortalProps {
  readonly children: ReactNode;
  readonly container?: Element | null;
}

const subscribe = () => () => {};
const clientSnapshot = () => true;
const serverSnapshot = () => false;

/** Places overlay content after mount and restores the active Suna theme at the target. */
export function Portal({ children, container }: PortalProps) {
  const ready = useSyncExternalStore(subscribe, clientSnapshot, serverSnapshot);
  const target = ready ? (container ?? document.body) : null;
  if (!target) return null;

  return <ThemePortal container={target}>{children}</ThemePortal>;
}
