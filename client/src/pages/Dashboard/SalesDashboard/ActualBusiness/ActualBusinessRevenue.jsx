import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { MenuItem, TextField } from "@mui/material";
import SalesDashboardPageSkeleton from "../SalesDashboardPageSkeleton";
import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";
import useAxiosPrivate from "../../../../hooks/useAxiosPrivate";
import { inrFormat } from "../../../../utils/currencyFormat";
import { isDayPassRevenue } from "../../../../utils/dayPassRevenue";
import YearlyGraph from "../../../../components/graphs/YearlyGraph";
import AgTable from "../../../../components/AgTable";
import dayjs from "dayjs";

const SALES_REVENUE_BASE_PATH = "/app/dashboard/sales-dashboard/revenue";

const VERTICAL_ROUTE_MAP = {
  Meeting: "meetings",
  Meetings: "meetings",
  "Day Pass": "day-pass",
  Alternate: "alt-revenue",
  "Alternate Revenue": "alt-revenue",
  "Alternate Revenues": "alt-revenue",
  "Alt. Revenue": "alt-revenue",
  "Alt. Revenues": "alt-revenue",
  "Virtual Office": "virtual-office",
  "Virtual Offices": "virtual-office",
  Workation: "workation",
  Workations: "workation",
  "Co-Working": "co-working",
  "Co-Working Revenue": "co-working",
  Coworking: "co-working",
  "Co Working": "co-working",
  "Flexy Desk": "flexible-desk-clients",
};

const REVENUE_VERTICALS = [
  "Meetings",
  "Day Pass",
  "Alt. Revenues",
  "Virtual Offices",
  "Workations",
  "Coworking",
  "Flexy Desk",
];

const months = [
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
  "January",
  "February",
  "March",
];
const fyOptions = [
  { label: "FY 2024–25", value: "2024-25" },
  { label: "FY 2025–26", value: "2025-26" },
];

const getNormalizedPaymentStatus = (value) => {
  if (typeof value === "string") return value.trim().toLowerCase();
  return value ? "paid" : "unpaid";
};

const getNumericAmount = (value) => {
  if (typeof value === "number") return value;
  if (typeof value === "string") {
    const parsedValue = parseFloat(value.replace(/,/g, ""));
    return Number.isNaN(parsedValue) ? 0 : parsedValue;
  }
  return 0;
};

const isMeetingFinancePaid = (item) =>
  getNormalizedPaymentStatus(item?.financeStatus) === "verified";

const isFlexyDeskRevenue = (item) => {
  const clientType = String(
    item?.clientType ||
      item?.clients?.clientType ||
      item?.client?.clientType ||
      "",
  )
    .trim()
    .toLowerCase();

  if (clientType === "annual client") return false;
  if (
    ["flexy desk client", "flexi desk client", "flexible desk client"].includes(
      clientType,
    )
  ) {
    return true;
  }

  return (
    !clientType &&
    String(
      item?.billingFrequency ||
        item?.clients?.billingFrequency ||
        item?.client?.billingFrequency ||
        "",
    )
      .trim()
      .toLowerCase() === "monthly"
  );
};

const isBeforeVirtualOfficeUploadLogicStart = (value) => {
  const date = dayjs(value);
  return date.isValid() && date.isBefore(dayjs("2026-09-01"), "month");
};

const getVirtualOfficeReportingAmount = (item) =>
  isBeforeVirtualOfficeUploadLogicStart(
    item?.rentDate || item?.invoiceUploadedAt || item?.createdAt,
  )
    ? getNumericAmount(item?.revenue ?? item?.taxableAmount)
    : getNumericAmount(
        item?.reportingAmount ??
          item?.receivedAmount ??
          item?.revenue ??
          item?.taxableAmount,
      );

const normalizeVerticalLabel = (value) => {
  const normalized = String(value || "").trim().toLowerCase();

  if (normalized === "meeting" || normalized === "meetings") return "Meetings";
  if (normalized === "day pass" || normalized === "day-pass") {
    return "Day Pass";
  }
  if (
    normalized === "alternate" ||
    normalized === "alternate revenue" ||
    normalized === "alternate revenues" ||
    normalized === "alt. revenue" ||
    normalized === "alt. revenues"
  ) {
    return "Alt. Revenues";
  }
  if (normalized === "virtual office" || normalized === "virtual offices") {
    return "Virtual Offices";
  }
  if (normalized === "workation" || normalized === "workations") {
    return "Workations";
  }
  if (
    normalized === "co-working" ||
    normalized === "co-working revenue" ||
    normalized === "coworking" ||
    normalized === "co working"
  ) {
    return "Coworking";
  }
  if (
    normalized === "flexy desk" ||
    normalized === "flexi desk" ||
    normalized === "flexible desk"
  ) {
    return "Flexy Desk";
  }

  return value || "N/A";
};

const getFinancialYearForDate = (value) => {
  const dateObj = new Date(value);
  if (Number.isNaN(dateObj.getTime())) return null;

  const monthIndex = dateObj.getMonth();
  const startYear = monthIndex < 3 ? dateObj.getFullYear() - 1 : dateObj.getFullYear();

  return `${startYear}-${String((startYear + 1) % 100).padStart(2, "0")}`;
};

const ActualBusinessRevenue = () => {
  const axios = useAxiosPrivate();
  const navigate = useNavigate();
  const getCurrentFinancialYearValue = () => {
    const today = new Date();
    const startYear =
      today.getMonth() < 3 ? today.getFullYear() - 1 : today.getFullYear();
    return `${startYear}-${String((startYear + 1) % 100).padStart(2, "0")}`;
  };
  const getCurrentFinancialMonth = () => {
    const currentMonthIndex = new Date().getMonth();
    const financialMonthIndex =
      currentMonthIndex >= 3 ? currentMonthIndex - 3 : currentMonthIndex + 9;
    return months[financialMonthIndex];
  };
  const [selectedMonth, setSelectedMonth] = useState(getCurrentFinancialMonth());
  const [selectedFY, setSelectedFY] = useState(getCurrentFinancialYearValue());

  const { data: simpleRevenue = {}, isLoading: isTotalRevenue } = useQuery({
    queryKey: ["turnover-simple-revenue"],
    queryFn: async () => {
      const response = await axios.get("/api/sales/simple-consolidated-revenue");
      return response.data || {};
    },
  });

  const unifiedRevenueData = useMemo(() => {
    const flatten = [];

    (simpleRevenue?.meetingRevenue || []).forEach((item) => {
      const isDayPass = isDayPassRevenue(item);
      const isPaymentReceived =
        getNormalizedPaymentStatus(item.status) === "paid";

      flatten.push({
        vertical: isDayPass ? "Day Pass" : "Meetings",
        revenue: getNumericAmount(item.taxable),
        date: item.date,
        normalizedStatus:
          isMeetingFinancePaid(item) && (!isDayPass || isPaymentReceived)
            ? "paid"
            : "unpaid",
      });
    });

    (simpleRevenue?.alternateRevenues || []).forEach((item) => {
      flatten.push({
        vertical: "Alt. Revenues",
        revenue: getNumericAmount(item.taxableAmount),
        date: item.invoiceCreationDate,
        normalizedStatus: getNormalizedPaymentStatus(item.status),
      });
    });

    (simpleRevenue?.virtualOfficeRevenues || []).forEach((item) => {
      flatten.push({
        vertical: "Virtual Offices",
        revenue: getVirtualOfficeReportingAmount(item),
        date: item.rentDate,
        normalizedStatus: getNormalizedPaymentStatus(
          item.rentStatus ?? item.status,
        ),
      });
    });

    (simpleRevenue?.workationRevenues || []).forEach((item) => {
      flatten.push({
        vertical: "Workations",
        revenue: getNumericAmount(item.taxableAmount),
        date: item.date,
        normalizedStatus: getNormalizedPaymentStatus(item.status),
      });
    });

    (simpleRevenue?.coworkingRevenues || []).forEach((item) => {
      flatten.push({
        vertical: isFlexyDeskRevenue(item) ? "Flexy Desk" : "Coworking",
        revenue: getNumericAmount(item.revenue),
        date: item.rentDate,
        normalizedStatus: getNormalizedPaymentStatus(item.rentStatus),
      });
    });

    return flatten.filter((item) => item.date);
  }, [simpleRevenue]);

  const dynamicFyOptions = useMemo(() => {
    const currentFinancialYearValue = getCurrentFinancialYearValue();
    const currentStartYear = Number(
      String(currentFinancialYearValue).split("-")[0],
    );
    const fyValues = new Set([currentFinancialYearValue]);

    for (let offset = 1; offset <= 10; offset += 1) {
      const startYear = currentStartYear + offset;
      fyValues.add(
        `${startYear}-${String((startYear + 1) % 100).padStart(2, "0")}`,
      );
    }

    unifiedRevenueData.forEach((item) => {
      const fyKey = getFinancialYearForDate(item.date);
      if (fyKey) {
        fyValues.add(fyKey);
      }
    });

    return Array.from(fyValues)
      .sort()
      .map((fyValue) => ({
        value: fyValue,
        label: `FY ${fyValue}`,
      }));
  }, [unifiedRevenueData]);

  useEffect(() => {
    if (!dynamicFyOptions.some((fy) => fy.value === selectedFY)) {
      setSelectedFY(
        dynamicFyOptions[dynamicFyOptions.length - 1]?.value ||
          getCurrentFinancialYearValue(),
      );
    }
  }, [dynamicFyOptions, selectedFY]);

  const selectedMonthEntries = useMemo(
    () =>
      unifiedRevenueData.filter((item) => {
        const itemDate = new Date(item.date);
        if (Number.isNaN(itemDate.getTime())) return false;

        const financialMonth =
          months[
            itemDate.getMonth() >= 3
              ? itemDate.getMonth() - 3
              : itemDate.getMonth() + 9
          ];

        return (
          getFinancialYearForDate(item.date) === selectedFY &&
          financialMonth === selectedMonth
        );
      }),
    [unifiedRevenueData, selectedFY, selectedMonth],
  );

  const selectedMonthSummary = useMemo(
    () =>
      selectedMonthEntries.reduce(
        (summary, item) => {
          summary.total += item.revenue;

          if (item.normalizedStatus === "paid") {
            summary.paid += item.revenue;
          } else {
            summary.unpaid += item.revenue;
          }

          return summary;
        },
        { total: 0, paid: 0, unpaid: 0 },
      ),
    [selectedMonthEntries],
  );

  const selectedMonthData = useMemo(() => {
    const grouped = Object.fromEntries(
      REVENUE_VERTICALS.map((vertical) => [
        vertical,
        {
          name: vertical,
          paidRevenue: 0,
          totalRevenue: 0,
          unpaidRevenue: 0,
        },
      ]),
    );

    selectedMonthEntries.forEach((item) => {
      const vertical = normalizeVerticalLabel(item.vertical);

      if (!grouped[vertical]) {
        grouped[vertical] = {
          name: vertical,
          paidRevenue: 0,
          totalRevenue: 0,
          unpaidRevenue: 0,
        };
      }

      grouped[vertical].totalRevenue += item.revenue;

      if (item.normalizedStatus === "paid") {
        grouped[vertical].paidRevenue += item.revenue;
      } else {
        grouped[vertical].unpaidRevenue += item.revenue;
      }
    });

    return REVENUE_VERTICALS.map((vertical) => grouped[vertical]);
  }, [selectedMonthEntries]);

  const handleMonthChange = (event) => {
    setSelectedMonth(event.target.value);
  };

  const handleFinancialYearChange = (event) => {
    const newFinancialYear = event.target.value;
    setSelectedFY(newFinancialYear);
    setSelectedMonth((currentMonth) =>
      months.includes(currentMonth) ? currentMonth : getCurrentFinancialMonth(),
    );
  };

  const graphData = [
    {
      name: "Paid Revenue",
      data: selectedMonthData.map((item) => item.paidRevenue),
    },
  ];
  const highestPaidRevenue = Math.max(
    0,
    ...selectedMonthData.map((item) => Number(item.paidRevenue || 0)),
  );
  const revenueScaleStep = 1000000;
  const dynamicRevenueAxisMax = Math.max(
    revenueScaleStep,
    (Math.ceil(highestPaidRevenue / revenueScaleStep) + 1) * revenueScaleStep,
  );

  const options = {
    chart: {
      type: "bar",
      stacked: false,
      animations: { enabled: false },
      toolbar: { show: false },
      fontFamily: "Poppins-Regular",
    },
    plotOptions: {
      bar: {
        horizontal: false,
        columnWidth: "38%",
        borderRadius: 3,
        dataLabels: {
          position: "top",
        },
      },
    },
    dataLabels: {
      enabled: true,
      formatter: (val) => inrFormat(val),
      offsetY: -26,
      dropShadow: { enabled: false },
      style: {
        fontSize: "12px",
        fontWeight: 700,
        colors: ["#111827"],
      },
    },
    stroke: {
      show: true,
      width: 1,
      colors: ["transparent"],
    },
    grid: {
      borderColor: "#e5e7eb",
      strokeDashArray: 0,
      padding: { top: 18 },
      xaxis: { lines: { show: false } },
      yaxis: { lines: { show: true } },
    },
    colors: ["#9DD9B8"],
    fill: { opacity: 1 },
    legend: {
      show: true,
      position: "top",
      horizontalAlign: "center",
      markers: { width: 12, height: 12, radius: 2 },
      itemMargin: { horizontal: 8, vertical: 4 },
      fontSize: "13px",
    },
    xaxis: {
      categories: selectedMonthData.map((item) => item.name),
      axisBorder: { show: false },
      axisTicks: { show: false },
      crosshairs: { show: false },
      title: { text: "Verticals" },
      labels: { style: { fontSize: "12px" } },
    },
    yaxis: {
      min: 0,
      max: dynamicRevenueAxisMax,
      tickAmount: dynamicRevenueAxisMax / revenueScaleStep,
      axisBorder: { show: false },
      axisTicks: { show: false },
      title: { text: "Paid Revenue in Lakhs (INR)" },
      labels: {
        formatter: (value) => `${(value / 100000).toLocaleString("en-IN")}`,
      },
    },
    tooltip: {
      y: {
        formatter: (value) => `INR ${value.toLocaleString("en-IN")}`,
      },
    },
  };

 const handleVerticalNavigation = (vertical) => {
    const targetPath = VERTICAL_ROUTE_MAP[vertical];
    if (!targetPath) return;

    navigate(`${SALES_REVENUE_BASE_PATH}/${targetPath}`, {
      state: { selectedVertical: vertical },
    });
  };

  const clickableCellClass =
    "m-0 h-full w-auto cursor-pointer border-none bg-transparent p-0 text-left font-pregular text-primary underline underline-offset-2 hover:text-primary focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2";

  const verticalLinkRenderer = (params) => {
    const vertical = params.data?.vertical;
    if (!VERTICAL_ROUTE_MAP[vertical]) return params.value;

    return (
      <button
        type="button"
        className={clickableCellClass}
        onClick={() => handleVerticalNavigation(vertical)}
        aria-label={`Open ${vertical} revenue details`}
      >
        {params.value}
      </button>
    );
  };



  const tableData = selectedMonthData.map((domain, index) => ({
    id: index + 1,
    vertical: domain.name,
    revenue: ` ${inrFormat(domain.paidRevenue)}`,
  }));

  const selectedMonthYearLabel = useMemo(() => {
    const [startYearText, endYearSuffix] = String(selectedFY || "").split("-");
    const startYear = Number(startYearText);
    const endYear =
      endYearSuffix !== undefined
        ? 2000 + Number(endYearSuffix)
        : startYear + 1;

    if (!startYear || Number.isNaN(startYear) || Number.isNaN(endYear)) {
      return selectedMonth;
    }

    const monthIndex = months.indexOf(selectedMonth);
    const yearForMonth = monthIndex >= 0 && monthIndex <= 8 ? startYear : endYear;

    return `${selectedMonth} ${yearForMonth}`;
  }, [selectedFY, selectedMonth]);

  return (
    <div className="p-4 flex flex-col gap-4">
      {!isTotalRevenue ? (
        <>
          <YearlyGraph
            chartId="vertical-wise-monthly-revenue"
            data={graphData}
            options={options}
            categories={selectedMonthData.map((item) => item.name)}
            rawData
            responsiveResize
            refreshOnDataChange
            chartHeight={350}
            title={`VERTICAL-WISE REVENUE - ${selectedMonthYearLabel.toUpperCase()}`}
            summaryChipVariant="ticket"
            TitleAmountTotal={`INR ${inrFormat(selectedMonthSummary.paid)}`}
            totalTitle="Total"
            hideYearNavigation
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
            titleClassName="!whitespace-nowrap !text-left !text-[clamp(0.875rem,1.1vw,1.05rem)] min-[1800px]:!text-[1.375rem]"
          />

          <div className="flex justify-end">
            <div className="flex items-center gap-4 rounded-2xl border border-[#0A2472] bg-[#0A2472] p-4 shadow-[0_3px_10px_rgba(30,61,115,0.18)]">
              <TextField
                select
                size="small"
                label="Financial Year"
                value={selectedFY}
                onChange={handleFinancialYearChange}
                sx={{
                  width: 160,
                  "& .MuiOutlinedInput-root": {
                    borderRadius: "14px",
                    backgroundColor: "#0A2472",
                    boxShadow: "0 3px 10px rgba(30,61,115,0.09)",
                  },
                  "& .MuiInputLabel-root, & .MuiInputLabel-root.Mui-focused": {
                    color: "#fff",
                  },
                  "& .MuiSelect-select": { color: "#fff" },
                  "& .MuiSvgIcon-root": { color: "#fff" },
                  "& .MuiOutlinedInput-notchedOutline": {
                    borderColor: "rgba(255,255,255,0.65)",
                  },
                }}
                SelectProps={{
                  IconComponent: KeyboardArrowDownIcon,
                }}
              >
                {dynamicFyOptions.map((fy) => (
                  <MenuItem key={fy.value} value={fy.value}>
                    {fy.label}
                  </MenuItem>
                ))}
              </TextField>

              <TextField
                select
                size="small"
                label="Month"
                value={selectedMonth}
                onChange={handleMonthChange}
                sx={{
                  width: 150,
                  "& .MuiOutlinedInput-root": {
                    borderRadius: "14px",
                    backgroundColor: "#0A2472",
                    boxShadow: "0 3px 10px rgba(30,61,115,0.09)",
                  },
                  "& .MuiInputLabel-root, & .MuiInputLabel-root.Mui-focused": {
                    color: "#fff",
                  },
                  "& .MuiSelect-select": { color: "#fff" },
                  "& .MuiSvgIcon-root": { color: "#fff" },
                  "& .MuiOutlinedInput-notchedOutline": {
                    borderColor: "rgba(255,255,255,0.65)",
                  },
                }}
                SelectProps={{
                  IconComponent: KeyboardArrowDownIcon,
                }}
              >
                {months.map((month) => (
                  <MenuItem key={month} value={month}>
                    {month}
                  </MenuItem>
                ))}
              </TextField>
            </div>
          </div>

          <AgTable
            containerClassName="meeting-reports-table book-meetings-table"
            tableTitle={`Vertical-wise Revenue Breakdown FY ${selectedFY}`}
            titleDivider
            titleRightContent={
              <div className="flex flex-wrap items-center justify-end gap-2">
                <div className="rounded-lg border border-[#aec6fb] bg-[#dbe4ff] px-3 py-1.5 text-sm font-pmedium uppercase text-[#274784]">
                  Total : INR {inrFormat(selectedMonthSummary.total)}
                </div>
                <div className="rounded-lg border border-[#a9ddba] bg-[#d8f0df] px-3 py-1.5 text-sm font-pmedium uppercase text-[#16784d]">
                  Paid : INR {inrFormat(selectedMonthSummary.paid)}
                </div>
                <div className="rounded-lg border border-[#f4b8b8] bg-[#fde2e2] px-3 py-1.5 text-sm font-pmedium uppercase text-[#b42318]">
                  Unpaid : INR {inrFormat(selectedMonthSummary.unpaid)}
                </div>
              </div>
            }
            searchAlignment="left"
            hideFilter={false}
            tableHeight={300}
            columns={[
              { headerName: "Sr No", field: "id", flex: 1 },
              {
                headerName: "Vertical",
                field: "vertical",
                flex: 1,
                cellRenderer: verticalLinkRenderer,
              },
              { headerName: "Revenue (INR)", field: "revenue", flex: 1 },
            ]}
            data={tableData}
            exportData
            exportButtonVariant="light"
          />
        </>
      ) : (
        <SalesDashboardPageSkeleton
          chartTitle="ANNUAL MONTHLY REVENUE"
          tableTitle="VERTICAL-WISE REVENUE BREAKDOWN"
        />
      )}
    </div>
  );
};

export default ActualBusinessRevenue;
