import { createElement } from "react";
import type { ComponentPropsWithRef, ReactElement } from "react";

const headingLevels = ["h1", "h2", "h3", "h4", "h5", "h6"] as const;

export type HeadingLevel = (typeof headingLevels)[number];

export type HeadingProps = Omit<ComponentPropsWithRef<"h1">, "role" | "aria-level"> & {
  /** Choose the element from the document hierarchy. */
  as: HeadingLevel;
  /** Change the visual scale independently of the document hierarchy. Defaults to `as`. */
  size?: HeadingLevel;
  /** Render an adjacent control outside the heading's accessible name. */
  action?: ReactElement | null;
  role?: never;
  "aria-level"?: never;
};

export function Heading({ as, size = as, action, ...nativeProps }: HeadingProps): ReactElement {
  if (!headingLevels.includes(as)) {
    throw new TypeError("Heading requires an explicit h1 through h6 element");
  }

  const heading = createElement(as, {
    ...nativeProps,
    role: undefined,
    "aria-level": undefined,
    "data-suna-component": "heading",
    "data-size": size,
  });

  return action == null
    ? heading
    : createElement("div", { "data-suna-heading-group": "" }, heading, action);
}
