import type { ReactNode } from "react";
import "@huzstudio/suna-tokens/tokens.css";
import "@huzstudio/suna-themes/css";
import "@huzstudio/suna-themes/css/fonts/sans";
import "@huzstudio/suna-themes/css/fonts/mono";
import "../fixture.css";
import {
  getThemeAttributes,
  getThemeBootstrapScript,
  resolveServerTheme,
} from "@huzstudio/suna-themes/server";
import { Providers } from "../providers";

export const metadata = { title: "Suna Themes static fixture" };
const initialState = resolveServerTheme({ cookiePreference: null, brand: "fixture-brand" });

export default function StaticRootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" {...getThemeAttributes(initialState)} suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{ __html: getThemeBootstrapScript({ defaultTheme: "system" }) }}
        />
      </head>
      <body>
        <Providers initialState={initialState}>{children}</Providers>
      </body>
    </html>
  );
}
