"use client";
import { useState } from "react";
import { Avatar, Button, Field, Input } from "@huzstudio/suna-ui";
import "./blocks.css";
export default function Profile() {
  const [person, save] = useState({
    name: "Alex Morgan",
    email: "alex@example.com",
    role: "Product Designer",
  });
  const [draft, edit] = useState(person);
  return (
    <section className="sb">
      <form
        className="sb-panel sb-medium"
        onSubmit={(e) => {
          e.preventDefault();
          save(draft);
        }}
      >
        <h2>Profile details</h2>
        <div className="sb-line">
          <Avatar alt={person.name} size="xl" />
          <div>
            <h3>{person.name}</h3>
            <p>{person.role}</p>
          </div>
        </div>
        {(["name", "email", "role"] as const).map((k) => (
          <Field key={k} label={{ name: "Full name", email: "Email", role: "Job title" }[k]}>
            <Input
              type={k === "email" ? "email" : "text"}
              required
              fullWidth
              value={draft[k]}
              onChange={(e) => edit({ ...draft, [k]: e.target.value })}
            />
          </Field>
        ))}
        <div className="sb-row">
          <small role="status">{draft === person ? "Profile up to date" : "Unsaved changes"}</small>
          <Button type="submit" disabled={draft === person}>
            Save
          </Button>
        </div>
      </form>
    </section>
  );
}
