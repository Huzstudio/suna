"use client";
import { useState } from "react";
import { Button } from "@huzstudio/suna-ui";
import { AreaChart } from "@huzstudio/suna-charts";
import { SparklesIcon } from "@huzstudio/suna-icons";
import "./blocks.css";
export default function Landing() {
  const [detail, show] = useState(false);
  return (
    <section className="sb">
      <div className="sb-grid sb-pair sb-hero">
        <div>
          <span className="sb-line">
            <SparklesIcon /> Compass Analytics
          </span>
          <h2>Track your growth.</h2>
          <p>Review weekly sales and share the numbers with your team.</p>
          <Button aria-expanded={detail} onClick={() => show(!detail)}>
            {detail ? "Hide summary" : "View weekly summary"}
          </Button>
          {detail && <p>You received 420 orders this week, up 70 from last week.</p>}
        </div>
        <div className="sb-panel">
          <small>Weekly orders</small>
          <strong>420</strong>
          <AreaChart
            title="Orders"
            locale="en"
            data={[120, 190, 155, 285, 270, 350, 420].map((value, i) => ({
              label: "Wk " + (i + 1),
              value,
            }))}
            height={180}
          />
        </div>
      </div>
    </section>
  );
}
