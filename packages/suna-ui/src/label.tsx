import { createElement } from "react";
import type { ComponentPropsWithRef, ReactElement } from "react";

export type LabelProps = Omit<ComponentPropsWithRef<"label">, "dangerouslySetInnerHTML"> & {
  /** Localized required or optional text. Set the required state on the control itself. */
  indicator?: string;
};

export function Label({ children, indicator, ...props }: LabelProps): ReactElement {
  return createElement(
    "label",
    { ...props, "data-suna-component": "label" },
    children,
    indicator ? ` ${indicator}` : null,
  );
}
