import AgTable from "../../../components/AgTable";
import { toast } from "sonner";
import { MdOutlineRemoveRedEye } from "react-icons/md";
import ThreeDotMenu from "../../../components/ThreeDotMenu";
import MuiModal from "../../../components/MuiModal";
import InvestorDashboard from "../InvestorDashboard/InvestorDashboard";
import FyBarGraphPercentage from "../../../components/graphs/FyBarGraphPercentage";
import NormalBarGraph from "../../../components/graphs/NormalBarGraph";
import LeadsLayout from "../SalesDashboard/ViewClients/LeadsLayout";
import { useCurrency } from "../../../context/CurrencyContext";
import { TextField } from "@mui/material";
import FinanceLoadingSkeleton from "./FinanceLoadingSkeleton";
import { Menu } from "@mui/material";
import FinanceDashboard1Summary from "./FinanceDashboard1Summary";
import { MdCalendarMonth, MdKeyboardArrowDown } from "react-icons/md";
import {
  FiChevronRight,
  FiGrid,
  FiFileText,
  FiUploadCloud,
  FiUsers,
  FiTrendingUp,
  FiDatabase,
  FiSettings,
  FiCreditCard,
  FiX,
} from "react-icons/fi";
import { FaChartSimple } from "react-icons/fa6";
import financeBanner from "../../../assets/finance-dashboard-banner-new.png";
import {
  MdFormatListBulleted,
  MdOutlineMiscellaneousServices,
  MdShoppingBag,
} from "react-icons/md";
import { SiCashapp, SiGoogleadsense } from "react-icons/si";
import WidgetSection from "../../../components/WidgetSection";
import FinanceCard from "../../../components/FinanceCard";
import PieChartMui from "../../../components/graphs/PieChartMui";
import DonutChart from "../../../components/graphs/DonutChart";
import MuiTable from "../../../components/Tables/MuiTable";
import {
  Navigate,
  useLocation,
  useNavigate as useRouterNavigate,
} from "react-router-dom";
import { startTransition, useCallback, useEffect, useMemo, useState } from "react";
import YearlyGraph from "../../../components/graphs/YearlyGraph";
import useAxiosPrivate from "../../../hooks/useAxiosPrivate";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import dayjs from "dayjs";
import { inrFormat } from "../../../utils/currencyFormat";
import { isDayPassRevenue } from "../../../utils/dayPassRevenue";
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
import DetalisFormatted from "../../../components/DetalisFormatted";
import { filterBillingRows, getFinanceEntity } from "../../../utils/billingBuildingFilter.js";

export function useFinanceNavigate() {
  const navigate = useRouterNavigate();
  const { pathname } = useLocation();
  return useCallback(
    (to, options) => {
      const entityMatch = pathname.match(
        /^\/app\/dashboard\/finance-dashboard1?\/(mustaro|dempo|stc|dtc)(?=\/|$)/,
      );
      const entity = entityMatch?.[1] || null;

      const ensureEntity = (value) => {
        if (!entity || typeof value !== "string") return value;
        // Only inject entity for the new finance-dashboard route structure.
        const match = value.match(/^(\/app\/dashboard\/finance-dashboard)(\/.*|$)/);
        if (!match) return value;
        const base = match[1];
        const rest = match[2] || "";
        if (/^\/(mustaro|dempo|stc|dtc)(?=\/|$)/.test(rest)) return value;
        // Don't inject into finance-dashboard1 (not restructured).
        if (base.endsWith("finance-dashboard1")) return value;
        return `${base}/${entity}${rest}`;
      };

      const mapPath = (value) => {
        if (typeof value !== "string") return value;
        let next = value;
        if (pathname.startsWith("/app/dashboard/finance-dashboard1")) {
          next = next.replace(
            /^\/app\/dashboard\/finance-dashboard(?=\/|$)/,
            "/app/dashboard/finance-dashboard1",
          );
        }
        return ensureEntity(next);
      };

      const target =
        typeof to === "string"
          ? mapPath(to)
          : to && typeof to === "object"
            ? { ...to, pathname: mapPath(to.pathname) }
            : to;
      return navigate(target, options);
    },
    [navigate, pathname],
  );
}

const FinanceDashboardMenu = ({ cards, sections, itemMeta }) => {
  const navigate = useFinanceNavigate();
  const [anchor, setAnchor] = useState(null);
  const [activeCardTitle, setActiveCardTitle] = useState(null);
  const activeCard =
    cards.find((card) => card.title === activeCardTitle) || cards[0];

  const navigateFromMenu = useCallback(
    (route) => {
      setAnchor(null);
      startTransition(() => {
        navigate(route);
      });
    },
    [navigate],
  );

  return (
    <>
      <Menu
        anchorEl={anchor}
        open={Boolean(anchor)}
        onClose={() => setAnchor(null)}
        keepMounted
        transitionDuration={{ enter: 100, exit: 120 }}
        anchorOrigin={{ vertical: "bottom", horizontal: "left" }}
        transformOrigin={{ vertical: "top", horizontal: "left" }}
        slotProps={{
          paper: {
            sx: {
              width: { xs: "calc(100vw - 24px)", sm: 680 },
              maxWidth: "calc(100vw - 24px)",
              borderRadius: 2,
              border: "1px solid #e0e8f5",
              mt: 1,
            },
          },
        }}
      >
        <div className="relative grid grid-cols-1 sm:grid-cols-[220px_minmax(0,1fr)]">
          <button
            type="button"
            aria-label="Close menu"
            onClick={() => setAnchor(null)}
            className="absolute -right-2 -top-2 z-10 flex h-7 w-9 items-center justify-center rounded-tr-[7px] bg-transparent text-[#1E3D73] transition hover:bg-[#ff0000b3] hover:text-white focus:outline-none focus:ring-2 focus:ring-inset focus:ring-[#1E3D73]/70"
          >
            <FiX size={14} strokeWidth={1.8} />
          </button>
          <div className="border-b border-[#e2eaf5] bg-[#f8fbff] p-2 sm:border-b-0 sm:border-r">
            {cards.map((card) => (
              <button
                key={card.title}
                type="button"
                onClick={() => setActiveCardTitle(card.title)}
                className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left font-pmedium text-sm text-[#1E3D73] transition ${activeCard?.title === card.title ? "bg-[#e7f1ff]" : "hover:bg-[#eef5ff]"}`}
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#e8f1ff] text-lg">
                  {card.icon}
                </span>
                <span className="min-w-0 flex-1 truncate">{card.title}</span>
                <FiChevronRight className="shrink-0" size={17} />
              </button>
            ))}
          </div>
          <div className="min-h-[260px] p-4 sm:p-5">
            {activeCard && (
              <>
                {activeCard.title === "Mix-Bag" ? (
                  <button
                    type="button"
                    onClick={() => navigateFromMenu(activeCard.route)}
                    className="mb-3 block w-full rounded-xl text-left transition hover:ring-1 hover:ring-[#d8e5f7] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b8d2f5]"
                    aria-label="Open Finance Mix Bag"
                  >
                    <div className="flex items-center gap-3 rounded-xl bg-[#f4f8ff] p-3">
                      <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#e3efff] text-xl text-[#1E3D73]">
                        {activeCard.icon}
                      </span>
                      <div>
                        <p className="font-psemibold text-base text-[#1E3D73]">
                          {activeCard.title}
                        </p>
                        <p className="text-xs text-[#7084a4]">
                          Open mix-bag modules
                        </p>
                      </div>
                    </div>
                  </button>
                ) : (
                  <div className="mb-3 flex items-center gap-3 rounded-xl bg-[#f4f8ff] p-3">
                    <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#e3efff] text-xl text-[#1E3D73]">
                      {activeCard.icon}
                    </span>
                    <div>
                      <p className="font-psemibold text-base text-[#1E3D73]">
                        {activeCard.title}
                      </p>
                      <p className="text-xs text-[#7084a4]">
                        Open {activeCard.title.toLowerCase()} modules
                      </p>
                    </div>
                  </div>
                )}
                <div className="max-h-[340px] divide-y divide-[#edf1f7] overflow-y-auto pr-1">
                  {(sections[activeCard.title] || []).map(([label, route]) => {
                    const meta = itemMeta[label] || {
                      icon: <FaChartSimple />,
                      description: "Open this module",
                    };

                    return (
                      <button
                        key={route}
                        type="button"
                        onClick={() => navigateFromMenu(route)}
                        className="flex w-full items-center gap-3 rounded-lg px-2 py-3 text-left text-[#294a7d] hover:bg-[#f7faff]"
                      >
                        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#edf4ff] text-[#1E3D73]">
                          {meta.icon}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block font-pmedium text-[15px] leading-tight">
                            {label}
                          </span>
                          <span className="mt-1 block text-xs leading-tight text-[#7b8eac]">
                            {meta.description}
                          </span>
                        </span>
                        <FiChevronRight size={17} />
                      </button>
                    );
                  })}
                </div>
              </>
            )}
          </div>
        </div>
      </Menu>
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={Boolean(anchor)}
        onClick={(event) => setAnchor(event.currentTarget)}
        className="group relative inline-flex shrink-0 items-center gap-2 rounded-xl border border-[#C8DCFA] bg-[#EEF5FF] px-3 py-2 font-pmedium text-xs text-[#123B82] shadow-sm focus-visible:outline-none sm:text-sm"
      >
        <FiGrid className="text-lg sm:text-xl" aria-hidden="true" />
        <span>Menu</span>
        <MdKeyboardArrowDown className="text-lg" aria-hidden="true" />
      </button>
    </>
  );
};

const PayoutDetail = ({ detail, ...props }) => {
  const isMissing =
    detail == null ||
    (typeof detail === "string" &&
      ["", "-", "--", "\u2013", "\u2014"].includes(detail.trim()));
  return <DetalisFormatted {...props} detail={isMissing ? "\u2014" : detail} />;
};

const fiscalYearLabel = (date) => {
  const value = dayjs(date);
  const startYear = value.month() >= 3 ? value.year() : value.year() - 1;
  return `FY ${startYear}-${String(startYear + 1).slice(-2)}`;
};

const fiscalMonthIndex = (date) => {
  const month = dayjs(date).month();
  return month >= 3 ? month - 3 : month + 9;
};

const APPRECIATION_BASE_VALUATION = 60_000_000;
const APPRECIATION_MONTHLY_INCREMENT = 700_000;
const APPRECIATION_PROJECTION_START_INDEX = 5;
const INVESTOR_HARDCODED_DESKS = 750;
const INVESTOR_PROJECTED_INCOME_UPLIFT_BY_FISCAL_MONTH = {
  10: 1_500_000,
  11: 1_500_000,
};
const INVESTOR_PROJECTED_EXPENSE_UPLIFT_BY_FISCAL_MONTH = {
  10: 750_000,
  11: 750_000,
};
const getInvestorProjectedMonthValue = (average, monthIndex, upliftByMonth) =>
  average + (upliftByMonth[monthIndex] || 0);
const INVESTOR_INVENTORY_OCCUPANCY_DATA = [
  {
    name: "Apr-26",
    occupied: 627,
    remaining: 123,
    total: 750,
    isUpcoming: false,
  },
  {
    name: "May-26",
    occupied: 634,
    remaining: 116,
    total: 750,
    isUpcoming: false,
  },
  {
    name: "Jun-26",
    occupied: 626,
    remaining: 124,
    total: 750,
    isUpcoming: false,
  },
  {
    name: "Jul-26",
    occupied: 624,
    remaining: 126,
    total: 750,
    isUpcoming: false,
  },
  {
    name: "Aug-26",
    occupied: 690,
    remaining: 60,
    total: 750,
    isUpcoming: false,
  },
  {
    name: "Sep-26",
    occupied: 640,
    remaining: 110,
    total: 750,
    isUpcoming: false,
  },
  {
    name: "Oct-26",
    occupied: 640,
    remaining: 110,
    total: 750,
    isUpcoming: true,
  },
  {
    name: "Nov-26",
    occupied: 640,
    remaining: 110,
    total: 750,
    isUpcoming: true,
  },
  {
    name: "Dec-26",
    occupied: 640,
    remaining: 110,
    total: 750,
    isUpcoming: true,
  },
  {
    name: "Jan-27",
    occupied: 640,
    remaining: 110,
    total: 750,
    isUpcoming: true,
  },
  {
    name: "Feb-27",
    occupied: 900,
    remaining: 100,
    total: 1000,
    isUpcoming: true,
  },
  {
    name: "Mar-27",
    occupied: 900,
    remaining: 100,
    total: 1000,
    isUpcoming: true,
  },
];
// Project October-January from the six hardcoded actual months.
const completedInventoryMonths = INVESTOR_INVENTORY_OCCUPANCY_DATA.filter(
  (item) => !item.isUpcoming,
);
const projectedOccupiedDesks = Math.round(
  completedInventoryMonths.reduce((sum, item) => sum + item.occupied, 0) /
    completedInventoryMonths.length,
);
INVESTOR_INVENTORY_OCCUPANCY_DATA.forEach((item, index) => {
  if (index >= 6 && index <= 9) {
    item.occupied = projectedOccupiedDesks;
    item.remaining = item.total - projectedOccupiedDesks;
  }
});
const formatGraphAmount = (amount, currency, convert, options = {}) =>
  new Intl.NumberFormat("en-IN", {
    ...options,
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(Math.trunc(convert(amount)));

const INVESTOR_CURRENCY_SYMBOLS = {
  INR: "₹",
  USD: "$",
};

const AED_TOOLTIP_SYMBOL = `<span role="img" aria-label="AED" style="position:relative;display:inline-block;width:1em;height:1em;flex:0 0 1em;align-self:center;">
  <span style="position:absolute;left:0.2em;top:0.06em;width:0.7em;height:0.88em;border:0.13em solid currentColor;border-left-width:0.18em;border-radius:0 0.55em 0.55em 0;box-sizing:border-box;"></span>
  <span style="position:absolute;left:0;top:0.34em;width:1em;height:0.12em;border-radius:0.12em;background:currentColor;"></span>
  <span style="position:absolute;left:0;top:0.62em;width:1em;height:0.12em;border-radius:0.12em;background:currentColor;"></span>
</span>`;

const AedCurrencySymbol = () => (
  <span
    role="img"
    aria-label="AED"
    className="relative inline-block shrink-0 self-center"
    style={{ width: "1em", height: "1em" }}
  >
    <span
      className="absolute box-border"
      style={{
        left: "0.2em",
        top: "0.06em",
        width: "0.7em",
        height: "0.88em",
        border: "0.13em solid currentColor",
        borderLeftWidth: "0.18em",
        borderRadius: "0 0.55em 0.55em 0",
      }}
    />
    <span
      className="absolute left-0 rounded"
      style={{
        top: "0.34em",
        width: "1em",
        height: "0.12em",
        background: "currentColor",
      }}
    />
    <span
      className="absolute left-0 rounded"
      style={{
        top: "0.62em",
        width: "1em",
        height: "0.12em",
        background: "currentColor",
      }}
    />
  </span>
);

const InvestorCurrencyAmount = ({ currency, value, suffix = "" }) => (
  <span className="inline-flex items-center gap-[0.3em] whitespace-nowrap leading-none">
    {currency === "AED" ? (
      <AedCurrencySymbol />
    ) : (
      <span>{INVESTOR_CURRENCY_SYMBOLS[currency] || currency}</span>
    )}
    <span>
      {value}
      {suffix}
    </span>
  </span>
);

const formatGraphScaleAmount = (
  amount,
  convert,
  scale,
  fractionDigits,
  locale = "en-IN",
) => {
  const scaledAmount = convert(amount) / scale;
  const precision = 10 ** fractionDigits;
  const truncatedAmount = Math.trunc(scaledAmount * precision) / precision;

  return new Intl.NumberFormat(locale, {
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: fractionDigits,
  }).format(truncatedAmount);
};

const BizNestTitle = ({ children, prefix, monochrome = false }) => (
  <span className="normal-case">
    {prefix ? (
      <span
        className={`mr-1 ${monochrome ? "text-[#1E3D73]" : "text-[#1234c9]"}`}
      >
        {prefix}
      </span>
    ) : null}
    <span className={monochrome ? "text-[#1E3D73]" : "text-[#1234c9]"}>BI</span>
    <span className={monochrome ? "text-[#1E3D73]" : "text-[#e33434]"}>Z</span>
    <span className={monochrome ? "text-[#1E3D73]" : "text-[#1234c9]"}>
      {" "}
      Nest
    </span>
    {children ? (
      <span
        className={`ml-1 ${monochrome ? "text-[#1E3D73]" : "text-[#1234c9]"}`}
      >
        {children}
      </span>
    ) : null}
  </span>
);

const InvestorHeaderLogo = () => (
  <span
    aria-label="BIZNest"
    className="inline-flex shrink-0 items-baseline whitespace-nowrap leading-none text-[#2a2525]"
  >
    <span>BI</span>
    <span className="text-[#e33434]">Z</span>
    <span>
      &nbsp;N<span className="lowercase">est</span>
    </span>
  </span>
);

const InvestorBarsIcon = ({ className = "" }) => (
  <span className={`flex h-8 w-8 items-end justify-center gap-1 ${className}`}>
    <span className="h-3 w-1.5 rounded-full bg-current" />
    <span className="h-5 w-1.5 rounded-full bg-current" />
    <span className="h-7 w-1.5 rounded-full bg-current" />
  </span>
);

const InvestorAnnualMonthlyMixIncome = ({ hasPermission }) => {
  const axios = useAxiosPrivate();
  const [currentMonth, setCurrentMonth] = useState(() =>
    dayjs().format("YYYY-MM"),
  );
  useEffect(() => {
    const timer = window.setInterval(
      () => setCurrentMonth(dayjs().format("YYYY-MM")),
      60000,
    );
    return () => window.clearInterval(timer);
  }, []);
  const { currency, convert } = useCurrency();

  const formatMixIncomeTooltipAmount = (amount) => {
    const formattedValue = formatGraphAmount(amount, currency, convert);

    if (currency === "AED") {
      return `<span style="display:inline-flex;align-items:center;gap:0.3em;direction:ltr;white-space:nowrap;font-size:inherit;line-height:1;vertical-align:middle;">${AED_TOOLTIP_SYMBOL}<span style="display:inline-block;line-height:1;">${formattedValue}</span></span>`;
    }

    return `${INVESTOR_CURRENCY_SYMBOLS[currency] || currency} ${formattedValue}`;
  };

  const { data: simpleRevenue = [], isLoading } = useQuery({
    queryKey: ["finance-dashboard1-simpleRevenue"],
    queryFn: async () => {
      const response = await axios.get(
        "/api/sales/simple-consolidated-revenue",
      );
      return response.data;
    },
    enabled: hasPermission(PERMISSIONS.FINANCE1_MONTHLY_INCOME_BREAKDOWN.value),
    refetchInterval: 5 * 60 * 1000,
    refetchOnWindowFocus: true,
  });

  const paidRevenueData = useMemo(() => {
    return getFinanceIncomeRecords(simpleRevenue).filter(
      (item) => item.normalizedStatus === "paid",
    );
  }, [simpleRevenue]);

  const investorMixIncomeData = useMemo(() => {
    const today = dayjs(`${currentMonth}-01`);
    const fiscalStartYear =
      today.month() >= 3 ? today.year() : today.year() - 1;
    const fiscalStart = dayjs(`${fiscalStartYear}-04-01`).startOf("month");
    const fiscalEnd = fiscalStart.add(11, "month");
    const delayedProjectionStart = today.startOf("month").subtract(1, "month");
    const projectionStart = delayedProjectionStart.isBefore(
      fiscalStart,
      "month",
    )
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

    const historicalFiscalData = paidRevenueData.filter((item) => {
      const date = dayjs(item.date);
      return date.isValid() && date.isBefore(fiscalStart, "month");
    });

    const completedFiscalYearData = paidRevenueData.filter((item) => {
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

    // Historical fiscal years remain actual-only. The current year follows
    // Investor projection logic, while Workation stays a separate actual-only
    // vertical in every available fiscal year.
    return [
      ...historicalFiscalData,
      ...completedFiscalYearData,
      ...projectedRecords,
    ];
  }, [paidRevenueData, currentMonth]);
  if (!hasPermission(PERMISSIONS.FINANCE1_MONTHLY_INCOME_BREAKDOWN.value)) {
    return null;
  }

  const options = {};

  return isLoading ? (
    <FinanceLoadingSkeleton />
  ) : (
    <FyBarGraphPercentage
      data={investorMixIncomeData}
      dateKey="date"
      valueKey="revenue"
      graphTitle={
        <span className="inline-flex items-baseline gap-2 leading-none text-[#1E3D73]">
          <InvestorHeaderLogo />
          <span className="inline-flex items-baseline leading-none">
            Monthly Income Breakdown Distribution
          </span>
        </span>
      }
      chartOptions={options}
      investorVariant
      hideHeaderAmounts
      includeWorkation
      balanceTooltipPercentages
      tooltipValueFormatter={formatMixIncomeTooltipAmount}
      showFiscalYearInTitle
    />
  );
};

const inventoryGraphSummary = () => {
  const completedMonths = INVESTOR_INVENTORY_OCCUPANCY_DATA.filter(
    (item) => !item.isUpcoming && item.total > 0,
  );
  const divisor = completedMonths.length || 1;
  return {
    total: Math.round(
      completedMonths.reduce((sum, item) => sum + item.total, 0) / divisor,
    ),
    occupied: Math.round(
      completedMonths.reduce((sum, item) => sum + item.occupied, 0) / divisor,
    ),
    percentage: Math.round(
      completedMonths.reduce(
        (sum, item) => sum + (item.occupied / item.total) * 100,
        0,
      ) / divisor,
    ),
  };
};
const InvestorOccupiedInventoryGraph = ({ hasPermission, className = "" }) => {
  const averageOccupancyPercent = inventoryGraphSummary().percentage;
  const isProjectedInventoryPoint = (item) =>
    item?.isUpcoming || item?.name === "Sep-26";

  const inventorySeries = [
    {
      name: "Occupied",
      data: INVESTOR_INVENTORY_OCCUPANCY_DATA.map((item) => item.occupied),
    },
    {
      name: "Unoccupied",
      data: INVESTOR_INVENTORY_OCCUPANCY_DATA.map((item) => item.remaining),
    },
  ];

  const inventoryOptions = {
    chart: {
      type: "bar",
      fontFamily: "Poppins-Regular",
      stacked: true,
      stackType: "100%",
      toolbar: { show: false },
    },
    states: {
      hover: { filter: { type: "none" } },
      active: { filter: { type: "none" } },
    },
    xaxis: {
      categories: INVESTOR_INVENTORY_OCCUPANCY_DATA.map((item) => item.name),
      labels: { style: { colors: "#1E3D73" } },
    },
    yaxis: {
      min: 0,
      max: 100,
      title: { text: "Inventory", style: { color: "#1E3D73" } },
      labels: {
        style: { colors: "#1E3D73" },
        formatter: (value) => `${Math.round(value)}%`,
      },
    },
    legend: {
      position: "top",
      labels: { colors: "#1E3D73" },
    },
    plotOptions: {
      bar: {
        horizontal: false,
        columnWidth: "45%",
        borderRadius: 2,
        dataLabels: {
          total: {
            enabled: true,
            formatter: (_value, options) =>
              INVESTOR_INVENTORY_OCCUPANCY_DATA[options.dataPointIndex]
                ?.total || "",
            style: {
              color: "#1E3D73",
              fontSize: "12px",
              fontWeight: 700,
            },
          },
        },
      },
    },
    dataLabels: {
      enabled: true,
      formatter: (_value, { dataPointIndex, seriesIndex }) => {
        const item = INVESTOR_INVENTORY_OCCUPANCY_DATA[dataPointIndex] || {};
        const value = [item.occupied, item.remaining][seriesIndex];
        return Number.isFinite(value) && item.total > 0
          ? `${Math.round((value / item.total) * 100)}%`
          : "";
      },
      style: {
        colors: ["#ffffff"],
        fontSize: "12px",
        fontWeight: 700,
      },
    },
    colors: [
      ({ dataPointIndex }) =>
        isProjectedInventoryPoint(
          INVESTOR_INVENTORY_OCCUPANCY_DATA[dataPointIndex],
        )
          ? "#b4b4b4"
          : "#3cb37180",
      ({ dataPointIndex }) =>
        isProjectedInventoryPoint(
          INVESTOR_INVENTORY_OCCUPANCY_DATA[dataPointIndex],
        )
          ? "#616161"
          : "#ff000080",
    ],
    tooltip: {
      custom: ({ dataPointIndex }) => {
        const item = INVESTOR_INVENTORY_OCCUPANCY_DATA[dataPointIndex] || {};
        const isProjected = isProjectedInventoryPoint(item);
        const prefix = isProjected ? "Projected " : "";
        const occupiedColor = isProjected ? "#b4b4b4" : "#9bd8ba";
        const unoccupiedColor = isProjected ? "#616161" : "#ff7f83";
        const total = Number(item.total) || 0;
        const occupied = Math.round(Number(item.occupied) || 0);
        const unoccupied = Math.round(Number(item.remaining) || 0);
        const occupiedPercentage =
          total > 0 ? Math.round((occupied / total) * 100) : 0;
        const unoccupiedPercentage = total > 0 ? 100 - occupiedPercentage : 0;
        return `
          <div style="min-width:155px;font-family:Poppins-Regular,sans-serif;font-size:12px;line-height:1.4;">
            <div class="apexcharts-tooltip-title" style="margin-bottom:8px;font-size:12px;font-weight:400;">${item.name || ""}</div>
            <div style="padding:0 10px 10px;">
              <div style="display:flex;align-items:center;gap:8px;margin-bottom:7px;">
                <span style="width:10px;height:10px;flex:0 0 10px;border-radius:50%;background:${occupiedColor};display:inline-block;"></span>
                <div style="white-space:nowrap;">
                  <span>${occupiedPercentage}% = ${prefix}Occupied =</span>&nbsp;
                  <strong style="font-weight:600;">${occupied.toLocaleString("en-IN")}</strong>
                </div>
              </div>
              <div style="display:flex;align-items:center;gap:8px;">
                <span style="width:10px;height:10px;flex:0 0 10px;border-radius:50%;background:${unoccupiedColor};display:inline-block;"></span>
                <div style="white-space:nowrap;">
                  <span>${unoccupiedPercentage}% = ${prefix}Unoccupied =</span>&nbsp;
                  <strong style="font-weight:600;">${unoccupied.toLocaleString("en-IN")}</strong>
                </div>
              </div>
              <hr style="margin:7px 0 0;border:0;border-top:1px solid #e5e7eb;" />
              <div style="display:flex;align-items:center;gap:8px;margin-top:7px;">
                <span style="width:10px;height:10px;flex:0 0 10px;border-radius:50%;background:${isProjected ? "#778899" : "#1E3D73"};display:inline-block;"></span>
                <div style="white-space:nowrap;">
                  <span>100% = ${prefix}Overall Inventory =</span>&nbsp;
                  <strong style="font-weight:600;">${total.toLocaleString("en-IN")}</strong>
                </div>
              </div>
            </div>
          </div>`;
      },
    },
  };

  return (
    <div className={`flex flex-col gap-4 ${className}`}>
      {/* Live API-based CheckAvailability graph is temporarily disabled for the Investor Dashboard. */}
      <WidgetSection
        border
        borderColor="#1E3D73"
        bodyBorderColor="#9FB2CF"
        normalCase
        title={
          <span className="inline-flex items-baseline gap-2 leading-none text-[#1E3D73]">
            <InvestorHeaderLogo />
            <span className="inline-flex items-baseline leading-none">
              - INVENTORY VS OCCUPANCY
            </span>
          </span>
        }
        headerRightContent={
          <span className="rounded-lg border border-[#aec6fb] bg-[#dbe4ff] px-3 py-2 text-body font-pmedium uppercase text-[#274784]">
            AVERAGE OCCUPANCY - {averageOccupancyPercent}%
          </span>
        }
      >
        <div className="w-full min-w-0 overflow-hidden">
          <NormalBarGraph
            data={inventorySeries}
            options={inventoryOptions}
            height={390}
          />
        </div>
      </WidgetSection>
    </div>
  );
};

const asArray = (value) => (Array.isArray(value) ? value : []);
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

const isCompletedDayPassRevenue = (item) =>
  getNormalizedPaymentStatus(item?.status) === "paid" &&
  isMeetingFinancePaid(item);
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
const getFinanceIncomeRecords = (revenue = {}) => [
  ...asArray(revenue.meetingRevenue).map((item) => {
    const isDayPass = isDayPassRevenue(item);
    const isPaymentReceived =
      getNormalizedPaymentStatus(item.status) === "paid";

    return {
      vertical: isDayPass ? "Day Pass" : "Meeting",
      revenue: getNumericAmount(item.taxable),
      date: item.date,
      normalizedStatus:
        isMeetingFinancePaid(item) && (!isDayPass || isPaymentReceived)
          ? "paid"
          : "unpaid",
    };
  }),
  ...asArray(revenue.alternateRevenues).map((item) => ({
    vertical: "Alternate",
    revenue: getNumericAmount(item.taxableAmount),
    date: item.invoiceCreationDate,
    normalizedStatus: getNormalizedPaymentStatus(item.status),
  })),
  ...asArray(revenue.virtualOfficeRevenues).map((item) => ({
    vertical: "Virtual Office",
    revenue: getVirtualOfficeReportingAmount(item),
    date: item.rentDate,
    normalizedStatus: getNormalizedPaymentStatus(
      item.rentStatus ?? item.status,
    ),
  })),
  ...asArray(revenue.workationRevenues).map((item) => ({
    vertical: "Workation",
    revenue: getNumericAmount(item.taxableAmount),
    date: item.date,
    normalizedStatus: getNormalizedPaymentStatus(item.status),
  })),
  ...asArray(revenue.coworkingRevenues).map((item) => ({
    vertical: isFlexyDeskRevenue(item) ? "Flexy Desk" : "Co-Working",
    revenue: getNumericAmount(item.revenue),
    date: item.rentDate,
    normalizedStatus: getNormalizedPaymentStatus(item.rentStatus),
  })),
];
const INVESTOR_INCOME_COLOR = "#3cb37180";
const INVESTOR_INCOME_GRADIENT_END = "#3cb37145";
const INVESTOR_EXPENSE_COLOR = "#ff000080";
const INVESTOR_EXPENSE_GRADIENT_END = "#ff000045";
const INVESTOR_PROJECTED_INCOME_COLOR = "#787878";
const INVESTOR_PROJECTED_EXPENSE_COLOR = "#b4b4b4";
const INVESTOR_PROJECTED_COLOR = INVESTOR_PROJECTED_INCOME_COLOR;
const visitorTypes = [
  "Half-Day Pass",
  "Full-Day Pass",
  "Walk In",
  "Meeting",
  "Scheduled",
];

const fiscalYearMonths = (fiscalYear) => {
  const startYear = Number(String(fiscalYear || "").match(/\d{4}/)?.[0]);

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
  ].map(
    (month, index) =>
      `${month}-${String(index < 9 ? startYear : startYear + 1).slice(-2)}`,
  );
};

const InvestorAppreciationCenter = () => {
  const { currency, convert } = useCurrency();
  const [valuationAsOf, setValuationAsOf] = useState(() => dayjs());
  const [valuationTooltip, setValuationTooltip] = useState(null);
  const currentFiscalYear = fiscalYearLabel(valuationAsOf);

  useEffect(() => {
    const nextMonth = valuationAsOf.add(1, "month").startOf("month");
    const timer = window.setTimeout(
      () => setValuationAsOf(dayjs()),
      nextMonth.diff(dayjs()) + 1000,
    );

    return () => window.clearTimeout(timer);
  }, [valuationAsOf]);

  const valuationMonths = useMemo(
    () =>
      fiscalYearMonths(currentFiscalYear)
        .slice(APPRECIATION_PROJECTION_START_INDEX)
        .map((month, index) => ({
          month,
          amount:
            APPRECIATION_BASE_VALUATION +
            APPRECIATION_MONTHLY_INCREMENT * index,
        })),
    [currentFiscalYear],
  );
  const currentValuation =
    valuationMonths.find(
      ({ month }) => month === valuationAsOf.format("MMM-YY"),
    ) || valuationMonths[0];
  const maximumConvertedValuation = Math.max(
    0,
    ...valuationMonths.map(({ amount }) => convert(amount)),
  );
  const valuationDisplayScale =
    maximumConvertedValuation >= 10_000_000
      ? 10_000_000
      : maximumConvertedValuation >= 100_000
        ? 100_000
        : 1_000;
  const valuationScaleLabel =
    valuationDisplayScale === 10_000_000
      ? "Crores"
      : valuationDisplayScale === 100_000
        ? "Lakhs"
        : "Thousands";
  const graphData = useMemo(
    () => [
      {
        group: currentFiscalYear,
        name: "Amount Valuation",
        data: valuationMonths.map(
          ({ amount }) => convert(amount) / valuationDisplayScale,
        ),
      },
    ],
    [convert, currentFiscalYear, valuationDisplayScale, valuationMonths],
  );
  const maximumScaledValuation =
    maximumConvertedValuation / valuationDisplayScale;
  const valuationAxisStep = Math.max(1, Math.ceil(maximumScaledValuation / 4));
  const valuationScaleMaximum = valuationAxisStep * 4;

  const updateValuationTooltip = (event) => {
    const container = event.currentTarget;
    // Read the rendered bar bounds so hover remains accurate after scrolling,
    // resizing, or currency changes, independently of ApexCharts' listeners.
    const bar = Array.from(
      container.querySelectorAll(".apexcharts-bar-area"),
    ).find((element) => {
      const bounds = element.getBoundingClientRect();
      return (
        event.clientX >= bounds.left &&
        event.clientX <= bounds.right &&
        event.clientY >= bounds.top &&
        event.clientY <= bounds.bottom
      );
    });
    const index = bar ? Number(bar.getAttribute("j")) : -1;
    if (!valuationMonths[index]) {
      setValuationTooltip(null);
      return;
    }

    const bounds = container.getBoundingClientRect();
    const tooltipWidth = Math.min(175, bounds.width);
    const cursorX = event.clientX - bounds.left;
    setValuationTooltip({
      index,
      left: Math.max(0, Math.min(cursorX + 12, bounds.width - tooltipWidth)),
      top: Math.max(0, event.clientY - bounds.top - 90),
    });
  };
  const hoveredValuation = valuationMonths[valuationTooltip?.index];

  const options = useMemo(
    () => ({
      chart: {
        type: "bar",
        id: "investor-real-estate-owned",
        animations: { enabled: false },
        toolbar: { show: false },
        fontFamily: "Poppins-Regular",
      },

      colors: ["#0BDA51"],

      legend: {
        show: false,
      },

      plotOptions: {
        bar: {
          borderRadius: 5,
          columnWidth: "38%",
          dataLabels: {
            position: "top",
          },
        },
      },

      fill: {
        opacity: 1,
      },

      stroke: {
        show: false,
      },

      dataLabels: {
        enabled: true,
        formatter: (_value, { dataPointIndex }) => {
          const amount = valuationMonths[dataPointIndex]?.amount || 0;
          return formatGraphScaleAmount(
            amount,
            convert,
            valuationDisplayScale,
            2,
          );
        },
        offsetY: -20,
        style: {
          colors: ["#1E3D73"],
          fontSize: "12px",
          fontWeight: 600,
        },
      },

      states: {
        hover: { filter: { type: "none" } },
        active: { filter: { type: "none" } },
      },

      xaxis: {
        crosshairs: { show: false },
        labels: {
          style: {
            colors: "#1E3D73",
          },
        },
      },

      yaxis: {
        min: 0,
        max: valuationScaleMaximum,
        tickAmount: 4,
        title: {
          text: `Property Owned ${valuationScaleLabel} (${currency})`,
          style: {
            color: "#1E3D73",
          },
        },

        labels: {
          formatter: (value) => Number(value).toFixed(0),
          style: {
            colors: "#1E3D73",
          },
        },
      },

      tooltip: { enabled: false },
    }),
    [
      convert,
      currency,
      valuationDisplayScale,
      valuationMonths,
      valuationScaleLabel,
      valuationScaleMaximum,
    ],
  );

  return (
    <div
      className="investor-real-estate-chart relative"
      onPointerMoveCapture={updateValuationTooltip}
      onPointerDownCapture={updateValuationTooltip}
      onPointerLeave={() => setValuationTooltip(null)}
    >
      <YearlyGraph
        title={
          <span className="inline-flex items-baseline gap-2 leading-none text-[#1E3D73]">
            <InvestorHeaderLogo />
            <span className="inline-flex items-baseline leading-none">
              {`REAL ESTATE OWNED — ${currentFiscalYear.replace("-", "–")}`}
            </span>
          </span>
        }
        data={graphData}
        options={options}
        currentYear={currentFiscalYear}
        categories={valuationMonths.map(({ month }) => month)}
        headerRightContent={
          currentValuation ? (
            <div className="flex items-center justify-center gap-1 rounded-lg border border-[#aec6fb] bg-[#dbe4ff] px-3 py-2 text-body font-pmedium text-[#274784]">
              <span>REAL ESTATE VALUE :</span>
              <span>
                {formatGraphAmount(currentValuation.amount, currency, convert)}
              </span>
            </div>
          ) : null
        }
        hideYearNavigation
        chartHeight={360}
        sectionBorderColor="#1E3D73"
        sectionBodyBorderColor="#9FB2CF"
      />
      {hoveredValuation && (
        <div
          role="tooltip"
          className="pointer-events-none absolute z-50 w-[175px] max-w-full overflow-hidden rounded-lg border border-[#e5e7eb] bg-white text-xs text-[#111827] shadow-lg"
          style={{ left: valuationTooltip.left, top: valuationTooltip.top }}
        >
          <div className="border-b border-[#dbe1e8] bg-[#eef2f6] px-3 py-2 text-[#1f2937]">
            {hoveredValuation.month}
          </div>
          <div className="flex items-center gap-2 px-3 py-2.5">
            <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-[#0BDA51]" />
            <span className="inline-flex items-center gap-1 whitespace-nowrap">
              <span>Asset:</span>
              <strong className="pr-1">
                <InvestorCurrencyAmount
                  currency={currency}
                  value={formatGraphAmount(
                    hoveredValuation.amount,
                    currency,
                    convert,
                  )}
                />
              </strong>
            </span>
          </div>
        </div>
      )}
    </div>
  );
};

const groupUniqueClientInvoices = (revenueInvoices) => {
  const grouped = {};
  const addInvoice = ({ invoice, typeOfClient, date, client }) => {
    const invoiceDate = dayjs(date);
    if (!invoiceDate.isValid()) return;

    const normalizedInvoice = {
      client: client || "Unknown",
      typeOfClient,
      date: invoiceDate.format("YYYY-MM-DD"),
      invoiceId: invoice?._id || invoice?.id,
    };
    const month = invoiceDate.format("MMMM");
    grouped[month] ||= [];
    grouped[month].push(normalizedInvoice);
  };

  asArray(revenueInvoices.coworkingRevenues).forEach((invoice) => {
    addInvoice({
      invoice,
      typeOfClient: isFlexyDeskRevenue(invoice) ? "Flexy Desk" : "Co-Working",
      date: invoice.rentDate,
      client: invoice.clientName || invoice.clientInvoiceName,
    });
  });

  asArray(revenueInvoices.virtualOfficeRevenues).forEach((invoice) => {
    addInvoice({
      invoice,
      typeOfClient: "Virtual Office",
      date: invoice.rentDate,
      client:
        invoice.client?.clientName ||
        invoice.clientName ||
        invoice.clientInvoiceName,
    });
  });

  asArray(revenueInvoices.meetingRevenue).forEach((invoice) => {
    const isDayPass = invoice?.source === "day-pass";
    if (isDayPass && !isCompletedDayPassRevenue(invoice)) return;

    addInvoice({
      invoice,
      typeOfClient: isDayPass ? "Day Pass" : "Meeting",
      date: invoice.date,
      client: invoice.clientName || invoice.client,
    });
  });

  asArray(revenueInvoices.alternateRevenues).forEach((invoice) => {
    addInvoice({
      invoice,
      typeOfClient: "Alternate",
      date: invoice.invoiceCreationDate,
      client: invoice.clientName || invoice.client || invoice.particulars,
    });
  });

  asArray(revenueInvoices.workationRevenues).forEach((invoice) => {
    addInvoice({
      invoice,
      typeOfClient: "Workation",
      date: invoice.date,
      client: invoice.clientName || invoice.client || invoice.particulars,
    });
  });

  return Object.entries(grouped).map(([month, clients]) => ({
    month,
    clients,
  }));
};

const averageMonthlyUniqueClients = ({ count, financialYear }) => {
  const currentDate = dayjs().startOf("month");
  const currentFinancialYear =
    currentDate.month() >= 3 ? currentDate.year() : currentDate.year() - 1;
  const elapsedMonths =
    financialYear === currentFinancialYear
      ? Array.from({ length: 12 }, (_, index) =>
          dayjs()
            .year(financialYear)
            .month(3 + index)
            .startOf("month"),
        ).filter(
          (month) => !currentDate.isBefore(month.add(2, "month"), "month"),
        ).length
      : financialYear < currentFinancialYear
        ? 12
        : 1;
  return Math.round(count / Math.max(elapsedMonths, 1));
};

const uniqueClientGraphSummary = (revenueInvoices) => {
  const clients = groupUniqueClientInvoices(revenueInvoices).flatMap(
    (month) => month.clients,
  );
  const now = dayjs().startOf("month");
  const currentYear = now.month() >= 3 ? now.year() : now.year() - 1;
  const years = clients.map((client) => {
    const date = dayjs(client.date);
    return date.month() >= 3 ? date.year() : date.year() - 1;
  });
  const financialYear = years.length ? Math.max(...years) : currentYear;
  const count = clients.filter((client) => {
    const date = dayjs(client.date);
    const year = date.month() >= 3 ? date.year() : date.year() - 1;
    return (
      year === financialYear &&
      (financialYear !== currentYear ||
        !now.isBefore(date.startOf("month").add(2, "month"), "month"))
    );
  }).length;
  return {
    value: averageMonthlyUniqueClients({ count, financialYear }),
    period: `FY ${financialYear}-${String(financialYear + 1).slice(-2)}`,
  };
};

const InvestorUniqueClientsGraph = () => {
  const axios = useAxiosPrivate();
  const { data: revenueInvoices = {} } = useQuery({
    queryKey: ["simpleRevenue"],
    queryFn: async () => {
      const response = await axios.get(
        "/api/sales/simple-consolidated-revenue",
      );
      return response.data && typeof response.data === "object"
        ? response.data
        : {};
    },
  });

  const clientsByMonth = useMemo(
    () => groupUniqueClientInvoices(revenueInvoices),
    [revenueInvoices],
  );

  const averageMonthlyUniqueClientTitle = (summary) =>
    `AVERAGE MONTHLY UNIQUE CLIENT : ${averageMonthlyUniqueClients(summary).toLocaleString("en-IN")}`;

  return (
    <LeadsLayout
      data={clientsByMonth}
      hideAccordion
      title={
        <span className="inline-flex items-baseline gap-2 leading-none text-[#1E3D73]">
          <InvestorHeaderLogo />
          <span className="inline-flex items-baseline leading-none">
            ACTIVE UNIQUE CLIENTS
          </span>
        </span>
      }
      titleAmount={averageMonthlyUniqueClientTitle}
      hideMonthAxisTitle
      noOuterPadding
      investorBlueStyle
      investorTitleAmountChip
      showAllInvestorClientVerticals
    >
      {/*
      <div className="border-b border-borderGray px-4 pb-4">
        <h2 className="text-mobileTitle lg:text-widgetTitle text-primary font-pmedium uppercase">
          BIZNEST Overall Clients
        </h2>
      </div>
      <div className="pt-4">
        <WidgetSection layout={2}>
          {clientSummaryCards.map((item) => (
            <DataCard
              key={item.id}
              data={item.clients.length}
              title={item.name}
              statusSummary={item.statusSummary}
            />
          ))}
        </WidgetSection>
      </div>
      */}
    </LeadsLayout>
  );
};

//Meetings

// Keep Finance projections aligned with the Investor dashboard calculation.
const getFinanceProjectionStartIndex = (now = new Date()) =>
  Math.max(fiscalMonthIndex(now) - 1, 0);

const projectFinanceSeries = (
  values,
  fiscalYear,
  seriesName,
  now = new Date(),
) => {
  const actual = Array.from(
    { length: 12 },
    (_, index) => Number(values?.[index]) || 0,
  );
  const currentFiscalYear = fiscalYearLabel(now);
  const isCurrentFiscalYear = fiscalYear === currentFiscalYear;
  const projectionStartIndex = isCurrentFiscalYear
    ? getFinanceProjectionStartIndex(now)
    : 12;
  const average = projectionStartIndex
    ? Math.round(
        actual
          .slice(0, projectionStartIndex)
          .reduce((sum, value) => sum + value, 0) / projectionStartIndex,
      )
    : 0;
  const projected = actual.map(
    (_, index) => isCurrentFiscalYear && index >= projectionStartIndex,
  );
  const upliftByMonth =
    seriesName === "Expense"
      ? INVESTOR_PROJECTED_EXPENSE_UPLIFT_BY_FISCAL_MONTH
      : INVESTOR_PROJECTED_INCOME_UPLIFT_BY_FISCAL_MONTH;

  return {
    data: actual.map((value, index) =>
      projected[index]
        ? getInvestorProjectedMonthValue(average, index, upliftByMonth)
        : value,
    ),
    projected,
  };
};
const calculateCashflowRows = (
  income = [],
  expenses = [],
  openingBalance = 0,
) => {
  let closing = openingBalance;
  return Array.from({ length: 12 }, (_, index) => {
    const opening = closing;
    const monthIncome = Number(income[index]) || 0;
    const monthExpenses = Number(expenses[index]) || 0;
    closing = opening + monthIncome - monthExpenses;
    return { opening, income: monthIncome, expenses: monthExpenses, closing };
  });
};

const projectCashflowRows = (
  income = [],
  expenses = [],
  completedMonths = 0,
  openingBalance = 0,
) => {
  const count = Math.max(0, Math.min(12, Math.trunc(completedMonths)));
  const actualRows = calculateCashflowRows(income, expenses, openingBalance);
  const completed = actualRows.slice(0, count);
  const averageExpenses = count
    ? completed.reduce((sum, row) => sum + row.expenses, 0) / count
    : 0;
  const averageClosing = count
    ? completed.reduce((sum, row) => sum + row.closing, 0) / count
    : 0;
  return actualRows.map((row, index) =>
    index < count
      ? { ...row, projected: false }
      : { expenses: averageExpenses, closing: averageClosing, projected: true },
  );
};

const cashflowOpeningForYear = (financialSeries, startYear) => {
  let opening = 0;
  for (let year = 2024; year < startYear; year += 1) {
    const group = `FY ${year}-${String(year + 1).slice(-2)}`;
    const income =
      financialSeries.find(
        (series) => series.group === group && series.name === "Income",
      )?.data || [];
    const expenses =
      financialSeries.find(
        (series) => series.group === group && series.name === "Expense",
      )?.data || [];
    opening = calculateCashflowRows(income, expenses, opening)[11].closing;
  }
  return opening;
};

const getCashflowActualMonthCount = (startYear, now = new Date()) => {
  const currentFiscalYearStart = Number(
    fiscalYearLabel(now).match(/\d{4}/)?.[0],
  );

  if (startYear < currentFiscalYearStart) return 12;
  if (startYear > currentFiscalYearStart) return 0;

  return getFinanceProjectionStartIndex(now);
};

const FinanceCashflow = ({ financialSeries, now }) => {
  const [fiscalYear, setFiscalYear] = useState("FY 2026-27");
  const [hiddenLegendItems, setHiddenLegendItems] = useState([]);
  useEffect(() => {
    setHiddenLegendItems([]);
  }, [fiscalYear]);
  const toggleLegend = (label) =>
    setHiddenLegendItems((current) =>
      current.includes(label)
        ? current.filter((item) => item !== label)
        : [...current, label],
    );
  const income =
    financialSeries.find(
      (item) => item.group === fiscalYear && item.name === "Income",
    )?.data || [];
  const expenses =
    financialSeries.find(
      (item) => item.group === fiscalYear && item.name === "Expense",
    )?.data || [];
  const startYear = Number(fiscalYear.match(/\d{4}/)?.[0]);
  const completedMonths = getCashflowActualMonthCount(startYear, now);
  const openingBalance = cashflowOpeningForYear(financialSeries, startYear);
  const rows = projectCashflowRows(
    income,
    expenses,
    completedMonths,
    openingBalance,
  );
  const amountLabel = (value) =>
    new Intl.NumberFormat("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(Math.trunc((Number(value) / 100000) * 100) / 100);
  const cashflowBalance = completedMonths
    ? rows[completedMonths - 1].closing
    : openingBalance;
  const visibleAmount = (row, field, label) =>
    hiddenLegendItems.includes(label) ||
    (row.projected && hiddenLegendItems.includes("Projected"))
      ? null
      : field === "closing"
        ? Math.max(0, row.closing)
        : row[field];
  const availableFiscalYears = financialSeries
    .map((series) => Number(series.group?.match(/\d{4}/)?.[0]))
    .filter(Number.isFinite);
  const earliestFiscalYear = availableFiscalYears.length
    ? Math.min(...availableFiscalYears)
    : 2026;
  const chartData = [...new Set(financialSeries.map((series) => series.group))]
    .map((group) => {
      const yearStart = Number(group.match(/\d{4}/)?.[0]);
      const completed = getCashflowActualMonthCount(yearStart, now);
      const yearRows = projectCashflowRows(
        financialSeries.find(
          (series) => series.group === group && series.name === "Income",
        )?.data,
        financialSeries.find(
          (series) => series.group === group && series.name === "Expense",
        )?.data,
        completed,
        cashflowOpeningForYear(financialSeries, yearStart),
      );
      return [
        {
          name: "Expenses",
          group,
          data: yearRows.map((row) =>
            visibleAmount(row, "expenses", "Expenses"),
          ),
        },
        {
          name: "Closing Balance",
          group,
          data: yearRows.map((row) =>
            visibleAmount(row, "closing", "Closing Balance"),
          ),
        },
      ];
    })
    .flat();
  const options = {
    states: {
      hover: { filter: { type: "none" } },
      active: { filter: { type: "none" } },
    },
    chart: {
      type: "bar",
      stacked: true,
      toolbar: { show: false },
      fontFamily: "Poppins-Regular",
      animations: { enabled: false },
      foreColor: "#1E3D73",
    },
    colors: [
      ({ dataPointIndex }) =>
        rows[dataPointIndex]?.projected ? "#b4b9c5" : "#ff000080",
      ({ dataPointIndex }) =>
        rows[dataPointIndex]?.projected ? "#686f7f" : "#3cb37180",
    ],
    plotOptions: {
      bar: {
        horizontal: false,
        columnWidth: "48%",
        borderRadius: 2,
        dataLabels: {
          total: {
            enabled: true,
            formatter: (_value, { dataPointIndex }) => {
              const row = rows[dataPointIndex];
              if (
                !row ||
                (row.projected && hiddenLegendItems.includes("Projected"))
              )
                return "";
              const total =
                (hiddenLegendItems.includes("Expenses") ? 0 : row.expenses) +
                (hiddenLegendItems.includes("Closing Balance")
                  ? 0
                  : row.closing);
              return total === 0 ? "" : amountLabel(total);
            },
            style: { color: "#1E3D73", fontSize: "12px", fontWeight: 600 },
          },
        },
      },
    },
    dataLabels: {
      enabled: true,
      formatter: (value) => (value === 0 ? "" : amountLabel(value)),
      style: { colors: ["#ffffff"], fontSize: "12px", fontWeight: 600 },
    },
    stroke: { show: false },
    fill: { opacity: 1 },
    legend: { show: false },
    grid: { borderColor: "#dbe5f1" },
    xaxis: {
      crosshairs: { show: false },
      labels: { style: { colors: "#1E3D73" } },
      axisBorder: { color: "#e5e7eb" },
      axisTicks: { show: false },
    },
    yaxis: {
      min: 0,
      crosshairs: { show: false },
      title: { text: "Cashflow (INR)", style: { color: "#1E3D73" } },
      labels: { formatter: (value) => Math.round(value / 100000).toString() },
    },
    tooltip: {
      shared: true,
      intersect: false,
      custom: ({ dataPointIndex }) => {
        const row = rows[dataPointIndex];
        if (!row) return "";
        const amount = (value) =>
          value == null ? "\u2014" : `\u20b9 ${inrFormat(Math.trunc(value))}`;
        const line = (sign, value, label) => {
          const color =
            label === "Revenue"
              ? "#3cb37180"
              : ["Less: Payables", "Less Payable"].includes(label)
                ? "#ff000080"
                : "#1E3D73";
          return `<div style="display:flex;align-items:center;gap:5px;padding:5px 0;font-family:Poppins-Regular;font-size:12px;font-weight:400;white-space:nowrap;">${["Opening Balance", "Cash in Bank", "Closing Balance"].includes(label) ? '<span style="width:10px;margin-right:3px;"></span>' : `<span style="display:inline-block;width:10px;height:10px;border-radius:50%;background:${row.projected ? "#787878" : color};margin-right:3px;"></span>`}<span style="font-weight:700;">${sign ? sign + " " : ""}${amount(value)}</span><span>= ${label}</span></div>`;
        };
        const divider =
          '<div style="border-top:1px solid #cbd5e1;margin:4px 0;"></div>';
        if (row.projected) {
          const projectedLine = (label, value, color) =>
            `<div style="display:flex;align-items:center;gap:5px;padding:5px 0;font-family:Poppins-Regular;font-size:12px;white-space:nowrap;"><span style="width:10px;height:10px;border-radius:50%;background:${color};margin-right:3px;"></span><span>${label}:</span><span style="font-weight:700;">${amount(value)}</span></div>`;
          return `<div style="background:white;color:#373d3f;font-family:Poppins-Regular;font-size:12px;font-weight:400;min-width:240px;">
            <div class="apexcharts-tooltip-title" style="font-family:Poppins-Regular;font-size:12px;font-weight:400;">${dayjs(`${startYear}-04-01`).add(dataPointIndex, "month").format("MMM-YY")}</div>
            <div style="padding:4px 10px 8px;">
              ${projectedLine("Expenses", row.expenses, "#b4b9c5")}
              ${projectedLine("Closing Balance", row.closing, "#686f7f")}
              ${divider}
              ${projectedLine("Total Cashflow", row.expenses + row.closing, "#616161")}
            </div>
          </div>`;
        }
        const cashInBank = row.projected
          ? row.expenses + row.closing
          : row.opening + row.income;
        return `<div style="background:white;color:#373d3f;font-family:Poppins-Regular;font-size:12px;font-weight:400;line-height:normal;min-width:240px;">
          <div class="apexcharts-tooltip-title" style="font-family:Poppins-Regular;font-size:12px;font-weight:400;">${dayjs(`${startYear}-04-01`).add(dataPointIndex, "month").format("MMM-YY")}${row.projected ? " (Projected)" : ""}</div>
          <div style="padding:4px 10px 8px;">
          ${line("", row.projected ? null : row.opening, "Opening Balance")}
          ${line("+", row.projected ? null : row.income, "Revenue")}
          ${divider}
          ${line("", cashInBank, "Cash in Bank")}
          ${line("-", row.expenses, "Less: Payables")}
          ${divider}
          ${line("", row.closing, "Closing Balance")}
          ${divider}
          ${line("", row.expenses, "Less Payable")}
          ${line("+", row.closing, "Closing Balance")}
          ${divider}
          ${line("", row.expenses + row.closing, "Total Cashflow")}
          </div>
        </div>`;
      },
    },
  };
  return (
    <YearlyGraph
      data={chartData}
      options={options}
      title={
        <span className="inline-flex items-baseline gap-1.5 whitespace-nowrap text-[0.82em] leading-none text-[#1E3D73] min-[1800px]:gap-2 min-[1800px]:text-[1em]">
          <InvestorHeaderLogo />
          <span>{`CASHFLOW ${fiscalYear}`}</span>
        </span>
      }
      headerRightContent={
        <span className="flex items-center justify-center gap-1 whitespace-nowrap rounded-lg border border-[#aec6fb] bg-[#dbe4ff] px-2 py-1.5 text-sm font-pmedium text-[#274784] min-[1800px]:px-3 min-[1800px]:py-2 min-[1800px]:text-body">
          CASHFLOW : {inrFormat(cashflowBalance)}
        </span>
      }
      chartTopContent={
        <div className="flex flex-wrap justify-center gap-4 text-xs text-[#1E3D73]">
          {[
            ["Expenses", "#ff000080"],
            ["Closing Balance", "#3cb37180"],
            ["Projected", "#787878"],
          ].map(([label, color]) => (
            <button
              key={label}
              type="button"
              aria-pressed={!hiddenLegendItems.includes(label)}
              onClick={() => toggleLegend(label)}
              className={`inline-flex items-center gap-1 font-pregular ${hiddenLegendItems.includes(label) ? "opacity-40" : ""}`}
            >
              <span className="h-3 w-3" style={{ backgroundColor: color }} />
              {label}
            </button>
          ))}
        </div>
      }
      chartId="finance1-cashflow"
      chartHeight={360}
      currentYear={fiscalYear}
      minFiscalYear={earliestFiscalYear}
      onYearChange={setFiscalYear}
      refreshOnDataChange
      sectionBorderColor="#1E3D73"
      sectionBodyBorderColor="#9FB2CF"
    />
  );
};

const FinanceDashboard1 = () => {
  const [payoutDetails, setPayoutDetails] = useState(null);
  const payoutInvoiceFiles =
    Array.isArray(payoutDetails?.invoices) &&
    payoutDetails.invoices.some((file) => file.link)
      ? payoutDetails.invoices.filter((file) => file.link)
      : payoutDetails?.invoice?.link
        ? [payoutDetails.invoice]
        : [];
  const [payoutRejectRow, setPayoutRejectRow] = useState(null);
  const [payoutRejectReason, setPayoutRejectReason] = useState("");
  const payoutQueryClient = useQueryClient();

  const dispatch = useDispatch();
  const department = usePageDepartment("finance");
  const { currency, convert } = useCurrency();

  const { auth } = useAuth();
  const userPermissions = auth?.user?.permissions?.permissions || [];
  const currentApproverName =
    [auth?.user?.firstName, auth?.user?.lastName]
      .filter(Boolean)
      .join(" ")
      .trim() ||
    auth?.user?.name ||
    "";

  const location = useLocation();
  const navigate = useFinanceNavigate();
  const financeEntity = getFinanceEntity(location.pathname);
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
      route: "/app/dashboard/finance-dashboard1/cashflow",
      title: "Cashflow",
      icon: <MdFormatListBulleted />,
      permission: PERMISSIONS.FINANCE1_CASHFLOW.value,
    },
    {
      route: "/app/dashboard/finance-dashboard1/finance",
      title: "Finance",
      icon: <SiCashapp />,
      permission: PERMISSIONS.FINANCE1_FINANCE.value,
    },
    {
      route: "/app/dashboard/finance-dashboard1/billing",
      title: "Billing",
      icon: <SiCashapp />,
      permission: PERMISSIONS.FINANCE1_BILLING.value,
    },
    {
      route: "/app/dashboard/finance-dashboard1/mix-bag",
      title: "Mix-Bag",
      icon: <MdShoppingBag />,
      permission: PERMISSIONS.FINANCE1_MIX_BAG.value,
    },
    {
      route: "/app/dashboard/finance-dashboard1/data",
      title: "Data",
      icon: <SiGoogleadsense />,
      permission: PERMISSIONS.FINANCE1_DATA.value,
    },
    {
      route: "/app/dashboard/finance-dashboard1/settings",
      title: "Settings",
      icon: <MdOutlineMiscellaneousServices />,
      permission: PERMISSIONS.FINANCE1_SETTINGS.value,
    },
  ];

  const allowedCards = cardsConfig.filter(
    (card) => !card.permission || userPermissions.includes(card.permission),
  );
  const settingsCards = allowedCards;
  const menuSections = {
    Cashflow: [
      ["Projections", "/app/dashboard/finance-dashboard1/cashflow/projections"],
      [
        "Historical P&L",
        "/app/dashboard/finance-dashboard1/cashflow/historical-P&L",
      ],
    ],
    Finance: [
      ["Budget", "/app/dashboard/finance-dashboard1/finance/budget"],
      [
        "Budget History",
        "/app/dashboard/finance-dashboard1/finance/budget-history",
      ],
      [
        "Payment Schedule",
        "/app/dashboard/finance-dashboard1/finance/payment-schedule",
      ],
      ["Voucher", "/app/dashboard/finance-dashboard1/finance/voucher"],
      [
        "Voucher History",
        "/app/dashboard/finance-dashboard1/finance/voucher-history",
      ],
    ],
    Billing: [
      [
        "Client Invoicing",
        "/app/dashboard/finance-dashboard1/billing/client-invoicing/co-working-revenue-invoicing",
      ],
      [
        "Voucher Request",
        "/app/dashboard/finance-dashboard1/billing/voucher-request/department-invoice-voucher",
      ],
      [
        "Budget Request",
        "/app/dashboard/finance-dashboard1/billing/budget-request/department-invoice-budget",
      ],
    ],
    "Mix-Bag": [
      ["Revenue", "/app/dashboard/finance-dashboard1/mix-bag/revenue"],
      [
        "Manage Meetings",
        "/app/dashboard/finance-dashboard1/mix-bag/manage-meetings",
      ],
      [
        "Department Wise Budget",
        "/app/dashboard/finance-dashboard1/mix-bag/department-wise-budget",
      ],
      [
        "Collection & Payments",
        "/app/dashboard/finance-dashboard1/mix-bag/collection-payments",
      ],
      [
        "Directors & Company KYC",
        "/app/dashboard/finance-dashboard1/mix-bag/directors-company-KYC",
      ],
      [
        "Compliance Documents",
        "/app/dashboard/finance-dashboard1/mix-bag/compliance-documents",
      ],
      [
        "Landlord Agreements",
        "/app/dashboard/finance-dashboard1/mix-bag/landlord-agreements",
      ],
      [
        "Client Agreements",
        "/app/dashboard/finance-dashboard1/mix-bag/client-agreements",
      ],
    ],
    Data: [
      ["Asset List", "/app/dashboard/finance-dashboard1/data/asset-list"],
      [
        "Monthly Budget Reports",
        "/app/dashboard/finance-dashboard1/data/monthly-budget-report",
      ],
      [
        "Monthly Invoice Reports",
        "/app/dashboard/finance-dashboard1/data/monthly-invoice-reports",
      ],
      ["Vendor", "/app/dashboard/finance-dashboard1/data/vendor"],
    ],
    Settings: [
      ["Bulk Upload", "/app/dashboard/finance-dashboard1/settings/bulk-upload"],
      ["SOPs", "/app/dashboard/finance-dashboard1/settings/sops"],
      ["Policies", "/app/dashboard/finance-dashboard1/settings/policies"],
    ],
  };
  const menuItemMeta = {
    Projections: {
      icon: <FiTrendingUp />,
      description: "Future financial projections",
    },
    "Historical P&L": {
      icon: <FiFileText />,
      description: "Review historical profit and loss",
    },
    Budget: {
      icon: <FiDatabase />,
      description: "Plan and manage department budgets",
    },
    "Budget History": {
      icon: <FiFileText />,
      description: "View previous budget records",
    },
    "Payment Schedule": {
      icon: <MdCalendarMonth />,
      description: "Track upcoming payments",
    },
    Voucher: {
      icon: <FiCreditCard />,
      description: "Create and manage vouchers",
    },
    "Voucher History": {
      icon: <FiFileText />,
      description: "View voucher history",
    },
    "Client Invoicing": {
      icon: <FiUsers />,
      description: "Manage client invoices",
    },
    "Voucher Request": {
      icon: <FiFileText />,
      description: "Request department vouchers",
    },
    "Budget Request": {
      icon: <FiDatabase />,
      description: "Request department budgets",
    },
    Revenue: {
      icon: <FaChartSimple />,
      description: "Track revenue performance",
    },
    "Manage Meetings": {
      icon: <FiUsers />,
      description: "Manage meeting bookings",
    },
    "Department Wise Budget": {
      icon: <FiDatabase />,
      description: "Compare budgets by department",
    },
    "Collection & Payments": {
      icon: <FiCreditCard />,
      description: "Monitor collections and payments",
    },
    "Directors & Company KYC": {
      icon: <FiUsers />,
      description: "Manage company KYC details",
    },
    "Compliance Documents": {
      icon: <FiFileText />,
      description: "Manage compliance records",
    },
    "Landlord Agreements": {
      icon: <FiFileText />,
      description: "Manage landlord agreements",
    },
    "Client Agreements": {
      icon: <FiFileText />,
      description: "Manage client agreements",
    },
    "Asset List": {
      icon: <FiDatabase />,
      description: "View and manage assets",
    },
    "Monthly Budget Reports": {
      icon: <FiFileText />,
      description: "Monthly budget insights",
    },
    "Monthly Invoice Reports": {
      icon: <FiFileText />,
      description: "Monthly invoice insights",
    },
    Vendor: { icon: <FiUsers />, description: "Manage vendor information" },
    "Bulk Upload": {
      icon: <FiUploadCloud />,
      description: "Upload data in bulk",
    },
    SOPs: {
      icon: <FiFileText />,
      description: "Standard operating procedures",
    },
    Policies: {
      icon: <FiSettings />,
      description: "Configure finance policies",
    },
  };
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
    queryKey: ["finance-dashboard1-tasks", department?._id],
    queryFn: async () => {
      const response = await axios.get(
        `/api/tasks/get-tasks?dept=${department?._id}`,
      );
      return Array.isArray(response.data) ? response.data : [];
    },
    enabled: Boolean(department?._id),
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
    queryKey: ["budgetData", "finance-dashboard1", financeEntity],
    queryFn: async () => {
      const res = await axios.get("/api/budget/company-budget", {
        params: { view: "dashboard" },
      });
      const budgets = res.data?.allBudgets || [];
      return financeEntity ? filterBillingRows(budgets, financeEntity) : budgets;
    },
    staleTime: 5 * 60 * 1000,
    refetchOnMount: false,
    refetchOnWindowFocus: false,
    refetchOnReconnect: true,
  });

  const { data: simpleRevenue = {}, isLoading: isSimpleRevenueLoading } =
    useQuery({
      queryKey: ["finance-dashboard1-simpleRevenue"],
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

  const uniqueClientsSummary = useMemo(
    () => uniqueClientGraphSummary(simpleRevenue),
    [simpleRevenue],
  );

  const selectedPayoutMonth = dayjs().format("MMM-YY");
  const chartPayoutMonth = dayjs().subtract(1, "month").format("MMM-YY");

  const payoutMonthPayments = isBudgetDataLoading
    ? []
    : budgetData.filter(
        (item) =>
          item?.dueDate &&
          dayjs(item.dueDate).format("MMM-YY") === selectedPayoutMonth,
      );
  const payoutSummary = payoutMonthPayments.reduce(
    (summary, item) => {
      const status = String(item?.status || "")
        .trim()
        .toLowerCase();
      const amount = Number(item?.projectedAmount) || 0;

      summary.total.count += 1;
      summary.total.amount += amount;

      if (summary[status]) {
        summary[status].count += 1;
        summary[status].amount += amount;
      }

      return summary;
    },
    {
      total: { count: 0, amount: 0 },
      approved: { count: 0, amount: 0 },
      pending: { count: 0, amount: 0 },
      rejected: { count: 0, amount: 0 },
    },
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

  const testIncome = revenueExpenseData.filter((item) => item.income);

  const testUnits = revenueExpenseData
    .filter((item) => item.units)
    .flatMap((item) => item.units);

  const totalSqft = testUnits.reduce(
    (sum, item) => sum + (Number(item?.sqft) || 0),
    0,
  );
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
    return getFinanceIncomeRecords(simpleRevenue);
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

  const snapshotFinancialsByYear = Object.fromEntries(
    incomeData.map((series) => {
      const income = series.data.reduce(
        (sum, value) => sum + (Number(value) || 0),
        0,
      );
      const expense = (
        expenseData.find((item) => item.group === series.group)?.data || []
      ).reduce((sum, value) => sum + (Number(value) || 0), 0);
      return [series.group, { income, expense, profitLoss: income - expense }];
    }),
  );
  const previousFiscalStartYear =
    Number(selectedFiscalYear.match(/\d{4}/)?.[0]) - 1;
  const previousIncomeSeries = incomeData.find(
    (series) =>
      Number(series.group.match(/\d{4}/)?.[0]) === previousFiscalStartYear,
  );
  const previousYearIncome =
    previousIncomeSeries?.data.reduce(
      (sum, value) => sum + (Number(value) || 0),
      0,
    ) || 0;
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
  const [projectionMonth, setProjectionMonth] = useState(() => new Date());
  useEffect(() => {
    const timer = window.setInterval(() => {
      const now = new Date();
      setProjectionMonth((previous) =>
        previous.getMonth() === now.getMonth() &&
        previous.getFullYear() === now.getFullYear()
          ? previous
          : now,
      );
    }, 60000);
    return () => window.clearInterval(timer);
  }, []);
  const incomeExpenseData = [...incomeData, ...expenseData].map((series) => ({
    ...series,
    data: projectFinanceSeries(
      series.data,
      series.group,
      series.name,
      projectionMonth,
    ).data,
  }));
  const projectionFlags = projectFinanceSeries(
    [],
    selectedFiscalYear,
    "Income",
    projectionMonth,
  ).projected;
  const [hiddenFinanceLegendItems, setHiddenFinanceLegendItems] = useState([]);
  useEffect(() => {
    setHiddenFinanceLegendItems([]);
  }, [selectedFiscalYear]);
  const toggleFinanceLegend = (label) =>
    setHiddenFinanceLegendItems((current) =>
      current.includes(label)
        ? current.filter((item) => item !== label)
        : [...current, label],
    );
  const visibleIncomeExpenseData = incomeExpenseData.map((series) => {
    const flags = projectFinanceSeries(
      [],
      series.group,
      series.name,
      projectionMonth,
    ).projected;
    return {
      ...series,
      data: series.data.map((value, index) =>
        hiddenFinanceLegendItems.includes(
          flags[index] ? "Projected" : series.name,
        )
          ? null
          : value,
      ),
    };
  });
  const financeProjectionLegend = (
    <div className="flex flex-wrap items-center justify-center gap-4 text-xs text-[#1E3D73]">
      {[
        { label: "Income", color: INVESTOR_INCOME_COLOR },
        { label: "Expense", color: INVESTOR_EXPENSE_COLOR },
        { label: "Projected", color: INVESTOR_PROJECTED_COLOR },
      ].map(({ label, color }) => (
        <button
          key={label}
          type="button"
          aria-pressed={!hiddenFinanceLegendItems.includes(label)}
          onClick={() => toggleFinanceLegend(label)}
          className={`flex items-center gap-1.5 ${hiddenFinanceLegendItems.includes(label) ? "opacity-40" : ""}`}
        >
          <span
            className="h-3 w-3 rounded-sm"
            style={{ backgroundColor: color }}
          />
          {label}
        </button>
      ))}
    </div>
  );
  const displayedIncomeSeries = incomeExpenseData.find(
    (series) => series.name === "Income" && series.group === selectedFiscalYear,
  );
  const displayedExpenseSeries = incomeExpenseData.find(
    (series) =>
      series.name === "Expense" && series.group === selectedFiscalYear,
  );
  const projectedIncomeTotal = Math.round(
    (displayedIncomeSeries?.data || []).reduce(
      (sum, value) => sum + (Number(value) || 0),
      0,
    ),
  );
  const projectedExpenseTotal = Math.round(
    (displayedExpenseSeries?.data || []).reduce(
      (sum, value) => sum + (Number(value) || 0),
      0,
    ),
  );
  const projectedProfitLoss = projectedIncomeTotal - projectedExpenseTotal;
  const projectedSnapshotFinancialsByYear = {
    ...snapshotFinancialsByYear,
    [currentFiscalYearLabel]: {
      income: projectedIncomeTotal,
      expense: projectedExpenseTotal,
      profitLoss: projectedProfitLoss,
    },
  };
  const projectedIncomeGrowth = previousYearIncome
    ? ((projectedIncomeTotal - previousYearIncome) / previousYearIncome) * 100
    : 0;
  const projectionAxisStep = 2_500_000;
  const highestProjectionValue = Math.max(
    0,
    ...(displayedIncomeSeries?.data || []),
    ...(displayedExpenseSeries?.data || []),
  );
  const incomeExpenseAxisMax = Math.max(
    7_500_000,
    Math.ceil(highestProjectionValue / projectionAxisStep) * projectionAxisStep,
  );
  const highestConvertedProjectionValue = convert(highestProjectionValue);
  const projectionDisplayScale =
    currency === "INR" || highestConvertedProjectionValue >= 100_000
      ? 100_000
      : 1_000;
  const projectionScaleLabel =
    projectionDisplayScale === 100_000 ? "Lakhs" : "Thousands";
  const projectionBarFractionDigits =
    currency === "INR" || projectionDisplayScale === 100_000 ? 2 : 1;
  const applyFinanceProjectionGradients = () => {
    window.requestAnimationFrame(() => {
      const chart = document.querySelector("#bargraph-finance-income");
      const svg = chart?.querySelector("svg");
      if (!svg) return;

      let defs = svg.querySelector("defs");
      if (!defs) {
        defs = document.createElementNS("http://www.w3.org/2000/svg", "defs");
        svg.prepend(defs);
      }

      const ensureGradient = (id, startColor, endColor) => {
        let gradient = svg.querySelector(`#${id}`);
        if (gradient) return;

        gradient = document.createElementNS(
          "http://www.w3.org/2000/svg",
          "linearGradient",
        );
        gradient.setAttribute("id", id);
        gradient.setAttribute("x1", "0%");
        gradient.setAttribute("y1", "0%");
        gradient.setAttribute("x2", "100%");
        gradient.setAttribute("y2", "0%");

        const start = document.createElementNS(
          "http://www.w3.org/2000/svg",
          "stop",
        );
        start.setAttribute("offset", "0%");
        start.setAttribute("stop-color", startColor);
        const end = document.createElementNS(
          "http://www.w3.org/2000/svg",
          "stop",
        );
        end.setAttribute("offset", "100%");
        end.setAttribute("stop-color", endColor);
        gradient.append(start, end);
        defs.append(gradient);
      };

      ensureGradient(
        "finance-income-gradient",
        INVESTOR_INCOME_COLOR,
        INVESTOR_INCOME_GRADIENT_END,
      );
      ensureGradient(
        "finance-expense-gradient",
        INVESTOR_EXPENSE_COLOR,
        INVESTOR_EXPENSE_GRADIENT_END,
      );

      svg.querySelectorAll("path, rect").forEach((bar) => {
        bar.style.transform = "";
        bar.style.transformBox = "";
        bar.style.transformOrigin = "";

        const fill = bar.getAttribute("fill")?.toLowerCase();
        if (fill === INVESTOR_INCOME_COLOR.toLowerCase()) {
          bar.setAttribute("fill", "url(#finance-income-gradient)");
        } else if (
          fill === INVESTOR_EXPENSE_COLOR.toLowerCase() ||
          fill === "#ff0000"
        ) {
          bar.setAttribute("fill", "url(#finance-expense-gradient)");
        }
      });

      const hideIncome = hiddenFinanceLegendItems.includes("Income");
      const hideExpense = hiddenFinanceLegendItems.includes("Expense");
      const visibleActualSeries =
        hideIncome !== hideExpense ? (hideIncome ? "Expense" : "Income") : null;

      if (!visibleActualSeries) return;

      const seriesGroup = svg.querySelector(
        `.apexcharts-series[seriesName="${visibleActualSeries}"]`,
      );
      if (!seriesGroup) return;

      seriesGroup.querySelectorAll("path, rect").forEach((bar) => {
        const dataPointIndex = Number(
          bar.getAttribute("j") ??
            bar.getAttribute("data:realIndex") ??
            bar.getAttribute("data-realIndex"),
        );

        if (
          !Number.isInteger(dataPointIndex) ||
          projectionFlags[dataPointIndex]
        ) {
          return;
        }

        bar.style.transformBox = "fill-box";
        bar.style.transformOrigin = "center";
        bar.style.transform = "scaleX(1.95)";
      });
    });
  };

  const incomeExpenseOptions = {
    states: {
      hover: { filter: { type: "none" } },
      active: { filter: { type: "none" } },
    },
    chart: {
      id: "income-vs-expense-bar",
      animations: {
        enabled: false, // ✅ disables all animations
      },
      events: {
        mounted: applyFinanceProjectionGradients,
        updated: applyFinanceProjectionGradients,
        dataPointSelection: () => {
          startTransition(() => {
            navigate("/app/dashboard/finance-dashboard1/monthly-profit-loss");
          });
        },
      },
      toolbar: { show: false },
      fontFamily: "Poppins-Regular",
      foreColor: "#1E3D73",
    },
    colors: [
      ({ dataPointIndex }) =>
        projectionFlags[dataPointIndex]
          ? INVESTOR_PROJECTED_INCOME_COLOR
          : INVESTOR_INCOME_COLOR,
      ({ dataPointIndex }) =>
        projectionFlags[dataPointIndex]
          ? INVESTOR_PROJECTED_EXPENSE_COLOR
          : INVESTOR_EXPENSE_COLOR,
    ],
    plotOptions: {
      bar: {
        horizontal: false,
        columnWidth: "70%",
        borderRadius: 5,
        dataLabels: {
          position: "top",
        },
      },
    },
    legend: {
      show: false,
      position: "top",
      labels: { colors: "#1E3D73" },
    },
    dataLabels: {
      enabled: true,
      formatter: (value) =>
        Number(value) > 0
          ? formatGraphScaleAmount(
              value,
              convert,
              projectionDisplayScale,
              projectionBarFractionDigits,
              "en-US",
            )
          : "",
      offsetY: -20,
      style: { colors: ["#1E3D73"], fontSize: "12px", fontWeight: 600 },
      background: { enabled: false },
    },
    stroke: {
      show: true,
      width: 2,
      colors: ["#ffffff"],
    },
    grid: { padding: { left: 24, right: 24 } },
    xaxis: {
      tickPlacement: "between",
      crosshairs: { show: false },
      labels: { style: { colors: "#1E3D73" } },
    },
    yaxis: {
      min: 0,
      max: incomeExpenseAxisMax,
      tickAmount: incomeExpenseAxisMax / projectionAxisStep,
      forceNiceScale: false,
      title: {
        text: `Amount In ${projectionScaleLabel} (${currency})`,
        style: { color: "#1E3D73" },
      },
      labels: {
        formatter: (value) =>
          currency === "INR"
            ? `${Math.round(value / 100_000)}`
            : `${Math.round(convert(value) / 1_000)}`,
        style: { colors: "#1E3D73" },
      },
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
        formatter: (value) => {
          const formattedValue = formatGraphAmount(value, currency, convert);
          if (currency === "AED") {
            return `<span style="display:inline-flex;align-items:center;gap:0.3em;direction:ltr;white-space:nowrap;font-size:inherit;line-height:1;vertical-align:middle;">${AED_TOOLTIP_SYMBOL}<span style="display:inline-block;line-height:1;">${formattedValue}</span></span>`;
          }
          return `${INVESTOR_CURRENCY_SYMBOLS[currency] || currency} ${formattedValue}`;
        },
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

  const { mutate: updatePayoutApproval, isPending: isPayoutApprovalPending } =
    useMutation({
      mutationFn: async ({ row, action, reason }) => {
        if (!row.canApproveBudget || row.status !== "Pending")
          throw new Error("This budget is not eligible for approval actions");
        return action === "approve"
          ? axios.patch("/api/budget/approve-budget", { budgetId: row._id })
          : axios.patch(`/api/budget/reject-budget/${row._id}`, { reason });
      },
      onSuccess: async (_response, { row, action }) => {
        const status = action === "approve" ? "Approved" : "Rejected";
        payoutQueryClient.setQueryData(
          ["budgetData", "finance-dashboard1"],
          (rows) =>
            Array.isArray(rows)
              ? rows.map((item) =>
                  item._id === row._id
                    ? {
                        ...item,
                        status,
                        ...(action === "approve" && currentApproverName
                          ? { approverName: currentApproverName }
                          : {}),
                      }
                    : item,
                )
              : rows,
        );
        payoutQueryClient.setQueryData(["pendingApprovalsBudget"], (rows) =>
          Array.isArray(rows)
            ? rows.filter((item) => item._id !== row._id)
            : rows,
        );
        setPayoutDetails((current) =>
          current?._id === row._id
            ? {
                ...current,
                status,
                ...(action === "approve" && currentApproverName
                  ? { approverName: currentApproverName }
                  : {}),
              }
            : current,
        );
        setPayoutRejectRow(null);
        setPayoutRejectReason("");
        toast.success(`Budget ${status.toLowerCase()} successfully`);
        await Promise.all(
          [
            ["budgetData", "finance-dashboard1"],
            ["pendingApprovalsBudget"],
            ["budgetHistory"],
            ["allBudgets"],
          ].map((queryKey) =>
            payoutQueryClient.invalidateQueries({
              queryKey,
              refetchType: "all",
            }),
          ),
        );
      },
      onError: (error) =>
        toast.error(
          error.response?.data?.message ||
            error.message ||
            "Unable to update budget",
        ),
    });
  const viewPayout = async (row) => {
    setPayoutDetails(row);
    try {
      const response = await axios.get("/api/budget/company-budget");
      const details = response.data?.allBudgets?.find(
        (item) => item._id === row._id,
      );
      if (details)
        setPayoutDetails((current) =>
          current?._id === row._id ? { ...row, ...details } : current,
        );
    } catch (error) {
      console.error("Unable to fetch payment details", error);
    }
  };
  const payoutInvoiceFilesForRow = (row) =>
    Array.isArray(row?.invoices) && row.invoices.some((file) => file?.link)
      ? row.invoices.filter((file) => file?.link)
      : row?.invoice?.link
        ? [row.invoice]
        : [];
  const validPayoutName = (value) => {
    const name = String(value || "").trim();
    return name && !["-", "--", "\u2013", "\u2014"].includes(name) ? name : "";
  };
  const payoutApproverName = (row) => {
    if (row.status === "Rejected") {
      return validPayoutName(row.rejectedByName) || "\u2014";
    }

    if (row.status === "Approved") {
      return (
        validPayoutName(row.approverName) ||
        validPayoutName(row.requiredApprover) ||
        "\u2014"
      );
    }

    return (
      validPayoutName(row.requiredApprover) ||
      validPayoutName(row.approverName) ||
      "\u2014"
    );
  };
  const marchPaymentColumns = [
    { id: "srNo", label: "Sr No", width: 70 },
    { id: "expanseName", label: "Expense Name", width: 200 },
    {
      id: "department",
      label: "Expense Department",
      width: 170,
      valueGetter: ({ data }) =>
        data.department?.name || data.department || "\u2014",
      renderCell: (row) => row.department?.name || row.department || "\u2014",
    },
    {
      id: "projectedAmount",
      label: "Amount",
      width: 120,
      renderCell: (row) => inrFormat(row.projectedAmount || 0),
    },
    {
      id: "dueDate",
      label: "Due Date",
      width: 130,
      valueGetter: ({ data }) =>
        data.dueDate ? humanDate(data.dueDate) : "\u2014",
      renderCell: (row) => (row.dueDate ? humanDate(row.dueDate) : "\u2014"),
    },
    {
      id: "approvalLevel",
      label: "Level",
      width: 100,
      renderCell: (row) => row.approvalLevel || "--",
    },
    {
      id: "requiredApprover",
      label: "Approver Name",
      width: 140,
      valueGetter: ({ data }) => payoutApproverName(data),
      renderCell: payoutApproverName,
    },
    {
      id: "status",
      label: "Status",
      width: 120,
      renderCell: (row) => <StatusChip status={row.status} />,
    },
    { id: "expanseType", label: "Expense Type", hide: true },
    { id: "paymentType", label: "Payment Type", hide: true },
    { id: "actualAmount", label: "Actual Amount", hide: true },
    {
      id: "unitName",
      label: "Unit",
      hide: true,
      valueGetter: ({ data }) => data.unit?.unitName || "\u2014",
    },
    {
      id: "unitNo",
      label: "Unit No",
      hide: true,
      valueGetter: ({ data }) => data.unit?.unitNo || "\u2014",
    },
    {
      id: "buildingName",
      label: "Building",
      hide: true,
      valueGetter: ({ data }) => data.unit?.building?.buildingName || "\u2014",
    },
    {
      id: "invoiceName",
      label: "Invoice Name",
      hide: true,
      valueGetter: ({ data }) => {
        const files = payoutInvoiceFilesForRow(data);
        return `${files.length} ${files.length === 1 ? "file" : "files"} uploaded`;
      },
    },
    {
      id: "invoiceDate",
      label: "Invoice Date",
      hide: true,
      valueGetter: ({ data }) => {
        const files = payoutInvoiceFilesForRow(data);
        const date = data.invoice?.date || data.invoiceDate || files[0]?.date;
        return date ? humanDate(date) : "\u2014";
      },
    },
    { id: "isPaid", label: "Paid Status", hide: true },
    {
      id: "invoiceFile",
      label: "Invoice File",
      hide: true,
      valueGetter: ({ data }) =>
        payoutInvoiceFilesForRow(data)
          .map((file) => file.link)
          .join(", ") || "\u2014",
    },
    { id: "rejectedByName", label: "Rejected By", hide: true },
    { id: "category", label: "Category", hide: true },
    {
      id: "actions",
      label: "Action",
      width: 115,
      renderCell: (row) => (
        <div className="flex items-center gap-2">
          <button
            type="button"
            aria-label="View payment"
            onClick={() => viewPayout(row)}
            className="rounded-lg bg-[#eaf4ff] p-2 text-[#1E3D73]"
          >
            <MdOutlineRemoveRedEye size={18} />
          </button>
          <ThreeDotMenu
            buttonSx={{
              color: "#1E3D73",
              backgroundColor: "#eaf4ff",
              borderRadius: 2,
            }}
            disabled={
              isPayoutApprovalPending ||
              row.status !== "Pending" ||
              !row.canApproveBudget ||
              row.expanseType === "Reimbursement"
            }
            menuItems={[
              {
                label: "Approve",
                onClick: () => updatePayoutApproval({ row, action: "approve" }),
              },
              {
                label: "Reject",
                onClick: () => {
                  setPayoutRejectReason("");
                  setPayoutRejectRow(row);
                },
              },
            ]}
          />
        </div>
      ),
    },
  ];
  const now = new Date();
  const monthYear = now.toLocaleString("default", {
    month: "long",
    year: "numeric",
  });

  //-----------------------------------------------------Table Rental Payments------------------------------------------------------//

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
      permission: PERMISSIONS.FINANCE1_STATUTORY_PAYMENTS_DONUT.value,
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
      permission: PERMISSIONS.FINANCE1_RENTAL_PAYMENTS_DONUT.value,
    },
  ];

  const allowedDonutCharts = donutChartConfigs.filter(
    (widget) =>
      !widget.permission || userPermissions.includes(widget.permission),
  );
  //------------------------PAGE ACCESS DONUT END-------------------//

  //------------------------PAGE ACCESS MUI START-------------------//
  const muiTableConfigs = [
    {
      layout: 1,
      key: "financePayouts",
      Title: (
        <span className="inline-flex items-baseline gap-1.5 whitespace-nowrap text-[0.82em] leading-none text-[#1E3D73] min-[1800px]:gap-2 min-[1800px]:text-[1em]">
          <InvestorHeaderLogo />
          <span className="inline-flex items-baseline whitespace-nowrap leading-none">
            {`PAYMENTS - ${dayjs().format("MMMM YYYY").toUpperCase()}`}
          </span>
        </span>
      ),
      columns: marchPaymentColumns,
      rows: payoutMonthPayments.map((item, index) => ({
        srNo: index + 1,
        ...item,
        dueDate: item.dueDate,
      })),
      rowKey: "_id",
      scroll: true,
      rowsToDisplay: payoutMonthPayments.length,
      scrollHeight: 780,

      permission: PERMISSIONS.FINANCE1_PAYOUTS_MUI_TABLE.value,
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
      data: visibleIncomeExpenseData,
      options: incomeExpenseOptions,
      chartId: "bargraph-finance-income",
      title: (
        <span className="inline-flex flex-wrap items-baseline gap-2 leading-none text-[#1E3D73]">
          <InvestorHeaderLogo />
          <span>FINANCE INCOME V/S EXPENSE - {selectedFiscalYear}</span>
        </span>
      ),
      onYearChange: setSelectedFiscalYear,

      permission: PERMISSIONS.FINANCE1_INCOME_EXPENSE_YEARLY_GRAPH.value,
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
  //     permission: PERMISSIONS.FINANCE1_INCOME_DATA_CARD.value,
  //   },
  //   {
  //     layout: 1,
  //     key: "financeExpenseDataCard",
  //     data: {
  //       ...expenseCardData,
  //     },
  //     highlightNegativePositive: false,
  //     permission: PERMISSIONS.FINANCE1_EXPENSE_DATA_CARD.value,
  //   },
  //   {
  //     layout: 1,
  //     key: "financePlDataCard",
  //     data: {
  //       ...netSavingsCardData,
  //     },
  //     highlightNegativePositive: true,
  //     permission: PERMISSIONS.FINANCE1_PL_DATA_CARD.value,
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
      permission: PERMISSIONS.FINANCE1_INCOME_DATA_CARD.value,
    },
    {
      layout: 3,
      key: "financeExpenseCard",
      component: FinanceCard,
      props: expenseCardData,
      permission: PERMISSIONS.FINANCE1_EXPENSE_DATA_CARD.value,
    },
    {
      layout: 3,
      key: "financeNetSavingsCard",
      component: FinanceCard,
      props: {
        ...netSavingsCardData,
        highlightNegativePositive: true,
      },
      permission: PERMISSIONS.FINANCE1_PL_DATA_CARD.value,
    },
  ];

  const allowedFinanceCards = financeCardConfigs.filter(
    (card) => !card.permission || userPermissions.includes(card.permission),
  );
  //------------------------PAGE ACCESS FINANCE CARDS END-------------------//

  const dueTasksConfigs = [
    {
      key: PERMISSIONS.FINANCE1_EXECUTIVE_WISE_DUE_TASKS.value,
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
    (widget) => !widget.key || userPermissions.includes(widget.key),
  );

  //------------------------PAGE ACCESS FINANCE DATA CARD END-------------------//

  // LIST OF WIDGETS

  const finance1ExtraGraphs = [
    {
      path: "monthly-income-breakdown",
      permission: PERMISSIONS.FINANCE1_MONTHLY_INCOME_BREAKDOWN.value,
      Component: InvestorAnnualMonthlyMixIncome,
    },
    {
      path: "inventory-vs-occupancy",
      permission: PERMISSIONS.FINANCE1_INVENTORY_VS_OCCUPANCY.value,
      Component: InvestorOccupiedInventoryGraph,
    },
    {
      path: "active-unique-clients",
      permission: PERMISSIONS.FINANCE1_ACTIVE_UNIQUE_CLIENTS.value,
      Component: InvestorUniqueClientsGraph,
    },
    {
      path: "real-estate-owned",
      permission: PERMISSIONS.FINANCE1_REAL_ESTATE_OWNED.value,
      Component: InvestorAppreciationCenter,
    },
  ];
  const allowedExtraGraphs = finance1ExtraGraphs.filter((graph) =>
    userPermissions.includes(graph.permission),
  );
  const renderExtraGraph = ({ path, Component }) => (
    <div key={path} className="flex flex-col gap-2">
      <Component
        hasPermission={(permission) => userPermissions.includes(permission)}
      />
    </div>
  );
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
          chartHeight={360}
          chartTopContent={financeProjectionLegend}
          title={item.title}
          sectionBorderColor="#1E3D73"
          sectionBodyBorderColor="#9FB2CF"
          headerRightContent={
            <div className="flex items-center justify-center gap-2 rounded-lg border border-[#aec6fb] bg-[#dbe4ff] px-3 py-2 text-body font-pmedium uppercase text-[#274784]">
              <span>Projection:</span>
              <span>
                {formatGraphAmount(projectedIncomeTotal, currency, convert)}
              </span>
            </div>
          }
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
      layout: 1,
      compactTop: true,
      widgets: userPermissions.includes(
        PERMISSIONS.FINANCE1_BIZNEST_THREE_YEARS_SNAPSHOT.value,
      )
        ? [
            <InvestorDashboard
              key="finance1-investor-snapshot"
              snapshotOnly
              snapshotFinancialsByYear={projectedSnapshotFinancialsByYear}
              snapshotRoute="/app/dashboard/finance-dashboard1/biznest-3-years-snapshot"
            />,
          ]
        : [],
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
    //       route={"/app/dashboard/finance-dashboard1/data"}
    //     />,
    //     <Card
    //       icon={<MdOutlineMiscellaneousServices />}
    //       title="Settings"
    //       route={"/app/dashboard/finance-dashboard1/settings"}
    //     />,
    //   ],
    // },
    {
      layout: 1,
      compactTop: true,
      widgets: userPermissions.includes(
        PERMISSIONS.FINANCE1_CASHFLOW_YEARLY_GRAPH.value,
      )
        ? [
            <FinanceCashflow
              key="finance1-cashflow"
              financialSeries={[...incomeData, ...expenseData]}
              now={projectionMonth}
            />,
          ]
        : [],
    },

    {
      layout: 1,
      compactTop: true,
      widgets: allowedExtraGraphs.map(renderExtraGraph),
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
          <DonutChart
            centerLabel={config.centerLabel}
            labels={config.labels}
            colors={config.colors}
            series={config.series}
            tooltipValue={config.tooltipValue}
            tooltipFormatter={config.tooltipFormatter}
          />
        </WidgetSection>
      )),
    },

    {
      layout: allowedMuiTables.length,
      compactTop: true,
      widgets: allowedMuiTables.map((item) => (
        <WidgetSection
          key={item.key}
          title={item.Title}
          border
          normalCase
          borderColor="#1E3D73"
          bodyBorderColor="#9FB2CF"
          headerContentClassName="min-h-[42px]"
          headerRightContent={
            <div className="flex flex-wrap items-center justify-end gap-1.5 lg:flex-nowrap min-[1800px]:gap-2">
              <span className="inline-flex items-center whitespace-nowrap rounded-lg border border-[#aec6fb] bg-[#dbe4ff] px-2 py-1.5 text-xs font-pmedium uppercase text-[#274784] min-[1800px]:px-3 min-[1800px]:py-2 min-[1800px]:text-sm">
                TOTAL: {payoutSummary.total.count} |{" "}
                {inrFormat(payoutSummary.total.amount)}
              </span>
              <span className="inline-flex items-center whitespace-nowrap rounded-lg border border-[#9bd8ba] bg-[#eafbf3] px-2 py-1.5 text-xs font-pmedium uppercase text-[#16875d] min-[1800px]:px-3 min-[1800px]:py-2 min-[1800px]:text-sm">
                APPROVAL: {payoutSummary.approved.count} |{" "}
                {inrFormat(payoutSummary.approved.amount)}
              </span>
              <span className="inline-flex items-center whitespace-nowrap rounded-lg border border-[#f2cf83] bg-[#fff7df] px-2 py-1.5 text-xs font-pmedium uppercase text-[#b7791f] min-[1800px]:px-3 min-[1800px]:py-2 min-[1800px]:text-sm">
                PENDING: {payoutSummary.pending.count} |{" "}
                {inrFormat(payoutSummary.pending.amount)}
              </span>
              <span className="inline-flex items-center whitespace-nowrap rounded-lg border border-[#f3aaaa] bg-[#fff0f0] px-2 py-1.5 text-xs font-pmedium uppercase text-[#d64545] min-[1800px]:px-3 min-[1800px]:py-2 min-[1800px]:text-sm">
                REJECTED: {payoutSummary.rejected.count} |{" "}
                {inrFormat(payoutSummary.rejected.amount)}
              </span>
            </div>
          }
        >
          <div
            className="text-[#1E3D73] [&_.ag-cell]:!text-[#1E3D73] [&_.ag-header-cell-text]:!text-[#1E3D73] [&_.ag-icon]:!text-[#1E3D73] [&_.ag-paging-panel]:!text-[#1E3D73] [&_.MuiChip-label]:!text-[#1E3D73] [&_.MuiInputBase-input]:!text-[#1E3D73] [&_.MuiInputLabel-root]:!text-[#1E3D73] [&_button]:!text-[#1E3D73]"
            style={{
              "--ag-foreground-color": "#1E3D73",
              "--ag-header-foreground-color": "#1E3D73",
              "--ag-icon-color": "#1E3D73",
            }}
          >
            <AgTable
              showTableControls={false}
              hideTitle
              data={item.rows}
              columns={item.columns.map(
                ({ id, label, width, hide, valueGetter, renderCell }) => ({
                  field: id,
                  headerName: label,
                  width,
                  hide,
                  valueGetter,
                  minWidth: id === "actions" ? 115 : 80,
                  flex: id === "srNo" ? undefined : 1,
                  cellStyle: { color: "#1E3D73" },
                  headerClass: "!text-[#1E3D73]",
                  sortable: id !== "actions",
                  filter: ["department", "projectedAmount", "status"].includes(
                    id,
                  ),
                  pinned: id === "actions" ? "right" : undefined,
                  cellRenderer: (params) => {
                    const value = renderCell
                      ? renderCell(params.data)
                      : params.value;
                    return value == null || value === "" || value === "--"
                      ? "\u2014"
                      : value;
                  },
                }),
              )}
              useMeetingTableCard={false}
              search
              showDateControls={false}
            />
          </div>
        </WidgetSection>
      )),
    },
  ];

  const visibleTechWidgets = techWidgets.filter(
    (section) => Array.isArray(section?.widgets) && section.widgets.length > 0,
  );

  const extraGraphPage = finance1ExtraGraphs.find(
    (graph) =>
      location.pathname === `/app/dashboard/finance-dashboard1/${graph.path}`,
  );
  if (extraGraphPage) {
    return userPermissions.includes(extraGraphPage.permission) ? (
      <div className="px-4">{renderExtraGraph(extraGraphPage)}</div>
    ) : (
      <Navigate to="/unauthorized" replace />
    );
  }
  if (location.pathname.endsWith("/biznest-3-years-snapshot")) {
    return userPermissions.includes(
      PERMISSIONS.FINANCE1_BIZNEST_THREE_YEARS_SNAPSHOT.value,
    ) ? (
      <div className="px-4">
        <InvestorDashboard
          snapshotOnly
          snapshotFinancialsByYear={projectedSnapshotFinancialsByYear}
          snapshotRoute="/app/dashboard/finance-dashboard1/biznest-3-years-snapshot"
        />
      </div>
    ) : (
      <Navigate to="/unauthorized" replace />
    );
  }
  if (
    isDepartmentsLoading ||
    isTasksLoading ||
    isRevenueExpenseLoading ||
    isBudgetDataLoading ||
    isSimpleRevenueLoading
  ) {
    return <FinanceLoadingSkeleton variant="dashboard1" />;
  }

  return (
    <div className="content-reveal flex flex-col gap-4">
      <MuiModal
        title={
          <span className="text-subtitle font-pmedium text-primary uppercase">
            Pending Approvals Budget Summary
          </span>
        }
        widthClass="w-[94vw] max-w-[768px]"
        open={Boolean(payoutRejectRow)}
        onClose={() => {
          if (!isPayoutApprovalPending) setPayoutRejectRow(null);
        }}
      >
        <form
          className="flex flex-col gap-4"
          onSubmit={(event) => {
            event.preventDefault();
            if (payoutRejectReason.trim() && !isPayoutApprovalPending)
              updatePayoutApproval({
                row: payoutRejectRow,
                action: "reject",
                reason: payoutRejectReason.trim(),
              });
          }}
        >
          <TextField
            id="payout-reject-reason"
            label="Reason"
            placeholder="Enter the reason"
            multiline
            fullWidth
            rows={4}
            required
            value={payoutRejectReason}
            onChange={(event) => setPayoutRejectReason(event.target.value)}
            disabled={isPayoutApprovalPending}
          />
          <button
            type="submit"
            disabled={isPayoutApprovalPending || !payoutRejectReason.trim()}
            className="w-full rounded-md bg-[#1E3D73] px-4 py-2 text-white"
          >
            {isPayoutApprovalPending ? "Submitting..." : "Submit"}
          </button>
        </form>
      </MuiModal>
      <MuiModal
        title={
          <span className="font-pbold font-bold text-[#345580]">
            {payoutDetails?.status === "Pending"
              ? "Pending Approvals Budget Summary"
              : payoutDetails?.status === "Approved"
                ? "Department-Invoice Approval Budget Summary"
                : "Budget Summary"}
          </span>
        }
        widthClass="w-[94vw] max-w-[768px]"
        open={Boolean(payoutDetails)}
        onClose={() => setPayoutDetails(null)}
      >
        {payoutDetails?.status === "Approved" ? (
          <div className="space-y-3 text-[#345580]">
            <PayoutDetail title="Sr No" detail={payoutDetails.srNo} />
            {[
              [
                "Department",
                payoutDetails.department?.name || payoutDetails.department,
              ],
              ["Expense Name", payoutDetails.expanseName],
              ["Expense Type", payoutDetails.expanseType],
              ["Payment Type", payoutDetails.paymentType],
              [
                "Projected Amount",
                `INR ${inrFormat(payoutDetails.projectedAmount || 0)}`,
              ],
              [
                "Actual Amount",
                `INR ${inrFormat(payoutDetails.actualAmount || 0)}`,
              ],
              ["Unit", payoutDetails.unit?.unitName],
              ["Unit No", payoutDetails.unit?.unitNo],
              ["Building", payoutDetails.unit?.building?.buildingName],
              [
                "Due Date",
                payoutDetails.dueDate
                  ? humanDate(payoutDetails.dueDate)
                  : "\u2014",
              ],
              [
                "Invoice Name",
                `${payoutInvoiceFiles.length} ${payoutInvoiceFiles.length === 1 ? "file" : "files"} uploaded`,
              ],
              [
                "Invoice Date",
                payoutDetails.invoice?.date ||
                payoutDetails.invoiceDate ||
                payoutInvoiceFiles[0]?.date
                  ? humanDate(
                      payoutDetails.invoice?.date ||
                        payoutDetails.invoiceDate ||
                        payoutInvoiceFiles[0]?.date,
                    )
                  : "\u2014",
              ],
              ["Approval Status", payoutDetails.status],
              [
                "Approver Name",
                payoutDetails.approverName || payoutDetails.requiredApprover,
              ],
              ["Paid Status", payoutDetails.isPaid],
            ].map(([title, detail]) => (
              <PayoutDetail
                key={title}
                title={title}
                detail={detail ?? "\u2014"}
              />
            ))}
            <PayoutDetail
              title="Invoice File"
              detail={
                payoutInvoiceFiles.length ? (
                  <span className="flex max-w-full flex-wrap gap-2">
                    {payoutInvoiceFiles.map((file, index) => (
                      <a
                        key={file.id || index}
                        href={file.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="rounded-full border border-[#345580] px-3 py-1 text-[#345580] text-xs break-all"
                      >
                        {file.name || `Invoice ${index + 1}`}
                      </a>
                    ))}
                  </span>
                ) : (
                  "\u2014"
                )
              }
            />
            <PayoutDetail title="Level" detail={payoutDetails.approvalLevel} />
          </div>
        ) : (
          payoutDetails && (
            <div className="flex flex-col gap-4 text-[#345580]">
              <PayoutDetail title="Sr No" detail={payoutDetails.srNo} />
              <PayoutDetail
                title="Department"
                detail={
                  payoutDetails.department?.name || payoutDetails.department
                }
              />
              <PayoutDetail
                title="Expense Name"
                detail={payoutDetails.expanseName}
              />
              <PayoutDetail
                title="Expense Type"
                detail={payoutDetails.expanseType}
              />
              <PayoutDetail
                title="Payment Type"
                detail={payoutDetails.paymentType}
              />
              <PayoutDetail
                title="Projected Amount"
                detail={`INR ${inrFormat(payoutDetails.projectedAmount || 0)}`}
              />
              <PayoutDetail
                title="Actual Amount"
                detail={`INR ${inrFormat(payoutDetails.actualAmount || 0)}`}
              />
              <PayoutDetail
                title="Approval Status"
                detail={payoutDetails.status}
              />
              {payoutDetails.status === "Rejected" && (
                <PayoutDetail
                  title="Rejected By"
                  detail={payoutDetails.rejectedByName}
                />
              )}
              <PayoutDetail title="Paid Status" detail={payoutDetails.isPaid} />
              <PayoutDetail
                title="Due Date"
                detail={
                  payoutDetails.dueDate
                    ? humanDate(payoutDetails.dueDate)
                    : undefined
                }
              />
              <PayoutDetail
                title="Level"
                detail={payoutDetails.approvalLevel}
              />
              {payoutDetails.status === "Approved" && (
                <PayoutDetail
                  title="Approver Name"
                  detail={
                    payoutDetails.approverName || payoutDetails.requiredApprover
                  }
                />
              )}
              {payoutDetails.unit?.unitNo && (
                <PayoutDetail
                  title="Unit No"
                  detail={payoutDetails.unit.unitNo}
                />
              )}
              {payoutDetails.category && (
                <PayoutDetail
                  title="Category"
                  detail={payoutDetails.category}
                />
              )}
            </div>
          )
        )}
      </MuiModal>
      <div className="flex flex-col gap-4 px-4">
        <div className="overflow-hidden rounded-lg">
          <div className="relative h-56 w-full md:h-[17rem] xl:h-[19rem]">
            <img
              src={financeBanner}
              alt="Finance dashboard banner"
              className="absolute inset-y-0 right-0 h-full w-full object-cover object-center sm:w-[75%] lg:w-[68%]"
              style={{
                WebkitMaskImage:
                  "linear-gradient(to right, transparent 0%, black 20%, black 100%)",
                maskImage:
                  "linear-gradient(to right, transparent 0%, black 20%, black 100%)",
              }}
            />
            <div
              aria-hidden="true"
              className="absolute inset-y-0 left-0 w-[61%] bg-white/75"
              style={{
                WebkitMaskImage:
                  "linear-gradient(to right, black 0%, black 74%, transparent 100%)",
                maskImage:
                  "linear-gradient(to right, black 0%, black 74%, transparent 100%)",
              }}
            />
            <div className="absolute inset-y-0 left-0 flex w-[61%] flex-col py-4 sm:py-6">
              <p className="font-pregular text-xs uppercase tracking-[0.02em] text-[#1E3D73] sm:text-base lg:text-[15px]">
                Finance Dashboard
              </p>
              <h1 className="mt-6 max-w-full whitespace-nowrap font-serif text-3xl font-semibold leading-[0.88] text-[#1E3D73] drop-shadow-sm sm:mt-10 sm:text-5xl lg:text-5xl min-[1800px]:text-[56px]">
                FINANCE <span className="text-[#E64B4B]">DASHBOARD</span>
              </h1>
              <p className="mt-5 max-w-full font-pmedium text-xl leading-[0.94] text-[#1E3D73] sm:mt-8 sm:text-3xl md:whitespace-nowrap lg:text-[36px] min-[1800px]:text-[42px]">
                Finance, Performance &amp; Insights
              </p>
            </div>
            {settingsCards.length > 0 && (
              <nav
                aria-label="Finance dashboard navigation"
                className="absolute bottom-0 left-0 z-10 flex w-fit max-w-[61%] items-end gap-6 overflow-x-auto px-3 sm:gap-8 sm:px-4 lg:w-[50%] lg:max-w-none lg:justify-between lg:gap-2 min-[1700px]:w-fit min-[1700px]:max-w-[61%] min-[1700px]:justify-start min-[1700px]:gap-10"
              >
                {["Annual KPA", "KRA", "Handbook", "Performance Summary"].map(
                  (label) => (
                    <button
                      key={label}
                      type="button"
                      className="group relative inline-flex shrink-0 items-center pb-0 pt-6 font-pmedium text-xs text-[#1E3D73] focus-visible:outline-none sm:text-sm min-[1700px]:text-base"
                    >
                      {label}
                      <span className="absolute inset-x-0 bottom-0 h-0.5 origin-left scale-x-0 bg-[#E64B4B] transition-transform duration-200 group-hover:scale-x-100 group-focus-visible:scale-x-100" />
                    </button>
                  ),
                )}
                <FinanceDashboardMenu
                  cards={settingsCards}
                  sections={menuSections}
                  itemMeta={menuItemMeta}
                />
              </nav>
            )}
          </div>
        </div>
        <FinanceDashboard1Summary
          assetValueOwned={
            APPRECIATION_BASE_VALUATION +
            APPRECIATION_MONTHLY_INCREMENT *
              Math.max(
                0,
                fiscalMonthIndex(projectionMonth) -
                  APPRECIATION_PROJECTION_START_INDEX,
              )
          }
          inventorySummary={inventoryGraphSummary()}
          uniqueClientsSummary={uniqueClientsSummary}
          income={projectedIncomeTotal}
          expense={projectedExpenseTotal}
          profitLoss={projectedProfitLoss}
          incomeGrowth={projectedIncomeGrowth}
          totalSqft={totalSqft}
          fiscalYear={selectedFiscalYear}
          userPermissions={userPermissions}
        />
      </div>
      {visibleTechWidgets.map((section, index) => (
        <div
          key={index}
          className={index === 0 ? "-mt-4" : section.compactTop ? "-mt-8" : ""}
        >
          <WidgetSection layout={section?.layout}>
            {section?.widgets}
          </WidgetSection>
        </div>
      ))}
    </div>
  );
};

export default FinanceDashboard1;
