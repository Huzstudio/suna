import type { ComponentPropsWithRef, ReactElement, ReactNode } from "react";
import { Link } from "./link.js";

export type PaginationSize = "sm" | "md" | "lg";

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

  const pageItems = getPageItems(currentPage, pageCount);

  return (
    <nav {...navProps} aria-label={label} data-suna-component="pagination" data-size={size}>
      {rangeSummary != null && <p data-slot="range-summary">{rangeSummary}</p>}
      <ul data-slot="pages">
        <li>
          {currentPage > 1 ? (
            <Link
              href={getPageHref(currentPage - 1)}
              aria-label={previousLabel}
              data-slot="previous"
            >
              {previousLabel}
            </Link>
          ) : (
            <span aria-disabled="true" data-disabled="true" data-slot="previous">
              {previousLabel}
            </span>
          )}
        </li>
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
        <li>
          {currentPage < pageCount ? (
            <Link href={getPageHref(currentPage + 1)} aria-label={nextLabel} data-slot="next">
              {nextLabel}
            </Link>
          ) : (
            <span aria-disabled="true" data-disabled="true" data-slot="next">
              {nextLabel}
            </span>
          )}
        </li>
      </ul>
    </nav>
  );
}
