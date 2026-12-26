import { useFinanceNavigate as useNavigate } from "./financeDashboard1";
import Card from "../../../components/Card";
import {
  MdFormatListBulleted,
  MdOutlineMiscellaneousServices,
} from "react-icons/md";
import { SiCashapp, SiGoogleadsense } from "react-icons/si";
import WidgetSection from "../../../components/WidgetSection";
import FinanceCard from "../../../components/FinanceCard";
import PieChartMui from "../../../components/graphs/PieChartMui";
import DonutChart from "../../../components/graphs/DonutChart";
import MuiTable from "../../../components/Tables/MuiTable";

import { useEffect, useMemo, useState } from "react";
import YearlyGraph from "../../../components/graphs/YearlyGraph";
import useAxiosPrivate from "../../../hooks/useAxiosPrivate";
import { useQuery } from "@tanstack/react-query";
import dayjs from "dayjs";
import { inrFormat } from "../../../utils/currencyFormat";
import { useDispatch } from "react-redux";
import {
  setTotalExpense,
  setTotalIncome,
} from "../../../redux/slices/financeSlice";
import humanDate from "../../../utils/humanDateForamt";
import { PERMISSIONS } from "../../../constants/permissions";
import useAuth from "../../../hooks/useAuth";
import usePageDepartment from "../../../hooks/usePageDepartment";
import StatusChip from "../../../components/StatusChip";
import FinanceLoadingSkeleton from "./FinanceLoadingSkeleton";
import { isDayPassRevenue } from "../../../utils/dayPassRevenue";
import { useLocation } from "react-router-dom";
import {
  filterBillingRows,
  filterFinanceRevenue,
  getFinanceEntity,
} from "../../../utils/billingBuildingFilter";

const getGraphNormalizedPaymentStatus = (value) => {
  if (typeof value === "string") return value.trim().toLowerCase();
  return value ? "paid" : "unpaid";
};

const getGraphNumericAmount = (value) => {
  if (typeof value === "number") return value;
  if (typeof value === "string") {
    const parsedValue = parseFloat(value.replace(/,/g, ""));
    return Number.isNaN(parsedValue) ? 0 : parsedValue;
  }
  return 0;
};

const isGraphMeetingFinancePaid = (item) =>
  getGraphNormalizedPaymentStatus(item?.financeStatus) === "verified";

const isBeforeGraphVirtualOfficeUploadLogicStart = (value) => {
  const date = dayjs(value);
  return date.isValid() && date.isBefore(dayjs("2026-09-01"), "month");
};

const getGraphVirtualOfficeReportingAmount = (item) =>
  isBeforeGraphVirtualOfficeUploadLogicStart(
    item?.rentDate || item?.invoiceUploadedAt || item?.createdAt,
  )
    ? getGraphNumericAmount(item?.revenue ?? item?.taxableAmount)
    : getGraphNumericAmount(
        item?.reportingAmount ??
          item?.receivedAmount ??
          item?.revenue ??
          item?.taxableAmount,
      );

const FinanceDashboard = () => {
  const { pathname } = useLocation();
  const entity = getFinanceEntity(pathname);
  const showDashboardCharts = !entity;
  const dispatch = useDispatch();
  const department = usePageDepartment();

  const { auth } = useAuth();
  const userPermissions = auth?.user?.permissions?.permissions || [];

  const navigate = useNavigate();
  const currentFiscalYearLabel = useMemo(() => {
    const today = dayjs();
    const startYear = today.month() >= 3 ? today.year() : today.year() - 1;

    return `FY ${startYear}-${String(startYear + 1).slice(-2)}`;
  }, []);

  const [selectedFiscalYear, setSelectedFiscalYear] = useState(
    currentFiscalYearLabel,
  );

  //------------------------PAGE ACCESS CARD START-------------------//
  const cardsConfig = [
    {
      route: "cashflow",
      title: "Cashflow",
      icon: <MdFormatListBulleted />,
      permission: PERMISSIONS.FINANCE_CASHFLOW.value,
    },
    {
      route: "finance",
      title: "Finance",
      icon: <SiCashapp />,
      permission: PERMISSIONS.FINANCE_FINANCE.value,
    },
    {
      route: "billing",
      title: "Billing",
      icon: <SiCashapp />,
      permission: PERMISSIONS.FINANCE_BILLING.value,
    },
    {
      route: "mix-bag",
      title: "Mix-Bag",
      icon: <SiGoogleadsense />,
      permission: PERMISSIONS.FINANCE_MIX_BAG.value,
    },
    {
      route: "/app/dashboard/finance-dashboard/data",
      title: "Data",
      icon: <SiGoogleadsense />,
      permission: PERMISSIONS.FINANCE_DATA.value,
    },
    {
      route: "/app/dashboard/finance-dashboard/settings",
      title: "Settings",
      overallOnly: true,
      icon: <MdOutlineMiscellaneousServices />,
      permission: PERMISSIONS.FINANCE_SETTINGS.value,
    },
  ];

  const allowedCards = cardsConfig.filter(
    (card) =>
      (!entity || !card.overallOnly) &&
      (!card.permission || userPermissions.includes(card.permission)),
  );
  //------------------------PAGE ACCESS CARD END-------------------//

  const axios = useAxiosPrivate();
  const { data: selectedDepartments = [], isLoading: isDepartmentsLoading } =
    useQuery({
      queryKey: ["finance-selectedDepartments"],
      queryFn: async () => {
        const response = await axios.get(
          "/api/company/get-company-data?field=selectedDepartments",
        );
        return Array.isArray(response.data?.selectedDepartments)
          ? response.data.selectedDepartments
          : [];
      },
    });

  const { data: tasks = [], isLoading: isTasksLoading } = useQuery({
    queryKey: ["finance-dashboard-tasks", department?._id],
    queryFn: async () => {
      const response = await axios.get(
        `/api/tasks/get-tasks?dept=${department?._id}`,
      );
      return Array.isArray(response.data) ? response.data : [];
    },
    enabled: Boolean(department?._id),
  });

  const { data: financeTickets = [], isLoading: isFinanceTicketsLoading } =
    useQuery({
      queryKey: ["finance-dashboard-tickets", department?._id],
      queryFn: async () => {
        if (!department?._id) {
          return [];
        }

        try {
          const response = await axios.get(
            `/api/tickets/department-tickets/${department._id}`,
          );
          return Array.isArray(response.data) ? response.data : [];
        } catch (error) {
          console.error("Error fetching finance tickets:", error);
          return [];
        }
      },
      enabled: !!department?._id,
    });

  const { data: revenueExpenseData = [], isLoading: isRevenueExpenseLoading } =
    useQuery({
      queryKey: ["revenueExpenseData"],
      queryFn: async () => {
        try {
          const response = await axios.get("/api/finance/income-expense");
          return response.data?.response;
        } catch (error) {
          console.error(error);
        }
      },
      staleTime: 0,
      refetchOnMount: "always",
      refetchOnWindowFocus: true,
      refetchOnReconnect: true,
    });

  const { data: budgetData = [], isLoading: isBudgetDataLoading } = useQuery({
    queryKey: ["budgetData", "finance-dashboard", entity],
    select: (rows) => filterBillingRows(rows || [], entity),
    queryFn: async () => {
      const res = await axios.get("/api/budget/company-budget", {
        params: { view: "dashboard" },
      });
      return res.data?.allBudgets;
    },
    staleTime: 5 * 60 * 1000,
    refetchOnMount: false,
    refetchOnWindowFocus: false,
    refetchOnReconnect: true,
  });

  const { data: simpleRevenue = {}, isLoading: isSimpleRevenueLoading } =
    useQuery({
      queryKey: ["finance-dashboard-simpleRevenue"],
      select: (revenue) => filterFinanceRevenue(revenue || {}, entity),
      queryFn: async () => {
        try {
          const response = await axios.get(
            "/api/sales/simple-consolidated-revenue",
          );
          return response.data || {};
        } catch (error) {
          console.error(error);
          return {};
        }
      },
      staleTime: 0,
      refetchOnMount: "always",
      refetchOnWindowFocus: true,
      refetchOnReconnect: true,
    });

  const selectedPayoutMonth = dayjs().subtract(1, "month").format("MMM-YY");
  const chartPayoutMonth = dayjs().subtract(1, "month").format("MMM-YY");

  const payoutMonthPayments = isBudgetDataLoading
    ? []
    : budgetData.filter(
        (item) =>
          item?.dueDate &&
          dayjs(item.dueDate).format("MMM-YY") === selectedPayoutMonth,
      );

  const chartPayoutMonthPayments = isBudgetDataLoading
    ? []
    : budgetData.filter(
        (item) =>
          item?.dueDate &&
          dayjs(item.dueDate).format("MMM-YY") === chartPayoutMonth,
      );

  const financeBudgetsRaw = isBudgetDataLoading
    ? []
    : budgetData.filter(
        (item) => item.department?._id === "6798bab0e469e809084e249a",
      );

  const financeBudgets = financeBudgetsRaw.filter(
    (item) => item.expanseType === "Statutory Payments",
  );

  const currentMonthStatutoryPayments = financeBudgets.filter(
    (item) =>
      item?.dueDate &&
      dayjs(item.dueDate).format("MMM-YY") === chartPayoutMonth,
  );

  const testExpense = Array.isArray(budgetData) ? budgetData : [];

  const testUnits = filterBillingRows(revenueExpenseData
    .filter((item) => item.units)
    .flatMap((item) => item.units), entity);

  const totalSqft = testUnits.reduce((sum, item) => (item.sqft || 0) + sum, 0);
  const managerByDepartmentName = useMemo(() => {
    const map = new Map();

    selectedDepartments.forEach((item) => {
      const departmentName = item?.department?.name?.trim();
      if (departmentName) {
        map.set(departmentName.toLowerCase(), item?.admin || "Unassigned");
      }
    });

    return map;
  }, [selectedDepartments]);

  const pendingDepartmentTasks = useMemo(
    () =>
      tasks.filter(
        (task) => task?.taskType === "Department" && task?.status === "Pending",
      ),
    [tasks],
  );

  const unitWiseTaskData = useMemo(() => {
    const groupedTasks = pendingDepartmentTasks.reduce((acc, task) => {
      const unitName = task?.location?.unitNo || "Unassigned";

      if (!acc[unitName]) {
        acc[unitName] = {
          unit: unitName,
          tasks: 0,
        };
      }

      acc[unitName].tasks += 1;
      return acc;
    }, {});

    return Object.values(groupedTasks).sort((a, b) =>
      a.unit.localeCompare(b.unit, undefined, { numeric: true }),
    );
  }, [pendingDepartmentTasks]);

  const unitWisePieData = unitWiseTaskData.map((item) => ({
    label: item.unit,
    value: item.tasks,
  }));

  const unitPieChartOptions = {
    labels: unitWisePieData.map((item) => item.label),
    chart: {
      fontFamily: "Poppins-Regular",
      events: {
        dataPointSelection: () => {
          navigate("/app/tasks");
        },
      },
    },
    tooltip: {
      y: {
        formatter: (val) => `${val} Due tasks`,
      },
    },
  };

  const executiveTasks = useMemo(() => {
    const groupedTasks = pendingDepartmentTasks.reduce((acc, task) => {
      const departmentName =
        typeof task?.department === "object"
          ? task?.department?.name
          : task?.department || department?.name || "Unknown Department";
      const managerName =
        managerByDepartmentName.get(departmentName.toLowerCase()) ||
        "Unassigned";
      if (!acc[managerName]) {
        acc[managerName] = {
          name: managerName,
          tasks: 0,
        };
      }

      acc[managerName].tasks += 1;
      return acc;
    }, {});

    return Object.values(groupedTasks).sort((a, b) => b.tasks - a.tasks);
  }, [department?.name, managerByDepartmentName, pendingDepartmentTasks]);

  const executiveTaskLabels = executiveTasks.map((item) => item.name);
  const executiveTasksCount = executiveTasks.map((item) => item.tasks);
  const executiveTaskColors = [
    "#FF5733",
    "#FFC300",
    "#28B463",
    "#5B6CFF",
    "#9B59B6",
    "#17A2B8",
    "#E67E22",
    "#E91E63",
  ];

  const financeCategoryWiseTickets = useMemo(() => {
    if (isFinanceTicketsLoading || !Array.isArray(financeTickets)) return [];

    const categoryCountMap = financeTickets.reduce((acc, item) => {
      const category = String(item?.ticket || "Others").trim() || "Others";
      acc[category] = (acc[category] || 0) + 1;
      return acc;
    }, {});

    const sortedCategories = Object.entries(categoryCountMap)
      .map(([label, value]) => ({ label, value }))
      .sort((first, second) => second.value - first.value);

    if (sortedCategories.length <= 5) {
      return sortedCategories;
    }

    const topCategories = sortedCategories.slice(0, 5);
    const othersCount = sortedCategories
      .slice(5)
      .reduce((sum, item) => sum + item.value, 0);

    return [...topCategories, { label: "Others", value: othersCount }];
  }, [financeTickets, isFinanceTicketsLoading]);

  const financeCategoryWiseTicketsData = financeCategoryWiseTickets.map(
    (item) => ({
      label: item.label,
      value: item.value,
    }),
  );

  const financeCategoryWiseTicketsOptions = {
    labels: financeCategoryWiseTickets.map((item) => item.label),
    chart: {
      fontFamily: "Poppins-Regular",
    },
    legend: {
      horizontalAlign: "center",
      itemMargin: {
        horizontal: 4,
        vertical: 2,
      },
      formatter: (seriesName) =>
        `<span title="${seriesName}" style="display:inline-block;max-width:92px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;vertical-align:bottom;font-size:12px;line-height:1.2;">${seriesName}</span>`,
    },
    stroke: {
      show: true,
      width: 2,
      colors: ["#ffffff"],
    },
    colors: ["#274C77", "#6096BA", "#A3CEF1", "#8B5E3C", "#5B8E7D", "#D08C60"],
    tooltip: {
      fillSeriesColor: false,
      custom: ({ series, seriesIndex, w }) => {
        const category =
          financeCategoryWiseTickets?.[seriesIndex]?.label ||
          w?.globals?.labels?.[seriesIndex] ||
          "Unknown";
        const count = series?.[seriesIndex] ?? 0;
        const color =
          w?.globals?.colors?.[seriesIndex] ||
          financeCategoryWiseTicketsOptions.colors[
            seriesIndex % financeCategoryWiseTicketsOptions.colors.length
          ];

        return `<div style="
          padding:8px 12px;
          font-size:12px;
          font-family:Poppins-Regular;
          font-weight:600;
          background:${color};
          color:#fff;
          border-radius:6px;
        ">
          ${category} : ${count}
        </div>`;
      },
    },
  };

  const financePendingStatuses = new Set([
    "open",
    "pending",
    "in progress",
    "escalated",
  ]);

  const financePendingTicketsCount = (
    Array.isArray(financeTickets) ? financeTickets : []
  ).filter((ticket) =>
    financePendingStatuses.has(String(ticket?.status || "").toLowerCase()),
  ).length;

  const financeCompletedTicketsCount = (
    Array.isArray(financeTickets) ? financeTickets : []
  ).filter(
    (ticket) => String(ticket?.status || "").toLowerCase() === "closed",
  ).length;

  const financeDueTicketsData = [
    { label: "Completed", value: financeCompletedTicketsCount },
    { label: "Pending", value: financePendingTicketsCount },
  ];

  const financeDueTicketsOptions = {
    labels: financeDueTicketsData.map((item) => item.label),
    chart: {
      fontFamily: "Poppins-Regular",
    },
    legend: {
      horizontalAlign: "center",
      itemMargin: {
        horizontal: 8,
        vertical: 4,
      },
    },
    stroke: {
      show: true,
      width: 2,
      colors: ["#ffffff"],
    },
    colors: ["#59C9A5", "#FCA5A5"],
    tooltip: {
      fillSeriesColor: false,
      custom: ({ series, seriesIndex, w }) => {
        const label = w?.globals?.labels?.[seriesIndex] || "Unknown";
        const count = series?.[seriesIndex] ?? 0;
        const color =
          w?.globals?.colors?.[seriesIndex] ||
          financeDueTicketsOptions.colors[
            seriesIndex % financeDueTicketsOptions.colors.length
          ];

        return `<div style="
          padding:8px 12px;
          font-size:12px;
          font-family:Poppins-Regular;
          font-weight:600;
          background:${color};
          color:#fff;
          border-radius:6px;
        ">
          ${label} : ${count}
        </div>`;
      },
    },
  };

  // const yearCategories = {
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
  // };
  const excludedMonths = ["Jan-24", "Feb-24", "Mar-24"];

  const incomeSources = useMemo(() => {
    if (!simpleRevenue) return [];
    const flatten = [];

    simpleRevenue.meetingRevenue?.forEach((item) => {
      const isDayPass = isDayPassRevenue(item);
      const isPaymentReceived =
        getGraphNormalizedPaymentStatus(item.status) === "paid";

      flatten.push({
        revenue: getGraphNumericAmount(item.taxable),
        date: item.date,
        normalizedStatus:
          isGraphMeetingFinancePaid(item) && (!isDayPass || isPaymentReceived)
            ? "paid"
            : "unpaid",
      });
    });

    simpleRevenue.alternateRevenues?.forEach((item) => {
      flatten.push({
        revenue: getGraphNumericAmount(item.taxableAmount),
        date: item.invoiceCreationDate,
        normalizedStatus: getGraphNormalizedPaymentStatus(item.status),
      });
    });

    simpleRevenue.virtualOfficeRevenues?.forEach((item) => {
      flatten.push({
        revenue: getGraphVirtualOfficeReportingAmount(item),
        date: item.rentDate,
        normalizedStatus: getGraphNormalizedPaymentStatus(
          item.rentStatus ?? item.status,
        ),
      });
    });

    simpleRevenue.workationRevenues?.forEach((item) => {
      flatten.push({
        revenue: getGraphNumericAmount(item.taxableAmount),
        date: item.date,
        normalizedStatus: getGraphNormalizedPaymentStatus(item.status),
      });
    });

    simpleRevenue.coworkingRevenues?.forEach((item) => {
      flatten.push({
        revenue: getGraphNumericAmount(item.revenue),
        date: item.rentDate,
        normalizedStatus: getGraphNormalizedPaymentStatus(item.rentStatus),
      });
    });

    return flatten;
  }, [simpleRevenue]);

  const getFiscalYearLabel = (dateInput) => {
    const parsedDate = dayjs(dateInput);
    if (!parsedDate.isValid()) return null;

    const startYear =
      parsedDate.month() >= 3 ? parsedDate.year() : parsedDate.year() - 1;

    return `FY ${startYear}-${String(startYear + 1).slice(-2)}`;
  };

  const buildFiscalYearMonths = (fiscalYear) => {
    const startYear = Number(String(fiscalYear).match(/\d{4}/)?.[0]);
    if (!startYear) return [];

    return [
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
    ].map((month, index) => {
      const year = index < 9 ? startYear : startYear + 1;
      return `${month}-${String(year).slice(-2)}`;
    });
  };

  const yearCategories = useMemo(() => {
    const fiscalYears = new Set([
      "FY 2024-25",
      "FY 2025-26",
      currentFiscalYearLabel,
    ]);

    incomeSources.forEach((income) => {
      const fiscalYear = getFiscalYearLabel(income.date);
      if (fiscalYear) fiscalYears.add(fiscalYear);
    });

    testExpense.forEach((expense) => {
      const fiscalYear = getFiscalYearLabel(expense.dueDate);
      if (fiscalYear) fiscalYears.add(fiscalYear);
    });

    return [...fiscalYears]
      .sort(
        (a, b) =>
          Number(a.match(/\d{4}/)?.[0] || 0) -
          Number(b.match(/\d{4}/)?.[0] || 0),
      )
      .reduce((acc, fiscalYear) => {
        acc[fiscalYear] = buildFiscalYearMonths(fiscalYear);
        return acc;
      }, {});
  }, [currentFiscalYearLabel, incomeSources, testExpense]);

  const monthWiseIncome = {};
  incomeSources.forEach((income) => {
    const rawDate = income.date;
    if (!rawDate) return;
    const monthKey = dayjs(rawDate).format("MMM-YY");
    if (excludedMonths.includes(monthKey)) return;

    if (income.normalizedStatus !== "paid") return;

    const amount = income.revenue || 0;
    if (!monthWiseIncome[monthKey]) {
      monthWiseIncome[monthKey] = {
        month: monthKey,
        actualIncome: 0,
        incomes: [],
      };
    }
    monthWiseIncome[monthKey].actualIncome += amount;
    monthWiseIncome[monthKey].incomes.push(income);
  });

  const incomeMap = {};
  Object.values(monthWiseIncome).forEach((item) => {
    incomeMap[item.month] = item.actualIncome;
  });

  const incomeData = Object.entries(yearCategories).map(
    ([fiscalYear, months]) => ({
      name: "Income",
      group: fiscalYear,
      data: months.map((month) => incomeMap[month] || 0),
    }),
  );

  const selectedYearMonths = yearCategories[selectedFiscalYear] || [];
  const previousCalendarMonthLabel = dayjs()
    .subtract(1, "month")
    .format("MMM-YY");
  const summaryMonthLabel = selectedYearMonths.includes(
    previousCalendarMonthLabel,
  )
    ? previousCalendarMonthLabel
    : selectedYearMonths[selectedYearMonths.length - 1] || "-";
  const summaryMonthIndex = selectedYearMonths.findIndex(
    (month) => month === summaryMonthLabel,
  );

  const monthWiseExpenses = {};
  testExpense.forEach((exp) => {
    const monthKey = dayjs(exp.dueDate).format("MMM-YY");
    if (excludedMonths.includes(monthKey)) return;

    if (!monthWiseExpenses[monthKey]) {
      monthWiseExpenses[monthKey] = {
        month: monthKey,
        actualExpense: 0,
        projectedExpense: 0,
        expenses: [],
      };
    }

    monthWiseExpenses[monthKey].actualExpense += exp.actualAmount || 0;
    monthWiseExpenses[monthKey].projectedExpense += exp.projectedAmount || 0;
    monthWiseExpenses[monthKey].expenses.push(exp);
  });
  const transformedExpenses = Object.values(monthWiseExpenses);
  const sortedExpenses = transformedExpenses.sort((a, b) =>
    dayjs(a.month, "MMM-YY").isAfter(dayjs(b.month, "MMM-YY")) ? 1 : -1,
  );

  const expenseMap = {};
  Object.values(monthWiseExpenses).forEach((item) => {
    expenseMap[item.month] = item.actualExpense;
  });

  const expenseData = Object.entries(yearCategories).map(
    ([fiscalYear, months]) => ({
      name: "Expense",
      group: fiscalYear,
      data: months.map((month) => expenseMap[month] || 0),
    }),
  );

  const currentIncomeSeries = incomeData.find(
    (item) => item.group === selectedFiscalYear,
  );

  const currentExpenseSeries = expenseData.find(
    (item) => item.group === selectedFiscalYear,
  );

  const totalIncomeAmount = currentIncomeSeries
    ? currentIncomeSeries.data.reduce((acc, val) => acc + val, 0)
    : 0;

  const totalExpense = currentExpenseSeries
    ? currentExpenseSeries.data.reduce((acc, val) => acc + val, 0)
    : 0;

  useEffect(() => {
    if (totalIncomeAmount) {
      dispatch(setTotalIncome(totalIncomeAmount));
    }

    if (totalExpense) {
      dispatch(setTotalExpense(totalExpense));
    }
  }, [totalIncomeAmount, totalExpense, dispatch]);

  //------------------Expensedata----------------------//

  const summaryMonthIncome =
    summaryMonthIndex >= 0
      ? currentIncomeSeries?.data?.[summaryMonthIndex] || 0
      : 0;
  const summaryMonthExpense =
    summaryMonthIndex >= 0
      ? currentExpenseSeries?.data?.[summaryMonthIndex] || 0
      : 0;
  //----------INCOME-EXPENSE GRAPH conversion------------------//

  //-----------------------------------------------------Graph------------------------------------------------------//
  const incomeExpenseData = [...incomeData, ...expenseData];
  const incomeExpenseAxisMax = useMemo(() => {
    const visibleSeries = [currentIncomeSeries, currentExpenseSeries].filter(
      Boolean,
    );
    const maxValue = visibleSeries.reduce((currentMax, series) => {
      const seriesMax = (series?.data || []).reduce(
        (max, value) => Math.max(max, Number(value) || 0),
        0,
      );

      return Math.max(currentMax, seriesMax);
    }, 0);

    if (maxValue <= 0) return 100000;

    const paddedMax = maxValue * 1.15;
    const magnitude = 10 ** Math.floor(Math.log10(paddedMax));

    return Math.ceil(paddedMax / magnitude) * magnitude;
  }, [currentExpenseSeries, currentIncomeSeries]);

  const incomeExpenseOptions = {
    chart: {
      id: "income-vs-expense-bar",
      animations: {
        enabled: false, // ✅ disables all animations
      },
      events: {
        dataPointSelection: () => {
          navigate("/app/dashboard/finance-dashboard/monthly-profit-loss");
        },
      },
      toolbar: { show: false },
      fontFamily: "Poppins-Regular",
    },
    colors: ["#54C4A7", "#EB5C45"], // Green for income, Red for expense
    plotOptions: {
      bar: {
        horizontal: false,
        columnWidth: "70%",
        borderRadius: 6, // Adds rounded corners to the top of bars
        dataLabels: {
          position: "top",
        },
      },
    },
    legend: {
      show: true,
      position: "top",
    },
    dataLabels: {
      enabled: false,
    },
    stroke: {
      show: true,
      width: 2,
      colors: ["transparent"],
    },
    yaxis: {
      min: 0,
      max: incomeExpenseAxisMax,
      title: {
        text: "Amount In Lakhs (INR)",
      },
      labels: {
        formatter: (val) => `${Math.round(val / 100000)}`,
      },
      tickAmount: 4,
    },
    fill: {
      opacity: 1,
    },
    tooltip: {
      custom: ({ dataPointIndex, w }) => {
        const monthIndex = dataPointIndex;
        const income = w.globals.initialSeries.find((s) => s.name === "Income")
          ?.data[monthIndex];
        const expense = w.globals.initialSeries.find(
          (s) => s.name === "Expense",
        )?.data[monthIndex];

        const monthLabel =
          w.globals.labels && w.globals.labels[monthIndex]
            ? w.globals.labels[monthIndex]
            : `Month ${monthIndex + 1}`;

        return `
          <div style="padding: 10px; font-family: Poppins, sans-serif; font-size: 13px; width : 180px">
            <strong>${monthLabel}</strong><br/>
            <hr />
            <div style="margin-top: 6px;">
              <div style="display: flex; justify-content: space-between;">
                <strong>Income</strong>
                <span>INR ${income?.toLocaleString() || "0"}</span>
              </div>
              <div style="display: flex; justify-content: space-between;">
                <strong>Expense</strong>
                <span>INR ${inrFormat(expense) || "0"}</span>
              </div>
            </div>
          </div>
        `;
      },
    },
  };

  //-----------------------------------------------------Graph------------------------------------------------------//
  //-----------------------------------------------------DataCards------------------------------------------------------//
  const incomeCardData = {
    cardTitle: "Income",
    timePeriod: selectedFiscalYear,
    descriptionData: [
      {
        title: summaryMonthLabel,
        value: `INR ${inrFormat(summaryMonthIncome)}`,
        route: "monthly-profit-loss",
      },
      {
        title: "Annual Average",
        value: `INR ${inrFormat(totalIncomeAmount / 12)}`,
        route: "annual-average-profit-loss",
      },
      {
        title: "Overall",
        value: `INR ${inrFormat(totalIncomeAmount)}`,
        route: "overall-profit-loss",
      },
      {
        title: "Per Sq. Ft.",
        value: `INR ${inrFormat(totalIncomeAmount / totalSqft)}`,
        route: "sqft-wise-data",
      },
    ],
  };

  const expenseCardData = {
    cardTitle: "Expense",
    timePeriod: selectedFiscalYear,
    descriptionData: [
      {
        title: summaryMonthLabel,
        value: `INR ${inrFormat(summaryMonthExpense)}`,
        route: "monthly-profit-loss",
      },
      {
        title: "Annual Average",
        value: `INR ${inrFormat(totalExpense / 12)}`,
        route: "annual-average-profit-loss",
      },
      {
        title: "Overall",
        value: `INR ${inrFormat(totalExpense)}`,
        route: "overall-profit-loss",
      },
      {
        title: "Per Sq. Ft.",
        value: `INR ${inrFormat(totalExpense / totalSqft)}`,
        route: "sqft-wise-data",
      },
    ],
  };

  const netSavingsCardData = {
    cardTitle: "Profit & Loss",
    timePeriod: selectedFiscalYear,
    descriptionData: [
      {
        title: summaryMonthLabel,
        value: `INR ${inrFormat(summaryMonthIncome - summaryMonthExpense)}`,
        route: "monthly-profit-loss",
      },
      {
        title: "Annual Average",
        value: `INR ${inrFormat((totalIncomeAmount - totalExpense) / 12)}`,
        route: "annual-average-profit-loss",
      },
      {
        title: "Overall",
        value: `INR ${inrFormat(totalIncomeAmount - totalExpense)}`,
        route: "overall-profit-loss",
      },
      {
        title: "Per Sq. Ft.",
        value: `INR ${inrFormat(
          (totalIncomeAmount - totalExpense) / totalSqft,
        )}`,
        route: "sqft-wise-data",
      },
    ],
  };

  //-----------------------------------------------------DataCards------------------------------------------------------//
  //-----------------------------------------------------Pie Monthly Payout------------------------------------------------------//
  const clientPayouts = chartPayoutMonthPayments.map((expense) => ({
    clientName: expense.expanseName,
    amount: expense.actualAmount || 0,
    status: expense.status === "Approved" ? "approved" : "pending",
    date: dayjs(expense.dueDate).format("DD-MMM-YYYY"), // e.g., "15-May-2024"
  }));

  const approvedClients = clientPayouts.filter((c) => c.status === "approved");
  const pendingClients = clientPayouts.filter((c) => c.status === "pending");
  const approvedPayoutValue = approvedClients.reduce(
    (sum, client) => sum + client.amount,
    0,
  );
  const pendingPayoutValue = pendingClients.reduce(
    (sum, client) => sum + client.amount,
    0,
  );
  const totalPayoutValue = approvedPayoutValue + pendingPayoutValue;
  const payoutPieStartAngle = totalPayoutValue
    ? 180 - (approvedPayoutValue / totalPayoutValue) * 180
    : 90;

  const pieMonthlyPayoutData = [
    {
      label: "Approved",
      value: Math.round(approvedPayoutValue),
      clients: approvedClients,
    },
    {
      label: "Pending",
      value: Math.round(pendingPayoutValue),
      clients: pendingClients,
    },
  ];

  const pieMonthlyPayoutOptions = {
    chart: {
      fontFamily: "Poppins-Regular",
      events: {
        dataPointSelection: function (event, chartContext, config) {
          const dataPointIndex = config.dataPointIndex;
          const selectedCategory = pieMonthlyPayoutData[dataPointIndex];

          // Perform navigation or logic
          if (selectedCategory) {
            // Example: navigate or log the label/value

            // Replace with actual navigation logic
            navigate(`finance`);
          }
        },
      },
    },
    colors: ["#4CAF50", "#FDE3A7"],
    labels: pieMonthlyPayoutData.map((item) => item.label),
    legend: {
      show: true,
      position: "right",
    },
    dataLabels: {
      formatter: (val) => `${val.toFixed(1)}%`,
      style: {
        fontSize: "14px",
      },
    },
    tooltip: {
      custom: function ({ seriesIndex }) {
        const category = pieMonthlyPayoutData[seriesIndex];
        const isPending = category?.label === "Pending";

        return `
          <div style="
            padding: 6px 10px;
            border-radius: 4px;
            background: ${isPending ? "#FDE3A7" : "#4CAF50"};
            color: ${isPending ? "#000000" : "#FFFFFF"};
            font-family: Poppins-Regular;
            font-size: 12px;
            font-weight: 600;
          ">
            ${category?.label || ""}: INR ${category?.value?.toLocaleString("en-IN") || 0}
          </div>
        `;
      },
    },
    plotOptions: {
      pie: {
        // startAngle: payoutPieStartAngle,
        // endAngle: payoutPieStartAngle + 180,
        expandOnClick: true,
      },
    },
  };

  //-----------------------------------------------------Pie Monthly Payout------------------------------------------------------//
  //-----------------------------------------------------Pie Monthly Collections------------------------------------------------------//
  const currentCollectionsMonth = dayjs().subtract(1, "month").format("MMM-YY");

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

  const unifiedRevenueData = useMemo(() => {
    const flatten = [];

    simpleRevenue.meetingRevenue?.forEach((item) => {
      flatten.push({
        revenue: getNumericAmount(item.taxable),
        date: item.date,
        normalizedStatus: getNormalizedPaymentStatus(item.status),
      });
    });

    simpleRevenue.alternateRevenues?.forEach((item) => {
      flatten.push({
        revenue: getNumericAmount(item.taxableAmount),
        date: item.invoiceCreationDate,
        normalizedStatus: getNormalizedPaymentStatus(item.status),
      });
    });

    simpleRevenue.virtualOfficeRevenues?.forEach((item) => {
      flatten.push({
        revenue: getNumericAmount(item.revenue ?? item.taxableAmount),
        date: item.rentDate,
        normalizedStatus: getNormalizedPaymentStatus(
          item.status ?? item.rentStatus,
        ),
      });
    });

    simpleRevenue.workationRevenues?.forEach((item) => {
      flatten.push({
        revenue: getNumericAmount(item.taxableAmount),
        date: item.date,
        normalizedStatus: getNormalizedPaymentStatus(item.status),
      });
    });

    simpleRevenue.coworkingRevenues?.forEach((item) => {
      flatten.push({
        revenue: getNumericAmount(item.revenue),
        date: item.rentDate,
        normalizedStatus: getNormalizedPaymentStatus(item.rentStatus),
      });
    });

    return flatten;
  }, [simpleRevenue]);

  // 2. Calculation function (unchanged but included for completeness)
  const calculatePaidVsUnpaid = (revenueData = []) => {
    let paid = 0;
    let unpaid = 0;

    revenueData.forEach((item) => {
      if (!item.date || !dayjs(item.date).isValid()) return;

      const monthKey = dayjs(item.date).format("MMM-YY");
      if (monthKey !== currentCollectionsMonth) return;

      const amount = getNumericAmount(item.revenue);

      if (item.normalizedStatus === "paid") {
        paid += amount;
      } else {
        unpaid += amount;
      }
    });

    return { paid, unpaid };
  };

  // 3. Safely calculate paid and unpaid values
  const { paid, unpaid } = unifiedRevenueData.length
    ? calculatePaidVsUnpaid(unifiedRevenueData)
    : { paid: 0, unpaid: 0 };

  // 4. Prepare pie chart data
  const pieChartData = [
    { label: "Paid", value: paid },
    { label: "Unpaid", value: unpaid },
  ];

  const pieChartOptions = {
    chart: {
      fontFamily: "Poppins-Regular",
    },
    labels: ["Paid", "Unpaid"],
    colors: ["#66DB66", "#EA9A87"],
    legend: {
      position: "right",
    },
    dataLabels: {
      formatter: function (val) {
        return `${val.toFixed(0)}%`;
      },
    },
    tooltip: {
      y: {
        formatter: function (value) {
          return `INR ${inrFormat(value.toFixed(0))}`;
        },
      },
    },
  };

  // const pieMonthlyCollectionOptions = {
  //   chart: {
  //     fontFamily: "Poppins-Regular",
  //   },
  //   colors: ["#2196F3", "#FF9800"], // Blue for collected, orange for pending
  //   labels: pieMonthlyCollectionData.map((item) => item.label),
  //   legend: {
  //     show: true,
  //   },
  //   dataLabels: {
  //     formatter: (val) => `${val.toFixed(1)}%`,
  //     style: {
  //       fontSize: "14px",
  //     },
  //   },
  //   tooltip: {
  //     custom: function ({ seriesIndex }) {
  //       const category = pieMonthlyCollectionData[seriesIndex];

  //       if (!category || !category.clients) return "";

  //       const rows = category.clients
  //         .map(
  //           (client) =>
  //             `<div style="display: flex; justify-content: space-between;">
  //             <span>${client.clientName}</span>
  //             <span>INR ${client.amount.toLocaleString()}</span>
  //           </div>`
  //         )
  //         .join("");

  //       return `
  //       <div style="padding: 8px; font-size: 13px;">
  //         <strong>${category.label} Clients:</strong>
  //         <div style="margin-top: 4px;">${rows}</div>
  //       </div>
  //     `;
  //     },
  //   },
  // };

  //-----------------------------------------------------Pie Monthly Collections------------------------------------------------------//
  //-----------------------------------------------------Donut Statutory Payments------------------------------------------------------//

  const statutoryPaymentsData = isBudgetDataLoading
    ? []
    : budgetData.filter((budget) => {
        return budget.expanseType === "Statutory";
      });

  const statutoryPaymentsMap = new Map();

  statutoryPaymentsData.forEach((payment) => {
    const amount = payment.actualAmount;
    const label = payment.expanseName;

    if (!statutoryPaymentsMap.has(label)) {
      statutoryPaymentsMap.set(label, 0);
    }

    const currentAmount = statutoryPaymentsMap.get(label);
    statutoryPaymentsMap.set(label, currentAmount + amount);
  });

  const statutoryPayments = Array.from(statutoryPaymentsMap.entries()).map(
    ([label, amount]) => ({ label, amount }),
  );

  // const statutoryPayments = [
  //   { label: "PF", amount: 30000 },
  //   { label: "ESIC", amount: 20000 },
  //   { label: "TDS", amount: 15000 },
  //   { label: "PT", amount: 10000 },
  // ];

  const approvedPayments = currentMonthStatutoryPayments.filter(
    (item) => item.status === "Approved",
  );
  const pendingPayments = currentMonthStatutoryPayments.filter(
    (item) => item.status !== "Approved",
  );

  const statutoryDonutSeries = [
    Math.round(
      approvedPayments.reduce(
        (sum, item) => sum + Number(item.actualAmount || 0),
        0,
      ),
    ),
    Math.round(
      pendingPayments.reduce(
        (sum, item) => sum + Number(item.actualAmount || 0),
        0,
      ),
    ),
  ];

  const statutoryDonutLabels = ["Approved", "Pending"];
  const statutoryDonutColors = ["#4CAF50", "#FDE3A7"];
  const statutoryTooltipValues = statutoryDonutSeries.map(
    (amount, i) => `${statutoryDonutLabels[i]}: ₹ ${amount}`,
  );
  //-----------------------------------------------------Donut Statutory Payments------------------------------------------------------//
  //-----------------------------------------------------Donut Rental Payments------------------------------------------------------//
  // const currentMonthRentalPayments = isBudgetDataLoading
  //   ? []
  //   : budgetData.filter(
  //     (item) =>
  //       item?.expanseType === "Monthly Rent" &&
  //       item?.dueDate &&
  //       dayjs(item.dueDate).format("MMM-YY") === chartPayoutMonth
  //   );

  // const totalPaid = currentMonthRentalPayments
  //   .filter((item) => item.status === "Approved")
  //   .reduce((sum, item) => sum + Number(item.actualAmount || 0), 0);

  // const totalUnpaid = currentMonthRentalPayments
  //   .filter((item) => item.status !== "Approved")
  //   .reduce((sum, item) => sum + Number(item.actualAmount || 0), 0);

  // // Donut chart props
  // const donutRentalLabels = ["Paid", "Unpaid"];
  // const donutRentalSeries = [totalPaid, totalUnpaid];
  // const donutRentalTooltipValue = [
  //   ` INR ${totalPaid.toLocaleString()}`,
  //   ` INR ${totalUnpaid.toLocaleString()}`,
  // ];
  // const donutRentalColors = ["#4CAF50", "#F44336"];

  //-----------------------------------------------------Donut Rental Payments------------------------------------------------------//
  const currentMonthRentalPayments = isBudgetDataLoading
    ? []
    : budgetData.filter(
        (item) =>
          item?.expanseType === "Monthly Rent" &&
          item?.dueDate &&
          dayjs(item.dueDate).format("MMM-YY") === chartPayoutMonth,
      );

  const totalPaid = currentMonthRentalPayments
    .filter(
      (item) =>
        String(item.isPaid || "")
          .trim()
          .toLowerCase() === "paid",
    )
    .reduce((sum, item) => sum + Number(item.actualAmount || 0), 0);

  const totalUnpaid = currentMonthRentalPayments
    .filter(
      (item) =>
        String(item.isPaid || "")
          .trim()
          .toLowerCase() === "unpaid",
    )
    .reduce((sum, item) => sum + Number(item.actualAmount || 0), 0);

  // Donut chart props
  const donutRentalLabels = ["Paid", "Unpaid"];
  const donutRentalSeries = [totalPaid, totalUnpaid];
  const donutRentalTooltipValue = [
    ` INR ${totalPaid.toLocaleString("en-IN")}`,
    ` INR ${totalUnpaid.toLocaleString("en-IN")}`,
  ];
  const donutRentalColors = ["#66DB66", "#EA9A87"];

  //-----------------------------------------------------Donut Rental Payments------------------------------------------------------//

  //-----------------------------------------------------Donut Rental Payments------------------------------------------------------//
  //-----------------------------------------------------Table Priority Tasks------------------------------------------------------//

  const marchPaymentColumns = [
    { id: "srNo", label: "Sr No", width: 100 },
    { id: "expanseName", label: "Expense Name", width: 200 },
    { id: "expanseType", label: "Type", width: 150 },
    {
      id: "actualAmount",
      label: "Actual Amount (INR)",
      width: 150,
      renderCell: (row) => `${row.actualAmount.toLocaleString("en-IN")}`,
    },

    {
      id: "dueDate",
      label: "Due Date",
      width: 130,
      renderCell: (row) => humanDate(row.dueDate),
    },
    {
      id: "department",
      label: "Department",
      width: 140,
      renderCell: (row) => row.department?.name || "-",
    },
    {
      id: "unit",
      label: "Unit No",
      width: 100,
      renderCell: (row) => row.unit?.unitNo || "-",
    },
    {
      id: "status",
      label: "Status",
      width: 120,
      renderCell: (row) => <StatusChip status={row.status} />,
    },
  ];

  const now = new Date();
  const monthYear = now.toLocaleString("default", {
    month: "long",
    year: "numeric",
  });

  //-----------------------------------------------------Table Rental Payments------------------------------------------------------//

  //------------------------PAGE ACCESS PIE START-------------------//
  const pieChartConfigs = [
    {
      key: "financePayouts",
      title: `Payouts ${chartPayoutMonth} `,
      layout: 1,
      border: true,
      data: pieMonthlyPayoutData,
      options: pieMonthlyPayoutOptions,
      permission: PERMISSIONS.FINANCE_PAYOUTS.value,
    },
    {
      key: "financeCustomerCollections",
      title: `Customer Collections ${currentCollectionsMonth} `,
      layout: 1,
      border: true,
      data: pieChartData,
      options: pieChartOptions,
      permission: PERMISSIONS.FINANCE_CUSTOMER_COLLECTIONS.value,
    },
  ];

  const allowedPieCharts = pieChartConfigs.filter(
    (widget) =>
      showDashboardCharts &&
      (!widget.permission || userPermissions.includes(widget.permission)),
  );
  //------------------------PAGE ACCESS PIE END-------------------//

  //------------------------PAGE ACCESS DONUT START-------------------//
  const donutChartConfigs = [
    {
      layout: 1,
      key: "financeStatutory",
      title: `Statutory Payments Due ${chartPayoutMonth} `,
      border: true,
      centerLabel: "Statutory",
      labels: statutoryDonutLabels,
      colors: statutoryDonutColors,
      series: statutoryDonutSeries,
      tooltipValue: statutoryTooltipValues,
      isMonetary: true,
      permission: PERMISSIONS.FINANCE_STATUTORY_PAYMENTS_DONUT.value,
    },
    {
      layout: 1,
      key: "financeRental",
      title: `Rental Payments Due ${chartPayoutMonth} `,
      border: true,
      centerLabel: "Rental Status",
      labels: donutRentalLabels,
      colors: donutRentalColors,
      series: donutRentalSeries,
      tooltipValue: donutRentalTooltipValue,
      isMonetary: true,
      permission: PERMISSIONS.FINANCE_RENTAL_PAYMENTS_DONUT.value,
    },
  ];

  const allowedDonutCharts = donutChartConfigs.filter(
    (widget) =>
      showDashboardCharts &&
      (!widget.permission || userPermissions.includes(widget.permission)),
  );
  //------------------------PAGE ACCESS DONUT END-------------------//

  //------------------------PAGE ACCESS MUI START-------------------//
  const muiTableConfigs = [
    {
      layout: 1,
      key: "financePayouts",
      Title: `Payouts ${selectedPayoutMonth} `,
      columns: marchPaymentColumns,
      rows: payoutMonthPayments.map((item, index) => ({
        srNo: index + 1,
        ...item,
        dueDate: item.dueDate,
      })),
      rowKey: "_id",
      scroll: true,
      rowsToDisplay: payoutMonthPayments.length,

      permission: PERMISSIONS.FINANCE_PAYOUTS_MUI_TABLE.value,
    },
  ];

  const allowedMuiTables = muiTableConfigs.filter(
    (widget) =>
      !widget.permission || userPermissions.includes(widget.permission),
  );
  //------------------------PAGE ACCESS MUI END-------------------//
  //------------------------PAGE ACCESS YEARLY GRAPH START-------------------//
  const yearlyGraphConfigs = [
    {
      layout: 1,
      key: "financeIncomeExpense",
      data: incomeExpenseData,
      options: incomeExpenseOptions,
      chartId: "bargraph-finance-income",
      title: "BIZNest FINANCE INCOME V/S EXPENSE",
      TitleAmountGreen: `INR ${inrFormat(totalIncomeAmount)}`,
      TitleAmountRed: `INR ${inrFormat(totalExpense)}`,
      onYearChange: setSelectedFiscalYear,

      permission: PERMISSIONS.FINANCE_INCOME_EXPENSE_YEARLY_GRAPH.value,
    },
  ];

  const allowedYearlyGraphs = yearlyGraphConfigs.filter(
    (widget) =>
      !widget.permission || userPermissions.includes(widget.permission),
  );
  //------------------------PAGE ACCESS YEARLY GRAPH END-------------------//
  //------------------------PAGE ACCESS FINANCE DATA CARD START-------------------//
  // const DataCardConfigs = [
  //   {
  //     layout: 1,
  //     key: "financeIncomeDataCard",
  //     data: {
  //       ...incomeCardData,
  //     },
  //     highlightNegativePositive: false,
  //     permission: PERMISSIONS.FINANCE_INCOME_DATA_CARD.value,
  //   },
  //   {
  //     layout: 1,
  //     key: "financeExpenseDataCard",
  //     data: {
  //       ...expenseCardData,
  //     },
  //     highlightNegativePositive: false,
  //     permission: PERMISSIONS.FINANCE_EXPENSE_DATA_CARD.value,
  //   },
  //   {
  //     layout: 1,
  //     key: "financePlDataCard",
  //     data: {
  //       ...netSavingsCardData,
  //     },
  //     highlightNegativePositive: true,
  //     permission: PERMISSIONS.FINANCE_PL_DATA_CARD.value,
  //   },
  // ];

  // const allowedDataCards = DataCardConfigs.filter(
  //   (widget) =>
  //     !widget.permission || userPermissions.includes(widget.permission)
  // );

  //------------------------PAGE ACCESS FINANCE CARDS START-------------------//
  const financeCardConfigs = [
    {
      layout: 3,
      key: "financeIncomeCard",
      component: FinanceCard,
      props: incomeCardData,
      permission: PERMISSIONS.FINANCE_INCOME_DATA_CARD.value,
    },
    {
      layout: 3,
      key: "financeExpenseCard",
      component: FinanceCard,
      props: expenseCardData,
      permission: PERMISSIONS.FINANCE_EXPENSE_DATA_CARD.value,
    },
    {
      layout: 3,
      key: "financeNetSavingsCard",
      component: FinanceCard,
      props: {
        ...netSavingsCardData,
        highlightNegativePositive: true,
      },
      permission: PERMISSIONS.FINANCE_PL_DATA_CARD.value,
    },
  ];

  const allowedFinanceCards = financeCardConfigs.filter(
    (card) => !card.permission || userPermissions.includes(card.permission),
  );
  //------------------------PAGE ACCESS FINANCE CARDS END-------------------//

  const dueTasksConfigs = [
    {
      key: PERMISSIONS.FINANCE_UNIT_WISE_DUE_TASKS.value,
      type: "PieChartMui",
      border: true,
      title: "Overall Unit Wise Due Tasks",
      data: unitWisePieData,
      options: unitPieChartOptions,
      centerAlign: true,
      height: 320,
      width: 500,
    },
    {
      key: PERMISSIONS.FINANCE_EXECUTIVE_WISE_DUE_TASKS.value,
      type: "DonutChart",
      border: true,
      title: "Overall Executive Wise Due Tasks",
      centerLabel: "Tasks",
      labels: executiveTaskLabels,
      colors: executiveTaskColors,
      series: executiveTasksCount,
      tooltipValue: executiveTasksCount,
      tooltipFormatter: (label, value) =>
        `${label}: ${value || 0} pending tasks`,
    },
  ];

  const allowedDueTasks = dueTasksConfigs.filter(
    (widget) => showDashboardCharts && (!widget.key || userPermissions.includes(widget.key)),
  );

  const financeTicketChartConfigs = [
    {
      key: PERMISSIONS.FINANCE_CATEGORY_WISE_TICKETS.value,
      type: "PieChartMui",
      border: true,
      title: "Category Wise Tickets",
      data: financeCategoryWiseTicketsData,
      options: financeCategoryWiseTicketsOptions,
      centerAlign: true,
      height: 320,
      width: 500,
    },
    {
      key: PERMISSIONS.FINANCE_DUE_TICKETS.value,
      type: "PieChartMui",
      border: true,
      title: "Due Tickets",
      data: financeDueTicketsData,
      options: financeDueTicketsOptions,
      centerAlign: true,
      height: 320,
      width: 500,
    },
  ];

  const allowedFinanceTicketCharts = financeTicketChartConfigs.filter(
    (widget) => showDashboardCharts && (!widget.key || userPermissions.includes(widget.key)),
  );

  //------------------------PAGE ACCESS FINANCE DATA CARD END-------------------//

  // LIST OF WIDGETS

  const techWidgets = [
    // {
    //   layout: 1,
    //   widgets: [
    //     <YearlyGraph
    //       data={incomeExpenseData}
    //       options={incomeExpenseOptions}
    //       chartId={"bargraph-finance-income"}
    //       title={"BIZNest FINANCE INCOME V/S EXPENSE"}
    //       TitleAmountGreen={`INR ${inrFormat(totalIncomeAmount)}`}
    //       TitleAmountRed={`INR ${inrFormat(totalExpense)}`}
    //       onYearChange={setSelectedFiscalYear}
    //     />,
    //   ],
    // },

    {
      layout: allowedYearlyGraphs.length,
      widgets: allowedYearlyGraphs.map((item) => (
        <YearlyGraph
          layout={item.layout}
          key={item.key}
          data={item.data}
          options={item.options}
          chartId={item.chartId}
          title={item.title}
          TitleAmountGreen={item.TitleAmountGreen}
          TitleAmountRed={item.TitleAmountRed}
          onYearChange={item.onYearChange}
          currentYear={selectedFiscalYear}
          refreshOnDataChange
        />
      )),
    },
    // {
    //   layout: 3,
    //   widgets: [
    //     <FinanceCard {...incomeCardData} />,
    //     <FinanceCard {...expenseCardData} />,
    //     <FinanceCard
    //       {...netSavingsCardData}
    //       highlightNegativePositive={true}
    //     />,
    //   ],
    // },
    {
      layout: 3,
      widgets: allowedFinanceCards.map((item) => (
        <item.component key={item.key} {...item.props} />
      )),
    },

    // {
    //   layout: allowedDataCards.length,
    //   widgets: allowedDataCards.map((item) => (
    //     <FinanceCard
    //       layout={item.layout}
    //       key={item.key}
    //       data={item.data}
    //       highlightNegativePositive={item.highlightNegativePositive}
    //     />
    //   )),
    // },
    // {
    //   layout: 6,
    //   widgets: [
    //     <Card
    //       icon={<MdFormatListBulleted />}
    //       title="Cashflow"
    //       route={"cashflow"}
    //     />,
    //     <Card icon={<SiCashapp />} title="Finance" route={"finance"} />,
    //     <Card icon={<SiCashapp />} title="Billing" route={"billing"} />,
    //     <Card icon={<SiGoogleadsense />} title="Mix-Bag" route={"mix-bag"} />,
    //     <Card
    //       icon={<SiGoogleadsense />}
    //       title="Data"
    //       route={"/app/dashboard/finance-dashboard/data"}
    //     />,
    //     <Card
    //       icon={<MdOutlineMiscellaneousServices />}
    //       title="Settings"
    //       route={"/app/dashboard/finance-dashboard/settings"}
    //     />,
    //   ],
    // },
    {
      layout: allowedCards.length, // ✅ dynamic layout
      widgets: allowedCards.map((card) => (
        <Card
          key={card.title}
          route={card.route}
          title={card.title}
          icon={card.icon}
        />
      )),
    },

    // {
    //   layout: 2,
    //   widgets: [
    //     <WidgetSection title={`Payouts MAR-25 `} border>
    //       <PieChartMui
    //         data={pieMonthlyPayoutData}
    //         options={pieMonthlyPayoutOptions}
    //       />
    //     </WidgetSection>,
    //     <WidgetSection title={`Customer Collections MAR-25 `} border>
    //       <PieChartMui data={pieChartData} options={pieChartOptions} />
    //     </WidgetSection>,
    //   ],
    // },

    {
      layout: allowedPieCharts.length,
      widgets: allowedPieCharts.map((item) => (
        <WidgetSection
          key={item.key}
          layout={item.layout}
          title={item.title}
          border={item.border}
        >
          <PieChartMui
            data={item.data}
            options={item.options}
            // width={item.width}
            centerAlign
          />
        </WidgetSection>
      )),
    },
    // {
    //   layout: 2,
    //   widgets: [
    //     <WidgetSection title={`Statutory Payments Due MAR-25`} border>
    //       <DonutChart
    //         centerLabel="Statutory"
    //         labels={statutoryDonutLabels}
    //         colors={statutoryDonutColors}
    //         series={statutoryDonutSeries}
    //         tooltipValue={statutoryTooltipValues}
    //         isMonetary={true}
    //       />
    //     </WidgetSection>,
    //     <WidgetSection title={`Rental Payments Due MAR-25`} border>
    //       <DonutChart
    //         centerLabel="Rental Status"
    //         labels={donutRentalLabels}
    //         colors={donutRentalColors}
    //         series={donutRentalSeries}
    //         tooltipValue={donutRentalTooltipValue}
    //         isMonetary={true}
    //       />
    //     </WidgetSection>,
    //   ],
    // },
    {
      layout: allowedDonutCharts.length,
      widgets: allowedDonutCharts.map((item) => (
        <WidgetSection
          key={item.key}
          layout={item.layout}
          title={item.title}
          border={item.border}
        >
          <DonutChart
            centerLabel={item.centerLabel}
            labels={item.labels}
            colors={item.colors}
            series={item.series}
            tooltipValue={item.tooltipValue}
            isMonetary={item.isMonetary}
          />
        </WidgetSection>
      )),
    },
    // {
    //   layout: 1,
    //   widgets: [
    //     <MuiTable
    //       Title="Payouts Mar-25"
    //       columns={marchPaymentColumns}
    //       rows={march2025Payments.map((item, index) => {
    //         return {
    //           srNo: index + 1,
    //           ...item,
    //           dueDate: item.dueDate,
    //         };
    //       })}
    //       rowKey="_id"
    //       scroll={true}
    //       rowsToDisplay={march2025Payments.length}
    //     />,
    //   ],
    // },

    {
      layout: allowedDueTasks.length,
      widgets: allowedDueTasks.map((config) => (
        <WidgetSection key={config.key} border title={config.title}>
          {config.type === "PieChartMui" ? (
            <PieChartMui
              data={config.data}
              options={config.options}
              centerAlign={config.centerAlign}
              height={config.height}
              width={config.width}
            />
          ) : (
            <DonutChart
              centerLabel={config.centerLabel}
              labels={config.labels}
              colors={config.colors}
              series={config.series}
              tooltipValue={config.tooltipValue}
              tooltipFormatter={config.tooltipFormatter}
            />
          )}
        </WidgetSection>
      )),
    },
    {
      layout: allowedFinanceTicketCharts.length,
      widgets: allowedFinanceTicketCharts.map((config) => (
        <WidgetSection key={config.title} border title={config.title}>
          <PieChartMui
            data={config.data}
            options={config.options}
            centerAlign={config.centerAlign}
            height={config.height}
            width={config.width}
          />
        </WidgetSection>
      )),
    },

    {
      layout: allowedMuiTables.length,
      widgets: allowedMuiTables.map((item) => (
        <MuiTable
          showTableControls={false}
          layout={item.layout}
          key={item.key}
          Title={item.Title}
          columns={item.columns}
          rows={item.rows}
          rowKey={item.rowKey}
          scroll={item.scroll}
          rowsToDisplay={item.rowsToDisplay}
        />
      )),
    },
  ];

  const visibleTechWidgets = techWidgets.filter(
    (section) => Array.isArray(section?.widgets) && section.widgets.length > 0,
  );

  if (
    isDepartmentsLoading ||
    isTasksLoading ||
    isFinanceTicketsLoading ||
    isRevenueExpenseLoading ||
    isBudgetDataLoading ||
    isSimpleRevenueLoading
  ) {
    return (
      <FinanceLoadingSkeleton
        variant="dashboard"
        sections={[
          { type: "chart", count: allowedYearlyGraphs.length },
          { type: "cards", count: allowedFinanceCards.length },
          { type: "cards", count: allowedCards.length },
          { type: "pie", count: allowedPieCharts.length },
          { type: "donut", count: allowedDonutCharts.length },
          {
            type: "pie",
            count: allowedDueTasks.length,
            types: allowedDueTasks.map((task) =>
              task.type === "PieChartMui" ? "pie" : "donut",
            ),
          },
          { type: "pie", count: allowedFinanceTicketCharts.length },
          { type: "table", count: allowedMuiTables.length },
        ]}
      />
    );
  }

  return (
    <div className="flex flex-col gap-4">
      {visibleTechWidgets.map((section, index) => (
        <WidgetSection key={index} layout={section?.layout}>
          {section?.widgets}
        </WidgetSection>
      ))}
    </div>
  );
};

export default FinanceDashboard;
