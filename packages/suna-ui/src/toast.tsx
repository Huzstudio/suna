"use client";

import type { ComponentPropsWithRef, ReactElement, ReactNode } from "react";

export type ToastVariant = "neutral" | "info" | "success" | "warning" | "error";
export type ToastSize = "sm" | "md" | "lg";
export type ToastAnnouncement = "off" | "polite" | "assertive";

export interface ToastDismissControl {
  label: string;
  onDismiss: () => void;
  icon?: ReactNode;
}

export interface ToastProps extends Omit<
  ComponentPropsWithRef<"div">,
  "children" | "dangerouslySetInnerHTML" | "role"
> {
  children: ReactNode;
  title?: string;
  leadingIcon?: ReactElement;
  action?: ReactNode;
  dismiss?: ToastDismissControl;
  variant?: ToastVariant;
  size?: ToastSize;
  /** The caller selects announcement urgency and owns the toast lifetime. */
  announcement?: ToastAnnouncement;
}

/** Renders one content-driven notification; placement and lifetime belong to its host. */
export function Toast({
  children,
  title,
  leadingIcon,
  action,
  dismiss,
  variant = "neutral",
  size = "md",
  announcement = "polite",
  ...nativeProps
}: ToastProps) {
  if (dismiss && !dismiss.label.trim()) {
    throw new TypeError("Toast dismiss requires a non-empty accessible label");
  }

  const role =
    announcement === "assertive" ? "alert" : announcement === "polite" ? "status" : undefined;

  return (
    <div {...nativeProps} data-suna-component="toast" data-variant={variant} data-size={size}>
      <div data-slot="message">
        {leadingIcon && (
          <span data-slot="icon" aria-hidden="true" inert>
            {leadingIcon}
          </span>
        )}
        <div
          data-slot="content"
          role={role}
          aria-live={announcement}
          aria-atomic={announcement === "off" ? undefined : true}
        >
          {title && <div data-slot="title">{title}</div>}
          <div data-slot="description">{children}</div>
        </div>
      </div>
      {(action != null || dismiss != null) && (
        <div data-slot="actions">
          {action}
          {dismiss && (
            <button
              type="button"
              data-slot="dismiss"
              aria-label={dismiss.label}
              onClick={dismiss.onDismiss}
            >
              {dismiss.icon ?? <span aria-hidden="true">×</span>}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
