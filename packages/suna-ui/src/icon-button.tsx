"use client";

import type { ReactNode } from "react";
import { Action, LoadingIndicator, type ActionProps } from "./action.js";

type AccessibleName =
  | { "aria-label": string; "aria-labelledby"?: string }
  | { "aria-label"?: string; "aria-labelledby": string };

export type IconButtonProps = Omit<ActionProps, "children"> &
  AccessibleName & {
    icon: ReactNode;
  };

export function IconButton({ icon, loading, disabled, ...props }: IconButtonProps) {
  const busy = loading && !disabled;
  return (
    <Action {...props} loading={loading} disabled={disabled} data-suna-component="icon-button">
      <span aria-hidden="true" data-slot="icon">
        {icon}
      </span>
      {busy && <LoadingIndicator />}
    </Action>
  );
}
