import { createElement } from "react";
import type { ComponentPropsWithRef, ReactElement } from "react";

export type StrongProps = Omit<ComponentPropsWithRef<"strong">, "role"> & { role?: never };

export function Strong(props: StrongProps): ReactElement {
  return createElement("strong", { ...props, role: undefined, "data-suna-component": "strong" });
}
