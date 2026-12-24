import type { StatisticProps } from "./statistic.js";
import { Amount } from "./amount.js";
import { Statistic } from "./statistic.js";

export interface BalanceDisplayProps extends Omit<
  StatisticProps,
  "value" | "unit" | "tabularNums"
> {
  amountMinor: string;
  currency: string;
  exponent: number;
  locale?: string;
}

export function BalanceDisplay({
  amountMinor,
  currency,
  exponent,
  locale,
  prominent,
  ...statisticProps
}: BalanceDisplayProps) {
  return (
    <Statistic
      {...statisticProps}
      prominent={prominent}
      tabularNums
      value={
        <Amount
          amountMinor={amountMinor}
          currency={currency}
          exponent={exponent}
          locale={locale}
          size={prominent ? "lg" : "md"}
        />
      }
    />
  );
}
