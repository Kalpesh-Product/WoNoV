import { useFinanceNavigate as useNavigate } from "../financeDashboard1";
import { useMemo, useState } from "react";
import { useLocation } from "react-router-dom";
import BarGraph from "../../../../components/graphs/BarGraph";
import WidgetTable from "../../../../components/Tables/WidgetTable";
import MuiModal from "../../../../components/MuiModal";
import WidgetSection from "../../../../components/WidgetSection";
import { inrFormat } from "../../../../utils/currencyFormat";
import { MdOutlineRemoveRedEye } from "react-icons/md";
import DetalisFormatted from "../../../../components/DetalisFormatted";
import dayjs from "dayjs";
import YearlyGraph from "../../../../components/graphs/YearlyGraph";
import useAxiosPrivate from "../../../../hooks/useAxiosPrivate";
import { useQuery } from "@tanstack/react-query";
import FinanceLoadingSkeleton from "../FinanceLoadingSkeleton";
import { isDayPassRevenue } from "../../../../utils/dayPassRevenue";
import {
  filterBillingRows,
  filterBudgetRowsByEntity,
  filterFinanceRevenue,
  getFinanceEntity,
} from "../../../../utils/billingBuildingFilter";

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

const MonthlyProfitLoss = ({
  routeBase = "/app/dashboard/finance-dashboard",
  departmentBudgetRoute = "/app/dashboard/finance-dashboard/mix-bag/department-wise-budget",
}) => {
  const axios = useAxiosPrivate();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const entity = getFinanceEntity(pathname);
  const isInvestorDashboard = routeBase.includes("/investor-dashboard");

  //-----------------API-----------------//
  const { data: revenueExpenseData = [], isLoading: isRevenueExpenseLoading } =
    useQuery({
      queryKey: ["revenueExpenseData", entity || "overall"],
    select: (rows) => rows || [],
      queryFn: async () => {
        try {
          const response = await axios.get("/api/finance/income-expense");
          return Array.isArray(response.data?.response)
            ? response.data.response
            : [];
        } catch (error) {
          console.error(error);
        }
      },
    });

  const { data: budgetData = [], isLoading: isBudgetDataLoading } = useQuery({
    queryKey: ["budgetData", "profit-loss", entity || "overall"],
    select: (rows) => rows || [],
    queryFn: async () => {
      try {
        const response = await axios.get(
          "/api/budget/company-budget",
          entity ? {} : { params: { view: "profit-loss" } },
        );
        return Array.isArray(response.data?.allBudgets)
          ? response.data.allBudgets
          : [];
      } catch (error) {
        console.error(error);
      }
    },
    staleTime: 5 * 60 * 1000,
    refetchOnWindowFocus: false,
  });

  const { data: financeUnits = [] } = useQuery({
    queryKey: ["financeBudgetUnits", entity || "overall"],
    enabled: Boolean(entity),
    queryFn: async () => {
      const response = await axios.get("/api/company/fetch-units");
      return Array.isArray(response.data) ? response.data : [];
    },
  });

  const entityBudgetData = useMemo(
    () => (entity
      ? filterBudgetRowsByEntity(budgetData, entity, financeUnits)
      : budgetData),
    [budgetData, entity, financeUnits],
  );

  const { data: simpleRevenue = [], isLoading: isSimpleRevenueLoading } =
    useQuery({
      queryKey: ["simpleRevenue", entity || "overall"],
      select: (revenue) => filterFinanceRevenue(revenue || {}, entity),
      queryFn: async () => {
        try {
          const response = await axios.get(
            "/api/sales/simple-consolidated-revenue",
          );
          return response.data;
        } catch (error) {
          console.error(error);
        }
      },
    });
  //-----------------API-----------------//

  //-----------------------------------------------------Graph------------------------------------------------------//

  const [viewModalOpen, setViewModalOpen] = useState(false);
  const [viewDetails, setViewDetails] = useState(null);
  const currentFiscalYearLabel = useMemo(() => {
    const today = dayjs();
    const startYear = today.month() >= 3 ? today.year() : today.year() - 1;

    return `FY ${startYear}-${String(startYear + 1).slice(-2)}`;
  }, []);

  const [selectedFY, setSelectedFY] = useState(currentFiscalYearLabel);

  const handleYearChange = (fiscalYear) => {
    setSelectedFY(fiscalYear);
  };

  const excludedMonths = ["Jan-24", "Feb-24", "Mar-24"];
  const monthWiseExpenses = {};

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

  //-------INCOME-------//
  const monthWiseIncome = {};

  const incomeSources = useMemo(() => {
    if (!simpleRevenue) return [];
    const flatten = [];

    simpleRevenue.meetingRevenue?.forEach((item) => {
      const isDayPass = isDayPassRevenue(item);
      const isPaymentReceived =
        getNormalizedPaymentStatus(item.status) === "paid";

      flatten.push({
        revenue: getNumericAmount(item.taxable),
        date: item.date,
        normalizedStatus:
          isMeetingFinancePaid(item) && (!isDayPass || isPaymentReceived)
            ? "paid"
            : "unpaid",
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
        revenue: getVirtualOfficeReportingAmount(item),
        date: item.rentDate,
        normalizedStatus: getNormalizedPaymentStatus(
          item.rentStatus ?? item.status,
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
  const testExpense = Array.isArray(entityBudgetData) ? entityBudgetData : [];
  const testIncome = revenueExpenseData.filter((item) => item.income);
  const testUnits = revenueExpenseData
    .filter((item) => item.units)
    .flatMap((item) => item.units);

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

  // Process each income item
  incomeSources.forEach((income) => {
    const rawDate = income.date;

    if (!rawDate || !dayjs(rawDate).isValid()) return;

    const monthKey = dayjs(rawDate).format("MMM-YY");

    // Skip excluded months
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

  // Convert to array and sort
  const transformedIncomes = Object.values(monthWiseIncome).sort((a, b) =>
    dayjs(a.month, "MMM-YY").isAfter(dayjs(b.month, "MMM-YY")) ? 1 : -1,
  );

  const incomeMap = {};
  transformedIncomes.forEach((item) => {
    incomeMap[item.month] = item.actualIncome;
  });

  const incomeData = Object.entries(yearCategories).map(
    ([fiscalYear, months]) => ({
      name: "Income",
      group: fiscalYear,
      data: months.map((month) => (incomeMap ? incomeMap[month] || 0 : 0)),
    }),
  );

  const lastMonthRawIncome = incomeData.filter(
    (item) => item.group === selectedFY,
  );
  const lastMonthDataIncome = lastMonthRawIncome.map(
    (item) => item.data[item.data.length - 1],
  );

  //-------INCOME-------//

  //------------------Expensedata----------------------//
  const totalSqft = testUnits.reduce((sum, item) => (item.sqft || 0) + sum, 0);
  const totalExpense = testExpense.reduce(
    (sum, item) => (item.actualAmount || 0) + sum,
    0,
  );
  const totalIncomeAmount = testIncome.reduce((grandTotal, item, index) => {
    const incomeSources = item.income || {};

    const incomeValues = Object.values(incomeSources);

    const allRevenues = incomeValues.flat();

    const sourceTotals = allRevenues.reduce((sum, revenueItem, i) => {
      const value = revenueItem.taxableAmount ?? revenueItem.revenue ?? 0;
      return sum + value;
    }, 0);

    return grandTotal + sourceTotals;
  }, 0);
  testExpense.forEach((exp) => {
    const monthKey = dayjs(exp.dueDate).format("MMM-YY"); // e.g., "Apr-24"

    // Skip excluded months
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

  const sortedExpenses = transformedExpenses
    .filter((e) => e.month && dayjs(e.month, "MMM-YY").isValid())
    .sort((a, b) =>
      dayjs(a.month, "MMM-YY").isAfter(dayjs(b.month, "MMM-YY")) ? 1 : -1,
    );

  // Build map of month => actualExpense so it matches the
  // Department Wise Budget table's Actual Amount total.
  const expenseMap = {};
  sortedExpenses.forEach((item) => {
    expenseMap[item.month] = item.actualExpense;
  });

  // Generate expenseData for all fiscal years defined in `yearCategories`
  const expenseData = Object.entries(yearCategories).map(
    ([fiscalYear, months]) => ({
      name: "Expense",
      group: fiscalYear,
      data: months.map((month) => (expenseMap ? expenseMap[month] || 0 : 0)),
    }),
  );
  //------------------Expensedata----------------------//

  const currentIncomeSeries = incomeData.find(
    (item) => item.group === selectedFY,
  );
  const currentExpenseSeries = expenseData.find(
    (item) => item.group === selectedFY,
  );

  //-----------------------------------------------------Graph------------------------------------------------------//
  //-----------------------------------------------------Table columns/Data------------------------------------------------------//
  const monthlyProfitLossColumns = [
    { field: "id", headerName: "Sr No", width: 100 },
    { field: "month", headerName: "Month", flex: 1 },
    {
      field: "income",
      headerName: "Income (INR)",
      flex: 1,
      ...(isInvestorDashboard
        ? {}
        : {
            cellRenderer: (params) => (
              <span
                role="button"
                onClick={() =>
                  navigate({
                    pathname: `${routeBase}/monthly-profit-loss/income-details`,
                    search: `?${new URLSearchParams({ month: params.data.month })}`,
                  })
                }
                className="text-primary underline cursor-pointer"
              >
                {params.value}
              </span>
            ),
          }),
    },
    {
      field: "expense",
      headerName: "Expense (INR)",
      flex: 1,
      ...(isInvestorDashboard
        ? {}
        : {
            cellRenderer: (params) => (
              <span
                role="button"
                onClick={() => navigate(departmentBudgetRoute)}
                className="text-primary underline cursor-pointer"
              >
                {params.value}
              </span>
            ),
          }),
    },
    { field: "pnl", headerName: "P&L (INR)", flex: 1 },
    // {
    //   field: "actions",
    //   headerName: "Actions",
    //   cellRenderer: (params) => (
    //     <>
    //       <div className="p-2 mb-2 flex gap-2">
    //         <span
    //           className="text-subtitle cursor-pointer"
    //           onClick={() => handleViewModal(params.data)}
    //         >
    //           <MdOutlineRemoveRedEye />
    //         </span>
    //       </div>
    //     </>
    //   ),
    // },
  ];

  const handleViewModal = (rowData) => {
    setViewDetails(rowData);
    setViewModalOpen(true);
  };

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
      toolbar: { show: false },
      fontFamily: "Poppins-Regular",
    },
    colors: ["#9DD9B8", "#FF7F7F"], // Green for income, Red for expense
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
    xaxis: {
      crosshairs: {
        show: false,
      },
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
      theme: "light",
      shared: false,
      intersect: true,
      style: { fontSize: "12px", fontFamily: "Poppins-Regular" },
      y: {
        formatter: (value) => `INR ${inrFormat(value)}`,
      },
    },
  };

  //-----------------------------------------------------Table columns/Data------------------------------------------------------//
  // const monthlyProfitLossData = yearCategories["FY 2025-26"].map(
  //   (month, index) => {
  //     const income = incomeMap[month] || 0;
  //     const expense = expenseMap[month] || 0;
  //     const pnl = income - expense;

  //     return {
  //       id: index + 1,
  //       month,
  //       income: inrFormat(income),
  //       expense: inrFormat(expense),
  //       pnl: inrFormat(pnl),
  //     };
  //   }
  // );
  // const totalPnL = monthlyProfitLossData.reduce((sum, item) => {
  //   const numericalPnL = parseInt(item.pnl?.replace(/,/g, ""), 10) || 0;

  //   return sum + numericalPnL;
  // }, 0);

  const selectedFYMonths = yearCategories[selectedFY] || [];

  const selectedFYIncome = selectedFYMonths.reduce(
    (sum, month) => sum + (incomeMap[month] || 0),
    0,
  );

  const selectedFYExpense = selectedFYMonths.reduce(
    (sum, month) => sum + (expenseMap[month] || 0),
    0,
  );

  const monthlyProfitLossData = selectedFYMonths.map((month, index) => {
    const income = incomeMap[month] || 0;
    const expense = expenseMap[month] || 0;
    const pnl = income - expense;

    return {
      id: index + 1,
      month,
      income: inrFormat(income),
      expense: inrFormat(expense),
      pnl: inrFormat(pnl),
    };
  });

  const totalPnL = selectedFYIncome - selectedFYExpense;

  //-----------------------------------------------------Table columns/Data------------------------------------------------------//
  const techWidgets = [
    {
      layout: 1,
      widgets: [
        <YearlyGraph
          data={incomeExpenseData}
          options={incomeExpenseOptions}
          chartId={"bargraph-finance-income"}
          title={
            isInvestorDashboard
              ? `BIZNest FINANCE INCOME V/S EXPENSE - ${selectedFY}`
              : "BIZNest FINANCE INCOME V/S EXPENSE"
          }
          TitleAmountGreen={`INR ${inrFormat(selectedFYIncome)}`}
          TitleAmountRed={`INR ${inrFormat(selectedFYExpense)}`}
          greenTitle="INCOME"
          redTitle="EXPENSE"
          summaryChipVariant="budget"
          onYearChange={handleYearChange}
          currentYear={selectedFY}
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
        />,
      ],
    },
  ];
  if (
    isRevenueExpenseLoading ||
    isBudgetDataLoading ||
    isSimpleRevenueLoading
  ) {
    return <FinanceLoadingSkeleton variant="page" />;
  }

  return (
    <div className="flex flex-col gap-4 p-4">
      {techWidgets.map((section, index) => (
        <WidgetSection key={index} layout={section?.layout} padding>
          {section?.widgets}
        </WidgetSection>
      ))}

      <div>
        {monthlyProfitLossData.length > 0 ? (
          <WidgetTable
            data={monthlyProfitLossData}
            columns={monthlyProfitLossColumns}
            tableTitle="BIZ NEST MONTHLY PROFIT & LOSS"
            titleAmountOverride=""
            titleAmountGreen={`INR ${inrFormat(selectedFYIncome)}`}
            titleAmountRed={`INR ${inrFormat(selectedFYExpense)}`}
            titleAmountTotal={`INR ${inrFormat(totalPnL)}`}
            greenTitle="INCOME"
            redTitle="EXPENSE"
            totalTitle="P&L"
            summaryChipVariant="budget"
            standardTableStyle
            titleDivider
            titleClassName="!text-title"
            searchAlignment="left"
            exportButtonVariant="light"
            exportData={!isInvestorDashboard}
            formatDate={false}
            totalKey="pnl"
          />
        ) : (
          <WidgetSection title="Monthly P&L">
            <p className="text-center text-gray-500 py-8">
              {`No data available for ${selectedFY}`}
            </p>
          </WidgetSection>
        )}
      </div>
      {viewDetails && (
        <MuiModal
          open={viewModalOpen}
          onClose={() => setViewModalOpen(false)}
          title="Tax Payment Detail"
        >
          <div className="space-y-3">
            <DetalisFormatted title="Month" detail={viewDetails.month} />
            <DetalisFormatted
              title="Income"
              detail={`INR ${Number(
                viewDetails.income.replace(/,/g, ""),
              ).toLocaleString("en-IN")}`}
            />
            <DetalisFormatted
              title="Expense"
              detail={`INR ${Number(
                viewDetails.expense.replace(/,/g, ""),
              ).toLocaleString("en-IN")}`}
            />
            <DetalisFormatted
              title="P&L"
              detail={`INR ${Number(
                viewDetails.pnl.replace(/,/g, ""),
              ).toLocaleString("en-IN")}`}
            />
          </div>
        </MuiModal>
      )}
    </div>
  );
};

export default MonthlyProfitLoss;
