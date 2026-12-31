"use client";
import { useState } from "react";
import { Button, Field, Input, Select } from "@huzstudio/suna-ui";
import "./blocks.css";

const roles = ["Editor", "Viewer", "Admin"].map((label) => ({ value: label, label }));
export default function InviteMembers() {
  const [email, edit] = useState("");
  const [role, choose] = useState("Editor");
  const [pending, update] = useState<{ email: string; role: string }[]>([]);
  const address = email.trim().toLowerCase();
  const duplicate = pending.some((invite) => invite.email === address);
  return (
    <section className="sb">
      <form
        className="sb-panel sb-medium"
        onSubmit={(event) => {
          event.preventDefault();
          if (!address || duplicate) return;
          update([...pending, { email: address, role }]);
          edit("");
        }}
      >
        <h2>Invite members</h2>
        <p>Prepare invitations for Coast Studio. This demo does not send email.</p>
        <Field label="Email address">
          <Input
            fullWidth
            required
            type="email"
            placeholder="teammate@example.com"
            value={email}
            onChange={(e) => edit(e.target.value)}
            aria-invalid={duplicate}
          />
        </Field>
        <Field label="Role">
          <Select options={roles} value={role} onValueChange={choose} />
        </Field>
        {duplicate && <p role="alert">This address already has a pending invitation.</p>}
        <Button type="submit" fullWidth disabled={duplicate || !address}>
          Add invitation
        </Button>
        <h3 aria-live="polite">Pending invitations ({pending.length})</h3>
        {pending.map((invite) => (
          <div className="sb-row sb-item" key={invite.email}>
            <div>
              <b>{invite.email}</b>
              <p>{invite.role}</p>
            </div>
            <Button
              variant="ghost"
              size="sm"
              aria-label={"Remove " + invite.email}
              onClick={() => update(pending.filter((item) => item !== invite))}
            >
              Remove
            </Button>
          </div>
        ))}
      </form>
    </section>
  );
}
