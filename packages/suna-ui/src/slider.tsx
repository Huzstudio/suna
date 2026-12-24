import type { ChangeEvent, ComponentPropsWithRef, ReactElement } from "react";

export type SliderSize = "sm" | "md" | "lg";

export type SliderProps = Omit<
  ComponentPropsWithRef<"input">,
  | "checked"
  | "children"
  | "dangerouslySetInnerHTML"
  | "defaultChecked"
  | "defaultValue"
  | "readOnly"
  | "required"
  | "role"
  | "size"
  | "type"
  | "value"
> & {
  size?: SliderSize;
  invalid?: boolean;
  value?: number;
  defaultValue?: number;
  onValueChange?: (value: number) => void;
};

export function Slider({
  size = "md",
  invalid,
  onChange,
  onValueChange,
  ...nativeProps
}: SliderProps): ReactElement {
  function handleChange(event: ChangeEvent<HTMLInputElement>): void {
    const value = event.currentTarget.valueAsNumber;
    onChange?.(event);
    onValueChange?.(value);
  }
  return (
    <input
      {...nativeProps}
      data-suna-component="slider"
      data-size={size}
      aria-invalid={invalid || nativeProps["aria-invalid"]}
      type="range"
      onChange={onValueChange ? handleChange : onChange}
    />
  );
}
