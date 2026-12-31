"use client";
import { useSunaMessages } from "./locale.js";

import { useState, type ReactNode } from "react";
import { Button, type ButtonProps } from "./button.js";

type CopyState = "idle" | "copying" | "copied" | "failed";
type ClipboardWriter = Pick<Clipboard, "writeText">;
type CopyStateSnapshot = { value: string; status: CopyState };

/** Attempts a user-requested clipboard write without exposing error details. */
export async function copyTextToClipboard(
  text: string,
  clipboard: ClipboardWriter | undefined,
): Promise<boolean> {
  try {
    if (clipboard === undefined || typeof clipboard.writeText !== "function") return false;
    await clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}

export interface CopyButtonProps extends Omit<
  ButtonProps,
  "children" | "onClick" | "leadingIcon" | "trailingIcon" | "loading" | "type"
> {
  /** Exact text copied after a user activates the button. */
  value: string;
  /** Accessible name; the visible label follows SunaLocaleProvider. */
  label?: string;
  /** Announcement after the clipboard accepts the write. */
  copiedMessage?: string;
  /** Safe announcement when the Clipboard API is unavailable or rejects the write. */
  failureMessage?: string;
  /** Show the live message adjacent to the button as visible text. */
  showStatus?: boolean;
  copyIcon?: ReactNode;
  copiedIcon?: ReactNode;
  failedIcon?: ReactNode;
}

function CopyGlyph() {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
    >
      <rect x="5" y="5" width="8" height="9" rx="1" />
      <path d="M10.5 3H4a1 1 0 0 0-1 1v8" />
    </svg>
  );
}

function CheckGlyph() {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="m3 8.25 3.1 3.1L13 4.5" />
    </svg>
  );
}

function FailureGlyph() {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
    >
      <circle cx="8" cy="8" r="6" />
      <path d="M8 4.5v4M8 11.25v.25" />
    </svg>
  );
}

/** Copies the exact supplied string and announces only the resulting state. */
export function CopyButton(props: CopyButtonProps) {
  const { messages } = useSunaMessages();
  const {
    value,
    label = messages.label,
    copiedMessage = messages.copiedMessage,
    failureMessage = messages.failureMessage,
    showStatus = false,
    copyIcon,
    copiedIcon,
    failedIcon,
    disabled,
    variant = "secondary",
    size = "sm",
    ...buttonProps
  } = props;
  const [snapshot, setSnapshot] = useState<CopyStateSnapshot>(() => ({ value, status: "idle" }));
  const state = snapshot.value === value ? snapshot.status : "idle";
  if (snapshot.value !== value) setSnapshot({ value, status: "idle" });

  async function handleCopy(): Promise<void> {
    if (state === "copying" || disabled) return;
    const pending: CopyStateSnapshot = { value, status: "copying" };
    setSnapshot(pending);

    let clipboard: ClipboardWriter | undefined;
    try {
      clipboard = typeof navigator === "undefined" ? undefined : navigator.clipboard;
    } catch {
      clipboard = undefined;
    }

    const success = await copyTextToClipboard(value, clipboard);
    setSnapshot((current) =>
      current === pending ? { value, status: success ? "copied" : "failed" } : current,
    );
  }

  const announcement =
    state === "copied"
      ? copiedMessage
      : state === "failed"
        ? failureMessage
        : state === "copying"
          ? messages.copying
          : "";
  const icon =
    state === "copied"
      ? (copiedIcon ?? <CheckGlyph />)
      : state === "failed"
        ? (failedIcon ?? <FailureGlyph />)
        : (copyIcon ?? <CopyGlyph />);

  return (
    <span data-suna-component="copy-button" data-copy-state={state}>
      <Button
        {...buttonProps}
        type="button"
        variant={variant}
        size={size}
        disabled={disabled}
        aria-label={label}
        aria-busy={state === "copying" || undefined}
        data-copy-state={state}
        leadingIcon={icon}
        onClick={() => void handleCopy()}
      >
        {messages.copy}
      </Button>
      <span
        data-slot="status"
        data-visible={showStatus || undefined}
        role="status"
        aria-live="polite"
        aria-atomic="true"
      >
        {announcement}
      </span>
    </span>
  );
}
