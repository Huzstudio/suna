import { createElement } from "react";
import type { ComponentPropsWithRef, ReactElement } from "react";

export type ContainerElement =
  | "div"
  | "article"
  | "aside"
  | "footer"
  | "header"
  | "main"
  | "nav"
  | "section";

export type ContainerGutter = "mobile" | "tablet" | "desktop";
export type ContainerMaxWidth =
  | "2xs"
  | "xs"
  | "sm"
  | "md"
  | "lg"
  | "xl"
  | "2xl"
  | "3xl"
  | "4xl"
  | "5xl"
  | "full";

export type ContainerProps = {
  [Element in ContainerElement]: (Element extends "div" ? { as?: Element } : { as: Element }) &
    ComponentPropsWithRef<Element> & {
      /** Selects a canonical grid gutter. The host can change it with the layout context. */
      gutter?: ContainerGutter;
      /** Selects an existing canonical container max-width token. */
      maxWidth?: ContainerMaxWidth;
    };
}[ContainerElement];

export function Container({
  as = "div",
  gutter,
  maxWidth = "full",
  ...nativeProps
}: ContainerProps): ReactElement {
  return createElement(as, {
    ...nativeProps,
    "data-suna-component": "container",
    "data-gutter": gutter,
    "data-max-width": maxWidth,
  });
}
