"use client";
import { useSunaMessages } from "./locale.js";
import { useRef, useState } from "react";
import { Action } from "./action.js";
import {
  Calendar,
  formatCalendarInput,
  parseCalendarInput,
  type CalendarProps,
} from "./calendar.js";
import { Input } from "./input.js";
import { Popover } from "./popover.js";

export interface DatePickerProps extends Pick<
  CalendarProps,
  | "locale"
  | "value"
  | "defaultValue"
  | "minDate"
  | "maxDate"
  | "disabledDates"
  | "isDateDisabled"
  | "previousMonthLabel"
  | "nextMonthLabel"
> {
  label?: string;
  openLabel?: string;
  clearLabel?: string;
  invalidLabel?: string;
  name?: string;
  disabled?: boolean;
  onValueChange?: (date: string | null) => void;
}

export function DatePicker(props: DatePickerProps) {
  const { messages } = useSunaMessages();
  const {
    label = messages.date,
    openLabel = messages.openCalendar,
    clearLabel,
    invalidLabel = messages.dateInvalid,
    name,
    disabled,
    value,
    defaultValue = null,
    onValueChange,
    ...calendar
  } = props;
  const [inner, setInner] = useState(defaultValue);
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<string | null>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const selected = value === undefined ? inner : value;
  const parsed = draft ? parseCalendarInput(draft, calendar.locale) : null;
  const invalid =
    !!draft &&
    (!parsed ||
      !!(calendar.minDate && parsed < calendar.minDate) ||
      !!(calendar.maxDate && parsed > calendar.maxDate) ||
      calendar.disabledDates?.includes(parsed) ||
      calendar.isDateDisabled?.(parsed));
  function commit(date: string | null) {
    if (value === undefined) setInner(date);
    if (selected !== date) onValueChange?.(date);
    setDraft(null);
  }
  return (
    <div data-suna-component="date-picker">
      <Input
        aria-label={label}
        disabled={disabled}
        aria-invalid={invalid || undefined}
        value={draft ?? (selected ? formatCalendarInput(selected, calendar.locale) : "")}
        onChange={(event) => setDraft(event.currentTarget.value)}
        onBlur={() => {
          if (draft !== null && !invalid) commit(parsed);
        }}
        onKeyDown={(event) => {
          if (event.key === "Escape") setDraft(null);
          if (event.key === "Enter" && draft !== null) {
            event.preventDefault();
            if (!invalid) commit(parsed);
          }
        }}
      />
      {name && (
        <input
          type="hidden"
          name={name}
          disabled={disabled || invalid}
          value={draft === null ? (selected ?? "") : (parsed ?? "")}
        />
      )}
      <Popover
        open={open && !disabled}
        onOpenChange={setOpen}
        aria-label={openLabel}
        trigger={
          <Action
            data-suna-component="button"
            ref={trigger}
            disabled={disabled}
            variant="secondary"
          >
            <span data-slot="label">{openLabel}</span>
          </Action>
        }
      >
        <Calendar
          {...calendar}
          data-suna-picker-calendar=""
          value={selected}
          onValueChange={(date) => {
            commit(date);
            setOpen(false);
            trigger.current?.focus();
          }}
        />
      </Popover>
      {clearLabel && (
        <Action
          data-suna-component="button"
          variant="ghost"
          disabled={disabled}
          onClick={() => commit(null)}
        >
          <span data-slot="label">{clearLabel}</span>
        </Action>
      )}
      {invalid && <span role="alert">{invalidLabel}</span>}
    </div>
  );
}
