"use client";
import { useState } from "react";
import { Button, Progress } from "@huzstudio/suna-ui";
import "./blocks.css";
export default function Subscription() {
  const [team, setTeam] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const limit = team ? 250 : 50;
  return (
    <section className="sb">
      <div className="sb-panel sb-medium">
        <div className="sb-row">
          <h2>Subscription</h2>
          <span className="sb-tag">Active</span>
        </div>
        <h3>{team ? "Team" : "Professional"}</h3>
        <div>
          <strong>${team ? 600 : 240}</strong>
          <small> / month</small>
        </div>
        <div className="sb-row">
          <b>Storage</b>
          <small>32 / {limit} GB</small>
        </div>
        <Progress aria-label="Storage used" value={32} max={limit} />
        {confirm ? (
          <>
            <p>
              Switch to {team ? "Professional" : "Team"} for ${team ? 240 : 600} per month?
            </p>
            <div className="sb-line">
              <Button variant="outline" onClick={() => setConfirm(false)}>
                Cancel
              </Button>
              <Button
                onClick={() => {
                  setTeam(!team);
                  setConfirm(false);
                }}
              >
                Confirm
              </Button>
            </div>
          </>
        ) : (
          <Button variant="outline" onClick={() => setConfirm(true)}>
            Change plan
          </Button>
        )}
      </div>
    </section>
  );
}
