"use client";

import type { ReactNode } from "react";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { ThemeProvider } from "@huzstudio/suna-themes/react";
import type { ServerThemeState, ThemePreference } from "@huzstudio/suna-themes/server";

export function Providers({
  children,
  initialState,
}: {
  children: ReactNode;
  initialState: ServerThemeState;
}) {
  const [mounted, setMounted] = useState(true);
  useEffect(() => {
    const root = document.documentElement;
    const toggle = () => setMounted((value) => !value);
    window.addEventListener("fixture-toggle", toggle);
    root.dataset.fixtureMounted = String(mounted);
    return () => window.removeEventListener("fixture-toggle", toggle);
  }, [mounted]);
  const pathname = usePathname();
  const controlledRoute = pathname === "/controlled";
  const [controlledTheme, setControlledTheme] = useState<ThemePreference>("light");
  const [resetCount, setResetCount] = useState(0);
  return (
    <>
      {mounted && (
        <ThemeProvider
          {...(controlledRoute
            ? {
                theme: controlledTheme,
                onThemeChange: setControlledTheme,
                onThemeReset: () => {
                  setControlledTheme("light");
                  setResetCount((count) => count + 1);
                },
              }
            : { defaultTheme: "system" })}
          initialState={initialState}
          brand={initialState.brand}
          enableTransitions
        >
          {children}
        </ThemeProvider>
      )}
      {controlledRoute ? <output id="controlled-reset-count">{resetCount}</output> : null}
    </>
  );
}
