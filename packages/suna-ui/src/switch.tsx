import type { ChangeEvent, ComponentPropsWithRef, ReactElement } from "react";

export type SwitchSize = "sm" | "md" | "lg";

export type SwitchProps = Omit<
  ComponentPropsWithRef<"input">,
  "aria-checked" | "children" | "dangerouslySetInnerHTML" | "readOnly" | "role" | "size" | "type"
> & {
  size?: SwitchSize;
  label: string;
  invalid?: boolean;
  onCheckedChange?: (checked: boolean) => void;
};

export function Switch({
  size = "md",
  label,
  invalid,
  onChange,
  onCheckedChange,
  ...nativeProps
}: SwitchProps): ReactElement {
  function handleChange(event: ChangeEvent<HTMLInputElement>): void {
    const checked = event.currentTarget.checked;
    onChange?.(event);
    onCheckedChange?.(checked);
  }

  return (
    <label data-suna-component="switch" data-size={size}>
      <input
        {...nativeProps}
        aria-invalid={invalid || nativeProps["aria-invalid"]}
        type="checkbox"
        role="switch"
        onChange={onCheckedChange ? handleChange : onChange}
      />
      <span aria-hidden="true" data-suna-part="track" />
      {label}
    </label>
  );
}
