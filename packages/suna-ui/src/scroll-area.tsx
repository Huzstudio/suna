import type { ComponentPropsWithRef, ReactElement } from "react";

export type ScrollAreaAxis = "block" | "inline" | "both";
export type ScrollAreaSize = "sm" | "md" | "lg";

type ScrollAreaName =
  | { "aria-label": string; "aria-labelledby"?: never }
  | { "aria-label"?: never; "aria-labelledby": string };

export type ScrollAreaProps = Omit<
  ComponentPropsWithRef<"div">,
  "aria-label" | "aria-labelledby" | "role" | "tabIndex"
> &
  ScrollAreaName & {
    axis?: ScrollAreaAxis;
    size?: ScrollAreaSize;
  };

export function ScrollArea({
  axis = "block",
  size = "md",
  "aria-label": label,
  "aria-labelledby": labelledBy,
  ...nativeProps
}: ScrollAreaProps): ReactElement {
  if (!label?.trim() && !labelledBy?.trim()) {
    throw new TypeError("ScrollArea requires an accessible name");
  }

  return (
    <div
      {...nativeProps}
      data-suna-component="scroll-area"
      data-axis={axis}
      data-size={size}
      role="region"
      aria-label={label}
      aria-labelledby={labelledBy}
      tabIndex={0}
    />
  );
}
