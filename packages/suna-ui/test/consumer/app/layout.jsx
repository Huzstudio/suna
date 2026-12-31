import "@huzstudio/suna-tokens/tokens.css";
import "@huzstudio/suna-themes/css";
import "@huzstudio/suna-charts/styles.css";
import "@huzstudio/suna-themes/css/fonts";
import "@huzstudio/suna-ui/button.css";
import "@huzstudio/suna-ui/icon-button.css";
import "@huzstudio/suna-ui/separator.css";
import "@huzstudio/suna-ui/text.css";

export default function Layout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
