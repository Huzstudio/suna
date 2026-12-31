"use client";
import { useSunaMessages } from "./locale.js";

import {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type ComponentPropsWithRef,
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactElement,
} from "react";
import { RovingFocusProvider, useRovingFocusItem } from "./primitives/roving-focus/index.js";

type DateParts = { year: number; month: number; day: number };
type NativeCalendarProps = Omit<
  ComponentPropsWithRef<"div">,
  "children" | "defaultValue" | "onChange" | "value"
>;

export interface CalendarProps extends NativeCalendarProps {
  /** Required BCP 47 locale used for all date labels and week ordering. */
  locale: string;
  /** Inclusive selection and preview for a composed range picker. */
  range?: { start: string; end: string; preview?: boolean };
  onDayPreview?: (date: string) => void;
  /** Selected date in YYYY-MM-DD form. Omit for uncontrolled mode. */
  value?: string | null;
  /** Initial selected date in YYYY-MM-DD form. */
  defaultValue?: string | null;
  onValueChange?: (value: string) => void;
  /** Visible month in YYYY-MM form. Omit for uncontrolled mode. */
  month?: string;
  /** Initial visible month in YYYY-MM form. */
  defaultMonth?: string;
  onMonthChange?: (month: string) => void;
  minDate?: string;
  maxDate?: string;
  disabledDates?: readonly string[];
  isDateDisabled?: (date: string) => boolean;
  previousMonthLabel?: string;
  nextMonthLabel?: string;
}

function createUtcDate({ year, month, day }: DateParts): Date {
  const date = new Date(0);
  date.setUTCHours(0, 0, 0, 0);
  date.setUTCFullYear(year, month - 1, day);
  return date;
}

function getDateParts(value: string): DateParts {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) throw new RangeError(`Invalid calendar date: ${value}`);
  const parts = { year: Number(match[1]), month: Number(match[2]), day: Number(match[3]) };
  if (parts.year < 1 || parts.month < 1 || parts.month > 12 || parts.day < 1) {
    throw new RangeError(`Invalid calendar date: ${value}`);
  }
  const date = createUtcDate(parts);
  if (
    date.getUTCFullYear() !== parts.year ||
    date.getUTCMonth() + 1 !== parts.month ||
    date.getUTCDate() !== parts.day
  ) {
    throw new RangeError(`Invalid calendar date: ${value}`);
  }
  return parts;
}

export function isCalendarDate(value: string): boolean {
  try {
    getDateParts(value);
    return true;
  } catch {
    return false;
  }
}

function formatDateParts({ year, month, day }: DateParts): string {
  return `${String(year).padStart(4, "0")}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

function dateFromUtc(date: Date): string {
  return formatDateParts({
    year: date.getUTCFullYear(),
    month: date.getUTCMonth() + 1,
    day: date.getUTCDate(),
  });
}

function addCalendarDays(value: string, amount: number): string {
  const date = createUtcDate(getDateParts(value));
  date.setUTCDate(date.getUTCDate() + amount);
  const result = dateFromUtc(date);
  getDateParts(result);
  return result;
}

function daysInMonth(year: number, month: number): number {
  const date = new Date(0);
  date.setUTCHours(0, 0, 0, 0);
  date.setUTCFullYear(year, month, 0);
  return date.getUTCDate();
}

function monthParts(value: string): Pick<DateParts, "year" | "month"> {
  const match = /^(\d{4})-(\d{2})$/.exec(value);
  if (!match) throw new RangeError(`Invalid calendar month: ${value}`);
  const year = Number(match[1]);
  const month = Number(match[2]);
  if (year < 1 || month < 1 || month > 12) throw new RangeError(`Invalid calendar month: ${value}`);
  return { year, month };
}

function firstDateOfMonth(monthValue: string): string {
  const { year, month } = monthParts(monthValue);
  return formatDateParts({ year, month, day: 1 });
}

function monthFromDate(value: string): string {
  getDateParts(value);
  return value.slice(0, 7);
}

export function addCalendarMonths(value: string, amount: number): string {
  const parts = getDateParts(value);
  const monthIndex = parts.year * 12 + parts.month - 1 + amount;
  const year = Math.floor(monthIndex / 12);
  if (year < 1 || year > 9999)
    throw new RangeError("Calendar month is outside the supported date range.");
  const month = (((monthIndex % 12) + 12) % 12) + 1;
  const day = Math.min(parts.day, daysInMonth(year, month));
  return formatDateParts({ year, month, day });
}

function localeWeekStart(locale: string): number {
  try {
    const localeValue = new Intl.Locale(locale) as Intl.Locale & {
      weekInfo?: { firstDay: number };
      getWeekInfo?: () => { firstDay: number };
    };
    const firstDay = localeValue.weekInfo?.firstDay ?? localeValue.getWeekInfo?.().firstDay;
    if (firstDay !== undefined) return firstDay % 7;
    const sundayRegions = new Set(["US", "CA", "JP", "KR", "TW", "PH", "BR", "MX"]);
    return localeValue.region && sundayRegions.has(localeValue.region) ? 0 : 1;
  } catch {
    return 1;
  }
}

export function getCalendarWeekStart(locale: string): number {
  return localeWeekStart(locale);
}

export function getCalendarMonthGrid(
  monthValue: string,
  locale: string,
): readonly (string | null)[] {
  const { year, month } = monthParts(monthValue);
  const firstDate = firstDateOfMonth(monthValue);
  const weekday = createUtcDate(getDateParts(firstDate)).getUTCDay();
  const offset = (weekday - localeWeekStart(locale) + 7) % 7;
  const cellCount = Math.max(35, Math.ceil((offset + daysInMonth(year, month)) / 7) * 7);
  return Array.from({ length: cellCount }, (_, index) => {
    try {
      return addCalendarDays(firstDate, index - offset);
    } catch {
      return null;
    }
  });
}

function formatMonthLabel(locale: string, monthValue: string): string {
  return new Intl.DateTimeFormat(locale, {
    calendar: "gregory",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(createUtcDate(getDateParts(firstDateOfMonth(monthValue))));
}

function formatDateLabel(locale: string, value: string, style: "full" | "long"): string {
  return new Intl.DateTimeFormat(locale, {
    calendar: "gregory",
    dateStyle: style,
    timeZone: "UTC",
  }).format(createUtcDate(getDateParts(value)));
}

function formatWeekday(locale: string, weekday: number, style: "long" | "narrow"): string {
  const date = createUtcDate({ year: 2023, month: 1, day: 1 + weekday });
  return new Intl.DateTimeFormat(locale, {
    calendar: "gregory",
    weekday: style,
    timeZone: "UTC",
  }).format(date);
}

function sameMonth(value: string, monthValue: string): boolean {
  return value.slice(0, 7) === monthValue;
}

function dateDisabled(
  value: string,
  disabledDates: ReadonlySet<string>,
  minDate: string | undefined,
  maxDate: string | undefined,
  isDateDisabled: ((date: string) => boolean) | undefined,
): boolean {
  return (
    disabledDates.has(value) ||
    (minDate !== undefined && value < minDate) ||
    (maxDate !== undefined && value > maxDate) ||
    (isDateDisabled?.(value) ?? false)
  );
}

function findEnabledDateInMonth(
  monthValue: string,
  preferredDay: number,
  disabledDates: ReadonlySet<string>,
  minDate: string | undefined,
  maxDate: string | undefined,
  isDateDisabled: ((date: string) => boolean) | undefined,
): string | null {
  const { year, month } = monthParts(monthValue);
  const finalDay = daysInMonth(year, month);
  const startDay = Math.min(Math.max(preferredDay, 1), finalDay);
  const candidates = [
    ...Array.from({ length: finalDay - startDay + 1 }, (_, index) => startDay + index),
    ...Array.from({ length: startDay - 1 }, (_, index) => startDay - index - 1),
  ];
  const day = candidates.find((candidateDay) => {
    const candidate = formatDateParts({ year, month, day: candidateDay });
    return !dateDisabled(candidate, disabledDates, minDate, maxDate, isDateDisabled);
  });
  return day === undefined ? null : formatDateParts({ year, month, day });
}

interface CalendarDayProps {
  calendarId: string;
  value: string;
  order: number;
  selected: boolean;
  range?: CalendarProps["range"];
  onDayPreview?: CalendarProps["onDayPreview"];
  today: boolean;
  outsideMonth: boolean;
  disabled: boolean;
  locale: string;
  onSelect(value: string): void;
  onKeyDown(
    value: string,
    event: ReactKeyboardEvent<HTMLButtonElement>,
    rovingKeyDown: (event: ReactKeyboardEvent<HTMLElement>) => void,
  ): void;
}

function CalendarDay({
  calendarId,
  value,
  order,
  selected,
  range,
  onDayPreview,
  today,
  outsideMonth,
  disabled,
  locale,
  onSelect,
  onKeyDown,
}: CalendarDayProps): ReactElement {
  const id = `${calendarId}-day-${value}`;
  const {
    ref,
    tabIndex,
    onFocus,
    onKeyDown: move,
  } = useRovingFocusItem<HTMLButtonElement>({ id, order, disabled });
  return (
    <button
      ref={ref}
      id={id}
      type="button"
      role="gridcell"
      data-suna-part="day"
      data-range={
        range && value >= range.start && value <= range.end
          ? value === range.start
            ? "start"
            : range.preview
              ? "preview"
              : value === range.end
                ? "end"
                : "inside"
          : undefined
      }
      onPointerEnter={() => {
        if (!disabled) onDayPreview?.(value);
      }}
      data-outside-month={outsideMonth ? "" : undefined}
      aria-label={formatDateLabel(locale, value, "full")}
      aria-selected={selected}
      aria-current={today ? "date" : undefined}
      disabled={disabled}
      tabIndex={tabIndex}
      onFocus={() => {
        onFocus();
        onDayPreview?.(value);
      }}
      onKeyDown={(event) => onKeyDown(value, event, move)}
      onClick={() => onSelect(value)}
    >
      <span data-suna-part="day-value">{getDateParts(value).day}</span>
    </button>
  );
}

export function Calendar(props: CalendarProps): ReactElement {
  const {
    locale,
    range,
    onDayPreview,
    value,
    defaultValue = null,
    onValueChange,
    month,
    defaultMonth,
    onMonthChange,
    minDate,
    maxDate,
    disabledDates,
    isDateDisabled: isDateDisabledProp,
    previousMonthLabel,
    nextMonthLabel,
    id,
    className,
    dir,
    "aria-label": ariaLabel,
    "aria-labelledby": ariaLabelledBy,
    ref,
    ...rootProps
  } = props;
  if (!locale) throw new TypeError("Calendar requires an explicit locale.");
  if (value != null) getDateParts(value);
  if (defaultValue != null) getDateParts(defaultValue);
  if (month !== undefined) monthParts(month);
  if (defaultMonth !== undefined) monthParts(defaultMonth);
  if (minDate !== undefined) getDateParts(minDate);
  if (maxDate !== undefined) getDateParts(maxDate);
  if (minDate !== undefined && maxDate !== undefined && minDate > maxDate) {
    throw new RangeError("Calendar minDate must be on or before maxDate.");
  }

  const { messages } = useSunaMessages();
  const calendarId = useId();
  const today = useState(() => new Date().toISOString().slice(0, 10))[0];
  const initialSelection = value === undefined ? defaultValue : value;
  const initialMonth =
    month ??
    defaultMonth ??
    (initialSelection ? monthFromDate(initialSelection) : today.slice(0, 7));
  const [internalMonth, setInternalMonth] = useState(initialMonth);
  const visibleMonth = month ?? internalMonth;
  const [internalValue, setInternalValue] = useState<string | null>(defaultValue);
  const selectedValue = value === undefined ? internalValue : value;
  const disabledDateSet = useMemo(() => new Set(disabledDates ?? []), [disabledDates]);
  const [activeDate, setActiveDate] = useState(() => {
    const preferred =
      initialSelection && sameMonth(initialSelection, initialMonth)
        ? getDateParts(initialSelection).day
        : 1;
    return (
      findEnabledDateInMonth(
        initialMonth,
        preferred,
        disabledDateSet,
        minDate,
        maxDate,
        isDateDisabledProp,
      ) ?? firstDateOfMonth(initialMonth)
    );
  });
  const [announcement, setAnnouncement] = useState("");
  const [focusVersion, setFocusVersion] = useState(0);
  const pendingFocusId = useRef<string | null>(null);
  const resolvedDirection = dir === "rtl" ? "rtl" : "ltr";
  const dates = useMemo(() => getCalendarMonthGrid(visibleMonth, locale), [locale, visibleMonth]);
  const weeks = useMemo(
    () =>
      Array.from({ length: dates.length / 7 }, (_, index) => dates.slice(index * 7, index * 7 + 7)),
    [dates],
  );
  const weekStart = useMemo(() => localeWeekStart(locale), [locale]);
  const monthLabel = formatMonthLabel(locale, visibleMonth);
  const weekdayLabels = useMemo(
    () =>
      Array.from({ length: 7 }, (_, index) => {
        const weekday = (weekStart + index) % 7;
        return {
          short: formatWeekday(locale, weekday, "narrow"),
          full: formatWeekday(locale, weekday, "long"),
        };
      }),
    [locale, weekStart],
  );

  const setVisibleMonth = useCallback(
    (nextMonth: string) => {
      if (month === undefined) setInternalMonth(nextMonth);
      onMonthChange?.(nextMonth);
      setAnnouncement(formatMonthLabel(locale, nextMonth));
    },
    [locale, month, onMonthChange],
  );

  const requestFocusDate = useCallback(
    (nextDate: string) => {
      const nextMonth = monthFromDate(nextDate);
      if (nextMonth !== visibleMonth) setVisibleMonth(nextMonth);
      pendingFocusId.current = `${calendarId}-day-${nextDate}`;
      setFocusVersion((version) => version + 1);
      setActiveDate(nextDate);
    },
    [calendarId, setVisibleMonth, visibleMonth],
  );

  const visibleActive = sameMonth(activeDate, visibleMonth)
    ? activeDate
    : (findEnabledDateInMonth(
        visibleMonth,
        1,
        disabledDateSet,
        minDate,
        maxDate,
        isDateDisabledProp,
      ) ?? firstDateOfMonth(visibleMonth));

  useEffect(() => {
    const targetId = pendingFocusId.current;
    if (!targetId || typeof document === "undefined") return;
    document.getElementById(targetId)?.focus();
    pendingFocusId.current = null;
  }, [activeDate, focusVersion, visibleMonth]);

  const setActiveId = useCallback(
    (itemId: string) => {
      const prefix = `${calendarId}-day-`;
      if (itemId.startsWith(prefix)) setActiveDate(itemId.slice(prefix.length));
    },
    [calendarId],
  );

  const handleSelect = useCallback(
    (nextValue: string) => {
      if (dateDisabled(nextValue, disabledDateSet, minDate, maxDate, isDateDisabledProp)) return;
      if (value === undefined) setInternalValue(nextValue);
      onValueChange?.(nextValue);
      setActiveDate(nextValue);
      if (!sameMonth(nextValue, visibleMonth)) setVisibleMonth(monthFromDate(nextValue));
      setAnnouncement(formatDateLabel(locale, nextValue, "full"));
    },
    [
      disabledDateSet,
      isDateDisabledProp,
      locale,
      maxDate,
      minDate,
      onValueChange,
      setVisibleMonth,
      value,
      visibleMonth,
    ],
  );

  const findEnabledDate = useCallback(
    (startDate: string, delta: number, limit: number, firstStep = 0): string | null => {
      for (let step = firstStep; step < limit + firstStep; step += 1) {
        try {
          const candidate = addCalendarDays(startDate, delta * step);
          if (
            (delta > 0 && maxDate && candidate > maxDate) ||
            (delta < 0 && minDate && candidate < minDate)
          )
            return null;
          if (!dateDisabled(candidate, disabledDateSet, minDate, maxDate, isDateDisabledProp)) {
            return candidate;
          }
        } catch {
          return null;
        }
      }
      return null;
    },
    [disabledDateSet, isDateDisabledProp, maxDate, minDate],
  );

  const handleDayKeyDown = useCallback(
    (
      currentDate: string,
      event: ReactKeyboardEvent<HTMLButtonElement>,
      rovingKeyDown: (event: ReactKeyboardEvent<HTMLElement>) => void,
    ) => {
      let target: string | null = null;
      if (event.key === "ArrowLeft") {
        target = findEnabledDate(currentDate, resolvedDirection === "rtl" ? 1 : -1, 3660, 1);
      } else if (event.key === "ArrowRight") {
        target = findEnabledDate(currentDate, resolvedDirection === "rtl" ? -1 : 1, 3660, 1);
      } else if (event.key === "ArrowUp") {
        try {
          target = findEnabledDate(addCalendarDays(currentDate, -7), -1, 3660);
        } catch {
          target = null;
        }
      } else if (event.key === "ArrowDown") {
        try {
          target = findEnabledDate(addCalendarDays(currentDate, 7), 1, 3660);
        } catch {
          target = null;
        }
      } else if (event.key === "Home" || event.key === "End") {
        const weekday = createUtcDate(getDateParts(currentDate)).getUTCDay();
        const offset = (weekday - weekStart + 7) % 7;
        try {
          const weekFirst = addCalendarDays(currentDate, -offset);
          const candidates = Array.from({ length: 7 }, (_, index) =>
            addCalendarDays(weekFirst, index),
          );
          const ordered = event.key === "Home" ? candidates : [...candidates].reverse();
          target =
            ordered.find(
              (candidate) =>
                !dateDisabled(candidate, disabledDateSet, minDate, maxDate, isDateDisabledProp),
            ) ?? null;
        } catch {
          target = null;
        }
      } else if (event.key === "PageUp" || event.key === "PageDown") {
        try {
          const direction = event.key === "PageUp" ? -1 : 1;
          const shiftedDate = addCalendarMonths(currentDate, direction);
          target = findEnabledDateInMonth(
            monthFromDate(shiftedDate),
            getDateParts(shiftedDate).day,
            disabledDateSet,
            minDate,
            maxDate,
            isDateDisabledProp,
          );
        } catch {
          target = null;
        }
      }

      if (target === null) {
        rovingKeyDown(event);
        return;
      }
      event.preventDefault();
      requestFocusDate(target);
    },
    [
      disabledDateSet,
      findEnabledDate,
      isDateDisabledProp,
      maxDate,
      minDate,
      requestFocusDate,
      resolvedDirection,
      weekStart,
    ],
  );

  const navigateMonth = useCallback(
    (amount: number) => {
      try {
        const nextMonth = monthFromDate(addCalendarMonths(`${visibleMonth}-01`, amount));
        setVisibleMonth(nextMonth);
        const nextDate = findEnabledDateInMonth(
          nextMonth,
          1,
          disabledDateSet,
          minDate,
          maxDate,
          isDateDisabledProp,
        );
        if (nextDate) setActiveDate(nextDate);
      } catch {
        // Keep the current month at the supported date boundaries.
      }
    },
    [disabledDateSet, isDateDisabledProp, maxDate, minDate, setVisibleMonth, visibleMonth],
  );

  return (
    <div
      {...rootProps}
      ref={ref}
      id={id}
      className={className}
      dir={dir}
      data-suna-component="calendar"
    >
      <header data-suna-part="header">
        <button
          type="button"
          data-suna-part="month-previous"
          aria-label={previousMonthLabel ?? messages.previousMonthLabel}
          onClick={() => navigateMonth(-1)}
        >
          <span aria-hidden="true">‹</span>
        </button>
        <div data-suna-part="month-label">{monthLabel}</div>
        <button
          type="button"
          data-suna-part="month-next"
          aria-label={nextMonthLabel ?? messages.nextMonthLabel}
          onClick={() => navigateMonth(1)}
        >
          <span aria-hidden="true">›</span>
        </button>
      </header>

      <RovingFocusProvider
        activeId={`${calendarId}-day-${visibleActive}`}
        onActiveIdChange={setActiveId}
        orientation="both"
        direction={resolvedDirection}
        loop={false}
        homeEnd={false}
      >
        <div
          role="grid"
          aria-multiselectable={range ? true : undefined}
          aria-label={ariaLabel ?? monthLabel}
          aria-labelledby={ariaLabelledBy}
          data-suna-part="grid"
        >
          <div role="row" data-suna-part="weekdays">
            {weekdayLabels.map((weekday, index) => (
              <span
                key={`${weekStart}-${index}`}
                role="columnheader"
                aria-label={weekday.full}
                data-suna-part="weekday"
              >
                {weekday.short}
              </span>
            ))}
          </div>
          <div role="rowgroup" data-suna-part="weeks">
            {weeks.map((week, weekIndex) => (
              <div role="row" key={week[0]} data-suna-part="week">
                {week.map((date, dayIndex) =>
                  date === null ? (
                    <span
                      key={`empty-${weekIndex}-${dayIndex}`}
                      role="gridcell"
                      aria-hidden="true"
                      data-suna-part="empty-day"
                    />
                  ) : (
                    <CalendarDay
                      key={date}
                      calendarId={calendarId}
                      value={date}
                      order={weekIndex * 7 + dayIndex}
                      selected={
                        range && !range.preview
                          ? date >= range.start && date <= range.end
                          : selectedValue === date
                      }
                      range={range}
                      onDayPreview={onDayPreview}
                      today={today === date}
                      outsideMonth={!sameMonth(date, visibleMonth)}
                      disabled={dateDisabled(
                        date,
                        disabledDateSet,
                        minDate,
                        maxDate,
                        isDateDisabledProp,
                      )}
                      locale={locale}
                      onSelect={handleSelect}
                      onKeyDown={handleDayKeyDown}
                    />
                  ),
                )}
              </div>
            ))}
          </div>
        </div>
      </RovingFocusProvider>

      <div role="status" aria-live="polite" aria-atomic="true" data-suna-part="announcement">
        {announcement}
      </div>
    </div>
  );
}

/** Numeric Gregorian dates, in the locale's own field order and numeral system. */
function numericDateFormat(locale: string) {
  if (!locale) throw new TypeError("An explicit calendar locale is required");
  return new Intl.DateTimeFormat(locale, {
    calendar: "gregory",
    timeZone: "UTC",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });
}
export function formatCalendarInput(value: string, locale: string) {
  return numericDateFormat(locale).format(createUtcDate(getDateParts(value)));
}
export function parseCalendarInput(text: string, locale: string): string | null {
  const formatter = numericDateFormat(locale);
  const digits = new Intl.NumberFormat(locale, {
    useGrouping: false,
    numberingSystem: formatter.resolvedOptions().numberingSystem,
  });
  const normalize = (value: string) => value.replace(/[\u200e\u200f\u061c]/gu, "").trim();
  let input = normalize(text);
  for (let n = 0; n < 10; n++) input = input.replaceAll(digits.format(n), String(n));
  const fields: Record<string, string> = {};
  for (const { type, value } of formatter.formatToParts(
    createUtcDate({ year: 2006, month: 11, day: 24 }),
  )) {
    if (type === "literal") {
      const separator = normalize(value);
      if (!input.startsWith(separator)) return null;
      input = input.slice(separator.length);
    } else {
      const field = /^[0-9]+/u.exec(input)?.[0];
      if (!field || field.length > (type === "year" ? 4 : 2)) return null;
      fields[type] = field.padStart(type === "year" ? 4 : 2, "0");
      input = input.slice(field.length);
    }
  }
  const result = [fields.year, fields.month, fields.day].join("-");
  return !input && isCalendarDate(result) ? result : null;
}
