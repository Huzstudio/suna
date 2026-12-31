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

export function getCurrencyExponent(currency: string): number | undefined {
  return Object.hasOwn(currencyExponent, currency) ? currencyExponent[currency] : undefined;
}

export interface AmountProps extends Omit<
  ComponentPropsWithRef<"span">,
  "children" | "dangerouslySetInnerHTML"
> {
  /** Integer minor units encoded as a decimal string. */
  amountMinor: string;
  /** Supported ISO 4217 code: USD, EUR, TRY, JPY or KWD. */
  currency: string;
  /** Number of minor-unit decimal places for the supplied currency. */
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
  if (typeof amountMinor !== "string" || !/^-?\d+$/.test(amountMinor)) return null;
  if (getCurrencyExponent(currency) !== exponent || exponent === undefined) {
    return null;
  }

  try {
    const minor = BigInt(amountMinor);
    const scale = 10n ** BigInt(exponent);
    const absolute = minor < 0n ? -minor : minor;
    const whole = absolute / scale;
    const fraction = absolute % scale;
    const negative = minor < 0n;
    // Negative zero gives Intl the correct sign and currency placement for sub-unit amounts.
    const displayedWhole = negative && whole === 0n ? -0 : negative ? -whole : whole;
    const formatter = new Intl.NumberFormat(locale, {
      style: "currency",
      currency,
      currencyDisplay,
      minimumFractionDigits: exponent,
      maximumFractionDigits: exponent,
    });
    if (fraction === 0n) return formatter.format(displayedWhole);

    const fractionText = new Intl.NumberFormat(locale, {
      useGrouping: false,
      minimumIntegerDigits: exponent,
      maximumFractionDigits: 0,
    }).format(fraction);

    return formatter
      .formatToParts(displayedWhole)
      .map(({ type, value }) => (type === "fraction" ? fractionText : value))
      .join("");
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
      aria-label={
        nativeProps["aria-label"] ??
        (formatted === null
          ? locale?.split("-")[0] === "tr"
            ? "Tutar kullanılamıyor"
            : "Amount unavailable"
          : undefined)
      }
    >
      {formatted ?? "—"}
    </span>
  );
}
