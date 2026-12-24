import { createElement } from "react";
import type { ComponentPropsWithRef, ReactElement, ReactNode } from "react";

export type InputGroupSize = "sm" | "md" | "lg" | "xl";

export type InputGroupProps = Omit<ComponentPropsWithRef<"div">, "dangerouslySetInnerHTML"> & {
  /** A single native text input or a component that renders it. Set its name and validation on it. */
  children: ReactElement;
  /** Static text, aria-hidden decoration, or an independently named action. */
  startAdornment?: ReactNode;
  /** Static text, aria-hidden decoration, or an independently named action. */
  endAdornment?: ReactNode;
  size?: InputGroupSize;
};

function renderAdornment(slot: "start-adornment" | "end-adornment", content: ReactNode) {
  if (content == null || typeof content === "boolean") return null;
  return createElement("div", { "data-slot": slot }, content);
}

export function InputGroup({
  children,
  startAdornment,
  endAdornment,
  size = "md",
  ...props
}: InputGroupProps): ReactElement {
  return createElement(
    "div",
    { ...props, "data-suna-component": "input-group", "data-size": size },
    renderAdornment("start-adornment", startAdornment),
    createElement("div", { "data-slot": "control" }, children),
    renderAdornment("end-adornment", endAdornment),
  );
}
