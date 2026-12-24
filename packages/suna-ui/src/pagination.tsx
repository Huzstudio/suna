import type { ComponentPropsWithRef, ReactElement, ReactNode } from "react";
import { Link } from "./link.js";

export type PaginationSize = "sm" | "md" | "lg";
export type PaginationVariant = "default" | "numbers" | "controls";

type PageItem = number | "start-ellipsis" | "end-ellipsis";

export type PaginationProps = Omit<ComponentPropsWithRef<"nav">, "aria-label" | "children"> & {
  /** Localized accessible name for the navigation landmark. */
  label: string;
  currentPage: number;
  pageCount: number;
  /** Creates the destination for a page link. */
  getPageHref: (page: number) => string;
  /** Creates an accessible name for a numbered page. */
  getPageLabel: (page: number) => string;
  previousLabel: string;
  nextLabel: string;
  size?: PaginationSize;
  /** Choose numbered pages, directional links, or both. */
  variant?: PaginationVariant;
  /** Optional caller-provided range summary, such as “1–20 of 84”. */
  rangeSummary?: ReactNode;
};

function getPageItems(currentPage: number, pageCount: number): PageItem[] {
  if (pageCount <= 7) return Array.from({ length: pageCount }, (_, index) => index + 1);

  if (currentPage <= 4) {
    return [1, 2, 3, 4, 5, "end-ellipsis", pageCount];
  }

  if (currentPage >= pageCount - 3) {
    return [
      1,
      "start-ellipsis",
      pageCount - 4,
      pageCount - 3,
      pageCount - 2,
      pageCount - 1,
      pageCount,
    ];
  }

  return [
    1,
    "start-ellipsis",
    currentPage - 1,
    currentPage,
    currentPage + 1,
    "end-ellipsis",
    pageCount,
  ];
}

export function Pagination({
  label,
  currentPage,
  pageCount,
  getPageHref,
  getPageLabel,
  previousLabel,
  nextLabel,
  size = "md",
  variant = "default",
  rangeSummary,
  ...navProps
}: PaginationProps): ReactElement {
  if (!label.trim()) {
    throw new TypeError("Pagination requires a non-empty accessible label");
  }
  if (
    !Number.isSafeInteger(pageCount) ||
    pageCount < 1 ||
    !Number.isSafeInteger(currentPage) ||
    currentPage < 1 ||
    currentPage > pageCount
  ) {
    throw new RangeError("Pagination requires a current page within a positive page count");
  }
  if (!previousLabel.trim() || !nextLabel.trim()) {
    throw new TypeError("Pagination requires non-empty previous and next labels");
  }

  const pageItems = variant === "controls" ? [] : getPageItems(currentPage, pageCount);
  function direction(slot: "previous" | "next", name: string, page: number) {
    return (
      <li>
        {page >= 1 && page <= pageCount ? (
          <Link href={getPageHref(page)} aria-label={name} data-slot={slot}>
            {name}
          </Link>
        ) : (
          <span aria-disabled="true" data-disabled="true" data-slot={slot}>
            {name}
          </span>
        )}
      </li>
    );
  }

  return (
    <nav {...navProps} aria-label={label} data-suna-component="pagination" data-size={size}>
      {rangeSummary != null && <p data-slot="range-summary">{rangeSummary}</p>}
      <ul data-slot="pages">
        {variant !== "numbers" && direction("previous", previousLabel, currentPage - 1)}
        {pageItems.map((item) => {
          if (typeof item === "string") {
            return (
              <li key={item}>
                <span aria-hidden="true" data-slot="ellipsis">
                  …
                </span>
              </li>
            );
          }

          const pageLabel = getPageLabel(item);
          if (!pageLabel.trim()) {
            throw new TypeError("Pagination page labels must be non-empty");
          }

          return (
            <li key={item}>
              {item === currentPage ? (
                <span aria-current="page" aria-label={pageLabel} data-slot="current-page">
                  {item}
                </span>
              ) : (
                <Link href={getPageHref(item)} aria-label={pageLabel} data-slot="page">
                  {item}
                </Link>
              )}
            </li>
          );
        })}
        {variant !== "numbers" && direction("next", nextLabel, currentPage + 1)}
      </ul>
    </nav>
  );
}
