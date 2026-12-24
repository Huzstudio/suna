"use client";

import { useLayoutEffect } from "react";
import type { ChangeEvent, ComponentPropsWithRef, CSSProperties, ReactElement } from "react";
import { useResettableInput } from "./internal/use-resettable-input.js";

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

function rangeProgress(value: number | undefined, min: string | number, max: string | number) {
  const lower = min === "" || !Number.isFinite(Number(min)) ? 0 : Number(min);
  const upper = max === "" || !Number.isFinite(Number(max)) ? 100 : Number(max);
  if (upper <= lower) return 0;
  if (value === undefined || !Number.isFinite(value)) return 0.5;
  return Math.min(1, Math.max(0, (value - lower) / (upper - lower)));
}

function syncProgress(input: HTMLInputElement) {
  input.style.setProperty(
    "--_suna-slider-progress",
    String(rangeProgress(input.valueAsNumber, input.min, input.max)),
  );
}

export function Slider({
  size = "md",
  invalid,
  onChange,
  onValueChange,
  ref,
  value,
  defaultValue,
  style,
  ...nativeProps
}: SliderProps): ReactElement {
  const inputRef = useResettableInput(ref, syncProgress);
  useLayoutEffect(() => {
    if (inputRef.current) syncProgress(inputRef.current);
  });

  const sliderStyle = {
    ...style,
    "--_suna-slider-progress": rangeProgress(
      value ?? defaultValue,
      nativeProps.min ?? 0,
      nativeProps.max ?? 100,
    ),
  } as CSSProperties;

  function handleChange(event: ChangeEvent<HTMLInputElement>): void {
    const input = event.currentTarget;
    const nextValue = input.valueAsNumber;
    if (value === undefined) syncProgress(input);
    onChange?.(event);
    onValueChange?.(nextValue);
  }
  return (
    <input
      {...nativeProps}
      data-suna-component="slider"
      data-size={size}
      aria-invalid={invalid || nativeProps["aria-invalid"]}
      type="range"
      ref={inputRef}
      value={value}
      defaultValue={defaultValue}
      style={sliderStyle}
      onChange={handleChange}
    />
  );
}
