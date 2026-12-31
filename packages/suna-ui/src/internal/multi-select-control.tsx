"use client";

import { useImperativeHandle, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import type { MultiSelectProps } from "../select.js";

function readSelection(select: HTMLSelectElement) {
  return Array.from(select.selectedOptions, (option) => option.value);
}

// Keep the native select as the only accessible control and form field.
// WebKit paints multiple options itself, so show the same rows as the Select picker after hydration.
export function MultiSelectControl({
  options,
  size,
  visibleRows,
  value,
  defaultValue,
  invalid,
  onChange,
  ref,
  ...props
}: Omit<MultiSelectProps, "onValueChange">) {
  const native = useRef<HTMLSelectElement>(null);
  const list = useRef<HTMLSpanElement>(null);
  const [selection, setSelection] = useState<string[] | null>(null);
  useImperativeHandle(ref, () => native.current!, []);

  useLayoutEffect(() => {
    const select = native.current!;
    const root = select.getRootNode();
    const sync = () => setSelection(readSelection(select));
    sync();
    const reset = (event: Event) => {
      if (event.target === select.form)
        queueMicrotask(() => {
          if (native.current === select && !event.defaultPrevented) sync();
        });
    };
    root.addEventListener("reset", reset, true);
    return () => root.removeEventListener("reset", reset, true);
  }, [options, props.form, value]);

  function toggle(index: number) {
    const select = native.current!;
    const option = select.options[index]!;
    if (select.matches(":disabled") || option.disabled) return;
    select.focus({ preventScroll: true });
    option.selected = !option.selected;
    select.dispatchEvent(new Event("input", { bubbles: true }));
    select.dispatchEvent(new Event("change", { bubbles: true }));
  }

  const rows = Math.min(options.length || 1, Math.max(1, Math.floor(visibleRows || 4)));
  const selected = new Set(value ?? selection);
  return (
    <span
      data-suna-component="select"
      data-size={size}
      data-multiple=""
      dir={props.dir}
      style={{ "--_suna-rows": rows } as CSSProperties}
    >
      <select
        {...props}
        ref={native}
        multiple
        size={visibleRows}
        data-suna-component="select"
        data-size={size}
        aria-invalid={invalid || props["aria-invalid"]}
        value={value}
        defaultValue={value === undefined ? defaultValue : undefined}
        onChange={(event) => {
          const select = event.currentTarget;
          const next = readSelection(select);
          const index = options.findIndex(
            ({ value }) => next.includes(value) && !selected.has(value),
          );
          if (index >= 0) list.current?.children[index]?.scrollIntoView({ block: "nearest" });
          setSelection(next);
          onChange?.(event);
        }}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value} disabled={option.disabled}>
            {option.label}
          </option>
        ))}
      </select>
      {selection && (
        <span ref={list} aria-hidden="true" className="suna-select__rows">
          {options.map((option, index) => (
            <span
              key={option.value}
              className="suna-select__row"
              data-selected={selected.has(option.value) || undefined}
              data-disabled={option.disabled || undefined}
              onClick={(event) => {
                event.preventDefault();
                toggle(index);
              }}
            >
              {option.label}
            </span>
          ))}
        </span>
      )}
    </span>
  );
}
