import type { ChangeEventHandler } from "react";
import type { InputProps } from "./input.js";
import { Input } from "./input.js";

export interface CurrencyInputProps extends Omit<
  InputProps,
  "type" | "value" | "defaultValue" | "onChange" | "leadingIcon" | "trailingIcon"
> {
  /** ISO-4217 code supplied by the application currency contract. */
  currency: string;
  /** Raw editable text; no Number conversion, rounding, or normalization is applied. */
  value?: string;
  defaultValue?: string;
  onChange?: ChangeEventHandler<HTMLInputElement>;
  onValueChange?: (rawValue: string) => void;
}

export function CurrencyInput({
  currency,
  value,
  defaultValue,
  onChange,
  onValueChange,
  ...inputProps
}: CurrencyInputProps) {
  function handleChange(event: Parameters<ChangeEventHandler<HTMLInputElement>>[0]): void {
    onChange?.(event);
    onValueChange?.(event.currentTarget.value);
  }

  return (
    <span dir={inputProps.dir} data-suna-component="currency-input" data-currency={currency}>
      <span data-slot="currency">{currency}</span>
      <Input
        {...inputProps}
        type="text"
        inputMode="decimal"
        value={value}
        defaultValue={defaultValue}
        onChange={onValueChange ? handleChange : onChange}
      />
    </span>
  );
}
