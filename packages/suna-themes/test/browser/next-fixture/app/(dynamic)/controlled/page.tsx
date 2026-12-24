"use client";

import { useTheme } from "@huzstudio/suna-themes/react";

export default function ControlledThemePage() {
  const { theme, resolvedTheme, setTheme, resetTheme } = useTheme();
  return (
    <main>
      <h1>Controlled theme fixture</h1>
      <p id="controlled-state">
        {theme} / {resolvedTheme}
      </p>
      <button id="controlled-dark" onClick={() => setTheme("dark")}>
        Ask owner for dark
      </button>
      <button id="controlled-reset" onClick={resetTheme}>
        Ask owner to reset
      </button>
    </main>
  );
}
