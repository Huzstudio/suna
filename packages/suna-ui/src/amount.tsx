import type { ComponentPropsWithRef } from "react";

export type AmountSize = "sm" | "md" | "lg" | "xl";
export type AmountCurrencyDisplay = "code" | "symbol" | "narrowSymbol";

const currencyExponent: Readonly<Record<string, number>> = {
  USD: 2,
  EUR: 2,
  TRY: 2,
  JPY: 0,
  KWD: 3,
};

export interface AmountProps extends Omit<
  ComponentPropsWithRef<"span">,
  "children" | "dangerouslySetInnerHTML"
> {
  /** Integer minor units encoded as a decimal string. */
  amountMinor: string;
  /** ISO-4217 code supported by the current Payhuz Money.Exponent registry. */
  currency: string;
  /** Authoritative scale returned by the Payhuz financial contract. */
  exponent: number;
  locale?: string;
  size?: AmountSize;
  currencyDisplay?: AmountCurrencyDisplay;
}

/**
 * Formats exact minor units without converting the amount through Number.
 * Returns null for malformed amounts, unsupported currencies, or scale mismatches.
 */
export function formatMinorAmount(
  amountMinor: string,
  currency: string,
  exponent: number,
  locale?: string,
  currencyDisplay: AmountCurrencyDisplay = "symbol",
): string | null {
  if (!/^-?\d+$/.test(amountMinor)) return null;
  if (!Object.hasOwn(currencyExponent, currency) || currencyExponent[currency] !== exponent) {
    return null;
  }

  try {
    const minor = BigInt(amountMinor);
    const scale = 10n ** BigInt(exponent);
    const absolute = minor < 0n ? -minor : minor;
    const whole = absolute / scale;
    const fraction = absolute % scale;
    const negative = minor < 0n;
    const displayedWhole = negative && whole === 0n ? -1n : negative ? -whole : whole;
    const formatter = new Intl.NumberFormat(locale, {
      style: "currency",
      currency,
      currencyDisplay,
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    });
    const parts = formatter.formatToParts(displayedWhole);

    if (negative && whole === 0n) {
      const zero = new Intl.NumberFormat(locale, {
        useGrouping: false,
        maximumFractionDigits: 0,
      }).format(0n);
      for (const part of parts) {
        if (part.type === "integer") part.value = zero;
      }
    }

    if (exponent > 0) {
      const decimal = new Intl.NumberFormat(locale, {
        useGrouping: false,
        minimumFractionDigits: 1,
        maximumFractionDigits: 1,
      })
        .formatToParts(11n)
        .find((part) => part.type === "decimal")?.value;
      const fractionText = new Intl.NumberFormat(locale, {
        useGrouping: false,
        minimumIntegerDigits: exponent,
        maximumFractionDigits: 0,
      }).format(fraction);
      let lastInteger = -1;
      for (let index = 0; index < parts.length; index += 1) {
        if (parts[index]?.type === "integer") lastInteger = index;
      }
      if (!decimal || lastInteger < 0) return null;
      parts.splice(
        lastInteger + 1,
        0,
        { type: "decimal", value: decimal },
        { type: "fraction", value: fractionText },
      );
    }

    return parts.map((part) => part.value).join("");
  } catch {
    return null;
  }
}

export function Amount({
  amountMinor,
  currency,
  exponent,
  locale,
  size = "md",
  currencyDisplay = "symbol",
  ...nativeProps
}: AmountProps) {
  const formatted = formatMinorAmount(amountMinor, currency, exponent, locale, currencyDisplay);

  return (
    <span
      {...nativeProps}
      data-suna-component="amount"
      data-size={size}
      data-invalid={formatted === null ? "" : undefined}
      aria-label={formatted === null ? "Amount unavailable" : nativeProps["aria-label"]}
    >
      {formatted ?? "—"}
    </span>
  );
}
