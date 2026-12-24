"use client";

import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type KeyboardEvent,
  type RefObject,
  type ReactNode,
} from "react";
import { Link } from "./link.js";
import { RovingFocusProvider, useRovingFocusItem } from "./primitives/roving-focus/index.js";
import { usePositioner } from "./primitives/positioner/index.js";

export interface NavigationMenuLink {
  id: string;
  label: string;
  href: string;
  current?: boolean;
  description?: string;
  /** Optional decorative icon. */
  icon?: ReactNode;
}

export interface NavigationMenuItem extends NavigationMenuLink {
  links?: readonly NavigationMenuLink[];
}

export interface NavigationMenuGroup {
  id: string;
  label: string;
  href?: never;
  links: readonly [NavigationMenuLink, ...NavigationMenuLink[]];
  current?: boolean;
}

export interface NavigationMenuProps {
  label: string;
  items: readonly (NavigationMenuItem | NavigationMenuGroup)[];
  dir?: "ltr" | "rtl";
}

function NavigationEntry({
  item,
  order,
  dir,
  open,
  onOpenChange,
}: {
  item: NavigationMenuItem | NavigationMenuGroup;
  order: number;
  dir: "ltr" | "rtl";
  open: boolean;
  onOpenChange(id: string, open: boolean): void;
}) {
  const id = useId();
  const panel = useRef<HTMLUListElement>(null);
  const row = useRef<HTMLLIElement>(null);
  const focusPanel = useRef(false);
  const {
    ref: focusRef,
    onFocus,
    onKeyDown,
  } = useRovingFocusItem<HTMLElement>({ id: item.id, order });
  const hasPanel = Boolean(item.links?.length);
  const geometry = usePositioner({
    anchorRef: row,
    floatingRef: panel,
    enabled: open,
    direction: dir,
    placement: "bottom-start",
    offset: 8,
    collisionPadding: 8,
  });

  useEffect(() => {
    if (!open || !geometry || !focusPanel.current) return;
    focusPanel.current = false;
    panel.current?.querySelector("a")?.focus();
  }, [geometry, open]);

  useEffect(() => {
    if (!open) return;

    const owner = row.current?.ownerDocument;
    function outside(event: PointerEvent) {
      if (!row.current?.contains(event.target as Node)) onOpenChange(item.id, false);
    }
    owner?.addEventListener("pointerdown", outside);
    return () => owner?.removeEventListener("pointerdown", outside);
  }, [item.id, onOpenChange, open]);

  function triggerKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    if (event.key !== "ArrowDown") {
      onKeyDown(event);
      return;
    }
    event.preventDefault();
    if (open && geometry) {
      panel.current?.querySelector("a")?.focus();
      return;
    }
    focusPanel.current = true;
    onOpenChange(item.id, true);
  }

  return (
    <li
      ref={row}
      data-slot="navigation-item"
      data-open={open || undefined}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) onOpenChange(item.id, false);
      }}
      onKeyDown={(event) => {
        if (event.key === "Escape" && open) {
          event.preventDefault();
          onOpenChange(item.id, false);
          row.current
            ?.querySelector<HTMLButtonElement>('[data-slot="navigation-trigger"]')
            ?.focus();
        }
      }}
    >
      {item.href && (
        <Link
          href={item.href}
          aria-current={item.current ? "page" : undefined}
          ref={focusRef as RefObject<HTMLAnchorElement | null>}
          onFocus={onFocus}
          onKeyDown={onKeyDown}
          tabIndex={0}
          data-slot="navigation-link"
        >
          {item.label}
        </Link>
      )}
      {hasPanel && (
        <>
          <button
            ref={item.href ? undefined : (focusRef as RefObject<HTMLButtonElement | null>)}
            type="button"
            aria-label={item.href ? item.label : undefined}
            aria-expanded={open}
            aria-controls={open ? id : undefined}
            data-slot="navigation-trigger"
            data-split={item.href ? "" : undefined}
            onFocus={item.href ? undefined : onFocus}
            onClick={() => onOpenChange(item.id, !open)}
            onKeyDown={triggerKeyDown}
            tabIndex={0}
          >
            {!item.href && item.label}
            <span aria-hidden="true" data-slot="navigation-chevron" />
          </button>
          {open && (
            <ul
              id={id}
              ref={panel}
              data-slot="navigation-panel"
              data-positioned={geometry ? "" : undefined}
              data-rich={item.links?.some((link) => link.description) || undefined}
              style={{
                position: "fixed",
                left: geometry?.x,
                top: geometry?.y,
                maxBlockSize: geometry?.availableHeight,
                visibility: geometry ? "visible" : "hidden",
              }}
            >
              {item.links?.map((link) => (
                <li key={link.id}>
                  <Link
                    href={link.href}
                    aria-current={link.current ? "page" : undefined}
                    data-slot="navigation-destination"
                  >
                    {link.icon != null && (
                      <span aria-hidden="true" data-slot="navigation-icon">
                        {link.icon}
                      </span>
                    )}
                    <span data-slot="navigation-text">
                      <span data-slot="navigation-label">{link.label}</span>
                      {link.description && (
                        <span data-slot="navigation-description">{link.description}</span>
                      )}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </li>
  );
}

export function NavigationMenu({ label, items, dir = "ltr" }: NavigationMenuProps) {
  const [openId, setOpenId] = useState<string | null>(null);

  const changeOpen = useCallback((id: string, next: boolean) => {
    setOpenId((current) => (next ? id : current === id ? null : current));
  }, []);

  return (
    <nav aria-label={label} dir={dir} data-suna-component="navigation-menu">
      <RovingFocusProvider orientation="horizontal" direction={dir} loop>
        <ul data-slot="navigation-list">
          {items.map((item, order) => (
            <NavigationEntry
              key={item.id}
              item={item}
              order={order}
              dir={dir}
              open={openId === item.id}
              onOpenChange={changeOpen}
            />
          ))}
        </ul>
      </RovingFocusProvider>
    </nav>
  );
}
