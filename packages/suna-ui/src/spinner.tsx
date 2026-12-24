import type { ComponentPropsWithRef } from "react";

export type SpinnerSize = "2xs" | "xs" | "sm" | "md" | "lg" | "xl";

type SpinnerPresentation =
  | { label: string; decorative?: false }
  | { label?: never; decorative: true };

export type SpinnerProps = Pick<ComponentPropsWithRef<"span">, "className" | "id" | "ref"> &
  SpinnerPresentation & {
    size?: SpinnerSize;
  };

export function Spinner({ label, decorative = false, size = "sm", ...props }: SpinnerProps) {
  if (!decorative && !label?.trim()) {
    throw new TypeError("Spinner requires a non-empty label when it conveys status");
  }

  return (
    <span
      {...props}
      data-suna-component="spinner"
      data-size={size}
      role={decorative ? undefined : "status"}
      aria-hidden={decorative || undefined}
    >
      <svg data-slot="indicator" aria-hidden="true" focusable="false">
        <circle cx="50%" cy="50%" pathLength="4" strokeDasharray="3 1" />
      </svg>
      {!decorative && <span data-slot="label">{label}</span>}
    </span>
  );
}
