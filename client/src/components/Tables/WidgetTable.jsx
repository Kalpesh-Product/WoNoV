import React, { useMemo, useState, useRef, useEffect } from "react";
import { DateRangePicker } from "react-date-range";
import { addDays, isWithinInterval } from "date-fns";
import dayjs from "dayjs";
import AgTable from "../AgTable";
import PrimaryButton from "../PrimaryButton";
import humanDate from "../../utils/humanDateForamt";
import { IconButton, Popover } from "@mui/material";
import { MdCalendarToday } from "react-icons/md";
import "react-date-range/dist/styles.css";
import "react-date-range/dist/theme/default.css";
import WidgetSection from "../WidgetSection";
import { inrFormat } from "../../utils/currencyFormat";

const WidgetTable = ({
  data = [],
  columns = [],
  dateColumn,
  formatTime = false,
  formatDate = true,
  tableHeight,
  tableTitle,
  buttonTitle,
  buttonIcon,
  buttonVariant = "primary",
  handleSubmit,
  headerActions,
  summaryContent,
  checkbox,
  checkAll,
  key,
  exportData,
  exportAction,
  processExportCell,
  dropdownColumns = [],
  handleBatchAction,
  batchButton,
  isRowSelectable,
  hideTitle = true,
  search = true,
  hideFilter = false,
  border = true,
  onMonthChange,
  totalKey = "actualAmount",
  totalText = "INR",
  groupByKey,
  sortByString = "",
  sortByNo = "",
  sortOrder = "asc", // default sort order
  titleAmountOverride,
  titleAmountGreen,
  titleAmountRed,
  titleAmountTotal,
  greenTitle,
  redTitle,
  totalTitle,
  summaryChipVariant,
  greenChipClassName,
  trailingSummaryChips = [],
  preserveCurrentMonthRange = false,
  initialDateRange,
  showCalendarWhenEmpty = true,
  getMissingRangeData,
  getVisibleColumns,
  loading = false,
  standardTableStyle = false,
  searchAlignment,
  exportButtonVariant,
  rowHeight = 50,
  titleDivider = false,
  titleClassName = "",
  useMeetingTableCard,
  tableContainerClassName = "",
  singleLineHeader = false,
  centerDateControls = false,
  toolbarTabs = [],
  activeToolbarTab,
  onToolbarTabChange,
}) => {
  const agGridRef = useRef(null);
  const [exportTable, setExportTable] = useState(false);
  const [selectedRows, setSelectedRows] = useState([]);

  const [dateRange, setDateRange] = useState(() =>
    initialDateRange ? [{ ...initialDateRange, key: "selection" }] : [],
  );
  const [isUserChangedRange, setIsUserChangedRange] = useState(false);
  // Handle user-initiated date change
  const handleDateRangeChange = (item) => {
    setDateRange([item.selection]);
    setIsUserChangedRange(true); // 👈 mark that the user made a change
  };

  useEffect(() => {
    if (!dateColumn || isUserChangedRange || initialDateRange) return;

    const currentMonthStart = dayjs().startOf("month");
    const currentMonthEnd = dayjs().endOf("month");

    if (!data.length) {
      if (showCalendarWhenEmpty) {
        setDateRange([
          {
            startDate: currentMonthStart.toDate(),
            endDate: currentMonthEnd.toDate(),
            key: "selection",
          },
        ]);
      }
      return;
    }

    if (preserveCurrentMonthRange) {
      setDateRange([
        {
          startDate: currentMonthStart.toDate(),
          endDate: currentMonthEnd.toDate(),
          key: "selection",
        },
      ]);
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
  }, [data, dateColumn, initialDateRange, isUserChangedRange, preserveCurrentMonthRange, showCalendarWhenEmpty]);

  const [anchorEl, setAnchorEl] = useState(null);
  const open = Boolean(anchorEl);
  const handleOpenCalendar = (e) => setAnchorEl(e.currentTarget);
  const handleCloseCalendar = () => setAnchorEl(null);

  const validDateSet = useMemo(() => {
    const set = new Set();
    data.forEach((item) => {
      const d = dayjs(item[dateColumn]);
      if (d.isValid()) set.add(d.format("YYYY-MM-DD"));
    });
    return set;
  }, [data, dateColumn]);

  const filteredData = useMemo(() => {
    if (!dateColumn || dateRange.length === 0 || !dateRange[0]) return data;

    const { startDate, endDate } = dateRange[0];
    const start = dayjs(startDate).startOf("day").toDate();
    const end = dayjs(endDate).endOf("day").toDate();

  //   return data.filter((item) => {
  //     const itemDate = dayjs(item[dateColumn]);
  //     if (!itemDate.isValid()) return false;

  //     return isWithinInterval(itemDate.toDate(), { start, end });
  //   });
  // }, [data, dateColumn, dateRange]);
   const matchingData = data.filter((item) => {
      const itemDate = dayjs(item[dateColumn]);
      if (!itemDate.isValid()) return false;

      return isWithinInterval(itemDate.toDate(), { start, end });
    });

    // if (matchingData.length || !getMissingRangeData) return matchingData;
    // return getMissingRangeData(startDate);
    if (!getMissingRangeData) return matchingData;
    const missingRangeData = getMissingRangeData(startDate, matchingData) || [];
    return [...matchingData, ...missingRangeData];
  }, [data, dateColumn, dateRange, getMissingRangeData]);

  const rangeTotal = useMemo(() => {
    if (!filteredData.length || !totalKey) return 0;

    return filteredData.reduce((sum, item) => {
      const rawValue = item[totalKey];
      const numericValue = parseFloat(
        String(rawValue || "0").replace(/,/g, "")
      );
      return sum + (isNaN(numericValue) ? 0 : numericValue);
    }, 0);
  }, [filteredData, totalKey]);

  const resolveSummaryValue = (value, fallback = null) => {
    if (typeof value === "function") {
      return value({ filteredData, rangeTotal, dateRange });
    }

    return value ?? fallback;
  };

  useEffect(() => {
    if (!onMonthChange) return;

    const total = filteredData.reduce((sum, item) => {
      const amt = parseFloat(
        String(item.actualAmount || item.projectedAmount || "0").replace(
          /,/g,
          ""
        )
      );
      return sum + (isNaN(amt) ? 0 : amt);
    }, 0);

    onMonthChange(total, filteredData, dateRange[0]);
  }, [filteredData, onMonthChange, dateRange]);

  const formattedColumns = useMemo(() => {
    const visibleColumns = getVisibleColumns
      ? getVisibleColumns({ filteredData, dateRange })
      : columns;

    return visibleColumns.map((col) => {
      if (col.field?.toLowerCase().includes("date")) {
        return {
          ...col,
          valueFormatter: (params) => {
            const date = dayjs(params.value);
            if (!params.value || !date.isValid()) return "NOT GIVEN"; // ✅ handles undefined/null/invalid
            if (formatTime) return date.format("hh:mm A");
            if (formatDate) return date.format("DD-MM-YYYY");
            return params.value;
          },
        };
      }
      return col;
    });
  }, [columns, dateRange, filteredData, formatDate, formatTime, getVisibleColumns]);

  const exportColumnKeys = useMemo(
    () => {
      const visibleColumns = getVisibleColumns
        ? getVisibleColumns({ filteredData, dateRange })
        : columns;
      return visibleColumns
        .filter((col) => col.field && !col.suppressCsvExport)
        .map((col) => col.field);
    },
    [columns, dateRange, filteredData, getVisibleColumns]
  );

  const finalTableData = filteredData.map((item, index) => ({
    ...item,
    srNo: index + 1,
    date: item[dateColumn], // 🔍 THIS LINE formats the date for display
  }));

  const handleExportPass = () => {
    if (agGridRef.current) {
      agGridRef.current.api.exportDataAsCsv({
        fileName: `${tableTitle || "data"}.csv`,
        allColumns: true,
        columnKeys: exportColumnKeys,
        ...(processExportCell && { processCellCallback: processExportCell }),
      });
    }
  };

  const groupedData = useMemo(() => {
    if (!groupByKey || !totalKey) return finalTableData;

    const grouped = {};

    filteredData.forEach((item) => {
      const group = item[groupByKey];
      const amount = parseFloat(item[totalKey]) || 0;
      if (!grouped[group]) grouped[group] = 0;
      grouped[group] += amount;
    });

    const sorted = Object.entries(grouped)
      .map(([group, total]) => ({
        [groupByKey]: group,
        [totalKey]: inrFormat(total),
      }))
      .sort((a, b) => {
        const valA = a[sortByString] ?? "";
        const valB = b[sortByString] ?? "";
        if (sortByString) {
          return sortOrder === "asc"
            ? valA.localeCompare(valB)
            : valB.localeCompare(valA);
        }
        const numA = parseFloat(a[sortByNo]) || 0;
        const numB = parseFloat(b[sortByNo]) || 0;
        return sortOrder === "asc" ? numA - numB : numB - numA;
      });

    // ✅ Reassign srNo
    return sorted.map((item, index) => ({
      ...item,
      srNo: index + 1,
    }));
  }, [
    filteredData,
    finalTableData,
    groupByKey,
    totalKey,
    sortByString,
    sortByNo,
    sortOrder,
  ]);

  const sortedTableData = useMemo(() => {
    let sorted = [...finalTableData];

    if (sortByString) {
      sorted.sort((a, b) => {
        const valA = a[sortByString] ?? "";
        const valB = b[sortByString] ?? "";
        return sortOrder === "asc"
          ? valA.localeCompare(valB)
          : valB.localeCompare(valA);
      });
    } else if (sortByNo) {
      sorted.sort((a, b) => {
        const valA = parseFloat(a[sortByNo]) || 0;
        const valB = parseFloat(b[sortByNo]) || 0;
        return sortOrder === "asc" ? valA - valB : valB - valA;
      });
    }

    // ✅ Reassign srNo
    return sorted.map((item, index) => ({
      ...item,
      srNo: index + 1,
    }));
  }, [finalTableData, sortByString, sortByNo, sortOrder]);

  const dateControls = (<>
{dateRange.length > 0 && dateRange[0] && (
          <div className="flex justify-center items-center gap-2 xl:col-start-2">
            {/* Date information here */}

            <div className="flex flex-wrap items-center gap-2">
              <div className="whitespace-nowrap px-6 py-1 rounded-md border-primary border-[1px]">
                <span className="text-gray-600 text-content font-pregular">
                  {dateRange.length > 0 &&
                    dateRange[0] &&
                    dayjs(dateRange[0].startDate).format("DD MMM YYYY")}
                </span>{" "}
              </div>

              <div className="whitespace-nowrap px-6 py-1 rounded-md border-primary border-[1px]">
                <span className="text-gray-600 text-content font-pregular">
                  {dateRange.length > 0 &&
                    dateRange[0] &&
                    dayjs(dateRange[0].endDate).format("DD MMM YYYY")}
                </span>
              </div>
            </div>
            <IconButton
              aria-label="Select date range"
              onClick={handleOpenCalendar}
              sx={{
                borderRadius: 1,
                backgroundColor: "#1E3D73",
                color: "#ffffff",
                "&:hover": { backgroundColor: "#16345f" },
              }}
            >
              <MdCalendarToday size={19} color="#ffffff" />
            </IconButton>
          </div>
        )}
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
  </>);

  const toolbarButtons = (<>
{/* ✅ Show calendar only if data is not empty */}
{buttonTitle && (
              <PrimaryButton
                title={buttonTitle}
                icon={buttonIcon}
                variant={buttonVariant}
                handleSubmit={handleSubmit}
              />
            )}
{headerActions}
{batchButton && selectedRows.length > 0 && (
              <PrimaryButton
                title={batchButton}
                handleSubmit={() => handleBatchAction(selectedRows)}
              />
            )}
  </>);
  const exportControls = exportAction !== undefined ? exportAction : exportData && (
              <PrimaryButton title="Export" handleSubmit={handleExportPass} />
            );

  return (
    <div className="flex flex-col gap-4">
      {/* Header */}

      <WidgetSection
        className={[
          standardTableStyle ? "standard-widget-table" : "",
          singleLineHeader ? "standard-widget-table--single-line-header" : "",
          centerDateControls ? "standard-widget-table--center-dates" : "",
        ].filter(Boolean).join(" ")}
        border={border}
        flushBody={standardTableStyle}
        title={tableTitle}
        TitleAmount={resolveSummaryValue(
          titleAmountOverride,
          `${totalText}  ${inrFormat(rangeTotal)}`
        )}
        TitleAmountGreen={resolveSummaryValue(titleAmountGreen)}
        TitleAmountRed={resolveSummaryValue(titleAmountRed)}
        TitleAmountTotal={resolveSummaryValue(titleAmountTotal)}
        greenTitle={greenTitle}
        redTitle={redTitle}
        totalTitle={totalTitle}
        summaryChipVariant={summaryChipVariant}
        greenChipClassName={greenChipClassName}
        trailingSummaryChips={trailingSummaryChips}
        titleClassName={titleClassName}
      >
        <>
          <AgTable
              containerClassName={[
                standardTableStyle
                  ? "meeting-reports-table book-meetings-table"
                  : "",
                tableContainerClassName,
              ]
                .filter(Boolean)
                .join(" ")}
              useMeetingTableCard={useMeetingTableCard ?? !standardTableStyle}
              standardToolbarStyle={standardTableStyle}
              searchAlignment={searchAlignment || (standardTableStyle ? "left" : "right")}
              compactToolbar={standardTableStyle}
              toolbarTabs={toolbarTabs}
              activeToolbarTab={activeToolbarTab}
              onToolbarTabChange={onToolbarTabChange}
              toolbarDateControls={dateControls}
              toolbarActions={toolbarButtons}
              summaryContent={summaryContent}
              exportAction={standardTableStyle && exportAction === undefined ? undefined : exportControls}
              key={key}
              enableCheckbox={checkbox}
              tableRef={agGridRef}
              exportData={standardTableStyle ? exportData : exportTable}
              exportButtonVariant={exportButtonVariant || (standardTableStyle ? "light" : "primary")}
              rowHeight={rowHeight}
              titleDivider={titleDivider}
              processExportCell={processExportCell}
              dropdownColumns={dropdownColumns}
              checkAll={checkAll}
              tableTitle={tableTitle}
              tableHeight={tableHeight || 300}
              columns={formattedColumns}
              data={groupByKey ? groupedData : sortedTableData}
              hideFilter={hideFilter}
              showDateControls={false}
              search={search}
              dateColumn={dateColumn}
              isRowSelectable={isRowSelectable}
              onSelectionChange={(rows) => setSelectedRows(rows)}
              batchButton={batchButton}
              hideTitle={hideTitle}
              loading={loading}
            />
        </>
      </WidgetSection>
    </div>
  );
};

export default WidgetTable;
