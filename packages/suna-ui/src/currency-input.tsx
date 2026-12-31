import type { ChangeEventHandler } from "react";
import type { InputProps } from "./input.js";
import { Input } from "./input.js";

import { getCurrencyExponent } from "./amount.js";

/** Exact ungrouped decimal text. Reject incomplete edits and excess precision. */
export function parseCurrencyInput(raw: string, currency: string, locale = "en-US"): string | null {
  const exponent = getCurrencyExponent(currency);
  if (exponent === undefined || typeof raw !== "string") return null;
  let separator;
  try {
    separator = new Intl.NumberFormat(locale)
      .formatToParts(1.1)
      .find((part) => part.type === "decimal")?.value;
  } catch {
    return null;
  }
  if (!separator) return null;
  const negative = raw.startsWith("-");
  const parts = (negative ? raw.slice(1) : raw).split(separator);
  const [whole = "", fraction = ""] = parts;
  if (
    !/^[0-9]+$/.test(whole) ||
    parts.length > 2 ||
    (parts.length === 2 && !/^[0-9]+$/.test(fraction)) ||
    fraction.length > exponent
  )
    return null;
  const digits = (whole + fraction.padEnd(exponent, "0")).replace(/^0+(?=\d)/, "");
  return negative && digits !== "0" ? "-" + digits : digits;
}

export interface CurrencyInputProps extends Omit<
  InputProps,
  "type" | "value" | "defaultValue" | "onChange" | "leadingIcon" | "trailingIcon"
> {
  /** ISO-4217 code supplied by the application currency contract. */
  currency: string;
  /** Locale for parsing only. Defaults to en-US. */
  locale?: string;
  /** Null means empty, incomplete, invalid or unsupported. Never rounded. */
  onMinorValueChange?: (amountMinor: string | null) => void;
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
  locale,
  onMinorValueChange,
  ...inputProps
}: CurrencyInputProps) {
  function handleChange(event: Parameters<ChangeEventHandler<HTMLInputElement>>[0]): void {
    const raw = event.currentTarget.value;
    onChange?.(event);
    onValueChange?.(raw);
    onMinorValueChange?.(parseCurrencyInput(raw, currency, locale));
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
        onChange={onValueChange || onMinorValueChange ? handleChange : onChange}
      />
    </span>
  );
}
