"use client";
import { useState } from "react";
import { Input } from "@huzstudio/suna-ui";
import { ArrowDownIcon, ArrowUpIcon } from "@huzstudio/suna-icons";
import "./blocks.css";
const entries = [
  { name: "Coast Studio", day: 16, value: 5000 },
  { name: "Hosting", day: 13, value: -620 },
  { name: "Office", day: 10, value: -3200 },
  { name: "Island Architecture", day: 8, value: 8500 },
];
export default function Transactions() {
  const [query, setQuery] = useState("");
  const filtered = entries.filter((e) =>
    e.name.toLocaleLowerCase("en").includes(query.trim().toLocaleLowerCase("en")),
  );
  return (
    <section className="sb">
      <div className="sb-panel sb-medium">
        <h2>Transaction history</h2>
        <Input
          fullWidth
          type="search"
          aria-label="Search transactions"
          placeholder="Search transactions"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <small role="status">
          {filtered.length} {filtered.length === 1 ? "transaction" : "transactions"}
        </small>
        {filtered.map(({ name, day, value }) => (
          <div className="sb-row sb-item" key={name}>
            <div className="sb-line">
              <span className="sb-mark">{value > 0 ? <ArrowDownIcon /> : <ArrowUpIcon />}</span>
              <div>
                <b>{name}</b>
                <p>December {day}</p>
              </div>
            </div>
            <b>
              {value.toLocaleString("en-US", {
                style: "currency",
                currency: "USD",
                signDisplay: "always",
              })}
            </b>
          </div>
        ))}
      </div>
    </section>
  );
}
