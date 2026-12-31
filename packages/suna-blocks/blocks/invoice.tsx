"use client";
import { Button } from "@huzstudio/suna-ui";
import { PrintIcon } from "@huzstudio/suna-icons";
import "./blocks.css";
const items = [
  { label: "Interface design", price: 4200 },
  { label: "Icon set", price: 800 },
];
const money = (value: number) =>
  value.toLocaleString("en-US", { style: "currency", currency: "USD" });
export default function Invoice() {
  return (
    <section className="sb">
      <article className="sb-panel sb-medium">
        <div className="sb-row">
          <h2>Invoice</h2>
          <span className="sb-tag">Paid</span>
        </div>
        <div className="sb-row">
          <b>Sample • 0028</b>
          <small>December 16, 2026</small>
        </div>
        <div className="sb-item">
          <p>Bill to</p>
          <h3>Coast Studio</h3>
        </div>
        {items.map((item) => (
          <div className="sb-row" key={item.label}>
            {item.label}
            <b>{money(item.price)}</b>
          </div>
        ))}
        <div className="sb-item sb-row">
          Total<strong>{money(items.reduce((sum, item) => sum + item.price, 0))}</strong>
        </div>
        <div className="sb-print">
          <Button variant="outline" leadingIcon={<PrintIcon />} onClick={() => window.print()}>
            Print
          </Button>
        </div>
      </article>
    </section>
  );
}
