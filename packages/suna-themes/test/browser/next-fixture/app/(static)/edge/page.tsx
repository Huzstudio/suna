import { resolveServerTheme } from "@huzstudio/suna-themes/server";

export const runtime = "edge";
export const dynamic = "force-static";

export default function EdgeFixture() {
  const state = resolveServerTheme({ cookiePreference: "dark" });
  return (
    <main>
      <h1>Edge runtime fixture</h1>
      <p id="edge-theme">{state.resolvedTheme}</p>
    </main>
  );
}
