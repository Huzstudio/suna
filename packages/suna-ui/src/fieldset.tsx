import { createElement } from "react";
import type { ComponentPropsWithRef, ReactElement, ReactNode } from "react";

export type FieldsetProps = Omit<ComponentPropsWithRef<"fieldset">, "dangerouslySetInnerHTML"> & {
  /** Supply a visible group name. Use aria-describedby for a supporting description. */
  legend: ReactNode;
};

export function Fieldset({ children, legend, ...props }: FieldsetProps): ReactElement {
  return createElement(
    "fieldset",
    { ...props, "data-suna-component": "fieldset" },
    createElement("legend", { "data-slot": "legend" }, legend),
    children,
  );
}
