import type { ComponentPropsWithRef, ReactNode } from "react";

export type CardDensity = "compact" | "default" | "spacious";

export interface CardProps extends ComponentPropsWithRef<"div"> {
  density?: CardDensity;
  media?: ReactNode;
  header?: ReactNode;
  dividedFooter?: boolean;
  footer?: ReactNode;
  /** The caller supplies a native link or button in the card. */
  interactive?: boolean;
  /** Reflects selection communicated by the card's own control. */
  selected?: boolean;
}

export function Card({
  children,
  density = "default",
  media,
  header,
  dividedFooter = false,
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
      data-divided-footer={dividedFooter || undefined}
      data-interactive={interactive ? "" : undefined}
      data-selected={interactive && selected ? "" : undefined}
    >
      {media != null && <div data-slot="media">{media}</div>}
      {header != null && <div data-slot="header">{header}</div>}
      <div data-slot="body">{children}</div>
      {footer != null && <div data-slot="footer">{footer}</div>}
    </div>
  );
}
