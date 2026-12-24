"use client";
import { MenuTrigger, type MenuProps } from "./menu-surface.js";
export type { MenuItem as DropdownMenuItem } from "./menu-surface.js";
export type DropdownMenuProps = MenuProps;
export function DropdownMenu(props: DropdownMenuProps) {
  return <MenuTrigger {...props} variant="dropdown-menu" />;
}
