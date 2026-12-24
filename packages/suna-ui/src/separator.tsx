import { createElement } from "react";
import type { ComponentPropsWithoutRef, ReactElement, RefObject } from "react";

export type SeparatorOrientation = "horizontal" | "vertical";
export type SeparatorVariant = "subtle" | "default" | "strong";

type NativeSeparatorProps = Omit<
  ComponentPropsWithoutRef<"div">,
  "aria-hidden" | "aria-orientation" | "children" | "role" | "tabIndex"
> & {
  ref?: RefObject<HTMLDivElement | null> | ((instance: HTMLDivElement | null) => void) | null;
  "aria-hidden"?: never;
  "aria-orientation"?: never;
  role?: never;
  tabIndex?: never;
};

export type SeparatorProps = NativeSeparatorProps & {
  orientation?: SeparatorOrientation;
  variant?: SeparatorVariant;
  decorative?: boolean;
  children?: never;
};

export function Separator({
  orientation = "horizontal",
  variant = "default",
  decorative = true,
  ...nativeProps
}: SeparatorProps): ReactElement {
  const {
    role: _role,
    tabIndex: _tabIndex,
    "aria-hidden": _ariaHidden,
    "aria-orientation": _ariaOrientation,
    children: _children,
    ...safeNativeProps
  } = nativeProps as SeparatorProps & {
    role?: string;
    tabIndex?: number;
    "aria-hidden"?: boolean;
    "aria-orientation"?: SeparatorOrientation;
    children?: never;
  };

  return createElement("div", {
    ...safeNativeProps,
    "data-suna-component": "separator",
    "data-orientation": orientation,
    "data-variant": variant,
    "aria-hidden": decorative ? true : undefined,
    role: decorative ? undefined : "separator",
    "aria-orientation": decorative ? undefined : orientation,
  });
}
