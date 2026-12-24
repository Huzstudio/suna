"use client";

import { useRef, type ReactNode } from "react";
import { Button } from "./button.js";
import { ModalSurface, type ModalProps } from "./modal-surface.js";
export interface AlertDialogProps extends Omit<
  ModalProps,
  "footer" | "initialFocusRef" | "closeLabel"
> {
  description: ReactNode;
  size?: "sm" | "md";
  cancelLabel: string;
  confirmLabel: string;
  onCancel?: () => void;
  /** Return false to keep the dialog open, for example during validation. */
  onConfirm: () => void | boolean;
  destructive?: boolean;
  confirmDisabled?: boolean;
}
export function AlertDialog({
  size = "sm",
  confirmLabel,
  cancelLabel,
  onCancel,
  onConfirm,
  destructive = false,
  confirmDisabled = false,
  ...props
}: AlertDialogProps) {
  const cancel = useRef<HTMLButtonElement>(null);
  return (
    <ModalSurface
      {...props}
      variant="alert-dialog"
      size={size}
      onCancel={onCancel}
      initialFocusRef={cancel}
      actions={(close) => (
        <>
          <Button
            ref={cancel}
            data-initial-focus=""
            onBlur={(event) => event.currentTarget.removeAttribute("data-initial-focus")}
            onKeyDown={(event) => event.currentTarget.removeAttribute("data-initial-focus")}
            variant="secondary"
            onClick={() => {
              onCancel?.();
              close();
            }}
          >
            {cancelLabel}
          </Button>
          <Button
            variant={destructive ? "destructive" : "primary"}
            disabled={confirmDisabled}
            onClick={() => {
              if (onConfirm() !== false) close();
            }}
          >
            {confirmLabel}
          </Button>
        </>
      )}
    />
  );
}
