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

export type InlineElement = "div" | "article" | "aside" | "nav" | "section" | "ol" | "ul";

type InlineOptions = {
  gap?: (typeof spacing)[number];
  align?: "start" | "center" | "end" | "stretch" | "baseline";
  justify?: "start" | "center" | "end" | "space-between";
  wrap?: boolean;
};

export type InlineProps = {
  [Element in InlineElement]: InlineOptions &
    (Element extends "div" ? { as?: Element } : { as: Element }) &
    ComponentPropsWithRef<Element>;
}[InlineElement];

export function Inline({
  as = "div",
  gap,
  align,
  justify,
  wrap = true,
  style,
  ...nativeProps
}: InlineProps): ReactElement {
  const layoutStyle: CSSProperties & { "--suna-inline-gap"?: string } = {
    ...style,
    "--suna-inline-gap":
      gap !== undefined && spacing.includes(gap)
        ? `var(--suna-semantic-spacing-space-${gap}-px)`
        : undefined,
  };

  return createElement(as, {
    ...nativeProps,
    "data-suna-component": "inline",
    "data-align": align,
    "data-justify": justify,
    "data-wrap": wrap ? "" : undefined,
    style: layoutStyle,
  });
}
