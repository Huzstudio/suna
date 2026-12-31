"use client";
import { useState } from "react";
import { Button, IconButton, Select, Field } from "@huzstudio/suna-ui";
import { AddIcon, RemoveIcon } from "@huzstudio/suna-icons";
import "./blocks.css";
export default function Checkout() {
  const [count, setCount] = useState(2);
  const [method, setMethod] = useState<"wallet" | "visa" | "">("wallet");
  const [done, setDone] = useState(false);
  return (
    <section className="sb">
      <div className="sb-panel sb-medium">
        <h2>Order summary</h2>
        <div className="sb-row">
          <div>
            <b>Design workshop</b>
            <p>$450 / person</p>
          </div>
          <div className="sb-quantity" role="group" aria-label="Number of attendees">
            <IconButton
              aria-label="Decrease"
              variant="ghost"
              disabled={done || count === 1}
              onClick={() => setCount(count - 1)}
              icon={<RemoveIcon size={18} />}
            />
            <output>{count}</output>
            <IconButton
              aria-label="Increase"
              variant="ghost"
              disabled={done || count === 8}
              onClick={() => setCount(count + 1)}
              icon={<AddIcon size={18} />}
            />
          </div>
        </div>
        <Field label="Payment method">
          <Select
            disabled={done}
            value={method}
            onValueChange={setMethod}
            options={[
              { label: "Digital wallet", value: "wallet" },
              { label: "Visa •••• 4242", value: "visa" },
            ]}
          />
        </Field>
        <div className="sb-row sb-item">
          <b>Total</b>
          <strong>${(count * 450).toLocaleString("en-US")}</strong>
        </div>
        <p role="status">
          {done
            ? "Demo complete. No payment was taken."
            : "This demo does not process real payments."}
        </p>
        <Button fullWidth onClick={() => setDone(!done)}>
          {done ? "Try again" : "Simulate payment"}
        </Button>
      </div>
    </section>
  );
}
