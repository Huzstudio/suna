import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { test } from "node:test";
import { createElement as h } from "react";
import { Toast } from "../dist/toast.js";

const requireThemesTool = createRequire(new URL("../../suna-themes/package.json", import.meta.url));
const { renderToStaticMarkup } = requireThemesTool("react-dom/server");

test("Toast announces caller-selected urgency and keeps content and actions separate", () => {
  const html = renderToStaticMarkup(
    h(
      Toast,
      {
        title: "Payment accepted",
        variant: "success",
        announcement: "polite",
        leadingIcon: h("svg"),
        dismiss: { label: "Dismiss notification", onDismiss() {} },
      },
      "Your sandbox payment was accepted.",
    ),
  );
  assert.match(html, /data-suna-component="toast" data-variant="success" data-size="md"/);
  assert.match(html, /data-slot="icon" aria-hidden="true" inert=""/);
  assert.match(html, /data-slot="content" role="status" aria-live="polite" aria-atomic="true"/);
  assert.match(html, /Payment accepted/);
  assert.match(html, /Your sandbox payment was accepted\./);
  assert.match(html, /data-slot="dismiss" aria-label="Dismiss notification"/);
});

test("Toast supports assertive announcements and can opt out of live announcements", () => {
  const assertive = renderToStaticMarkup(
    h(Toast, { announcement: "assertive" }, "Needs attention"),
  );
  assert.match(assertive, /role="alert" aria-live="assertive" aria-atomic="true"/);
  const passive = renderToStaticMarkup(h(Toast, { announcement: "off" }, "Quiet message"));
  assert.match(passive, /aria-live="off"/);
  assert.doesNotMatch(passive, /role="status"|aria-atomic=/);
});

test("Toast delegates dismissal and lifetime to its host without a timer", () => {
  let dismissed = 0;
  const tree = Toast({
    dismiss: {
      label: "Close",
      onDismiss: () => {
        dismissed += 1;
      },
    },
    children: "Saved",
  });
  const action = tree.props.children[1];
  action.props.children.find((child) => child?.props["data-slot"] === "dismiss").props.onClick();
  assert.equal(dismissed, 1);
  assert.doesNotMatch(renderToStaticMarkup(h(Toast, null, "Persistent")), /setTimeout|duration/);
});

test("Toast rejects an unlabeled dismiss action", () => {
  assert.throws(
    () => Toast({ dismiss: { label: " ", onDismiss() {} }, children: "Saved" }),
    /accessible label/,
  );
});
