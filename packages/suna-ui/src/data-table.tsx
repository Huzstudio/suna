"use client";

import { useState } from "react";
import type { ComponentPropsWithRef, ReactNode } from "react";
import { Checkbox } from "./checkbox.js";
import type { TableDensity, TableCellAlign } from "./table.js";
import { Table, TableCell, TableHeaderCell } from "./table.js";

export type DataTableSortValue = string | number | bigint | null;
export type DataTableSortDirection = "ascending" | "descending";

export interface DataTableSort {
  columnId: string;
  direction: DataTableSortDirection;
}

export interface DataTableColumn<Row> {
  /** Stable column identity used for sorting and React reconciliation. */
  id: string;
  header: ReactNode;
  /** Render a cell from its row without changing the caller's data. */
  cell: (row: Row) => ReactNode;
  align?: TableCellAlign;
  tabularNums?: boolean;
  /** Sorting is opt-in. Supply exact domain values and a comparator when lexical order is not correct. */
  sort?: {
    value: (row: Row) => DataTableSortValue;
    compare?: (left: DataTableSortValue, right: DataTableSortValue) => number;
    label?: string;
  };
}

export interface DataTableBaseProps<Row> extends Omit<
  ComponentPropsWithRef<"div">,
  "children" | "dangerouslySetInnerHTML" | "role"
> {
  data: readonly Row[];
  columns: readonly DataTableColumn<Row>[];
  getRowId: (row: Row) => string;
  caption: ReactNode;
  scrollLabel: string;
  density?: TableDensity;
  locale?: string;
  loading?: boolean;
  loadingMessage?: ReactNode;
  emptyMessage?: ReactNode;
  /** Supply the existing Pagination component when paging is enabled by the caller. */
  pagination?: ReactNode;
  sort?: DataTableSort | null;
  defaultSort?: DataTableSort;
  onSortChange?: (sort: DataTableSort | undefined) => void;
  selectable?: boolean;
  selectedRowIds?: readonly string[];
  defaultSelectedRowIds?: readonly string[];
  onSelectedRowIdsChange?: (rowIds: readonly string[]) => void;
  selectAllLabel?: string;
  getRowSelectionLabel?: (row: Row) => string;
  sortActionLabel?: (column: DataTableColumn<Row>, direction: DataTableSortDirection) => string;
  selectionAnnouncement?: (selectedCount: number) => string;
}

function defaultCompare(
  left: DataTableSortValue,
  right: DataTableSortValue,
  locale?: string,
): number {
  if (left === null && right === null) return 0;
  if (left === null) return 1;
  if (right === null) return -1;
  if (typeof left === "number" && typeof right === "number") {
    const safeLeft = Number.isNaN(left) ? null : left;
    const safeRight = Number.isNaN(right) ? null : right;
    if (safeLeft === null && safeRight === null) return 0;
    if (safeLeft === null) return 1;
    if (safeRight === null) return -1;
    return safeLeft === safeRight ? 0 : safeLeft < safeRight ? -1 : 1;
  }
  if (typeof left === "bigint" && typeof right === "bigint") {
    return left === right ? 0 : left < right ? -1 : 1;
  }
  return String(left).localeCompare(String(right), locale);
}

function validateIdentities<Row>(
  columns: readonly DataTableColumn<Row>[],
  rowIds: readonly string[],
): void {
  const columnIds = new Set<string>();
  for (const column of columns) {
    if (!column.id.trim() || columnIds.has(column.id)) {
      throw new TypeError("DataTable column IDs must be non-empty and unique");
    }
    columnIds.add(column.id);
  }

  const uniqueRowIds = new Set<string>();
  for (const rowId of rowIds) {
    if (!rowId.trim() || uniqueRowIds.has(rowId)) {
      throw new TypeError("DataTable row IDs must be non-empty and unique");
    }
    uniqueRowIds.add(rowId);
  }
}

/** Native table composition with optional sorting, row selection, and caller-supplied pagination. */
export function DataTable<Row>({
  data,
  columns,
  getRowId,
  caption,
  scrollLabel,
  density = "default",
  locale,
  loading = false,
  loadingMessage = "Loading records",
  emptyMessage = "No records available",
  pagination,
  sort,
  defaultSort,
  onSortChange,
  selectable = false,
  selectedRowIds,
  defaultSelectedRowIds = [],
  onSelectedRowIdsChange,
  selectAllLabel = "Select all rows on this page",
  getRowSelectionLabel = () => "Select row",
  sortActionLabel,
  selectionAnnouncement = (count) => `${count} rows selected`,
  dir,
  ...rootProps
}: DataTableBaseProps<Row>) {
  if (columns.length === 0) throw new TypeError("DataTable requires at least one column");

  const rowIds = data.map(getRowId);
  validateIdentities(columns, rowIds);

  const [internalSort, setInternalSort] = useState<DataTableSort | undefined>(defaultSort);
  const activeSort = sort === undefined ? internalSort : (sort ?? undefined);
  const [internalSelected, setInternalSelected] =
    useState<readonly string[]>(defaultSelectedRowIds);
  const activeSelected = selectedRowIds === undefined ? internalSelected : selectedRowIds;
  const selected = new Set(activeSelected);
  const [announcement, setAnnouncement] = useState("");

  const indexedRows = data.map((row, index) => ({ row, index, id: rowIds[index] ?? "" }));
  const activeSortColumn = activeSort
    ? columns.find((column) => column.id === activeSort.columnId && column.sort !== undefined)
    : undefined;
  const sortConfig = activeSortColumn?.sort;
  const sortValues =
    sortConfig && !loading && data.length > 1
      ? data.map((row) => sortConfig.value(row))
      : undefined;
  const sortedRows =
    sortConfig && sortValues
      ? indexedRows.sort((left, right) => {
          const leftValue = sortValues[left.index];
          const rightValue = sortValues[right.index];
          const order = sortConfig.compare
            ? sortConfig.compare(leftValue, rightValue)
            : defaultCompare(leftValue, rightValue, locale);
          const directed = activeSort?.direction === "descending" ? -order : order;
          return directed || left.index - right.index;
        })
      : indexedRows;

  function commitSort(next: DataTableSort | undefined): void {
    if (sort === undefined) setInternalSort(next);
    onSortChange?.(next);
    const column = next ? columns.find((item) => item.id === next.columnId) : undefined;
    const label =
      column?.sort?.label ?? (typeof column?.header === "string" ? column.header : column?.id);
    setAnnouncement(next && label ? `Sorted by ${label} ${next.direction}` : "Sorting cleared");
  }

  function commitSelection(next: Set<string>): void {
    const nextIds = [...next];
    if (selectedRowIds === undefined) setInternalSelected(nextIds);
    onSelectedRowIdsChange?.(nextIds);
    setAnnouncement(selectionAnnouncement(nextIds.length));
  }

  function toggleSort(column: DataTableColumn<Row>): void {
    if (!column.sort) return;
    const nextDirection: DataTableSortDirection =
      activeSort?.columnId === column.id && activeSort.direction === "ascending"
        ? "descending"
        : "ascending";
    const label =
      column.sort.label ?? (typeof column.header === "string" ? column.header : column.id);
    const next: DataTableSort = { columnId: column.id, direction: nextDirection };
    commitSort(next);
    if (sortActionLabel) setAnnouncement(sortActionLabel(column, nextDirection));
    else setAnnouncement(`Sorted by ${label} ${nextDirection}`);
  }

  const allVisibleSelected = rowIds.length > 0 && rowIds.every((id) => selected.has(id));
  const someVisibleSelected = rowIds.some((id) => selected.has(id));

  function toggleVisibleSelection(checked: boolean): void {
    const next = new Set(selected);
    for (const id of rowIds) {
      if (checked) next.add(id);
      else next.delete(id);
    }
    commitSelection(next);
  }

  return (
    <div {...rootProps} dir={dir} data-suna-component="data-table" data-density={density}>
      <Table scrollLabel={scrollLabel} density={density} dir={dir} aria-busy={loading || undefined}>
        <caption>{caption}</caption>
        <thead>
          <tr>
            {selectable && (
              <TableHeaderCell scope="col" data-slot="selection-header">
                <Checkbox
                  aria-label={selectAllLabel}
                  checked={allVisibleSelected}
                  indeterminate={someVisibleSelected && !allVisibleSelected}
                  onCheckedChange={toggleVisibleSelection}
                  size="sm"
                />
              </TableHeaderCell>
            )}
            {columns.map((column) => {
              const direction =
                activeSort?.columnId === column.id ? activeSort.direction : undefined;
              const label =
                column.sort?.label ??
                (typeof column.header === "string" ? column.header : column.id);
              const nextDirection: DataTableSortDirection =
                direction === "ascending" ? "descending" : "ascending";
              return (
                <TableHeaderCell
                  key={column.id}
                  scope="col"
                  align={column.align}
                  aria-sort={column.sort ? direction : undefined}
                >
                  {column.sort ? (
                    <button
                      type="button"
                      data-slot="sort-control"
                      aria-label={
                        sortActionLabel?.(column, nextDirection) ??
                        `Sort by ${label} ${nextDirection}`
                      }
                      onClick={() => toggleSort(column)}
                    >
                      {column.header}
                      <span aria-hidden="true" data-slot="sort-indicator">
                        {direction === "ascending" ? "↑" : direction === "descending" ? "↓" : null}
                      </span>
                    </button>
                  ) : (
                    column.header
                  )}
                </TableHeaderCell>
              );
            })}
          </tr>
        </thead>
        <tbody>
          {loading ? (
            <tr>
              <TableCell colSpan={columns.length + (selectable ? 1 : 0)}>
                <span role="status" aria-live="polite">
                  {loadingMessage}
                </span>
              </TableCell>
            </tr>
          ) : sortedRows.length === 0 ? (
            <tr>
              <TableCell colSpan={columns.length + (selectable ? 1 : 0)}>
                <span role="status" aria-live="polite">
                  {emptyMessage}
                </span>
              </TableCell>
            </tr>
          ) : (
            sortedRows.map(({ row, id }) => {
              const isSelected = selected.has(id);
              return (
                <tr
                  key={id}
                  aria-selected={selectable ? isSelected : undefined}
                  data-selected={isSelected ? "" : undefined}
                >
                  {selectable && (
                    <TableCell data-slot="selection-cell">
                      <Checkbox
                        aria-label={getRowSelectionLabel(row)}
                        checked={isSelected}
                        onCheckedChange={(checked) => {
                          const next = new Set(selected);
                          if (checked) next.add(id);
                          else next.delete(id);
                          commitSelection(next);
                        }}
                        size="sm"
                      />
                    </TableCell>
                  )}
                  {columns.map((column) => (
                    <TableCell
                      key={column.id}
                      align={column.align}
                      tabularNums={column.tabularNums}
                    >
                      {column.cell(row)}
                    </TableCell>
                  ))}
                </tr>
              );
            })
          )}
        </tbody>
      </Table>
      {pagination != null && <div data-slot="pagination">{pagination}</div>}
      <span data-slot="announcement" aria-live="polite" aria-atomic="true">
        {announcement}
      </span>
    </div>
  );
}
