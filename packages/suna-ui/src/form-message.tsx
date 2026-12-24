import { createElement } from "react";
import type { ComponentPropsWithRef, ReactElement } from "react";

export type FormMessageIntent = "neutral" | "error" | "success";

/** Associate the message by ID. Set aria-live explicitly for updates that need announcement. */
export type FormMessageProps = Omit<ComponentPropsWithRef<"div">, "dangerouslySetInnerHTML"> & {
  intent?: FormMessageIntent;
  /** Decorative, non-interactive content. The message text conveys the meaning. */
  icon?: ReactElement | false | null;
};

export function FormMessage({
  children,
  icon,
  intent = "neutral",
  ...props
}: FormMessageProps): ReactElement {
  return createElement(
    "div",
    { ...props, "data-suna-component": "form-message", "data-intent": intent },
    icon ? createElement("span", { "data-slot": "icon", "aria-hidden": true }, icon) : null,
    createElement("span", { "data-slot": "text" }, children),
  );
}
