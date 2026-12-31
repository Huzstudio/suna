"use client";
import { useSunaMessages } from "./locale.js";

import { useMemo, useState } from "react";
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

export type DataTableFilters = Readonly<Record<string, string>>;

export interface DataTableColumn<Row> {
  /** Stable column identity used for sorting and React reconciliation. */
  id: string;
  header: ReactNode;
  /** Render a cell from its row without changing the caller's data. */
  cell: (row: Row) => ReactNode;
  /** Enable a labeled filter. Provide a custom predicate for domain-specific comparisons. */
  filter?: {
    label?: string;
    value: (row: Row) => string;
    matches?: (value: string, query: string) => boolean;
  };
  /** Keep this column visible when the column chooser is enabled. */
  hideable?: boolean;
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
  /** In server mode, supply the sorted page and active sort from the application. */
  sortingMode?: "client" | "server";
  filteringMode?: "client" | "server";
  filters?: DataTableFilters;
  defaultFilters?: DataTableFilters;
  onFiltersChange?: (next: DataTableFilters) => void;
  columnChooser?: boolean;
  hiddenColumnIds?: readonly string[];
  defaultHiddenColumnIds?: readonly string[];
  onHiddenColumnIdsChange?: (next: readonly string[]) => void;
  pinFirstColumn?: boolean;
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
export function DataTable<Row>(props: DataTableBaseProps<Row>) {
  const { messages, language } = useSunaMessages();
  const {
    data: source,
    columns: allColumns,
    filteringMode = "client",
    filters,
    defaultFilters = {},
    onFiltersChange,
    columnChooser = false,
    hiddenColumnIds,
    defaultHiddenColumnIds = [],
    onHiddenColumnIdsChange,
    pinFirstColumn = false,
    getRowId,
    caption,
    scrollLabel,
    density = "default",
    locale = language,
    sortingMode = "client",
    loading = false,
    loadingMessage = messages.loadingRows,
    emptyMessage = messages.emptyRows,
    pagination,
    sort,
    defaultSort,
    onSortChange,
    selectable = false,
    selectedRowIds,
    defaultSelectedRowIds = [],
    onSelectedRowIdsChange,
    selectAllLabel = messages.selectAllLabel,
    getRowSelectionLabel = messages.getRowSelectionLabel,
    sortActionLabel,
    selectionAnnouncement = messages.selectionAnnouncement,
    dir,
    ...rootProps
  } = props;
  if (allColumns.length === 0) throw new TypeError("DataTable requires at least one column");
  const sourceIds = source.map(getRowId);
  validateIdentities(allColumns, sourceIds);

  const [localHidden, setLocalHidden] = useState(defaultHiddenColumnIds);
  const hidden = new Set(hiddenColumnIds ?? localHidden);
  const visibleColumns = allColumns.filter((c) => c.hideable === false || !hidden.has(c.id));
  // Keep a usable column when saved preferences no longer match the schema.
  const columns = visibleColumns.length ? visibleColumns : allColumns.slice(0, 1);
  const visibleIds = new Set(columns.map((column) => column.id));
  function changeVisibility(id: string, visible: boolean) {
    const next = allColumns
      .filter((c) => (c.id === id ? !visible : !visibleIds.has(c.id)))
      .map((c) => c.id);
    if (hiddenColumnIds === undefined) setLocalHidden(next);
    onHiddenColumnIdsChange?.(next);
  }

  const [localFilters, setLocalFilters] = useState(defaultFilters);
  const currentFilters = filters ?? localFilters;
  function changeFilters(next: DataTableFilters) {
    if (filters === undefined) setLocalFilters(next);
    onFiltersChange?.(next);
  }
  const filterColumns = allColumns.filter((c) => c.filter);
  const matchingIndices = useMemo(() => {
    if (loading || filteringMode === "server") return null;
    const predicates = allColumns.flatMap(({ id, filter }) => {
      const query = Object.hasOwn(currentFilters, id) ? currentFilters[id]?.trim() : "";
      if (!filter || !query) return [];
      const normalized = query.toLocaleLowerCase(locale);
      return [
        (row: Row) => {
          const text = filter.value(row);
          return filter.matches
            ? filter.matches(text, query)
            : text.toLocaleLowerCase(locale).includes(normalized);
        },
      ];
    });
    return predicates.length
      ? Array.from(source.keys()).filter((i) => predicates.every((test) => test(source[i]!)))
      : null;
  }, [source, allColumns, currentFilters, loading, filteringMode, locale]);
  const data = useMemo(
    () => matchingIndices?.map((i) => source[i]!) ?? source,
    [matchingIndices, source],
  );
  const rowIds = matchingIndices?.map((i) => sourceIds[i]!) ?? sourceIds;

  const [internalSort, setInternalSort] = useState<DataTableSort | undefined>(defaultSort);
  const activeSort = sort === undefined ? internalSort : (sort ?? undefined);
  const [internalSelected, setInternalSelected] =
    useState<readonly string[]>(defaultSelectedRowIds);
  const activeSelected = selectedRowIds === undefined ? internalSelected : selectedRowIds;
  const selected = new Set(activeSelected);
  const [announcement, setAnnouncement] = useState("");

  const activeSortColumn =
    activeSort && visibleIds.has(activeSort.columnId)
      ? allColumns.find((column) => column.id === activeSort.columnId && column.sort !== undefined)
      : undefined;
  const sortConfig = activeSortColumn?.sort;
  const sortDirection = activeSort?.direction;
  const sortedIndices = useMemo(() => {
    if (sortingMode === "server" || !sortConfig || loading || data.length < 2) return null;
    const sortValues = data.map((row) => sortConfig.value(row));
    return Array.from(data.keys()).sort((left, right) => {
      const order = sortConfig.compare
        ? sortConfig.compare(sortValues[left], sortValues[right])
        : defaultCompare(sortValues[left], sortValues[right], locale);
      const directed = sortDirection === "descending" ? -order : order;
      return directed || left - right;
    });
  }, [data, loading, locale, sortConfig, sortDirection, sortingMode]);
  const sortedRows = sortedIndices
    ? sortedIndices.map((index) => ({ row: data[index], id: rowIds[index] }))
    : rowIds.map((id, index) => ({ row: data[index], id }));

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
    if (sort === undefined) setInternalSort(next);
    onSortChange?.(next);
    if (sortActionLabel) setAnnouncement(sortActionLabel(column, nextDirection));
    else if (sortingMode === "server") setAnnouncement(messages.requested(label, nextDirection));
    else setAnnouncement(messages.sorted(label, nextDirection));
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
      {(filterColumns.length > 0 || columnChooser) && (
        <div data-slot="table-tools">
          {filterColumns.map((column) => {
            const label =
              column.filter?.label ??
              (typeof column.header === "string" ? column.header : column.id);
            return (
              <label key={column.id}>
                {messages.filter(label)}
                <input
                  type="search"
                  value={Object.hasOwn(currentFilters, column.id) ? currentFilters[column.id] : ""}
                  onChange={(event) => {
                    const next = { ...currentFilters, [column.id]: event.currentTarget.value };
                    if (!event.currentTarget.value) delete next[column.id];
                    changeFilters(next);
                  }}
                />
              </label>
            );
          })}
          {filterColumns.length > 0 && (
            <button
              type="button"
              disabled={!Object.keys(currentFilters).length}
              onClick={() => changeFilters({})}
            >
              {messages.clearFilters}
            </button>
          )}
          {columnChooser && (
            <details>
              <summary>{messages.columns}</summary>
              <div data-slot="column-options">
                {allColumns.map((column) => {
                  const checked = visibleIds.has(column.id);
                  return (
                    <Checkbox
                      key={column.id}
                      label={typeof column.header === "string" ? column.header : column.id}
                      checked={checked}
                      disabled={column.hideable === false || (checked && columns.length === 1)}
                      onCheckedChange={(visible) => changeVisibility(column.id, visible)}
                    />
                  );
                })}
              </div>
            </details>
          )}
        </div>
      )}
      <Table scrollLabel={scrollLabel} density={density} dir={dir} aria-busy={loading || undefined}>
        <caption>{caption}</caption>
        <thead>
          <tr>
            {selectable && (
              <TableHeaderCell scope="col" data-slot="selection-header">
                <Checkbox
                  aria-label={selectAllLabel}
                  disabled={loading || !rowIds.length}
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
                  data-pinned={pinFirstColumn && column === columns[0] ? "" : undefined}
                  aria-sort={column.sort ? direction : undefined}
                >
                  {column.sort ? (
                    <button
                      type="button"
                      data-slot="sort-control"
                      aria-label={
                        sortActionLabel?.(column, nextDirection) ??
                        messages.sort(label, nextDirection)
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
                      data-pinned={pinFirstColumn && column === columns[0] ? "" : undefined}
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
