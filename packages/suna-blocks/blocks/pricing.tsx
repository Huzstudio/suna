"use client";
import { useState } from "react";
import { Button } from "@huzstudio/suna-ui";
import { CheckmarkIcon } from "@huzstudio/suna-icons";
import "./blocks.css";
const plans = [
  { name: "Starter", price: 0, features: ["1 user", "3 projects", "1 GB storage"] },
  {
    name: "Professional",
    price: 240,
    features: ["5 users", "Unlimited projects", "50 GB storage"],
  },
  { name: "Team", price: 600, features: ["20 users", "Custom roles", "250 GB storage"] },
];
export default function Pricing() {
  const [annual, setAnnual] = useState(false);
  const [selected, select] = useState("Professional");
  return (
    <section className="sb">
      <div className="sb-center">
        <h2>Choose a plan for your business</h2>
        <p>Get two months free when you pay annually.</p>
        <div className="sb-seg">
          <button aria-pressed={!annual} onClick={() => setAnnual(false)}>
            Monthly
          </button>
          <button aria-pressed={annual} onClick={() => setAnnual(true)}>
            Annual
          </button>
        </div>
      </div>
      <div className="sb-grid">
        {plans.map((plan) => (
          <div className="sb-panel" key={plan.name} data-picked={plan.name === selected}>
            <h3>{plan.name}</h3>
            <div>
              <strong>${(plan.price * (annual ? 10 : 1)).toLocaleString("en-US")}</strong>
              <small> / {annual ? "year" : "month"}</small>
            </div>
            {plan.features.map((item) => (
              <span className="sb-line" key={item}>
                <CheckmarkIcon size={18} />
                {item}
              </span>
            ))}
            <Button
              fullWidth
              variant={plan.name === selected ? "primary" : "outline"}
              aria-pressed={plan.name === selected}
              onClick={() => select(plan.name)}
            >
              {plan.name === selected ? "Selected" : "Select plan"}
            </Button>
          </div>
        ))}
      </div>
    </section>
  );
}
