import { test } from "node:test";
import assert from "node:assert/strict";
import { createElement as h } from "react";
import { renderToStaticMarkup as render } from "react-dom/server";
import {
  AreaChart,
  LineChart,
  BarChart,
  Sparkline,
  Candlestick,
  RadarChart,
  DonutChart,
  Heatmap,
  ChartLegend,
} from "@huzstudio/suna-charts";

const points = (...values) => values.map((value, i) => ({ label: "P" + i, value }));
const html = (type, data, props = {}) => render(h(type, { title: "Test", data, ...props }));
for (const type of [
  LineChart,
  AreaChart,
  BarChart,
  Sparkline,
  DonutChart,
  Candlestick,
  RadarChart,
  Heatmap,
]) {
  test(type.name + " handles empty data and a custom message", () => {
    assert.match(html(type, [], { locale: "tr", columns: [] }), /Veri yok/);
    assert.match(html(type, [], { emptyText: "Nothing here", columns: [] }), /Nothing here/);
  });
}
for (const type of [AreaChart, LineChart, BarChart, Sparkline]) {
  test(type.name + " renders finite SVG for single, flat, signed and filtered data", () => {
    for (const data of [points(0), points(-2, -2), points(3, -6, 0), points(NaN, 12, Infinity)]) {
      const out = html(type, data, { showTable: true });
      assert.doesNotMatch(out, /NaN|Infinity|undefined/);
      assert.match(out, /aria-label="Test"/);
      assert.match(out, /<table/);
      assert.match(
        out,
        new RegExp('aria-valuemax="' + data.filter((d) => Number.isFinite(d.value)).length + '"'),
      );
    }
  });
}
test("area gradients have independent IDs", () => {
  const s = render(
    h("div", null, ...[0, 1].map((i) => h(AreaChart, { title: String(i), data: points(1, 2) }))),
  );
  const ids = Array.from(s.matchAll(/linearGradient id="([^"]+)"/g), (m) => m[1]);
  assert.equal(new Set(ids).size, 2);
  for (const id of ids) assert.ok(s.includes("url(#" + id + ")"));
});
test("candles reject impossible ranges and localize table headings", () => {
  const d = { open: 3, low: 1, high: 6, close: 5, label: "Ocak" };
  const out = html(Candlestick, [d, { ...d, low: 4 }], { showTable: true, locale: "tr-TR" });
  assert.match(out, /Açılış/);
  assert.match(out, /aria-valuemax="1"/);
});
test("donut uses only positive values and exposes total, legend and custom color", () => {
  const out = html(
    DonutChart,
    [...points(0, -3, 2), { label: "Other", value: 4, color: "purple" }],
    { formatValue: (v) => v + "%" },
  );
  assert.match(out, /6%/);
  assert.match(out, /purple/);
  assert.doesNotMatch(out, /P0|P1/);
  assert.match(render(h(ChartLegend, { items: [{ label: "Cash", color: "red" }] })), /Cash/);
});
test("radar needs three non-negative points", () => {
  assert.match(html(RadarChart, points(1, 2)), /No data/);
  assert.match(html(RadarChart, points(1, -1, 3)), /No data/);
  assert.doesNotMatch(html(RadarChart, points(0, 0, 0)), /NaN|Infinity/);
});
test("heatmap preserves missing cells and handles equal values", () => {
  const out = html(Heatmap, [{ label: "Day", values: [0, null, 0] }], {
    columns: ["a", "b", "c"],
    showTable: true,
  });
  assert.match(out, /Day · b/);
  assert.match(out, /—/);
  assert.doesNotMatch(out, /NaN|Infinity/);
});

const multi = {
  title: "Quarter",
  labels: ["A", "B", "C"],
  series: [
    { label: "Sales", values: [3, -5, 6], color: "teal" },
    { label: "Refund", values: [1, -4, null], color: "orange", dashed: true },
  ],
  showTable: true,
};
test("stacks accumulate positive and negative values independently, omitting missing cells", async () => {
  const { layoutSeries, paths } = await import("../dist/series.js");
  const layers = layoutSeries([...multi.series, { label: "Third", values: [-1, 3, 4] }], 3, true);
  assert.deepEqual(layers[1], [
    { value: 1, start: 3, end: 4 },
    { value: -4, start: -5, end: -9 },
    null,
  ]);
  assert.equal(layers[2][0].start, 0);
  assert.equal(layers[2][1].start, 0);
  assert.equal(layers[2][2].start, 6);
  const segments = paths(layers[1], true, true);
  assert.equal(segments.length, 2);
  assert.equal(segments[0].at(-1).index, 0.2);
  assert.equal(segments[0].at(-1).end, 3);
  assert.equal(segments[1][0].end, -5);
});
test("grouped bars separate series while stacked bars share x coordinates", () => {
  const lefts = (stacked) =>
    Array.from(
      render(h(BarChart, { ...multi, stacked })).matchAll(/<rect data-series="\d+" x="([^"]+)"/g),
      (m) => m[1],
    );
  const grouped = lefts(false),
    stacked = lefts(true);
  assert.equal(grouped.length, 5);
  assert.notEqual(grouped[0], grouped[1]);
  assert.equal(stacked[0], stacked[1]);
});
test("series share labels, cell formatting and assigned colors", () => {
  for (const type of [LineChart, BarChart, AreaChart, Sparkline]) {
    const s = render(h(type, { ...multi, formatValue: (n) => n + " units" }));
    assert.match(s, /Sales 3 units, Refund 1 units/);
    assert.match(s, /orange/);
    assert.match(s, /—/);
    assert.doesNotMatch(s, /NaN|Infinity/);
  }
});
test("missing points break the line and options hide decoration", () => {
  const s = render(
    h(LineChart, {
      ...multi,
      series: [{ label: "X", values: [1, null, 2] }],
      showLegend: false,
      showAxes: false,
      showGrid: false,
      animate: false,
    }),
  );
  assert.equal(s.match(/<path /g).length, 2);
  assert.doesNotMatch(s, /suna-chart-legend|<text |<line /);
  assert.match(s, /data-animate="false"/);
});
test("a stacked area follows its own baseline and null series yield the empty state", () => {
  const s = render(h(AreaChart, { ...multi, stacked: true, fillOpacity: 0.45 }));
  assert.match(s, /fill-opacity="0.45"/);
  assert.doesNotMatch(s, /NaN|Infinity/);
  assert.match(
    render(h(BarChart, { ...multi, series: [{ label: "X", values: [null, NaN] }] })),
    /No data/,
  );
});
