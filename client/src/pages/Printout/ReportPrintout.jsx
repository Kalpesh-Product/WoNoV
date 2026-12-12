import { useEffect, useMemo, useState } from "react";
import { Popover } from "@mui/material";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import dayjs from "dayjs";
import { DateRangePicker } from "react-date-range";
import { MdCalendarToday, MdOutlineRemoveRedEye } from "react-icons/md";
import YearWiseTable from "../../components/Tables/YearWiseTable";
import DetalisFormatted from "../../components/DetalisFormatted";
import MuiModal from "../../components/MuiModal";
import CommonManageModal from "../../components/Forms/CommonManageModal";
import useAxiosPrivate from "../../hooks/useAxiosPrivate";
import "react-date-range/dist/styles.css";
import "react-date-range/dist/theme/default.css";
import {
  DEFAULT_PAGE_SIZE,
  PAGE_SIZE_OPTIONS,
} from "../../constants/pagination";

const joinName = (...parts) => parts.filter(Boolean).join(" ");
const toUtcDayBoundary = (value, endOfDay = false) => {
  const date = dayjs(value);

  return new Date(
    Date.UTC(
      date.year(),
      date.month(),
      date.date(),
      endOfDay ? 23 : 0,
      endOfDay ? 59 : 0,
      endOfDay ? 59 : 0,
      endOfDay ? 999 : 0,
    ),
  ).toISOString();
};

const getUserName = (user) =>
  user?.employeeName ||
  joinName(user?.firstName, user?.lastName) ||
  user?.name ||
  user?.email ||
  "—";

const getCompanyName = (company) =>
  company?.clientName || company?.companyName || company?.name || "—";

const getLocationName = (location, unit) =>
  location?.buildingName || unit?.building?.buildingName || "—";

const getUnitName = (unit) => unit?.unitNo || unit?.unitName || "—";
const getDepartmentName = (department) => department?.name || "—";

const formatDateTime = (value) =>
  value && dayjs(value).isValid()
    ? dayjs(value).format("DD-MM-YYYY , hh:mm A")
    : "—";

const getTableValue = (value) => {
  const normalizedValue = String(value ?? "").trim();
  return ["-", "—", "–", "â€”", "Ã¢â‚¬â€"].includes(normalizedValue)
    ? ""
    : value;
};

const csvEscape = (value) => {
  const stringValue =
    value === null || value === undefined ? "" : String(value);
  return `"${stringValue.replace(/"/g, '""')}"`;
};

const ReportPrintout = () => {
  const axios = useAxiosPrivate();
  const [selectedPrintout, setSelectedPrintout] = useState(null);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [activeUnitTab, setActiveUnitTab] = useState("all");
  const [dateRange, setDateRange] = useState([
    {
      startDate: dayjs().startOf("month").toDate(),
      endDate: dayjs().endOf("month").toDate(),
      key: "selection",
    },
  ]);
  const [anchorEl, setAnchorEl] = useState(null);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: DEFAULT_PAGE_SIZE,
    total: 0,
  });
  const [printoutSearch, setPrintoutSearch] = useState("");
  const [debouncedPrintoutSearch, setDebouncedPrintoutSearch] = useState("");

  useEffect(() => {
    const timeoutId = setTimeout(
      () => setDebouncedPrintoutSearch(printoutSearch.trim()),
      400,
    );

    return () => clearTimeout(timeoutId);
  }, [printoutSearch]);

  const handlePrintoutSearchChange = (value) => {
    setPrintoutSearch(value);

    setPagination((current) => ({
      ...current,
      page: 1,
    }));
  };

  const openCalendar = Boolean(anchorEl);

  const { data: printouts = [], isLoading: isPrintoutsLoading } = useQuery({
    queryKey: [
      "printouts",
      "report",
      dateRange[0]?.startDate,
      dateRange[0]?.endDate,
      pagination.page,
      pagination.limit,
      debouncedPrintoutSearch,
    ],
    placeholderData: keepPreviousData,
    queryFn: async () => {
      const response = await axios.get("/api/printout", {
        params: {
          startDate: toUtcDayBoundary(dateRange[0].startDate),
          endDate: toUtcDayBoundary(dateRange[0].endDate, true),
          page: pagination.page,
          limit: pagination.limit,
          search: debouncedPrintoutSearch || undefined,
        },
      });
      const responsePagination = response.data.pagination;

      setPagination((current) => ({
        page: Number(responsePagination?.page) || current.page,
        limit: Number(responsePagination?.limit) || current.limit,
        total: Number(responsePagination?.total) || 0,
      }));
      return response.data?.printouts || [];
    },
  });

  const { data: unitsData = [] } = useQuery({
    queryKey: ["unitsData"],
    queryFn: async () => {
      const response = await axios.get("/api/company/fetch-units");
      return response.data || [];
    },
  });

  const filteredPrintouts = useMemo(() => {
    const startDate = dateRange[0]?.startDate
      ? dayjs(dateRange[0].startDate).startOf("day")
      : null;
    const endDate = dateRange[0]?.endDate
      ? dayjs(dateRange[0].endDate).endOf("day")
      : null;

    return printouts.filter((printout) => {
      const takenAt = dayjs(printout.takenAt);
      if (!takenAt.isValid()) return false;
      if (startDate && takenAt.isBefore(startDate)) return false;
      if (endDate && takenAt.isAfter(endDate)) return false;
      return true;
    });
  }, [dateRange, printouts]);

  const tableRows = useMemo(
    () =>
      printouts.map((printout, index) => ({
        rawPrintout: printout,
        srNo: (pagination.page - 1) * pagination.limit + index + 1,
        takenBy: getTableValue(getUserName(printout.takenBy)),
        takenAt: getTableValue(formatDateTime(printout.takenAt)),
        location: getTableValue(
          getLocationName(printout.location, printout.unit),
        ),
        unit: getTableValue(getUnitName(printout.unit)),
        client: getTableValue(getCompanyName(printout.client)),
        requestedBy: getTableValue(getUserName(printout.requestedBy)),
        department: getTableValue(getDepartmentName(printout.department)),
        printoutCount: printout.printoutCount,
        remarks: getTableValue(printout?.remark),
      })),
    [pagination.limit, pagination.page, printouts],
  );

  const getBuildingCode = (printout) => {
    const name = String(
      printout?.location?.buildingName ||
        printout?.unit?.building?.buildingName ||
        "",
    ).toLowerCase();
    if (name.includes("sunteck") || name.includes("kanaka") || name === "st") return "ST";
    if (name.includes("dempo") || name.includes("trade") || name.includes("dtc")) return "DTC";
    return "";
  };
  const getUnitTabLabel = (printout) => {
    const code = getBuildingCode(printout);
    const rawUnit = getUnitName(printout?.unit);
    const unit = rawUnit.replace(new RegExp(`^${code}\\s+`, "i"), "");
    return [code, unit].filter(Boolean).join(" ");
  };
  const unitTabs = useMemo(() => {
    const labels = Array.from(
      new Set([
        ...unitsData.map((unit) => getUnitTabLabel({ unit })),
        ...printouts.map(getUnitTabLabel),
      ].filter(Boolean)),
    ).sort(
      (a, b) => a.localeCompare(b, undefined, { numeric: true, sensitivity: "base" }),
    );
    return [
      { label: "All", value: "all" },
      { label: "Dempo Trade Centre", value: "building:DTC" },
      { label: "Sunteck Kanaka", value: "building:ST" },
      ...labels.map((label) => ({ label, value: label })),
    ];
  }, [printouts, unitsData]);

  const reportRows = useMemo(() => {
    if (activeUnitTab === "all") return tableRows;
    return tableRows.filter((row) => {
      const code = getBuildingCode(row.rawPrintout);
      return activeUnitTab.startsWith("building:")
        ? code === activeUnitTab.slice(9)
        : getUnitTabLabel(row.rawPrintout) === activeUnitTab;
    });
  }, [activeUnitTab, tableRows]);
  const totalQuantity = reportRows.reduce(
    (sum, row) => sum + Number(row.printoutCount || 0),
    0,
  );

  const columns = [
    { field: "srNo", headerName: "Sr. No.", width: 110 },
    { field: "takenBy", headerName: "Taken By", flex: 1 },
    { field: "takenAt", headerName: "Taken At", flex: 1 },
    { field: "location", headerName: "Building", flex: 1 },
    { field: "unit", headerName: "Unit", flex: 1 },
    { field: "client", headerName: "Company", flex: 1 },
    { field: "requestedBy", headerName: "Person", flex: 1 },
    { field: "department", headerName: "Department", flex: 1 },
    { field: "printoutCount", headerName: "Quantity", flex: 1 },
    { field: "remarks", headerName: "Remarks", flex: 1 },
    // {
    //   field: "actions",
    //   headerName: "Action",
    //   pinned: "right",
    //   cellRenderer: ({ data }) => (
    //     <div className="flex items-center gap-2">
    //       <div
    //         role="button"
    //         onClick={() => openViewModal(data)}
    //         className="p-2 rounded-full hover:bg-borderGray cursor-pointer"
    //       >
    //         <MdOutlineRemoveRedEye />
    //       </div>
    //     </div>
    //   ),
    // },
  ];

  const openViewModal = (row) => {
    setSelectedPrintout(row?.rawPrintout || null);
    setIsViewModalOpen(true);
  };

  const closeViewModal = () => {
    setIsViewModalOpen(false);
    setSelectedPrintout(null);
  };

  const handleOpenCalendar = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleCloseCalendar = () => {
    setAnchorEl(null);
  };
  const handleDateRangeChange = (item) => {
    setDateRange([item.selection]);
    setPagination((current) =>
      current.page === 1 ? current : { ...current, page: 1 },
    );
  };

  const handleExport = () => {
    const headers = columns.map((column) => column.headerName);
    const fields = columns.map((column) => column.field);
    const csvRows = [
      headers.map(csvEscape).join(","),
      ...tableRows.map((row) =>
        fields.map((field) => csvEscape(row[field])).join(","),
      ),
    ];
    const blob = new Blob([csvRows.join("\n")], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `printout-report-${dayjs().format("YYYY-MM-DD")}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-w-0 w-full max-w-full p-4">
          <YearWiseTable
            containerClassName="meeting-reports-table book-meetings-table printout-report-table"
            tableTitle="Printout Reports"
            titleRightContent={<span className="inline-flex min-w-[150px] items-center justify-center rounded-lg border border-blue-200 bg-blue-100 px-4 py-2 text-base font-pmedium uppercase text-blue-800">Total : {totalQuantity}</span>}
            toolbarDateControls={<>
              <div className="flex items-center gap-2">
                <div className="whitespace-nowrap px-6 py-1 rounded-md border-primary border-[1px]">
                  <span className="text-gray-600 text-content font-pregular">
                    {dayjs(dateRange[0]?.startDate).format("DD MMM YYYY")}
                  </span>
                </div>
                <div className="whitespace-nowrap px-6 py-1 rounded-md border-primary border-[1px]">
                  <span className="text-gray-600 text-content font-pregular">
                    {dayjs(dateRange[0]?.endDate).format("DD MMM YYYY")}
                  </span>
                </div>
                <div
                  className="p-2 rounded-md bg-primary text-white cursor-pointer hover:bg-[#1E3D55]"
                  onClick={handleOpenCalendar}
                >
                  <MdCalendarToday size={19} />
                </div>
              </div>

          <Popover
            open={openCalendar}
            anchorEl={anchorEl}
            onClose={handleCloseCalendar}
            anchorOrigin={{
              vertical: "bottom",
              horizontal: "left",
            }}
          >
            <DateRangePicker
              ranges={dateRange}
              onChange={handleDateRangeChange}
              moveRangeOnFirstSelection={false}
            />
          </Popover>
            </>}
            showMeetingUtilityActions
            initialDateRange={dateRange[0]}
            data={reportRows}
            columns={columns}
            search
            toolbarTabs={unitTabs}
            activeToolbarTab={activeUnitTab}
            onToolbarTabChange={setActiveUnitTab}
            loading={isPrintoutsLoading}
            serverSearch
            searchValue={printoutSearch}
            onSearchChange={handlePrintoutSearchChange}
            tableHeight={500}
            //hideFilter
            //hideTitle
            serverPagination
            pageSizeOptions={PAGE_SIZE_OPTIONS}
            paginationPageSize={pagination.limit}
            paginationPage={pagination.page}
            paginationTotal={pagination.total}
            onPaginationPageChange={(page) =>
              setPagination((current) => ({ ...current, page }))
            }
            onPaginationPageSizeChange={(limit) =>
              setPagination((current) =>
                current.limit === limit
                  ? current
                  : { ...current, page: 1, limit },
              )
            }
          />

      <CommonManageModal
        open={isViewModalOpen}
        onClose={closeViewModal}
        title="Printout Details"
        mode="view"
        viewSectionTitle="Printout Details"
        viewHeightClass="h-auto max-h-[86vh]"
      >
        <div className="flex flex-col gap-3">
          <DetalisFormatted
            title="Taken By"
            detail={getUserName(selectedPrintout?.takenBy)}
          />
          <DetalisFormatted
            title="Taken At"
            detail={formatDateTime(selectedPrintout?.takenAt)}
          />
          <DetalisFormatted
            title="Building"
            detail={getLocationName(
              selectedPrintout?.location,
              selectedPrintout?.unit,
            )}
          />
          <DetalisFormatted
            title="Unit"
            detail={getUnitName(selectedPrintout?.unit)}
          />
          <DetalisFormatted
            title="Company"
            detail={getCompanyName(selectedPrintout?.client)}
          />
          <DetalisFormatted
            title="Person"
            detail={getUserName(selectedPrintout?.requestedBy)}
          />
          <DetalisFormatted
            title="Department"
            detail={getDepartmentName(selectedPrintout?.department)}
          />
          <DetalisFormatted
            title="Quantity"
            detail={selectedPrintout?.printoutCount}
          />
          <DetalisFormatted title="Remarks" detail={selectedPrintout?.remark} />
        </div>
      </CommonManageModal>
    </div>
  );
};

export default ReportPrintout;
