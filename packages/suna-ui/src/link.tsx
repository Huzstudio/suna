import type { ComponentPropsWithRef, ReactNode } from "react";

export type LinkSize = "sm" | "md";

export interface LinkProps extends Omit<
  ComponentPropsWithRef<"a">,
  "aria-disabled" | "href" | "role"
> {
  /** The native navigation destination. */
  href: string;
  /** Body typography size. @defaultValue "md" */
  size?: LinkSize;
  /** Removes navigation and the link from the tab order. @defaultValue false */
  disabled?: boolean;
  /** Decorative icon preceding the link text. */
  leadingIcon?: ReactNode;
  /** Decorative icon following the link text. */
  trailingIcon?: ReactNode;
}

export function Link({
  href,
  size = "md",
  disabled = false,
  leadingIcon,
  trailingIcon,
  children,
  tabIndex,
  onClick,
  onClickCapture,
  onAuxClick,
  onAuxClickCapture,
  onDoubleClick,
  onDoubleClickCapture,
  ...props
}: LinkProps) {
  if (!href?.trim()) {
    throw new TypeError("Link requires a non-empty href");
  }

  return (
    <a
      {...props}
      href={disabled ? undefined : href}
      role={disabled ? "link" : undefined}
      aria-disabled={disabled || undefined}
      tabIndex={disabled ? undefined : tabIndex}
      onClick={disabled ? undefined : onClick}
      onClickCapture={disabled ? undefined : onClickCapture}
      onAuxClick={disabled ? undefined : onAuxClick}
      onAuxClickCapture={disabled ? undefined : onAuxClickCapture}
      onDoubleClick={disabled ? undefined : onDoubleClick}
      onDoubleClickCapture={disabled ? undefined : onDoubleClickCapture}
      data-suna-component="link"
      data-size={size}
    >
      {leadingIcon != null && (
        <span aria-hidden="true" data-slot="leading-icon">
          {leadingIcon}
        </span>
      )}
      {children}
      {trailingIcon != null && (
        <span aria-hidden="true" data-slot="trailing-icon">
          {trailingIcon}
        </span>
      )}
    </a>
  );
}
