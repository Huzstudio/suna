# Suna Charts

Suna Charts renders responsive SVG in React 19 with Suna theme tokens and no external charting library.

Run these commands from the repository root.

```sh
pnpm install --frozen-lockfile
pnpm --filter @huzstudio/suna-charts... build
pnpm --filter @huzstudio/suna-charts preview
```

Open `artifacts/preview-0.3.0/index.html` locally. This self-contained gallery uses sample data. Switch themes, change the revenue period, or select the table icon on a card.

## Usage

Load the first two global styles once, alongside the rest of Suna. Include the chart stylesheet before rendering a chart.

```tsx
import "@huzstudio/suna-tokens/tokens.css";
import "@huzstudio/suna-themes/css";
import "@huzstudio/suna-charts/styles.css";
import { AreaChart } from "@huzstudio/suna-charts";

export function Revenue() {
  return (
    <AreaChart
      title="Monthly revenue in TRY"
      locale="en"
      height={240}
      showTable
      data={[
        { label: "Jan", value: 2800 },
        { label: "Feb", value: 1900 },
        { label: "Mar", value: 3400 },
      ]}
    />
  );
}
```

## Data

| Component | Input |
| --- | --- |
| `LineChart`, `AreaChart`, `BarChart`, `Sparkline` | Pass ordered `{ label, value }` points or use the multi-series input below. Non-finite values are omitted. Area and bar scales include zero. |
| `DonutChart` | Positive points with optional per-slice `color`. The center shows the total or active value. Set `showLegend={false}` to omit the list. |
| `RadarChart` | At least three non-negative points. Use `max` for a shared scale. Larger values expand the scale. |
| `Heatmap` | Provide `columns` and rows of `{ label, values }`. A missing or null cell appears as a dash in the table. |
| `Candlestick` | Supply `{ label, open, high, low, close }`. Invalid ranges are omitted. Rising candles are hollow and falling candles are solid. |
| `ChartLegend` | Pass `items` with `label`, `color` and optional formatted `value`. |

## Comparing series

```tsx
import { BarChart } from "@huzstudio/suna-charts";

export function Orders() {
  return (
    <BarChart
      title="Completed orders"
      labels={["Jan", "Feb", "Mar"]}
      series={[
        { label: "Web", values: [42, 56, 38] },
        { label: "Mobile", values: [28, null, 46] },
      ]}
      stacked
      showTable
    />
  );
}
```

Use either `data` or the pair `labels` and `series`. Values align by index. A missing, null or non-finite multi-series cell renders as a gap and an em dash in the table. Labels determine the number of columns. Bar charts group by default. Set `stacked` on BarChart or AreaChart for separate positive and negative totals. Tables and tooltips always present the original values.

Use `color` for a single series or per series. Set `dashed` on a line series for a non-color distinction. Cartesian options include `showGrid`, `showAxes` and `formatTick`. Line and area marks support `strokeWidth` and `showPoints`. Use `barRadius` on grouped bars and `fillOpacity` on areas. Hide the legend using `showLegend={false}`. All charts accept `animate={false}` or `showTooltip={false}` without disabling keyboard navigation.

## Interaction

Every chart needs a descriptive `title`. Use `showTable` for a visible data table disclosure. Focus the plot and use the arrow keys, Home or End to inspect values. Escape hides the tooltip. The chart respects reduced motion and resizes to its parent. The first server render uses a 480-unit viewBox until the browser measures the container.

Use `locale` for number formatting. Built-in labels support English and Turkish. Use `emptyText` and `formatValue` for custom wording or units. In React Server Components, pass formatter functions only inside a client component. Axis ticks use compact numbers independently of the tooltip formatter.

## Verification

```sh
pnpm --dir packages/suna-charts test:built
pnpm --dir packages/suna-charts test:browser
```

Browser tests require the Playwright Chromium, Firefox and WebKit binaries. They check both themes at 320 and 1280 CSS pixels, keyboard and pointer navigation, table controls and automated accessibility rules. Manual assistive technology checks are pending.
