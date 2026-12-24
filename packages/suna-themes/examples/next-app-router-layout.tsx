import type { ReactNode } from "react";
import { cookies, headers } from "next/headers";
import Script from "next/script";
import "@huzstudio/suna-tokens/tokens.css";
import "@huzstudio/suna-themes/css";
import "@huzstudio/suna-themes/css/fonts/sans";
import {
  getThemeAttributes,
  getThemeBootstrapScript,
  resolveServerTheme,
} from "@huzstudio/suna-themes/server";
import { ThemeProvider } from "@huzstudio/suna-themes/react";

export default async function RootLayout({ children }: { children: ReactNode }) {
  const cookieStore = await cookies();
  // Application middleware can forward its CSP nonce in this request header.
  const nonce = (await headers()).get("x-nonce") ?? undefined;
  const initialState = resolveServerTheme({
    cookiePreference: cookieStore.get("suna-theme")?.value,
    defaultTheme: "system",
    brand: "payhuz",
  });
  const htmlAttributes = getThemeAttributes(initialState);
  const bootstrap = getThemeBootstrapScript({ defaultTheme: "system" });
  return (
    <html lang="en" {...htmlAttributes} suppressHydrationWarning>
      {/* App Router root layouts are the supported location for beforeInteractive scripts. */}
      {/* eslint-disable-next-line @next/next/no-before-interactive-script-outside-document */}
      <Script
        id="suna-theme-bootstrap"
        nonce={nonce}
        strategy="beforeInteractive"
        dangerouslySetInnerHTML={{ __html: bootstrap }}
      />
      <body>
        <ThemeProvider defaultTheme="system" initialState={initialState} brand={initialState.brand}>
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
