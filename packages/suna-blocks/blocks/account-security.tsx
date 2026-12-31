"use client";
import { useState } from "react";
import { Button, Switch } from "@huzstudio/suna-ui";
import { DesktopIcon, PhonePortraitIcon } from "@huzstudio/suna-icons";
import "./blocks.css";

export default function AccountSecurity() {
  const [alerts, toggle] = useState(true);
  const [device, setDevice] = useState<"active" | "confirm" | "removed">("active");
  return (
    <section className="sb">
      <div className="sb-panel sb-medium">
        <h2>Account security</h2>
        <p>Preview security settings with sample devices.</p>
        <Switch label="Email me about new sign-ins" checked={alerts} onCheckedChange={toggle} />
        <h3 className="sb-item">Signed-in devices</h3>
        <div className="sb-row">
          <span className="sb-line">
            <DesktopIcon size={20} />
            Safari on Mac
          </span>
          <span className="sb-tag">This device</span>
        </div>
        {device === "removed" ? (
          <div className="sb-row sb-item">
            <p role="status">Demo device signed out.</p>
            <Button variant="ghost" onClick={() => setDevice("active")}>
              Restore
            </Button>
          </div>
        ) : (
          <>
            <div className="sb-row sb-item">
              <span className="sb-line">
                <PhonePortraitIcon size={20} />
                Chrome on Android
              </span>
              {device === "active" && (
                <Button variant="outline" size="sm" onClick={() => setDevice("confirm")}>
                  Sign out
                </Button>
              )}
            </div>
            {device === "confirm" && (
              <>
                <p>Sign out of Chrome on Android?</p>
                <div className="sb-line">
                  <Button variant="outline" onClick={() => setDevice("active")}>
                    Cancel
                  </Button>
                  <Button variant="destructive" onClick={() => setDevice("removed")}>
                    Confirm sign out
                  </Button>
                </div>
              </>
            )}
          </>
        )}
      </div>
    </section>
  );
}
