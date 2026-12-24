"use client";

import { useLayoutEffect, useState } from "react";
import type { ChangeEventHandler, ReactElement } from "react";
import { InputGroup } from "./input-group.js";
import { Input } from "./input.js";
import type { InputProps, InputSize } from "./input.js";
import { useResettableInput } from "./internal/use-resettable-input.js";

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
  ref: forwardedRef,
  searchIcon,
  size = "md",
  submitAction,
  value,
  ...inputProps
}: SearchInputProps): ReactElement {
  const [uncontrolledValue, setUncontrolledValue] = useState(defaultValue ?? "");
  const inputRef = useResettableInput(forwardedRef, (input) => {
    if (value === undefined) setUncontrolledValue(input.value);
  });
  useLayoutEffect(() => {
    const input = inputRef.current;
    if (input && value === undefined) setUncontrolledValue(input.value);
  }, [defaultValue, inputRef, value]);
  const currentValue = value ?? uncontrolledValue;
  const canClear = Boolean(clearLabel && currentValue.length > 0 && !disabled && !readOnly);

  const handleChange: ChangeEventHandler<HTMLInputElement> = (event) => {
    const nextValue = event.currentTarget.value;
    if (value === undefined) setUncontrolledValue(nextValue);
    onChange?.(event);
    onValueChange?.(nextValue);
  };

  const handleClear = () => {
    const input = inputRef.current;
    input?.focus();
    if (value === undefined) {
      if (input) input.value = "";
      setUncontrolledValue("");
    }
    onValueChange?.("");
    onClear?.();
  };

  const actions =
    canClear || submitAction ? (
      <span data-slot="actions">
        {canClear && (
          <button type="button" aria-label={clearLabel} data-slot="clear" onClick={handleClear}>
            <span aria-hidden="true" data-slot="clear-icon">
              <svg
                focusable="false"
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              >
                <path d="m6 6 12 12M18 6 6 18" />
              </svg>
            </span>
          </button>
        )}
        {submitAction}
      </span>
    ) : null;

  return (
    <div data-suna-component="search-input" data-custom-clear={clearLabel ? "" : undefined}>
      <InputGroup
        dir={dir}
        size={size}
        startAdornment={
          <span aria-hidden="true" inert>
            {searchIcon}
          </span>
        }
        endAdornment={actions}
      >
        <Input
          {...inputProps}
          ref={inputRef}
          dir={dir}
          disabled={disabled}
          readOnly={readOnly}
          type="search"
          value={value}
          defaultValue={value === undefined ? defaultValue : undefined}
          onChange={handleChange}
        />
      </InputGroup>
    </div>
  );
}
