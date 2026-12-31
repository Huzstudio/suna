"use client";
import { Frame, formatter, palette, type ChartProps, type Point } from "./frame.js";

import { layoutSeries, paths, type ChartSeries } from "./series.js";
type Single = { data: readonly Point[]; color?: string; series?: never; labels?: never };
type Multiple = {
  labels: readonly string[];
  series: readonly ChartSeries[];
  data?: never;
  color?: never;
};
type AxisOptions = {
  showGrid?: boolean;
  showAxes?: boolean;
  formatTick?: (value: number) => string;
};
export type SeriesProps = ChartProps &
  AxisOptions &
  (Single | Multiple) & {
    showLegend?: boolean;
    showPoints?: boolean;
    strokeWidth?: number;
  };
export type AreaChartProps = SeriesProps & { stacked?: boolean; fillOpacity?: number };
export type BarChartProps = SeriesProps & { stacked?: boolean; barRadius?: number };
export type Candle = { label: string; open: number; high: number; low: number; close: number };
export type CandlestickProps = ChartProps & AxisOptions & { data: readonly Candle[] };

type Kind = "area" | "bar" | "line" | "spark" | "candle";
const axis = "var(--suna-color-chart-axis)";
const grid = "var(--suna-color-chart-grid)";

function Cartesian({
  kind,
  data,
  series,
  labels,
  color = palette(0),
  showGrid = true,
  showAxes = true,
  formatTick,
  showLegend = true,
  showPoints = false,
  strokeWidth,
  stacked = false,
  barRadius = 5,
  fillOpacity,
  candles,
  ...props
}: SeriesProps & {
  kind: Kind;
  stacked?: boolean;
  barRadius?: number;
  fillOpacity?: number;
  candles?: Candle[];
}) {
  const compact = kind === "spark";
  const bars = kind === "bar" || kind === "candle";
  const tr = props.locale?.toLowerCase().split("-")[0] === "tr";
  const ticks = new Intl.NumberFormat(props.locale ?? "en", {
    notation: "compact",
    maximumFractionDigits: 2,
  });
  const format = formatter(props);
  const valid = data?.filter((d) => Number.isFinite(d.value)) ?? [];
  const names = labels ?? valid.map((d) => d.label);
  const sets: readonly ChartSeries[] = series ?? [
    { label: tr ? "Değer" : "Value", values: valid.map((d) => d.value), color },
  ];
  const n = names.length;
  const layers = layoutSeries(sets, n, stacked);
  const legend = sets.map((s, i) => ({ label: s.label, color: s.color ?? palette(i) }));
  const headers = candles
    ? tr
      ? ["Tarih", "Açılış", "En yüksek", "En düşük", "Kapanış"]
      : ["Date", "Open", "High", "Low", "Close"]
    : [tr ? "Etiket" : "Label", ...sets.map((s) => s.label)];
  const zero = kind === "bar" || kind === "area";
  let min = zero ? 0 : Infinity,
    max = zero ? 0 : -Infinity;
  let hasData = false;
  for (const layer of layers)
    layer.forEach((cell, i) => {
      if (!cell) return;
      hasData = true;
      min = Math.min(min, candles?.[i]?.low ?? cell.end);
      max = Math.max(max, candles?.[i]?.high ?? cell.end);
    });
  if (min === max) {
    const margin = Math.abs(min) * 0.05 || 1;
    if (!zero) min -= margin;
    max += margin;
  }
  const rows = hasData
    ? names.map((label, i) => {
        const c = candles?.[i];
        return [
          label,
          ...(c
            ? [c.open, c.high, c.low, c.close].map((v) => format(v))
            : layers.map((l) => (l[i] ? format(l[i].value) : "—"))),
        ];
      })
    : [];
  const axes = showAxes && !compact;
  const outlines = bars ? [] : layers.map((l) => paths(l, kind === "area", stacked));
  const thickness = strokeWidth ?? (compact ? 2 : 2.5);
  const opacity = fillOpacity ?? (stacked ? 0.68 : 0.32);
  return (
    <Frame
      {...props}
      height={compact ? (props.height ?? 48) : Math.max(100, props.height ?? 240)}
      rows={rows}
      headers={headers}
      legend={series && showLegend ? legend : undefined}
    >
      {({ w, h, id, active, target }) => {
        const divisions = h < 160 ? 2 : 4;
        const rawStep = (max - min) / divisions;
        const magnitude = 10 ** Math.floor(Math.log10(rawStep));
        const interval = (Math.ceil((rawStep / magnitude) * 2) * magnitude) / 2 || rawStep;
        const lo = compact ? min : Math.floor(min / interval) * interval;
        const hi = compact ? max : Math.ceil(max / interval) * interval;
        const pad = compact ? 5 : 12;
        const left = !axes ? pad : Math.min(58, w * 0.24);
        const width = Math.max(1, w - left - pad);
        const bottom = h - (!axes ? pad : 29);
        const band = width / (bars ? n : Math.max(1, n - 1));
        const x = (i: number) => left + (bars ? i + 0.5 : n === 1 ? 0.5 : i) * band;
        const y = (v: number) => bottom - (bottom - pad) * ((v - lo) / (hi - lo));
        const baseline = y(0);

        const count = Math.min(n, Math.max(2, Math.floor(width / 68)));
        const every = Math.max(1, Math.ceil((n - 1) / Math.max(1, count - 1)));
        return (
          <>
            {!compact &&
              (axes || showGrid) &&
              Array.from({ length: Math.round((hi - lo) / interval) + 1 }, (_, i) => {
                const v = lo + interval * i;
                return (
                  <g key={i}>
                    {showGrid && (
                      <line
                        x1={left}
                        x2={w - pad}
                        y1={y(v)}
                        y2={y(v)}
                        stroke={grid}
                        strokeDasharray="3 4"
                      />
                    )}
                    {axes && (
                      <text x={left - 8} y={y(v) + 4} textAnchor="end">
                        {formatTick ? formatTick(v) : ticks.format(v)}
                      </text>
                    )}
                  </g>
                );
              })}
            {!compact && lo < 0 && hi > 0 && (
              <line x1={left} x2={w - pad} y1={baseline} y2={baseline} stroke={axis} />
            )}
            {outlines.map((parts, j) => {
              const ink = legend[j].color;
              const gradient = id + "-fill-" + j;
              return (
                <g key={j} data-series={j}>
                  {kind === "area" && !stacked && (
                    <defs>
                      <linearGradient id={gradient} x1="0" y1="0" x2="0" y2="1">
                        <stop stopColor={ink} stopOpacity={opacity} />
                        <stop offset="1" stopColor={ink} stopOpacity={opacity * 0.1} />
                      </linearGradient>
                    </defs>
                  )}
                  {parts.map((part, k) => {
                    const line = part
                      .map(({ index, end }, t) => (t ? "L" : "M") + x(index) + " " + y(end))
                      .join(" ");
                    const back =
                      kind === "area"
                        ? [...part]
                            .reverse()
                            .map(({ index, start }) => "L" + x(index) + " " + y(start))
                            .join(" ")
                        : "";
                    return (
                      <g key={k}>
                        {kind === "area" && (
                          <path
                            d={line + back + "Z"}
                            fill={stacked ? ink : "url(#" + gradient + ")"}
                            fillOpacity={stacked ? opacity : 1}
                          />
                        )}
                        <path
                          d={line}
                          stroke={ink}
                          fill="none"
                          strokeWidth={thickness}
                          strokeDasharray={sets[j].dashed ? "6 4" : undefined}
                          strokeLinejoin="round"
                          strokeLinecap="round"
                        />
                      </g>
                    );
                  })}
                </g>
              );
            })}
            {names.map((label, i) => {
              const cx = x(i),
                bw = Math.min(40, band * 0.65);
              const c = candles?.[i];
              const up = c && c.close >= c.open;
              const ink = up
                ? "var(--suna-color-chart-positive)"
                : "var(--suna-color-chart-negative)";
              const focus = active === i;
              return (
                <g key={i}>
                  {focus && (
                    <line
                      x1={cx}
                      x2={cx}
                      y1={pad}
                      y2={bottom}
                      stroke={axis}
                      strokeDasharray="4 3"
                    />
                  )}
                  {kind === "bar" &&
                    layers.map((layer, j) => {
                      const cell = layer[i];
                      if (!cell) return null;
                      const width = stacked ? bw : Math.min(40, (band * 0.78) / layers.length);
                      const offset = stacked ? 0 : (j - (layers.length - 1) / 2) * width;
                      const top = y(cell.end),
                        base = y(cell.start);
                      return (
                        <rect
                          key={j}
                          data-series={j}
                          x={cx + offset - width / 2}
                          width={stacked || layers.length === 1 ? width : width * 0.9}
                          y={Math.min(top, base)}
                          height={Math.abs(top - base)}
                          rx={stacked ? 0 : Math.min(barRadius, width / 4)}
                          fill={legend[j].color}
                          opacity={active < 0 || focus ? 1 : 0.45}
                        />
                      );
                    })}
                  {c && (
                    <g stroke={ink} strokeWidth={1.5}>
                      <line x1={cx} x2={cx} y1={y(c.low)} y2={y(c.high)} />
                      <rect
                        x={cx - bw / 2}
                        width={bw}
                        y={Math.min(y(c.close), y(c.open))}
                        height={Math.max(1, Math.abs(y(c.close) - y(c.open)))}
                        rx={1}
                        fill={up ? "var(--suna-color-surface-default)" : ink}
                      />
                    </g>
                  )}
                  {!bars &&
                    layers.map((layer, j) => {
                      const cell = layer[i];
                      if (!cell || (!focus && !showPoints && (layer[i - 1] || layer[i + 1])))
                        return null;
                      return (
                        <circle
                          key={j}
                          cx={cx}
                          cy={y(cell.end)}
                          r={focus ? 4 : 3}
                          fill={legend[j].color}
                          stroke="var(--suna-color-surface-default)"
                          strokeWidth={1.5}
                        />
                      );
                    })}
                  {axes && (i === n - 1 || (i % every === 0 && n - 1 - i >= every * 0.65)) && (
                    <text
                      x={cx}
                      y={h - 6}
                      textAnchor={
                        n === 1 ? "middle" : i === 0 ? "start" : i === n - 1 ? "end" : "middle"
                      }
                    >
                      {label.length > 9 ? label.slice(0, 8) + "…" : label}
                    </text>
                  )}
                  <rect
                    x={cx - band / 2}
                    width={band}
                    height={h}
                    fill="transparent"
                    {...target(i)}
                  />
                </g>
              );
            })}
          </>
        );
      }}
    </Frame>
  );
}
export function LineChart(props: SeriesProps) {
  return <Cartesian {...props} kind="line" />;
}
export function AreaChart(props: AreaChartProps) {
  return <Cartesian {...props} kind="area" />;
}
export function BarChart(props: BarChartProps) {
  return <Cartesian {...props} kind="bar" />;
}
export function Sparkline(props: SeriesProps) {
  return <Cartesian {...props} kind="spark" />;
}
export function Candlestick({ data, ...props }: CandlestickProps) {
  const candles = data.filter(
    (c) =>
      [c.low, c.high, c.open, c.close].every(Number.isFinite) &&
      c.low <= Math.min(c.open, c.close) &&
      c.high >= Math.max(c.open, c.close),
  );
  return (
    <Cartesian
      {...props}
      kind="candle"
      candles={candles}
      data={candles.map((c) => ({ label: c.label, value: c.close }))}
    />
  );
}
