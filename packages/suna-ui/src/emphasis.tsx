import { createElement } from "react";
import type { ComponentPropsWithRef, ReactElement } from "react";

export type EmphasisProps = Omit<ComponentPropsWithRef<"em">, "role"> & { role?: never };

export function Emphasis(props: EmphasisProps): ReactElement {
  return createElement("em", { ...props, role: undefined, "data-suna-component": "emphasis" });
}
