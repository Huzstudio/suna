"use client";
import { useState } from "react";
import { Button } from "@huzstudio/suna-ui";
import "./blocks.css";

export default function ErrorPages() {
  const [code, select] = useState(404);
  const [resolved, resolve] = useState(false);
  const missing = code === 404;
  return (
    <section className="sb">
      <div className="sb-center">
        <div className="sb-seg" role="group" aria-label="Error preview">
          {[404, 500].map((value) => (
            <button
              type="button"
              key={value}
              aria-pressed={code === value}
              onClick={() => {
                select(value);
                resolve(false);
              }}
            >
              {value}
            </button>
          ))}
        </div>
      </div>
      <div className="sb-panel sb-error" aria-live="polite">
        {resolved ? (
          <>
            <h2>{missing ? "Welcome home" : "Page restored"}</h2>
            <p>This demo simulates a successful {missing ? "return to the home page" : "retry"}.</p>
            <Button variant="outline" onClick={() => resolve(false)}>
              Show error again
            </Button>
          </>
        ) : (
          <>
            <span className="sb-error-code">{code}</span>
            <h2>{missing ? "Page not found" : "Something went wrong"}</h2>
            <p>
              {missing
                ? "The page may have moved or the link may be incorrect."
                : "The server could not load this page. Please try again."}
            </p>
            <Button onClick={() => resolve(true)}>{missing ? "Go home" : "Try again"}</Button>
          </>
        )}
      </div>
    </section>
  );
}
