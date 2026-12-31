"use client";
import { useId, useRef, useState, useEffect, type ReactNode } from "react";

export type ChartProps = {
  title: string;
  height?: number;
  className?: string;
  locale?: string;
  formatValue?: (value: number) => string;
  showTable?: boolean;
  showTooltip?: boolean;
  animate?: boolean;
  emptyText?: string;
};
export type Point = { label: string; value: number };
export type Slice = Point & { color?: string };
export type LegendItem = { label: string; color: string; value?: string };

export function ChartLegend({ items }: { items: readonly LegendItem[] }) {
  return (
    <ul className="suna-chart-legend">
      {items.map(({ label, color, value }, i) => (
        <li key={i}>
          <i style={{ backgroundColor: color }} />
          {label}
          {value !== undefined && <strong>{value}</strong>}
        </li>
      ))}
    </ul>
  );
}
export const palette = (index: number) => "var(--suna-color-chart-0" + ((index % 8) + 1) + ")";
export function formatter(props: ChartProps): (value: number) => string {
  return (
    props.formatValue ??
    new Intl.NumberFormat(props.locale ?? "en", { maximumFractionDigits: 4 }).format
  );
}
export type Plot = {
  w: number;
  h: number;
  id: string;
  active: number;
  target: (index: number) => { onPointerEnter: () => void; onPointerDown: () => void };
};
type FrameProps = ChartProps & {
  rows: readonly (readonly string[])[];
  headers: readonly string[];
  children: (plot: Plot) => ReactNode;
  legend?: readonly LegendItem[];
  step?: number;
};

export function Frame({
  title,
  rows,
  headers,
  children,
  className,
  height = 240,
  locale,
  legend,
  showTable,
  showTooltip = true,
  animate = true,
  emptyText,
  step = 1,
}: FrameProps) {
  const tr = locale?.toLowerCase().split("-")[0] === "tr";
  const id = useId().replace(/:/g, "");
  const ref = useRef<HTMLDivElement>(null);
  const [w, setWidth] = useState(480);
  const [cursor, setCursor] = useState(-1);
  const active = cursor < rows.length ? cursor : -1;
  const h = Number.isFinite(height) ? Math.max(32, height) : 240;
  useEffect(() => {
    const element = ref.current;
    if (!element || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(([entry]) => {
      if (entry.contentRect.width > 0) setWidth(Math.max(1, Math.round(entry.contentRect.width)));
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  const target = (i: number) => ({
    onPointerEnter: () => setCursor(i),
    onPointerDown: () => setCursor(i),
  });
  const describe = (i: number) =>
    rows[i].map((s, j) => (j === 0 ? s : headers[j] + " " + s)).join(", ");
  return (
    <figure
      data-animate={animate}
      className={["suna-chart", className].filter(Boolean).join(" ")}
      aria-label={title}
      lang={locale}
    >
      <div ref={ref}>
        {rows.length === 0 ? (
          <div className="suna-chart-empty" style={{ height: h }}>
            {emptyText ?? (tr ? "Veri yok" : "No data")}
          </div>
        ) : (
          <div
            className="suna-chart-plot"
            role="slider"
            tabIndex={0}
            aria-label={title}
            aria-valuemin={1}
            aria-valuemax={rows.length}
            aria-valuenow={Math.max(0, active) + 1}
            aria-valuetext={describe(Math.max(0, active))}
            onFocus={() => setCursor((prev) => (prev >= 0 && prev < rows.length ? prev : 0))}
            onBlur={() => setCursor(-1)}
            onPointerLeave={(e) => {
              if (!e.currentTarget.matches(":focus-visible")) setCursor(-1);
            }}
            onKeyDown={(e) => {
              const current = Math.max(0, active);
              const keys: Record<string, number> = {
                ArrowRight: current + 1,
                ArrowLeft: current - 1,
                ArrowUp: step === 1 ? current + 1 : current >= step ? current - step : current,
                ArrowDown:
                  step === 1
                    ? current - 1
                    : current + step < rows.length
                      ? current + step
                      : current,
                Home: 0,
                End: rows.length - 1,
              };
              if (e.key === "Escape") {
                setCursor(-1);
                return;
              }
              if (Object.hasOwn(keys, e.key)) {
                e.preventDefault();
                setCursor(Math.min(rows.length - 1, Math.max(0, keys[e.key])));
              }
            }}
          >
            <svg width="100%" height={h} viewBox={[0, 0, w, h].join(" ")} aria-hidden="true">
              {children({ w, h, id, active, target })}
            </svg>
            {showTooltip && active >= 0 && (
              <span className="suna-chart-tip" aria-hidden="true">
                {describe(active)}
              </span>
            )}
          </div>
        )}
      </div>
      {!!legend?.length && rows.length > 0 && <ChartLegend items={legend} />}
      {showTable && rows.length > 0 && (
        <details>
          <summary>{tr ? "Veri tablosu" : "Data table"}</summary>
          <div>
            <table aria-label={title}>
              <thead>
                <tr>
                  {headers.map((s, i) => (
                    <th scope="col" key={i}>
                      {s}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((row, i) => (
                  <tr key={i}>
                    {row.map((s, j) =>
                      j === 0 ? (
                        <th scope="row" key={j}>
                          {s}
                        </th>
                      ) : (
                        <td key={j}>{s}</td>
                      ),
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </details>
      )}
    </figure>
  );
}
