# Suna UI

`@huzstudio/suna-ui` is a React 19 ESM package with native HTML controls, TypeScript declarations and explicit CSS. Install matching React and React DOM 19.3.1 or later within the React 19 major version. Overlay portals use React DOM.

```tsx
import { Button, IconButton, Separator, Text } from "@huzstudio/suna-ui";
import { AddIcon, SettingsIcon } from "@huzstudio/suna-icons";
import "@huzstudio/suna-tokens/tokens.css";
import "@huzstudio/suna-themes/css";
import "@huzstudio/suna-ui/styles.css";

<Button leadingIcon={<AddIcon />}>Create item</Button>;
<IconButton icon={<SettingsIcon />} aria-label="Settings" />;
<Text as="p" size="md">
  Supporting copy
</Text>;
<Separator />;
```

All 90 mandatory components are available as named imports from `@huzstudio/suna-ui`. For a single component, use its registry ID, for example `import { Dialog } from "@huzstudio/suna-ui/dialog"` and `import "@huzstudio/suna-ui/dialog.css"`. Each CSS entry includes the required component styles. Use `@huzstudio/suna-ui/styles.css` for the full set. The enclosing Suna theme scope supplies the theme.

Both controls support primary, secondary, outline, ghost and destructive variants and sm, md, lg and xl sizes. The defaults are primary, md and HTML type button. Native props, submit/reset types, click handlers, `className`, `style` and React 19 element refs pass through. Button supports children, decorative leading and trailing icons and `fullWidth`. IconButton stays square and requires a meaningful `aria-label` or a valid `aria-labelledby` reference. Use non-interactive content for icon slots.

Loading is controlled. It visually hides the original content, preserves its layout and accessible name, and shows a decorative centered static indicator. The busy control retains focus and cancels button click activation and its native default action. Explicit disabled uses the native disabled state and takes precedence. Protect direct form submission and payment idempotency in the application.

Button and IconButton use a client boundary for click guards. Text and Separator remain static server-compatible components. All four render to HTML during SSR, and granular Text/Separator imports do not import the action components. Supply event handlers and interactive refs from a client component. Use native focus visibility and retain a visible adjacent focus area.

`Text` maps `md` to canonical Body/MD; its complete token contract and truncation rules are in the [Text specification](specifications/suna-ui-text.md). `Separator` keeps the canonical one-pixel divider widths. Decorative dividers use their variant border colors. Non-decorative dividers use the interactive border color for contrast on the built-in neutral surfaces. See the [Separator specification](specifications/suna-ui-separator.md) for its geometry and semantics. The [registry](registry/components.json) tracks implementation and acceptance separately. See the [Batch 01A decisions](audit/batch-01a/OWNER_DECISIONS.md) for the canonical Button replacement and centered loading composition and [Batch 01B interpretations](audit/batch-01b/OWNER_DECISIONS.md) for Text and Separator.

## Forms and language in the 0.2.0 release candidate

Use the root exports with the existing aggregate stylesheet or import the controls and CSS from their individual modules. PhoneInput and TimePicker share `/input`, MultiSelect uses `/select`, and FileDropzone uses `/file-input`.

```tsx
import {
  FileDropzone,
  MultiSelect,
  PasswordInput,
  PhoneInput,
  SunaLocaleProvider,
  TimePicker,
} from "@huzstudio/suna-ui";

export function Preferences() {
  return (
    <SunaLocaleProvider locale="tr-TR">
      <form lang="tr">
        <label>
          Telefon <PhoneInput name="phone" />
        </label>
        <label>
          Saat <TimePicker name="start" min="09:00" max="18:00" step={900} />
        </label>
        <label>
          Şehirler
          <MultiSelect
            name="cities"
            defaultValue={["34"]}
            options={[
              { value: "34", label: "İstanbul" },
              { value: "32", label: "Isparta" },
            ]}
          />
        </label>
        <FileDropzone label="Belgeleri seçin veya aşağıya bırakın" name="files" multiple />
        <label>
          Şifre <PasswordInput name="password" />
        </label>
      </form>
    </SunaLocaleProvider>
  );
}
```

Read multiple selections with `formData.getAll("cities")`. PhoneInput preserves raw telephone text. TimePicker uses native time strings and a step in seconds. FileDropzone uses the browser's native file input and accepts drops where supported. The application handles file validation and uploads.

SunaLocaleProvider supplies English or Turkish messages to Calendar, DatePicker, DateRangePicker, Combobox, Command, CopyButton, DataTable, PasswordInput, Dialog, Drawer, CodeBlock, PaymentMethod, PaymentStatus, TransactionId and TransactionStatus. Explicit labels take precedence. Without a provider messages default to English. Set the document language separately and supply the formatting locale on date and amount controls. Unrecognized financial statuses preserve the application text. Browser-owned controls use browser language settings.

For paginated data, set `sortingMode="server"` on DataTable and pass the committed `sort` (or `null` initially). Fetch the new page in `onSortChange` and update `data` and `sort` together on success. Keep the column sort configuration to enable header controls. Server mode skips local comparison. Client sorting remains the default.

### Filtering and choosing columns

```tsx
<DataTable
  caption="Orders"
  scrollLabel="Orders by city"
  data={[
    { id: "A1", city: "İstanbul" },
    { id: "B2", city: "Isparta" },
  ]}
  getRowId={(row) => row.id}
  locale="tr-TR"
  columnChooser
  pinFirstColumn
  columns={[
    { id: "id", header: "ID", cell: (row) => row.id, hideable: false },
    {
      id: "city",
      header: "City",
      cell: (row) => row.city,
      filter: { value: (row) => row.city },
    },
  ]}
/>
```

All nonempty filters must match. By default each filter does a locale-aware substring search. Override a column's `filter.matches(value, query)` for exact matches or other comparisons. Hiding a column preserves its filter and selection only changes for visible rows when using the header checkbox. The chooser keeps at least one data column visible.

Pass `filters` and `onFiltersChange` for controlled queries keyed by column ID. With `filteringMode="server"`, fetch the filtered rows in the application. Use `hiddenColumnIds` with `onHiddenColumnIdsChange` to persist preferences. Uncontrolled tables accept `defaultFilters` and `defaultHiddenColumnIds`.

### Exact currency input

```tsx
<CurrencyInput currency="TRY" locale="tr-TR" onMinorValueChange={setMinorUnits} />
```

The optional callback receives a signed integer string or `null` for incomplete, empty or invalid edits. For example, `12,50` produces `"1250"` in Turkish. The existing `onValueChange` and native form submission keep the raw text. Pass the parsing locale explicitly. It defaults to `en-US`. Import `parseCurrencyInput` from `@huzstudio/suna-ui/currency-input` to parse initial values or validate on submit. Use ASCII digits without grouping. Precision is zero digits for JPY, two for TRY, USD and EUR, and three for KWD. Other currencies and excess precision return `null`.
