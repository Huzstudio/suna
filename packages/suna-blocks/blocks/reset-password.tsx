"use client";
import { useState } from "react";
import { Button, Field, PasswordInput } from "@huzstudio/suna-ui";
import "./blocks.css";

export default function ResetPassword() {
  const [password, edit] = useState("");
  const [repeat, confirm] = useState("");
  const [done, finish] = useState(false);
  const mismatch = repeat.length > 0 && repeat !== password;
  return (
    <section className="sb">
      <form
        className="sb-panel sb-narrow"
        autoComplete="off"
        onSubmit={(event) => {
          event.preventDefault();
          if (password !== repeat || password.length < 8) return;
          edit("");
          confirm("");
          finish(true);
        }}
      >
        <h2>Reset password</h2>
        {done ? (
          <>
            <p role="status">The entries match. No password was saved.</p>
            <Button variant="outline" onClick={() => finish(false)}>
              Try again
            </Button>
          </>
        ) : (
          <>
            <p>Use a sample password for this demo.</p>
            <Field label="New password" description="At least 8 characters">
              <PasswordInput
                fullWidth
                required
                autoComplete="off"
                minLength={8}
                value={password}
                onChange={(e) => edit(e.target.value)}
                showPasswordLabel="Show new password"
                hidePasswordLabel="Hide new password"
              />
            </Field>
            <Field label="Confirm password">
              <PasswordInput
                required
                fullWidth
                autoComplete="off"
                value={repeat}
                onChange={(e) => confirm(e.target.value)}
                aria-invalid={mismatch}
                showPasswordLabel="Show confirmation"
                hidePasswordLabel="Hide confirmation"
              />
            </Field>
            {mismatch && <p role="alert">Passwords do not match.</p>}
            <Button type="submit" disabled={password.length < 8 || password !== repeat} fullWidth>
              Reset password
            </Button>
          </>
        )}
      </form>
    </section>
  );
}
