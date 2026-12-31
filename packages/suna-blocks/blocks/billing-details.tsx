"use client";
import { useState } from "react";
import { Button, Field, Input } from "@huzstudio/suna-ui";
import "./blocks.css";

const initial = {
  company: "Coast Studio",
  email: "billing@example.com",
  street: "28 Ocean Avenue",
  city: "Portland",
  region: "OR",
  zip: "97205",
};
const labels = {
  company: "Company name",
  email: "Billing email",
  street: "Street address",
  city: "City",
  region: "State",
  zip: "ZIP code",
};
export default function BillingDetails() {
  const [saved, save] = useState(initial);
  const [draft, edit] = useState(saved);
  const keys = Object.keys(labels) as (keyof typeof labels)[];
  const dirty = keys.some((key) => draft[key] !== saved[key]);
  return (
    <section className="sb">
      <form
        className="sb-panel sb-medium"
        onSubmit={(event) => {
          event.preventDefault();
          save(draft);
        }}
      >
        <h2>Billing details</h2>
        <p>Use a sample US address for this invoice preview.</p>
        <div className="sb-address">
          {keys.map((key) => (
            <Field key={key} label={labels[key]}>
              <Input
                fullWidth
                required
                type={key === "email" ? "email" : "text"}
                pattern={key === "zip" ? "[0-9]{5}(-[0-9]{4})?" : undefined}
                value={draft[key]}
                onChange={(e) => edit({ ...draft, [key]: e.target.value })}
              />
            </Field>
          ))}
        </div>
        <div className="sb-row">
          <small role="status">{dirty ? "Unsaved changes" : "Billing details up to date"}</small>
          <div className="sb-line">
            <Button variant="ghost" disabled={!dirty} onClick={() => edit(saved)}>
              Cancel
            </Button>
            <Button type="submit" disabled={!dirty}>
              Save changes
            </Button>
          </div>
        </div>
      </form>
    </section>
  );
}
