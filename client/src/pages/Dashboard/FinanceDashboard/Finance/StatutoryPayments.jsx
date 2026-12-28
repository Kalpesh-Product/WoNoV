import React, {
  useEffect,
  useState,
  useMemo,
  useCallback,
  useRef,
} from "react";
import { useLocation } from "react-router-dom";
import WidgetSection from "../../../../components/WidgetSection";
import BarGraph from "../../../../components/graphs/BarGraph";
import CommonManageModal from "../../../../components/Forms/CommonManageModal";
import { FormSection } from "../../../../components/Forms/FormLayout";
import DetalisFormatted from "../../../../components/DetalisFormatted";
import { IconButton } from "@mui/material";
import { FileDownloadOutlined } from "@mui/icons-material";
import {
  MdOutlineDescription,
  MdPayments,
  MdEventNote,
} from "react-icons/md";
import dayjs from "dayjs";
import customParseFormat from "dayjs/plugin/customParseFormat";
import { useQuery } from "@tanstack/react-query";
import useAxiosPrivate from "../../../../hooks/useAxiosPrivate";
import humanDate from "../../../../utils/humanDateForamt";
import { inrFormat } from "../../../../utils/currencyFormat";
import WidgetTable from "../../../../components/Tables/WidgetTable";
import FinanceLoadingSkeleton from "../FinanceLoadingSkeleton";
import SecondaryButton from "../../../../components/SecondaryButton";
//import PrimaryButton from "../../../../components/PrimaryButton";
import { MdNavigateBefore, MdNavigateNext } from "react-icons/md";
import StatusChip from "../../../../components/StatusChip";
import {
  filterBillingRows,
  getFinanceEntity,
} from "../../../../utils/billingBuildingFilter";

const fiscalYears = ["FY 2024-25", "FY 2025-26"];

const PAYMENT_STATUS_FILTERS = [
  { label: "All", value: "all" },
  { label: "Pending", value: "pending" },
  { label: "Approved", value: "approved" },
];

const getPaymentStatusFilter = (row) => {
  const status = String(row?.status || "").trim().toLowerCase();
  if (status === "approved") return "approved";
  if (status === "pending") return "pending";
  return "";
};

dayjs.extend(customParseFormat);

const fiscalMonths = [
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
  "Jan",
  "Feb",
  "Mar",
];

const getFiscalYearStart = (date = dayjs()) => {
  const parsedDate = dayjs(date);
  return parsedDate.month() >= 3 ? parsedDate.year() : parsedDate.year() - 1;
};

const formatFiscalYear = (startYear) =>
  `FY ${startYear}-${String(startYear + 1).slice(-2)}`;

const getFiscalYearMonths = (startYear) =>
  fiscalMonths.map((month, index) => {
    const year = index < 9 ? startYear : startYear + 1;
    return `${month}-${String(year).slice(-2)}`;
  });

const getFiscalYearStartFromMonth = (monthLabel) => {
  const parsedMonth = dayjs(`01-${monthLabel}`, "DD-MMM-YY", true);

  if (!parsedMonth.isValid()) return null;

  return parsedMonth.month() >= 3 ? parsedMonth.year() : parsedMonth.year() - 1;
};

const buildCsvCell = (value) => `"${String(value ?? "").replace(/"/g, '""')}"`;

const formatExportAmount = (value) => {
  const numeric = Number(String(value ?? 0).replace(/,/g, ""));
  if (Number.isNaN(numeric)) return "INR 0";
  return `INR ${numeric.toLocaleString("en-IN")}`;
};

const monthLookup = {
  Jan: 0,
  Feb: 1,
  Mar: 2,
  Apr: 3,
  May: 4,
  Jun: 5,
  Jul: 6,
  Aug: 7,
  Sep: 8,
  Oct: 9,
  Nov: 10,
  Dec: 11,
};

const StatutoryPayments = () => {
  const [viewModalOpen, setViewModalOpen] = useState(false);
  const [viewDetails, setViewDetails] = useState(null);
   const [selectedFiscalYearStart, setSelectedFiscalYearStart] = useState(() =>
    getFiscalYearStart()
  );
  const [selectedMonthLabel, setSelectedMonthLabel] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const widgetTableWrapRef = useRef(null);

  const axios = useAxiosPrivate();
  const { pathname } = useLocation();
  const financeEntity = getFinanceEntity(pathname);
  const { data: hrFinance = [], isPending: isHrLoading } = useQuery({
    // queryKey: ["financeBudget"],
    // queryFn: async () => {
    //   try {
    //     const response = await axios.get(
    //       `/api/budget/company-budget?departmentId=6798bab0e469e809084e249a`,
    //     );
     queryKey: ["statutory-payments", financeEntity || "overall"],
     select: (rows) => filterBillingRows(rows || [], financeEntity),
    queryFn: async () => {
      try {
        const response = await axios.get("/api/budget/company-budget");
        const budgets = response.data.allBudgets;
        return Array.isArray(budgets) ? budgets : [];
      } catch (error) {
        console.error("Error fetching budget:", error);
        return [];
      }
    },
  });

  const transformToCollectionData = (expenses) => {
    const monthMap = {};

    expenses.forEach((item) => {
      const monthKey = dayjs(item.dueDate).format("MMM-YY");

      if (!monthMap[monthKey]) {
        monthMap[monthKey] = {
          total: 0,
          approved: 0,
          actualAmount: 0,
          projectedAmount: 0,
        };
      }

      monthMap[monthKey].total += 1;
      monthMap[monthKey].actualAmount += item.actualAmount || 0;
      monthMap[monthKey].projectedAmount += item.projectedAmount || 0;

      if (item.status === "Approved") {
        monthMap[monthKey].approved += 1;
      }
    });

    return Object.entries(monthMap).map(
      ([month, { total, approved, actualAmount, projectedAmount }]) => {
        const paid = Math.round((approved / total) * 100);
        return {
          month,
          paid,
          unpaid: 100 - paid,
          approved,
          unapproved: total - approved,
          total,
          amount: actualAmount,
          actualAmount,
          projectedAmount,
          hasActual: actualAmount > 0,
          hasProjected: projectedAmount > 0,
        };
      },
    );
  };

  //  const statutoryRaw = useMemo(
  //   () =>
  //     isHrLoading
  //       ? []
  //       : hrFinance.filter((item) => item.expanseType === "Statutory Payments"),
  //   [hrFinance, isHrLoading]
  // );

   const statutoryRaw = useMemo(
    () =>
      isHrLoading
        ? []
        : hrFinance.filter((item) => {
            const expenseType = String(item.expanseType || "")
              .trim()
              .toLowerCase();

            return ["statutory", "statutory payment", "statutory payments"].includes(
              expenseType,
            );
          }),
    [hrFinance, isHrLoading]
  );

  const statutoryFormatted = useMemo(
    () => transformToCollectionData(statutoryRaw),
    [statutoryRaw]
  );


  const fiscalGraphData = useMemo(() => {
    const fiscalYearMonths = getFiscalYearMonths(selectedFiscalYearStart);
    const fyBuckets = fiscalYearMonths.map((month) => ({
      month,
      paid: 0,
      unpaid: 0,
      amount: 0,
      meta: null,
      hasActual: false,
    }));

    statutoryFormatted.forEach((item) => {
      if (getFiscalYearStartFromMonth(item.month) !== selectedFiscalYearStart) {
        return;
      }

      const targetMonthIndex = fiscalYearMonths.indexOf(item.month);
      if (targetMonthIndex === -1) return;

      fyBuckets[targetMonthIndex] = {
        month: item.month,
        paid: item.paid,
        unpaid: item.unpaid,
        amount: item.amount,
        projectedAmount: item.projectedAmount,
        meta: item,
        hasActual: item.hasActual,
        hasProjected: item.hasProjected,
      };
    });

    return {
      chartData: [
        {
          name: "Actual Amount",
          data: fyBuckets.map((entry) =>
            entry.hasActual ? entry.paid : null,
          ),
        },
        {
          name: "Projected Amount",
          data: fyBuckets.map((entry) =>
            !entry.hasActual && entry.hasProjected ? 100 : null,
          ),
        },
      ],
      meta: fyBuckets.map((entry) => entry.meta),
      totalAmount: fyBuckets.reduce((sum, entry) => sum + entry.amount, 0),
    };
  }, [selectedFiscalYearStart, statutoryFormatted]);

  const latestDataFiscalYearStart = useMemo(() => {
    const fiscalYearStarts = statutoryFormatted
      .map((item) => getFiscalYearStartFromMonth(item.month))
      .filter((yearStart) => yearStart !== null);

    return fiscalYearStarts.length ? Math.max(...fiscalYearStarts) : null;
  }, [statutoryFormatted]);

   useEffect(() => {
    if (latestDataFiscalYearStart !== null) {
      setSelectedFiscalYearStart(latestDataFiscalYearStart);
    }
  }, [latestDataFiscalYearStart]);

  const selectedFiscalYear = formatFiscalYear(selectedFiscalYearStart);
  const selectedFiscalYearMonths = useMemo(
    () => getFiscalYearMonths(selectedFiscalYearStart),
    [selectedFiscalYearStart]
  );
  const selectedGraph = fiscalGraphData;
  const barGraphOptions = {
    chart: {
      type: "bar",
      stacked: true,
      toolbar: { show: false },
      fontFamily: "Poppins-Regular",
    },
    plotOptions: {
      bar: {
        horizontal: false,
        borderRadius: 5,
        borderRadiusApplication: "end",
        columnWidth: "40%",
      },
    },
    states: {
      hover: {
        filter: {
          type: "none",
        },
      },
      active: {
        filter: {
          type: "none",
        },
      },
    },
    dataLabels: {
      enabled: true,
      formatter: (val) => `${val}%`,
    },
    xaxis: {
      categories: selectedFiscalYearMonths, 
    },
    yaxis: {
      max: 100,
      labels: {
        formatter: (val) => `${val}%`,
      },
      title: {
        text: "Statutory Payments %",
      },
    },
    legend: {
      position: "top",
    },
    tooltip: {
      custom: function ({ series, seriesIndex, dataPointIndex }) {
        const item = selectedGraph.meta[dataPointIndex];
        if (!item) return "";

        return `
      <div style="
        font-family:Poppins-Regular;
        font-size:13px;
        min-width:200px;
        border:1px solid #E5E7EB;
        border-radius:6px;
        overflow:hidden;
        background:#fff;
        box-shadow:0 2px 8px rgba(0,0,0,0.08);
      ">
        <div style="
          padding:8px 10px;
          background:#F3F4F6;
          color:#111827;
          font-size:12px;
          border-bottom:1px solid #E5E7EB;
        ">
          ${item.month || ""}
        </div>

        <div style="padding:10px 12px; display:flex; flex-direction:column; gap:10px;">
          <div style="display:flex; align-items:center; justify-content:space-between; gap:12px; white-space:nowrap;">
            <div style="display:flex; align-items:center; gap:8px;">
              <span style="
                width:12px;
                height:12px;
                border-radius:50%;
                background:#8C8C8C;
                display:inline-block;
                flex-shrink:0;
              "></span>
              <span style="color:#374151;">Projected Amount:</span>
            </div>
            <span style="font-weight:700; color:#111827;">
              INR ${item.projectedAmount.toLocaleString("en-IN")}
            </span>
          </div>

          <div style="display:flex; align-items:center; justify-content:space-between; gap:12px; white-space:nowrap;">
            <div style="display:flex; align-items:center; gap:8px;">
              <span style="
                width:12px;
                height:12px;
                border-radius:50%;
                background:#9DD9B8;
                display:inline-block;
                flex-shrink:0;
              "></span>
              <span style="color:#374151;">Actual Amount:</span>
            </div>
            <span style="font-weight:700; color:#111827;">
              INR ${item.actualAmount.toLocaleString("en-IN")}
            </span>
          </div>
        </div>
      </div>
    `;
      },
    },

    colors: ["#9DD9B8", "#8C8C8C"], // Green for paid, gray for projected/pending
  };
  //--------------------------------------------------------TableData----------------------------------------------------//
  const kraColumn = [
    { field: "srNo", headerName: "Sr No", width: 100 },
    {
      field: "expanseName",
      headerName: "Client",
      flex: 1,
      cellRenderer: (params) => (
        <span
          className="text-primary underline cursor-pointer"
          onClick={() => handleViewModal(params.data)}
        >
          {params.value}
        </span>
      ),
    },
    { field: "projectedAmount", headerName: "Projected Amount (INR)", flex: 1 },
    { field: "actualAmount", headerName: "Actual Amount (INR)", flex: 1 },
    { field: "dueDate", headerName: "Due Date", flex: 1 },
    {
      field: "status",
      headerName: "Status",
      flex: 1,
      cellRenderer: (params) => <StatusChip status={params.value} />,
    },
  ];

  //const selectedFiscalYearMonths = fiscalYearMonthMap[selectedFiscalYear] || [];
  const selectedFiscalYearRows = useMemo(
    () =>
      statutoryRaw.filter((item) =>
        selectedFiscalYearMonths.includes(dayjs(item.dueDate).format("MMM-YY")),
      ),
    [statutoryRaw, selectedFiscalYearMonths],
  );

  const filteredStatutoryRows = useMemo(() => {
    if (statusFilter === "all") return selectedFiscalYearRows;
    return selectedFiscalYearRows.filter(
      (row) => getPaymentStatusFilter(row) === statusFilter,
    );
  }, [selectedFiscalYearRows, statusFilter]);

  const initialStatutoryRange = useMemo(() => {
    const dates = statutoryRaw
      .map((row) => dayjs(row.dueDate))
      .filter((date) => date.isValid())
      .sort((a, b) => b.valueOf() - a.valueOf());
    const base = dates[0] || dayjs();

    return {
      startDate: base.startOf("month").toDate(),
      endDate: base.endOf("month").toDate(),
    };
  }, [statutoryRaw]);

  const formattedRows = useMemo(
    () =>
      filteredStatutoryRows.map((row, index) => ({
        ...row,
        srNo: index + 1,
        projectedAmount: inrFormat(row.projectedAmount),
        actualAmount: inrFormat(row.actualAmount),
        dueDate: row.dueDate,
      })),
    [filteredStatutoryRows],
  );

  const handleViewModal = (rowData) => {
    setViewDetails(rowData);
    setViewModalOpen(true);
  };

  const parseDisplayDate = useCallback((label) => {
    if (!label) return null;
    const parts = String(label).trim().split(/\s+/);
    if (parts.length !== 3) return null;

    const [dayPart, monthPart, yearPart] = parts;
    const day = Number(dayPart);
    const year = Number(yearPart);
    const month = monthLookup[monthPart];

    if (!day || Number.isNaN(year) || month === undefined) return null;

    return new Date(year, month, day);
  }, []);

  const getSelectedRangeFromTable = useCallback(() => {
    const container = widgetTableWrapRef.current;
    if (!container) return null;

    const rangeNodes = container.querySelectorAll(
      ".text-gray-600.text-content.font-pregular",
    );
    if (rangeNodes.length < 2) return null;

    const startDate = parseDisplayDate(rangeNodes[0]?.textContent);
    const endDate = parseDisplayDate(rangeNodes[1]?.textContent);

      if (
      !startDate ||
      !endDate ||
      Number.isNaN(startDate.getTime()) ||
      Number.isNaN(endDate.getTime())
    ) {
      return null;
    }

    return { startDate, endDate };
  }, [parseDisplayDate]);

  const handleMonthChange = useCallback(
    (_total, filteredRows = [], range = null) => {
      if (range?.startDate) {
        setSelectedMonthLabel(dayjs(range.startDate).format("MMM-YYYY"));
      } else if (filteredRows.length > 0) {
        setSelectedMonthLabel(dayjs(filteredRows[0].dueDate).format("MMM-YYYY"));
      } else {
        setSelectedMonthLabel("");
      }
    },
    []
  );

  const selectedStatutoryMonthTitle = useMemo(() => {
    const selectedMonth = selectedMonthLabel
      ? dayjs(selectedMonthLabel, "MMM-YYYY")
      : dayjs();

    return selectedMonth.isValid()
      ? `Statutory Payments - ${selectedMonth.format("MMMM").toUpperCase()}`
      : "Statutory Payments";
  }, [selectedMonthLabel]);


  const buildExportFileName = (range = null) => {
    const start = range?.startDate ? dayjs(range.startDate) : null;
    const end = range?.endDate ? dayjs(range.endDate) : null;

    if (start?.isValid() && end?.isValid()) {
      const startLabel = start.format("DD-MMM-YYYY");
      const endLabel = end.format("DD-MMM-YYYY");
      return `statutory-payments-${startLabel}-to-${endLabel}.csv`;
    }

    return `statutory-payments-${selectedFiscalYear
      .replace(/\s+/g, "-")
      .toLowerCase()}.csv`;
  };

  const handleExport = () => {
    const selectedRange = getSelectedRangeFromTable();
    const exportRows = selectedRange
      ? statutoryRaw.filter((item) => {
          const itemDate = dayjs(item.dueDate);
          if (!itemDate.isValid()) return false;
             return (
            itemDate.isAfter(dayjs(selectedRange.startDate).subtract(1, "day")) &&
            itemDate.isBefore(dayjs(selectedRange.endDate).add(1, "day"))
          );
        })
      : selectedFiscalYearRows;

    if (!exportRows.length) return;

    const headers = [
      "Sr No",
      "Expense Name",
      "Expense Type",
      "Department",
      "Extra Budget",
      "Payment Status",
      "Projected Amount (INR)",
      "Actual Amount (INR)",
      "Due Date",
    ];

    const rows = exportRows.map((row, index) => [
      index + 1,
      row.expanseName || "-",
      row.expanseType || "-",
      row.department?.name || "-",
      row.isExtraBudget ? "Yes" : "No",
      row.status || "-",
      formatExportAmount(row.projectedAmount),
      formatExportAmount(row.actualAmount),
      row.dueDate ? humanDate(row.dueDate) : "-",
    ]);

    const csvContent = [
      headers.join(","),
      ...rows.map((row) => row.map(buildCsvCell).join(",")),
    ].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = buildExportFileName(selectedRange);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const canExport = selectedFiscalYearRows.length > 0;

  // const grandTotal = useMemo(() => {
  //   return selectedFiscalYearRows.reduce(
  //     (sum, item) => sum + (item.projectedAmount || 0),
  //     0,
  //   );
  // }, [selectedFiscalYearRows]);

  //--------------------------------------------------------TableData----------------------------------------------------//

  if (isHrLoading) {
    return <FinanceLoadingSkeleton variant="page" />;
  }

  return (
    <div className="flex flex-col gap-4">
      <WidgetSection
        border
        title={`Statutory Payments ${selectedFiscalYear}`}
        TitleAmountTotal={`INR ${inrFormat(selectedGraph.totalAmount)}`}
        summaryChipVariant="ticket"
        titleClassName="!text-title"
        borderColor="#e5ebf3"
        bodyBorderColor="#e5ebf3"
        headerStyle={{
          boxSizing: "border-box",
          width: "calc(100% + 24px)",
          minHeight: "66px",
          marginLeft: "-12px",
          marginRight: "-12px",
          padding: "0 24px",
          border: 0,
          borderBottom: "1px solid #e5ebf3",
          borderRadius: 0,
          background: "#fff",
        }}
        bodyStyle={{ border: 0, borderTop: 0, borderRadius: 0 }}
        containerStyle={{
          boxSizing: "border-box",
          padding: "12px",
          border: "1px solid #e5e7eb",
          borderRadius: "16px",
          background: "#fff",
          boxShadow: "0 3px 10px rgba(30, 61, 115, 0.09)",
        }}
      >
        <BarGraph data={selectedGraph.chartData} options={barGraphOptions} />

        <div className="flex justify-center items-center mt-4">
          <div className="flex items-center gap-4">
            <SecondaryButton
              title={<MdNavigateBefore />}
              handleSubmit={() =>
                 setSelectedFiscalYearStart((prev) => prev - 1)
              }
              //disabled={selectedYearIndex === 0}
            />
            <div className="text-primary text-content font-semibold">
              {selectedFiscalYear}
            </div>
            <SecondaryButton
              title={<MdNavigateNext />}
              handleSubmit={() =>
                setSelectedFiscalYearStart((prev) => prev + 1)
              }
              //disabled={selectedYearIndex === fiscalYears.length - 1}
            />
          </div>
        </div>
      </WidgetSection>
      {/* <YearlyGraph title={"Statutory Payments".toUpperCase()} /> */}

      {/* <div className="flex justify-end">
        <PrimaryButton
          title="Export"
          handleSubmit={handleExport}
          disabled={!canExport}
        />
      </div> */}

      <div ref={widgetTableWrapRef}>
        <WidgetTable
          data={formattedRows}
          dateColumn={"dueDate"}
          initialDateRange={initialStatutoryRange}
          totalKey="actualAmount"
          columns={kraColumn}
          tableTitle={selectedStatutoryMonthTitle}
          totalText="INR"
          onMonthChange={handleMonthChange}
          handleSubmit={handleExport}
          titleAmountOverride=""
          titleAmountTotal={({ rangeTotal }) => `INR ${inrFormat(rangeTotal)}`}
          summaryChipVariant="ticket"
          titleClassName="!text-title"
          toolbarTabs={PAYMENT_STATUS_FILTERS}
          activeToolbarTab={statusFilter}
          onToolbarTabChange={setStatusFilter}
          exportAction={
            <IconButton
              aria-label="Export table"
              title="Export"
              onClick={handleExport}
              disabled={!canExport}
              sx={{
                width: 36,
                height: 36,
                border: "1px solid #dfe6ef",
                borderRadius: "12px",
                bgcolor: "#fff",
                color: "#0A2472",
                boxShadow: "0 1px 3px rgba(15, 23, 42, 0.12)",
                "&:hover": { bgcolor: "#f5f8ff" },
              }}
            >
              <FileDownloadOutlined />
            </IconButton>
          }
          standardTableStyle
          searchAlignment="left"
          exportButtonVariant="light"
        />
      </div>

      {viewDetails && (
        <CommonManageModal
          open={viewModalOpen}
          onClose={() => setViewModalOpen(false)}
          title="Statutory Payment Detail"
          mode="view"
          headerIcon={MdOutlineDescription}
          viewWidthClass="w-[min(94vw,650px)]"
          viewHeightClass="h-auto max-h-[90vh]"
        >
          <div className="flex w-full flex-col gap-4">
            <FormSection
              title="General Information"
              icon={MdOutlineDescription}
              fullWidth
              bodyClassName="!block !p-4"
            >
              <div className="flex flex-col gap-2">
                <DetalisFormatted
                  title="Expense Name"
                  detail={viewDetails.expanseName || "-"}
                />
                <DetalisFormatted
                  title="Expense Type"
                  detail={viewDetails.expanseType || "-"}
                />
                <DetalisFormatted
                  title="Department"
                  detail={viewDetails.department?.name || "-"}
                />
                <DetalisFormatted
                  title="Extra Budget"
                  detail={viewDetails.isExtraBudget ? "Yes" : "No"}
                />
                <DetalisFormatted
                  title="Payment Status"
                  detail={viewDetails.status || "-"}
                />
              </div>
            </FormSection>

            <FormSection
              title="Financial Overview"
              icon={MdPayments}
              fullWidth
              bodyClassName="!block !p-4"
            >
              <div className="flex flex-col gap-2">
                <DetalisFormatted
                  title="Projected Amount"
                  detail={`INR ${viewDetails.projectedAmount}`}
                />
                <DetalisFormatted
                  title="Actual Amount Paid"
                  detail={`INR ${viewDetails.actualAmount}`}
                />
              </div>
            </FormSection>

            <FormSection
              title="Payment Timeline"
              icon={MdEventNote}
              fullWidth
              bodyClassName="!block !p-4"
            >
              <div className="flex flex-col gap-2">
                <DetalisFormatted
                  title="Due Date"
                  detail={
                    viewDetails.dueDate ? humanDate(viewDetails.dueDate) : "-"
                  }
                />
              </div>
            </FormSection>
          </div>
        </CommonManageModal>
      )}
    </div>
  );
};

export default StatutoryPayments;
