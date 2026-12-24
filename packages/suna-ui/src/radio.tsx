import type { ChangeEvent, ComponentPropsWithRef, ReactElement } from "react";

export type RadioSize = "sm" | "md" | "lg";

export type RadioProps = Omit<
  ComponentPropsWithRef<"input">,
  "aria-checked" | "children" | "dangerouslySetInnerHTML" | "readOnly" | "role" | "size" | "type"
> & {
  size?: RadioSize;
  label?: string;
  invalid?: boolean;
  onCheckedChange?: (checked: boolean) => void;
};

export function Radio({
  size = "md",
  label,
  invalid,
  onChange,
  onCheckedChange,
  ...nativeProps
}: RadioProps): ReactElement {
  const Root = label === undefined ? "span" : "label";

  function handleChange(event: ChangeEvent<HTMLInputElement>): void {
    const checked = event.currentTarget.checked;
    onChange?.(event);
    onCheckedChange?.(checked);
  }

  return (
    <Root data-suna-component="radio" data-size={size}>
      <input
        {...nativeProps}
        aria-invalid={invalid || nativeProps["aria-invalid"]}
        type="radio"
        onChange={onCheckedChange ? handleChange : onChange}
      />
      <span aria-hidden="true" data-suna-part="indicator" />
      {label}
    </Root>
  );
}
