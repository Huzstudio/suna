"use client";

import { useCallback, useState } from "react";
import { ThemePortal, ThemeScope, useTheme } from "@huzstudio/suna-themes/react";

export function Harness() {
  const { theme, resolvedTheme, setTheme, resetTheme } = useTheme();
  const [memo, setMemo] = useState("");
  const [filter, setFilter] = useState("all");
  const [scopeTheme, setScopeTheme] = useState<"light" | "dark">("light");
  const [portalContainer, setPortalContainer] = useState<Element | null>(null);
  const attachPortalTarget = useCallback((node: HTMLDivElement | null) => {
    if (node) setPortalContainer(node);
  }, []);

  return (
    <main>
      <h1>Suna Themes browser fixture</h1>
      <p id="state">
        Preference: <span className="preference-value">{theme}</span>; resolved: {resolvedTheme}
      </p>
      <label htmlFor="memo">Memo retained during theme changes</label>
      <input id="memo" value={memo} onChange={(event) => setMemo(event.target.value)} />
      <label htmlFor="filter">Synthetic table filter</label>
      <select id="filter" value={filter} onChange={(event) => setFilter(event.target.value)}>
        <option value="all">All synthetic rows</option>
        <option value="pending">Pending synthetic rows</option>
      </select>
      <button
        id="switch-theme"
        type="button"
        onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
      >
        Switch theme
      </button>
      <button
        id="switch-scope"
        type="button"
        onClick={() => setScopeTheme(scopeTheme === "dark" ? "light" : "dark")}
      >
        Switch local scope theme
      </button>
      <button id="reset-theme" type="button" onClick={resetTheme}>
        Reset theme
      </button>
      <dialog open aria-label="Synthetic payment workflow">
        Synthetic payment review is open.
      </dialog>
      <p id="synthetic-status">Synthetic status: pending. No payment was submitted.</p>
      <code className="code-probe">GET /payments (synthetic)</code>
      <p className="probe suna-theme-transition" id="root-probe">
        Root semantic background probe
      </p>
      <ThemeScope theme={scopeTheme} enableTransitions className="light-scope">
        <p className="probe suna-theme-transition" id="light-probe">
          Light scope probe
        </p>
        <p className="probe customization-probe" id="customization-probe">
          Typed typography and radius customization probe
        </p>
        <ThemeScope theme="dark" className="dark-scope">
          <p className="probe suna-theme-transition" id="dark-probe">
            Dark nested scope probe
          </p>
          <ThemeScope theme="light" className="nested-light-scope">
            <p className="probe suna-theme-transition" id="nested-light-probe">
              Nested light scope probe
            </p>
          </ThemeScope>
          <ThemeScope theme="light" brand={null} className="brand-reset-scope">
            <p className="probe customization-probe" id="brand-reset-probe">
              Brand reset scope probe
            </p>
          </ThemeScope>
          <ThemeScope theme="dark" brand="scoped-brand" className="scoped-brand-scope">
            <p className="probe customization-probe" id="scoped-brand-probe">
              Independent scoped brand probe
            </p>
          </ThemeScope>
        </ThemeScope>
      </ThemeScope>
      <div id="portal-target" ref={attachPortalTarget} />
      {portalContainer ? (
        <>
          <ThemePortal container={portalContainer} theme="dark">
            <p id="portal-probe" className="probe suna-theme-transition customization-probe">
              Portal theme scope probe
            </p>
          </ThemePortal>
          <ThemePortal container={portalContainer} theme="dark" brand={null}>
            <p id="portal-brand-reset-probe" className="probe customization-probe">
              Portal brand reset probe
            </p>
          </ThemePortal>
        </>
      ) : null}
      <div aria-hidden="true" style={{ height: "1400px" }} />
      <p id="end-of-page">Scroll preservation fixture end.</p>
    </main>
  );
}
