import assert from "node:assert/strict";
import { test } from "node:test";
import { createCollectionStore } from "../../../dist/primitives/collection/index.js";

test("Collection keeps a stable ordered snapshot with item metadata", () => {
  const store = createCollectionStore();
  const laterRef = { current: null };
  const earlierRef = { current: null };

  store.register({ id: "later", disabled: true, textValue: "Second", ref: laterRef, order: 2 });
  store.register({ id: "earlier", disabled: false, textValue: "First", ref: earlierRef, order: 1 });

  const snapshot = store.getSnapshot();
  assert.deepEqual(
    snapshot.map(({ id }) => id),
    ["earlier", "later"],
  );
  assert.equal(snapshot[1].disabled, true);
  assert.equal(snapshot[1].textValue, "Second");
  assert.equal(snapshot[1].ref, laterRef);
  assert.equal(store.getSnapshot(), snapshot);
});

test("Collection rejects missing and duplicate stable IDs", () => {
  const store = createCollectionStore();
  const item = { id: "same", disabled: false, ref: { current: null }, order: 0 };

  assert.throws(() => store.register({ ...item, id: "" }), /Collection item IDs must be non-empty/);
  store.register(item);
  assert.throws(() => store.register({ ...item }), /Duplicate collection item ID: same/);
});

test("Collection publishes registration changes and cleans up unmounted items", () => {
  const store = createCollectionStore();
  let notifications = 0;
  const unsubscribe = store.subscribe(() => notifications++);
  const remove = store.register({ id: "item", disabled: false, ref: { current: null }, order: 0 });

  assert.equal(notifications, 1);
  assert.deepEqual(
    store.getSnapshot().map(({ id }) => id),
    ["item"],
  );
  remove();
  remove();
  assert.equal(notifications, 2);
  assert.deepEqual(store.getSnapshot(), []);
  unsubscribe();
});
