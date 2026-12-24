"use client";

import {
  useState,
  type ChangeEvent,
  type FocusEvent,
  type ReactElement,
  type SyntheticEvent,
} from "react";
import { Input, type InputProps } from "./input.js";
import { useResettableInput } from "./internal/use-resettable-input.js";

export type OTPInputSize = "sm" | "md" | "lg" | "xl";

export type OTPInputProps = Omit<
  InputProps,
  | "autoComplete"
  | "defaultValue"
  | "maxLength"
  | "onChange"
  | "onFocus"
  | "onSelect"
  | "size"
  | "type"
  | "value"
> & {
  length: number;
  size?: OTPInputSize;
  value?: string;
  defaultValue?: string;
  autoComplete?: InputProps["autoComplete"];
  onValueChange?: (value: string) => void;
  onChange?: InputProps["onChange"];
  onFocus?: InputProps["onFocus"];
  onSelect?: InputProps["onSelect"];
};

function getActiveIndex(input: HTMLInputElement, length: number): number {
  const position = input.selectionStart ?? input.value.length;
  return Math.max(0, Math.min(position, length - 1));
}

export function OTPInput({
  length,
  size = "md",
  fullWidth = false,
  value,
  defaultValue,
  autoComplete,
  inputMode,
  onValueChange,
  onChange,
  onFocus,
  onSelect,
  ref: forwardedRef,
  dir,
  ...nativeProps
}: OTPInputProps): ReactElement {
  if (!Number.isSafeInteger(length) || length < 1) {
    throw new RangeError("OTPInput length must be a positive safe integer.");
  }

  const initialValue = value ?? defaultValue ?? "";
  const [activeIndex, setActiveIndex] = useState(() =>
    Math.max(0, Math.min(initialValue.length, length - 1)),
  );
  const [uncontrolledValue, setUncontrolledValue] = useState(initialValue);
  const displayValue = value ?? uncontrolledValue;
  const inputRef = useResettableInput(forwardedRef, (input) => {
    if (value === undefined) setUncontrolledValue(input.value);
    setActiveIndex(getActiveIndex(input, length));
  });

  function handleChange(event: ChangeEvent<HTMLInputElement>): void {
    setActiveIndex(getActiveIndex(event.currentTarget, length));
    if (value === undefined) setUncontrolledValue(event.currentTarget.value);
    onChange?.(event);
    onValueChange?.(event.currentTarget.value);
  }

  function handleFocus(event: FocusEvent<HTMLInputElement>): void {
    setActiveIndex(getActiveIndex(event.currentTarget, length));
    onFocus?.(event);
  }

  function handleSelect(event: SyntheticEvent<HTMLInputElement>): void {
    setActiveIndex(getActiveIndex(event.currentTarget, length));
    onSelect?.(event);
  }

  return (
    <span
      dir={dir}
      data-suna-component="otp-input"
      data-size={size}
      data-full-width={fullWidth || undefined}
      data-length={length}
    >
      <span aria-hidden="true" inert data-suna-part="cells">
        {Array.from({ length }, (_, index) => {
          const character = displayValue[index] ?? "";
          return (
            <span
              key={index}
              data-suna-part="cell"
              data-filled={character ? "" : undefined}
              data-active={activeIndex === index ? "" : undefined}
            >
              {character}
            </span>
          );
        })}
      </span>
      <Input
        {...nativeProps}
        ref={inputRef}
        dir={dir}
        size={size}
        fullWidth={fullWidth}
        type="text"
        inputMode={inputMode ?? "numeric"}
        autoComplete={autoComplete ?? "one-time-code"}
        maxLength={length}
        value={value}
        defaultValue={value === undefined ? defaultValue : undefined}
        onChange={handleChange}
        onFocus={handleFocus}
        onSelect={handleSelect}
      />
    </span>
  );
}
