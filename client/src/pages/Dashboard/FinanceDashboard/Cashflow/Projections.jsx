import AgTable from "../../../../components/AgTable";
import { MdOutlineDescription, MdOutlineRemoveRedEye, MdPayments } from "react-icons/md";
import WidgetSection from "../../../../components/WidgetSection";
import { useEffect, useMemo, useState } from "react";
import CommonManageModal from "../../../../components/Forms/CommonManageModal";
import { FormSection } from "../../../../components/Forms/FormLayout";
import DetalisFormatted from "../../../../components/DetalisFormatted";
import { inrFormat } from "../../../../utils/currencyFormat";
import YearlyGraph from "../../../../components/graphs/YearlyGraph";
import useAxiosPrivate from "../../../../hooks/useAxiosPrivate";
import { useQuery } from "@tanstack/react-query";
import dayjs from "dayjs";
import YearWiseTable from "../../../../components/Tables/YearWiseTable";
import FinanceLoadingSkeleton from "../FinanceLoadingSkeleton";
import { IconButton } from "@mui/material";
import { FileDownloadOutlined } from "@mui/icons-material";
import useBillingBuildingFilter from "../../../../hooks/useBillingBuildingFilter";

const yearCategories = {
  "FY 2024-25": [
    "Apr-24",
    "May-24",
    "Jun-24",
    "Jul-24",
    "Aug-24",
    "Sep-24",
    "Oct-24",
    "Nov-24",
    "Dec-24",
    "Jan-25",
    "Feb-25",
    "Mar-25",
  ],
  "FY 2025-26": [
    "Apr-25",
    "May-25",
    "Jun-25",
    "Jul-25",
    "Aug-25",
    "Sep-25",
    "Oct-25",
    "Nov-25",
    "Dec-25",
    "Jan-26",
    "Feb-26",
    "Mar-26",
  ],
};

const getFiscalYear = (dateInput) => {
  const date = dayjs(dateInput);

  if (!date.isValid()) return null;

  const month = date.month();
  const year = date.year();
  const startYear = month >= 3 ? year : year - 1;

  return `FY ${startYear}-${String(startYear + 1).slice(-2)}`;
};

const Projections = () => {
  const axios = useAxiosPrivate();
  const selectBillingRows = useBillingBuildingFilter();

  const { data: budgetData = [], isLoading: isBudgetDataLoading } = useQuery({
    queryKey: ["budgetData", "cashflow-projections"],
    select: selectBillingRows,
    queryFn: async () => {
      const response = await axios.get("/api/budget/company-budget");
      return Array.isArray(response.data?.allBudgets)
        ? response.data.allBudgets
        : [];
    },
  });

  const [viewModalOpen, setViewModalOpen] = useState(false);
  const [viewDetails, setViewDetails] = useState(null);
  const [selectedFY, setSelectedFY] = useState("FY 2025-26");
  const [filteredMonthlyPnLData, setFilteredMonthlyPnLData] = useState(null);
  const [selectedPnLRangeLabel, setSelectedPnLRangeLabel] = useState("");

  useEffect(() => {
    setFilteredMonthlyPnLData(null);
    setSelectedPnLRangeLabel("");
  }, [selectedFY]);

  const projectionData = useMemo(
    () =>
      Object.entries(yearCategories).map(([fiscalYear, months]) => {
        const monthlyTotals = months.reduce((acc, month) => {
          acc[month] = 0;
          return acc;
        }, {});

        budgetData.forEach((entry) => {
          if (entry.status !== "Approved") return;

          const date = dayjs(entry.dueDate);
          if (!date.isValid()) return;

          const entryFY = getFiscalYear(date);
          if (entryFY !== fiscalYear) return;

          const monthKey = date.format("MMM-YY");
          if (!(monthKey in monthlyTotals)) return;

          monthlyTotals[monthKey] += Number(entry.projectedAmount) || 0;
        });

        return {
          name: "Projections",
          group: fiscalYear,
          data: months.map((month) => monthlyTotals[month]),
        };
      }),
    [budgetData]
  );

  const projectionOptions = {
    chart: {
      id: "projection-bar",
      toolbar: { show: false },
      fontFamily: "Poppins-Regular",
    },
    colors: ["#9DD9B8"],
    legend: {
      show: false,
    },
    plotOptions: {
      bar: {
        horizontal: false,
        columnWidth: "40%",
        borderRadius: 5,
        borderRadiusApplication: "end",
        dataLabels: {
          position: "top",
        },
      },
    },
    states: {
      hover: { filter: { type: "none" } },
      active: { filter: { type: "none" } },
    },
    dataLabels: {
      enabled: false,
    },
    stroke: {
      show: true,
      width: 2,
      colors: ["transparent"],
    },
    xaxis: {
      categories: [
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
      ],
    },
    yaxis: {
      title: {
        text: "Amount in Lakhs (INR)",
      },
      min: 0,
      labels: {
        formatter: (val) => (val / 100000).toFixed(0),
      },
    },
    fill: {
      opacity: 1,
    },
    tooltip: {
      y: {
        formatter: (val) => `INR ${inrFormat(val)}`,
      },
    },
  };

  const monthlyProfitLossColumns = [
    { field: "srNo", headerName: "Sr No", flex: 1 },
    { field: "month", headerName: "Month", flex: 1 ,hide : true},
    { field: "projectedAmount", headerName: "Projected (INR)", flex: 1 },
    { field: "actualAmount", headerName: "Actual (INR)", flex: 1 },
    { field: "pnl", headerName: "P&L (INR)", flex: 1 },
    {
      field: "actions",
      headerName: "Actions",
      cellRenderer: (params) => (
        <div className="hover:bg-gray-200 cursor-pointer p-2 rounded-full transition-all mb-2 inline-flex gap-2">
          <span
            className="text-subtitle cursor-pointer"
            onClick={() => handleViewModal(params.data)}
          >
            <MdOutlineRemoveRedEye />
          </span>
        </div>
      ),
    },
  ];
  const monthlyProfitLossData = useMemo(
    () =>
      budgetData
        .filter((item) => getFiscalYear(item.dueDate) === selectedFY)
        .map((item) => {
          const projectedAmount = Number(item.projectedAmount) || 0;
          const actualAmount = Number(item.actualAmount) || 0;
          const pnl = projectedAmount - actualAmount;

          return {
            ...item,
            projectedAmount: inrFormat(projectedAmount),
            actualAmount: inrFormat(actualAmount),
            pnl: inrFormat(pnl),
            income: inrFormat(projectedAmount),
            expense: inrFormat(actualAmount),
            month: dayjs(item.dueDate).isValid()
              ? dayjs(item.dueDate).format("MMM YYYY")
              : "N/A",
          };
        }),
    [budgetData, selectedFY]
  );

  const totalPnL = useMemo(
    () =>
      monthlyProfitLossData.reduce((sum, item) => {
        const numericalPnL = parseFloat(String(item.pnl).replace(/,/g, ""));
        return sum + (Number.isNaN(numericalPnL) ? 0 : numericalPnL);
      }, 0),
    [monthlyProfitLossData]
  );

  const handleViewModal = (rowData) => {
    setViewDetails(rowData);
    setViewModalOpen(true);
  };

  const handleExportMonthlyPnL = () => {
    const headers = [
      "Sr No",
      "Month",
      "Projected (INR)",
      "Actual (INR)",
      "P&L (INR)",
    ];
    const exportRows =
      filteredMonthlyPnLData === null
        ? monthlyProfitLossData
        : filteredMonthlyPnLData;

    const rows = exportRows.map((item, index) => [
      index + 1,
      item.month || "-",
      item.projectedAmount,
      item.actualAmount,
      item.pnl,
    ]);

    const csv = [
      headers.join(","),
      ...rows.map((row) =>
        row
          .map((value) => `"${String(value ?? "").replace(/"/g, '""')}"`)
          .join(",")
      ),
    ].join("\n");

    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    const monthLabel =
      selectedPnLRangeLabel || exportRows[0]?.month || selectedFY;
    link.download = `Total_Monthly_PnL_${monthLabel}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex flex-col gap-4">
      <YearlyGraph
        options={projectionOptions}
        data={projectionData}
        title="PROJECTIONS"
        currentYear={selectedFY}
        onYearChange={setSelectedFY}
        minFiscalYear={2024}
        titleClassName="!text-title"
        sectionBorderColor="#e5ebf3"
        sectionBodyBorderColor="#e5ebf3"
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
      />

      {!isBudgetDataLoading ? (
        <div>
          <WidgetSection
            border
            className="standard-widget-table standard-widget-table--center-dates"
            title={`Total Monthly P&L`}
            titleLabel={selectedFY}
            titleClassName="!text-title"
            TitleAmountTotal={`INR ${inrFormat(totalPnL)}`}
            summaryChipVariant="ticket"
            flushBody
          >
              <YearWiseTable
                dateColumn={"dueDate"}
                data={monthlyProfitLossData}
                columns={monthlyProfitLossColumns}
                standardTableStyle
                compactToolbar
                searchAlignment="left"
                rowHeight={46}
                headerActions={
                  <IconButton
                    aria-label="Export table"
                    title="Export"
                    onClick={handleExportMonthlyPnL}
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
                onDateFilterChange={({ filteredData, selectedRange }) => {
                  setFilteredMonthlyPnLData(filteredData ?? []);
                  if (selectedRange?.startDate && selectedRange?.endDate) {
                    setSelectedPnLRangeLabel(
                      `${dayjs(selectedRange.startDate).format("MMM YYYY")}_to_${dayjs(
                        selectedRange.endDate
                      ).format("MMM YYYY")}`
                    );
                  } else {
                    setSelectedPnLRangeLabel("");
                  }
                }}
              />
          </WidgetSection>
        </div>
      ) : (
        <FinanceLoadingSkeleton variant="page" />
      )}

      {viewDetails && (
        <CommonManageModal
          open={viewModalOpen}
          onClose={() => setViewModalOpen(false)}
          title="Monthly P&L Detail"
          mode="view"
          headerIcon={MdOutlineDescription}
          viewWidthClass="w-[min(94vw,650px)]"
          viewHeightClass="h-auto max-h-[90vh]"
        >
          <FormSection
            title="Financial Details"
            icon={MdPayments}
            fullWidth
            bodyClassName="!block !p-4"
          >
            <div className="flex flex-col gap-2">
              <DetalisFormatted title="Month" detail={viewDetails.month} />
              <DetalisFormatted
                title="Income"
                detail={`INR ${Number(
                  String(viewDetails.income || 0).replace(/,/g, "")
                ).toLocaleString("en-IN")}`}
              />
              <DetalisFormatted
                title="Expense"
                detail={`INR ${Number(
                  String(viewDetails.expense || 0).replace(/,/g, "")
                ).toLocaleString("en-IN")}`}
              />
              <DetalisFormatted
                title="P&L"
                detail={`INR ${Number(
                  String(viewDetails.pnl || 0).replace(/,/g, "")
                ).toLocaleString("en-IN")}`}
              />
            </div>
          </FormSection>
        </CommonManageModal>
      )}
    </div>
  );
};

export default Projections;
