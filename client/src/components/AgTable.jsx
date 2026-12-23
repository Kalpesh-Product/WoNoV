import React, {
  useState,
  useMemo,
  useCallback,
  useRef,
  useEffect,
  useContext,
} from "react";
import { AgGridReact } from "ag-grid-react";
import { createPortal } from "react-dom";
import "ag-grid-community/styles/ag-grid.css";
import "ag-grid-community/styles/ag-theme-quartz.css";
import { TextField, MenuItem, Chip, Pagination, IconButton } from "@mui/material";
import { FileDownloadOutlined } from "@mui/icons-material";
import MuiAside from "./MuiAside";
import PrimaryButton from "./PrimaryButton";
import SecondaryButton from "./SecondaryButton";
import { MdFilterAlt, MdFilterAltOff } from "react-icons/md";
import { IoIosSearch } from "react-icons/io";
import { IoFilter } from "react-icons/io5";
import TableDateFilter from "./TableDateFilter";
import TableLoadingSkeleton from "./Tables/TableLoadingSkeleton";
import {
  TableHeaderBorderContext,
  shouldHideTableHeaderDivider,
} from "./TableHeaderBorderContext";
import {
  getToolbarGroupWidth,
  shouldStackTableToolbar,
} from "../utils/tableToolbarSizing";
import {
  filterTableRows,
  getTableDateFields,
  getAdvancedFilterColumns,
  shouldShowTableDateFilter,
} from "../utils/tableFilters";

const EMPTY_TOOLBAR_TABS = [];

const selectedCountChipSx = {
  backgroundColor: "#1E3D73",
  border: "1px solid #1E3D73",
  borderRadius: "7px",
  color: "#ffffff",
  fontFamily: "Poppins-Regular, sans-serif",
  fontSize: "0.875rem",
  fontWeight: 400,
  height: 38,
  lineHeight: "1.25rem",
  "& .MuiChip-label": {
    paddingLeft: "12px",
    paddingRight: "12px",
  },
};

const AgTableComponent = React.memo(
  ({
    data = [],
    columns,
    dropdownColumns = [],
    paginationPageSize,
    exportData,
    exportAction,
    exportButtonContainer,
    exportInTitleRow = false,
    hideFilter,
    advancedFilterAction,
    rowSelection,
    search = true,
    showTableControls = true,
    dateColumn,
    showDateControls,
    toolbarDateControls,
    centerToolbarDates = false,
    toolbarActions,
    toolbarTabs = EMPTY_TOOLBAR_TABS,
    activeToolbarTab,
    onToolbarTabChange,
    bookRoomAction,
    compactToolbar = false,
    dateRangePlaceholders = false,
    tableTitle,
    titleCenterContent,
    titleRightContent,
    handleClick,
    buttonTitle,
/*  */    buttonIcon,
    exportButtonExternalStyles,
    headerActions,
    summaryContent,
    exportBeforeHeaderActions = false,
    searchRowActions,
    searchRowActionsPosition = "left",
    searchBottomContent,
    tableHeight = 400,
    gridHeight = 440,
    autoHeight = false,
    rowHeight = 50,
    fillAvailableHeight = false,
    enableCheckbox, // ✅ New prop to enable checkboxes
    getRowStyle,
    getRowId,
    checkAll,
    disabled,
    handleBatchAction,
    isRowSelectable,
    showSelectedRowCount = false,
    selectedRowCountGroupField,
    showDisabledCheckboxes = false,
    checkboxTooltip,
    batchButton,
    hideTitle,
    hideHeaderDivider,
    tableRef,
    onSelectionChange,
    selectionResetKey,
    isPagination = false,
    serverPagination,
    clientPagination = false,
    paginationPage = 1,
    paginationTotal = 0,
    onPaginationPageChange,
    pageSizeOptions = [],
    onPaginationPageSizeChange,
    serverSearch = false,
    searchValue = "",
    onSearchChange,
    headerBottomContent,
    processExportCell,
    loading = false,
    skeletonRowCount = 6,
    containerClassName = "",
    useMeetingTableCard = true,
    standardToolbarStyle = false,
    searchAlignment = "right",
    exportButtonVariant = "primary",
    titleDivider = false,
    titleFontSize,
    titleNoWrap = false,
  }) => {
    const borderedSectionTitle = useContext(TableHeaderBorderContext);
    const hideToolbarDivider = shouldHideTableHeaderDivider(
      hideHeaderDivider,
      borderedSectionTitle,
      Boolean(!hideTitle && tableTitle),
    );
    const [searchQuery, setSearchQuery] = useState("");
    const [clientPaginationPage, setClientPaginationPage] = useState(1);
    const [clientPaginationPageSize, setClientPaginationPageSize] = useState(
      paginationPageSize || pageSizeOptions?.[0] || 25,
    );
    const [tableDateRange, setTableDateRange] = useState(null);
    const [chosenDateField, setChosenDateField] = useState("");
    const dateFields = useMemo(
      () => getTableDateFields(columns, data, dateColumn),
      [columns, data, dateColumn],
    );
    const dateControlsEnabled = shouldShowTableDateFilter(
      columns,
      dateColumn,
      showDateControls,
    );
    const effectiveDateField = dateFields.some(
      (entry) => entry.field === chosenDateField,
    )
      ? chosenDateField
      : dateFields.find((entry) => entry.field === dateColumn)?.field ||
        dateFields[0]?.field ||
        "";
    const [filters, setFilters] = useState({});
    const [appliedFilters, setAppliedFilters] = useState({});
    const [isFilterDrawerOpen, setFilterDrawerOpen] = useState(false);
    const [selectedRows, setSelectedRows] = useState([]); // ✅ Track selected rows
    const gridRef = useRef(null);
    const setGridInstance = useCallback((instance) => {
      gridRef.current = instance;
      if (tableRef) tableRef.current = instance;
    }, [tableRef]);
    const toolbarRef = useRef(null);
    const toolbarSearchRef = useRef(null);
    const toolbarTabRefs = useRef({});
    const toolbarDateRef = useRef(null);
    const toolbarActionsRef = useRef(null);
    const [stackToolbar, setStackToolbar] = useState(false);
    const normalizedToolbarTabs = useMemo(
      () => toolbarTabs.map((tab) =>
        typeof tab === "string"
          ? { label: tab, value: tab }
          : { ...tab, label: tab.label ?? tab.value, value: tab.value ?? tab.label },
      ),
      [toolbarTabs],
    );
    const [internalToolbarTab, setInternalToolbarTab] = useState(
      () => normalizedToolbarTabs[0]?.value ?? "",
    );
    const selectedToolbarTab = activeToolbarTab ?? internalToolbarTab;
    const [toolbarTabIndicator, setToolbarTabIndicator] = useState({
      left: 0,
      top: 0,
      width: 0,
      height: 0,
    });

    const updateToolbarTabIndicator = useCallback(() => {
      const activeTabNode = toolbarTabRefs.current[selectedToolbarTab];
      if (!activeTabNode) return;
      setToolbarTabIndicator({
        left: activeTabNode.offsetLeft,
        top: activeTabNode.offsetTop,
        width: activeTabNode.offsetWidth,
        height: activeTabNode.offsetHeight,
      });
    }, [selectedToolbarTab]);

    useEffect(() => {
      if (!normalizedToolbarTabs.length) return undefined;
      const frameId = requestAnimationFrame(() => {
        const activeTabNode = toolbarTabRefs.current[selectedToolbarTab];
        const tabScroller = activeTabNode?.parentElement;
        if (activeTabNode && tabScroller) {
          tabScroller.scrollLeft = Math.max(0, activeTabNode.offsetLeft - (tabScroller.clientWidth - activeTabNode.offsetWidth) / 2);
        }
        updateToolbarTabIndicator();
      });
      window.addEventListener("resize", updateToolbarTabIndicator);
      return () => {
        cancelAnimationFrame(frameId);
        window.removeEventListener("resize", updateToolbarTabIndicator);
      };
    }, [normalizedToolbarTabs, selectedToolbarTab, updateToolbarTabIndicator]);

    useEffect(() => {
      if (
        normalizedToolbarTabs.length &&
        !normalizedToolbarTabs.some((tab) => tab.value === selectedToolbarTab)
      ) {
        setInternalToolbarTab(normalizedToolbarTabs[0].value);
      }
    }, [normalizedToolbarTabs, selectedToolbarTab]);
    const previousServerPageRef = useRef(paginationPage);
    const previousSelectionResetKeyRef = useRef(selectionResetKey);

    useEffect(() => {
      if (previousSelectionResetKeyRef.current === selectionResetKey) return;
      previousSelectionResetKeyRef.current = selectionResetKey;
      gridRef.current?.api?.deselectAll();
    }, [selectionResetKey]);

    useEffect(() => {
      if (normalizedToolbarTabs.length) {
        setStackToolbar(false);
        return;
      }
      if (!toolbarRef.current || typeof ResizeObserver === "undefined") return;
      const measure = () => {
        if (!toolbarRef.current) return;
        const actions = toolbarActionsRef.current;
        const actionItems = Array.from(actions?.children || []);
        const actionGap = actions
          ? Number.parseFloat(window.getComputedStyle(actions).columnGap) || 0
          : 0;
        const actionsWidth = getToolbarGroupWidth(
          actionItems.map((child) =>
            Math.max(child.getBoundingClientRect().width, child.scrollWidth),
          ),
          actionGap,
        );
        const dateWidth = Math.max(
          0,
          ...Array.from(toolbarDateRef.current?.children || []).map(
            (child) => child.scrollWidth,
          ),
        );
        setStackToolbar(
          shouldStackTableToolbar({
            width: toolbarRef.current.clientWidth,
            searchWidth: normalizedToolbarTabs.length
              ? toolbarSearchRef.current?.scrollWidth || 0
              : showTableControls && search
                ? 190
                : 0,
            dateWidth,
            actionsWidth,
            gap: compactToolbar ? 8 : 12,
          }),
        );
      };
      const observer = new ResizeObserver(measure);
      [toolbarRef.current, toolbarDateRef.current, toolbarActionsRef.current]
        .filter(Boolean)
        .forEach((element) => observer.observe(element));
      measure();
      return () => observer.disconnect();
    }, [
      showTableControls,
      search,
      normalizedToolbarTabs,
      toolbarDateControls,
      toolbarActions,
      compactToolbar,
      headerActions,
      searchRowActions,
      buttonTitle,
      buttonIcon,
      advancedFilterAction,
      exportAction,
      exportData,
      loading,
    ]);

    const hasCustomDateControls = toolbarDateControls !== undefined;
    const filteredData = useMemo(
      () =>
        filterTableRows(data || [], {
          search:
            showTableControls && search && !serverSearch ? searchQuery : "",
          filters: showTableControls ? appliedFilters : {},
          dateRange:
            showTableControls && dateControlsEnabled && !hasCustomDateControls
              ? tableDateRange
              : null,
          dateField: effectiveDateField,
        }),
      [
        data,
        searchQuery,
        search,
        serverSearch,
        appliedFilters,
        tableDateRange,
        effectiveDateField,
        dateControlsEnabled,
        hasCustomDateControls,
        showTableControls,
      ],
    );

    const clientPaginatedData = useMemo(() => {
      if (!clientPagination) return filteredData;

      const startIndex =
        (clientPaginationPage - 1) * clientPaginationPageSize;
      return filteredData.slice(
        startIndex,
        startIndex + clientPaginationPageSize,
      );
    }, [
      clientPagination,
      clientPaginationPage,
      clientPaginationPageSize,
      filteredData,
    ]);

    useEffect(() => {
      if (!clientPagination) return;

      const lastPage = Math.max(
        1,
        Math.ceil(filteredData.length / clientPaginationPageSize),
      );
      setClientPaginationPage((current) => Math.min(current, lastPage));
    }, [clientPagination, clientPaginationPageSize, filteredData.length]);

    const selectedRowCountText = useMemo(() => {
      if (!showSelectedRowCount) return "";
      if (!selectedRowCountGroupField) return String(selectedRows.length);

      const groupedCounts = selectedRows.reduce((counts, row) => {
        const group = row?.[selectedRowCountGroupField];
        if (group) counts[group] = (counts[group] || 0) + 1;
        return counts;
      }, {});

      return Object.entries(groupedCounts)
        .sort(([first], [second]) => first.localeCompare(second))
        .map(([group, count]) => `${group} - ${count}`)
        .join(" | ") || "0";
    }, [
      selectedRows,
      selectedRowCountGroupField,
      showSelectedRowCount,
    ]);

    useEffect(() => {
      if (serverSearch) setSearchQuery(searchValue || "");
    }, [searchValue, serverSearch]);

    useEffect(() => {
      const previousPage = previousServerPageRef.current;
      previousServerPageRef.current = paginationPage;

      if (!serverPagination || previousPage === paginationPage) return;

      const frameId = requestAnimationFrame(() => {
        gridRef.current?.api?.ensureIndexVisible(0, "top");
      });

      return () => cancelAnimationFrame(frameId);
    }, [paginationPage, serverPagination]);

    const defaultColDef = useMemo(
      () => ({
        resizable: true,
        sortable: true,
        autoHeight: true,
      }),
      [],
    );

    // Get unique values for dropdown columns
    const columnOptions = useMemo(() => {
      const options = {};
      dropdownColumns.forEach((col) => {
        options[col] = [...new Set(data.map((row) => row[col]))];
      });
      return options;
    }, [data, dropdownColumns]);

    const handleSearch = (event) => {
      const rawQuery = event.target.value;
      const query = rawQuery.toLowerCase();
      setSearchQuery(query);
      if (clientPagination) setClientPaginationPage(1);
      if (serverSearch) {
        onSearchChange?.(rawQuery);
        return;
      }
    };

    const handleFilterChange = (field, value) => {
      setFilters((prev) => ({
        ...prev,
        [field]: value,
      }));
    };

    // const removeFilter = (field) => {
    //   setAppliedFilters((prev) => {
    //     const updatedFilters = { ...prev };
    //     delete updatedFilters[field];
    //     return updatedFilters;
    //   });
    //   setFilters((prev) => {
    //     const updatedFilters = { ...prev };
    //     delete updatedFilters[field];
    //     return updatedFilters;
    //   });
    //   applyFilters();
    // };

    // const applyFilters = () => {
    //   setAppliedFilters(filters);
    //   const filtered = data.filter((row) => {
    //     return Object.keys(filters).every((field) => {
    //       const filterValue = filters[field]?.toLowerCase();
    //       return (
    //         !filterValue ||
    //         row[field]?.toString().toLowerCase().includes(filterValue)
    //       );
    //     });
    //   });
    //   setFilteredData(filtered);
    //   setFilterDrawerOpen(false);
    // };

    const applyFilters = (filtersToApply = filters) => {
      const safeFilters =
        filtersToApply && typeof filtersToApply === "object"
          ? filtersToApply?.nativeEvent || filtersToApply?.target
            ? filters
            : filtersToApply
          : filters;

      setAppliedFilters(safeFilters);
      if (clientPagination) setClientPaginationPage(1);
      setFilterDrawerOpen(false);
    };

    const removeFilter = (field) => {
      const updatedFilters = { ...appliedFilters };
      delete updatedFilters[field];
      setFilters(updatedFilters);
      setAppliedFilters(updatedFilters);
      if (clientPagination) setClientPaginationPage(1);
    };

    const clearFilters = () => {
      setFilters({});
      setAppliedFilters({});
      setSearchQuery("");
      if (clientPagination) setClientPaginationPage(1);
      if (serverSearch) onSearchChange?.("");
      setTableDateRange(null);
    };

    const handleSelectionChanged = useCallback(
      (params) => {
        const rows = params.api.getSelectedRows();
        setSelectedRows(rows);
        if (typeof onSelectionChange === "function") {
          onSelectionChange(rows);
        }
        // Re-render cells so renderers that read node.selected (e.g. action buttons) update.
        params.api.refreshCells({ force: true });
      },
      [onSelectionChange],
    );

    const handleActionClick = () => {
      handleBatchAction(selectedRows);
    };

    const formatExportCell = useCallback(
      (params) => {
        const field = params?.column?.getColDef?.()?.field || "";
        const value = params?.value;

        const pageFormattedValue = processExportCell?.(params);
        if (pageFormattedValue !== undefined) return pageFormattedValue;

        if (value === null || value === undefined) return "";

        const stringValue = String(value);
        const normalizedField = field.toLowerCase();
        const isDateTimeField =
          normalizedField.includes("date") ||
          normalizedField.includes("time") ||
          /(at)$/i.test(field);

        // Export date cells as plain values, including empty strings.
        return isDateTimeField ? stringValue.replace(/^'+/, "") : stringValue;
      },
      [processExportCell],
    );

    const renderExportButton = () =>
      exportAction !== undefined ? (
        exportAction
      ) : exportData ? (
        <IconButton
          aria-label="Export table"
          title="Export"
          onClick={() => {
            if (gridRef.current) {
              gridRef.current.api.exportDataAsCsv({
                fileName: `${tableTitle || "table-data"}.csv`,
                allColumns: true,
                columnKeys: getExportColumnKeys(),
                processCellCallback: formatExportCell,
              });
            }
          }}
          sx={{
            width: 36,
            height: 36,
            border: `1px solid ${exportButtonVariant === "light" ? "#dfe6ef" : "#0A2472"}`,
            borderRadius: "12px",
            bgcolor: exportButtonVariant === "light" ? "#fff" : "#0A2472",
            color: exportButtonVariant === "light" ? "#0A2472" : "#fff",
            boxShadow: "0 1px 3px rgba(15, 23, 42, 0.12)",
            "&:hover": { bgcolor: exportButtonVariant === "light" ? "#f5f8ff" : "#081d5b" },
          }}
          className={exportButtonExternalStyles}
        >
          <FileDownloadOutlined />
        </IconButton>
      ) : (
        ""
      );

    const getExportColumnKeys = useCallback(() => {
      if (!gridRef.current?.api) return undefined;

      return gridRef.current.api
        .getAllGridColumns()
        .filter((column) => {
          const colDef = column.getColDef?.() || {};
          const field = (colDef.field || "").toString().toLowerCase();
          const headerName = (colDef.headerName || "").toString().toLowerCase();
          const isActionColumn =
            field.includes("action") || headerName.includes("action");

          return (
            !isActionColumn &&
            !colDef.suppressCsvExport &&
            !colDef.suppressExcelExport
          );
        })
        .map((column) => column.getColId());
    }, []);

    const filterableColumns = useMemo(
      () => getAdvancedFilterColumns(columns),
      [columns],
    );

    const stateSafeColumns = useMemo(
      () =>
        columns.map((column) => {
          if (column.sort === undefined && column.sortIndex === undefined) {
            return column;
          }

          const { sort, sortIndex, ...columnWithoutSortState } = column;
          return {
            ...columnWithoutSortState,
            initialSort: column.initialSort ?? sort,
            initialSortIndex: column.initialSortIndex ?? sortIndex,
          };
        }),
      [columns],
    );

    const modifiedColumns = useMemo(() => {
      if (!enableCheckbox) return stateSafeColumns;

      return [
        {
          field: "",
          headerCheckboxSelection: checkAll, // ✅ Only allow header checkbox when checkAll is true
          checkboxSelection: true,
          showDisabledCheckboxes,
          tooltipValueGetter: checkboxTooltip,
          width: 50,
        },
        ...stateSafeColumns,
      ];
    }, [
      stateSafeColumns,
      enableCheckbox,
      checkAll,
      showDisabledCheckboxes,
      checkboxTooltip,
    ]);

    const effectivePageSize = paginationPageSize || pageSizeOptions?.[0] || 1;

    return (
      <div
        className={`${useMeetingTableCard ? "meeting-table-card" : ""} ${standardToolbarStyle ? "standard-table-controls" : ""} ${titleDivider ? "meeting-table-card--title-divider" : ""} ${containerClassName} w-full min-w-0 max-w-full ${
          fillAvailableHeight ? "flex flex-col flex-1 min-h-0" : ""
        }`}
      >
        {!hideTitle && tableTitle && (
          titleCenterContent ? (
            <div
              className="meeting-table-main-heading grid grid-cols-1 items-center gap-3 pb-4 md:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)]"
              style={titleDivider ? { borderBottom: "1px solid #e5ebf3" } : undefined}
            >
              <span
                className="font-pmedium text-title uppercase text-primary"
                style={{ fontSize: titleFontSize }}
              >
                {tableTitle}
              </span>
              <div className="justify-self-center">{titleCenterContent}</div>
              <div className="justify-self-end">{titleRightContent}</div>
            </div>
          ) : (
            <div
              className={`meeting-table-main-heading flex items-center justify-between gap-3 pb-4 ${titleNoWrap ? "flex-nowrap overflow-x-auto" : "flex-wrap"}`}
              style={titleDivider ? { borderBottom: "1px solid #e5ebf3" } : undefined}
            >
              <span
                className={`font-pmedium text-title uppercase text-primary ${titleNoWrap ? "shrink-0 whitespace-nowrap" : ""}`}
                style={{ fontSize: titleFontSize }}
              >
                {tableTitle}
              </span>
              {titleRightContent}
            </div>
          )
        )}

        {exportButtonContainer &&
          createPortal(renderExportButton(), exportButtonContainer)}

        {/* Custom content below title/actions */}
        {headerBottomContent && (
          <div className="w-full">{headerBottomContent}</div>
        )}

        {!hideToolbarDivider && <hr className="my-2" />}

        {summaryContent && (
          <div className="table-toolbar-summary flex flex-wrap items-center justify-end gap-2 pb-3">
            {summaryContent}
          </div>
        )}

        {(showTableControls ||
          exportData ||
          exportAction ||
          toolbarActions ||
          normalizedToolbarTabs.length > 0 ||
          bookRoomAction ||
          searchRowActions ||
          buttonTitle ||
          headerActions ||
          showSelectedRowCount) && (
          <div
            ref={toolbarRef}
            data-stacked={stackToolbar || undefined}
            data-compact={compactToolbar || undefined}
            data-has-tabs={normalizedToolbarTabs.length > 0 || undefined}
            data-has-date-controls={
              showTableControls &&
              (toolbarDateControls !== undefined || dateControlsEnabled)
                ? "true"
                : undefined
            }
            className={`table-toolbar grid w-full min-w-0 max-w-full items-center bg-[#f5f7fa] py-2 ${compactToolbar ? "gap-2" : "gap-3"}`}
            style={{
              ...(centerToolbarDates ? { position: "relative" } : {}),
              ...(searchAlignment === "left" && !stackToolbar && !normalizedToolbarTabs.length
                ? { gridTemplateColumns: "minmax(180px, 280px) minmax(0, 1fr) auto" }
                : {}),
              ...(titleDivider ? { borderTop: 0, borderRadius: 0, marginTop: 0 } : {}),
            }}
          >
            {normalizedToolbarTabs.length > 0 ? (
              <div
                ref={toolbarSearchRef}
                className="table-toolbar-search relative flex min-w-0 flex-nowrap items-center gap-2"
                role="tablist"
                aria-label="Table status filters"
              >
                {showTableControls && search && (
                  <TextField
                    label="Search"
                    variant="outlined"
                    size="small"
                    value={searchQuery}
                    onChange={handleSearch}
                    placeholder="Search"
                    sx={{ width: "100%", maxWidth: 190, minWidth: 0 }}
                    InputProps={{
                      startAdornment: <IoIosSearch size={20} style={{ marginRight: 8 }} />,
                    }}
                  />
                )}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute rounded-xl bg-[#0A2472] shadow-md shadow-[#0A2472]/40 transition-all duration-700 ease-in-out"
                  style={{
                    left: toolbarTabIndicator.left,
                    top: toolbarTabIndicator.top,
                    width: toolbarTabIndicator.width,
                    height: toolbarTabIndicator.height,
                    opacity: toolbarTabIndicator.width ? 1 : 0,
                  }}
                />
                {normalizedToolbarTabs.map((tab) => {
                  const isSelected = selectedToolbarTab === tab.value;
                  return (
                    <button
                      key={tab.value}
                      ref={(node) => {
                        toolbarTabRefs.current[tab.value] = node;
                      }}
                      type="button"
                      role="tab"
                      aria-selected={isSelected}
                      onClick={() => {
                        setInternalToolbarTab(tab.value);
                        onToolbarTabChange?.(tab.value);
                      }}
                      className={`relative z-10 shrink-0 whitespace-nowrap rounded-xl px-3 py-2 text-sm font-pmedium transition-all duration-200 ${
                        isSelected
                          ? "text-white"
                          : "bg-[#f3f6fc] text-[#1E3D73] shadow-[inset_0_0_0_1px_rgba(30,61,115,0.05)] hover:bg-[#eaf2ff] hover:shadow-[inset_0_0_0_1px_rgba(30,61,115,0.12)]"
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>
            ) : showTableControls && search ? (
              <div
                className="table-toolbar-search flex min-w-0 flex-wrap items-center gap-3"
                style={searchAlignment === "left" && !stackToolbar && !normalizedToolbarTabs.length
                  ? { gridColumn: 1, width: "100%", justifySelf: "start" }
                  : undefined}
              >
                <TextField
                  label="Search"
                  variant="outlined"
                  size="small"
                  value={searchQuery}
                  onChange={handleSearch}
                  placeholder="Search"
                  sx={{
                    width: "100%",
                    maxWidth: 190,
                    minWidth: 0,
                  }}
                  InputProps={{
                    startAdornment: (
                      <IoIosSearch size={20} style={{ marginRight: 8 }} />
                    ),
                  }}
                />
                {searchRowActionsPosition === "left" && searchRowActions
                  ? searchRowActions
                  : ""}
                {showSelectedRowCount &&
                  selectedRows.length > 0 &&
                  searchRowActionsPosition === "left" && (
                    <Chip
                      label={`Approval Count : ${selectedRowCountText}`}
                      sx={selectedCountChipSx}
                    />
                  )}
              </div>
            ) : (
              <></>
            )}
            {showTableControls &&
              (toolbarDateControls !== undefined || dateControlsEnabled) && (
                <div
                  ref={toolbarDateRef}
                  className={`${centerToolbarDates ? "table-toolbar-centered-dates" : "table-toolbar-dates"} flex w-max min-w-0 items-center justify-center justify-self-center`}
                  style={centerToolbarDates
                    ? stackToolbar
                      ? { gridColumn: "1 / -1", width: "100%", justifySelf: "center" }
                      : { gridColumn: "1 / -1", position: "absolute", left: "50%", transform: "translateX(-50%)" }
                    : undefined}
                  title={
                    toolbarDateControls === undefined && serverPagination
                      ? "Date filter applies to currently loaded rows"
                      : undefined
                  }
                >
                  {toolbarDateControls !== undefined ? (
                    toolbarDateControls
                  ) : (
                    <TableDateFilter
                      fields={dateFields}
                      field={effectiveDateField}
                      onFieldChange={setChosenDateField}
                      range={tableDateRange}
                      onChange={setTableDateRange}
                      showPlaceholders={dateRangePlaceholders}
                      showFieldSelector={dateRangePlaceholders}
                    />
                  )}
                </div>
              )}
            <div
              ref={toolbarActionsRef}
              className={`table-toolbar-actions flex w-max min-w-0 max-w-full flex-wrap items-center justify-end justify-self-end ${compactToolbar ? "gap-2" : "gap-4"}`}
              style={searchAlignment === "left" && !stackToolbar && !normalizedToolbarTabs.length
                ? { gridColumn: 3 }
                : undefined}
            >
              {normalizedToolbarTabs.length > 0 && (
                <TextField
                  select
                  size="small"
                  label="Select Filter"
                  value={selectedToolbarTab}
                  onChange={(event) => {
                    setInternalToolbarTab(event.target.value);
                    onToolbarTabChange?.(event.target.value);
                  }}
                  className="table-toolbar-filter-select shrink-0"
                  sx={{
                    width: 165,
                    "&": { backgroundColor: "transparent !important" },
                    "& .MuiOutlinedInput-root": {
                      backgroundColor: "#fff",
                      borderRadius: "12px",
                    },
                  }}
                  SelectProps={{ MenuProps: { PaperProps: { sx: { maxHeight: 280 } } } }}
                >
                  {normalizedToolbarTabs.map((tab) => (
                    <MenuItem key={tab.value} value={tab.value}>{tab.label}</MenuItem>
                  ))}
                </TextField>
              )}
              {buttonTitle && (
                <PrimaryButton
                  title={buttonTitle}
                  icon={buttonIcon}
                  handleSubmit={handleClick}
                  disabled={disabled}
                />
              )}
              {headerActions}
              {searchRowActionsPosition === "right" && searchRowActions
                ? searchRowActions
                : ""}
              {searchRowActionsPosition === "aboveFilter"
                ? searchRowActions
                : null}
              {showSelectedRowCount &&
                selectedRows.length > 0 &&
                searchRowActionsPosition !== "left" && (
                  <Chip
                    label={`Approval Count : ${selectedRowCountText}`}
                    sx={selectedCountChipSx}
                  />
                )}
              {toolbarActions}
              {!exportButtonContainer && renderExportButton()}
              {showTableControls && advancedFilterAction}
              {!showTableControls ||
              hideFilter ||
              advancedFilterAction ||
              !filterableColumns.length ? (
                ""
              ) : (
                <IconButton
                  aria-label="Advanced filter"
                  title="Advanced filter"
                  onClick={() => setFilterDrawerOpen(true)}
                  sx={{
                    width: 36,
                    height: 36,
                    border: "1px solid #e2e8f0",
                    borderRadius: "12px",
                    bgcolor: "#fff",
                    color: "#0f172a",
                    boxShadow: "0 1px 3px rgba(15, 23, 42, 0.08)",
                    "&:hover": { bgcolor: "#f8fafc" },
                  }}
                >
                  <IoFilter />
                </IconButton>
              )}
              {bookRoomAction}
            </div>
          </div>
        )}
        {showTableControls &&
          serverPagination &&
          ((dateControlsEnabled && tableDateRange) ||
            Object.values(appliedFilters).some(Boolean)) && (
            <p className="pb-2 text-xs text-gray-500">
              Date and advanced filters apply to loaded rows on this page.
            </p>
          )}
        {searchBottomContent ? (
          <div className="w-full pb-3">{searchBottomContent}</div>
        ) : null}
        <div className="flex gap-2">
          {showTableControls &&
            Object.keys(appliedFilters).map((field) =>
              appliedFilters[field] ? (
                <Chip
                  key={field}
                  label={`${field}: ${appliedFilters[field]}`}
                  onDelete={() => removeFilter(field)}
                />
              ) : null,
            )}
        </div>

        <MuiAside
          open={isFilterDrawerOpen}
          onClose={() => setFilterDrawerOpen(false)}
          title="Advanced Filter"
        >
          {filterableColumns.map((column) =>
            dropdownColumns.includes(column.field) ? (
              <TextField
                key={column.field}
                label={column.headerName}
                variant="outlined"
                size="small"
                select
                fullWidth
                margin="normal"
                value={filters[column.field] || ""}
                onChange={(e) =>
                  handleFilterChange(column.field, e.target.value)
                }
              >
                <MenuItem value="">All</MenuItem>
                {columnOptions[column.field]?.map((option) => (
                  <MenuItem key={option} value={option}>
                    {option}
                  </MenuItem>
                ))}
              </TextField>
            ) : (
              <TextField
                key={column.field}
                label={column.headerName}
                variant="outlined"
                size="small"
                fullWidth
                margin="normal"
                value={filters[column.field] || ""}
                onChange={(e) =>
                  handleFilterChange(column.field, e.target.value)
                }
              />
            ),
          )}
          <div className="flex items-center gap-4 justify-center py-4">
            <PrimaryButton title="Apply Filters" handleSubmit={applyFilters} />
            <SecondaryButton
              title="Clear Filters"
              handleSubmit={clearFilters}
            />
          </div>
        </MuiAside>

        <div
          className={`ag-theme-quartz border-none w-full font-pregular ${
            fillAvailableHeight ? "flex-1 min-h-0" : ""
          }`}
          style={fillAvailableHeight || autoHeight ? undefined : { height: gridHeight }}
        >
          {loading ? (
            <TableLoadingSkeleton
              columns={modifiedColumns}
              rowCount={skeletonRowCount}
            />
          ) : (
          <AgGridReact
            domLayout={autoHeight ? "autoHeight" : undefined}
            ref={setGridInstance}
            rowData={clientPaginatedData}
            getRowId={getRowId}
            columnDefs={modifiedColumns} // ✅ Use modified columns with checkboxes
            defaultColDef={defaultColDef}
            pagination={isPagination && !serverPagination && !clientPagination}
            isRowSelectable={isRowSelectable}
            tooltipShowDelay={checkboxTooltip ? 300 : undefined}
            paginationPageSize={paginationPageSize}
            // paginationPageSize={false}
            suppressCellSelection={false}
            enableCellTextSelection={true}
            rowHeight={rowHeight}
            rowSelection={
              enableCheckbox ? (checkAll ? "multiple" : "single") : rowSelection
            }
            suppressRowClickSelection={enableCheckbox}
            onSelectionChanged={handleSelectionChanged}
            getRowStyle={getRowStyle}
            className="font-pregular"
            rowBuffer={20} // ✅ Defines how many extra rows to render outside viewport
            cacheBlockSize={paginationPageSize} // ✅ Controls how many rows to fetch per block
            suppressRowVirtualization={false} // ✅ Ensures row virtualization is active
            suppressColumnVirtualisation={false} // ✅ Ensures column virtualization is active
            suppressScrollOnNewData
          />
          )}
        </div>
        {serverPagination && paginationTotal > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-3 px-2 py-4">
            <div className="flex flex-wrap items-center gap-3">
              {pageSizeOptions?.length > 0 && onPaginationPageSizeChange && (
                <TextField
                  select
                  size="small"
                  value={paginationPageSize || pageSizeOptions[0]}
                  onChange={(e) =>
                    onPaginationPageSizeChange?.(Number(e.target.value))
                  }
                  sx={{
                    minWidth: 88,
                    "& .MuiOutlinedInput-input": {
                      py: 1,
                    },
                  }}
                >
                  {pageSizeOptions.map((option) => (
                    <MenuItem key={option} value={option}>
                      {option}
                    </MenuItem>
                  ))}
                </TextField>
              )}

              <span className="font-pregular text-sm text-gray-600">
                {`${(paginationPage - 1) * effectivePageSize + 1}-${Math.min(
                  paginationPage * effectivePageSize,
                  paginationTotal,
                )} of ${paginationTotal}`}
              </span>
            </div>

            <Pagination
              page={paginationPage}
              count={Math.ceil(paginationTotal / effectivePageSize)}
              onChange={(_, nextPage) => onPaginationPageChange?.(nextPage)}
              color="primary"
              showFirstButton
              showLastButton
            />
          </div>
        )}
        {clientPagination && filteredData.length > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-3 px-2 py-4">
            <div className="flex flex-wrap items-center gap-3">
              {pageSizeOptions?.length > 0 && (
                <TextField
                  select
                  size="small"
                  value={clientPaginationPageSize}
                  onChange={(event) => {
                    setClientPaginationPageSize(Number(event.target.value));
                    setClientPaginationPage(1);
                  }}
                  sx={{
                    minWidth: 88,
                    "& .MuiOutlinedInput-input": {
                      py: 1,
                    },
                  }}
                >
                  {pageSizeOptions.map((option) => (
                    <MenuItem key={option} value={option}>
                      {option}
                    </MenuItem>
                  ))}
                </TextField>
              )}

              <span className="font-pregular text-sm text-gray-600">
                {`${
                  (clientPaginationPage - 1) * clientPaginationPageSize + 1
                }-${Math.min(
                  clientPaginationPage * clientPaginationPageSize,
                  filteredData.length,
                )} of ${filteredData.length}`}
              </span>
            </div>

            <Pagination
              page={clientPaginationPage}
              count={Math.ceil(
                filteredData.length / clientPaginationPageSize,
              )}
              onChange={(_, nextPage) => setClientPaginationPage(nextPage)}
              color="primary"
              showFirstButton
              showLastButton
            />
          </div>
        )}

        {/* Floating Action Button */}
        {/* {selectedRows.length > 0 && isTableInView && (
          <div
            className="fixed bottom-8 right-[38rem] bg-blue-600 text-white px-6 py-3 rounded-full shadow-lg cursor-pointer hover:bg-blue-700 transition motion-preset-slide-up-sm"
            onClick={handleActionClick}>
            Mark as Done ({selectedRows.length})
          </div>
        )} */}
      </div>
    );
  },
);

AgTableComponent.displayName = "AgTable";

const AgTable = React.memo(AgTableComponent);

export default AgTable;
