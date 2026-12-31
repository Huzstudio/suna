"use client";
import { Frame, formatter, palette, type ChartProps, type Point, type Slice } from "./frame.js";

export type DonutProps = ChartProps & { data: readonly Slice[]; showLegend?: boolean };
export type RadarProps = ChartProps & { data: readonly Point[]; max?: number; color?: string };
export type HeatmapProps = ChartProps & {
  columns: readonly string[];
  data: readonly { label: string; values: readonly (number | null)[] }[];
  color?: string;
};

const tau = Math.PI * 2;
function headers(locale?: string) {
  return locale?.toLowerCase().startsWith("tr") ? ["Etiket", "Değer"] : ["Label", "Value"];
}

export function DonutChart({ data, showLegend = true, ...props }: DonutProps) {
  const format = formatter(props);
  const slices = data.filter((d) => Number.isFinite(d.value) && d.value > 0);
  const total = slices.reduce((sum, d) => sum + d.value, 0);
  const legend = slices.map((d, i) => ({
    label: d.label,
    color: d.color ?? palette(i),
    value: format(d.value),
  }));
  const rows = legend.map((d) => [d.label, d.value]);
  return (
    <Frame
      {...props}
      headers={headers(props.locale)}
      rows={rows}
      legend={showLegend ? legend : undefined}
    >
      {({ w, h, active, target }) => {
        const size = Math.min(w, h);
        const r = size * 0.38;
        let offset = 0;
        const label = active < 0 ? format(total) : legend[active].value;
        return (
          <g transform={"translate(" + w / 2 + " " + h / 2 + ")"}>
            {slices.map((slice, i) => {
              const fraction = slice.value / total;
              const start = offset;
              offset += fraction;
              const gap = slices.length === 1 ? 0 : Math.min(fraction * 0.15, 2 / (tau * r));
              const portion = fraction - gap;
              return (
                <circle
                  key={i}
                  r={r}
                  fill="none"
                  stroke={legend[i].color}
                  strokeWidth={size * (i === active ? 0.19 : 0.155)}
                  transform={"rotate(" + ((start + gap / 2) * 360 - 90) + ")"}
                  strokeDasharray={portion * tau * r + " " + tau * r}
                  {...target(i)}
                />
              );
            })}
            <text
              textAnchor="middle"
              y={6}
              style={{
                fontSize: Math.min(24, (size * 0.8) / Math.max(1, label.length)),
                fill: "currentColor",
                fontWeight: 600,
              }}
            >
              {label}
            </text>
          </g>
        );
      }}
    </Frame>
  );
}

export function RadarChart({ data, max, color = palette(0), ...props }: RadarProps) {
  const valid = data.length >= 3 && data.every((d) => Number.isFinite(d.value) && d.value >= 0);
  const values = valid ? data : [];
  const high = values.reduce((m, d) => Math.max(m, d.value), 0);
  const scale = Math.max(high, max && Number.isFinite(max) && max > 0 ? max : high || 1);
  const format = formatter(props);
  return (
    <Frame
      {...props}
      headers={headers(props.locale)}
      rows={values.map((d) => [d.label, format(d.value)])}
    >
      {({ w, h, active, target }) => {
        const r = Math.max(1, Math.min(w / 2 - 52, h / 2 - 24));
        const xy = (i: number, radius: number) => [
          w / 2 + Math.sin((i * tau) / values.length) * radius,
          h / 2 - Math.cos((i * tau) / values.length) * radius,
        ];
        const polygon = (ratio?: number) =>
          values.map((v, i) => xy(i, r * (ratio ?? v.value / scale)).join(",")).join(" ");
        return (
          <>
            {[0.25, 0.5, 0.75, 1].map((ratio) => (
              <polygon
                key={ratio}
                points={polygon(ratio)}
                fill="none"
                stroke="var(--suna-color-chart-grid)"
              />
            ))}
            {values.map((d, i) => {
              const [x, y] = xy(i, r);
              return (
                <line
                  key={i}
                  x1={w / 2}
                  y1={h / 2}
                  x2={x}
                  y2={y}
                  stroke="var(--suna-color-chart-grid)"
                />
              );
            })}
            <polygon
              points={polygon()}
              stroke={color}
              strokeWidth={2}
              fill={color}
              fillOpacity={0.16}
            />
            {values.map((d, i) => {
              const [x, y] = xy(i, (r * d.value) / scale);
              const [tx, ty] = xy(i, r + 15);
              return (
                <g key={i} {...target(i)}>
                  <circle cx={x} cy={y} r={active === i ? 5 : 3} fill={color} />
                  <text x={tx} y={ty + 4} textAnchor="middle">
                    {d.label.length > 9 ? d.label.slice(0, 8) + "…" : d.label}
                  </text>
                  <polygon
                    points={[
                      [w / 2, h / 2],
                      xy(i - 0.5, r + 23),
                      xy(i, r + 23),
                      xy(i + 0.5, r + 23),
                    ]
                      .map((p) => p.join(","))
                      .join(" ")}
                    fill="transparent"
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

export function Heatmap({ columns, data, color = palette(0), ...props }: HeatmapProps) {
  const format = formatter(props);
  const cells = data.flatMap((d, row) =>
    columns.map((name, col) => {
      const v = d.values[col];
      return {
        row,
        col,
        label: d.label + " · " + name,
        value: typeof v === "number" && Number.isFinite(v) ? v : null,
      };
    }),
  );
  const min = cells.reduce((m, c) => (c.value === null ? m : Math.min(m, c.value)), Infinity);
  const max = cells.reduce((m, c) => (c.value === null ? m : Math.max(m, c.value)), -Infinity);
  const rows = Number.isFinite(min)
    ? cells.map((c) => [c.label, c.value === null ? "—" : format(c.value)])
    : [];
  return (
    <Frame {...props} step={columns.length} rows={rows} headers={headers(props.locale)}>
      {({ w, h, active, target }) => {
        const left = Math.min(w * 0.24, 64);
        const bw = (w - left) / columns.length;
        const bh = (h - 24) / data.length;
        const gap = Math.min(4, bw * 0.2, bh * 0.2);
        return (
          <>
            {columns.map(
              (label, i) =>
                i % Math.max(1, Math.ceil(34 / bw)) === 0 && (
                  <text key={i} x={left + bw * (i + 0.5)} y={h - 4} textAnchor="middle">
                    {label}
                  </text>
                ),
            )}
            {data.map(
              (row, i) =>
                i % Math.max(1, Math.ceil(16 / bh)) === 0 && (
                  <text key={i} x={left - 8} y={bh * (i + 0.5) + 4} textAnchor="end">
                    {row.label.slice(0, 8)}
                  </text>
                ),
            )}
            {cells.map(({ value, row, col }, i) => (
              <rect
                key={i}
                x={left + col * bw + gap / 2}
                y={row * bh + gap / 2}
                width={bw - gap}
                height={bh - gap}
                rx={Math.min(4, bw / 5)}
                fill={value === null ? "var(--suna-color-chart-grid)" : color}
                fillOpacity={
                  value === null
                    ? 0.5
                    : min === max
                      ? 0.75
                      : 0.1 + (0.9 * (value - min)) / (max - min)
                }
                stroke={active === i ? "currentColor" : "none"}
                strokeWidth={2}
                {...target(i)}
              />
            ))}
          </>
        );
      }}
    </Frame>
  );
}
