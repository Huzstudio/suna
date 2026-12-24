import type { ComponentPropsWithRef, ReactElement } from "react";

export type NumberInputSize = "sm" | "md" | "lg" | "xl";

export type NumberInputProps = Omit<
  ComponentPropsWithRef<"input">,
  "children" | "dangerouslySetInnerHTML" | "size" | "type"
> & {
  size?: NumberInputSize;
  fullWidth?: boolean;
};

export function NumberInput({
  size = "md",
  fullWidth = false,
  dir,
  ...nativeProps
}: NumberInputProps): ReactElement {
  return (
    <input
      {...nativeProps}
      dir={dir}
      data-suna-component="number-input"
      data-size={size}
      data-full-width={fullWidth || undefined}
      type="number"
    />
  );
}
