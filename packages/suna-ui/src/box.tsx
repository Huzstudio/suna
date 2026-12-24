import { createElement } from "react";
import type { ComponentPropsWithRef, CSSProperties, ReactElement } from "react";

const spacing = [
  "none",
  "3xs",
  "2xs",
  "xs",
  "sm",
  "md",
  "lg",
  "xl",
  "2xl",
  "3xl",
  "4xl",
  "5xl",
] as const;

export type BoxElement =
  | "div"
  | "article"
  | "aside"
  | "footer"
  | "header"
  | "main"
  | "nav"
  | "section";

type BoxOptions = {
  padding?: (typeof spacing)[number];
  surface?: "default";
};

export type BoxProps = {
  [Element in BoxElement]: BoxOptions &
    (Element extends "div" ? { as?: Element } : { as: Element }) &
    ComponentPropsWithRef<Element>;
}[BoxElement];

export function Box({
  as = "div",
  padding,
  surface,
  style,
  ...nativeProps
}: BoxProps): ReactElement {
  const boxStyle: (CSSProperties & { "--suna-box-padding": string }) | CSSProperties | undefined =
    padding !== undefined && spacing.includes(padding)
      ? { ...style, "--suna-box-padding": `var(--suna-semantic-spacing-space-${padding}-px)` }
      : style;

  return createElement(as, {
    ...nativeProps,
    "data-suna-component": "box",
    "data-surface": surface,
    style: boxStyle,
  });
}
