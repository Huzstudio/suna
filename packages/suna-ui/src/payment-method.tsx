"use client";
import { useFinancialText } from "./locale.js";
import type { ComponentPropsWithRef, ReactNode } from "react";

export interface PaymentMethodProps extends Omit<
  ComponentPropsWithRef<"span">,
  "children" | "dangerouslySetInnerHTML"
> {
  /** Brand or method label from the approved masked payment DTO. */
  brand: string;
  /** Exactly four safe trailing digits, when supplied by the approved DTO. */
  lastFour?: string;
  expiryMonth?: number;
  expiryYear?: number;
  /** Optional decorative icon supplied by the caller. */
  icon?: ReactNode;
}

export function PaymentMethod({
  brand,
  lastFour,
  expiryMonth,
  expiryYear,
  icon,
  ...nativeProps
}: PaymentMethodProps) {
  const safeLastFour = lastFour && /^\d{4}$/.test(lastFour) ? lastFour : undefined;
  const hasValidExpiry =
    typeof expiryMonth === "number" &&
    expiryMonth >= 1 &&
    expiryMonth <= 12 &&
    Number.isInteger(expiryMonth) &&
    typeof expiryYear === "number" &&
    expiryYear >= 2000 &&
    expiryYear <= 9999 &&
    Number.isInteger(expiryYear);
  const safeExpiry = hasValidExpiry
    ? `${String(expiryMonth).padStart(2, "0")}/${expiryYear}`
    : undefined;

  const translate = useFinancialText();
  return (
    <span {...nativeProps} data-suna-component="payment-method">
      {icon != null && (
        <span aria-hidden="true" inert data-slot="icon">
          {icon}
        </span>
      )}
      <span data-slot="brand">{brand}</span>
      {safeLastFour && <span data-slot="masked-number">•••• {safeLastFour}</span>}
      {safeExpiry && (
        <span data-slot="expiry">
          {translate("Expires")} {safeExpiry}
        </span>
      )}
    </span>
  );
}
