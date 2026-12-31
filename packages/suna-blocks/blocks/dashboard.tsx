"use client";
import { useState } from "react";
import { AreaChart, Sparkline } from "@huzstudio/suna-charts";
import { WalletIcon, PeopleIcon, CubeIcon } from "@huzstudio/suna-icons";
import "./blocks.css";

const metrics = [
  {
    label: "Revenue",
    icon: WalletIcon,
    color: "var(--suna-color-chart-01)",
    values: [8200, 10400, 9100, 12600, 11700, 16200, 14200, 18100, 16700, 21200, 18900, 24700],
  },
  {
    label: "Orders",
    icon: CubeIcon,
    color: "var(--suna-color-chart-03)",
    values: [92, 74, 109, 123, 89, 152, 110, 120, 164, 147, 175, 192],
  },
  {
    label: "New customers",
    icon: PeopleIcon,
    color: "var(--suna-color-chart-02)",
    values: [30, 45, 37, 56, 39, 56, 76, 66, 95, 72, 101, 120],
  },
];
const months = "Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split(" ");
const num = (n: number) => n.toLocaleString("en-US");
export default function Dashboard() {
  const [period, setPeriod] = useState(12);
  const [active, setActive] = useState(0);
  const points = (values: number[]) =>
    values.map((value, i) => ({ label: months[i], value })).slice(-period);
  const current = metrics[active];
  return (
    <section className="sb">
      <div className="sb-row">
        <h2>Overview</h2>
        <div className="sb-seg">
          {[3, 6, 12].map((n) => (
            <button key={n} aria-pressed={n === period} onClick={() => setPeriod(n)}>
              {n} months
            </button>
          ))}
        </div>
      </div>
      <div className="sb-grid">
        {metrics.map(({ label, values, icon: Icon, color }, i) => {
          const data = points(values);
          return (
            <div className="sb-panel sb-metric" key={label}>
              <button aria-pressed={active === i} onClick={() => setActive(i)}>
                <span className="sb-line">
                  <Icon size={18} color={color} />
                  {label}
                </span>
                <strong>
                  {i === 0 ? "$" : ""}
                  {num(data.reduce((total, p) => total + p.value, 0))}
                </strong>
              </button>
              <Sparkline
                title={label + " trend"}
                locale="en"
                data={data}
                height={42}
                color={color}
              />
            </div>
          );
        })}
      </div>
      <div className="sb-panel">
        <div className="sb-row">
          <h3>{current.label} breakdown</h3>
          <small>Last {period} months</small>
        </div>
        <AreaChart
          title={current.label}
          color={current.color}
          data={points(current.values)}
          locale="en"
          height={215}
          formatValue={(n) => (active === 0 ? "$" : "") + num(n)}
          showTable
        />
      </div>
    </section>
  );
}
