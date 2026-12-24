import { Html, Head, Main, NextScript } from "next/document";
import {
  getThemeAttributes,
  getThemeBootstrapScript,
  resolveServerTheme,
} from "@huzstudio/suna-themes/server";

export default function Document() {
  const initialState = resolveServerTheme({ cookiePreference: null });
  return (
    <Html lang="en" {...getThemeAttributes(initialState)} suppressHydrationWarning>
      <Head>
        <script
          dangerouslySetInnerHTML={{ __html: getThemeBootstrapScript({ defaultTheme: "system" }) }}
        />
      </Head>
      <body>
        <Main />
        <NextScript />
      </body>
    </Html>
  );
}
