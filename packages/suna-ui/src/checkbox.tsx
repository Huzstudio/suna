"use client";

import { useCallback, useLayoutEffect, useRef } from "react";
import type { ComponentPropsWithRef, ReactElement } from "react";
import {
  attachCheckboxInput,
  dispatchCheckboxChange,
  syncCheckboxIndeterminate,
} from "./internal/interaction.js";

export type CheckboxSize = "sm" | "md" | "lg";

export type CheckboxProps = Omit<
  ComponentPropsWithRef<"input">,
  "aria-checked" | "children" | "dangerouslySetInnerHTML" | "readOnly" | "role" | "size" | "type"
> & {
  size?: CheckboxSize;
  label?: string;
  invalid?: boolean;
  /** Uses the brand accent for the checkbox border and selected state. */
  emphasized?: boolean;
  /** Controls the mixed indicator independently of checked, which determines form submission. */
  indeterminate?: boolean;
  onCheckedChange?: (checked: boolean) => void;
};

export function Checkbox({
  size = "md",
  label,
  invalid,
  emphasized = false,
  indeterminate = false,
  ref,
  onChange,
  onCheckedChange,
  ...nativeProps
}: CheckboxProps): ReactElement {
  const Root = label === undefined ? "span" : "label";
  const inputRef = useRef<HTMLInputElement | null>(null);
  const setInputRef = useCallback(
    (input: HTMLInputElement | null) => attachCheckboxInput(input, ref, inputRef),
    [ref],
  );

  useLayoutEffect(() => {
    syncCheckboxIndeterminate(inputRef.current, indeterminate);
  }, [indeterminate]);

  return (
    <Root data-suna-component="checkbox" data-size={size} data-emphasized={emphasized || undefined}>
      <input
        {...nativeProps}
        aria-invalid={invalid || nativeProps["aria-invalid"]}
        data-indeterminate={indeterminate ? "" : undefined}
        type="checkbox"
        onChange={(event) => dispatchCheckboxChange(event, onChange, onCheckedChange)}
        ref={setInputRef}
      />
      <span aria-hidden="true" data-suna-part="indicator" />
      {label}
    </Root>
  );
}
