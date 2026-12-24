import { createElement as h } from "react";
import { RadioGroup } from "../dist/radio-group.js";
import { NumberInput } from "../dist/number-input.js";
import { PasswordInput } from "../dist/password-input.js";
import { SearchInput } from "../dist/search-input.js";
import { OTPInput } from "../dist/otp-input.js";
import { Field } from "../dist/field.js";
import { AvatarGroup } from "../dist/avatar-group.js";
import { Timeline } from "../dist/timeline.js";
import { CodeBlock } from "../dist/code-block.js";
import { CopyButton } from "../dist/copy-button.js";
import { Toast } from "../dist/toast.js";
import { Dialog } from "../dist/dialog.js";
import { AlertDialog } from "../dist/alert-dialog.js";
import { Drawer } from "../dist/drawer.js";
import { Popover } from "../dist/popover.js";
import { Tooltip } from "../dist/tooltip.js";
import { DropdownMenu } from "../dist/dropdown-menu.js";
import { ContextMenu } from "../dist/context-menu.js";
import { HoverCard } from "../dist/hover-card.js";
import { Tabs } from "../dist/tabs.js";
import { Breadcrumb } from "../dist/breadcrumb.js";
import { Pagination } from "../dist/pagination.js";
import { Sidebar } from "../dist/sidebar.js";
import { NavigationMenu } from "../dist/navigation-menu.js";
import { SegmentedControl } from "../dist/segmented-control.js";
import { Combobox } from "../dist/combobox.js";
import { Command } from "../dist/command.js";
import { Calendar } from "../dist/calendar.js";
import { DatePicker } from "../dist/date-picker.js";
import { DateRangePicker } from "../dist/date-range-picker.js";
import { DataTable } from "../dist/data-table.js";
import { Amount } from "../dist/amount.js";
import { PaymentStatus } from "../dist/payment-status.js";
import { TransactionStatus } from "../dist/transaction-status.js";
import { CurrencyInput } from "../dist/currency-input.js";
import { CurrencySelect } from "../dist/currency-select.js";
import { PaymentMethod } from "../dist/payment-method.js";
import { TransactionId } from "../dist/transaction-id.js";
import { BalanceDisplay } from "../dist/balance-display.js";

const options = [
  { value: "a", label: "First" },
  { value: "b", label: "Next" },
];
const money = { amountMinor: "1234", currency: "USD", exponent: 2, locale: "en-US" };
const dates = { locale: "en-US", openLabel: "Calendar", invalidLabel: "Invalid date" };
const route = { id: "home", label: "Home", href: "#home", current: true };
const trigger = h("button", { type: "button" }, "Details");
const menu = {
  label: "Actions",
  items: [
    { id: "save", label: "Save" },
    { id: "more", label: "More" },
  ],
  onSelect: () => {},
};
const icon = h(
  "svg",
  { "aria-hidden": true, viewBox: "0 0 20 20" },
  h("circle", { cx: 10, cy: 10, r: 5 }),
);

// A separate mounted root per case keeps native modal inertness, focus and live regions isolated.
export const interactiveCases = {
  "radio-group": h(RadioGroup, { legend: "Plan", name: "plan", options }),
  "number-input": h(NumberInput, { "aria-label": "Count", defaultValue: 2 }),
  "password-input": h(PasswordInput, { "aria-label": "Password" }),
  "search-input": h(SearchInput, {
    searchIcon: icon,
    "aria-label": "Search",
    defaultValue: "Books",
    clearLabel: "Clear",
  }),
  "otp-input": h(OTPInput, { length: 4, "aria-label": "Code" }),
  field: h(Field, { label: "City", description: "Office city" }, h("input")),
  "avatar-group": h(AvatarGroup, {
    label: "Team",
    items: [
      { id: "a", alt: "Ada", initials: "A" },
      { id: "b", alt: "Ben", initials: "B" },
    ],
  }),
  timeline: h(Timeline, {
    label: "History",
    items: [
      { id: "a", title: "Created" },
      { id: "b", title: "Paid" },
    ],
  }),
  "code-block": h(CodeBlock, { code: "x = 2" }),
  "copy-button": h(CopyButton, { value: "Sample", label: "Copy" }),
  toast: h(Toast, { title: "Saved" }, "Changes saved"),
  dialog: h(Dialog, { defaultOpen: true, title: "Details" }, "Summary"),
  "alert-dialog": h(AlertDialog, {
    defaultOpen: true,
    title: "Reset?",
    description: "Clear draft",
    cancelLabel: "Cancel",
    confirmLabel: "Reset",
    onConfirm: () => {},
  }),
  drawer: h(Drawer, { defaultOpen: true, title: "Filters" }, "Date"),
  popover: h(Popover, { trigger, "aria-label": "Details" }, "Summary"),
  tooltip: h(Tooltip, { content: "Open details" }, trigger),
  "dropdown-menu": h(DropdownMenu, menu),
  "context-menu": h(ContextMenu, menu),
  "hover-card": h(HoverCard, { trigger }, "Profile"),
  tabs: h(Tabs, {
    label: "Views",
    tabs: options.map((option) => ({ ...option, panel: option.label + " panel" })),
  }),
  breadcrumb: h(Breadcrumb, {
    label: "Path",
    items: [{ label: "Home", href: "#home" }, { label: "List" }],
  }),
  pagination: h(Pagination, {
    label: "Pages",
    currentPage: 2,
    pageCount: 3,
    getPageHref: (page) => "#page-" + page,
    getPageLabel: (page) => "Page " + page,
    previousLabel: "Back",
    nextLabel: "Next",
  }),
  sidebar: h(Sidebar, { label: "Pages", groups: [{ id: "main", items: [{ ...route, icon }] }] }),
  "navigation-menu": h(NavigationMenu, {
    label: "Routes",
    items: [{ ...route, links: [{ id: "help", label: "Help", href: "#help" }] }],
  }),
  "segmented-control": h(SegmentedControl, { name: "period", legend: "Period", options }),
  combobox: h(Combobox, { options, "aria-label": "Region" }),
  command: h(Command, { defaultOpen: true, items: options }),
  calendar: h(Calendar, { locale: "en-US", defaultValue: "2024-02-29" }),
  "date-picker": h(DatePicker, { ...dates, label: "Day", defaultValue: "2024-02-29" }),
  "date-range-picker": h(DateRangePicker, {
    ...dates,
    startLabel: "Start",
    endLabel: "End",
    incompleteLabel: "Pick end",
    defaultValue: { start: "2024-02-28", end: "2024-03-01" },
  }),
  "data-table": h(DataTable, {
    caption: "Totals",
    scrollLabel: "Totals table",
    columns: [{ id: "name", header: "Name", cell: (row) => row.name }],
    data: [{ id: "a", name: "Ada" }],
    getRowId: (row) => row.id,
  }),
  amount: h(Amount, money),
  "payment-status": h(PaymentStatus, { status: "Captured" }),
  "transaction-status": h(TransactionStatus, { status: "Pending" }),
  "currency-input": h(CurrencyInput, {
    currency: "USD",
    "aria-label": "Amount",
    defaultValue: "12.34",
  }),
  "currency-select": h(CurrencySelect, {
    "aria-label": "Currency",
    options: [
      { value: "USD", label: "USD" },
      { value: "EUR", label: "EUR" },
    ],
  }),
  "payment-method": h(PaymentMethod, { brand: "Card", lastFour: "1234" }),
  "transaction-id": h(TransactionId, { value: "demo-01", label: "ID" }),
  "balance-display": h(BalanceDisplay, { ...money, label: "Balance" }),
};
