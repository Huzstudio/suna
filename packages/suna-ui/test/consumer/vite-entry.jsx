import { createElement } from "react";
import { createRoot } from "react-dom/client";
import "@huzstudio/suna-tokens/tokens.css";
import "@huzstudio/suna-themes/css";
import "@huzstudio/suna-charts/styles.css";
import "@huzstudio/suna-themes/css/fonts";
import "@huzstudio/suna-ui/styles.css";
import { Control } from "./control.jsx";

createRoot(document.getElementById("root")).render(createElement(Control));
