import { useCallback, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import dayjs from "dayjs";
import { FaChair, FaChartLine, FaFilter } from "react-icons/fa";
import {
  MdCalculate,
  MdOutlineDesk,
  MdGroups,
  MdTrendingDown,
  MdTrendingUp,
} from "react-icons/md";
import { BsFillDatabaseFill } from "react-icons/bs";
import { PiDesktopTowerFill } from "react-icons/pi";
import {
  LuChartNoAxesCombined as ChartNoAxesCombined,
  LuChartPie as ChartPie,
} from "react-icons/lu";
import DashboardHero from "../../../components/dashboard/DashboardHero";
import KpiCard from "../../../components/dashboard/KpiCard";
import KpiGrid from "../../../components/dashboard/KpiGrid";
import YearlyGraph from "../../../components/graphs/YearlyGraph";
import LeadsLayout from "./ViewClients/LeadsLayout";
import salesDashboardBanner from "../../../assets/sales-dashboard-banner.png";
import useAxiosPrivate from "../../../hooks/useAxiosPrivate";
import useUserPermissions from "../../../hooks/useUserPermissions";
import { PERMISSIONS } from "../../../constants/permissions";
import { inrFormat } from "../../../utils/currencyFormat";
import { isDayPassRevenue } from "../../../utils/dayPassRevenue";

const dashboardLinks = [
  "Annual KPA",
  "KRA",
  "Handbook",
  "Performance Summary",
];

const menuCards = [
  {
    title: "Sales Dashboard",
    icon: FaChartLine,
    items: [],
  },
];

const TOTAL_INVENTORY = 750;
const OCCUPIED_INVENTORY = 640;
const OCCUPIED_INVENTORY_PERCENTAGE = 85;

const getNumericAmount = (value) =>
  Number(String(value ?? "0").replace(/,/g, "")) || 0;

const getRevenueDate = (row) =>
  row?.rentDate ||
  row?.invoiceUploadedAt ||
  row?.invoice?.date ||
  row?.createdAt;

const getFiscalYearLabel = (dateValue = dayjs()) => {
  const value = dayjs(dateValue);
  const startYear = value.month() >= 3 ? value.year() : value.year() - 1;
  return `FY ${startYear}-${String(startYear + 1).slice(-2)}`;
};

const getPaymentStatus = (row) => {
  const rentStatus = String(row?.rentStatus ?? "").trim().toLowerCase();
  if (rentStatus) return rentStatus;
  if (typeof row?.status === "boolean") return row.status ? "paid" : "unpaid";
  return String(row?.status ?? "").trim().toLowerCase();
};

const getReportingAmount = (row) => {
  const reportingDate = dayjs(getRevenueDate(row));
  const usesHistoricalRevenue =
    reportingDate.isValid() &&
    reportingDate.isBefore(dayjs("2026-09-01"), "month");

  return usesHistoricalRevenue
    ? getNumericAmount(row?.revenue)
    : getNumericAmount(row?.receivedAmount);
};

const asArray = (value) => (Array.isArray(value) ? value : []);

const getNormalizedStatus = (value) => {
  if (typeof value === "string") return value.trim().toLowerCase();
  return value ? "paid" : "unpaid";
};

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

const getFiscalMonthIndex = (date = dayjs()) => {
  const month = dayjs(date).month();
  return month >= 3 ? month - 3 : month + 9;
};

const getPerSqFtSummary = ({ simpleRevenue, budgets, financeData }) => {
  const currentFiscalYear = getFiscalYearLabel();
  const fiscalStartYear = Number(currentFiscalYear.match(/\d{4}/)?.[0]);
  const months = Array.from({ length: 12 }, (_, index) =>
    dayjs().year(fiscalStartYear).month(3 + index).format("MMM-YY"),
  );
  const incomeByMonth = Object.fromEntries(months.map((month) => [month, 0]));
  const expenseByMonth = Object.fromEntries(months.map((month) => [month, 0]));
  const addIncome = (date, amount, status) => {
    const month = dayjs(date).format("MMM-YY");
    if (month in incomeByMonth && status === "paid") {
      incomeByMonth[month] += getNumericAmount(amount);
    }
  };

  asArray(simpleRevenue?.meetingRevenue).forEach((item) =>
    addIncome(
      item?.date,
      item?.taxable,
      getNormalizedStatus(item?.financeStatus) === "verified"
        ? "paid"
        : "unpaid",
    ),
  );
  asArray(simpleRevenue?.alternateRevenues).forEach((item) =>
    addIncome(
      item?.invoiceCreationDate,
      item?.taxableAmount,
      getNormalizedStatus(item?.status),
    ),
  );
  asArray(simpleRevenue?.virtualOfficeRevenues).forEach((item) =>
    addIncome(
      item?.rentDate,
      getReportingAmount(item),
      getNormalizedStatus(item?.rentStatus ?? item?.status),
    ),
  );
  asArray(simpleRevenue?.workationRevenues).forEach((item) =>
    addIncome(
      item?.date,
      item?.taxableAmount,
      getNormalizedStatus(item?.status),
    ),
  );
  asArray(simpleRevenue?.coworkingRevenues).forEach((item) =>
    addIncome(
      item?.rentDate,
      item?.revenue,
      getNormalizedStatus(item?.rentStatus),
    ),
  );
  asArray(budgets).forEach((item) => {
    const month = dayjs(item?.dueDate).format("MMM-YY");
    if (month in expenseByMonth) {
      expenseByMonth[month] += getNumericAmount(item?.actualAmount);
    }
  });

  const projectionStartIndex = Math.max(getFiscalMonthIndex() - 1, 0);
  const project = (values, upliftByMonth = {}) => {
    const average = projectionStartIndex
      ? Math.round(
          values
            .slice(0, projectionStartIndex)
            .reduce((sum, value) => sum + value, 0) / projectionStartIndex,
        )
      : 0;
    return values.map((value, index) =>
      index >= projectionStartIndex
        ? average + (upliftByMonth[index] || 0)
        : value,
    );
  };
  const projectedRevenue = project(months.map((month) => incomeByMonth[month]), {
    10: 1500000,
    11: 1500000,
  }).reduce((sum, value) => sum + value, 0);
  const projectedExpense = project(months.map((month) => expenseByMonth[month]), {
    10: 750000,
    11: 750000,
  }).reduce((sum, value) => sum + value, 0);
  const totalSqft = asArray(financeData)
    .filter((item) => item?.units)
    .flatMap((item) => item.units)
    .reduce((sum, unit) => sum + getNumericAmount(unit?.sqft), 0);

  return {
    revenue: Math.round(totalSqft ? projectedRevenue / totalSqft : 0),
    expense: Math.round(totalSqft ? projectedExpense / totalSqft : 0),
  };
};

const getMonthlyIncomeBreakdownData = (simpleRevenue) => {
  const paidRevenue = [];
  const addRevenue = (vertical, revenue, date, status) => {
    if (status === "paid") {
      paidRevenue.push({ vertical, revenue: getNumericAmount(revenue), date });
    }
  };

  asArray(simpleRevenue?.meetingRevenue).forEach((item) => {
    const isDayPass = isDayPassRevenue(item);
    const isPaymentReceived = getNormalizedStatus(item?.status) === "paid";
    const isFinanceVerified =
      getNormalizedStatus(item?.financeStatus) === "verified";

    addRevenue(
      isDayPass ? "Day Pass" : "Meeting",
      item?.taxable,
      item?.date,
      isFinanceVerified && (!isDayPass || isPaymentReceived)
        ? "paid"
        : "unpaid",
    );
  });
  asArray(simpleRevenue?.alternateRevenues).forEach((item) =>
    addRevenue(
      "Alternate",
      item?.taxableAmount,
      item?.invoiceCreationDate,
      getNormalizedStatus(item?.status),
    ),
  );
  asArray(simpleRevenue?.virtualOfficeRevenues).forEach((item) =>
    addRevenue(
      "Virtual Office",
      getReportingAmount(item),
      item?.rentDate,
      getNormalizedStatus(item?.rentStatus ?? item?.status),
    ),
  );
  asArray(simpleRevenue?.workationRevenues).forEach((item) =>
    addRevenue(
      "Workation",
      item?.taxableAmount,
      item?.date,
      getNormalizedStatus(item?.status),
    ),
  );
  asArray(simpleRevenue?.coworkingRevenues).forEach((item) =>
    addRevenue(
      isFlexyDeskRevenue(item) ? "Flexy Desk" : "Co-Working",
      item?.revenue,
      item?.rentDate,
      getNormalizedStatus(item?.rentStatus),
    ),
  );

  const today = dayjs();
  const fiscalStartYear = today.month() >= 3 ? today.year() : today.year() - 1;
  const fiscalStart = dayjs(`${fiscalStartYear}-04-01`).startOf("month");
  const fiscalEnd = fiscalStart.add(11, "month");
  const delayedProjectionStart = today.startOf("month").subtract(1, "month");
  const projectionStart = delayedProjectionStart.isBefore(fiscalStart, "month")
    ? fiscalStart
    : delayedProjectionStart;
  const completedMonthCount = projectionStart.diff(fiscalStart, "month");
  const projectedVerticals = [
    "Co-Working",
    "Flexy Desk",
    "Virtual Office",
    "Meeting",
    "Day Pass",
    "Alternate",
  ];
  const historicalFiscalData = paidRevenue.filter((item) => {
    const date = dayjs(item.date);
    return date.isValid() && date.isBefore(fiscalStart, "month");
  });
  const completedFiscalYearData = paidRevenue.filter((item) => {
    const date = dayjs(item.date);
    return (
      date.isValid() &&
      !date.isBefore(fiscalStart, "month") &&
      date.isBefore(projectionStart, "month")
    );
  });
  const averageByVertical = Object.fromEntries(
    projectedVerticals.map((vertical) => {
      const total = completedFiscalYearData
        .filter((item) => item.vertical === vertical)
        .reduce((sum, item) => sum + getNumericAmount(item.revenue), 0);
      return [
        vertical,
        completedMonthCount > 0 ? Math.round(total / completedMonthCount) : 0,
      ];
    }),
  );
  const projectedRecords = [];
  for (
    let month = projectionStart;
    !month.isAfter(fiscalEnd, "month");
    month = month.add(1, "month")
  ) {
    projectedVerticals.forEach((vertical) => {
      projectedRecords.push({
        vertical,
        revenue: averageByVertical[vertical],
        date: month.format("YYYY-MM-DD"),
        normalizedStatus: "projected",
        isProjected: true,
      });
    });
  }

  return [
    ...historicalFiscalData,
    ...completedFiscalYearData,
    ...projectedRecords,
  ];
};

const getSalesDepartmentRevenueByFiscalYear = (simpleRevenue = {}) => {
  const revenueByYear = {};
  const addRevenue = (dateValue, amountValue, statusValue) => {
    if (getNormalizedStatus(statusValue) !== "paid") return;
    if (dateValue === undefined || dateValue === null || dateValue === "") return;
    const date = dayjs(dateValue);
    if (!date.isValid()) return;

    const startYear = date.month() >= 3 ? date.year() : date.year() - 1;
    const yearKey = `${startYear}-${String((startYear + 1) % 100).padStart(2, "0")}`;
    const monthIndex = date.month() >= 3 ? date.month() - 3 : date.month() + 9;
    revenueByYear[yearKey] ||= new Array(12).fill(0);
    revenueByYear[yearKey][monthIndex] += getNumericAmount(amountValue);
  };

  asArray(simpleRevenue.meetingRevenue).forEach((item) => {
    const isDayPass = isDayPassRevenue(item);
    const paymentReceived = getNormalizedStatus(item?.status) === "paid";
    const financeVerified = getNormalizedStatus(item?.financeStatus) === "verified";
    addRevenue(
      item?.date,
      item?.taxable,
      financeVerified && (!isDayPass || paymentReceived) ? "paid" : "unpaid",
    );
  });
  asArray(simpleRevenue.alternateRevenues).forEach((item) =>
    addRevenue(item?.invoiceCreationDate, item?.taxableAmount, item?.status),
  );
  asArray(simpleRevenue.virtualOfficeRevenues).forEach((item) => {
    const reportingDate = dayjs(
      item?.rentDate || item?.invoiceUploadedAt || item?.createdAt,
    );
    const usesHistoricalRevenue =
      reportingDate.isValid() &&
      reportingDate.isBefore(dayjs("2026-09-01"), "month");
    const amount = usesHistoricalRevenue
      ? getNumericAmount(item?.revenue ?? item?.taxableAmount)
      : getNumericAmount(
          item?.reportingAmount ??
            item?.receivedAmount ??
            item?.revenue ??
            item?.taxableAmount,
        );
    addRevenue(
      item?.rentDate,
      amount,
      item?.rentStatus ?? item?.status,
    );
  });
  asArray(simpleRevenue.workationRevenues).forEach((item) =>
    addRevenue(item?.date, item?.taxableAmount, item?.status),
  );
  asArray(simpleRevenue.coworkingRevenues).forEach((item) =>
    addRevenue(item?.rentDate, item?.revenue, item?.rentStatus),
  );

  const currentMonth = dayjs().startOf("month");
  const currentFiscalYearStart =
    currentMonth.month() >= 3 ? currentMonth.year() : currentMonth.year() - 1;
  const currentFiscalMonths = Array.from({ length: 12 }, (_, index) =>
    dayjs(`${currentFiscalYearStart}-04-01`).add(index, "month"),
  );
  const latestActualIndex = currentFiscalMonths.reduce(
    (latestIndex, month, index) =>
      !currentMonth.isBefore(month.startOf("month").add(2, "month"), "month")
        ? index
        : latestIndex,
    -1,
  );

  return Object.entries(revenueByYear)
    .sort(([yearA], [yearB]) => yearA.localeCompare(yearB))
    .flatMap(([year, data]) => {
      const startYear = Number(year.split("-")[0]);
      const group = `FY ${year}`;
      if (startYear < currentFiscalYearStart) {
        return [
          { name: "Revenue Booked", group, data },
          { name: "Balance KRA Target", group, data: new Array(12).fill(0) },
        ];
      }
      if (startYear > currentFiscalYearStart) return [];

      const actualData = data.map((amount, index) =>
        index <= latestActualIndex ? amount : 0,
      );
      const elapsedMonths = Math.max(latestActualIndex + 1, 0);
      const averageActualRevenue = elapsedMonths
        ? actualData.reduce((total, amount) => total + amount, 0) / elapsedMonths
        : 0;
      const projectedData = data.map((_, index) =>
        index > latestActualIndex ? averageActualRevenue : 0,
      );

      return [
        { name: "Revenue Booked", group, data: actualData },
        { name: "Balance KRA Target", group, data: projectedData },
      ];
    });
};

const getSalesUniqueClientInvoicesByMonth = (revenueInvoices = {}) => {
  const grouped = {};
  const addInvoice = ({ invoice, typeOfClient, date, client }) => {
    if (date === undefined || date === null || date === "") return;
    const invoiceDate = dayjs(date);
    if (!invoiceDate.isValid()) return;

    const month = invoiceDate.format("MMMM");
    grouped[month] ||= [];
    grouped[month].push({
      client: client || "Unknown",
      typeOfClient,
      date: invoiceDate.format("YYYY-MM-DD"),
      invoiceId: invoice?._id || invoice?.id,
    });
  };

  asArray(revenueInvoices.coworkingRevenues).forEach((invoice) =>
    addInvoice({
      invoice,
      typeOfClient: isFlexyDeskRevenue(invoice) ? "Flexy Desk" : "Co-Working",
      date: invoice?.rentDate,
      client: invoice?.clientName || invoice?.clientInvoiceName,
    }),
  );
  asArray(revenueInvoices.virtualOfficeRevenues).forEach((invoice) =>
    addInvoice({
      invoice,
      typeOfClient: "Virtual Office",
      date: invoice?.rentDate,
      client:
        invoice?.client?.clientName ||
        invoice?.clientName ||
        invoice?.clientInvoiceName,
    }),
  );
  asArray(revenueInvoices.meetingRevenue).forEach((invoice) => {
    const isDayPass = isDayPassRevenue(invoice);
    const isCompletedDayPass =
      getNormalizedStatus(invoice?.status) === "paid" &&
      getNormalizedStatus(invoice?.financeStatus) === "verified";
    if (isDayPass && !isCompletedDayPass) return;

    addInvoice({
      invoice,
      typeOfClient: isDayPass ? "Day Pass" : "Meeting",
      date: invoice?.date,
      client: invoice?.clientName || invoice?.client,
    });
  });
  asArray(revenueInvoices.alternateRevenues).forEach((invoice) =>
    addInvoice({
      invoice,
      typeOfClient: "Alternate",
      date: invoice?.invoiceCreationDate,
      client: invoice?.clientName || invoice?.client || invoice?.particulars,
    }),
  );
  asArray(revenueInvoices.workationRevenues).forEach((invoice) =>
    addInvoice({
      invoice,
      typeOfClient: "Workation",
      date: invoice?.date,
      client: invoice?.clientName || invoice?.client || invoice?.particulars,
    }),
  );

  return Object.entries(grouped).map(([month, clients]) => ({ month, clients }));
};

const getSalesMonthlyOverallClientCounts = (clientsByMonth, fiscalYearLabel) => {
  const fiscalYearStart = Number(String(fiscalYearLabel).match(/\d{4}/)?.[0]);
  if (!Number.isFinite(fiscalYearStart)) return [];

  const currentMonth = dayjs().startOf("month");
  const currentFiscalYearStart =
    currentMonth.month() >= 3 ? currentMonth.year() : currentMonth.year() - 1;
  const fiscalMonths = Array.from({ length: 12 }, (_, index) =>
    dayjs(`${fiscalYearStart}-04-01`).add(index, "month"),
  );
  const actualCountsByMonth = fiscalMonths.map(() => ({}));

  clientsByMonth.flatMap((month) => month.clients).forEach((client) => {
    const date = dayjs(client?.date);
    if (!date.isValid()) return;
    const clientFiscalYearStart = date.month() >= 3 ? date.year() : date.year() - 1;
    if (clientFiscalYearStart !== fiscalYearStart) return;

    const monthIndex = date.month() >= 3 ? date.month() - 3 : date.month() + 9;
    if (monthIndex < 0 || monthIndex >= 12) return;
    const verticalCounts = actualCountsByMonth[monthIndex];
    verticalCounts[client.typeOfClient] =
      (verticalCounts[client.typeOfClient] || 0) + 1;
  });

  const isActualMonthAvailable = (month) =>
    fiscalYearStart < currentFiscalYearStart ||
    (fiscalYearStart === currentFiscalYearStart &&
      !currentMonth.isBefore(month.startOf("month").add(2, "month"), "month"));
  const elapsedMonths = fiscalMonths.filter(isActualMonthAvailable).length;
  const actualVerticals = [
    "Co-Working",
    "Flexy Desk",
    "Virtual Office",
    "Meeting",
    "Day Pass",
    "Alternate",
    "Workation",
  ];
  const projectedVerticals = actualVerticals.filter(
    (vertical) => vertical !== "Workation",
  );

  return fiscalMonths.map((month, monthIndex) => {
    const verticalCounts = actualCountsByMonth[monthIndex];
    if (isActualMonthAvailable(month)) {
      return actualVerticals.reduce(
        (total, vertical) => total + (verticalCounts[vertical] || 0),
        0,
      );
    }
    if (!elapsedMonths) return 0;

    return projectedVerticals.reduce((total, vertical) => {
      const actualTotal = actualCountsByMonth.reduce(
        (sum, monthCounts, index) =>
          sum +
          (isActualMonthAvailable(fiscalMonths[index])
            ? monthCounts[vertical] || 0
            : 0),
        0,
      );
      return total + Math.round(actualTotal / elapsedMonths);
    }, 0);
  });
};

const getTotalUniqueClientTitle = ({ count }) =>
  `TOTAL UNIQUE CLIENTS : ${count.toLocaleString("en-IN")}`;

const SalesBarsIcon = () => (
  <span className="flex h-8 w-8 items-end justify-center gap-1" aria-hidden="true">
    <span className="h-3 w-1.5 rounded-full bg-current" />
    <span className="h-5 w-1.5 rounded-full bg-current" />
    <span className="h-7 w-1.5 rounded-full bg-current" />
  </span>
);

const SalesDashboard1 = ({ cardView = null, graphOnly = false, graphView = null }) => {
  const axios = useAxiosPrivate();
  const { hasPermission } = useUserPermissions();
  const currentMonth = dayjs().startOf("month");
  const fiscalYear = getFiscalYearLabel(currentMonth);
  const [selectedRevenueFiscalYear, setSelectedRevenueFiscalYear] = useState(fiscalYear);
  const [activeUniqueClientSummary, setActiveUniqueClientSummary] = useState({
    count: 0,
    financialYearStart: Number(fiscalYear.match(/\d{4}/)?.[0]),
  });
  const handleActiveUniqueClientCountChange = useCallback(
    (count, financialYearStart) => {
      setActiveUniqueClientSummary((previous) =>
        previous.count === count &&
        previous.financialYearStart === financialYearStart
          ? previous
          : { count, financialYearStart },
      );
    },
    [],
  );

  const { data: virtualOfficeRevenue = [], isLoading } = useQuery({
    queryKey: ["virtualOfficeRevenue", { useClientDetails: true }],
    queryFn: async () => {
      const response = await axios.get("/api/sales/get-virtual-office-revenue", {
        params: { useClientDetails: true },
      });
      return Array.isArray(response.data) ? response.data : [];
    },
  });

  const { data: simpleRevenue = {}, isLoading: isUniqueClientsLoading } =
    useQuery({
      queryKey: ["sales-dashboard1-simple-revenue"],
      queryFn: async () => {
        const response = await axios.get(
          "/api/sales/simple-consolidated-revenue",
        );
        return response.data && typeof response.data === "object"
          ? response.data
          : {};
      },
    });

  const monthlyIncomeBreakdownData = useMemo(
    () => getMonthlyIncomeBreakdownData(simpleRevenue),
    [simpleRevenue],
  );
  const salesUniqueClientsByMonth = useMemo(
    () => getSalesUniqueClientInvoicesByMonth(simpleRevenue),
    [simpleRevenue],
  );
  const salesMonthlyOverallClientCounts = useMemo(
    () =>
      getSalesMonthlyOverallClientCounts(
        salesUniqueClientsByMonth,
        selectedRevenueFiscalYear,
      ),
    [salesUniqueClientsByMonth, selectedRevenueFiscalYear],
  );
  const salesDepartmentRevenueData = useMemo(
    () => getSalesDepartmentRevenueByFiscalYear(simpleRevenue),
    [simpleRevenue],
  );
  const selectedBookedRevenue = salesDepartmentRevenueData.find(
    (series) =>
      series.group === selectedRevenueFiscalYear &&
      series.name === "Revenue Booked",
  );
  const selectedProjectedRevenue = salesDepartmentRevenueData.find(
    (series) =>
      series.group === selectedRevenueFiscalYear &&
      series.name === "Balance KRA Target",
  );
  const selectedRevenueTotal = (selectedBookedRevenue?.data || []).reduce(
    (total, amount) => total + amount,
    0,
  );
  const selectedProjectionTotal =
    selectedRevenueTotal +
    (selectedProjectedRevenue?.data || []).reduce(
      (total, amount) => total + amount,
      0,
    );
  const selectedRevenueMax = Math.max(
    ...(selectedBookedRevenue?.data || []),
    ...(selectedProjectedRevenue?.data || []),
    0,
  );
  const revenueAxisMax = selectedRevenueMax > 0
    ? Math.ceil((selectedRevenueMax * 1.15) / 400000) * 400000
    : 100000;
  const selectedRevenueFiscalYearStart = Number(
    selectedRevenueFiscalYear.match(/\d{4}/)?.[0],
  );
  const currentFiscalYearStart = Number(fiscalYear.match(/\d{4}/)?.[0]);
  const selectedFiscalMonths = Array.from({ length: 12 }, (_, index) =>
    dayjs(`${selectedRevenueFiscalYearStart}-04-01`).add(index, "month"),
  );
  const latestActualRevenueMonthIndex =
    selectedRevenueFiscalYearStart < currentFiscalYearStart
      ? 11
      : selectedRevenueFiscalYearStart === currentFiscalYearStart
        ? selectedFiscalMonths.reduce(
            (latestIndex, month, index) =>
              !currentMonth.isBefore(month.startOf("month").add(2, "month"), "month")
                ? index
                : latestIndex,
            -1,
          )
        : -1;
  const latestActualMonthRevenue =
    latestActualRevenueMonthIndex >= 0
      ? selectedBookedRevenue?.data?.[latestActualRevenueMonthIndex] || 0
      : 0;
  const monthlyRevenueProjection =
    selectedProjectedRevenue?.data?.find((amount) => amount > 0) ??
    (latestActualRevenueMonthIndex >= 0
      ? selectedRevenueTotal / (latestActualRevenueMonthIndex + 1)
      : 0);

  const canViewPerSqFt = hasPermission(PERMISSIONS.SALES1_PER_SQ_FT_CARD.value);
  const canViewSalesDepartmentRevenues = hasPermission(
    PERMISSIONS.SALES1_SALES_DEPARTMENT_REVENUES_GRAPH.value,
  );
  const canViewActiveUniqueClients = hasPermission(
    PERMISSIONS.SALES1_ACTIVE_UNIQUE_CLIENTS_GRAPH.value,
  );
  const { data: budgetData = [], isLoading: isBudgetLoading } = useQuery({
    queryKey: ["budgetData", "sales-dashboard1"],
    queryFn: async () => {
      const response = await axios.get("/api/budget/company-budget", {
        params: { view: "dashboard" },
      });
      return Array.isArray(response.data?.allBudgets)
        ? response.data.allBudgets
        : [];
    },
    enabled: canViewPerSqFt,
  });
  const { data: financeData = [], isLoading: isFinanceDataLoading } = useQuery({
    queryKey: ["revenueExpenseData"],
    queryFn: async () => {
      const response = await axios.get("/api/finance/income-expense");
      return Array.isArray(response.data?.response)
        ? response.data.response
        : [];
    },
    enabled: canViewPerSqFt,
  });
  const perSqFt = useMemo(
    () =>
      getPerSqFtSummary({
        simpleRevenue,
        budgets: budgetData,
        financeData,
      }),
    [budgetData, financeData, simpleRevenue],
  );

  const canViewDeskCards =
    hasPermission(PERMISSIONS.SALES1_OCCUPIED_DESKS_CARD.value) ||
    hasPermission(PERMISSIONS.SALES1_CURRENT_FREE_DESKS_CARD.value);
  const { data: unitsData = [], isLoading: isUnitsLoading } = useQuery({
    queryKey: ["unitsData"],
    queryFn: async () => {
      const response = await axios.get("/api/company/fetch-units");
      return Array.isArray(response.data) ? response.data : [];
    },
    enabled: canViewDeskCards,
  });
  const activeUnits = useMemo(
    () =>
      unitsData.filter(
        (unit) =>
          unit?.isActive &&
          !unit?.isOnlyBudget &&
          unit?.building?.buildingName,
      ),
    [unitsData],
  );
  const { data: occupiedDesksByUnit = [], isLoading: isOccupancyLoading } =
    useQuery({
      queryKey: [
        "sales-dashboard1-co-working-occupancy",
        activeUnits.map((unit) => unit._id).sort().join("|"),
      ],
      queryFn: async () => {
        const results = await Promise.allSettled(
          activeUnits.map(async (unit) => {
            const response = await axios.get("/api/sales/co-working-members", {
              params: { unitId: unit._id, active: true },
            });
            return Number(response.data?.totalOccupiedDesks) || 0;
          }),
        );
        return results
          .filter((result) => result.status === "fulfilled")
          .map((result) => result.value);
      },
      enabled: canViewDeskCards && activeUnits.length > 0,
    });
  const deskSummary = useMemo(() => {
    const total = activeUnits.reduce(
      (sum, unit) =>
        sum +
        getNumericAmount(unit?.openDesks) +
        getNumericAmount(unit?.cabinDesks),
      0,
    );
    const occupied = occupiedDesksByUnit.reduce(
      (sum, value) => sum + getNumericAmount(value),
      0,
    );
    return { total, occupied, free: Math.max(total - occupied, 0) };
  }, [activeUnits, occupiedDesksByUnit]);

  const canViewLeads = hasPermission(PERMISSIONS.SALES1_LEADS_THIS_YEAR_CARD.value);
  const { data: leadsData = [], isLoading: isLeadsLoading } = useQuery({
    queryKey: ["leads"],
    queryFn: async () => {
      const response = await axios.get("/api/sales/leads");
      return Array.isArray(response.data) ? response.data : [];
    },
    enabled: canViewLeads,
  });
  const leadsSummary = useMemo(() => {
    const fiscalYearLeads = leadsData.filter(
      (lead) => getFiscalYearLabel(lead?.dateOfContact) === fiscalYear,
    );
    const converted = fiscalYearLeads.filter((lead) => {
      const status = String(lead?.leadStatus || lead?.status || "")
        .trim()
        .toLowerCase();
      return (
        lead?.isConverted === true ||
        lead?.converted === true ||
        status === "converted" ||
        status === "closed"
      );
    }).length;
    return {
      total: fiscalYearLeads.length,
      converted,
      percentage: fiscalYearLeads.length
        ? ((converted / fiscalYearLeads.length) * 100).toFixed(1)
        : "0.0",
    };
  }, [fiscalYear, leadsData]);

  const summary = useMemo(() => {
    return {
      annualRevenueTarget: selectedProjectionTotal,
      revenueBooked: selectedRevenueTotal,
      revenueDue: Math.max(selectedProjectionTotal - selectedRevenueTotal, 0),
      averagePrice:
        activeUniqueClientSummary.count > 0
          ? Math.round(selectedRevenueTotal / activeUniqueClientSummary.count)
          : 0,
      averageShortfallSurplus: Math.round(
        latestActualMonthRevenue - monthlyRevenueProjection,
      ),
    };
  }, [
    activeUniqueClientSummary.count,
    latestActualMonthRevenue,
    monthlyRevenueProjection,
    selectedProjectionTotal,
    selectedRevenueTotal,
  ]);

  const cards = [
    {
      key: "annualRevenueTarget",
      title: "Annual Revenue Target",
      permission: PERMISSIONS.SALES1_ANNUAL_REVENUE_TARGET_CARD.value,
      route: PERMISSIONS.SALES1_ANNUAL_REVENUE_TARGET_CARD.route,
      icon: MdTrendingUp,
      tone: "bg-[#eafbf3] text-[#12a573]",
      valueTone: "text-[#1E3D73]",
      isLoading: isUniqueClientsLoading,
    },
    {
      key: "revenueBooked",
      title: "Revenue Booked",
      permission: PERMISSIONS.SALES1_REVENUE_BOOKED_CARD.value,
      route: PERMISSIONS.SALES1_REVENUE_BOOKED_CARD.route,
      icon: SalesBarsIcon,
      tone: "bg-[#ecf9ff] text-[#13a573]",
      valueTone: "text-[#13a573]",
      isLoading: isUniqueClientsLoading,
    },
    {
      key: "revenueDue",
      title: "Revenue Due",
      permission: PERMISSIONS.SALES1_REVENUE_DUE_CARD.value,
      route: PERMISSIONS.SALES1_REVENUE_DUE_CARD.route,
      icon: ChartNoAxesCombined,
      tone: "bg-[#fff0f5] text-[#f04a4a]",
      valueTone: "text-[#f04a4a]",
      isLoading: isUniqueClientsLoading,
    },
    {
      key: "averagePrice",
      title: "Average Price",
      permission: PERMISSIONS.SALES1_AVERAGE_PRICE_CARD.value,
      route: PERMISSIONS.SALES1_AVERAGE_PRICE_CARD.route,
      icon: ChartPie,
      tone: "bg-[#eaf0f8] text-[#3F6291]",
      valueTone: "text-[#1E3D73]",
      isLoading: isUniqueClientsLoading,
    },
    {
      key: "averageUniqueClients",
      title: "Average Unique Clients",
      permission: PERMISSIONS.SALES1_AVERAGE_UNIQUE_CLIENTS_CARD.value,
      route: PERMISSIONS.SALES1_AVERAGE_UNIQUE_CLIENTS_CARD.route,
      icon: MdGroups,
      tone: "bg-sky-50 text-[#13a9e8]",
      valueTone: "text-[#1E3D73]",
      value: activeUniqueClientSummary.count,
      period: `FY ${activeUniqueClientSummary.financialYearStart}-${String(
        activeUniqueClientSummary.financialYearStart + 1,
      ).slice(-2)}`,
      isLoading: isUniqueClientsLoading,
    },
    {
      key: "totalInventory",
      title: "Total Inventory",
      permission: PERMISSIONS.SALES1_TOTAL_INVENTORY_CARD.value,
      route: PERMISSIONS.SALES1_TOTAL_INVENTORY_CARD.route,
      icon: BsFillDatabaseFill,
      tone: "bg-blue-50 text-[#1E3D73]",
      valueTone: "text-[#1E3D73]",
      value: TOTAL_INVENTORY,
      hidePeriod: true,
      isLoading: false,
    },
    {
      key: "occupiedInventory",
      title: "Occupied Inventory",
      permission: PERMISSIONS.SALES1_OCCUPIED_INVENTORY_CARD.value,
      route: PERMISSIONS.SALES1_OCCUPIED_INVENTORY_CARD.route,
      icon: PiDesktopTowerFill,
      tone: "bg-sky-50 text-[#13a9e8]",
      valueTone: "text-[#1E3D73]",
      value: OCCUPIED_INVENTORY,
      percentage: OCCUPIED_INVENTORY_PERCENTAGE,
      hidePeriod: true,
      isLoading: false,
    },
    {
      key: "perSqFt",
      title: "Per Sq. Ft.",
      permission: PERMISSIONS.SALES1_PER_SQ_FT_CARD.value,
      route: PERMISSIONS.SALES1_PER_SQ_FT_CARD.route,
      icon: MdCalculate,
      tone: "bg-blue-50 text-[#1d7ed0]",
      hidePeriod: true,
      perSqFt,
      isLoading: isUniqueClientsLoading || isBudgetLoading || isFinanceDataLoading,
    },
    {
      key: "occupiedDesks",
      title: "Occupied Desks",
      permission: PERMISSIONS.SALES1_OCCUPIED_DESKS_CARD.value,
      route: PERMISSIONS.SALES1_OCCUPIED_DESKS_CARD.route,
      icon: FaChair,
      tone: "bg-[#eafbf3] text-[#12a573]",
      valueTone: "text-[#13a573]",
      value: deskSummary.occupied,
      subtitle: `Co-Working Â· of ${inrFormat(deskSummary.total)}`,
      hidePeriod: true,
      isLoading: isUnitsLoading || isOccupancyLoading,
    },
    {
      key: "currentFreeDesks",
      title: "Current Free Desks",
      permission: PERMISSIONS.SALES1_CURRENT_FREE_DESKS_CARD.value,
      route: PERMISSIONS.SALES1_CURRENT_FREE_DESKS_CARD.route,
      icon: MdOutlineDesk,
      tone: "bg-[#fff8e8] text-[#d98a00]",
      valueTone: "text-[#d98a00]",
      value: deskSummary.free,
      subtitle: "Available to sell",
      hidePeriod: true,
      isLoading: isUnitsLoading || isOccupancyLoading,
    },
    {
      key: "leadsThisYear",
      title: "Leads This Year",
      permission: PERMISSIONS.SALES1_LEADS_THIS_YEAR_CARD.value,
      route: PERMISSIONS.SALES1_LEADS_THIS_YEAR_CARD.route,
      icon: FaFilter,
      tone: "bg-[#ecf9ff] text-[#13a9e8]",
      valueTone: "text-[#1E3D73]",
      value: leadsSummary.total,
      subtitle: `${leadsSummary.converted} converted Â· ${leadsSummary.percentage}%`,
      badge: "NEW",
      hidePeriod: true,
      isLoading: isLeadsLoading,
    },
    {
      key: "averageShortfallSurplus",
      title: "Average Shortfall / Surplus",
      permission: PERMISSIONS.SALES1_AVERAGE_SHORTFALL_SURPLUS_CARD.value,
      route: PERMISSIONS.SALES1_AVERAGE_SHORTFALL_SURPLUS_CARD.route,
      icon: MdTrendingDown,
      tone:
        summary.averageShortfallSurplus >= 0
          ? "bg-[#eafbf3] text-[#12a573]"
          : "bg-[#fff0f0] text-[#f04a4a]",
      valueTone:
        summary.averageShortfallSurplus >= 0
          ? "text-[#13a573]"
          : "text-[#f04a4a]",
      valueDisplay: `${inrFormat(Math.abs(summary.averageShortfallSurplus))} ${
        summary.averageShortfallSurplus > 0
          ? "Surplus"
          : summary.averageShortfallSurplus < 0
            ? "Shortfall"
            : "On Target"
      }`,
    },
  ];
  const visibleCards = cards.filter(
    (card) =>
      !graphOnly &&
      hasPermission(card.permission) &&
      (!cardView || card.key === cardView),
  );
  return (
    <div className="flex min-w-0 flex-col gap-4 p-3 pt-4">
      <DashboardHero
        name="Sales"
        subtitle="Sales, Performance & Revenue Growth Insights"
        headingClassName="md:!w-full sm:!text-[60px] lg:!text-[60px] min-[1800px]:!text-[68px]"
        image={salesDashboardBanner}
        tabs={dashboardLinks.map((label) => ({ label }))}
        menuCards={menuCards}
      />
      {visibleCards.length > 0 && (
        <KpiGrid columns={4}>
          {visibleCards.map((card) => {
            const Icon = card.icon;
            const isCardLoading =
              card.isLoading ||
              (card.isLoading === undefined && isLoading);
            const iconTone = card.tone.includes("#f04a4a") || card.tone.includes("fff0f0")
              ? "red"
              : card.tone.includes("12a573") || card.tone.includes("13a573")
                ? "green"
                : card.tone.includes("d98a00")
                  ? "amber"
                  : "blue";
            const valueTone = card.valueTone?.includes("f04a4a")
              ? "red"
              : card.valueTone?.includes("d98a00")
                ? "amber"
                : card.valueTone?.includes("12a573") || card.valueTone?.includes("13a573")
                  ? "green"
                  : "navy";
            const badge = card.percentage !== undefined ? (
              <span className="ml-auto flex shrink-0 items-center gap-0.5 rounded-full bg-[#e8f8ed] px-1.5 py-0.5 text-[10px] font-semibold text-[#169b4d]">
                <MdTrendingUp size={12} aria-hidden="true" />
                {card.percentage}%
              </span>
            ) : card.badge ? (
              <span className="ml-auto shrink-0 rounded-full border border-[#9bc4ff] bg-[#eaf3ff] px-1.5 py-0.5 text-[9px] font-semibold text-[#2878e8]">
                {card.badge}
              </span>
            ) : null;
            const subLabel = [
              card.subtitle,
              !card.hidePeriod ? card.period || fiscalYear : null,
            ]
              .filter(Boolean)
              .join(" | ");
            const value = card.perSqFt ? (
              <span className="whitespace-nowrap text-[11px] leading-tight text-[#12a573]">
                Revenue - {"\u20B9 "}{inrFormat(card.perSqFt.revenue)}
              </span>
            ) : (
              card.valueDisplay || inrFormat(card.value ?? summary[card.key])
            );

            return (
              <KpiCard
                key={card.key}
                to={card.route}
                label={card.title}
                subLabel={subLabel || null}
                value={isCardLoading ? "\u2014" : value}
                icon={Icon}
                iconTone={iconTone}
                valueTone={valueTone}
                loading={isCardLoading}
                badge={badge}
              />
            );
          })}
        </KpiGrid>
      )}
      {canViewSalesDepartmentRevenues &&
        !cardView &&
        (!graphOnly || graphView === "salesDepartmentRevenues") && (
        <YearlyGraph
          chartId="sales1-department-revenues"
          data={salesDepartmentRevenueData}
          options={{}}
          title={`SALES DEPARTMENT REVENUES ${selectedRevenueFiscalYear}`}
          currentYear={selectedRevenueFiscalYear}
          onYearChange={setSelectedRevenueFiscalYear}
          chartHeight={300}
          dashboardSectionChips={[
            {
              label: "Projection",
              value: `INR ${inrFormat(selectedProjectionTotal)}`,
              tone: "blue",
            },
          ]}
          sharedDashboardBarChart
          sharedDashboardBarChartProps={{
            chartId: "sales1-department-revenues",
            stacked: true,
            showTotals: false,
            showDataLabels: true,
            formatDataLabel: (value) => (Number(value) / 100000).toFixed(2),
            dataLabelPosition: "top",
            dataLabelOffsetY: -20,
            dataLabelColor: "#1E3D73",
            dataLabelFontSize: "10px",
            columnWidth: "40%",
            barBorderRadius: 5,
            colors: ["#3cb37180", "#787878"],
            showLegend: true,
            yTitle: "Amount In Lakhs (INR)",
            formatAxis: (value) =>
              Number(value / 100000).toLocaleString("en-IN", {
                maximumFractionDigits: 0,
              }),
            formatTooltip: (value) => `INR ${inrFormat(value)}`,
            yAxisMax: revenueAxisMax,
            yAxisTickAmount: 4,
            customTooltip: ({ series, dataPointIndex, w }) => {
              const monthLabel =
                w?.globals?.categoryLabels?.[dataPointIndex] ||
                w?.config?.xaxis?.categories?.[dataPointIndex] ||
                "";
              const revenueBooked = series?.[0]?.[dataPointIndex] || 0;
              const overallClientCount =
                salesMonthlyOverallClientCounts[dataPointIndex] || 0;

              return `<div style="min-width:210px;background:#fff;border:1px solid #dbe1e8;border-radius:8px;overflow:hidden;box-shadow:0 4px 14px rgba(15,23,42,.18);font-family:Poppins-Regular,Arial,sans-serif;font-size:12px;color:#111827;">
                <div style="padding:8px 12px;background:#eef1f4;border-bottom:1px solid #dbe1e8;">${monthLabel}</div>
                <div style="display:flex;align-items:center;gap:8px;padding:9px 12px;">
                  <span style="width:11px;height:11px;border-radius:50%;background:#3cb37180;display:inline-block;"></span>
                  <span>Revenue Booked:</span><strong>INR ${inrFormat(revenueBooked)}</strong>
                </div>
                <div style="display:flex;align-items:center;gap:8px;padding:0 12px 10px;">
                  <span style="width:11px;height:11px;border-radius:50%;background:#787878;display:inline-block;"></span>
                  <span>Overall Client:</span><strong>${overallClientCount.toLocaleString("en-IN")}</strong>
                </div>
              </div>`;
            },
          }}
        />
      )}
      {canViewActiveUniqueClients &&
        !cardView &&
        (!graphOnly || graphView === "activeUniqueClients") && (
          <LeadsLayout
            data={salesUniqueClientsByMonth}
            hideAccordion
            title="ACTIVE UNIQUE CLIENTS"
            titleAmount={getTotalUniqueClientTitle}
            summaryChipLabel="Total Unique Clients"
            onSelectedFinancialYearClientsCountChange={
              handleActiveUniqueClientCountChange
            }
            hideMonthAxisTitle
            noOuterPadding
            investorBlueStyle
            investorTitleAmountChip
            showAllInvestorClientVerticals
            sharedDashboardBarChart
          />
        )}
    </div>
  );
};

export default SalesDashboard1;
