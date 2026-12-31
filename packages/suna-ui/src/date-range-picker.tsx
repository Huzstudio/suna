"use client";
import { useSunaMessages } from "./locale.js";
import { useRef, useState, useEffect } from "react";
import { Action } from "./action.js";
import {
  Calendar,
  addCalendarMonths,
  isCalendarDate,
  formatCalendarInput,
  type CalendarProps,
} from "./calendar.js";
import { Input } from "./input.js";
import { Popover } from "./popover.js";

export interface DateRange {
  start: string;
  end: string | null;
}
type Limits = Pick<CalendarProps, "minDate" | "maxDate" | "disabledDates" | "isDateDisabled">;
export interface DateRangePickerProps
  extends Limits, Pick<CalendarProps, "locale" | "previousMonthLabel" | "nextMonthLabel"> {
  startLabel?: string;
  endLabel?: string;
  openLabel?: string;
  incompleteLabel?: string;
  invalidLabel?: string;
  clearLabel?: string;
  disabled?: boolean;
  value?: DateRange | null;
  defaultValue?: DateRange | null;
  onValueChange?: (value: DateRange | null) => void;
}

export function isRangeAvailable({ start, end }: DateRange, limits: Limits): boolean {
  const last = end ?? start;
  if (!isCalendarDate(start) || !isCalendarDate(last) || last < start) return false;
  if ((limits.minDate && start < limits.minDate) || (limits.maxDate && last > limits.maxDate))
    return false;
  if (limits.disabledDates?.some((day) => day >= start && day <= last)) return false;
  if (!limits.isDateDisabled) return true;
  const cursor = new Date(start + "T00:00:00Z");
  for (;;) {
    const day = cursor.toISOString().slice(0, 10);
    if (limits.isDateDisabled(day)) return false;
    if (day === last) return true;
    cursor.setUTCDate(cursor.getUTCDate() + 1);
  }
}

function Months({
  selection,
  onSelect,
  calendar,
}: {
  selection: DateRange | null;
  onSelect: (day: string) => void;
  calendar: Pick<
    DateRangePickerProps,
    | "locale"
    | "previousMonthLabel"
    | "nextMonthLabel"
    | "minDate"
    | "maxDate"
    | "disabledDates"
    | "isDateDisabled"
  >;
}) {
  const surface = useRef<HTMLDivElement>(null);
  const [double, setDouble] = useState(false);
  const [month, setMonth] = useState(() =>
    (selection?.start ?? calendar.minDate ?? new Date().toISOString()).slice(0, 7),
  );
  const [preview, setPreview] = useState<string | null>(null);
  useEffect(() => {
    const target = surface.current;
    if (!target || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(([entry]) => {
      const width = parseFloat(
        getComputedStyle(target).getPropertyValue(
          "--suna-component-sizing-date-picker-width-value",
        ),
      );
      setDouble(entry.contentRect.width >= width * 2);
    });
    observer.observe(target);
    return () => observer.disconnect();
  }, []);
  const end = selection?.end ?? preview;
  const range =
    selection &&
    end &&
    end >= selection.start &&
    isRangeAvailable({ start: selection.start, end }, calendar)
      ? { start: selection.start, end, preview: !selection.end }
      : undefined;
  const props = {
    ...calendar,
    range,
    value: selection?.start ?? null,
    onDayPreview: setPreview,
    onValueChange: onSelect,
  };
  return (
    <div ref={surface} data-suna-range-months="" onPointerLeave={() => setPreview(null)}>
      <Calendar {...props} month={month} onMonthChange={setMonth} />
      {double && month !== "9999-12" && (
        <Calendar
          {...props}
          month={addCalendarMonths(month + "-01", 1).slice(0, 7)}
          onMonthChange={(next) =>
            setMonth(next === "0001-01" ? next : addCalendarMonths(next + "-01", -1).slice(0, 7))
          }
        />
      )}
    </div>
  );
}

export function DateRangePicker(props: DateRangePickerProps) {
  const { messages } = useSunaMessages();
  const {
    value,
    defaultValue = null,
    onValueChange,
    startLabel = messages.dateStart,
    endLabel = messages.dateEnd,
    openLabel = messages.openCalendar,
    incompleteLabel = messages.rangeIncomplete,
    invalidLabel = messages.rangeInvalid,
    clearLabel,
    disabled,
    ...calendar
  } = props;
  const [inner, setInner] = useState(defaultValue);
  const selection = value === undefined ? inner : value;
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const [error, setError] = useState(false);
  const invalid = error || !!(selection && !isRangeAvailable(selection, calendar));
  function commit(next: DateRange | null) {
    if (next && !isRangeAvailable(next, calendar)) {
      setError(true);
      return;
    }
    setError(false);
    if (value === undefined) setInner(next);
    onValueChange?.(next);
    if (next?.end) {
      setOpen(false);
      trigger.current?.focus();
    }
  }
  function select(day: string) {
    commit(
      !selection || selection.end || day < selection.start
        ? { start: day, end: null }
        : { ...selection, end: day },
    );
  }
  return (
    <div data-suna-component="date-range-picker">
      <Input
        readOnly
        disabled={disabled}
        aria-label={startLabel}
        aria-invalid={invalid || undefined}
        value={selection ? formatCalendarInput(selection.start, calendar.locale) : ""}
      />
      <Input
        readOnly
        disabled={disabled}
        aria-label={endLabel}
        aria-invalid={invalid || undefined}
        value={selection?.end ? formatCalendarInput(selection.end, calendar.locale) : ""}
      />
      <Popover
        size="xl"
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
        <Months selection={selection} onSelect={select} calendar={calendar} />
        {invalid && <span role="alert">{invalidLabel}</span>}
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
      <span role="status">
        {invalid ? invalidLabel : selection && !selection.end ? incompleteLabel : null}
      </span>
    </div>
  );
}
