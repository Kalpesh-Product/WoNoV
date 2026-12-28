import { useEffect, useMemo, useState } from "react";
import dayjs from "dayjs";
import AllocatedBudget from "../../components/Tables/AllocatedBudget";
import useAxiosPrivate from "../../hooks/useAxiosPrivate";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import CommonManageModal from "../../components/Forms/CommonManageModal";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { useLocation, useNavigate } from "react-router-dom";
import { inrFormat } from "../../utils/currencyFormat";
import {
  formatBudgetAmount,
  sumBudgetAmounts,
} from "../../utils/budgetAmounts";
import { transformBudgetData } from "../../utils/transformBudgetData";
import YearlyGraph from "../../components/graphs/YearlyGraph";
import useAuth from "../../hooks/useAuth";
import usePageDepartment from "../../hooks/usePageDepartment";
import WidgetSection from "../WidgetSection";
import SalesDashboardChartSkeleton from "../../pages/Dashboard/SalesDashboard/SalesDashboardChartSkeleton";
import FyBarGraph from "../graphs/FyBarGraph";
import SummaryCards from "../SummaryCards";
import {
  CheckCircleOutline,
  DescriptionOutlined,
  PendingActionsOutlined,
} from "@mui/icons-material";
import { PERMISSIONS } from "../../constants/permissions";
import useUserPermissions from "../../hooks/useUserPermissions";
import RequestBudgetForm from "./RequestBudgetForm";
import { getDempoBudgetExpenseTypes } from "../../utils/dempoBudgetExpenseTypes";
import { MdAttachMoney, MdSave } from "react-icons/md";
import { filterBillingRows, getFinanceEntity } from "../../utils/billingBuildingFilter";

const getCurrentFinancialYearLabel = () => {
  const today = dayjs();
  const startYear = today.month() < 3 ? today.year() - 1 : today.year();
  return `FY ${startYear}-${String((startYear + 1) % 100).padStart(2, "0")}`;
};

const getFinancialYearLabel = (dateValue) => {
  const date = dayjs(dateValue);
  if (!date.isValid()) return null;
  const startYear = date.month() < 3 ? date.year() - 1 : date.year();
  return `FY ${startYear}-${String((startYear + 1) % 100).padStart(2, "0")}`;
};

const getFiscalMonthIndex = (dateValue) => {
  const date = dayjs(dateValue);
  if (!date.isValid()) return null;
  return date.month() >= 3 ? date.month() - 3 : date.month() + 9;
};

const normalizeAmount = (value) => {
  if (typeof value === "number") return value;
  if (typeof value === "string") {
    const parsed = Number(value.replace(/,/g, ""));
    return Number.isNaN(parsed) ? 0 : parsed;
  }
  return 0;
};

const sumParticularAmounts = (particulars = []) => {
  if (!Array.isArray(particulars)) return 0;
  return particulars.reduce(
    (sum, item) => sum + normalizeAmount(item?.particularAmount),
    0,
  );
};

const TECH_DEPARTMENT_ID = "6798ba9de469e809084e2494";
const PERMANENT_DELETE_DEPARTMENTS = new Set([
  "top management",
  "tech department",
]);

const isPermanentDeleteDepartment = (department) =>
  String(department?._id || department) === TECH_DEPARTMENT_ID ||
  PERMANENT_DELETE_DEPARTMENTS.has(department?.name?.trim().toLowerCase());

const BudgetPage = () => {
  const axios = useAxiosPrivate();
  const { hasPermission } = useUserPermissions();
  const { auth } = useAuth();
  const canManageDeletedBudgets = (auth?.user?.departments || []).some(
    isPermanentDeleteDepartment,
  );
  const location = useLocation();
  const department = usePageDepartment();
  const userRoles = auth?.user?.role || [];
  const hasFinanceManagerRole = userRoles.some((role) => {
    const roleTitle = String(role?.roleTitle || role)
      .trim()
      .toLowerCase();
    return (
      roleTitle.includes("finance") &&
      (roleTitle.includes("manager") || roleTitle.includes("admin"))
    );
  });
  const hasManagerRole = userRoles.some((role) => {
    const roleTitle = String(role?.roleTitle || role)
      .trim()
      .toLowerCase();
    return (
      (roleTitle.includes("manager") || roleTitle.includes("admin")) &&
      !roleTitle.includes("employee")
    );
  });
  const belongsToFinance = (auth?.user?.departments || []).some((item) =>
    String(item?.name || "")
      .trim()
      .toLowerCase()
      .startsWith("finance"),
  );
  const isFinanceManager =
    hasFinanceManagerRole || (hasManagerRole && belongsToFinance);
  const isFinanceBudgetPage = String(department?.name || "")
    .trim()
    .toLowerCase()
    .startsWith("finance");
  const isStyledBudgetPage = /\/finance\/budget\/?$/i.test(location.pathname);
  const showManagedDepartment = (isFinanceManager || belongsToFinance) && isFinanceBudgetPage;
  const queryClient = useQueryClient();
  const fyFromQuery = useMemo(
    () => new URLSearchParams(location.search).get("fy"),
    [location.search],
  );
  const [selectedFiscalYear, setSelectedFiscalYear] = useState(
    fyFromQuery || getCurrentFinancialYearLabel(),
  );
  const [budgetDateRange, setBudgetDateRange] = useState(() => ({
    startDate: dayjs().startOf("month").toDate(),
    endDate: dayjs().endOf("month").toDate(),
  }));

  const requestBudgetPermissionByDepartment = {
    "6798bab0e469e809084e249a": PERMISSIONS.FINANCE_REQUEST_BUDGET_BUTTON.value,
    "6798bab9e469e809084e249e": PERMISSIONS.HR_REQUEST_BUDGET_BUTTON.value,
    "6798bacce469e809084e24a1": PERMISSIONS.SALES_REQUEST_BUDGET_BUTTON.value,
    "6798bae6e469e809084e24a4": PERMISSIONS.ADMIN_REQUEST_BUDGET_BUTTON.value,
    "6798bafbe469e809084e24a7":
      PERMISSIONS.MAINTENANCE_REQUEST_BUDGET_BUTTON.value,
    "6798baa8e469e809084e2497": PERMISSIONS.IT_REQUEST_BUDGET_BUTTON.value,
    "6798ba9de469e809084e2494":
      PERMISSIONS.FRONTEND_REQUEST_BUDGET_BUTTON.value,
  };

  const requestBudgetPermission =
    requestBudgetPermissionByDepartment[department?._id] ||
    (department?.name?.toLowerCase() === "cafe"
      ? PERMISSIONS.CAFE_REQUEST_BUDGET_BUTTON.value
      : department?.name?.toLowerCase() === "legal"
        ? PERMISSIONS.LEGAL_REQUEST_BUDGET_BUTTON.value
        : undefined);
  const canRequestBudget = requestBudgetPermission
    ? hasPermission(requestBudgetPermission)
    : false;

  const [openModal, setOpenModal] = useState(false);
  const { control, handleSubmit, reset, watch, setValue } = useForm({
    defaultValues: {
      expanseName: "",
      expanseType: "",
      vendor: "",
      building: "",
      unitId: "",
      // projectedAmount: null,
      actualAmount: null,
      gstRate: "",
      invoiceAmount: 0,
      addOns: [],
      dueDate: "",
      typeOfBudget: "Direct Budget",
    },
  });

  const selectedBuilding = watch("building");

  const financeEntityMatch = location.pathname.match(
    /\/finance-dashboard1?\/(mustaro|dempo|stc|dtc)(?=\/|$)/,
  );
  const financeEntity = financeEntityMatch?.[1] || null;
  const financeFilterEntity = getFinanceEntity(location.pathname);
  const isFinanceDtc = (financeEntity === "dtc" || financeEntity === "dempo");
  const isFinanceEntityRoute = ["stc", "dtc", "mustaro", "dempo"].includes(financeEntity);

  const { data: departmentVendors = [], isLoading: vendorsLoading } = useQuery({
    queryKey: ["budgetVendors", department?._id],
    enabled: Boolean(department?._id),
    queryFn: async () => {
      const response = await axios.get(
        `/api/vendors/get-vendors/${department._id}`,
      );
      return Array.isArray(response.data)
        ? response.data.filter((vendor) => vendor?.status === "Active")
        : [];
    },
  });

  const { data: hrFinance = [], isPending: isHrLoading } = useQuery({
    queryKey: [
      "departmentBudget",
      department?._id,
      canManageDeletedBudgets,
      isFinanceBudgetPage ? financeFilterEntity || "overall" : "overall",
    ],
    queryFn: async () => {
      const response = await axios.get(
        `/api/budget/company-budget?departmentId=${department._id}&includeDeleted=${canManageDeletedBudgets}`,
      );
      const budgets = response.data.allBudgets;
      return Array.isArray(budgets) ? budgets : [];
    },
    enabled: !!department?._id,
    select: (rows) =>
      isFinanceBudgetPage && financeFilterEntity
        ? filterBillingRows(rows || [], financeFilterEntity)
        : rows || [],
  });

  const { data: dempoBudgets = [], isLoading: dempoTypesLoading } = useQuery({
    queryKey: ["dempoBudgetExpenseTypes"],
    enabled: isFinanceDtc && isFinanceBudgetPage && openModal,
    queryFn: async () => {
      const response = await axios.get("/api/budget/company-budget");
      return Array.isArray(response.data?.allBudgets) ? response.data.allBudgets : [];
    },
  });

  const availableFiscalYears = useMemo(() => {
    return [
      ...new Set(
        (hrFinance || [])
          .map((item) => getFinancialYearLabel(item?.dueDate))
          .filter(Boolean),
      ),
    ].sort(
      (fyA, fyB) =>
        Number(fyA.match(/\d{4}/)?.[0] || 0) -
        Number(fyB.match(/\d{4}/)?.[0] || 0),
    );
  }, [hrFinance]);

  useEffect(() => {
    if (fyFromQuery && availableFiscalYears.includes(fyFromQuery)) {
      if (selectedFiscalYear !== fyFromQuery) {
        setSelectedFiscalYear(fyFromQuery);
      }
      return;
    }

    if (!selectedFiscalYear && availableFiscalYears.length > 0) {
      setSelectedFiscalYear(
        availableFiscalYears[availableFiscalYears.length - 1],
      );
    }
  }, [availableFiscalYears, fyFromQuery, selectedFiscalYear]);

  const {
    data: units = [],
    isLoading: locationsLoading,
    error: locationsError,
  } = useQuery({
    queryKey: ["units"],
    queryFn: async () => {
      const response = await axios.get("/api/company/fetch-units");

      return response.data;
    },
  });

  // const uniqueBuildings = Array.from(
  //   new Map(
  //     units.length > 0
  //       ? units.map((loc) => [
  //           loc.building._id, // use building._id as unique key
  //           loc.building.buildingName,
  //         ])
  //       : []
  //   ).entries()
  // );
  const isDempoBuilding = (name = "") =>
    name.toLowerCase().includes("dempo");
  const isSunteckBuilding = (name = "") =>
    name.toLowerCase().includes("sunteck");

  const filteredUnits = useMemo(() => {
    if (!isFinanceEntityRoute) return units;
    return units.filter((unit) => {
      const buildingName = unit.building?.buildingName || "";
      const unitNo = String(unit.unitNo || "").trim();
      if (isFinanceDtc) {
        return isDempoBuilding(buildingName) && ["002", "004", "703", "706"].includes(unitNo);
      }
      // STC: keep both Sunteck and Dempo; Dempo only 503 & 706; Sunteck unchanged
      if (isDempoBuilding(buildingName)) {
        return ["503", "706"].includes(unitNo);
      }
      if (isSunteckBuilding(buildingName)) {
        return true;
      }
      return false;
    });
  }, [units, isFinanceEntityRoute, isFinanceDtc]);

  const uniqueBuildings = Array.from(
    new Map(
      (isFinanceEntityRoute ? filteredUnits : units).length > 0
        ? (isFinanceEntityRoute ? filteredUnits : units)
            .filter((loc) => loc.building && loc.building._id)
            .map((loc) => [loc.building._id, loc.building.buildingName])
        : [],
    ).entries(),
  );

  useEffect(() => {
    if (!isFinanceDtc) return;
    const dempo = uniqueBuildings.find(([, name]) => /dempo.*trade\s+cent(?:er|re)/i.test(name));
    if (dempo && selectedBuilding !== dempo[1]) {
      setValue("building", dempo[1], { shouldValidate: true });
      setValue("unitId", "");
    }
  }, [isFinanceDtc, uniqueBuildings, selectedBuilding, setValue]);

  const { mutate: requestBudget, isPending: requestBudgetPending } =
    useMutation({
      mutationFn: async (data) => {
        const response = await axios.post(
          `/api/budget/request-budget/${department._id}`,
          {
            ...data,
          },
        );
        return response.data;
      },
      onSuccess: function (data) {
        setOpenModal(false);
        toast.success(data.message);
        reset();

        queryClient.invalidateQueries(["departmentBudget"]);
      },
      onError: function (error) {
        toast.error(error.response.data.message);
      },
    });

  // Transform data into the required format
  const groupedData = hrFinance.reduce((acc, item) => {
    const month = dayjs(item.dueDate).format("MMMM YYYY"); // Extracting month and year

    if (!acc[month]) {
      acc[month] = {
        month,
        latestDueDate: item.dueDate, // Store latest due date for sorting
        // projectedAmount: 0,
        actualAmount: 0,
        amount: 0,
        tableData: {
          rows: [],
          columns: [
            { field: "expanseName", headerName: "Expense Name", flex: 1 },
            ...(showManagedDepartment
              ? [{ field: "department", headerName: "Department", flex: 1 }]
              : []),
            ...(hrFinance.some(
              (budget) =>
                budget?.unit?.building?.buildingName ||
                budget?.building?.buildingName ||
                budget?.buildingName ||
                budget?.building,
            )
              ? [{ field: "building", headerName: "Building", flex: 1 }]
              : []),
            { field: "expanseType", headerName: "Expense Type", flex: 1 },
            // { field: "projectedAmount", headerName: "Projected Amount (INR)", flex: 1 },
            {
              field: "projectedAmount",
              headerName: "Projected Amount(INR)",
              flex: 1,
              valueFormatter: (params) => inrFormat(params.value),
            },
            {
              field: "actualAmount",
              headerName: "Actual Amount (INR)",
              flex: 1,
            },
            { field: "dueDate", headerName: "Due Date", flex: 1 },
            {
              field: "status",
              headerName: " Finance Approval Status",
              flex: 1,
              pinned: "right",
            },
            {
              field: "invoiceStatus",
              headerName: "Invoice Status",
              flex: 1,
              pinned: "right",
            },
          ],
        },
      };
    }

    // acc[month].projectedAmount += item.projectedAmount; // Summing the total projected amount per month
    acc[month].tableData.rows.push({
      id: item._id,
      requestedBy: item.requestedBy,
      createdAt: item.createdAt,
      expanseName: item.expanseName,
      departmentId: item.department?._id || department?._id || "",
      department: item.department?.name || "-",
      vendorId: item.vendor?._id || "",
      vendorName: item.vendor?.companyName || item.vendor?.name || "-",
      expanseType: item.expanseType,
      paymentType: item.paymentType || "",
      buildingId: item?.unit?.building?._id || "",
      building: item?.unit?.building?.buildingName || item.building || "",
      unitId: item?.unit?._id || "",
      unit: item?.unit?.unitNo || "",
      unitName: item?.unit?.unitName || "",
      projectedAmountRaw: item?.projectedAmount || 0,
      projectedAmount: normalizeAmount(item?.projectedAmount),
      actualAmount: normalizeAmount(item?.actualAmount),
      actualAmountRaw: item?.actualAmount ?? "",
      gstRate: item?.gstRate ?? "",
      gstAmount: item?.gstAmount ?? 0,
      invoiceAmount: item?.invoiceAmount ?? 0,
      addOns: item?.addOns || [],
      financeAmountRaw: Number(item?.financeAmount || 0),
      financeAmountHistory: item?.financeAmountHistory || [],
      financeAmountDate: item?.financeAmountDate || null,
      remainingAmountRaw:
        Number(item?.actualAmount || 0) - Number(item?.financeAmount || 0),
      dueDate: dayjs(item.dueDate).format("DD-MM-YYYY"),
      dueDateRaw: item?.dueDate,
      status: item.status,
      invoiceAttached: item.invoiceAttached,
      invoiceStatus: item.invoiceAttached ? "Uploaded" : "Not Uploaded",
      invoiceLinks: item?.invoices?.length
        ? item.invoices.map((invoice) => invoice.link).filter(Boolean)
        : item?.invoice?.link
          ? [item.invoice.link]
          : [],
      invoiceLink: item?.invoice?.link || "",
      invoice: item.invoice || null,
      invoiceDate: item?.invoice?.date || item?.invoices?.[0]?.date || null,
      invoices: item.invoices || [],
      isDeleted: Boolean(item.isDeleted),
      deletedBy: item.deletedBy,
    });

    return acc;
  }, {});

  // Data array for rendering the Accordion
  const financialData = Object.values(groupedData)
    .map((data, index) => {
      const transoformedRows = data.tableData.rows.map((row, index) => ({
        ...row,
        srNo: index + 1,
        // projectedAmount: Number(
        //   row.projectedAmount?.toLocaleString("en-IN").replace(/,/g, "")
        // ).toLocaleString("en-IN", { maximumFractionDigits: 0 }),
        actualAmount: formatBudgetAmount(row.actualAmountRaw),
      }));
      const transformedCols = [
        { field: "srNo", headerName: "Sr No", width: 100 },
        ...data.tableData.columns,
      ];

      return {
        ...data,
        // projectedAmount: data.projectedAmount.toLocaleString("en-IN"), // Ensuring two decimal places for total amount
        actualAmount: formatBudgetAmount(sumBudgetAmounts(data.tableData.rows)),
        amount: formatBudgetAmount(sumBudgetAmounts(data.tableData.rows)),
        tableData: {
          ...data.tableData,
          rows: transoformedRows,
          columns: transformedCols,
        },
      };
    })
    .sort((a, b) => dayjs(b.latestDueDate).diff(dayjs(a.latestDueDate))); // Sort descending

  const onSubmit = (data) => {
    if (!canRequestBudget) {
      toast.error("You do not have permission to request budget");
      return;
    }
    requestBudget({ ...data, expanseType: data.expanseType.trim() });
    setOpenModal(false);
    reset();
  };

  // BUDGET NEW START

  const [hiddenBudgetSeries, setHiddenBudgetSeries] = useState({
    actual: false,
    projected: false,
  });

  // const [openModal, setOpenModal] = useState(false);

  const budgetBar = useMemo(() => {
    if (isHrLoading || !Array.isArray(hrFinance)) return null;
    return transformBudgetData(hrFinance);
  }, [isHrLoading, hrFinance]);

  const expenseRawSeries = useMemo(() => {
    const getFiscalYearStart = (date) =>
      date.month() < 3 ? date.year() - 1 : date.year();

    const getFiscalYearLabel = (startYear) =>
      `FY ${startYear}-${String((startYear + 1) % 100).padStart(2, "0")}`;

    const fyData = {};

    hrFinance.forEach((item) => {
      const date = dayjs(item.dueDate);
      if (!date.isValid()) {
        return;
      }

      const fiscalYearStart = getFiscalYearStart(date);
      const fiscalYearLabel = getFiscalYearLabel(fiscalYearStart);
      const bucketIndex =
        date.month() >= 3 ? date.month() - 3 : date.month() + 9;

      if (!fyData[fiscalYearLabel]) {
        fyData[fiscalYearLabel] = Array(12).fill(0);
      }

      fyData[fiscalYearLabel][bucketIndex] += normalizeAmount(
        item.actualAmount,
      );
    });

    return Object.keys(fyData)
      .sort()
      .map((financialYear) => ({
        name: "total",
        group: financialYear,
        data: fyData[financialYear],
      }));
  }, [hrFinance]);

  const budgetGraphData = useMemo(() => {
    const isCafeDepartment = department?.name?.toLowerCase() === "cafe";
    const monthlySummary = new Map();

    (hrFinance || []).forEach((item) => {
      const dueDate = item?.dueDate;
      const date = dayjs(dueDate);
      if (!date.isValid()) return;

      const fiscalYearLabel = getFinancialYearLabel(dueDate);
      const bucketIndex = getFiscalMonthIndex(dueDate);
      if (!fiscalYearLabel || bucketIndex === null) return;

      const projectedAmount =
        normalizeAmount(item?.projectedAmount) ||
        (isCafeDepartment
          ? sumParticularAmounts(item?.particulars) ||
            sumParticularAmounts(item?.finance?.particulars)
          : 0);
      const actualAmount = normalizeAmount(item?.actualAmount);
      const key = `${fiscalYearLabel}-${bucketIndex}`;

      if (!monthlySummary.has(key)) {
        monthlySummary.set(key, {
          dueDate: date.startOf("month").toISOString(),
          fiscalYearLabel,
          bucketIndex,
          actualAmount: 0,
          projectedAmount: 0,
        });
      }

      const entry = monthlySummary.get(key);
      entry.actualAmount += actualAmount;
      entry.projectedAmount += projectedAmount;
    });

    return Array.from(monthlySummary.values()).flatMap((entry) => {
      const hasActualAmount = entry.actualAmount > 0;

      const actualHidden = hiddenBudgetSeries.actual;
      const projectedHidden = hiddenBudgetSeries.projected;

      let actualSeriesAmount = 0;
      let projectedSeriesAmount = 0;

      if (!actualHidden && !projectedHidden) {
        actualSeriesAmount = hasActualAmount ? entry.actualAmount : 0;

        projectedSeriesAmount = hasActualAmount ? 0 : entry.projectedAmount;
      } else if (actualHidden && !projectedHidden) {
        actualSeriesAmount = 0;
        projectedSeriesAmount = entry.projectedAmount;
      } else if (!actualHidden && projectedHidden) {
        actualSeriesAmount = hasActualAmount ? entry.actualAmount : 0;

        projectedSeriesAmount = 0;
      }

      return [
        {
          dueDate: entry.dueDate,
          amount: actualSeriesAmount,
          actualAmount: entry.actualAmount,
          projectedAmount: entry.projectedAmount,
          displayAmount: actualSeriesAmount,
          vertical: "Actual Amount",
          fiscalYearLabel: entry.fiscalYearLabel,
          bucketIndex: entry.bucketIndex,
        },
        {
          dueDate: entry.dueDate,
          amount: projectedSeriesAmount,
          actualAmount: entry.actualAmount,
          projectedAmount: entry.projectedAmount,
          displayAmount: projectedSeriesAmount,
          vertical: "Projected Amount",
          fiscalYearLabel: entry.fiscalYearLabel,
          bucketIndex: entry.bucketIndex,
        },
      ];
    });
  }, [
    hrFinance,
    department?.name,
    hiddenBudgetSeries.actual,
    hiddenBudgetSeries.projected,
  ]);

  // const { roundedMax, tickAmount } = useMemo(() => {
  //   const monthlyTotals = budgetGraphData.reduce((acc, item) => {
  //     const dueDate = item?.dueDate;
  //     if (!dueDate) return acc;

  //     const monthKey = dayjs(dueDate).format("YYYY-MM");
  //     acc[monthKey] = (acc[monthKey] || 0) + Number(item?.amount || 0);
  //     return acc;
  //   }, {});

  //   const maxExpenseValue = Math.max(...Object.values(monthlyTotals), 0);
  //   if (maxExpenseValue <= 0) {
  //     return { roundedMax: 10000, tickAmount: 5 };
  //   }

  //   const bufferedMax = maxExpenseValue * 1.1;
  //   const roughStep = bufferedMax / 6;
  //   const magnitude = 10 ** Math.floor(Math.log10(roughStep));
  //   const normalizedStep = roughStep / magnitude;

  //   let step = magnitude;
  //   if (normalizedStep <= 1) step = magnitude;
  //   else if (normalizedStep <= 2) step = 2 * magnitude;
  //   else if (normalizedStep <= 5) step = 5 * magnitude;
  //   else step = 10 * magnitude;

  //   const safeRoundedMax = Math.ceil(bufferedMax / step) * step;

  //   return {
  //     roundedMax: safeRoundedMax,
  //     tickAmount: Math.max(Math.round(safeRoundedMax / step), 1),
  //   };
  // }, [budgetGraphData]);

  const { roundedMax, tickAmount } = useMemo(() => {
    const selectedFYGraphData = budgetGraphData.filter(
      (item) => item?.fiscalYearLabel === selectedFiscalYear,
    );

    const monthlyTotals = selectedFYGraphData.reduce((acc, item) => {
      const monthIndex = Number(item?.bucketIndex);

      if (!Number.isInteger(monthIndex)) {
        return acc;
      }

      acc[monthIndex] = (acc[monthIndex] || 0) + Number(item?.amount || 0);

      return acc;
    }, {});

    const maxExpenseValue = Math.max(...Object.values(monthlyTotals), 0);

    if (maxExpenseValue <= 0) {
      return {
        roundedMax: 10000,
        tickAmount: 1,
      };
    }

    const bufferedMax = maxExpenseValue * 1.1;

    const roughStep = bufferedMax / 6;

    const magnitude = 10 ** Math.floor(Math.log10(roughStep));

    const normalizedStep = roughStep / magnitude;

    let step;

    if (normalizedStep <= 1) {
      step = magnitude;
    } else if (normalizedStep <= 2) {
      step = 2 * magnitude;
    } else if (normalizedStep <= 5) {
      step = 5 * magnitude;
    } else {
      step = 10 * magnitude;
    }

    const safeRoundedMax = Math.ceil(bufferedMax / step) * step;

    const safeTickAmount = Math.max(Math.round(safeRoundedMax / step), 1);

    return {
      roundedMax: safeRoundedMax,
      tickAmount: safeTickAmount,
    };
  }, [budgetGraphData, selectedFiscalYear]);

  const expenseOptions = {
    chart: {
      type: "bar",
      toolbar: { show: false },

      events: {
        legendClick: (_chartContext, seriesIndex) => {
          setHiddenBudgetSeries((currentState) => {
            // Series index 0 = Actual Amount
            if (seriesIndex === 0) {
              return {
                ...currentState,
                actual: !currentState.actual,
              };
            }

            // Series index 1 = Projected Amount
            if (seriesIndex === 1) {
              return {
                ...currentState,
                projected: !currentState.projected,
              };
            }

            return currentState;
          });
        },
      },

      stacked: true,
      fontFamily: "Poppins-Regular, Arial, sans-serif",
    },
    colors: isStyledBudgetPage
      ? ["#9DD9B8", "#8C8C8C"]
      : ["#54C4A7", "#C4C4C4"],
    plotOptions: {
      bar: {
        horizontal: false,
        columnWidth: "48%",
        borderRadius: 5,
        borderRadiusApplication: "end",
        borderRadiusWhenStacked: "last",
        dataLabels: {
          position: "top",
          total: {
            enabled: true,
            offsetY: -3,
            style: {
              fontSize: "12px",
              fontWeight: 600,
              color: "#000000",
            },
            // formatter: (_, config) => {
            //   const total =
            //     config?.w?.globals?.stackedSeriesTotals?.[
            //       config?.dataPointIndex
            //     ] || 0;
            //   return inrFormat(Number(total || 0));
            // },
            formatter: (_, config) => {
              const total = Number(
                config?.w?.globals?.stackedSeriesTotals?.[
                  config?.dataPointIndex
                ] || 0,
              );

              if (total <= 0) {
                return "";
              }

              return inrFormat(total);
            },
          },
        },
      },
    },
    dataLabels: {
      enabled: false,
    },

    yaxis: {
      min: 0,
      max: roundedMax,
      title: { text: "Amount In Lakhs (INR)" },
      tickAmount,
      labels: {
        formatter: (val) => `${val / 10000}`,
      },
    },
    fill: {
      opacity: 1,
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
    //   legend: {
    //   show: true,
    //   position: "top",

    //   // ApexCharts ka default series hide/show band karo.
    //   // Hum custom state se graph switch kar rahe hain.
    //   onItemClick: {
    //     toggleDataSeries: false,
    //   },
    // },
    legend: {
      show: true,
      position: "top",
      onItemClick: {
        toggleDataSeries: false,
      },

      labels: {
        colors: [
          // Actual legend text
          hiddenBudgetSeries.actual ? "#D5D5D5" : "#4B4B4B",

          // Projected legend text
          hiddenBudgetSeries.projected ? "#D5D5D5" : "#4B4B4B",
        ],
      },

      markers: {
        fillColors: [
          // Actual marker
          hiddenBudgetSeries.actual ? "#E1F5EF" : "#9DD9B8",

          // Projected marker
          hiddenBudgetSeries.projected ? "#E2E2E2" : "#8C8C8C",
        ],
      },
    },
    tooltip: {
      enabled: true,
      shared: true,
      intersect: false,
      inverseOrder: true,
      y: {
        formatter: (value) => `INR ${inrFormat(Number(value || 0))}`,
      },
    },
  };

  const totalUtilised =
    budgetBar?.[selectedFiscalYear]?.utilisedBudget?.reduce(
      (acc, val) => acc + val,
      0,
    ) || 0;

  const selectedFYActualAmount = useMemo(
    () =>
      sumBudgetAmounts(
        (hrFinance || []).filter(
          (item) => getFinancialYearLabel(item?.dueDate) === selectedFiscalYear,
        ),
      ),
    [hrFinance, selectedFiscalYear],
  );

  const selectedFYProjectedAmount = useMemo(
    () =>
      (hrFinance || []).reduce((acc, item) => {
        if (getFinancialYearLabel(item?.dueDate) !== selectedFiscalYear) {
          return acc;
        }

        const projectedAmount =
          normalizeAmount(item?.projectedAmount) ||
          (department?.name?.toLowerCase() === "cafe"
            ? sumParticularAmounts(item?.particulars) ||
              sumParticularAmounts(item?.finance?.particulars)
            : 0);

        return acc + projectedAmount;
      }, 0),
    [hrFinance, selectedFiscalYear, department?.name],
  );

  const navigate = useNavigate();
  const budgetSummaryMonth = dayjs(budgetDateRange?.startDate).isValid()
    ? dayjs(budgetDateRange.startDate).format("MMMM YYYY")
    : "Selected Month";
  const budgetSummaryCards = useMemo(() => {
    const rangeStart = dayjs(budgetDateRange?.startDate).startOf("day");
    const rangeEnd = dayjs(budgetDateRange?.endDate).endOf("day");
    const monthBudgets = (hrFinance || []).filter((item) => {
      if (item?.isDeleted) return false;
      const dueDate = dayjs(item?.dueDate);
      return (
        dueDate.isValid() &&
        (!rangeStart.isValid() || !dueDate.isBefore(rangeStart)) &&
        (!rangeEnd.isValid() || !dueDate.isAfter(rangeEnd))
      );
    });
    const approvedCount = monthBudgets.filter(
      (item) => String(item?.status || "").trim().toLowerCase() === "approved",
    ).length;
    const pendingCount = monthBudgets.filter((item) =>
      String(item?.status || "").trim().toLowerCase().includes("pending"),
    ).length;

    return [
      {
        id: "total-budget-items",
        label: "Total Item",
        value: monthBudgets.length,
        subtitle: `Budget Items In ${budgetSummaryMonth}`,
        icon: DescriptionOutlined,
        color: "#1E3D73",
        iconBackground: "#eaf0ff",
      },
      {
        id: "approved-budget-items",
        label: "Total Approved Item",
        value: approvedCount,
        subtitle: `Approved In ${budgetSummaryMonth}`,
        icon: CheckCircleOutline,
        color: "#1E3D73",
        iconBackground: "#eaf0ff",
        // color: "#17803D",
        // iconBackground: "#e8f7ea",
      },
      {
        id: "pending-budget-items",
        label: "Total Pending Item",
        value: pendingCount,
        subtitle: `Pending In ${budgetSummaryMonth}`,
        icon: PendingActionsOutlined,
        color: "#1E3D73",
        iconBackground: "#eaf0ff",
        // color: "#d97706",
        // iconBackground: "#fff5dc",
      },
    ];
  }, [hrFinance, budgetDateRange, budgetSummaryMonth]);
  // BUDGET NEW END

  return (
    <div className="flex w-full min-w-0 max-w-full flex-col gap-8">
      <SummaryCards cards={budgetSummaryCards} columns={3} className="mt-6" />
      {isHrLoading ? (
        <WidgetSection border title={`BIZ Nest ${department?.name?.toUpperCase()} DEPARTMENT EXPENSE`}>
          <SalesDashboardChartSkeleton title="Department Expense" />
        </WidgetSection>
      ) : <FyBarGraph
        data={budgetGraphData}
        dateKey="dueDate"
        valueKey="amount"
        chartOptions={expenseOptions}
        graphTitle={`BIZ Nest ${department?.name?.toUpperCase()} DEPARTMENT EXPENSE`}
        //titleAmount={`INR ${inrFormat(selectedFYActualAmount || 0)}`}
        selectedFY={selectedFiscalYear}
        onSelectedFYChange={setSelectedFiscalYear}
        includePointMeta
        tooltipValueMode="meta"
        disableHoverCrosshair
        TitleAmountGreen={`INR ${formatBudgetAmount(selectedFYActualAmount)}`}
        TitleAmountTotal={`INR ${inrFormat(selectedFYProjectedAmount || 0)}`}
        greenTitle="Actual"
        totalTitle="Projected"
        summaryChipVariant="budget"
        borderColor={isStyledBudgetPage ? "#e5ebf3" : undefined}
        bodyBorderColor={isStyledBudgetPage ? "#e5ebf3" : undefined}
        headerStyle={isStyledBudgetPage ? {
          boxSizing: "border-box",
          width: "calc(100% + 24px)",
          minHeight: "66px",
          marginLeft: "-12px",
          marginRight: "-12px",
          padding: "0 24px",
          border: "0",
          borderBottom: "1px solid #e5ebf3",
          borderRadius: "0",
          background: "#fff",
        } : undefined}
        bodyStyle={isStyledBudgetPage ? {
          border: 0,
          borderTop: 0,
          borderRadius: 0,
        } : undefined}
        containerStyle={isStyledBudgetPage ? {
          boxSizing: "border-box",
          padding: "12px",
          border: "1px solid #e5e7eb",
          borderRadius: "16px",
          background: "#fff",
          boxShadow: "0 3px 10px rgba(30, 61, 115, 0.09)",
        } : undefined}
        titleClassName={isStyledBudgetPage ? "!text-left !text-title" : ""}
      />}

      <AllocatedBudget
        isLoading={isHrLoading}
        financialData={financialData}
        sortRowsByCreatedAt
        noInvoice={false}
        enableActionMenu
        filterApprovedAndPendingOnly
        newTitle="BIZ Nest EXPENSE DETAILS"
        exportData
        searchAlignment={isStyledBudgetPage ? "left" : "right"}
        exportButtonVariant={isStyledBudgetPage ? "light" : "primary"}
        tableCardHeader={isStyledBudgetPage}
        tableContainerClassName={
          isStyledBudgetPage
            ? "meeting-reports-table book-meetings-table budget-toolbar-single-line"
            : ""
        }
        tableFilterOptions={
          isStyledBudgetPage
            ? ["All", "Approved", "Pending", "Projected", "Actual"]
            : []
        }
        onRequestBudget={
          canRequestBudget ? () => setOpenModal(true) : undefined
        }
        onDateRangeChange={setBudgetDateRange}
      />
      <CommonManageModal
        title={isFinanceEntityRoute ? `Request Budget ${isFinanceDtc ? "Dempo" : "Mustaro"}` : "Request Budget"}
        open={openModal}
        onClose={() => setOpenModal(false)}
        onReset={reset}
        formId="request-budget-form"
        mode="edit"
        headerIcon={MdAttachMoney}
        sectionIcon={MdAttachMoney}
        formSectionTitle="Budget Information"
        submitLabel="Submit"
        submitIcon={MdSave}
        submitDisabled={requestBudgetPending}
        submitLoading={requestBudgetPending}
      >
        <RequestBudgetForm
          formId="request-budget-form"
          control={control}
          handleSubmit={handleSubmit}
          onSubmit={onSubmit}
          isFinanceEntityRoute={isFinanceEntityRoute}
          isFinanceBudgetPage={isFinanceBudgetPage}
          isFinanceDtc={isFinanceDtc}
          isHrLoading={isFinanceDtc ? dempoTypesLoading : isHrLoading}
          hrFinance={hrFinance}
          expenseTypeOptions={isFinanceDtc ? getDempoBudgetExpenseTypes(dempoBudgets) : undefined}
          vendorsLoading={vendorsLoading}
          departmentVendors={departmentVendors}
          locationsLoading={locationsLoading}
          uniqueBuildings={uniqueBuildings}
          filteredUnits={filteredUnits}
          units={units}
          selectedBuilding={selectedBuilding}
          twoColumnLayout
          showInlineSubmit={false}
        />
      </CommonManageModal>
    </div>
  );
};

export default BudgetPage;
