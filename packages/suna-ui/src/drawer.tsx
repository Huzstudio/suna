"use client";

import { ModalSurface, type ModalProps } from "./modal-surface.js";
export interface DrawerProps extends ModalProps {
  size?: "xs" | "sm" | "md" | "lg" | "xl" | "2xl";
  side?: "start" | "end";
}
export function Drawer({ size = "md", side = "start", ...props }: DrawerProps) {
  return <ModalSurface {...props} variant="drawer" size={size} side={side} />;
}
