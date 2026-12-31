"use client";
import { useSunaMessages } from "./locale.js";
import type { ComponentPropsWithRef, ReactElement, ReactNode } from "react";
import { Code } from "./code.js";
import { CopyButton } from "./copy-button.js";

export interface TransactionIdProps extends Omit<ComponentPropsWithRef<"div">, "children"> {
  /** Exact opaque identifier supplied by the authorized consumer. */
  value: string;
  /** Optional adjacent context label. */
  label?: ReactNode;
  /** Adds an explicit copy action. Defaults to false. */
  copyable?: boolean;
  /** Accessible name for the optional copy action. */
  copyButtonLabel?: string;
  /** Live announcement after the clipboard accepts the value. */
  copiedMessage?: string;
  /** Safe live announcement when copying is unavailable or rejected. */
  copyFailureMessage?: string;
}

/** Displays an opaque transaction identifier without assigning it authority. */
export function TransactionId(props: TransactionIdProps): ReactElement {
  const { messages } = useSunaMessages();
  const {
    value,
    label,
    copyable = false,
    copyButtonLabel = messages.copyTransaction,
    copiedMessage = messages.copiedTransaction,
    copyFailureMessage = messages.failedTransaction,
    ...nativeProps
  } = props;
  return (
    <div {...nativeProps} data-suna-component="transaction-id">
      {label !== undefined && label !== null ? <span data-slot="label">{label}</span> : null}
      <span data-slot="value">
        <bdi>
          <Code>{value}</Code>
        </bdi>
      </span>
      {copyable ? (
        <CopyButton
          value={value}
          label={copyButtonLabel}
          copiedMessage={copiedMessage}
          failureMessage={copyFailureMessage}
        />
      ) : null}
    </div>
  );
}
