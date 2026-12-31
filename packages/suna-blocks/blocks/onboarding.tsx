"use client";
import { useState } from "react";
import { Progress, Button } from "@huzstudio/suna-ui";
import { RocketIcon } from "@huzstudio/suna-icons";
import "./blocks.css";
const steps = [
  ["Set up your workspace", "Choose a name for your studio.", "Coast Studio"],
  ["Choose your first project", "Pick a starter template.", "Product design"],
];
export default function Onboarding() {
  const [step, go] = useState(0);
  const [answers, set] = useState(steps.map((s) => s[2]));
  return (
    <section className="sb">
      <div className="sb-panel sb-narrow">
        <div className="sb-row">
          <span className="sb-mark">
            <RocketIcon />
          </span>
          <small>{step + 1} / 3</small>
        </div>
        <Progress aria-label="Setup" max={3} value={step + 1} />
        <h2 aria-live="polite">{steps[step]?.[0] ?? "You’re all set"}</h2>
        <p>{steps[step]?.[1] ?? answers.join(" · ")}</p>
        {step < 2 && (
          <div className="sb-nav">
            {[steps[step][2], step ? "Marketing" : "Island Workshop"].map((answer) => (
              <button
                key={answer}
                aria-pressed={answers[step] === answer}
                onClick={() => set(answers.map((v, i) => (i === step ? answer : v)))}
              >
                {answer}
              </button>
            ))}
          </div>
        )}
        <div className="sb-row">
          <Button variant="ghost" disabled={!step} onClick={() => go(step - 1)}>
            Back
          </Button>
          <Button onClick={() => go((step + 1) % 3)}>
            {step === 2 ? "Start over" : "Continue"}
          </Button>
        </div>
      </div>
    </section>
  );
}
