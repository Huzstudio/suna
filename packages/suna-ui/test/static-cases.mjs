import { createElement as h } from "react";
import * as accordion from "../dist/accordion.js";
import * as alert from "../dist/alert.js";
import * as aspect_ratio from "../dist/aspect-ratio.js";
import * as avatar from "../dist/avatar.js";
import * as badge from "../dist/badge.js";
import * as banner from "../dist/banner.js";
import * as box from "../dist/box.js";
import * as button_group from "../dist/button-group.js";
import * as caption from "../dist/caption.js";
import * as card from "../dist/card.js";
import * as checkbox from "../dist/checkbox.js";
import * as code from "../dist/code.js";
import * as container from "../dist/container.js";
import * as description_list from "../dist/description-list.js";
import * as emphasis from "../dist/emphasis.js";
import * as empty_state from "../dist/empty-state.js";
import * as error_state from "../dist/error-state.js";
import * as fieldset from "../dist/fieldset.js";
import * as file_input from "../dist/file-input.js";
import * as form_description from "../dist/form-description.js";
import * as form_message from "../dist/form-message.js";
import * as grid from "../dist/grid.js";
import * as heading from "../dist/heading.js";
import * as inline from "../dist/inline.js";
import * as input from "../dist/input.js";
import * as input_group from "../dist/input-group.js";
import * as label from "../dist/label.js";
import * as link from "../dist/link.js";
import * as list from "../dist/list.js";
import * as progress from "../dist/progress.js";
import * as radio from "../dist/radio.js";
import * as result from "../dist/result.js";
import * as scroll_area from "../dist/scroll-area.js";
import * as select from "../dist/select.js";
import * as skeleton from "../dist/skeleton.js";
import * as slider from "../dist/slider.js";
import * as spacer from "../dist/spacer.js";
import * as spinner from "../dist/spinner.js";
import * as stack from "../dist/stack.js";
import * as statistic from "../dist/statistic.js";
import * as stepper from "../dist/stepper.js";
import * as strong from "../dist/strong.js";
import * as switchModule from "../dist/switch.js";
import * as table from "../dist/table.js";
import * as tag from "../dist/tag.js";
import * as textarea from "../dist/textarea.js";
import * as toggle from "../dist/toggle.js";

const expectedIds = [
  "accordion",
  "alert",
  "aspect-ratio",
  "avatar",
  "badge",
  "banner",
  "box",
  "button-group",
  "caption",
  "card",
  "checkbox",
  "code",
  "container",
  "description-list",
  "emphasis",
  "empty-state",
  "error-state",
  "fieldset",
  "file-input",
  "form-description",
  "form-message",
  "grid",
  "heading",
  "inline",
  "input",
  "input-group",
  "label",
  "link",
  "list",
  "progress",
  "radio",
  "result",
  "scroll-area",
  "select",
  "skeleton",
  "slider",
  "spacer",
  "spinner",
  "stack",
  "statistic",
  "stepper",
  "strong",
  "switch",
  "table",
  "tag",
  "textarea",
  "toggle",
];

const modules = {
  "accordion": accordion,
  "alert": alert,
  "aspect-ratio": aspect_ratio,
  "avatar": avatar,
  "badge": badge,
  "banner": banner,
  "box": box,
  "button-group": button_group,
  "caption": caption,
  "card": card,
  "checkbox": checkbox,
  "code": code,
  "container": container,
  "description-list": description_list,
  "emphasis": emphasis,
  "empty-state": empty_state,
  "error-state": error_state,
  "fieldset": fieldset,
  "file-input": file_input,
  "form-description": form_description,
  "form-message": form_message,
  "grid": grid,
  "heading": heading,
  "inline": inline,
  "input": input,
  "input-group": input_group,
  "label": label,
  "link": link,
  "list": list,
  "progress": progress,
  "radio": radio,
  "result": result,
  "scroll-area": scroll_area,
  "select": select,
  "skeleton": skeleton,
  "slider": slider,
  "spacer": spacer,
  "spinner": spinner,
  "stack": stack,
  "statistic": statistic,
  "stepper": stepper,
  "strong": strong,
  "switch": switchModule,
  "table": table,
  "tag": tag,
  "textarea": textarea,
  "toggle": toggle,
};
const icon = h("svg", { viewBox: "0 0 24 24" }, h("circle", { cx: 12, cy: 12, r: 8 }));
const { Accordion, AccordionItem } = modules.accordion;
const { ButtonGroup, ButtonGroupItem } = modules["button-group"];
const { DescriptionList, DescriptionListItem } = modules["description-list"];
const { Fieldset } = modules.fieldset;
const { InputGroup } = modules["input-group"];
const { List, ListItem } = modules.list;
const { Table, TableCell, TableHeaderCell } = modules.table;

const cases = [
  [
    "accordion",
    h(Accordion, null, h(AccordionItem, { value: "one", label: "First step" }, "Details")),
  ],
  ["alert", h(modules.alert.Alert, { title: "Saved", leadingIcon: icon }, "Changes are saved")],
  ["aspect-ratio", h(modules["aspect-ratio"].AspectRatio, { ratio: 16 / 9 }, "Preview")],
  ["avatar", h(modules.avatar.Avatar, { alt: "Ada Lovelace", initials: "AL" })],
  ["badge", h(modules.badge.Badge, null, "Active")],
  ["banner", h(modules.banner.Banner, { leadingIcon: icon }, "Scheduled maintenance")],
  ["box", h(modules.box.Box, null, "Content")],
  [
    "button-group",
    h(
      ButtonGroup,
      { "aria-label": "Document actions" },
      h(ButtonGroupItem, null, "Save"),
      h(ButtonGroupItem, null, "Cancel"),
    ),
  ],
  ["caption", h(modules.caption.Caption, { as: "p" }, "Supporting copy")],
  ["card", h(modules.card.Card, { header: "Details" }, "Content")],
  ["checkbox", h(modules.checkbox.Checkbox, { label: "Agree to the terms" })],
  ["code", h(modules.code.Code, null, "const value = 1;")],
  ["container", h(modules.container.Container, { maxWidth: "md" }, "Page content")],
  [
    "description-list",
    h(DescriptionList, null, h(DescriptionListItem, { term: "Status" }, "Ready")),
  ],
  ["emphasis", h(modules.emphasis.Emphasis, null, "Important")],
  [
    "empty-state",
    h(modules["empty-state"].EmptyState, {
      title: "No records",
      description: "Create a record to begin.",
    }),
  ],
  [
    "error-state",
    h(modules["error-state"].ErrorState, {
      title: "Could not load",
      description: "Try again later.",
      icon,
    }),
  ],
  [
    "fieldset",
    h(Fieldset, { legend: "Contact" }, h("label", null, "Email", h("input", { type: "email" }))),
  ],
  ["file-input", h(modules["file-input"].FileInput, { "aria-label": "Upload document" })],
  [
    "form-description",
    h(modules["form-description"].FormDescription, null, "Use the legal business name."),
  ],
  [
    "form-message",
    h(modules["form-message"].FormMessage, { id: "message" }, "The value is valid."),
  ],
  ["grid", h(modules.grid.Grid, { columns: 2 }, h("span", null, "A"), h("span", null, "B"))],
  ["heading", h(modules.heading.Heading, { as: "h2" }, "Account details")],
  [
    "inline",
    h(modules.inline.Inline, null, h("span", null, "Primary"), h("span", null, "Secondary")),
  ],
  ["input", h(modules.input.Input, { "aria-label": "Search" })],
  [
    "input-group",
    h(InputGroup, { startAdornment: "$" }, h(modules.input.Input, { "aria-label": "Amount" })),
  ],
  [
    "label",
    h(modules.label.Label, { htmlFor: "named-input" }, "Name", h("input", { id: "named-input" })),
  ],
  ["link", h(modules.link.Link, { href: "#details" }, "View details")],
  ["list", h(List, null, h(ListItem, null, "First item"), h(ListItem, null, "Second item"))],
  ["progress", h(modules.progress.Progress, { label: "Uploading", value: 40 })],
  ["radio", h(modules.radio.Radio, { label: "Monthly plan", name: "billing", value: "monthly" })],
  [
    "result",
    h(modules.result.Result, { title: "Complete", summary: "The transfer is complete.", icon }),
  ],
  [
    "scroll-area",
    h(modules["scroll-area"].ScrollArea, { "aria-label": "Recent activity" }, "Recent activity"),
  ],
  [
    "select",
    h(modules.select.Select, {
      "aria-label": "Billing cycle",
      options: [{ value: "monthly", label: "Monthly" }],
    }),
  ],
  ["skeleton", h(modules.skeleton.Skeleton, { variant: "text" })],
  [
    "slider",
    h(modules.slider.Slider, { "aria-label": "Volume", min: 0, max: 10, defaultValue: 5 }),
  ],
  ["spacer", h(modules.spacer.Spacer, { axis: "inline" })],
  ["spinner", h(modules.spinner.Spinner, { decorative: true })],
  ["stack", h(modules.stack.Stack, null, h("span", null, "First"), h("span", null, "Second"))],
  ["statistic", h(modules.statistic.Statistic, { label: "Available balance", value: "$125.00" })],
  [
    "stepper",
    h(modules.stepper.Stepper, {
      steps: [
        { id: "review", title: "Review", completed: true },
        { id: "confirm", title: "Confirm" },
      ],
      currentStepId: "confirm",
      statusLabels: { completed: "Complete", current: "Current", upcoming: "Upcoming" },
    }),
  ],
  ["strong", h(modules.strong.Strong, null, "Required")],
  ["switch", h(modules.switch.Switch, { label: "Email notifications" })],
  [
    "table",
    h(
      Table,
      { scrollLabel: "Recent payments" },
      h("caption", null, "Recent payments"),
      h(
        "thead",
        null,
        h("tr", null, h(TableHeaderCell, null, "Reference"), h(TableHeaderCell, null, "Status")),
      ),
      h("tbody", null, h("tr", null, h(TableCell, null, "p-001"), h(TableCell, null, "Paid"))),
    ),
  ],
  ["tag", h(modules.tag.Tag, null, "Subscription")],
  ["textarea", h(modules.textarea.Textarea, { "aria-label": "Description", rows: 2 })],
  ["toggle", h(modules.toggle.Toggle, null, "Pin")],
];

export { cases, expectedIds };
