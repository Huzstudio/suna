import type { ComponentPropsWithRef, ReactNode } from "react";

export interface StatisticProps extends Omit<ComponentPropsWithRef<"dl">, "children"> {
  label: ReactNode;
  /** Render a value already formatted for the caller's locale and precision. */
  value: ReactNode;
  unit?: ReactNode;
  /** Supply the sign and trend as visible content. */
  comparison?: ReactNode;
  description?: ReactNode;
  prominent?: boolean;
  tabularNums?: boolean;
}

export function Statistic({
  label,
  value,
  unit,
  comparison,
  description,
  prominent = false,
  tabularNums = false,
  ...props
}: StatisticProps) {
  return (
    <dl
      {...props}
      data-suna-component="statistic"
      data-prominent={prominent ? "" : undefined}
      data-tabular-nums={tabularNums ? "" : undefined}
    >
      <dt data-slot="label">{label}</dt>
      <dd data-slot="metric">
        <div data-slot="measurement">
          <span data-slot="value">{value}</span>
          {unit != null && <span data-slot="unit">{unit}</span>}
        </div>
        {comparison != null && <div data-slot="comparison">{comparison}</div>}
        {description != null && <div data-slot="description">{description}</div>}
      </dd>
    </dl>
  );
}
