import { useId } from "react";
import type { ComponentPropsWithRef } from "react";

export type ProgressSize = "2xs" | "xs" | "sm" | "md" | "lg" | "xl";

type ProgressName =
  | { label: string; "aria-label"?: never }
  | { label?: never; "aria-label": string };

export type ProgressProps = Pick<
  ComponentPropsWithRef<"progress">,
  "id" | "ref" | "aria-describedby"
> &
  ProgressName & {
    className?: string;
    size?: ProgressSize;
    value?: number;
    max?: number;
    /** Localized value text, including an optional description of indeterminate work. */
    valueText?: string;
  };

export function Progress({
  id,
  ref,
  "aria-describedby": describedBy,
  "aria-label": ariaLabel,
  label,
  className,
  size = "md",
  value,
  max = 100,
  valueText,
}: ProgressProps) {
  const generatedId = useId();
  const progressId = id ?? generatedId;

  if (!(label ?? ariaLabel)?.trim()) {
    throw new TypeError("Progress requires a non-empty label");
  }
  if (!Number.isFinite(max) || max <= 0) {
    throw new RangeError("Progress max must be positive and finite");
  }
  if (value !== undefined && !Number.isFinite(value)) {
    throw new RangeError("Progress value must be finite");
  }

  const current = value === undefined ? undefined : Math.min(Math.max(value, 0), max);
  const percentage = current === undefined ? undefined : (current / max) * 100;
  const displayValue =
    valueText ?? (percentage === undefined ? undefined : `${Math.round(percentage)}%`);
  const statusId = current === undefined && valueText ? `${progressId}-status` : undefined;
  const description = [describedBy, statusId].filter(Boolean).join(" ") || undefined;

  return (
    <div className={className} data-suna-component="progress" data-size={size}>
      {(label !== undefined || displayValue !== undefined) && (
        <div data-slot="labels">
          {label !== undefined && <label htmlFor={progressId}>{label}</label>}
          {displayValue !== undefined && (
            <span id={statusId} aria-hidden={statusId ? undefined : true} data-slot="value">
              {displayValue}
            </span>
          )}
        </div>
      )}
      <progress
        id={progressId}
        ref={ref}
        data-slot="native"
        aria-label={ariaLabel}
        aria-describedby={description}
        aria-valuetext={current === undefined ? undefined : valueText}
        max={max}
        value={current}
      />
      <span
        data-slot="track"
        aria-hidden="true"
        data-indeterminate={current === undefined || undefined}
      >
        <span
          data-slot="fill"
          style={percentage === undefined ? undefined : { inlineSize: `${percentage}%` }}
        />
      </span>
    </div>
  );
}
