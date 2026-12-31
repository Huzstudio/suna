import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { test } from "node:test";
import { createElement as h } from "react";
import {
  Amount,
  Calendar,
  CodeBlock,
  DatePicker,
  DateRangePicker,
  PaymentMethod,
  PaymentStatus,
  TransactionId,
  TransactionStatus,
  Combobox,
  CopyButton,
  DataTable,
  Dialog,
  Drawer,
  FileDropzone,
  MultiSelect,
  PasswordInput,
  PhoneInput,
  SunaLocaleProvider,
  TimePicker,
} from "@huzstudio/suna-ui";
import { mount } from "./client.mjs";

const { renderToStaticMarkup: html } = createRequire(
  new URL("../../suna-themes/package.json", import.meta.url),
)("react-dom/server");
const tr = (...children) => h(SunaLocaleProvider, { locale: "tr-TR" }, ...children);
const options = [
  { value: "34", label: "İstanbul" },
  { value: "32", label: "Isparta" },
];

test("native controls retain editable phone numbers, wall time, and browser file semantics", () => {
  const form = html(
    h(
      "form",
      null,
      h(PhoneInput, { name: "phone", defaultValue: "+90 555" }),
      h(TimePicker, { name: "start", min: "08:00", step: 900, defaultValue: "09:15" }),
      h(FileDropzone, { label: "Belge ekle", accept: ".pdf", multiple: true, required: true }),
    ),
  );
  for (const part of [
    'type="tel"',
    'autoComplete="tel"',
    'value="+90 555"',
    'type="time"',
    'step="900"',
    'min="08:00"',
    'value="09:15"',
    "Belge ekle",
    'type="file"',
    'multiple=""',
    'accept=".pdf"',
    'required=""',
  ])
    assert.ok(form.includes(part), part);
});

test("MultiSelect returns selected values in option order and forwards the native event", () => {
  const calls = [];
  const control = MultiSelect({
    options,
    defaultValue: ["32"],
    name: "city",
    onChange: (e) => calls.push(e.type),
    onValueChange: (v) => calls.push(v),
  });
  assert.match(html(control), /value="32" selected=""/);
  control.props.onChange({
    type: "change",
    currentTarget: { selectedOptions: [{ index: 0 }, { index: 1 }] },
  });
  control.props.onChange({ type: "change", currentTarget: { selectedOptions: [] } });
  assert.deepEqual(calls, ["change", ["34", "32"], "change", []]);
  assert.match(
    html(h(MultiSelect, { options, value: ["34"], disabled: true, invalid: true })),
    /aria-invalid="true"/,
  );
});

test("locale scopes nest and explicit accessible labels win", () => {
  const content = html(
    tr(
      h(PasswordInput),
      h(PasswordInput, { showPasswordLabel: "Göster" }),
      h(CopyButton, { value: "abc" }),
      h(Calendar, { locale: "tr-TR", month: "2026-01", "aria-label": "Tarih" }),
      h(SunaLocaleProvider, { locale: "en" }, h(PasswordInput)),
    ),
  );
  for (const label of [
    "Şifreyi göster",
    "Göster",
    "Panoya kopyala",
    "Kopyala",
    "Önceki ay",
    "Sonraki ay",
    "Show password",
  ])
    assert.ok(content.includes(label), label);
});

test("Turkish search distinguishes dotted and dotless I", async (t) => {
  const ui = await mount(tr(h(Combobox, { options, inlineResults: true, "aria-label": "Şehir" })));
  t.after(() => ui.unmount());
  const input = ui.get('[role="combobox"]');
  for (const [query, expected] of [
    ["is", "İstanbul"],
    ["ıs", "Isparta"],
  ]) {
    await ui.input(input, query);
    assert.deepEqual(
      ui.all('[role="option"]').map((node) => node.textContent),
      [expected],
    );
    assert.equal(ui.get('[role="status"]').textContent, "1 sonuç bulundu.");
  }
});

test("server sorting requests the next direction without sorting a partial page", async (t) => {
  const changes = [];
  const props = {
    data: ["Z", "A"],
    columns: [
      {
        id: "city",
        header: "Şehir",
        cell: (x) => x,
        sort: { value: () => assert.fail("client sorting") },
      },
    ],
    getRowId: (x) => x,
    caption: "Şehirler",
    scrollLabel: "Liste",
    sortingMode: "server",
    sort: { columnId: "city", direction: "ascending" },
    onSortChange: (sort) => changes.push(sort),
    selectable: true,
  };
  const ui = await mount(tr(h(DataTable, props)));
  t.after(() => ui.unmount());
  const button = ui.get("th button");
  assert.equal(button.getAttribute("aria-label"), "Şehir sütununu azalan sırada göster");
  await ui.click(button);
  assert.match(ui.get('[data-slot="announcement"]').textContent, /azalan sıralama istendi/);
  assert.deepEqual(changes, [{ columnId: "city", direction: "descending" }]);
  assert.deepEqual(
    ui.all("tbody tr").map((row) => row.textContent),
    ["Z", "A"],
  );
  await ui.click(ui.get('tbody input[type="checkbox"]'));
  assert.equal(ui.get('[data-slot="announcement"]').textContent, "1 satır seçildi");
  assert.match(html(tr(h(DataTable, { ...props, data: [] }))), /Kayıt bulunamadı/);
});

const gridProps = {
  columns: [
    { id: "city", header: "Şehir", cell: (r) => r.label, filter: { value: (r) => r.label } },
    {
      id: "code",
      header: "Kod",
      cell: (r) => r.value,
      filter: { value: (r) => r.value, matches: (value, q) => value === q },
    },
  ],
  data: options,
  caption: "Şehirler",
  scrollLabel: "Liste",
  getRowId: (r) => r.value,
  columnChooser: true,
  pinFirstColumn: true,
};
test("column filters compose, preserve offscreen selections and clear together", async (t) => {
  const changes = [];
  const ui = await mount(
    tr(
      h(DataTable, {
        ...gridProps,
        selectable: true,
        defaultSelectedRowIds: ["32"],
        onSelectedRowIdsChange: (v) => changes.push(v),
      }),
    ),
  );
  t.after(() => ui.unmount());
  const [city, code] = ui.all('input[type="search"]');
  await ui.input(city, "is");
  assert.deepEqual(
    ui.all("tbody tr").map((node) => node.textContent),
    ["İstanbul34"],
  );
  await ui.click(ui.get('thead input[type="checkbox"]'));
  assert.deepEqual(changes, [["32", "34"]]);
  await ui.input(code, "3");
  assert.equal(ui.get("tbody").textContent, "Kayıt bulunamadı");
  await ui.click(ui.get('[data-slot="table-tools"] button'));
  assert.equal(ui.all("tbody tr").length, 2);
  assert.equal(city.value, "");
});
test("hiding a column moves the pin and keeps the final visible column", async (t) => {
  const changes = [];
  const ui = await mount(
    tr(h(DataTable, { ...gridProps, onHiddenColumnIdsChange: (v) => changes.push(v) })),
  );
  t.after(() => ui.unmount());
  const [city, code] = ui.all("details input");
  await ui.click(city);
  assert.deepEqual(changes, [["city"]]);
  assert.ok(code.hasAttribute("disabled"));
  assert.equal(ui.get("th[data-pinned]").textContent, "Kod");
  assert.deepEqual(
    ui.all("tbody td").map((n) => n.textContent),
    ["34", "32"],
  );
  await ui.click(city);
  assert.equal(ui.all("th").length, 2);
  const fallback = html(
    h(DataTable, { ...gridProps, hiddenColumnIds: ["city", "code"], data: [] }),
  );
  assert.match(fallback, /colSpan="1"/i);
});
test("server filters and controlled column settings only emit requests", async (t) => {
  const changes = [];
  const ui = await mount(
    h(DataTable, {
      ...gridProps,
      filteringMode: "server",
      filters: { city: "unknown" },
      hiddenColumnIds: ["code"],
      onFiltersChange: (next) => changes.push(next),
      onHiddenColumnIdsChange: (next) => changes.push(next),
    }),
  );
  t.after(() => ui.unmount());
  await ui.input(ui.get('input[type="search"]'), "is");
  await ui.click(ui.all("details input")[1]);
  assert.deepEqual(changes, [{ city: "is" }, []]);
  assert.equal(ui.all("tbody tr").length, 2);
  assert.equal(ui.all("th").length, 1);
});

test("Dialog and Drawer inherit the close action and allow custom labels", () => {
  for (const component of [Dialog, Drawer]) {
    const props = { defaultOpen: true, title: "Ayarlar" };
    assert.match(html(tr(h(component, props))), /aria-label="Kapat"/);
    assert.match(html(tr(h(component, { ...props, closeLabel: "Vazgeç" }))), /aria-label="Vazgeç"/);
  }
});

test("Turkish financial defaults translate only known states and respect overrides", () => {
  const output = html(
    tr(
      h(PaymentStatus, { status: "partially_refunded" }),
      h(TransactionStatus, { status: "Unknown" }),
      h(TransactionStatus, { status: "Pending", label: "Sırada" }),
      h(PaymentStatus, { status: "ProviderReview" }),
      h(PaymentStatus, { status: "" }),
      h(TransactionStatus, { status: " " }),
      h(TransactionId, { value: "ABC", copyable: true }),
      h(PaymentMethod, { brand: "Visa", expiryYear: 2031, expiryMonth: 9 }),
      h(Amount, { amountMinor: "", locale: "tr-TR", currency: "TRY", exponent: 2 }),
    ),
  );
  for (const text of [
    "Kısmen iade edildi",
    "Sonuç bilinmiyor",
    "Sırada",
    "Provider Review",
    "Durum bilinmiyor",
    "İşlem kimliğini kopyala",
    "Son kullanma tarihi 09/2031",
    "Tutar kullanılamıyor",
  ])
    assert.ok(output.includes(text), text);
  assert.doesNotMatch(output, /Bekliyor/);
});
test("date controls and code examples use Turkish defaults and preserve supplied labels", () => {
  const output = html(
    tr(
      h(DatePicker, { locale: "tr-TR" }),
      h(DateRangePicker, { locale: "tr-TR", startLabel: "İlk gün" }),
      h(CodeBlock, { filename: "demo.ts", code: "const x = 1;" }),
    ),
  );
  for (const text of [
    'aria-label="Tarih"',
    "Takvimi aç",
    "İlk gün",
    "Bitiş tarihi",
    "Kod örneği: demo.ts",
  ])
    assert.ok(output.includes(text), text);
});

test("MultiSelect rows preserve other choices, skip disabled options and follow form resets", async (t) => {
  const changes = [];
  const ui = await mount(
    h(
      "form",
      null,
      h(MultiSelect, {
        options: [...options, { value: "06", label: "Ankara", disabled: true }],
        defaultValue: ["32"],
        onValueChange: (values) => changes.push(values),
      }),
    ),
  );
  t.after(ui.unmount);
  const field = ui.get("select");
  field.form = ui.get("form");
  const [first, second, disabled] = ui.all(".suna-select__row");
  const marked = () => ui.all(".suna-select__row[data-selected]").map((row) => row.textContent);
  assert.deepEqual(marked(), ["Isparta"]);
  await ui.click(first);
  assert.deepEqual(marked(), ["İstanbul", "Isparta"]);
  await ui.click(second);
  await ui.click(disabled);
  assert.deepEqual(changes, [["34", "32"], ["34"]]);
  assert.deepEqual(marked(), ["İstanbul"]);
  for (const option of field.options) option.selected = option.defaultSelected;
  await ui.fire(field.form, "reset");
  assert.deepEqual(marked(), ["Isparta"]);
});
