import { createRequire } from "node:module";
import { readFile } from "node:fs/promises";
import { createElement as h } from "react";
import {
  Amount,
  DataTable,
  FileDropzone,
  MultiSelect,
  PhoneInput,
  TimePicker,
} from "@huzstudio/suna-ui";

const requireThemes = createRequire(new URL("../../suna-themes/package.json", import.meta.url));

const { renderToStaticMarkup } = requireThemes("react-dom/server");
export const form = renderToStaticMarkup(
  h(
    "form",
    null,
    h(PhoneInput, {
      name: "phone",
      placeholder: "+90 555 010 00 00",
      "aria-label": "Telefon",
      fullWidth: true,
    }),
    h(TimePicker, {
      name: "start",
      defaultValue: "09:15",
      "aria-label": "Saat",
      min: "09:00",
      step: 900,
      fullWidth: true,
    }),
    h(MultiSelect, {
      name: "cities",
      "aria-label": "Şehirler",
      options: [
        { value: "34", label: "İstanbul" },
        { value: "32", label: "Isparta" },
        { value: "06", label: "Ankara" },
        { value: "35", label: "İzmir" },
      ],
      defaultValue: ["32"],
    }),
    h(FileDropzone, { label: "Dosya seçin", name: "files", required: true }),
  ),
);
export const table = renderToStaticMarkup(
  h(DataTable, {
    caption: "Transactions",
    scrollLabel: "Transactions",
    getRowId: (id) => id,
    data: ["ABC"],
    columnChooser: true,
    pinFirstColumn: true,
    columns: [
      { id: "id", header: "ID", cell: (id) => id, filter: { value: (id) => id } },
      { id: "note", header: "Note", cell: () => h("div", { style: { width: 440 } }, "Example") },
      {
        id: "total",
        header: "Total",
        cell: () =>
          h(Amount, {
            amountMinor: "900719925474099301",
            currency: "TRY",
            exponent: 2,
            locale: "tr-TR",
          }),
      },
    ],
  }),
);
export const styles = await Promise.all(
  [
    "@huzstudio/suna-tokens/tokens.css",
    "@huzstudio/suna-themes/css",
    "@huzstudio/suna-ui/styles.css",
  ].map((id) =>
    readFile(
      id.includes("suna-tokens") ? requireThemes.resolve(id) : new URL(import.meta.resolve(id)),
      "utf8",
    ),
  ),
);

// Exercise the interactive rows as well as the static, no-JS fallback.
export async function mountCities(page) {
  const { build } = createRequire(new URL("../../suna-tokens/package.json", import.meta.url))(
    "esbuild",
  );
  const result = await build({
    stdin: {
      resolveDir: import.meta.dirname,
      contents: `
        import { createRoot } from "react-dom/client";
        import { createElement } from "react";
        import { MultiSelect } from "@huzstudio/suna-ui/select";
        const field = document.querySelector('select[name="cities"]');
        const host = document.createElement("div");
        field.parentElement.replaceWith(host);
        const props = {
          name: field.name,
          "aria-label": field.getAttribute("aria-label"),
          defaultValue: Array.from(field.selectedOptions, o => o.value),
          options: Array.from(field.options, o => ({value:o.value, label:o.label, disabled:o.disabled})),
          onValueChange: values => host.dataset.values = values.join(",")
        };
        createRoot(host).render(createElement(MultiSelect, props));
      `,
    },
    bundle: true,
    write: false,
  });
  await page.addScriptTag({ content: result.outputFiles[0].text });
  await page.locator(".suna-select__rows").waitFor();
}
