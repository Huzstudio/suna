"use client";

import type { ComponentPropsWithRef, ReactElement, ReactNode } from "react";

export type BannerVariant = "info" | "success" | "warning" | "error";

export type BannerProps = Omit<ComponentPropsWithRef<"div">, "children"> & {
  children: ReactNode;
  leadingIcon: ReactElement;
  action?: ReactNode;
  variant?: BannerVariant;
  announcement?: "off" | "polite" | "assertive";
  /** The host decides when to remove the banner and where to place focus afterward. */
  dismiss?: { label: string; onDismiss: () => void };
};

export function Banner({
  children,
  leadingIcon,
  action,
  variant = "info",
  announcement = "off",
  dismiss,
  ...props
}: BannerProps) {
  if (dismiss && !dismiss.label.trim()) {
    throw new TypeError("Banner dismiss requires a non-empty label");
  }

  return (
    <div {...props} data-suna-component="banner" data-variant={variant}>
      <div data-slot="message">
        <span data-slot="icon" aria-hidden="true" inert>
          {leadingIcon}
        </span>
        <div
          data-slot="content"
          aria-live={announcement}
          aria-atomic={announcement !== "off" || undefined}
        >
          {children}
        </div>
      </div>
      {(action != null || dismiss != null) && (
        <div data-slot="actions">
          {action}
          {dismiss && (
            <button type="button" data-slot="dismiss" onClick={dismiss.onDismiss}>
              {dismiss.label}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
