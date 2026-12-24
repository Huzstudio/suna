"use client";

import { ModalSurface, type ModalProps } from "./modal-surface.js";
export interface DialogProps extends ModalProps {
  size?: "sm" | "md" | "lg" | "xl" | "2xl";
}
export function Dialog({ size = "md", ...props }: DialogProps) {
  return <ModalSurface {...props} variant="dialog" size={size} />;
}
