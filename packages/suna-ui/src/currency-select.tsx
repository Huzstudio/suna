import type { SelectOption, SelectProps } from "./select.js";
import { Select } from "./select.js";

export type CurrencyOption = SelectOption<string>;

export interface CurrencySelectProps extends SelectProps<string> {
  /** Eligibility is supplied by the application; this list does not imply all ISO currencies. */
  options: readonly CurrencyOption[];
}

export function CurrencySelect({ options, ...selectProps }: CurrencySelectProps) {
  return (
    <span data-suna-component="currency-select">
      <Select {...selectProps} options={options} />
    </span>
  );
}
