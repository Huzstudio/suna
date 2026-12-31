"use client";
import { useSunaMessages } from "./locale.js";

import { useState, type ReactElement, type ReactNode } from "react";
import { IconButton } from "./icon-button.js";
import { Input, type InputProps } from "./input.js";

export type PasswordInputProps = Omit<InputProps, "trailingIcon" | "type"> & {
  showPasswordLabel?: string;
  hidePasswordLabel?: string;
};

function PasswordVisibilityIcon({ slashed = false }: { slashed?: boolean }): ReactNode {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      data-password-icon={slashed ? "slashed" : "eye"}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {!slashed ? (
        <>
          <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z" />
          <circle cx="12" cy="12" r="3" />
        </>
      ) : (
        <>
          <path d="m3 3 18 18" />
          <path d="M10.6 5.2A10.8 10.8 0 0 1 12 5c6.4 0 10 7 10 7a18 18 0 0 1-3.2 4.1" />
          <path d="M6.1 6.2C3.5 8.1 2 12 2 12s3.6 7 10 7a10.8 10.8 0 0 0 4.1-.8" />
          <path d="M9.9 9.9a3 3 0 0 0 4.2 4.2" />
        </>
      )}
    </svg>
  );
}

export function PasswordInput(props: PasswordInputProps): ReactElement {
  const { messages } = useSunaMessages();
  const {
    size = "md",
    fullWidth = false,
    showPasswordLabel = messages.showPasswordLabel,
    hidePasswordLabel = messages.hidePasswordLabel,
    dir,
    disabled,
    leadingIcon,
    ...nativeProps
  } = props;
  const [visible, setVisible] = useState(false);
  const label = visible ? hidePasswordLabel : showPasswordLabel;

  return (
    <span
      dir={dir}
      data-suna-component="password-input"
      data-size={size}
      data-full-width={fullWidth || undefined}
    >
      <Input
        {...nativeProps}
        dir={dir}
        size={size}
        fullWidth={fullWidth}
        leadingIcon={leadingIcon}
        trailingIcon={<span />}
        type={visible ? "text" : "password"}
        disabled={disabled}
      />
      <IconButton
        aria-label={label}
        aria-pressed={visible}
        title={label}
        variant="ghost"
        size={size}
        disabled={disabled}
        onClick={() => setVisible((current) => !current)}
        icon={
          <>
            <PasswordVisibilityIcon />
            <PasswordVisibilityIcon slashed />
          </>
        }
      />
    </span>
  );
}
