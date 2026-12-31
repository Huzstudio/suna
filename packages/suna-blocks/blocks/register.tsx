"use client";
import { useState } from "react";
import { Button, Checkbox, Field, Input, PasswordInput } from "@huzstudio/suna-ui";
import "./blocks.css";
export default function Register() {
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
        <h2>Create an account</h2>
        <p>Use sample details to try this form.</p>
        <Field label="Full name">
          <Input required fullWidth placeholder="Alex Morgan" />
        </Field>
        <Field label="Email">
          <Input type="email" required fullWidth placeholder="alex@example.com" />
        </Field>
        <Field label="Password" description="At least 8 characters">
          <PasswordInput
            autoComplete="off"
            required
            minLength={8}
            fullWidth
            showPasswordLabel="Show password"
            hidePasswordLabel="Hide password"
          />
        </Field>
        <Checkbox required label="I agree to the terms of use." />
        <Button fullWidth type="submit">
          Sign up
        </Button>
        {done && <p role="status">Form validated. This demo does not create an account.</p>}
      </form>
    </section>
  );
}
