"use client";
import { useState } from "react";
import { Button, Checkbox, Field, Input, PasswordInput } from "@huzstudio/suna-ui";
import "./blocks.css";

export default function Login() {
  const [done, setDone] = useState(false);
  return (
    <section className="sb">
      <form
        className="sb-panel sb-narrow"
        autoComplete="off"
        onSubmit={(e) => {
          e.preventDefault();
          e.currentTarget.reset();
          setDone(true);
        }}
      >
        <h2>Welcome back</h2>
        <p>Use sample credentials to try this demo.</p>
        <Field label="Email">
          <Input type="email" placeholder="alex@example.com" required fullWidth />
        </Field>
        <Field label="Password">
          <PasswordInput
            required
            fullWidth
            showPasswordLabel="Show password"
            hidePasswordLabel="Hide password"
            autoComplete="off"
          />
        </Field>
        <Checkbox label="Remember me" />
        <Button fullWidth type="submit">
          Sign in
        </Button>
        {done && <p role="status">Form validated. This demo does not sign you in.</p>}
      </form>
    </section>
  );
}
