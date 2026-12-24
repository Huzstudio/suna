import { useId } from "react";
import type { ComponentPropsWithRef, ReactElement, ReactNode } from "react";
import { Radio } from "./radio.js";

export type RadioGroupOption<Value extends string = string> = {
  value: Value;
  label: string;
  disabled?: boolean;
};

type RadioGroupSelection<Value extends string> =
  | { value: NoInfer<Value>; defaultValue?: never }
  | { value?: undefined; defaultValue?: NoInfer<Value> };

export type RadioGroupProps<Value extends string = string> = Omit<
  ComponentPropsWithRef<"fieldset">,
  "children" | "defaultValue" | "form" | "name" | "required" | "value"
> &
  RadioGroupSelection<Value> & {
    /** Shared supporting text for the complete radio group. */
    description?: ReactNode;
    /** Shared validation text for the complete radio group. */
    error?: ReactNode;
    /** Associates the fieldset and each native radio with a form by ID. */
    form?: string;
    /** Visible group name, rendered as the fieldset legend. */
    legend: ReactNode;
    /** Shared native name used for radio selection and form submission. */
    name: string;
    /** Available native options in their logical reading order. */
    options: readonly RadioGroupOption<Value>[];
    /** Notifies consumers after a user selects an option. */
    onValueChange?: (value: NoInfer<Value>) => void;
    /** Row or column layout for the option list. @defaultValue "vertical" */
    orientation?: "horizontal" | "vertical";
    /** Makes the native radio group required for form validation. */
    required?: boolean;
    /** Marks the group invalid while preserving its native radio semantics. */
    invalid?: boolean;
  };

export function RadioGroup<Value extends string = string>({
  description,
  error,
  form,
  invalid,
  legend,
  name,
  onValueChange,
  options,
  orientation = "vertical",
  required,
  value,
  defaultValue,
  ...fieldsetProps
}: RadioGroupProps<Value>): ReactElement {
  const generatedId = useId();
  const descriptionId = description == null ? undefined : `${generatedId}-description`;
  const errorId = error == null ? undefined : `${generatedId}-error`;
  const describedBy = [fieldsetProps["aria-describedby"], descriptionId, errorId]
    .filter((id): id is string => typeof id === "string" && id.length > 0)
    .join(" ");
  const ariaInvalid = invalid || error != null ? true : fieldsetProps["aria-invalid"];

  return (
    <fieldset
      {...fieldsetProps}
      aria-describedby={describedBy || undefined}
      aria-invalid={ariaInvalid}
      data-suna-component="radio-group"
      data-orientation={orientation}
      form={form}
    >
      <legend data-slot="legend">{legend}</legend>
      <div data-slot="options">
        {options.map((option) => (
          <Radio
            key={option.value}
            name={name}
            value={option.value}
            label={option.label}
            disabled={option.disabled}
            form={form}
            required={required}
            checked={value === undefined ? undefined : value === option.value}
            defaultChecked={value === undefined && defaultValue === option.value ? true : undefined}
            onChange={(event) => {
              if (event.currentTarget.checked) onValueChange?.(option.value);
            }}
          />
        ))}
      </div>
      {description != null && (
        <div id={descriptionId} data-slot="description">
          {description}
        </div>
      )}
      {error != null && (
        <div id={errorId} data-slot="error">
          {error}
        </div>
      )}
    </fieldset>
  );
}
