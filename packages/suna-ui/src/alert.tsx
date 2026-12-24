import type { ComponentPropsWithRef, ReactElement, ReactNode } from "react";

export type AlertVariant = "neutral" | "info" | "success" | "warning" | "error";
export type AlertSize = "sm" | "md" | "lg";

export type AlertProps = Omit<ComponentPropsWithRef<"div">, "title"> & {
  title: string;
  leadingIcon: ReactElement;
  action?: ReactNode;
  variant?: AlertVariant;
  size?: AlertSize;
  announcement?: "off" | "polite" | "assertive";
};

export function Alert({
  title,
  leadingIcon,
  children,
  action,
  variant = "neutral",
  size = "md",
  announcement = "off",
  ...props
}: AlertProps) {
  return (
    <div {...props} data-suna-component="alert" data-variant={variant} data-size={size}>
      <div data-slot="message">
        <span data-slot="icon" aria-hidden="true" inert>
          {leadingIcon}
        </span>
        <div
          data-slot="content"
          aria-live={announcement}
          aria-atomic={announcement !== "off" || undefined}
        >
          <div data-slot="title">{title}</div>
          {children != null && <div data-slot="description">{children}</div>}
        </div>
      </div>
      {action != null && <div data-slot="action">{action}</div>}
    </div>
  );
}
