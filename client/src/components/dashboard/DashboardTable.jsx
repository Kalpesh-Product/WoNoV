import { useEffect, useRef, useState } from "react";
import { LuArrowDown, LuArrowUp } from "react-icons/lu";
import { downloadCsv } from "../../utils/downloadCsv";
import DashboardFilterDrawer from "./DashboardFilterDrawer";
import DashboardMessage from "./DashboardMessage";
import DashboardPagination from "./DashboardPagination";
import DashboardToolbar from "./DashboardToolbar";

const ROW_HEIGHT = 40;
const HEADER_HEIGHT = 34;
const VISIBLE_ROWS = 10;
const PAGE_SIZE_OPTIONS = [10, 25, 50, 100];
const DEFAULT_PAGE_SIZE = 25;

const headingClass =
  "sticky top-0 z-[1] whitespace-nowrap border-b border-[#e8ecf4] bg-[#eef0fb] px-2 py-0 font-pmedium font-normal text-[#1E3D73]";

const isBlank = (value) => value == null || value === "" || value === "—";
const compareValues = (a, b) =>
  typeof a === "number" && typeof b === "number"
    ? a - b
    : String(a).localeCompare(String(b), undefined, {
        numeric: true,
        sensitivity: "base",
      });

const toText = (value) => String(value ?? "").toLowerCase();
// "50,000" is also found by typing 50000.
const contains = (value, text) =>
  toText(value).includes(text) ||
  toText(value).replace(/,/g, "").includes(text);

// columns: [{ key, label, align?, strong?, render?(row), choices?, exportKey?, sortKey?, isAction? }]
//   choices:   pick from a list in the advanced filter instead of typing.
//   exportKey: the row field to download, when it differs from key.
//   sortKey:   the row field to sort by, when it differs from exportKey or key,
//              such as the real date behind a "05-11-2026" label.
//   isAction:  buttons only, so left out of sorting, download and filters.
// keepHeight: stay 10 rows tall even when there are only a few rows, or none.
//             Tables with more than 10 rows always do this and scroll inside, so
//             the card never changes height.
//
// Toolbar parts, all optional:
// search, advancedFilter: true to show them.
// dateRange + onDateRangeChange: { startDate, endDate }. The page filters the rows
//             itself, because its title and totals follow the dates too. Use it
//             with keepHeight, so the dates stay in reach when nothing matches.
// filter:     { label, options: [{ label, value }], match(row, value) }
// actions:    buttons such as <DashboardButton />.
// exportName: file name of the download, which holds every matching row.
const DashboardTable = ({
  columns,
  rows,
  getRowKey,
  isOverdue,
  keepHeight = false,
  search = false,
  dateRange,
  onDateRangeChange,
  filter,
  actions,
  exportName,
  advancedFilter = false,
  loading = false,
  emptyTitle = "Nothing to show",
  emptyText,
}) => {
  const [searchText, setSearchText] = useState("");
  const [filterValue, setFilterValue] = useState("");
  const [page, setPage] = useState(1);
  const [sort, setSort] = useState(null);
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE);
  const [columnFilters, setColumnFilters] = useState({});
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const scrollRef = useRef(null);

  // New dates start again at the first page.
  const rangeKey = dateRange
    ? `${+dateRange.startDate}-${+dateRange.endDate}`
    : "";
  const [shownRange, setShownRange] = useState(rangeKey);
  if (shownRange !== rangeKey) {
    setShownRange(rangeKey);
    setPage(1);
  }

  const dataColumns = columns.filter((column) => !column.isAction);
  const activeFilters = Object.entries(columnFilters)
    .map(([key, value]) => [key, value.trim().toLowerCase()])
    .filter(([, value]) => value);
  const term = searchText.trim().toLowerCase();
  const matchingRows = rows.filter(
    (row) =>
      (!filterValue || filter.match(row, filterValue)) &&
      (!term ||
        dataColumns.some((column) => contains(row[column.key], term))) &&
      activeFilters.every(([key, value]) =>
        columns.find((column) => column.key === key)?.choices
          ? toText(row[key]) === value
          : contains(row[key], value),
      ),
  );

  // Heading clicks go up, down, then back to the order the page gave.
  const sortBy = (key) => {
    setPage(1);
    setSort((current) => {
      if (current?.key !== key) return { key, direction: "asc" };
      return current.direction === "asc" ? { key, direction: "desc" } : null;
    });
  };
  if (sort) {
    const column = columns.find((item) => item.key === sort.key);
    const field = column?.sortKey || column?.exportKey || sort.key;
    const sign = sort.direction === "asc" ? 1 : -1;
    // matchingRows is already a copy. Blank values stay last both ways.
    matchingRows.sort((a, b) => {
      const blanks = isBlank(a[field]) - isBlank(b[field]);
      if (blanks || isBlank(a[field])) return blanks;
      return sign * compareValues(a[field], b[field]);
    });
  }

  const pageCount = Math.max(1, Math.ceil(matchingRows.length / pageSize));
  // Rows can shrink after a filter or a refetch, so keep the page in range.
  const currentPage = Math.min(page, pageCount);
  const start = (currentPage - 1) * pageSize;
  const visibleRows = matchingRows.slice(start, start + pageSize);
  const hasFixedHeight = keepHeight || rows.length > VISIBLE_ROWS;
  const emptyHeight = hasFixedHeight
    ? Math.max(0, VISIBLE_ROWS - visibleRows.length) * ROW_HEIGHT
    : 0;

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = 0;
  }, [currentPage, pageSize, rangeKey, sort]);

  const exportRows = () =>
    downloadCsv({
      fileName: exportName,
      data: matchingRows.map((row, index) => ({
        "Sr No": index + 1,
        ...Object.fromEntries(
          dataColumns.map((column) => {
            const value = row[column.exportKey || column.key];
            return [column.label, value === "—" ? "" : value];
          }),
        ),
      })),
    });

  if (loading) {
    return (
      <div role="status" aria-label="Loading table" className="space-y-2">
        {Array.from({ length: 5 }, (_, index) => (
          <div key={index} className="h-7 animate-pulse rounded bg-gray-100" />
        ))}
      </div>
    );
  }

  if (!rows.length && !keepHeight) {
    return <DashboardMessage title={emptyTitle} text={emptyText} />;
  }

  return (
    <div className="min-w-0">
      {(search ||
        dateRange ||
        filter ||
        actions ||
        exportName ||
        advancedFilter) && (
        <DashboardToolbar
          searchText={searchText}
          onSearch={
            search
              ? (text) => {
                  setSearchText(text);
                  setPage(1);
                }
              : undefined
          }
          dateRange={dateRange}
          onDateRangeChange={onDateRangeChange}
          filter={filter}
          filterValue={filterValue}
          onFilterChange={(value) => {
            setFilterValue(value);
            setPage(1);
          }}
          actions={actions}
          onExport={exportName ? exportRows : undefined}
          canExport={matchingRows.length > 0}
          onOpenFilters={
            advancedFilter ? () => setIsDrawerOpen(true) : undefined
          }
          filterCount={activeFilters.length}
        />
      )}
      {advancedFilter && (
        <DashboardFilterDrawer
          open={isDrawerOpen}
          onClose={() => setIsDrawerOpen(false)}
          columns={dataColumns}
          rows={rows}
          values={columnFilters}
          onApply={(values) => {
            setColumnFilters(values);
            setPage(1);
            setIsDrawerOpen(false);
          }}
        />
      )}

      <div
        ref={scrollRef}
        style={
          visibleRows.length > VISIBLE_ROWS
            ? { maxHeight: HEADER_HEIGHT + VISIBLE_ROWS * ROW_HEIGHT + 2 }
            : undefined
        }
        className="overflow-auto rounded-lg border border-[#e8ecf4]"
      >
        <table className="w-full border-separate border-spacing-0 text-[11px] text-[#345580]">
          <thead>
            <tr style={{ height: HEADER_HEIGHT }}>
              <th scope="col" className={`${headingClass} text-center`}>
                Sr No
              </th>
              {columns.map((column) => {
                const direction =
                  sort?.key === column.key ? sort.direction : undefined;
                const Arrow = direction === "desc" ? LuArrowDown : LuArrowUp;
                return (
                  <th
                    key={column.key}
                    scope="col"
                    aria-sort={
                      direction &&
                      (direction === "asc" ? "ascending" : "descending")
                    }
                    className={`${headingClass} ${
                      column.align === "center"
                        ? "text-center"
                        : column.align === "right"
                          ? "text-right"
                          : "text-left"
                    }`}
                  >
                    {column.isAction ? (
                      column.label
                    ) : (
                      <button
                        type="button"
                        title="Click to sort"
                        onClick={() => sortBy(column.key)}
                        className="group relative rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b8d2f5]"
                      >
                        {column.label}
                        {/* Sits in the cell padding, so columns keep their width. */}
                        <Arrow
                          size={11}
                          aria-hidden="true"
                          className={`absolute left-full top-1/2 -translate-y-1/2 ${
                            direction ? "" : "opacity-0 group-hover:opacity-40"
                          }`}
                        />
                      </button>
                    )}
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody className="font-pregular">
            {visibleRows.map((row, index) => {
              const overdue = Boolean(isOverdue?.(row));
              return (
                <tr
                  key={getRowKey(row)}
                  style={{ height: ROW_HEIGHT }}
                  className={
                    overdue
                      ? "bg-[#fff1f1] text-[#8f1d17] hover:bg-[#ffe7e7]"
                      : "even:bg-[#fbfbfe] hover:bg-[#f5f8ff]"
                  }
                >
                  <td
                    className={`border-b border-[#eef1f6] px-2 py-[7px] text-center ${
                      overdue ? "shadow-[inset_3px_0_0_#d62828]" : ""
                    }`}
                  >
                    {start + index + 1}
                  </td>
                  {columns.map((column) => (
                    <td
                      key={column.key}
                      className={`whitespace-nowrap border-b border-[#eef1f6] px-2 py-[7px] ${
                        column.align === "right"
                          ? "text-right"
                          : column.align === "center"
                            ? "text-center"
                            : "text-left"
                      } ${
                        column.strong
                          ? `font-pmedium ${overdue ? "text-[#b42318]" : "text-[#1E3D73]"}`
                          : ""
                      }`}
                    >
                      {column.render ? column.render(row) : row[column.key]}
                    </td>
                  ))}
                </tr>
              );
            })}
            {!visibleRows.length && (
              <tr style={{ height: emptyHeight || undefined }}>
                <td colSpan={columns.length + 1} className="p-6 text-center">
                  {rows.length ? "No rows match your search." : emptyTitle}
                </td>
              </tr>
            )}
            {visibleRows.length > 0 && emptyHeight > 0 && (
              <tr aria-hidden="true" style={{ height: emptyHeight }}>
                <td colSpan={columns.length + 1} />
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <DashboardPagination
        page={currentPage}
        pageSize={pageSize}
        pageSizeOptions={PAGE_SIZE_OPTIONS}
        total={matchingRows.length}
        onPageChange={setPage}
        onPageSizeChange={(size) => {
          setPageSize(size);
          setPage(1);
        }}
      />
    </div>
  );
};

export default DashboardTable;
