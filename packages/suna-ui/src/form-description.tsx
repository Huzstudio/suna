import { createElement } from "react";
import type { ComponentPropsWithRef, ReactElement } from "react";

/** Reference the paragraph ID from the control's aria-describedby. */
export type FormDescriptionProps = ComponentPropsWithRef<"p">;

export function FormDescription(props: FormDescriptionProps): ReactElement {
  return createElement("p", { ...props, "data-suna-component": "form-description" });
}
