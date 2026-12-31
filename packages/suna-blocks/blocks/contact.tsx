"use client";
import { useState } from "react";
import { Button, Field, Input, Textarea } from "@huzstudio/suna-ui";
import "./blocks.css";

export default function Contact() {
  const [done, setDone] = useState(false);
  const [message, edit] = useState("");
  return (
    <section className="sb">
      <form
        className="sb-panel sb-medium"
        onSubmit={(event) => {
          event.preventDefault();
          if (!message.trim()) return;
          edit("");
          setDone(true);
        }}
      >
        <h2>Contact us</h2>
        {done ? (
          <>
            <p role="status">Your sample message is complete. Nothing was sent.</p>
            <Button variant="outline" onClick={() => setDone(false)}>
              Write another message
            </Button>
          </>
        ) : (
          <>
            <p>Try the form with sample details. Messages stay in this preview.</p>
            <Field label="Full name">
              <Input required fullWidth placeholder="Alex Morgan" />
            </Field>
            <Field label="Email">
              <Input type="email" required fullWidth placeholder="alex@example.com" />
            </Field>
            <Field label="Message">
              <Textarea
                required
                rows={4}
                maxLength={500}
                placeholder="How can we help?"
                value={message}
                onChange={(e) => edit(e.target.value)}
              />
            </Field>
            <div className="sb-row">
              <small>{message.length} / 500</small>
              <Button type="submit" disabled={!message.trim()}>
                Send message
              </Button>
            </div>
          </>
        )}
      </form>
    </section>
  );
}
