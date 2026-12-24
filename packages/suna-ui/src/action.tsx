"use client";

import type { ComponentPropsWithRef, MouseEventHandler } from "react";

export type ActionVariant = "primary" | "secondary" | "outline" | "ghost" | "destructive";
export type ActionSize = "sm" | "md" | "lg" | "xl";

export interface ActionProps extends ComponentPropsWithRef<"button"> {
  variant?: ActionVariant;
  size?: ActionSize;
  loading?: boolean;
}

const preventActivation: MouseEventHandler<HTMLButtonElement> = (event) => {
  event.preventDefault();
  event.stopPropagation();
};

export function Action({
  variant = "primary",
  size = "md",
  type = "button",
  loading = false,
  disabled,
  className,
  onClick,
  onClickCapture,
  onDoubleClick,
  onDoubleClickCapture,
  ...props
}: ActionProps) {
  const busy = loading && !disabled;
  return (
    <button
      {...props}
      className={className}
      type={type}
      disabled={disabled}
      aria-disabled={busy || props["aria-disabled"]}
      aria-busy={busy || props["aria-busy"]}
      data-loading={busy || undefined}
      data-variant={variant}
      data-size={size}
      onClick={busy ? preventActivation : onClick}
      onClickCapture={busy ? preventActivation : onClickCapture}
      onDoubleClick={busy ? preventActivation : onDoubleClick}
      onDoubleClickCapture={busy ? preventActivation : onDoubleClickCapture}
    />
  );
}

export function LoadingIndicator() {
  return (
    <svg aria-hidden="true" focusable="false" data-slot="spinner">
      <circle cx="50%" cy="50%" pathLength="4" strokeDasharray="3 1" />
    </svg>
  );
}
