import type { ComponentPropsWithRef, ReactNode } from "react";

export type InputSize = "sm" | "md" | "lg" | "xl";
export type InputType = "text" | "email" | "password" | "search" | "tel" | "url";

export interface InputProps extends Omit<
  ComponentPropsWithRef<"input">,
  "size" | "type" | "children" | "dangerouslySetInnerHTML"
> {
  size?: InputSize;
  type?: InputType;
  fullWidth?: boolean;
  /** Decorative content. Place meaningful labels and actions outside the icon slots. */
  leadingIcon?: ReactNode;
  /** Decorative content. Place meaningful labels and actions outside the icon slots. */
  trailingIcon?: ReactNode;
}

export function Input({
  size = "md",
  type = "text",
  fullWidth = false,
  leadingIcon,
  trailingIcon,
  dir,
  ...nativeProps
}: InputProps) {
  return (
    <span
      dir={dir}
      data-suna-component="input"
      data-size={size}
      data-full-width={fullWidth || undefined}
    >
      {leadingIcon ? (
        <span aria-hidden="true" inert data-slot="leading-icon">
          {leadingIcon}
        </span>
      ) : null}
      <input {...nativeProps} dir={dir} type={type} data-slot="control" />
      {trailingIcon ? (
        <span aria-hidden="true" inert data-slot="trailing-icon">
          {trailingIcon}
        </span>
      ) : null}
    </span>
  );
}
