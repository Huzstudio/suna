"use client";

import { useEffect, useId, useRef, useState, type ReactNode, type RefObject } from "react";
import { Portal } from "./primitives/portal/index.js";
import { DismissableLayer } from "./primitives/dismissable-layer/index.js";
import { usePositioner } from "./primitives/positioner/index.js";
import {
  CollectionProvider,
  useCollectionItem,
  useCollectionItems,
} from "./primitives/collection/index.js";
import { RovingFocusProvider, useRovingFocusItem } from "./primitives/roving-focus/index.js";

export type MenuItem =
  | { id: string; type: "separator" }
  | {
      id: string;
      label: string;
      disabled?: boolean;
      type?: "action";
      children?: readonly MenuItem[];
    }
  | { id: string; label: string; disabled?: boolean; type: "checkbox" | "radio"; checked: boolean };

export interface MenuProps {
  label: string;
  trigger?: ReactNode;
  items: readonly MenuItem[];
  onSelect: (id: string) => void;
  disabled?: boolean;
  dir?: "ltr" | "rtl";
}

type Origin = { x: number; y: number } | "first" | "last";
interface PanelProps extends MenuProps {
  variant: "dropdown-menu" | "context-menu";
  anchor: RefObject<HTMLElement | null>;
  origin: Origin;
  menuId: string;
  close: (restore: boolean) => void;
  nested?: boolean;
  back?: (restore?: boolean) => void;
}

function Entry({
  item,
  order,
  panel,
}: {
  item: Exclude<MenuItem, { type: "separator" }>;
  order: number;
  panel: PanelProps;
}) {
  const [expanded, setExpanded] = useState(false);
  const childId = useId();
  const focus = useRovingFocusItem<HTMLButtonElement>({
    id: item.id,
    disabled: item.disabled,
    order,
  });
  useCollectionItem({
    id: item.id,
    disabled: item.disabled,
    textValue: item.label,
    ref: focus.ref,
    order,
  });
  const children = "children" in item ? item.children : undefined;
  const checked = "checked" in item ? item.checked : undefined;
  const back = (restore = true) => {
    setExpanded(false);
    if (restore) focus.ref.current?.focus();
  };
  return (
    <>
      <button
        {...focus}
        type="button"
        role={
          item.type === "checkbox"
            ? "menuitemcheckbox"
            : item.type === "radio"
              ? "menuitemradio"
              : "menuitem"
        }
        aria-checked={checked}
        disabled={item.disabled}
        aria-haspopup={children ? "menu" : undefined}
        aria-expanded={children ? expanded : undefined}
        aria-controls={expanded ? childId : undefined}
        onKeyDown={(event) => {
          if (children && event.key === (panel.dir === "rtl" ? "ArrowLeft" : "ArrowRight")) {
            event.preventDefault();
            setExpanded(true);
          } else focus.onKeyDown(event);
        }}
        onPointerMove={(event) => {
          const row = event.currentTarget;
          if (
            event.pointerType === "mouse" &&
            !row.disabled &&
            row.ownerDocument.activeElement !== row
          ) {
            row.focus({ preventScroll: true });
          }
        }}
        onClick={() => {
          if (children) {
            setExpanded(true);
            return;
          }
          panel.close(true);
          panel.onSelect(item.id);
        }}
      >
        {checked && <span aria-hidden="true">✓ </span>}
        {item.label}
        {children && <span aria-hidden="true">{panel.dir === "rtl" ? " ◂" : " ▸"}</span>}
      </button>
      {children && expanded && !item.disabled && (
        <Portal>
          <MenuPanel
            {...panel}
            label={item.label}
            nested
            anchor={focus.ref}
            origin="first"
            items={children}
            menuId={childId}
            back={back}
          />
        </Portal>
      )}
    </>
  );
}

function Rows({ panel }: { panel: PanelProps }) {
  const records = useCollectionItems();
  const query = useRef({ text: "", at: 0 });
  const initialized = useRef(false);
  useEffect(() => {
    const active = records.filter((row) => !row.disabled);
    const target = panel.origin === "last" ? active.at(-1) : active[0];
    if (target && !initialized.current) {
      initialized.current = true;
      target.ref.current?.focus();
    }
  }, [records, panel.origin]);
  return (
    <div
      role="presentation"
      onKeyDown={(event) => {
        if (
          event.key.length !== 1 ||
          event.key === " " ||
          event.ctrlKey ||
          event.altKey ||
          event.metaKey ||
          event.nativeEvent.isComposing
        )
          return;
        // Portals preserve React's event path. Typeahead belongs to the active submenu.
        event.stopPropagation();
        const now = event.timeStamp;
        const key = event.key.toLocaleLowerCase();
        const text =
          now - query.current.at > 600 || query.current.text === key
            ? key
            : query.current.text + key;
        query.current = { text, at: now };
        const start = records.findIndex((row) => row.ref.current === event.target) + 1;
        const match = [...records.slice(start), ...records.slice(0, start)].find(
          (row) => !row.disabled && row.textValue?.toLocaleLowerCase().startsWith(text),
        );
        if (match) {
          event.preventDefault();
          match.ref.current?.focus();
        }
      }}
    >
      {panel.items.map((item, order) =>
        item.type === "separator" ? (
          <div role="separator" key={item.id} />
        ) : (
          <Entry key={item.id} item={item} order={order} panel={panel} />
        ),
      )}
    </div>
  );
}

function MenuPanel(panel: PanelProps) {
  const surface = useRef<HTMLDivElement>(null);
  const point = useRef<HTMLSpanElement>(null);
  const { origin, dir = "ltr", anchor, close, back } = panel;
  const coords = typeof origin === "object" ? origin : null;
  const geometry = usePositioner({
    anchorRef: coords ? point : anchor,
    floatingRef: surface,
    placement: panel.nested ? (dir === "rtl" ? "left-start" : "right-start") : "bottom-start",
    direction: dir,
    offset: coords ? 0 : 4,
    collisionPadding: 4,
  });
  useEffect(() => {
    surface.current?.focus();
  }, []);
  return (
    <>
      {coords && (
        <span
          aria-hidden="true"
          ref={point}
          style={{ position: "fixed", left: coords.x, top: coords.y, pointerEvents: "none" }}
        />
      )}
      <DismissableLayer
        branches={[anchor.current]}
        onEscapeKeyDown={(event) => {
          event.preventDefault();
          if (back) back();
          else close(true);
        }}
        onPointerDownOutside={() => (back ? back(false) : close(false))}
        onFocusOutside={() => (back ? back(false) : close(false))}
      >
        <div
          id={panel.menuId}
          role="menu"
          dir={dir}
          aria-label={panel.label}
          ref={surface}
          tabIndex={-1}
          data-suna-component={panel.variant}
          data-positioned={geometry ? "" : undefined}
          style={{
            position: "fixed",
            left: geometry?.x,
            top: geometry?.y,
            opacity: geometry ? 1 : 0,
          }}
          onKeyDown={(event) => {
            if (event.key === "Tab") {
              close(true);
              return;
            }
            if (back && event.key === (dir === "rtl" ? "ArrowRight" : "ArrowLeft")) {
              event.preventDefault();
              event.stopPropagation();
              back();
            }
          }}
        >
          <CollectionProvider>
            <RovingFocusProvider orientation="vertical" direction={dir} loop>
              <Rows panel={panel} />
            </RovingFocusProvider>
          </CollectionProvider>
        </div>
      </DismissableLayer>
    </>
  );
}

export function MenuTrigger(props: MenuProps & { variant: PanelProps["variant"] }) {
  const anchor = useRef<HTMLButtonElement>(null);
  const menuId = useId();
  const [origin, setOrigin] = useState<Origin | null>(null);
  const context = props.variant === "context-menu";
  const open = origin !== null && !props.disabled;
  function close(restore: boolean) {
    setOrigin(null);
    if (restore) anchor.current?.focus();
  }
  if (props.disabled && origin !== null) setOrigin(null);
  return (
    <>
      <button
        type="button"
        ref={anchor}
        dir={props.dir}
        aria-label={props.label}
        data-suna-menu-trigger={props.variant}
        data-menu-text-trigger={
          props.trigger == null || typeof props.trigger === "string" || undefined
        }
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        disabled={props.disabled}
        onClick={() => (open ? close(true) : setOrigin("first"))}
        onContextMenu={(event) => {
          if (context && !props.disabled) {
            event.preventDefault();
            setOrigin(
              event.detail === 0 && !event.clientX && !event.clientY
                ? "first"
                : { x: event.clientX, y: event.clientY },
            );
          }
        }}
        onKeyDown={(event) => {
          if (
            event.key === "ArrowDown" ||
            event.key === "ArrowUp" ||
            (context && (event.key === "ContextMenu" || (event.shiftKey && event.key === "F10")))
          ) {
            event.preventDefault();
            setOrigin(event.key === "ArrowUp" ? "last" : "first");
          }
        }}
      >
        {props.trigger ?? props.label}
      </button>
      {open && (
        <Portal>
          <MenuPanel
            {...props}
            key={JSON.stringify(origin)}
            anchor={anchor}
            menuId={menuId}
            close={close}
            origin={origin}
          />
        </Portal>
      )}
    </>
  );
}
