import type { ComponentPropsWithRef, ReactElement } from "react";

export type TableDensity = "compact" | "default" | "comfortable";
export type TableCellAlign = "start" | "center" | "end";

type TableScrollName =
  | { scrollLabel: string; scrollLabelledBy?: never }
  | { scrollLabel?: never; scrollLabelledBy: string };

export type TableProps = Omit<ComponentPropsWithRef<"table">, "role"> &
  TableScrollName & {
    density?: TableDensity;
  };

/**
 * Use a native caption, table sections and rows as children. Name the keyboard-scrollable
 * region with localized text or link it to visible text such as the caption.
 */
export function Table({
  density = "default",
  scrollLabel,
  scrollLabelledBy,
  dir,
  ...nativeProps
}: TableProps): ReactElement {
  if (!scrollLabel?.trim() && !scrollLabelledBy?.trim()) {
    throw new TypeError("Table requires an accessible name for its scroll region");
  }

  return (
    <div
      data-suna-component="table-scroll"
      dir={dir}
      role="region"
      aria-label={scrollLabel}
      aria-labelledby={scrollLabelledBy}
      tabIndex={0}
    >
      <table
        {...nativeProps}
        dir={dir}
        role={undefined}
        data-suna-component="table"
        data-density={density}
      />
    </div>
  );
}

type TableCellOptions = {
  align?: TableCellAlign;
  tabularNums?: boolean;
};

export type TableHeaderCellProps = Omit<ComponentPropsWithRef<"th">, "align" | "scope"> &
  TableCellOptions & { scope?: "col" | "row" | "colgroup" | "rowgroup" };
export type TableCellProps = Omit<ComponentPropsWithRef<"td">, "align"> & TableCellOptions;

export function TableHeaderCell({
  scope = "col",
  align,
  tabularNums = false,
  ...nativeProps
}: TableHeaderCellProps): ReactElement {
  return (
    <th
      {...nativeProps}
      scope={scope}
      data-align={align}
      data-tabular-nums={tabularNums ? "" : undefined}
    />
  );
}

export function TableCell({
  align,
  tabularNums = false,
  ...nativeProps
}: TableCellProps): ReactElement {
  return (
    <td {...nativeProps} data-align={align} data-tabular-nums={tabularNums ? "" : undefined} />
  );
}
