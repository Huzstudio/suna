import { createElement } from "react";
import type { ComponentPropsWithoutRef, ReactElement, Ref } from "react";

export type CaptionElement = "p" | "caption" | "figcaption";
export type CaptionSize = "sm" | "md" | "lg";

type NativeCaptionProps<E extends CaptionElement> = Omit<ComponentPropsWithoutRef<E>, "role"> & {
  ref?: Ref<HTMLElementTagNameMap[E]>;
  size?: CaptionSize;
  role?: never;
};

/** Use `caption` as the first child of a table or `figcaption` as the first or last child of a figure. */
export type CaptionProps =
  | (NativeCaptionProps<"p"> & { as?: "p" })
  | (NativeCaptionProps<"caption"> & { as: "caption" })
  | (NativeCaptionProps<"figcaption"> & { as: "figcaption" });

export function Caption({ as = "p", size = "md", ...nativeProps }: CaptionProps): ReactElement {
  if (as !== "p" && as !== "caption" && as !== "figcaption") {
    throw new TypeError("Caption requires a p, caption, or figcaption element");
  }

  return createElement(as, {
    ...nativeProps,
    role: undefined,
    "data-suna-component": "caption",
    "data-size": size,
  });
}
