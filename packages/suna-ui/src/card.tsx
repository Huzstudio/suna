import type { ComponentPropsWithRef, ReactNode } from "react";

export type CardDensity = "compact" | "default" | "spacious";

export interface CardProps extends ComponentPropsWithRef<"div"> {
  density?: CardDensity;
  header?: ReactNode;
  footer?: ReactNode;
  /** The caller supplies a native link or button in the card. */
  interactive?: boolean;
  /** Reflects selection communicated by the card's own control. */
  selected?: boolean;
}

export function Card({
  children,
  density = "default",
  header,
  footer,
  interactive = false,
  selected = false,
  ...props
}: CardProps) {
  return (
    <div
      {...props}
      data-suna-component="card"
      data-density={density}
      data-interactive={interactive ? "" : undefined}
      data-selected={interactive && selected ? "" : undefined}
    >
      {header != null && <div data-slot="header">{header}</div>}
      <div data-slot="body">{children}</div>
      {footer != null && <div data-slot="footer">{footer}</div>}
    </div>
  );
}
