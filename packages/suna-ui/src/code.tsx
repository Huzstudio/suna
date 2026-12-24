import type { ComponentPropsWithRef, ReactElement } from "react";

export type CodeSize = "xs" | "sm" | "md" | "lg";

export type CodeProps = Omit<ComponentPropsWithRef<"code">, "dangerouslySetInnerHTML"> & {
  /** Suna Code typography size. Defaults to `md`. */
  size?: CodeSize;
  dangerouslySetInnerHTML?: never;
};

/** Renders inline code using native text selection and semantics. */
export function Code({
  size = "md",
  dangerouslySetInnerHTML: _html,
  ...nativeProps
}: CodeProps): ReactElement {
  return <code {...nativeProps} data-suna-component="code" data-size={size} />;
}
