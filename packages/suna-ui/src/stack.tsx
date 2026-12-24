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

export type StackElement = "div" | "article" | "aside" | "nav" | "section" | "ol" | "ul";

type StackOptions = {
  gap?: (typeof spacing)[number];
  align?: "start" | "center" | "end" | "stretch";
  justify?: "start" | "center" | "end" | "space-between";
};

export type StackProps = {
  [Element in StackElement]: StackOptions &
    (Element extends "div" ? { as?: Element } : { as: Element }) &
    ComponentPropsWithRef<Element>;
}[StackElement];

export function Stack({
  as = "div",
  gap,
  align,
  justify,
  style,
  ...nativeProps
}: StackProps): ReactElement {
  const layoutStyle: CSSProperties & { "--suna-stack-gap"?: string } = {
    ...style,
    "--suna-stack-gap":
      gap !== undefined && spacing.includes(gap)
        ? `var(--suna-semantic-spacing-space-${gap}-px)`
        : undefined,
  };

  return createElement(as, {
    ...nativeProps,
    "data-suna-component": "stack",
    "data-align": align,
    "data-justify": justify,
    style: layoutStyle,
  });
}
