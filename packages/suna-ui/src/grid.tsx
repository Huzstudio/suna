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

export type GridElement = "div" | "article" | "aside" | "nav" | "section" | "ol" | "ul";

type GridColumns =
  | { columns?: number; minColumnSize?: never }
  | { columns?: never; minColumnSize: number };

export type GridProps = {
  [Element in GridElement]: GridColumns &
    (Element extends "div" ? { as?: Element } : { as: Element }) &
    ComponentPropsWithRef<Element> & {
      gap?: (typeof spacing)[number];
    };
}[GridElement];

export function Grid({
  as = "div",
  columns,
  minColumnSize,
  gap,
  style,
  ...nativeProps
}: GridProps): ReactElement {
  if (columns !== undefined && (!Number.isSafeInteger(columns) || columns < 1)) {
    throw new RangeError("Grid columns must be a positive safe integer");
  }
  if (minColumnSize !== undefined && (!Number.isFinite(minColumnSize) || minColumnSize <= 0)) {
    throw new RangeError("Grid minColumnSize must be finite and positive");
  }
  if (columns !== undefined && minColumnSize !== undefined) {
    throw new TypeError("Grid columns and minColumnSize are mutually exclusive");
  }

  // A caller-selected auto-fit minimum can shrink to the available inline size.
  const tracks =
    minColumnSize === undefined
      ? `repeat(${columns ?? 1}, minmax(0, 1fr))`
      : `repeat(auto-fit, minmax(min(100%, ${minColumnSize}px), 1fr))`;
  const layoutStyle: CSSProperties & {
    "--suna-grid-tracks": string;
    "--suna-grid-gap"?: string;
  } = {
    ...style,
    "--suna-grid-tracks": tracks,
    "--suna-grid-gap":
      gap !== undefined && spacing.includes(gap)
        ? `var(--suna-semantic-spacing-space-${gap}-px)`
        : undefined,
  };

  return createElement(as, {
    ...nativeProps,
    "data-suna-component": "grid",
    style: layoutStyle,
  });
}
