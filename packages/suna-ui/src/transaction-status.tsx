"use client";
import { useFinancialText, type FinancialText } from "./locale.js";
import type { BadgeProps } from "./badge.js";
import { Badge } from "./badge.js";

const transactionStates: Readonly<
  Record<
    string,
    | {
        label: FinancialText;
        intent: NonNullable<BadgeProps["intent"]>;
      }
    | undefined
  >
> = {
  Pending: { label: "Pending", intent: "info" },
  Submitted: { label: "Submitted", intent: "info" },
  Unknown: { label: "Outcome unknown", intent: "warning" },
  Succeeded: { label: "Succeeded", intent: "success" },
  Failed: { label: "Failed", intent: "error" },
} as const;

function statusLabel(status: string): string {
  const label = status
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .replace(/[\s_-]+/g, " ")
    .trim();
  return label.replace(/[\u0000-\u001f\u007f]/g, " ").trim() || "";
}

export interface TransactionStatusProps extends Omit<BadgeProps, "children" | "intent"> {
  /** Transaction state supplied by the caller. Unrecognized states use neutral styling. */
  status: string;
  /** Optional application-localized visible label. */
  label?: string;
}

export function TransactionStatus({
  status,
  label,
  marker = "dot",
  ...badgeProps
}: TransactionStatusProps) {
  const entry = Object.hasOwn(transactionStates, status) ? transactionStates[status] : undefined;
  const known = entry !== undefined;

  const translate = useFinancialText();
  return (
    <span
      data-suna-component="transaction-status"
      data-status={known ? status.toLowerCase() : "unknown"}
    >
      <Badge {...badgeProps} intent={known ? entry.intent : "neutral"} marker={marker}>
        {label ??
          (known ? translate(entry.label) : statusLabel(status) || translate("Unknown status"))}
      </Badge>
    </span>
  );
}
