"use client";
import { useState } from "react";
import { BarChart, DonutChart } from "@huzstudio/suna-charts";
import "./blocks.css";
const channels = [
  { label: "Organic", values: [28, 34, 48, 42, 56, 61, 58] },
  { label: "Direct", values: [12, 20, 16, 28, 34, 26, 30] },
  { label: "Social", values: [6, 14, 11, 15, 9, 12, 18] },
];
export default function Analytics() {
  const [stack, setStack] = useState(true);
  return (
    <section className="sb">
      <div className="sb-row">
        <h2>Traffic analytics</h2>
        <div className="sb-seg">
          {["Stacked", "Grouped"].map((name, i) => (
            <button key={name} aria-pressed={stack === (i === 0)} onClick={() => setStack(!i)}>
              {name}
            </button>
          ))}
        </div>
      </div>
      <div className="sb-grid sb-pair">
        <div className="sb-panel">
          <h3>Weekly visits</h3>
          <BarChart
            title="Visits"
            locale="en"
            labels={["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]}
            series={channels}
            stacked={stack}
            showTable
          />
        </div>
        <div className="sb-panel">
          <h3>Channel breakdown</h3>
          <DonutChart
            title="Channels"
            locale="en"
            height={205}
            data={channels.map((c) => ({
              label: c.label,
              value: c.values.reduce((a, b) => a + b, 0),
            }))}
            showTable
          />
        </div>
      </div>
    </section>
  );
}
