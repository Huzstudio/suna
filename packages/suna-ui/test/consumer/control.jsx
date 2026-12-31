"use client";

import { createElement, useRef, useState } from "react";
import { BarChart } from "@huzstudio/suna-charts";
import { IconButton } from "@huzstudio/suna-ui/icon-button";
import { Button } from "@huzstudio/suna-ui/button";
import { Separator } from "@huzstudio/suna-ui/separator";
import { Text } from "@huzstudio/suna-ui/text";

import { ThemeProvider, ThemeScope, ThemePortal } from "@huzstudio/suna-themes/react";
import { AddIcon } from "@huzstudio/suna-icons";
import { tokenVariable } from "@huzstudio/suna-tokens";

function PortalProbe() {
  const [theme, setTheme] = useState("light");
  const [container, setContainer] = useState(null);
  return createElement(
    ThemeProvider,
    { theme },
    createElement(
      "select",
      {
        "aria-label": "Fixture theme",
        value: theme,
        onChange: (event) => setTheme(event.target.value),
      },
      ...["light", "dark", "system"].map((value) =>
        createElement("option", { key: value, value }, value),
      ),
    ),
    createElement("div", { ref: setContainer }),
    createElement(
      ThemeScope,
      { theme: "dark" },
      container &&
        createElement(
          ThemePortal,
          { container },
          createElement(AddIcon, { "data-probe": tokenVariable("color-white") }),
        ),
    ),
  );
}

export function Control() {
  const ref = useRef(null);
  const [activation, setActivation] = useState("waiting");
  const [loading, setLoading] = useState(false);
  return createElement(
    "main",
    {
      lang: "en",
      "data-surface": "light",
      style: {
        background:
          "light-dark(var(--suna-semantic-color-light-surface-default), var(--suna-semantic-color-dark-surface-default))",
        color:
          "light-dark(var(--suna-semantic-color-light-foreground-primary), var(--suna-semantic-color-dark-foreground-primary))",
        overflowWrap: "anywhere",
      },
    },
    createElement("h1", null, "Suna fixture"),
    createElement(Text, { as: "p", size: "sm", id: "granular-text" }, "Granular Text"),
    createElement(Text, { as: "h2", size: "sm", id: "semantic-heading" }, "Semantic heading"),
    createElement(
      "div",
      { style: { display: "flex", blockSize: "40px" } },
      createElement(Separator, {
        orientation: "vertical",
        variant: "strong",
        decorative: false,
        "aria-label": "Client divider",
        id: "client-divider",
      }),
    ),
    createElement(
      "div",
      {
        id: "inverse-context",
        style: {
          display: "flex",
          alignItems: "center",
          inlineSize: "min(320px, 100%)",
          blockSize: "40px",
          background:
            "light-dark(var(--suna-semantic-color-light-background-inverse), var(--suna-semantic-color-dark-background-inverse))",
        },
      },
      createElement(Text, { color: "inverse", id: "inverse-text" }, "Inverse context"),
      createElement(Separator, {
        orientation: "vertical",
        variant: "strong",
        decorative: false,
        "aria-label": "Essential section separator",
        id: "essential-divider",
      }),
    ),
    createElement(
      "div",
      { id: "semantic-color-samples" },
      ...["default", "secondary", "muted", "brand", "success", "warning", "danger", "info"].map(
        (color) =>
          createElement(
            Text,
            { key: color, color, id: `text-color-${color}` },
            `${color} status 0123456789`,
          ),
      ),
    ),
    createElement(Separator, { id: "decorative-divider" }),
    createElement(
      "div",
      { style: { display: "flex", inlineSize: "120px" } },
      createElement(
        Text,
        { truncate: true, id: "truncated-text" },
        "UnbrokenIdentifierThatMustRemainAccessibleAfterClipping",
      ),
    ),
    createElement(
      "div",
      { style: { display: "grid", inlineSize: "120px" } },
      createElement(
        Text,
        { lineClamp: 2, id: "clamped-text" },
        "A long paragraph with enough words to wrap into more than two visible lines while retaining its complete accessible source text.",
      ),
    ),
    createElement(
      Text,
      { family: "sans", tabularNums: true, id: "tabular-text" },
      "−$1,234,567,890.00 / +90.00",
    ),
    createElement(
      Text,
      { size: "code-md", family: "mono", tabularNums: true, id: "tabular-mono-text" },
      "−$1,234,567,890.00 / +90.00",
    ),
    createElement(
      "form",
      {
        onSubmit(event) {
          event.preventDefault();
          setActivation(
            new FormData(event.currentTarget, event.nativeEvent.submitter).get("intent"),
          );
        },
      },
      createElement(
        Button,
        {
          className: "suna-button",
          ref,
          onClick(event) {
            setActivation(event.currentTarget === ref.current ? "native ref" : "wrong ref");
          },
        },
        "Default",
      ),
      createElement(Button, { type: "submit", name: "intent", value: "confirmed" }, "Submit"),
      createElement(Button, { disabled: true }, "Disabled"),
      createElement(
        Button,
        { type: "submit", loading, name: "intent", value: "unexpected" },
        "Loadable",
      ),
      createElement("input", { "aria-label": "Reset probe", defaultValue: "original" }),
      createElement(Button, { type: "reset", loading }, "Reset probe form"),
      createElement("span", { id: "add-item-name", hidden: true }, "Add item"),
      createElement(IconButton, {
        "aria-labelledby": "add-item-name",
        icon: createElement(AddIcon),
        loading,
        onClick: () => setActivation("unexpected icon click"),
      }),
      createElement(
        Button,
        { onClick: () => setLoading((value) => !value) },
        "Toggle fixture loading",
      ),
    ),
    createElement(PortalProbe),
    createElement(BarChart, {
      title: "Chart fixture",
      labels: ["Jan", "Feb"],
      series: [{ label: "Sales", values: [2, 6] }, { label: "Refunds", values: [-1, -3] }],
      stacked: true,
      height: 136,
    }),
    createElement("output", null, activation),
    createElement(
      "div",
      {
        "data-theme": "dark",
        "data-suna-theme": "dark",
        "data-surface": "dark",
        style: {
          background: "var(--suna-color-surface-default)",
          color: "var(--suna-color-foreground-primary)",
        },
      },
      createElement(Button, { className: "suna-button" }, "Scoped"),
    ),
  );
}
