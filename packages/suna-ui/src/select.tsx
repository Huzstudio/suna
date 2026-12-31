import type { ChangeEvent, ComponentPropsWithRef, ReactElement } from "react";

export type SelectSize = "sm" | "md" | "lg" | "xl";

export type SelectOption<Value extends string = string> = {
  value: Value;
  label: string;
  disabled?: boolean;
};

export type SelectProps<Value extends string = string> = Omit<
  ComponentPropsWithRef<"select">,
  "children" | "dangerouslySetInnerHTML" | "multiple" | "role" | "size" | "value" | "defaultValue"
> & {
  options: readonly SelectOption<Value>[];
  /** Renders a disabled empty option. Reserve the empty value for this option when supplied. */
  placeholder?: string;
  size?: SelectSize;
  invalid?: boolean;
  value?: NoInfer<Value> | "";
  defaultValue?: NoInfer<Value> | "";
  onValueChange?: (value: NoInfer<Value>) => void;
};

export function Select<Value extends string>({
  options,
  placeholder,
  size = "md",
  invalid,
  value,
  defaultValue,
  onChange,
  onValueChange,
  ...nativeProps
}: SelectProps<Value>): ReactElement {
  function handleChange(event: ChangeEvent<HTMLSelectElement>): void {
    const index = event.currentTarget.selectedIndex - (placeholder === undefined ? 0 : 1);
    const option = options[index];
    onChange?.(event);
    if (option && !option.disabled) onValueChange?.(option.value);
  }

  return (
    <select
      {...nativeProps}
      data-suna-component="select"
      data-size={size}
      aria-invalid={invalid || nativeProps["aria-invalid"]}
      value={value}
      defaultValue={
        value === undefined
          ? (defaultValue ?? (placeholder === undefined ? undefined : ""))
          : undefined
      }
      onChange={onValueChange ? handleChange : onChange}
    >
      {placeholder !== undefined && (
        <option value="" disabled>
          {placeholder}
        </option>
      )}
      {options.map((option) => (
        <option key={option.value} value={option.value} disabled={option.disabled}>
          {option.label}
        </option>
      ))}
    </select>
  );
}

export type MultiSelectProps<Value extends string = string> = Omit<
  SelectProps<Value>,
  "placeholder" | "value" | "defaultValue" | "onValueChange"
> & {
  value?: readonly NoInfer<Value>[];
  defaultValue?: readonly NoInfer<Value>[];
  onValueChange?: (values: NoInfer<Value>[]) => void;
  visibleRows?: number;
};

/** Use unique option values. FormData.getAll(name) returns the selected values. */
export function MultiSelect<Value extends string>({
  options,
  size = "md",
  visibleRows = 4,
  invalid,
  value,
  defaultValue,
  onChange,
  onValueChange,
  ...props
}: MultiSelectProps<Value>): ReactElement {
  function handleChange(event: ChangeEvent<HTMLSelectElement>) {
    const selected = Array.from(
      event.currentTarget.selectedOptions,
      (option) => options[option.index]!.value,
    );
    onChange?.(event);
    onValueChange?.(selected);
  }
  return (
    <select
      {...props}
      multiple
      size={visibleRows}
      data-suna-component="select"
      data-size={size}
      aria-invalid={invalid || props["aria-invalid"]}
      value={value}
      defaultValue={value === undefined ? defaultValue : undefined}
      onChange={onValueChange ? handleChange : onChange}
    >
      {options.map((option) => (
        <option key={option.value} value={option.value} disabled={option.disabled}>
          {option.label}
        </option>
      ))}
    </select>
  );
}
