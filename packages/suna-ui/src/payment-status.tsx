"use client";
import { useFinancialText, type FinancialText } from "./locale.js";
import type { BadgeProps } from "./badge.js";
import { Badge } from "./badge.js";

type PaymentState =
  | "Created"
  | "AuthorizationPending"
  | "Authorized"
  | "CapturePending"
  | "Captured"
  | "PartiallyRefunded"
  | "Refunded"
  | "CancelPending"
  | "Cancelled"
  | "Failed";

type PaymentPresentation = {
  label: FinancialText;
  intent: NonNullable<BadgeProps["intent"]>;
  tokenState: string;
};

const paymentStates: Readonly<Record<PaymentState, PaymentPresentation>> = {
  Created: { label: "Created", intent: "neutral", tokenState: "created" },
  AuthorizationPending: {
    label: "Authorization pending",
    intent: "info",
    tokenState: "authorization-pending",
  },
  Authorized: { label: "Authorized", intent: "info", tokenState: "authorized" },
  CapturePending: { label: "Capture pending", intent: "info", tokenState: "capture-pending" },
  Captured: { label: "Captured", intent: "success", tokenState: "captured" },
  PartiallyRefunded: {
    label: "Partially refunded",
    intent: "info",
    tokenState: "partially-refunded",
  },
  Refunded: { label: "Refunded", intent: "info", tokenState: "refunded" },
  CancelPending: { label: "Cancellation pending", intent: "info", tokenState: "cancel-pending" },
  Cancelled: { label: "Cancelled", intent: "neutral", tokenState: "cancelled" },
  Failed: { label: "Failed", intent: "error", tokenState: "failed" },
};

function statusKey(status: string): string {
  return status.replace(/[\s_-]/g, "").toLowerCase();
}

const paymentStatesByKey: Readonly<Record<string, PaymentPresentation | undefined>> =
  Object.fromEntries(
    Object.entries(paymentStates).map(([key, value]) => [statusKey(key), value]),
  ) as Readonly<Record<string, PaymentPresentation | undefined>>;

function safeStatusLabel(status: string): string {
  const label = status
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .replace(/[\s_-]+/g, " ")
    .trim();
  return label.replace(/[\u0000-\u001f\u007f]/g, " ").trim() || "";
}

export interface PaymentStatusProps extends Omit<BadgeProps, "children" | "intent"> {
  /** Payment state supplied by the caller. Unrecognized states use neutral styling. */
  status: PaymentState | (string & {});
  /** Optional application-localized visible label. */
  label?: string;
}

export function PaymentStatus({
  status,
  label,
  marker = "dot",
  ...badgeProps
}: PaymentStatusProps) {
  const key = statusKey(status);
  const entry = Object.hasOwn(paymentStatesByKey, key) ? paymentStatesByKey[key] : undefined;
  const known = entry !== undefined;
  const normalized = known ? entry.tokenState : "unknown";

  const translate = useFinancialText();
  return (
    <span data-suna-component="payment-status" data-status={normalized}>
      <Badge {...badgeProps} intent={known ? entry.intent : "neutral"} marker={marker}>
        {label ??
          (known ? translate(entry.label) : safeStatusLabel(status) || translate("Unknown status"))}
      </Badge>
    </span>
  );
}
