"use client";

import type { ReactNode } from "react";
import {
  Action,
  LoadingIndicator,
  type ActionProps,
  type ActionSize,
  type ActionVariant,
} from "./action.js";

export type ButtonVariant = ActionVariant;
export type ButtonSize = ActionSize;

export interface ButtonProps extends ActionProps {
  leadingIcon?: ReactNode;
  trailingIcon?: ReactNode;
  fullWidth?: boolean;
}

export function Button({
  children,
  leadingIcon,
  trailingIcon,
  fullWidth = false,
  loading,
  disabled,
  className,
  ...props
}: ButtonProps) {
  const busy = loading && !disabled;
  return (
    <Action
      {...props}
      className={className}
      loading={loading}
      disabled={disabled}
      data-suna-component="button"
      data-full-width={fullWidth || undefined}
    >
      {leadingIcon != null && (
        <span aria-hidden="true" data-slot="leading-icon">
          {leadingIcon}
        </span>
      )}
      <span data-slot="label">{children}</span>
      {trailingIcon != null && (
        <span aria-hidden="true" data-slot="trailing-icon">
          {trailingIcon}
        </span>
      )}
      {busy && <LoadingIndicator />}
    </Action>
  );
}
