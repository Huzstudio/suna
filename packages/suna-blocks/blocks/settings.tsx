"use client";
import { useState } from "react";
import { Button, Switch } from "@huzstudio/suna-ui";
import "./blocks.css";

const choices = ["Payment notifications", "Weekly reports", "Product updates", "Promotions"];
export default function Settings() {
  const [saved, save] = useState([true, true, false, false]);
  const [draft, edit] = useState(saved);
  const dirty = draft.some((value, i) => value !== saved[i]);
  return (
    <section className="sb">
      <div className="sb-panel sb-medium">
        <h2>Notification preferences</h2>
        <p>Choose which notifications you want to receive by email.</p>
        {choices.map((label, i) => (
          <div className="sb-item" key={label}>
            <Switch
              label={label}
              checked={draft[i]}
              onCheckedChange={(next) => edit(draft.map((v, j) => (j === i ? next : v)))}
            />
          </div>
        ))}
        <div className="sb-row">
          <small role="status">{dirty ? "Unsaved changes" : "Preferences up to date"}</small>
          <div className="sb-line">
            <Button variant="ghost" disabled={!dirty} onClick={() => edit(saved)}>
              Undo
            </Button>
            <Button disabled={!dirty} onClick={() => save(draft)}>
              Save
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
