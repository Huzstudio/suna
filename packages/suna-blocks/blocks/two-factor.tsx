"use client";
import { useState } from "react";
import { Button, OTPInput } from "@huzstudio/suna-ui";
import "./blocks.css";

export default function TwoFactor() {
  const [code, edit] = useState("");
  const [state, set] = useState<"idle" | "invalid" | "verified">("idle");
  return (
    <section className="sb">
      <form
        className="sb-panel sb-narrow"
        onSubmit={(event) => {
          event.preventDefault();
          set(code === "246810" ? "verified" : "invalid");
        }}
      >
        <h2>Two-factor authentication</h2>
        {state === "verified" ? (
          <>
            <p role="status">Demo code verified. No session was created.</p>
            <Button
              variant="outline"
              onClick={() => {
                edit("");
                set("idle");
              }}
            >
              Start over
            </Button>
          </>
        ) : (
          <>
            <p>
              Enter the sample code <b>246810</b>. Do not use a real verification code.
            </p>
            <OTPInput
              aria-label="Verification code"
              length={6}
              fullWidth
              size="sm"
              autoComplete="off"
              inputMode="numeric"
              value={code}
              onValueChange={(value) => {
                edit(value.replace(/\D/g, ""));
                set("idle");
              }}
              aria-invalid={state === "invalid"}
            />
            {state === "invalid" && <p role="alert">That code does not match. Try 246810.</p>}
            <Button type="submit" disabled={code.length !== 6} fullWidth>
              Verify code
            </Button>
          </>
        )}
      </form>
    </section>
  );
}
