import type { ComponentPropsWithRef, ReactElement, ReactNode } from "react";
import { Link } from "./link.js";

type BreadcrumbLinkRenderProps = {
  href: string;
  children: string;
  "data-slot": "link";
};

export type BreadcrumbLinkItem = {
  label: string;
  href: string;
  /** Render a router link or an interactive ancestor. */
  render?: (props: BreadcrumbLinkRenderProps) => ReactNode;
};

export type BreadcrumbCollapsedItem = {
  /** Accessible description of the omitted levels. */
  label: string;
  collapsed: true;
  href?: never;
};

export type BreadcrumbCurrentItem = {
  label: string;
  href?: never;
};

export type BreadcrumbItems = readonly [
  ...(BreadcrumbLinkItem | BreadcrumbCollapsedItem)[],
  BreadcrumbCurrentItem,
];

export type BreadcrumbProps = Omit<ComponentPropsWithRef<"nav">, "aria-label" | "children"> & {
  /** Localized accessible name for the navigation landmark. */
  label: string;
  /** Ancestors followed by the current page. */
  items: BreadcrumbItems;
  /** Decorative separator. Defaults to a chevron. */
  separator?: ReactNode;
};

export function Breadcrumb({
  label,
  items,
  separator,
  ...navProps
}: BreadcrumbProps): ReactElement {
  if (!label.trim()) {
    throw new TypeError("Breadcrumb requires a non-empty accessible label");
  }

  if (items.length === 0) {
    throw new TypeError("Breadcrumb requires a current page item");
  }

  return (
    <nav {...navProps} aria-label={label} data-suna-component="breadcrumb">
      <ol data-slot="items">
        {items.map((item, index) => {
          if (!item.label.trim()) {
            throw new TypeError("Breadcrumb items require non-empty labels");
          }

          let content: ReactNode;
          if (index === items.length - 1) {
            content = (
              <span aria-current="page" data-slot="current">
                {item.label}
              </span>
            );
          } else if ("collapsed" in item && item.collapsed) {
            content = (
              <span data-slot="collapsed">
                <span aria-hidden="true">…</span>
                <span data-slot="collapsed-label">{item.label}</span>
              </span>
            );
          } else {
            if (!item.href?.trim()) {
              throw new TypeError("Breadcrumb ancestor items require a non-empty href");
            }
            const props: BreadcrumbLinkRenderProps = {
              href: item.href,
              children: item.label,
              "data-slot": "link",
            };
            content = "render" in item && item.render ? item.render(props) : <Link {...props} />;
          }

          return (
            <li key={`${item.href ?? ""}:${item.label}:${index}`}>
              {index > 0 && (
                <span
                  data-slot="separator"
                  aria-hidden="true"
                  data-chevron={separator === undefined || undefined}
                >
                  {separator}
                </span>
              )}
              {content}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
