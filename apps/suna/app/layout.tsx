import type { Metadata } from "next";
import type { ReactNode } from "react";
import "@huzstudio/suna-tokens/tokens.css";
import "@huzstudio/suna-themes/theme.css";
import "@huzstudio/suna-ui/styles.css";
import "./docs.css";
import { DocsTheme, Shell } from "./shell";

export const metadata: Metadata = {
  title: { default: "Suna Design System", template: "%s · Suna Design System" },
  icons: { icon: { url: "/brand/suna-symbol.svg", type: "image/svg+xml", sizes: "32x32" } },
  description:
    "Explore Suna design foundations and 90 accessible React components with live examples.",
};

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" data-theme="dark">
      <body>
        <DocsTheme>
          <Shell />
          {children}
        </DocsTheme>
      </body>
    </html>
  );
}
