import type { ComponentPropsWithRef, ReactElement } from "react";
import { Link } from "./link.js";

export type BreadcrumbLinkItem = {
  label: string;
  href: string;
};

export type BreadcrumbCurrentItem = {
  label: string;
  href?: never;
};

export type BreadcrumbItems = readonly [...BreadcrumbLinkItem[], BreadcrumbCurrentItem];

export type BreadcrumbProps = Omit<ComponentPropsWithRef<"nav">, "aria-label" | "children"> & {
  /** Localized accessible name for the navigation landmark. */
  label: string;
  /** Ancestor links followed by the current page. */
  items: BreadcrumbItems;
};

export function Breadcrumb({ label, items, ...navProps }: BreadcrumbProps): ReactElement {
  if (!label.trim()) {
    throw new TypeError("Breadcrumb requires a non-empty accessible label");
  }

  for (const [index, item] of items.entries()) {
    if (!item.label.trim()) {
      throw new TypeError("Breadcrumb items require non-empty labels");
    }
    if (index < items.length - 1 && !item.href?.trim()) {
      throw new TypeError("Breadcrumb ancestor items require a non-empty href");
    }
  }

  if (items.length === 0) {
    throw new TypeError("Breadcrumb requires a current page item");
  }

  return (
    <nav {...navProps} aria-label={label} data-suna-component="breadcrumb">
      <ol data-slot="items">
        {items.map((item, index) => {
          const current = index === items.length - 1;
          const separator =
            index > 0 ? (
              <span data-slot="separator" aria-hidden="true">
                /
              </span>
            ) : null;

          if (current) {
            return (
              <li key={`${item.label}:${index}`}>
                {separator}
                <span aria-current="page" data-slot="current">
                  {item.label}
                </span>
              </li>
            );
          }

          const href = item.href;
          if (!href?.trim()) {
            throw new TypeError("Breadcrumb ancestor items require a non-empty href");
          }

          return (
            <li key={`${href}:${item.label}:${index}`}>
              {separator}
              <Link href={href} data-slot="link">
                {item.label}
              </Link>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
