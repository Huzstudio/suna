"use client";
import { useState } from "react";
import { Avatar, Input, Select } from "@huzstudio/suna-ui";
import "./blocks.css";

const members = [
  { name: "Alex Morgan", email: "alex@example.com", role: "Owner" },
  { name: "Jamie Lee", email: "jamie@example.com", role: "Admin" },
  { name: "Sam Taylor", email: "sam@example.com", role: "Editor" },
  { name: "Riley Park", email: "riley@example.com", role: "Viewer" },
];
const roles = ["Admin", "Editor", "Viewer"].map((label) => ({ label, value: label }));
export default function TeamManagement() {
  const [team, update] = useState(members);
  const [query, filter] = useState("");
  const matches = team.filter((person) =>
    (person.name + " " + person.email).toLowerCase().includes(query.trim().toLowerCase()),
  );
  return (
    <section className="sb">
      <div className="sb-panel sb-medium">
        <div className="sb-row">
          <h2>Team members</h2>
          <span className="sb-tag">{team.length} seats</span>
        </div>
        <Input
          type="search"
          fullWidth
          aria-label="Search members"
          placeholder="Search by name or email"
          value={query}
          onChange={(e) => filter(e.target.value)}
        />
        {matches.length === 0 && <p role="status">No members found.</p>}
        {matches.map((person) => (
          <div key={person.email} className="sb-row sb-item">
            <div className="sb-line">
              <Avatar
                alt={person.name}
                initials={person.name
                  .split(" ")
                  .map((word) => word[0])
                  .join("")}
              />
              <div>
                <b>{person.name}</b>
                <p>{person.email}</p>
              </div>
            </div>
            {person.role === "Owner" ? (
              <small>Owner</small>
            ) : (
              <Select
                aria-label={"Role for " + person.name}
                options={roles}
                value={person.role}
                onValueChange={(role) =>
                  update(team.map((m) => (m === person ? { ...m, role } : m)))
                }
              />
            )}
          </div>
        ))}
      </div>
    </section>
  );
}
