import { createElement, useState } from "react";
import type { ChangeEventHandler, ReactElement } from "react";
import { InputGroup } from "./input-group.js";
import { Input } from "./input.js";
import type { InputProps, InputSize } from "./input.js";

export type SearchInputProps = Omit<
  InputProps,
  | "defaultValue"
  | "fullWidth"
  | "leadingIcon"
  | "onChange"
  | "size"
  | "trailingIcon"
  | "type"
  | "value"
> & {
  /** Controlled search text. */
  value?: string;
  /** Initial search text for an uncontrolled input. */
  defaultValue?: string;
  /** Native input change handler. */
  onChange?: ChangeEventHandler<HTMLInputElement>;
  /** Called for native edits and when the clear action empties the input. */
  onValueChange?: (value: string) => void;
  size?: InputSize;
  /** Decorative canonical Suna search icon supplied by the consumer. */
  searchIcon: ReactElement;
  /** Localized accessible name; supplying it enables a clear action when populated. */
  clearLabel?: string;
  /** Called after the clear action requests an empty value. */
  onClear?: () => void;
  /** Optional independently named submit affordance, commonly a form submit button. */
  submitAction?: ReactElement;
};

export function SearchInput({
  clearLabel,
  defaultValue,
  disabled,
  dir,
  onChange,
  onClear,
  onValueChange,
  readOnly,
  searchIcon,
  size = "md",
  submitAction,
  value,
  ...inputProps
}: SearchInputProps): ReactElement {
  const [uncontrolledValue, setUncontrolledValue] = useState(defaultValue ?? "");
  const currentValue = value ?? uncontrolledValue;
  const canClear = Boolean(clearLabel && currentValue.length > 0 && !disabled && !readOnly);

  const handleChange: ChangeEventHandler<HTMLInputElement> = (event) => {
    const nextValue = event.currentTarget.value;
    if (value === undefined) setUncontrolledValue(nextValue);
    onChange?.(event);
    onValueChange?.(nextValue);
  };

  const handleClear = () => {
    if (value === undefined) setUncontrolledValue("");
    onValueChange?.("");
    onClear?.();
  };

  const actions =
    canClear || submitAction
      ? createElement(
          "span",
          { "data-slot": "actions" },
          canClear
            ? createElement(
                "button",
                {
                  type: "button",
                  "aria-label": clearLabel,
                  "data-slot": "clear",
                  onClick: handleClear,
                },
                createElement("span", { "aria-hidden": true }, "×"),
              )
            : null,
          submitAction,
        )
      : null;

  return createElement(
    "div",
    {
      "data-suna-component": "search-input",
      "data-custom-clear": clearLabel ? "" : undefined,
    },
    createElement(InputGroup, {
      dir,
      size,
      children: createElement(Input, {
        ...inputProps,
        dir,
        disabled,
        readOnly,
        type: "search",
        value: currentValue,
        onChange: handleChange,
      }),
      startAdornment: createElement("span", { "aria-hidden": true, inert: true }, searchIcon),
      endAdornment: actions,
    }),
  );
}
