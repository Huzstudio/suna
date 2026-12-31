"use client";
import { useState } from "react";
import { Button, Field, Input } from "@huzstudio/suna-ui";
import "./blocks.css";
export default function Recovery() {
  const [done, setDone] = useState(false);
  return (
    <section className="sb">
      <form
        className="sb-panel sb-narrow"
        onSubmit={(e) => {
          e.preventDefault();
          setDone(true);
        }}
      >
        <h2>Forgot your password?</h2>
        {done ? (
          <>
            <p role="status">Request received. This demo does not send email.</p>
            <Button onClick={() => setDone(false)}>Try another address</Button>
          </>
        ) : (
          <>
            <p>Enter your email address to request a password reset link.</p>
            <Field label="Email">
              <Input type="email" required fullWidth placeholder="alex@example.com" />
            </Field>
            <Button fullWidth type="submit">
              Send reset link
            </Button>
          </>
        )}
      </form>
    </section>
  );
}
