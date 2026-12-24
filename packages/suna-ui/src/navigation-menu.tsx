"use client";
import { useState, useRef, useEffect, useId } from "react";
import { Link } from "./link.js";
import { RovingFocusProvider, useRovingFocusItem } from "./primitives/roving-focus/index.js";
import { usePositioner } from "./primitives/positioner/index.js";

interface Destination {
  id: string;
  label: string;
  href: string;
  current?: boolean;
}
export interface NavigationMenuItem extends Destination {
  links?: readonly Destination[];
}
export interface NavigationMenuProps {
  label: string;
  items: readonly NavigationMenuItem[];
  dir?: "ltr" | "rtl";
}

function NavigationEntry({
  item,
  order,
  dir,
}: {
  item: NavigationMenuItem;
  order: number;
  dir: "ltr" | "rtl";
}) {
  const [open, setOpen] = useState(false);
  const id = useId();
  const anchor = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLUListElement>(null);
  const row = useRef<HTMLLIElement>(null);
  const focus = useRovingFocusItem<HTMLAnchorElement>({ id: item.id, order });
  const geometry = usePositioner({
    anchorRef: anchor,
    floatingRef: panel,
    enabled: open,
    direction: dir,
    placement: "bottom-start",
    collisionPadding: 4,
  });
  useEffect(() => {
    if (!open) return;
    const owner = row.current?.ownerDocument;
    function outside(event: PointerEvent) {
      if (!row.current?.contains(event.target as Node)) setOpen(false);
    }
    owner?.addEventListener("pointerdown", outside);
    return () => owner?.removeEventListener("pointerdown", outside);
  }, [open]);
  return (
    <li
      ref={row}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}
      onKeyDown={(event) => {
        if (event.key === "Escape" && open) {
          event.preventDefault();
          setOpen(false);
          anchor.current?.focus();
        }
      }}
    >
      <Link
        href={item.href}
        aria-current={item.current ? "page" : undefined}
        {...focus}
        tabIndex={0}
      >
        {item.label}
      </Link>
      {!!item.links?.length && (
        <>
          <button
            ref={anchor}
            type="button"
            aria-label={item.label}
            aria-expanded={open}
            aria-controls={open ? id : undefined}
            onClick={() => setOpen(!open)}
          >
            ⌄
          </button>
          {open && (
            <ul
              id={id}
              ref={panel}
              style={{
                position: "fixed",
                left: geometry?.x,
                top: geometry?.y,
                opacity: geometry ? 1 : 0,
              }}
            >
              {item.links.map((link) => (
                <li key={link.id}>
                  <Link href={link.href} aria-current={link.current ? "page" : undefined}>
                    {link.label}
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
  return (
    <nav aria-label={label} dir={dir} data-suna-component="navigation-menu">
      <RovingFocusProvider orientation="horizontal" direction={dir} loop>
        <ul>
          {items.map((item, order) => (
            <NavigationEntry key={item.id} item={item} order={order} dir={dir} />
          ))}
        </ul>
      </RovingFocusProvider>
    </nav>
  );
}
