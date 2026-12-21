import React, { useMemo, useState, useRef, useEffect } from "react";
import { DateRangePicker } from "react-date-range";
import { addDays } from "date-fns";
import dayjs from "dayjs";
import AgTable from "../AgTable";
import PrimaryButton from "../PrimaryButton";
import humanDate from "../../utils/humanDateForamt";
import { Button, IconButton, MenuItem, Popover, TextField } from "@mui/material";
import { filterTableRows, parseTableDate, getCurrentMonthDateRange } from "../../utils/tableFilters";
import { DatePicker } from "@mui/x-date-pickers";
import { MdCalendarToday, MdChevronLeft, MdChevronRight } from "react-icons/md";
import { Add, FileDownloadOutlined } from "@mui/icons-material";
import "react-date-range/dist/styles.css";
import "react-date-range/dist/theme/default.css";

const EMPTY_TOOLBAR_TABS = [];

const YearWiseTable = ({
  data = [],
  columns = [],
  dateColumn,
  dateFilterOptions = [],
  formatTime = true,
  formatDate = true,
  tableHeight,
  gridHeight,
  autoHeight = false,
  tableTitle,
  exportFileName,
  buttonTitle,
  buttonIcon,
  buttonDisabled,
  handleSubmit,
  secondaryButtonTitle,
  secondaryButtonDisabled,
  handleSecondarySubmit,
  middleButtonTitle,
  middleButtonDisabled,
  handleMiddleSubmit,
  toolbarActions,
  toolbarDateControls,
  tableDataFilter,
  titleRightContent,
  headerActions,
  summaryContent,
  checkbox,
  checkAll,
  key,
  exportData,
  exportAllColumns = false,
  dropdownColumns = [],
  handleBatchAction,
  batchButton,
  batchButtonPosition = "left",
  isRowSelectable,
  showSelectedRowCount = false,
  selectedRowCountGroupField,
  getRowId,
  hideTitle = true,
  search = true,
  hideFilter = false,
  showTableControls = true,
  showEmptyTable = false,
  onMonthChange,
  onDateFilterChange,
  totalKey = "actualAmount",
  showDateNavigator = false,
  hideDateControls = false,
  disableDateFilter = false,
  filterOnlyAfterDateChange = false,
  dateRangePlaceholders = false,
  selectedDateLabel = "",
  selectedDate,
  onSelectedDateChange,
  onPreviousDay,
  onNextDay,
  customExportTitle,
  handleCustomExport,
  customExportDisabled = false,
  exportButtonTitle = "Export",
  exportButtonVariant = "primary",
  initialDateRange,
  taskExportDateTimeFormatting = false,
  preserveCurrentMonthRange = false,
  serverPagination = false,
  clientPagination = false,
  paginationPageSize,
  paginationPage = 1,
  paginationTotal = 0,
  onPaginationPageChange,
  pageSizeOptions = [],
  onPaginationPageSizeChange,
  serverSearch = false,
  searchValue = "",
  onSearchChange,
  getRowStyle,
  compactToolbar = false,
  loading = false,
  toolbarTabs = EMPTY_TOOLBAR_TABS,
  activeToolbarTab,
  onToolbarTabChange,
  showMeetingUtilityActions = false,
  onBookRoom,
  containerClassName = "",
  useMeetingTableCard = false,
  rowHeight = 50,
  hideHeaderDivider,
  searchAlignment = "right",
  titleDivider = false,
  removePageFrame = false,
  standardTableStyle = false,
}) => {
  const agGridRef = useRef(null);
  const [exportTable, setExportTable] = useState(false);
  const [selectedRows, setSelectedRows] = useState([]);
  const today = useMemo(() => dayjs(), []);
  const [selectedDateField, setSelectedDateField] = useState(dateColumn);
  const activeDateField = dateFilterOptions.some((option) => option.field === selectedDateField)
    ? selectedDateField : dateFilterOptions[0]?.field || dateColumn;
  const navigatorButtonSx = {
    alignItems: "center",
    backgroundColor: "#1e3d73",
    border: "1px solid #1e3d73",
    borderRadius: "6px",
    color: "#fff",
    display: "flex",
    height: 38,
    justifyContent: "center",
    width: 38,
  };

  // const [dateRange, setDateRange] = useState([]);
  const [dateRange, setDateRange] = useState(() =>
    initialDateRange
      ? [
          {
            ...initialDateRange,
            key: initialDateRange.key || "selection",
          },
        ]
      : [],
  );

  const [isUserChangedRange, setIsUserChangedRange] = useState(false);
  // Handle user-initiated date change
  const handleDateRangeChange = (item) => {
    setDateRange([item.selection]);
    setIsUserChangedRange(true); // 👈 mark that the user made a change
  };

  useEffect(() => {
    if (!dateColumn || showDateNavigator || isUserChangedRange) return; // ✅ skip if user manually changed or parent controls date navigation
    // if (!dateColumn || isUserChangedRange) return; // ✅ skip if user manually changed

    if (disableDateFilter) return;

    if (initialDateRange) {
      setDateRange([
        {
          ...initialDateRange,
          key: initialDateRange.key || "selection",
        },
      ]);
      return;
    }

    const currentMonthStart = today.startOf("month");
    const currentMonthEnd = today.endOf("month");

    if (preserveCurrentMonthRange || dateRangePlaceholders) {
      setDateRange([
        {
          startDate: currentMonthStart.toDate(),
          endDate: currentMonthEnd.toDate(),
          key: "selection",
        },
      ]);
      return;
    }

    if (!data.length) {
      setDateRange([getCurrentMonthDateRange()]);
      return;
    }

    const monthHasData = data.some((item) => {
      const date = dayjs(item[dateColumn]);
      return (
        date.isValid() &&
        date.isAfter(currentMonthStart.subtract(1, "day")) &&
        date.isBefore(currentMonthEnd.add(1, "day"))
      );
    });

    if (monthHasData) {
      setDateRange([
        {
          startDate: currentMonthStart.toDate(),
          endDate: currentMonthEnd.toDate(),
          key: "selection",
        },
      ]);
      return;
    }

    const validDates = data
      .map((item) => dayjs(item[dateColumn]))
      .filter((d) => d.isValid())
      .sort((a, b) => b.valueOf() - a.valueOf());

    if (validDates.length > 0) {
      const latest = validDates[0];
      setDateRange([
        {
          startDate: latest.startOf("month").toDate(),
          endDate: latest.endOf("month").toDate(),
          key: "selection",
        },
      ]);
      return;
    }

    setDateRange([
      {
        startDate: addDays(new Date(), -30),
        endDate: new Date(),
        key: "selection",
      },
    ]);
  }, [
    data,
    dateColumn,
    disableDateFilter,
    initialDateRange,
    isUserChangedRange,
    preserveCurrentMonthRange,
    dateRangePlaceholders,
    showDateNavigator,
    today,
  ]);
  // }, [data, dateColumn, isUserChangedRange, today]);

  const [anchorEl, setAnchorEl] = useState(null);
  const open = Boolean(anchorEl);
  const handleOpenCalendar = (e) => setAnchorEl(e.currentTarget);
  const handleCloseCalendar = () => setAnchorEl(null);

  const validDateSet = useMemo(() => {
    const set = new Set();
    data.forEach((item) => {
      const date = parseTableDate(item[`${activeDateField}Raw`] ?? item[activeDateField]);
      if (date) set.add(dayjs(date).format("YYYY-MM-DD"));
    });
    return set;
  }, [data, activeDateField]);

  const filteredData = useMemo(() => {
    if (
      disableDateFilter ||
      serverPagination ||
      !showTableControls ||
      (filterOnlyAfterDateChange && !isUserChangedRange) ||
      (dateRangePlaceholders && !isUserChangedRange) ||
      showDateNavigator ||
      !activeDateField ||
      dateRange.length === 0 ||
      !dateRange[0]
    )
      return data;
    //if (!dateColumn || dateRange.length === 0 || !dateRange[0]) return data;

    return filterTableRows(data, { dateRange: dateRange[0], dateField: activeDateField });
  }, [data, activeDateField, dateRange, disableDateFilter, filterOnlyAfterDateChange, serverPagination, showDateNavigator, dateRangePlaceholders, isUserChangedRange, showTableControls]);
  // }, [data, dateColumn, dateRange]);

  useEffect(() => {
    if (!onDateFilterChange) return;
    onDateFilterChange({
      isDateFilterActive: isUserChangedRange,
      filteredData,
      selectedRange: dateRange[0] || null,
    });
  }, [dateRange, filteredData, isUserChangedRange, onDateFilterChange]);

  const rangeTotal = useMemo(() => {
    if (!filteredData.length || !totalKey) return 0;

    return filteredData.reduce((sum, item) => {
      const rawValue = item[totalKey];
      const numericValue = parseFloat(
        String(rawValue || "0").replace(/,/g, ""),
      );
      return sum + (isNaN(numericValue) ? 0 : numericValue);
    }, 0);
  }, [filteredData, totalKey]);

  useEffect(() => {
    if (!onMonthChange || !filteredData.length) return;

    const total = filteredData.reduce((sum, item) => {
      const amt = parseFloat(
        String(item.actualAmount || item.projectedAmount || "0").replace(
          /,/g,
          "",
        ),
      );
      return sum + (isNaN(amt) ? 0 : amt);
    }, 0);

    onMonthChange(total);
  }, [filteredData, onMonthChange]);

  const formattedColumns = useMemo(() => {
    return columns.map((col) => {
      if (col.field?.toLowerCase().includes("date")) {
        return {
          ...col,
          valueFormatter: (params) => {
            if (typeof params.value === "string") {
              const trimmedValue = params.value.trim();
              if (/^\d{2}-\d{2}-\d{4}$/.test(trimmedValue)) {
                return trimmedValue;
              }
            }

            const date = dayjs(params.value);
            if (!date.isValid()) return params.value;
            // if (formatTime) return date.format("hh:mm A");
            if (col.includeTime) return date.format("DD-MM-YYYY hh:mm A");
            if (formatDate) return date.format("DD-MM-YYYY");
            return params.value;
          },
        };
      }
      if (col.field?.toLowerCase().includes("time")) {
        return {
          ...col,
          valueFormatter: (params) => {
            const date = dayjs(params.value);
            if (!date.isValid()) return params.value;
            if (formatTime) return date.format("hh:mm A");
            // if (formatDate) return date.format("DD-MM-YYYY");
            return params.value;
          },
        };
      }
      return col;
    });
  }, [columns, formatDate, formatTime]);

  const finalTableData = useMemo(() => {
    const visibleData = typeof tableDataFilter === "function"
      ? filteredData.filter(tableDataFilter)
      : filteredData;
    return visibleData.map((item, index) => ({
      ...item,
      srNo: item.srNo ?? index + 1,
      date: humanDate(item[dateColumn]),
    }));
  }, [filteredData, dateColumn, tableDataFilter]);


  // const handleExportPass = () => {
  //   if (agGridRef.current) {
  //     agGridRef.current.api.exportDataAsCsv({
  //       fileName: `${tableTitle || "data"}.csv`,
  //       allColumns: exportAllColumns,
  //       columnKeys: formattedColumns.map((col) => col.field).filter(Boolean),
  //     });
  //   }
  // };
  const handleExportPass = () => {
    if (agGridRef.current?.api) {
      agGridRef.current.api.exportDataAsCsv({
        fileName: `${exportFileName || tableTitle || "data"}.csv`,
        allColumns: exportAllColumns,
        processCellCallback: (params) => {
          const field = params?.column?.getColDef?.()?.field || "";
          const value = params?.value;
          const exportFormat = params?.column?.getColDef?.()?.exportFormat;

          if (value === null || value === undefined) return "";

          const normalizedField = field.toLowerCase();
          if (taskExportDateTimeFormatting) {
            if (exportFormat === "date" && /^\d{2}-\d{2}-\d{4}$/.test(String(value))) {
              return String(value);
            }

            const parsedValue = dayjs(value);

            if (parsedValue.isValid()) {
              if (exportFormat === "datetime") {
                return parsedValue.format("DD-MM-YYYY hh:mm A");
              }

              if (exportFormat === "datetime-comma") {
                return parsedValue.format("DD-MM-YYYY, hh:mm A");
              }

              if (exportFormat === "time") {
                return parsedValue.format("hh:mm A");
              }

              if (exportFormat === "date") {
                return parsedValue.format("DD-MM-YYYY");
              }

              if (normalizedField.includes("date")) {
                return parsedValue.format("DD-MM-YYYY");
              }

              if (normalizedField.includes("time")) {
                return parsedValue.format("hh:mm A");
              }
            }
          }

          const shouldPreserveAsText = /(at)$/i.test(field);

          const stringValue = String(value);

          if (!shouldPreserveAsText) return stringValue;

          return stringValue.startsWith(" ") ? stringValue : `${stringValue}`;
        },
        columnKeys: formattedColumns
          .filter((col) => !col.field?.toLowerCase().includes("action"))
          .map((col) => col.field)
          .filter(Boolean),
      });
    }
  };

  const meetingUtilityActions = showMeetingUtilityActions ? (
    <div className="flex shrink-0 items-center gap-1.5">
      <IconButton
        aria-label="Download table"
        title="Download"
        onClick={handleExportPass}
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
        <FileDownloadOutlined />
      </IconButton>
    </div>
  ) : null;
  const bookRoomAction = onBookRoom ? (
    <Button
      data-meeting-booking-action
      variant="contained"
      startIcon={<Add />}
      onClick={onBookRoom}
      sx={{
        height: 38,
        borderRadius: "999px",
        px: 1.5,
        bgcolor: "#0A2472",
        fontSize: 12,
        fontWeight: 700,
        whiteSpace: "nowrap",
        textTransform: "none",
        "&:hover": { bgcolor: "#081d5b" },
      }}
    >
      Booking
    </Button>
  ) : null;
  const combinedHeaderActions = showMeetingUtilityActions ? (
    <>
      {headerActions}
      {meetingUtilityActions}
    </>
  ) : headerActions;

  const hasVisibleDateControls =
    !hideDateControls && (showDateNavigator || Boolean(dateRange[0]));

  const dateControls = (<>
{!hideDateControls &&
        !showDateNavigator &&
        dateRange.length > 0 &&
        dateRange[0] && (
          <div className={`flex w-max shrink-0 items-center justify-center ${compactToolbar ? "gap-1.5" : "gap-2"}`}>
            {dateRangePlaceholders && dateFilterOptions.length > 1 && (
              <TextField select size="small" label="Filter date" value={activeDateField} onChange={(event) => setSelectedDateField(event.target.value)} sx={{ minWidth: compactToolbar ? 115 : 130 }}>
                {dateFilterOptions.map((option) => <MenuItem key={option.field} value={option.field}>{option.label}</MenuItem>)}
              </TextField>
            )}
            {/* Date information here */}

            <div className={`flex flex-nowrap items-center ${compactToolbar ? "gap-1.5" : "gap-2"}`}>
              <div className={`whitespace-nowrap rounded-md border-[1px] border-primary py-1 ${compactToolbar ? "px-3" : "px-6"}`}>
                <span className="text-gray-600 text-content font-pregular">
                  {dateRangePlaceholders && !isUserChangedRange ? "Start date" : dayjs(dateRange[0].startDate).format("DD MMM YYYY")}
                </span>{" "}
              </div>

              <div className={`whitespace-nowrap rounded-md border-[1px] border-primary py-1 ${compactToolbar ? "px-3" : "px-6"}`}>
                <span className="text-gray-600 text-content font-pregular">
                  {dateRangePlaceholders && !isUserChangedRange ? "End date" : dayjs(dateRange[0].endDate).format("DD MMM YYYY")}
                </span>
              </div>
            </div>
            <div
              className="p-2 rounded-md bg-primary text-white cursor-pointer hover:bg-[#1E3D55]"
              onClick={handleOpenCalendar}
            >
              <MdCalendarToday size={19} />
            </div>
          </div>
        )}
{!hideDateControls && showDateNavigator && (
        // <div className="flex flex-wrap items-center gap-2">
        //   <PrimaryButton title="<" handleSubmit={onPreviousDay} />
        //   <div className="px-6 py-1 rounded-md border-primary border-[1px] min-w-[170px] text-center">
        //     <span className="text-gray-600 text-content font-pregular">
        //       {selectedDateLabel}
        //     </span>
        //   </div>
        //   <PrimaryButton title=">" handleSubmit={onNextDay} />
        // </div>
        <div className="flex w-max shrink-0 justify-center items-center gap-3">
          {/* Previous Button */}
          <button
            type="button"
            onClick={onPreviousDay}
            style={navigatorButtonSx}
            className="hover:opacity-90 transition-all"
          >
            <MdChevronLeft size={22} />
          </button>

          {selectedDate && onSelectedDateChange ? (
            <DatePicker
              format="ddd, MMMM D, YYYY"
              value={dayjs(selectedDate)}
              onChange={(value) => {
                if (value?.isValid?.()) {
                  onSelectedDateChange(value.startOf("day"));
                }
              }}
              slotProps={{
                textField: {
                  size: "small",
                  sx: {
                    width: 245,
                    "& .MuiOutlinedInput-root": {
                      borderRadius: "6px",
                      height: 38,
                    },
                    "& .MuiOutlinedInput-notchedOutline": {
                      borderColor: "#1e3d73",
                    },
                    "& .MuiOutlinedInput-root:hover .MuiOutlinedInput-notchedOutline":
                      {
                        borderColor: "#1e3d73",
                      },
                    "& .MuiOutlinedInput-root.Mui-focused .MuiOutlinedInput-notchedOutline":
                      {
                        borderColor: "#1e3d73",
                      },
                    "& .MuiInputBase-input": {
                      color: "#111827",
                      fontSize: "0.875rem",
                    },
                    "& .MuiSvgIcon-root": {
                      color: "#1e3d73",
                    },
                  },
                },
              }}
            />
          ) : (
            <div className="px-4 py-1.5 rounded-lg border border-primary min-w-[140px] text-center bg-white">
              <span className="text-gray-600 text-sm font-pregular">
                {selectedDateLabel}
              </span>
            </div>
          )}

          {/* Next Button */}
          <button
            type="button"
            onClick={onNextDay}
            style={navigatorButtonSx}
            className="hover:opacity-90 transition-all"
          >
            <MdChevronRight size={22} />
          </button>
        </div>
      )}
{!hideDateControls && (
            <Popover
              open={open}
              anchorEl={anchorEl}
              onClose={handleCloseCalendar}
              anchorOrigin={{
                vertical: "bottom",
                horizontal: "left",
              }}
            >
              {dateRange.length > 0 && (
                <DateRangePicker
                  onChange={handleDateRangeChange}
                  moveRangeOnFirstSelection={false}
                  ranges={dateRange}
                  direction="vertical"
                  dayContentRenderer={(date) => {
                    const dateStr = dayjs(date).format("YYYY-MM-DD");
                    const hasData = validDateSet.has(dateStr);
                    return (
                      <div className="overflow-hidden">
                        <div
                          style={{
                            backgroundColor: hasData ? "white" : "transparent",
                            borderBottom: hasData ? "4px solid #1E3D73" : "",
                            borderTopLeftRadius: "5px",
                            borderTopRightRadius: "5px",
                            height: "25px",
                            width: "25px",
                            fontWeight: hasData ? "bold" : "normal",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                          }}
                        >
                          {date.getDate()}
                        </div>
                      </div>
                    );
                  }}
                />
              )}
            </Popover>
          )}
  </>);
  const operationControls = (<>
    {toolbarActions}
    {secondaryButtonTitle && <PrimaryButton title={secondaryButtonTitle} handleSubmit={handleSecondarySubmit} disabled={secondaryButtonDisabled} />}
    {middleButtonTitle && <PrimaryButton title={middleButtonTitle} handleSubmit={handleMiddleSubmit} disabled={middleButtonDisabled} />}
  </>);
  const exportControls = customExportTitle && handleCustomExport ? (
            <PrimaryButton
              title={customExportTitle}
              handleSubmit={handleCustomExport}
              disabled={customExportDisabled}
            />
          ) : exportData ? (
            <IconButton
              aria-label={exportButtonTitle}
              title={exportButtonTitle}
              onClick={handleExportPass}
              disabled={loading}
              sx={{
                width: 36,
                height: 36,
                border: `1px solid ${exportButtonVariant === "light" ? "#d1d5db" : "#0A2472"}`,
                borderRadius: "12px",
                bgcolor: exportButtonVariant === "light" ? "#fff" : "#0A2472",
                color: exportButtonVariant === "light" ? "#0A2472" : "#fff",
                boxShadow: "0 1px 3px rgba(15, 23, 42, 0.12)",
                "&:hover": { bgcolor: exportButtonVariant === "light" ? "#f8fafc" : "#081d5b" },
                "&.Mui-disabled": {
                  bgcolor: exportButtonVariant === "light" ? "#fff" : "#0A2472",
                  color: exportButtonVariant === "light" ? "#0A2472" : "#fff",
                  opacity: 0.6,
                },
              }}
            >
              <FileDownloadOutlined />
            </IconButton>
          ) : undefined;

  return (
    <div className={`flex flex-col gap-4 meeting-table-card ${removePageFrame || standardTableStyle ? "meeting-table-card--page-frame-removed" : ""} ${titleDivider ? "meeting-table-card--title-divider" : ""} ${standardTableStyle ? "meeting-reports-table book-meetings-table" : ""} ${containerClassName}`}>
      {/* Header */}
{tableTitle && (
        <div
          className="meeting-table-main-heading flex flex-wrap items-center justify-between gap-3"
          style={titleDivider ? { borderBottom: "1px solid #e5ebf3" } : undefined}
        >
          {tableTitle && <span className="text-title text-primary font-pmedium uppercase">{tableTitle}</span>}
          {titleRightContent}
        </div>
      )}
      {/* 
      <div className="px-6 py-1 rounded-md border-green-600 border-[1px] bg-green-50 text-green-800 font-semibold">
        Total: INR {rangeTotal.toLocaleString("en-IN")}
      </div> */}

      {/* Table */}

      <>
        <AgTable
            loading={loading}
            toolbarDateControls={
              toolbarDateControls !== undefined
                ? toolbarDateControls
                : hasVisibleDateControls
                  ? dateControls
                  : undefined
            }
            showTableControls={showTableControls}
            toolbarActions={operationControls}
            toolbarTabs={toolbarTabs}
            activeToolbarTab={activeToolbarTab}
            onToolbarTabChange={onToolbarTabChange}
            bookRoomAction={bookRoomAction}
            compactToolbar={compactToolbar}
            standardToolbarStyle={standardTableStyle}
            rowHeight={rowHeight}
            exportAction={exportControls}
            titleRightContent={titleRightContent}
            headerActions={combinedHeaderActions}
            summaryContent={summaryContent}
            buttonTitle={buttonTitle}
            buttonIcon={buttonIcon}
            handleClick={handleSubmit}
            disabled={buttonDisabled}
            key={key}
            enableCheckbox={checkbox}
            tableRef={agGridRef}
            exportData={exportTable}
            dropdownColumns={dropdownColumns}
            checkAll={checkAll}
            tableTitle={tableTitle}
            tableHeight={tableHeight || 300}
            gridHeight={gridHeight}
            autoHeight={autoHeight}
            columns={formattedColumns}
            data={finalTableData}
            hideFilter={hideFilter}
            showDateControls={false}
            search={search}
            searchRowActions={
              batchButton && selectedRows.length > 0 ? (
                <PrimaryButton
                  title={batchButton}
                  handleSubmit={() => handleBatchAction(selectedRows)}
                />
              ) : null
            }
            searchRowActionsPosition={batchButtonPosition}
            dateColumn={dateColumn}
            isRowSelectable={isRowSelectable}
            showSelectedRowCount={showSelectedRowCount}
            selectedRowCountGroupField={selectedRowCountGroupField}
            getRowId={getRowId}
            onSelectionChange={(rows) => setSelectedRows(rows)}
            batchButton={batchButton}
            hideTitle={hideTitle}
            hideHeaderDivider={hideHeaderDivider ?? (tableTitle ? false : undefined)}
            searchAlignment={searchAlignment}
            titleDivider={titleDivider}
            exportButtonVariant={exportButtonVariant}
            useMeetingTableCard={useMeetingTableCard}
            isPagination={serverPagination}
            serverPagination={serverPagination}
            clientPagination={clientPagination}
            paginationPageSize={paginationPageSize}
            paginationPage={paginationPage}
            paginationTotal={paginationTotal}
            onPaginationPageChange={onPaginationPageChange}
            pageSizeOptions={pageSizeOptions}
            onPaginationPageSizeChange={onPaginationPageSizeChange}
            serverSearch={serverSearch}
            searchValue={searchValue}
            onSearchChange={onSearchChange}
            getRowStyle={getRowStyle}
          />
      </>
    </div>
  );
};

export default YearWiseTable;
