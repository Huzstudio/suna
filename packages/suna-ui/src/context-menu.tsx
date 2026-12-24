"use client";
import { MenuTrigger, type MenuProps } from "./menu-surface.js";
export type { MenuItem as ContextMenuItem } from "./menu-surface.js";
export type ContextMenuProps = MenuProps;
export function ContextMenu(props: ContextMenuProps) {
  return <MenuTrigger {...props} variant="context-menu" />;
}
