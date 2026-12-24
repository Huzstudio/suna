import type { ComponentPropsWithRef, ReactElement } from "react";

export type BadgeSize = "sm" | "md" | "lg" | "xl";
export type BadgeIntent = "neutral" | "info" | "success" | "warning" | "error";

export interface BadgeProps extends ComponentPropsWithRef<"span"> {
  size?: BadgeSize;
  intent?: BadgeIntent;
  /** Supply a decorative, non-interactive icon or a dot. */
  marker?: ReactElement | "dot";
  /** Visible text names the status independently of the intent color. */
  children: string;
}

export function Badge({ size = "md", intent = "neutral", marker, children, ...props }: BadgeProps) {
  return (
    <span {...props} data-suna-component="badge" data-size={size} data-intent={intent}>
      {marker != null && (
        <span aria-hidden="true" data-slot={marker === "dot" ? "dot" : "icon"}>
          {marker === "dot" ? null : marker}
        </span>
      )}
      {children}
    </span>
  );
}
