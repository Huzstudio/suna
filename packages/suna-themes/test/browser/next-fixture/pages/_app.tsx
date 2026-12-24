import type { AppProps } from "next/app";
import "@huzstudio/suna-tokens/tokens.css";
import "@huzstudio/suna-themes/css";
import "@huzstudio/suna-themes/css/fonts/sans";
import "../app/fixture.css";
import { ThemeProvider } from "@huzstudio/suna-themes/react";

export default function App({ Component, pageProps }: AppProps) {
  return (
    <ThemeProvider defaultTheme="system">
      <Component {...pageProps} />
    </ThemeProvider>
  );
}
