import { useTheme } from "@huzstudio/suna-themes/react";
import Head from "next/head";

export default function PagesRouterFixture() {
  const state = useTheme();
  return (
    <>
      <Head>
        <title>Suna Themes Pages Router fixture</title>
      </Head>
      <main>
        <h1>Pages Router fixture</h1>
        <p id="pages-theme">{state.resolvedTheme}</p>
      </main>
    </>
  );
}
