import { useCallback, useEffect, useMemo, useState } from "react";
import dayjs from "dayjs";
import { useIsFetching, useQuery, useQueryClient } from "@tanstack/react-query";
import { useLocation, useNavigate } from "react-router-dom";
import {
  FiBarChart2,
  FiBookOpen,
  FiLayers,
  FiTarget,
} from "react-icons/fi";
import {
  LuCalendarClock,
  LuCalendarX,
  LuChartNoAxesColumn,
  LuCircleCheck,
  LuClipboardList,
  LuEye,
  LuFileCheck,
  LuFileText,
  LuPencil,
  LuShieldAlert,
  LuShieldCheck,
  LuShieldX,
} from "react-icons/lu";
import { MdAdd, MdFormatListBulleted } from "react-icons/md";
import { SiCashapp, SiGoogleadsense } from "react-icons/si";
import legalBanner from "../../../assets/legal-dashboard-banner.png";
import DashboardBarChart from "../../../components/dashboard/DashboardBarChart";
import DashboardButton from "../../../components/dashboard/DashboardButton";
import DashboardHero from "../../../components/dashboard/DashboardHero";
import DashboardMessage from "../../../components/dashboard/DashboardMessage";
import DashboardPage from "../../../components/dashboard/DashboardPage";
import DashboardPieChart from "../../../components/dashboard/DashboardPieChart";
import DashboardSection from "../../../components/dashboard/DashboardSection";
import DashboardTable from "../../../components/dashboard/DashboardTable";
import KpiCard from "../../../components/dashboard/KpiCard";
import KpiGrid from "../../../components/dashboard/KpiGrid";
import PeriodPager from "../../../components/dashboard/PeriodPager";
import RequestBudgetModal from "../../../components/dashboard/RequestBudgetModal";
import StatusPill from "../../../components/dashboard/StatusPill";
import { COLORS } from "../../../components/dashboard/dashboardTheme";
import { PERMISSIONS } from "../../../constants/permissions";
import { useSidebar } from "../../../context/SideBarContext";
import useAxiosPrivate from "../../../hooks/useAxiosPrivate";
import usePageDepartment from "../../../hooks/usePageDepartment";
import useUserPermissions from "../../../hooks/useUserPermissions";
import { inrFormat } from "../../../utils/currencyFormat";
import LegalExpenseEdit from "./LegalExpenseEdit";
import LegalExpenseView from "./LegalExpenseView";
import { getInvoiceFiles } from "./legalInvoiceFiles";

const HERO_TABS = [
  { label: "Annual KPA", icon: FiBarChart2 },
  { label: "KRA", icon: FiTarget },
  { label: "Handbook", icon: FiBookOpen },
  { label: "Performance Summary", icon: FiLayers },
];

// The module cards of the old Legal dashboard now sit inside the banner's Menu.
const MODULES = [
  {
    title: "Agreements",
    icon: LuFileText,
    permission: PERMISSIONS.LEGAL_AGREEMENTS,
    items: [
      {
        label: "Landlord Agreements",
        permission: PERMISSIONS.LEGAL_LANDLORD_AGREEMENTS,
      },
      {
        label: "Client Agreements",
        permission: PERMISSIONS.LEGAL_CLIENT_AGREEMENTS,
      },
      {
        label: "General Agreements",
        permission: PERMISSIONS.LEGAL_GENERAL_AGREEMENTS,
      },
      {
        label: "Compliance Agreements",
        permission: PERMISSIONS.LEGAL_COMPLIANCE_AGREEMENTS,
      },
    ],
  },
  {
    title: "Finance",
    icon: SiCashapp,
    permission: PERMISSIONS.LEGAL_FINANCE,
    showAllItems: true,
    items: [
      {
        label: "Budget",
        permission: PERMISSIONS.LEGAL_BUDGET,
      },
      {
        label: "Budget History",
        permission: PERMISSIONS.LEGAL_BUDGET_HISTORY,
      },
      {
        label: "Payment Schedule",
        permission: PERMISSIONS.LEGAL_PAYMENT_SCHEDULE,
      },
      {
        label: "Voucher",
        permission: PERMISSIONS.LEGAL_VOUCHER,
      },
      {
        label: "Reject Voucher",
        permission: PERMISSIONS.LEGAL_REJECT_VOUCHER,
      },
      {
        label: "Voucher History",
        permission: PERMISSIONS.LEGAL_VOUCHER_HISTORY,
      },
    ],
  },
  {
    title: "Mix Bag",
    icon: MdFormatListBulleted,
    permission: PERMISSIONS.LEGAL_MIX_BAG,
    items: [],
  },
  {
    title: "Approvals",
    icon: LuCircleCheck,
    permission: PERMISSIONS.LEGAL_MIX_BAG_APPROVAL,
    items: [],
  },
  {
    title: "Documents",
    icon: LuFileText,
    permission: PERMISSIONS.LEGAL_MIX_BAG_DOCUMENTS,
    showAllItems: true,
    items: [
      {
        label: "Add Document",
        description: "Upload a linked file",
        permission: PERMISSIONS.LEGAL_MIX_BAG_DOCUMENTS,
        route: "/app/dashboard/legal-dashboard2/documents/add",
      },
      {
        label: "View Document",
        description: "Browse files and versions",
        permission: PERMISSIONS.LEGAL_MIX_BAG_DOCUMENTS,
        route: "/app/dashboard/legal-dashboard2/documents/view",
      },
    ],
  },
  {
    title: "Reports",
    icon: LuChartNoAxesColumn,
    permission: PERMISSIONS.LEGAL_MIX_BAG_REPORT,
    items: [],
  },
  {
    title: "Data",
    icon: SiGoogleadsense,
    permission: PERMISSIONS.LEGAL_DATA,
    showAllItems: true,
    items: [
      {
        label: "Asset List",
        permission: PERMISSIONS.LEGAL_ASSET_LIST,
      },
      {
        label: "Monthly Budget Report",
        permission: PERMISSIONS.LEGAL_MONTHLY_BUDGET_REPORT,
      },
      {
        label: "Monthly Invoice Reports",
        permission: PERMISSIONS.LEGAL_MONTHLY_INVOICE_REPORTS,
      },
      {
        label: "Vendor",
        permission: PERMISSIONS.LEGAL_VENDOR,
      },
    ],
  },
];

const APPROVAL_TONES = { Approved: "green", Pending: "amber", Rejected: "red" };
const EXPENSE_FILTER = {
  label: "Select Filter",
  options: ["Approved", "Pending", "Rejected", "Projected", "Actual"].map(
    (option) => ({ label: option, value: option }),
  ),
  match: (row, value) => {
    if (value === "Projected") return row.projected > 0;
    if (value === "Actual") return row.actual > 0;
    return row.status === value;
  },
};
const rowButton =
  "inline-flex h-6 w-6 items-center justify-center rounded text-[#2f6fed] hover:bg-[#eef5ff]";
const NO_END_DATES = "End dates not recorded";

const toAmount = (value) => Number(String(value ?? "").replace(/,/g, "")) || 0;
const formatInr = (value) => `INR ${inrFormat(value)}`;
const formatLakhs = (value) => (Number(value) / 100000).toFixed(2);
const formatLakhsAxis = (value) =>
  String(Number((Number(value) / 100000).toFixed(2)));
const formatDate = (value) =>
  value && dayjs(value).isValid() ? dayjs(value).format("DD-MM-YYYY") : "—";
const sum = (values) => values.reduce((total, value) => total + value, 0);
const isPast = (date) => Boolean(date) && dayjs(date).isBefore(dayjs(), "day");
const personName = (person) =>
  [person?.firstName, person?.lastName].filter(Boolean).join(" ");

const getMonthRange = (monthKey) => {
  const month = dayjs(`${monthKey}-01`);
  return {
    startDate: month.startOf("month").toDate(),
    endDate: month.endOf("month").toDate(),
  };
};

// Fiscal years run April to March and are identified by their start year.
const getFiscalYear = (date) =>
  dayjs(date).month() >= 3 ? dayjs(date).year() : dayjs(date).year() - 1;
const getFiscalMonth = (date) => (dayjs(date).month() + 9) % 12;
const formatFiscalYear = (startYear) =>
  `FY ${startYear}-${String(startYear + 1).slice(-2)}`;
const getFiscalMonthLabels = (startYear) =>
  Array.from({ length: 12 }, (_, index) =>
    dayjs(new Date(startYear, 3 + index, 1)).format("MMM-YY"),
  );

const isActiveDocument = (document) =>
  !document?.isDeleted && document?.isActive !== false;

// Turns agreement or compliance files into rows with the days left until each
// end date. Files without an end date keep daysLeft null and count as active.
const EXPIRY_DAYS = 90;
const toExpiryRows = (documents, type, owner) =>
  (documents || []).filter(isActiveDocument).map((document, index) => {
    const hasEndDate =
      Boolean(document.endDate) && dayjs(document.endDate).isValid();
    return {
      id: `${type}-${owner}-${document._id || document.documentId || index}`,
      name: document.name || "—",
      type,
      owner: owner || "—",
      rawEndDate: hasEndDate ? document.endDate : null,
      endDate: hasEndDate ? formatDate(document.endDate) : "—",
      daysLeft: hasEndDate
        ? dayjs(document.endDate)
            .startOf("day")
            .diff(dayjs().startOf("day"), "day")
        : null,
    };
  });
const getExpirySummary = (rows = []) => {
  const dated = rows.filter((row) => row.daysLeft !== null);
  return {
    hasDates: dated.length > 0,
    active: rows.filter((row) => row.daysLeft === null || row.daysLeft >= 0),
    expiring: dated
      .filter((row) => row.daysLeft >= 0 && row.daysLeft <= EXPIRY_DAYS)
      .sort((a, b) => a.daysLeft - b.daysLeft),
    expired: dated.filter((row) => row.daysLeft < 0),
    undated: rows.length - dated.length,
  };
};
// Small text of the number cards.
const activeNote = ({ hasDates, undated }, text) =>
  hasDates && undated ? `${undated} without an end date` : text;
const expiringNote = ({ hasDates, expiring }) => {
  if (!hasDates) return NO_END_DATES;
  return expiring.length
    ? `Next: ${dayjs(expiring[0].rawEndDate).format("DD MMM YYYY")}`
    : "None in the next 90 days";
};
const expiredNote = ({ hasDates, expired }) => {
  if (!hasDates) return NO_END_DATES;
  return expired.length ? "Needs renewal" : "Nothing expired";
};

// Scrolls to a section and briefly outlines it.
const scrollToSection = (id) => {
  const section = document.getElementById(id);
  if (!section) return;
  const isCalm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  section.scrollIntoView({ behavior: isCalm ? "auto" : "smooth" });
  if (isCalm) return;
  section.animate(
    [
      { boxShadow: "0 0 0 4px #cfe1fb" },
      { boxShadow: "0 0 0 4px #cfe1fb", offset: 0.5 },
      { boxShadow: "0 0 0 4px transparent" },
    ],
    { duration: 1600, easing: "ease-out" },
  );
};
const formatDaysLeft = (days) =>
  days === 0 ? "Today" : days === 1 ? "1 day" : `${days} days`;

const LegalDashboard2 = ({ initialMenuCardTitle = null }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const axios = useAxiosPrivate();
  const department = usePageDepartment();
  const { hasPermission } = useUserPermissions();
  const { setIsSidebarOpen } = useSidebar();
  const activeMenuCardTitle = initialMenuCardTitle || location.state?.openMenuCardTitle || null;

  const currentFiscalYear = getFiscalYear(dayjs());
  const [expenseYear, setExpenseYear] = useState(currentFiscalYear);
  const [categoryYear, setCategoryYear] = useState(currentFiscalYear);
  const [chosenRange, setChosenRange] = useState(null);
  const [isRequestOpen, setIsRequestOpen] = useState(false);
  const [viewedBudget, setViewedBudget] = useState(null);
  const [editedBudget, setEditedBudget] = useState(null);

  useEffect(() => {
    setIsSidebarOpen(true);
  }, [setIsSidebarOpen]);

  const canViewExpense = hasPermission(
    PERMISSIONS.LEGAL_DEPARTMENT_EXPENSE.value,
  );
  const canOpenBudget = hasPermission(PERMISSIONS.LEGAL_BUDGET.value);
  const canRequestBudget = hasPermission(
    PERMISSIONS.LEGAL_REQUEST_BUDGET_BUTTON.value,
  );
  const budgetRoute = canOpenBudget
    ? PERMISSIONS.LEGAL_BUDGET.route
    : undefined;

  const departmentId = department?._id;
  const isFindingDepartment =
    useIsFetching({ queryKey: ["fetchedDepartments"] }) > 0;
  // Queries wait for the department, so stop "loading" if there is none.
  const isWaiting = (query) =>
    departmentId ? query.isPending : isFindingDepartment;

  // Same key as the old Legal dashboard, so both share one download.
  const budgetQuery = useQuery({
    queryKey: ["legal-dashboard-budget", departmentId],
    enabled: Boolean(departmentId) && canViewExpense,
    queryFn: async () => {
      const response = await axios.get(
        `/api/budget/company-budget?departmentId=${departmentId}`,
      );
      return Array.isArray(response.data?.allBudgets)
        ? response.data.allBudgets
        : [];
    },
  });
  const tasksQuery = useQuery({
    queryKey: ["legal-dashboard-tasks", departmentId],
    enabled: Boolean(departmentId),
    queryFn: async () => {
      const response = await axios.get(
        `/api/tasks/get-tasks?dept=${departmentId}`,
      );
      return Array.isArray(response.data) ? response.data : [];
    },
  });
  const ticketsQuery = useQuery({
    queryKey: ["legal-dashboard-tickets", departmentId],
    enabled: Boolean(departmentId),
    queryFn: async () => {
      const response = await axios.get(
        `/api/tickets/department-tickets/${departmentId}`,
      );
      return Array.isArray(response.data) ? response.data : [];
    },
  });
  const agreementsQuery = useQuery({
    queryKey: ["legal-dashboard-agreements"],
    queryFn: async () => {
      const [landlords, clients, company] = await Promise.all([
        axios.get("/api/finance/get-landlord-agreements"),
        axios.get("/api/finance/client-agreements"),
        axios.get("/api/company/get-company-documents/agreements"),
      ]);
      const fromOwners = (owners, type) =>
        (Array.isArray(owners) ? owners : []).flatMap((owner) =>
          toExpiryRows(owner.documents, type, owner.name || owner.clientName),
        );
      return [
        ...fromOwners(landlords.data, "Landlord"),
        ...fromOwners(clients.data, "Client"),
        ...toExpiryRows(company.data?.agreements, "General"),
      ];
    },
  });
  const compliancesQuery = useQuery({
    queryKey: ["legal-dashboard-compliances"],
    queryFn: async () => {
      const response = await axios.get("/api/company/get-compliance-documents");
      return toExpiryRows(response.data?.data, "Compliance");
    },
  });

  const isBudgetLoading = isWaiting(budgetQuery);
  const isBudgetReady = budgetQuery.isSuccess;
  const getExpenseMessage = (emptyTitle) => {
    if (isBudgetLoading) return "Loading expenses…";
    return isBudgetReady ? emptyTitle : "Could not load expenses";
  };
  const isDueLoading = isWaiting(tasksQuery) || isWaiting(ticketsQuery);

  const budgets = useMemo(
    () =>
      (budgetQuery.data || [])
        .filter((budget) => budget?.dueDate && dayjs(budget.dueDate).isValid())
        .map((budget) => ({
          ...budget,
          year: getFiscalYear(budget.dueDate),
          monthIndex: getFiscalMonth(budget.dueDate),
          monthKey: dayjs(budget.dueDate).format("YYYY-MM"),
          dayKey: dayjs(budget.dueDate).format("YYYY-MM-DD"),
          actual: toAmount(budget.actualAmount),
          projected: toAmount(budget.projectedAmount),
        })),
    [budgetQuery.data],
  );

  const getMonthlyTotals = useCallback(
    (year) => {
      const totals = {
        actual: Array(12).fill(0),
        projected: Array(12).fill(0),
      };
      budgets.forEach((budget) => {
        if (budget.year !== year) return;
        totals.actual[budget.monthIndex] += budget.actual;
        totals.projected[budget.monthIndex] += budget.projected;
      });
      return totals;
    },
    [budgets],
  );

  const years = budgets.map((budget) => budget.year);
  const firstYear = Math.min(currentFiscalYear, ...years);
  const lastYear = Math.max(currentFiscalYear, ...years);
  const getYearPagerProps = (year, setYear) => ({
    label: formatFiscalYear(year),
    unit: "financial year",
    onPrevious: year > firstYear ? () => setYear(year - 1) : undefined,
    onNext: year < lastYear ? () => setYear(year + 1) : undefined,
  });

  // ---- KPI cards (always the current financial year) ----
  const currentTotals = getMonthlyTotals(currentFiscalYear);
  const completedMonths = getFiscalMonth(dayjs());
  const averageExpense = completedMonths
    ? sum(currentTotals.actual.slice(0, completedMonths)) / completedMonths
    : null;
  const yearStart = dayjs(new Date(currentFiscalYear, 3, 1));
  const completedPeriod =
    completedMonths > 1
      ? `Apr to ${yearStart.add(completedMonths - 1, "month").format("MMM YYYY")}`
      : completedMonths === 1
        ? yearStart.format("MMM YYYY")
        : formatFiscalYear(currentFiscalYear);

  const budgetValue = (value) =>
    isBudgetReady && value !== null ? formatInr(value) : "—";
  const agreements = useMemo(
    () => getExpirySummary(agreementsQuery.data),
    [agreementsQuery.data],
  );
  const compliances = useMemo(
    () => getExpirySummary(compliancesQuery.data),
    [compliancesQuery.data],
  );
  const agreementTotal = agreementsQuery.data ? agreements.active.length : "—";

  const kpis = [
    ...(canViewExpense
      ? [
          {
            label: "Projected Expenses",
            subLabel: formatFiscalYear(currentFiscalYear),
            value: budgetValue(sum(currentTotals.projected)),
            icon: LuChartNoAxesColumn,
            iconTone: "red",
            loading: isBudgetLoading,
            to: budgetRoute,
          },
          {
            label: "Actual Expenses",
            subLabel: formatFiscalYear(currentFiscalYear),
            value: budgetValue(sum(currentTotals.actual)),
            icon: LuCircleCheck,
            iconTone: "green",
            valueTone: "green",
            loading: isBudgetLoading,
            to: budgetRoute,
          },
          {
            label: "Average Monthly Expenses",
            subLabel: completedPeriod,
            value: budgetValue(averageExpense),
            icon: LuClipboardList,
            iconTone: "purple",
            valueTone: "purple",
            loading: isBudgetLoading,
            to: budgetRoute,
          },
        ]
      : []),
    {
      label: "Active Agreements",
      subLabel: activeNote(agreements, "Landlord, client and general"),
      value: agreementTotal,
      icon: LuFileCheck,
      iconTone: "green",
      valueTone: "green",
      loading: agreementsQuery.isPending,
    },
    {
      label: "Agreements Expiring in 90 Days",
      subLabel: expiringNote(agreements),
      value: agreements.hasDates ? agreements.expiring.length : "—",
      loading: agreementsQuery.isPending,
      icon: LuCalendarClock,
      iconTone: "amber",
      valueTone: "amber",
      onClick: agreements.hasDates
        ? () => scrollToSection("expiring-agreements")
        : undefined,
    },
    {
      label: "Expired Agreements",
      subLabel: expiredNote(agreements),
      value: agreements.hasDates ? agreements.expired.length : "—",
      loading: agreementsQuery.isPending,
      icon: LuCalendarX,
      iconTone: "red",
      valueTone: "red",
    },
    {
      label: "Active Compliances",
      subLabel: activeNote(compliances, "Documents on file"),
      value: compliancesQuery.data ? compliances.active.length : "—",
      icon: LuShieldCheck,
      iconTone: "green",
      valueTone: "green",
      loading: compliancesQuery.isPending,
    },
    {
      label: "Compliances Expiring in 90 Days",
      subLabel: expiringNote(compliances),
      value: compliances.hasDates ? compliances.expiring.length : "—",
      loading: compliancesQuery.isPending,
      icon: LuShieldAlert,
      iconTone: "amber",
      valueTone: "amber",
      onClick: compliances.hasDates
        ? () => scrollToSection("expiring-compliances")
        : undefined,
    },
    {
      label: "Expired Compliances",
      subLabel: expiredNote(compliances),
      value: compliances.hasDates ? compliances.expired.length : "—",
      loading: compliancesQuery.isPending,
      icon: LuShieldX,
      iconTone: "red",
      valueTone: "red",
    },
  ];

  // ---- Expense by month ----
  const expenseTotals = useMemo(
    () => getMonthlyTotals(expenseYear),
    [getMonthlyTotals, expenseYear],
  );
  const expenseMonths = useMemo(
    () => getFiscalMonthLabels(expenseYear),
    [expenseYear],
  );
  // As on the old dashboard: a month shows its actual amount once there is one,
  // and its projected amount until then.
  const expenseSeries = useMemo(
    () => [
      {
        name: "Actual Amount",
        color: COLORS.actual,
        data: expenseTotals.actual,
      },
      {
        name: "Projected Amount",
        color: COLORS.projected,
        data: expenseTotals.projected.map((amount, index) =>
          expenseTotals.actual[index] > 0 ? 0 : amount,
        ),
      },
    ],
    [expenseTotals],
  );
  const openBudget = useCallback(
    () => navigate(PERMISSIONS.LEGAL_BUDGET.route),
    [navigate],
  );

  // ---- Expense by category ----
  const categoryData = useMemo(() => {
    const totals = {};
    budgets.forEach((budget) => {
      if (budget.year !== categoryYear || budget.actual <= 0) return;
      const type = budget.expanseType || "Not specified";
      totals[type] = (totals[type] || 0) + budget.actual;
    });
    const sorted = Object.entries(totals)
      .map(([label, value]) => ({ label, value }))
      .sort((a, b) => b.value - a.value);
    if (sorted.length <= 5) return sorted;
    return [
      ...sorted.slice(0, 4),
      { label: "Others", value: sum(sorted.slice(4).map((i) => i.value)) },
    ];
  }, [budgets, categoryYear]);

  const agreementData = useMemo(
    () =>
      ["Landlord", "Client", "General"]
        .map((type) => ({
          label: `${type} Agreements`,
          value: agreements.active.filter((row) => row.type === type).length,
        }))
        .filter((item) => item.value > 0),
    [agreements],
  );

  // ---- Expense details, by due date ----
  const monthKeys = [
    ...new Set(budgets.map((budget) => budget.monthKey)),
  ].sort();
  const currentMonthKey = dayjs().format("YYYY-MM");
  // Open on this month, or the latest earlier month that has expenses.
  const detailRange =
    chosenRange ??
    getMonthRange(
      monthKeys.filter((key) => key <= currentMonthKey).pop() ??
        currentMonthKey,
    );
  const rangeStart = dayjs(detailRange.startDate);
  const rangeEnd = dayjs(detailRange.endDate);
  const isWholeMonth =
    rangeStart.isSame(rangeEnd, "month") &&
    rangeStart.date() === 1 &&
    rangeEnd.date() === rangeEnd.daysInMonth();
  const detailLabel = isWholeMonth
    ? rangeStart.format("MMMM YYYY")
    : [
        ...new Set([rangeStart, rangeEnd].map((d) => d.format("DD MMM YYYY"))),
      ].join(" to ");
  // The arrows below the table move to the nearest month that has expenses.
  const previousMonth = monthKeys
    .filter((key) => key < rangeStart.format("YYYY-MM"))
    .pop();
  const nextMonth = monthKeys.find((key) => key > rangeEnd.format("YYYY-MM"));

  const detailRows = budgets
    .filter(
      (budget) =>
        budget.dayKey >= rangeStart.format("YYYY-MM-DD") &&
        budget.dayKey <= rangeEnd.format("YYYY-MM-DD"),
    )
    .map((budget) => ({
      budget,
      invoiceFiles: getInvoiceFiles(budget),
      id: budget._id,
      name: budget.expanseName || "—",
      type: budget.expanseType || "—",
      projected: budget.projected,
      actual: budget.actual,
      projectedLabel: inrFormat(budget.projected),
      actualLabel: inrFormat(budget.actual),
      dueDate: formatDate(budget.dueDate),
      rawDueDate: budget.dueDate,
      status: budget.status || "Pending",
      invoice:
        budget.invoiceAttached ||
        budget.invoice?.link ||
        budget.invoices?.length
          ? "Uploaded"
          : "Not Uploaded",
      overdue: isPast(budget.dueDate) && budget.status === "Pending",
    }))
    .sort(
      (a, b) =>
        Number(b.overdue) - Number(a.overdue) ||
        dayjs(a.rawDueDate) - dayjs(b.rawDueDate),
    );

  // ---- Open tasks and tickets ----
  const openTasks = tasksQuery.data || [];
  const openTickets = (ticketsQuery.data || []).filter(
    (ticket) => !["Closed", "Rejected"].includes(ticket.status),
  );
  const dueRows = [
    ...openTasks.map((task) => ({
      id: `task-${task._id}`,
      title: task.taskName || "—",
      type: "Task",
      unit: task.location?.unitNo || "—",
      assignedTo:
        (task.assignedTo || []).map(personName).filter(Boolean).join(", ") ||
        "Unassigned",
      sortDate: task.dueDate,
      dueDate: formatDate(task.dueDate),
      overdue: isPast(task.dueDate),
      status: isPast(task.dueDate) ? "Overdue" : task.status || "Pending",
    })),
    ...openTickets.map((ticket) => ({
      id: `ticket-${ticket._id}`,
      title: ticket.ticket || "—",
      type: "Ticket",
      unit: "—",
      assignedTo:
        (ticket.assignees || []).map(personName).filter(Boolean).join(", ") ||
        personName(ticket.acceptedBy) ||
        "Unassigned",
      sortDate: null,
      dueDate: "—",
      overdue: false,
      status: ticket.status || "Open",
    })),
  ].sort((a, b) => {
    // Tickets have no due date, so they follow the dated tasks.
    if (!a.sortDate || !b.sortDate) return a.sortDate ? -1 : b.sortDate ? 1 : 0;
    return dayjs(a.sortDate) - dayjs(b.sortDate);
  });
  const isDueReady = tasksQuery.isSuccess && ticketsQuery.isSuccess;

  // Hide modules the user cannot access. A permitted child page also makes its
  // parent visible when a module contains sub-pages.
  const menuCards = MODULES.map((module) => {
    const canOpen =
      hasPermission(module.permission.value) ||
      module.items.some((item) => hasPermission(item.permission.value));

    if (!canOpen) return null;

    return {
      title: module.title,
      icon: module.icon,
      // Parent modules open their submenu from the menu. Leaf modules navigate
      // directly to their page.
      openRoute: module.items.length ? undefined : module.permission.route,
      items: module.items
        .filter((item) => module.showAllItems || hasPermission(item.permission.value))
        .map((item) => ({ label: item.label, route: item.route || item.permission.route })),
    };
  }).filter(Boolean);

  const agreementsStatus = (
    <DashboardSection
      title="Agreements Status"
      chips={[{ label: "Active", value: agreementTotal }]}
    >
      {agreementData.length ? (
        <DashboardPieChart data={agreementData} />
      ) : (
        <DashboardMessage
          height={270}
          title={
            agreementsQuery.isPending
              ? "Loading agreements…"
              : agreementsQuery.isError
                ? "Could not load agreements"
                : "No agreements uploaded yet"
          }
        />
      )}
    </DashboardSection>
  );
  // The app cannot save end dates yet, so the message shows until some exist.
  const renderExpiring = (query, summary, noun, noDatesTitle, columns) =>
    query.isSuccess && summary.hasDates ? (
      <DashboardTable
        rows={summary.expiring}
        getRowKey={(row) => row.id}
        emptyTitle={`No ${noun} expiring in the next 3 months`}
        columns={[
          ...columns,
          { key: "endDate", label: "End Date", sortKey: "rawEndDate" },
          {
            key: "daysLeft",
            label: "Days Left",
            render: (row) => (
              <StatusPill
                label={formatDaysLeft(row.daysLeft)}
                tone={
                  row.daysLeft <= 15
                    ? "red"
                    : row.daysLeft <= 45
                      ? "amber"
                      : "green"
                }
              />
            ),
          },
        ]}
      />
    ) : (
      <DashboardMessage
        title={
          query.isPending
            ? `Loading ${noun}…`
            : query.isError
              ? `Could not load ${noun}`
              : noDatesTitle
        }
      />
    );
  const expiringSections = (
    <>
      <DashboardSection
        id="expiring-agreements"
        title="Agreements Expiring - Next 3 Months"
      >
        {renderExpiring(
          agreementsQuery,
          agreements,
          "agreements",
          "Agreement end dates are not recorded yet",
          [
            { key: "name", label: "Agreement", strong: true },
            { key: "type", label: "Type" },
            { key: "owner", label: "Party" },
          ],
        )}
      </DashboardSection>
      <DashboardSection
        id="expiring-compliances"
        title="Compliances Expiring - Next 3 Months"
      >
        {renderExpiring(
          compliancesQuery,
          compliances,
          "compliances",
          "Compliance validity dates are not recorded yet",
          [{ key: "name", label: "Compliance", strong: true }],
        )}
      </DashboardSection>
    </>
  );

  return (
    <DashboardPage>
      <DashboardHero
        name="Legal"
        subtitle="Efficient Legal Operations. Better Compliance."
        image={legalBanner}
        tabs={HERO_TABS}
        menuCards={menuCards}
        initialMenuCardTitle={activeMenuCardTitle}
      />

      <KpiGrid columns={3}>
        {kpis.map((kpi) => (
          <KpiCard key={kpi.label} {...kpi} />
        ))}
      </KpiGrid>

      {canViewExpense ? (
        <>
          <DashboardSection
            title={`Legal Department Expense - ${formatFiscalYear(expenseYear)}`}
            chips={[
              {
                label: "Projected",
                value: budgetValue(sum(expenseTotals.projected)),
              },
              {
                label: "Actual",
                value: budgetValue(sum(expenseTotals.actual)),
                tone: "green",
              },
            ]}
          >
            {isBudgetReady ? (
              <DashboardBarChart
                categories={expenseMonths}
                series={expenseSeries}
                yTitle="Amount (Lakhs)"
                formatAxis={formatLakhsAxis}
                formatTotal={formatLakhs}
                formatTooltip={formatInr}
                onBarClick={canOpenBudget ? openBudget : undefined}
              />
            ) : (
              <DashboardMessage height={300} title={getExpenseMessage()} />
            )}
            <PeriodPager {...getYearPagerProps(expenseYear, setExpenseYear)} />
          </DashboardSection>

          <div className="grid min-w-0 grid-cols-1 gap-4 lg:grid-cols-2">
            <DashboardSection
              title={`Legal Expense by Category - ${formatFiscalYear(categoryYear)}`}
              chips={[
                {
                  label: budgetValue(
                    sum(categoryData.map((item) => item.value)),
                  ),
                },
              ]}
            >
              {categoryData.length ? (
                <DashboardPieChart
                  data={categoryData}
                  formatTooltip={formatInr}
                />
              ) : (
                <DashboardMessage
                  height={270}
                  title={getExpenseMessage("No actual expenses in this year")}
                />
              )}
              <PeriodPager
                {...getYearPagerProps(categoryYear, setCategoryYear)}
              />
            </DashboardSection>
            {agreementsStatus}
          </div>

          <DashboardSection
            title={`Legal Expense Details - ${detailLabel}`}
            chips={[
              {
                label: "Projected",
                value: budgetValue(sum(detailRows.map((row) => row.projected))),
              },
              {
                label: "Actual",
                value: budgetValue(sum(detailRows.map((row) => row.actual))),
                tone: "green",
              },
            ]}
          >
            <DashboardTable
              search
              advancedFilter
              // With no expenses at all, only a small message is shown.
              keepHeight={budgets.length > 0}
              loading={isBudgetLoading}
              rows={detailRows}
              getRowKey={(row) => row.id}
              isOverdue={(row) => row.overdue}
              emptyTitle={getExpenseMessage("No legal expenses in these dates")}
              dateRange={detailRange}
              onDateRangeChange={setChosenRange}
              filter={EXPENSE_FILTER}
              exportName={`Legal Expense Details ${detailLabel}`}
              actions={
                canRequestBudget && (
                  <DashboardButton
                    label="Request Budget"
                    icon={MdAdd}
                    onClick={() => setIsRequestOpen(true)}
                  />
                )
              }
              columns={[
                { key: "name", label: "Expense Name", strong: true },
                { key: "type", label: "Expense Type", choices: true },
                {
                  key: "projectedLabel",
                  label: "Projected (INR)",
                  exportKey: "projected",
                  align: "right",
                },
                {
                  key: "actualLabel",
                  label: "Actual (INR)",
                  exportKey: "actual",
                  align: "right",
                },
                { key: "dueDate", label: "Due Date", sortKey: "rawDueDate" },
                {
                  key: "status",
                  label: "Finance Approval Status",
                  choices: true,
                  render: (row) => (
                    <StatusPill
                      label={row.status}
                      tone={row.overdue ? "red" : APPROVAL_TONES[row.status]}
                    />
                  ),
                },
                {
                  key: "invoice",
                  label: "Invoice Status",
                  choices: true,
                  render: (row) => {
                    const [firstFile, ...otherFiles] = row.invoiceFiles;
                    const pill = (
                      <StatusPill
                        label={
                          <span className={firstFile ? "underline" : ""}>
                            {row.invoice}
                          </span>
                        }
                        tone={row.invoice === "Uploaded" ? "blue" : "red"}
                      />
                    );
                    if (!firstFile) return pill;
                    return (
                      <span className="inline-flex items-center gap-1.5">
                        <a
                          href={firstFile.link}
                          target="_blank"
                          rel="noopener noreferrer"
                          title={`Open ${firstFile.name}`}
                          className="rounded-full hover:brightness-95"
                        >
                          {pill}
                        </a>
                        {otherFiles.length > 0 && (
                          <button
                            type="button"
                            aria-label={`View all ${row.invoiceFiles.length} invoice files`}
                            onClick={() => setViewedBudget(row.budget)}
                            className="font-pmedium text-[10px] text-[#2f6fed] underline"
                          >
                            +{otherFiles.length} more
                          </button>
                        )}
                      </span>
                    );
                  },
                },
                {
                  key: "view",
                  label: "Actions",
                  isAction: true,
                  align: "center",
                  render: (row) => (
                    <span className="inline-flex gap-1">
                      <button
                        type="button"
                        aria-label={`View ${row.name}`}
                        title="View details"
                        onClick={() => setViewedBudget(row.budget)}
                        className={rowButton}
                      >
                        <LuEye size={15} aria-hidden="true" />
                      </button>
                      {canOpenBudget && (
                        <button
                          type="button"
                          aria-label={`Edit ${row.name}`}
                          title="Edit"
                          onClick={() => setEditedBudget(row.budget)}
                          className={rowButton}
                        >
                          <LuPencil size={13} aria-hidden="true" />
                        </button>
                      )}
                    </span>
                  ),
                },
              ]}
            />
            <PeriodPager
              label={detailLabel}
              unit="month"
              onPrevious={
                previousMonth
                  ? () => setChosenRange(getMonthRange(previousMonth))
                  : undefined
              }
              onNext={
                nextMonth
                  ? () => setChosenRange(getMonthRange(nextMonth))
                  : undefined
              }
            />
          </DashboardSection>

          {expiringSections}
        </>
      ) : (
        // Without the expense cards, these fill the space beside the pie.
        <div className="grid min-w-0 grid-cols-1 gap-4 lg:grid-cols-2">
          {agreementsStatus}
          <div className="flex min-w-0 flex-col gap-4 [&>section]:flex-1">
            {expiringSections}
          </div>
        </div>
      )}

      <DashboardSection
        title="Due Tasks & Tickets"
        chips={
          isDueReady
            ? [
                { label: "Tickets", value: openTickets.length },
                { label: "Tasks", value: openTasks.length },
                {
                  label: "Overdue",
                  value: dueRows.filter((row) => row.overdue).length,
                  tone: "orange",
                },
                { label: "Total", value: dueRows.length },
              ]
            : []
        }
      >
        <DashboardTable
          loading={isDueLoading}
          rows={isDueReady ? dueRows : []}
          getRowKey={(row) => row.id}
          isOverdue={(row) => row.overdue}
          emptyTitle={
            isDueReady
              ? "No open tasks or tickets"
              : "Could not load tasks and tickets"
          }
          columns={[
            { key: "title", label: "Title", strong: true },
            { key: "type", label: "Type" },
            { key: "unit", label: "Unit" },
            { key: "assignedTo", label: "Assigned To" },
            { key: "dueDate", label: "Due Date", sortKey: "sortDate" },
            {
              key: "status",
              label: "Status",
              render: (row) => (
                <StatusPill
                  label={row.status}
                  tone={
                    row.overdue
                      ? "red"
                      : row.status === "In Progress"
                        ? "blue"
                        : "amber"
                  }
                />
              ),
            },
          ]}
        />
      </DashboardSection>

      {canViewExpense && canRequestBudget && (
        <RequestBudgetModal
          open={isRequestOpen}
          onClose={() => setIsRequestOpen(false)}
          departmentId={departmentId}
          budgets={budgets}
          onRequested={() =>
            queryClient.invalidateQueries({
              queryKey: ["legal-dashboard-budget"],
            })
          }
        />
      )}

      {viewedBudget && (
        <LegalExpenseView
          budget={viewedBudget}
          onClose={() => setViewedBudget(null)}
        />
      )}
      {editedBudget && (
        <LegalExpenseEdit
          budget={editedBudget}
          department={department}
          expenseTypes={[
            ...new Set(
              budgets
                .map((budget) => budget.expanseType)
                .filter((type) => type?.trim()),
            ),
          ].sort()}
          onClose={() => setEditedBudget(null)}
        />
      )}
    </DashboardPage>
  );
};

export default LegalDashboard2;
