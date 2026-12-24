import type { ReactNode } from "react";
import { cookies } from "next/headers";
import "@huzstudio/suna-tokens/tokens.css";
import "@huzstudio/suna-themes/css";
import "@huzstudio/suna-themes/css/fonts/sans";
import "../fixture.css";
import {
  getThemeAttributes,
  getThemeBootstrapScript,
  resolveServerTheme,
} from "@huzstudio/suna-themes/server";
import { Providers } from "../providers";

export const dynamic = "force-dynamic";
export const metadata = { title: "Suna Themes browser fixture" };

export default async function DynamicRootLayout({ children }: { children: ReactNode }) {
  const cookieStore = await cookies();
  const initialState = resolveServerTheme({
    cookiePreference: cookieStore.get("suna-theme")?.value,
    brand: "fixture-brand",
  });
  const attributes = getThemeAttributes(initialState);
  return (
    <html lang="en" {...attributes} suppressHydrationWarning>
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
