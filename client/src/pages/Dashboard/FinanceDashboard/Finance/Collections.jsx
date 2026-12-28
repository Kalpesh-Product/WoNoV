import React, { useEffect, useState, useMemo } from "react";
import { useLocation } from "react-router-dom";
import WidgetSection from "../../../../components/WidgetSection";
import BarGraph from "../../../../components/graphs/BarGraph";
import CommonManageModal from "../../../../components/Forms/CommonManageModal";
import { FormSection } from "../../../../components/Forms/FormLayout";
import DetalisFormatted from "../../../../components/DetalisFormatted";
import DataCard from "../../../../components/DataCard";
import {
  MdOutlinePerson,
  MdBusiness,
  MdPayments,
  MdEventNote,
} from "react-icons/md";
import { IconButton } from "@mui/material";
import { FileDownloadOutlined } from "@mui/icons-material";
import { useQuery } from "@tanstack/react-query";
import useAxiosPrivate from "../../../../hooks/useAxiosPrivate";
import { inrFormat } from "../../../../utils/currencyFormat";
// import YearWiseTable from "../../../../components/Tables/YearWiseTable";
// import { MdOutlineRemoveRedEye } from "react-icons/md";
import humanDate from "../../../../utils/humanDateForamt";
import dayjs from "dayjs";
import customParseFormat from "dayjs/plugin/customParseFormat";
import WidgetTable from "../../../../components/Tables/WidgetTable";
import SecondaryButton from "../../../../components/SecondaryButton";
import { MdNavigateBefore, MdNavigateNext } from "react-icons/md";
import StatusChip from "../../../../components/StatusChip";
import FinanceLoadingSkeleton from "../FinanceLoadingSkeleton";
import useBillingBuildingFilter from "../../../../hooks/useBillingBuildingFilter";
import { getFinanceEntity } from "../../../../utils/billingBuildingFilter";

// const fiscalYears = ["FY 2024-25", "FY 2025-26"];

// const fiscalYearMonthMap = {
//   "FY 2024-25": [
//     "Apr-24",
//     "May-24",
//     "Jun-24",
//     "Jul-24",
//     "Aug-24",
//     "Sep-24",
//     "Oct-24",
//     "Nov-24",
//     "Dec-24",
//     "Jan-25",
//     "Feb-25",
//     "Mar-25",
//   ],
//   "FY 2025-26": [
//     "Apr-25",
//     "May-25",
//     "Jun-25",
//     "Jul-25",
//     "Aug-25",
//     "Sep-25",
//     "Oct-25",
//     "Nov-25",
//     "Dec-25",
//     "Jan-26",
//     "Feb-26",
//     "Mar-26",
//   ],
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

const COLLECTION_STATUS_FILTERS = [
  { label: "All", value: "all" },
  { label: "Paid", value: "paid" },
  { label: "Unpaid", value: "unpaid" },
];

const getFiscalYearStart = (date = dayjs()) => {
  const parsedDate = dayjs(date);
  return parsedDate.month() >= 3 ? parsedDate.year() : parsedDate.year() - 1;
};

const formatFiscalYear = (startYear) =>
  `FY ${startYear}-${String(startYear + 1).slice(-2)}`;

const isCoWorkingRevenueClient = (client = {}) => {
  const clientType = String(client.clientType || "")
    .trim()
    .toLowerCase();
  if (["flexy desk client", "flexi desk client", "flexible desk client"].includes(clientType)) {
    return false;
  }
  if (clientType === "annual client") return true;

  // Keep the same fallback used by the Revenue > Co-Working view.
  return String(client.billingFrequency || "").trim().toLowerCase() !== "monthly";
};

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

const Collections = () => {
  const [viewModalOpen, setViewModalOpen] = useState(false);
  const [viewDetails, setViewDetails] = useState(null);
  const [selectedMonthData, setSelectedMonthData] = useState([]);
  const [selectedMonthLabel, setSelectedMonthLabel] = useState("");
  const [selectedExportRange, setSelectedExportRange] = useState(null);
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedFiscalYearStart, setSelectedFiscalYearStart] = useState(() =>
    getFiscalYearStart()
  );
  const axios = useAxiosPrivate();
  const { pathname } = useLocation();
  const financeEntity = getFinanceEntity(pathname);
  const selectBillingRows = useBillingBuildingFilter();

  const { data: coWorkingData = [], isLoading: isCoWorkingLoading } = useQuery({
    queryKey: ["collections-data", financeEntity || "overall"],
    select: (rows) =>
      selectBillingRows(rows).map((month) => ({
        ...month,
        clients: (month.clients || []).filter(isCoWorkingRevenueClient),
      })),
    queryFn: async () => {
      const response = await axios.get(`/api/sales/fetch-coworking-revenues`, {
        params: { useClientDetails: true },
      });
      return Array.isArray(response.data) ? response.data : [];
    },
  });

  const handleViewModal = (rowData) => {
    setViewDetails(rowData);
    setViewModalOpen(true);
  };

  const kraColumn = [
    { field: "srNo", headerName: "Sr No", width: 100 },
    {
      field: "clientName",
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
    {
      field: "revenue",
      headerName: "Revenue",
      flex: 1,
      cellRenderer: (params) => `${inrFormat(params.value)}`,
    },
    {
      field: "status",
      headerName: "Status",
      flex: 1,
       cellRenderer: (params) => (
        <StatusChip status={params.value || params.data.rentStatus} />
      ),
      //cellRenderer: (params) => <StatusChip status={params.value || params.data.rentStatus} />,
    },
  ];

  const sortedData = useMemo(() => {
    const parseMonth = (str) =>
      new Date(`01-${str.replace("-", "-20")}`).getTime();
    return [...coWorkingData].sort(
      (a, b) => parseMonth(a.month) - parseMonth(b.month)
    );
  }, [coWorkingData]);

  const fiscalGraphData = useMemo(() => {
    const fiscalYearMonths = getFiscalYearMonths(selectedFiscalYearStart);
    const fyBuckets = fiscalYearMonths.map((month) => ({
      month,
      paid: 0,
      unpaid: 0,
      paidAmount: 0,
      dueAmount: 0,
      tooltipMeta: null,
    }));

    sortedData.forEach((entry) => {
       if (getFiscalYearStartFromMonth(entry.month) !== selectedFiscalYearStart) {
        return;
      }
      let paidClients = 0;
      let unpaidClients = 0;
      let paidAmount = 0;
       let dueAmount = 0;

      entry.clients?.forEach((c) => {
        if (c.rentStatus === "Unpaid") {
          unpaidClients++;
          dueAmount += c.revenue || 0;
        } else {
          paidClients++;
          paidAmount += c.revenue || 0;
        }
      });

      const total = paidClients + unpaidClients || 1;
      const targetMonthIndex = fiscalYearMonths.indexOf(entry.month);
      if (targetMonthIndex === -1) return;

      fyBuckets[targetMonthIndex] = {
        month: entry.month,
        paid: Math.round((paidClients / total) * 100),
        unpaid: Math.round((unpaidClients / total) * 100),
         paidAmount,
        dueAmount,
        tooltipMeta: {
          month: entry.month,
          paidClients,
          unpaidClients,
          total,
          paidAmount,
        },
      };
    });

  return {
      chartData: [
        { name: "Collected", data: fyBuckets.map((item) => item.paid) },
        { name: "Due", data: fyBuckets.map((item) => item.unpaid) },
      ],
      tooltipMeta: fyBuckets.map((item) => item.tooltipMeta),
      paidTotal: fyBuckets.reduce((sum, item) => sum + item.paidAmount, 0),
      dueTotal: fyBuckets.reduce((sum, item) => sum + item.dueAmount, 0),
    };
  }, [selectedFiscalYearStart, sortedData]);

  const latestDataFiscalYearStart = useMemo(() => {
    const fiscalYearStarts = sortedData
      .map((entry) => getFiscalYearStartFromMonth(entry.month))
      .filter((yearStart) => yearStart !== null);

    return fiscalYearStarts.length ? Math.max(...fiscalYearStarts) : null;
  }, [sortedData]);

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

  const barValues = selectedGraph.chartData.map((item) => item.data);
  const completed = barValues[0].reduce((sum, item) => item + sum, 0);
  const due = barValues[1].reduce((sum, item) => item + sum, 0);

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
        text: "Client Collection %",
      },
    },
    legend: { position: "top" },
    // tooltip: {
    //   custom: function ({ series, seriesIndex, dataPointIndex, w }) {
    //     const month = w.globals.categories[dataPointIndex];
    //     const paid = series[0][dataPointIndex];
    //     const unpaid = series[1][dataPointIndex];
    //     const total = paid + unpaid;

    //     return `
    //   <div style="padding:10px;font-family:Poppins-Regular;font-size:13px">
    //     <div><strong>Month:</strong> ${month}</div>
    //     <div><strong>Total Clients:</strong> ${total}</div>
    //     <div style="color:#54C4A7"><strong>Paid:</strong> ${paid}</div>
    //     <div style="color:#EB5C45"><strong>Unpaid:</strong> ${unpaid}</div>
    //   </div>
    // `;
    //   },
    // },

    tooltip: {
      custom: function ({ seriesIndex, dataPointIndex }) {
        const meta = selectedGraph.tooltipMeta[dataPointIndex];
        if (!meta) return "";

        const { month, paidClients, unpaidClients, total, paidAmount } = meta;

        return `
      <div style="padding:10px;font-family:Poppins-Regular;font-size:13px;width:200px">
        <div style="display:flex; width : 100% ; justify-content : space-between"><strong>Month</strong> ${month}</div>
        <div style="display:flex; width : 100% ; justify-content : space-between"><strong>Total Clients</strong> ${total}</div>
        <div style="color:#9DD9B8; display:flex; width : 100% ; justify-content : space-between"><strong>Paid</strong> ${paidClients}</div>
        <div style="color:#EB5C45; display:flex; width : 100% ; justify-content : space-between"><strong>Unpaid</strong> ${unpaidClients}</div>
        <div style="display:flex; width : 100% ; justify-content : space-between"><strong>Amount</strong> INR ${inrFormat(
          paidAmount
        )}</div>
      </div>
    `;
      },
    },

    colors: ["#9DD9B8", "#FF7F7F"],
  };

  const flatClientData = useMemo(() => {
    return coWorkingData.flatMap((monthObj) => {
      const monthDate = dayjs(`01-${monthObj.month}`, "DD-MMM-YY");
      const monthFilterDate = monthDate.isValid() ? monthDate.toDate() : null;

      return (monthObj.clients || []).map((client, index) => ({
        srno: index + 1,
        month: monthObj.month,
        monthLabel: monthDate.isValid()
          ? monthDate.format("MMM-YYYY")
          : monthObj.month,
        monthSortKey: monthDate.isValid() ? monthDate.valueOf() : 0,
        ...client,
        status: client.rentStatus || "-",
        // The graph's collected amount excludes unpaid rows. Keep the table
        // total on the same basis while preserving the original revenue field.
        collectedRevenue:
          String(client.rentStatus || "").trim().toLowerCase() === "unpaid"
            ? 0
            : Number(client.revenue) || 0,
        date: monthFilterDate || client.rentDate,
      }));
    });
  }, [coWorkingData]);

  const initialCollectionRange = useMemo(() => {
    const monthKeys = flatClientData
      .map((item) => item.monthSortKey)
      .filter((key) => key > 0);
    const base = monthKeys.length ? dayjs(Math.max(...monthKeys)) : dayjs();

    return {
      startDate: base.startOf("month").toDate(),
      endDate: base.endOf("month").toDate(),
    };
  }, [flatClientData]);

  const filteredClientData = useMemo(() => {
    if (statusFilter === "all") return flatClientData;
    return flatClientData.filter(
      (item) =>
        String(item.rentStatus || item.status || "")
          .trim()
          .toLowerCase() === statusFilter
    );
  }, [flatClientData, statusFilter]);

  const monthWiseExportData = useMemo(() => {
    return [...flatClientData].sort((a, b) => {
      if (a.monthSortKey !== b.monthSortKey) {
        return a.monthSortKey - b.monthSortKey;
      }
      return (a.srno || 0) - (b.srno || 0);
    });
  }, [flatClientData]);

  const grandTotal = flatClientData.reduce(
    (acc, client) => acc + (client.revenue || 0),
    0
  );
  const handleMonthChange = (total, filteredRows = [], range = null) => {
    if (range?.startDate) {
      setSelectedMonthLabel(dayjs(range.startDate).format("MMM-YYYY"));
    } else if (filteredRows.length > 0) {
      setSelectedMonthLabel(dayjs(filteredRows[0].date).format("MMM-YYYY"));
    } else {
      setSelectedMonthLabel("");
    }

    setSelectedExportRange(range);
    setSelectedMonthData(filteredRows);
  };

  const currentMonthTotal = useMemo(() => {
    return selectedMonthData.reduce(
      (sum, client) => sum + (client.revenue || 0),
      0
    );
  }, [selectedMonthData]);

   const selectedCollectionMonthTitle = useMemo(() => {
    const selectedMonth = selectedMonthLabel
      ? dayjs(selectedMonthLabel, "MMM-YYYY")
      : dayjs();

    return selectedMonth.isValid()
      ? `CO-WORKING COLLECTIONS - ${selectedMonth.format("MMMM").toUpperCase()}`
      : "COLLECTIONS";
  }, [selectedMonthLabel]);

  const buildExportFileName = (range) => {
    const start = range?.startDate ? dayjs(range.startDate) : null;
    const end = range?.endDate ? dayjs(range.endDate) : null;

    if (!start || !end || !start.isValid() || !end.isValid()) {
      return `collections-${selectedMonthLabel || "selected-month"}.csv`;
    }

    const startLabel = start.format("MMM");
    const endLabel = end.format("MMM");
    const yearLabel = end.format("YYYY");

    if (start.format("MMM-YYYY") === end.format("MMM-YYYY")) {
      return `collections-${startLabel}-${yearLabel}.csv`;
    }

    return `collections-${startLabel}-${endLabel}-${yearLabel}.csv`;
  };

  const handleExport = () => {
    const exportRows =
      selectedMonthData.length > 0 ? selectedMonthData : monthWiseExportData;

    if (!exportRows.length) return;

    const headers = [
      "Sr No",
      "Client Name",
      "Channel",
      "Total Term",
      "Rent Status",
      "No. of Desks",
      "Desk Rate",
      "Revenue",
      "Rent Date",
      "Past Due Date",
      "Annual Increment",
      "Next Increment Date",
    ];
    const rows = exportRows.map((client, index) => [
      index + 1,
      client.clientName || "",
      client.channel || "",
      client.totalTerm != null ? `${client.totalTerm} months` : "",
      client.status || client.rentStatus || "",
      client.noOfDesks != null ? client.noOfDesks : "",
      client.deskRate != null ? `INR ${inrFormat(client.deskRate)}` : "",
      client.revenue != null ? `INR ${inrFormat(client.revenue)}` : "",
      client.rentDate ? humanDate(client.rentDate) : "",
      client.pastDueDate ? humanDate(client.pastDueDate) : "",
      client.annualIncrement != null ? `${client.annualIncrement}%` : "0%",
      client.nextIncrementDate ? humanDate(client.nextIncrementDate) : "",
    ]);

    const csvContent = [
      headers.join(","),
      ...rows.map((row) =>
        row
          .map((cell) => `"${String(cell).replace(/"/g, '""')}"`)
          .join(",")
      ),
    ].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = buildExportFileName(selectedExportRange);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  if (isCoWorkingLoading) {
    return <FinanceLoadingSkeleton variant="page" />;
  }

  return (
    <div className="flex flex-col gap-8">
      <WidgetSection
        layout={1}
        title={"CO-WORKING COLLECTIONS"}
        titleLabel={selectedFiscalYear}
        TitleAmountTotal={`INR ${inrFormat(selectedGraph.paidTotal)}`}
        summaryChipVariant="ticket"
        border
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
            />
            <div className="text-primary text-content font-semibold">
              {selectedFiscalYear}
            </div>
            <SecondaryButton
              title={<MdNavigateNext />}
              handleSubmit={() =>
                setSelectedFiscalYearStart((prev) => prev + 1)
              }
            />
          </div>
        </div>

        <hr />
        <WidgetSection layout={2}>
          <DataCard
            title={"Collected"}
            // description={`Current Month: ${sortedData[0]?.month || "N/A"}`}
             description={`Total : INR ${inrFormat(selectedGraph.paidTotal)}`}
            data={`${(completed / 12).toFixed(0) || 0}%`}
          />
          <DataCard
            title={"Due"}
            // description={`Current Month: ${sortedData[0]?.month || "N/A"}`}
            description={`Total : INR ${inrFormat(selectedGraph.dueTotal)}`}
            data={`${(due / 12).toFixed(0) || 0}%`}
          />
        </WidgetSection>
      </WidgetSection>  

      <WidgetTable
        exportAction={
          <IconButton
            aria-label="Export table"
            title="Export"
            onClick={handleExport}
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
        data={filteredClientData}
        columns={kraColumn}
        dateColumn="date"
        initialDateRange={initialCollectionRange}
        totalKey={statusFilter === "unpaid" ? "revenue" : "collectedRevenue"}
        tableTitle={selectedCollectionMonthTitle}
        titleAmountOverride=""
        titleAmountTotal={({ rangeTotal }) => `INR ${inrFormat(rangeTotal)}`}
        summaryChipVariant="ticket"
        titleClassName="!text-title"
        border={false}
        onMonthChange={handleMonthChange}
        handleSubmit={() => console.log("Export triggered")}
        toolbarTabs={COLLECTION_STATUS_FILTERS}
        activeToolbarTab={statusFilter}
        onToolbarTabChange={setStatusFilter}
        standardTableStyle
        searchAlignment="left"
        exportButtonVariant="light"
      />


      {viewDetails && (
        <CommonManageModal
          open={viewModalOpen}
          onClose={() => setViewModalOpen(false)}
          title="Collection Details"
          mode="view"
          headerIcon={MdOutlinePerson}
          viewWidthClass="w-[min(94vw,650px)]"
          viewHeightClass="h-auto max-h-[90vh]"
        >
          <div className="flex w-full flex-col gap-4">
            <FormSection
              title="Client & Contract Info"
              icon={MdBusiness}
              fullWidth
              bodyClassName="!block !p-4"
            >
              <div className="flex flex-col gap-2">
                <DetalisFormatted
                  title="Client Name"
                  detail={viewDetails.clientName || "-"}
                />
                <DetalisFormatted
                  title="Channel"
                  detail={viewDetails.channel || "-"}
                />
                <DetalisFormatted
                  title="Total Term"
                  detail={
                    viewDetails.totalTerm != null
                      ? `${viewDetails.totalTerm} months`
                      : "-"
                  }
                />
                <DetalisFormatted
                  title="Rent Status"
                  detail={viewDetails.rentStatus || "-"}
                />
              </div>
            </FormSection>

            <FormSection
              title="Space & Financials"
              icon={MdPayments}
              fullWidth
              bodyClassName="!block !p-4"
            >
              <div className="flex flex-col gap-2">
                <DetalisFormatted
                  title="No. of Desks"
                  detail={viewDetails.noOfDesks ?? "-"}
                />
                <DetalisFormatted
                  title="Desk Rate"
                  detail={`INR ${inrFormat(viewDetails.deskRate || 0)}`}
                />
                <DetalisFormatted
                  title="Revenue"
                  detail={`INR ${inrFormat(viewDetails.revenue || 0)}`}
                />
              </div>
            </FormSection>

            <FormSection
              title="Rent Schedule"
              icon={MdEventNote}
              fullWidth
              bodyClassName="!block !p-4"
            >
              <div className="flex flex-col gap-2">
                <DetalisFormatted
                  title="Rent Date"
                  detail={viewDetails.rentDate ? humanDate(viewDetails.rentDate) : "-"}
                />
                <DetalisFormatted
                  title="Past Due Date"
                  detail={
                    viewDetails.pastDueDate
                      ? humanDate(viewDetails.pastDueDate)
                      : "-"
                  }
                />
                <DetalisFormatted
                  title="Annual Increment"
                  detail={`${viewDetails.annualIncrement ?? 0}%`}
                />
                <DetalisFormatted
                  title="Next Increment Date"
                  detail={
                    viewDetails.nextIncrementDate
                      ? humanDate(viewDetails.nextIncrementDate)
                      : "-"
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

export default Collections;
