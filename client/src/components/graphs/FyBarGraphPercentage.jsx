import React, { useCallback, useEffect, useMemo, useState } from "react";
import Chart from "react-apexcharts";
import dayjs from "dayjs";
import { inrFormat } from "../../utils/currencyFormat";
import SecondaryButton from "../SecondaryButton";
import { MdNavigateBefore, MdNavigateNext } from "react-icons/md";
import WidgetSection from "../WidgetSection";
import DashboardBarChart from "../dashboard/DashboardBarChart";
import DashboardSection from "../dashboard/DashboardSection";
import PeriodPager from "../dashboard/PeriodPager";
import { useCurrency } from "../../context/CurrencyContext";

const getCurrentFinancialYearStart = () => {
  const today = dayjs();
  return today.month() < 3 ? today.year() - 1 : today.year();
};

const getFinancialYear = (dateStr) => {
  const date = dayjs(dateStr);
  if (!date.isValid()) return null;
  const year = date.month() < 3 ? date.year() - 1 : date.year();
  return `FY ${year}-${String((year + 1) % 100).padStart(2, "0")}`;
};

const getFinancialYearStart = (dateStr) => {
  const date = dayjs(dateStr);
  if (!date.isValid()) return null;
  return date.month() < 3 ? date.year() - 1 : date.year();
};

const getMonthsWithYearLabels = (fyLabel) => {
  if (!fyLabel?.startsWith("FY")) return [];
  const [startYearStr] = fyLabel.replace("FY", "").split("-");
  const startYear = parseInt(startYearStr);
  if (isNaN(startYear)) return [];

  const endYear = startYear + 1;
  return [
    { month: "Apr", label: `Apr-${String(startYear).slice(-2)}` },
    { month: "May", label: `May-${String(startYear).slice(-2)}` },
    { month: "Jun", label: `Jun-${String(startYear).slice(-2)}` },
    { month: "Jul", label: `Jul-${String(startYear).slice(-2)}` },
    { month: "Aug", label: `Aug-${String(startYear).slice(-2)}` },
    { month: "Sep", label: `Sep-${String(startYear).slice(-2)}` },
    { month: "Oct", label: `Oct-${String(startYear).slice(-2)}` },
    { month: "Nov", label: `Nov-${String(startYear).slice(-2)}` },
    { month: "Dec", label: `Dec-${String(startYear).slice(-2)}` },
    { month: "Jan", label: `Jan-${String(endYear).slice(-2)}` },
    { month: "Feb", label: `Feb-${String(endYear).slice(-2)}` },
    { month: "Mar", label: `Mar-${String(endYear).slice(-2)}` },
  ];
};

const PROJECTED_SERIES_PREFIX = "Projected ";
const ACTUAL_RANK_PREFIX = "Actual Rank ";
const PROJECTED_RANK_PREFIX = "Projected Rank ";
const INVESTOR_ACTUAL_STACK_ORDER = [
  "Co-Working",
  "Flexy Desk",
  "Virtual Office",
  "Meeting",
  "Day Pass",
  "Alternate",
];
const INVESTOR_PROJECTED_STACK_ORDER = [
  "Co-Working",
  "Flexy Desk",
  "Virtual Office",
  "Meeting",
  "Day Pass",
  "Alternate",
].map((vertical) => `${PROJECTED_SERIES_PREFIX}${vertical}`);
const INVESTOR_PROJECTED_COLORS = [
  "#3c3c3c",
  "#525252",
  "#616161",
  "#787878",
  "#9e9e9e",
  "#b4b4b4",
];
const INVESTOR_ACTUAL_COLORS = {
  "Co-Working": "#365D96",
  "Flexy Desk": "#0077B6",
  Meeting: "#2196F3",
  "Day Pass": "#F59E0B",
  Alternate: "#80CED6",
  Workation: "#54C4A7",
  "Virtual Office": "#11daf5",
};
const INVESTOR_LEGEND_ITEMS = [
  { label: "Co-Working", color: "#365D96" },
  { label: "Flexy Desk", color: "#0077B6" },
  { label: "Virtual Office", color: "#11daf5" },
  { label: "Meeting", color: "#2196F3" },
  { label: "Day Pass", color: "#F59E0B" },
  { label: "Alternate", color: "#80CED6" },
  { label: "Projected", color: "#787878" },
];
const INVESTOR_TOOLTIP_ROWS = [
  { vertical: "Co-Working", label: "Co-Working" },
  { vertical: "Flexy Desk", label: "Flexy Desk" },
  { vertical: "Virtual Office", label: "Virtual Office" },
  { vertical: "Meeting", label: "Meetings" },
  { vertical: "Day Pass", label: "Day Pass" },
  { vertical: "Alternate", label: "Alt Revenues" },
];
const INVESTOR_LEGEND_TO_SERIES = {
  Meeting: "Meeting",
  "Day Pass": "Day Pass",
  Alternate: "Alternate",
  "Virtual Office": "Virtual Office",
  "Co-Working": "Co-Working",
  "Flexy Desk": "Flexy Desk",
};

const roundInvestorStackedBars = (chartContext) => {
  window.requestAnimationFrame(() => {
    const chartRoot = chartContext?.el;
    const svg = chartRoot?.querySelector("svg");
    if (!svg) return;

    svg
      .querySelectorAll("clipPath[data-investor-stack-clip]")
      .forEach((clipPath) => clipPath.remove());

    let defs = svg.querySelector("defs");
    if (!defs) {
      defs = document.createElementNS("http://www.w3.org/2000/svg", "defs");
      svg.prepend(defs);
    }

    const barsByMonth = new Map();
    chartRoot
      .querySelectorAll(".apexcharts-bar-series path.apexcharts-bar-area")
      .forEach((bar) => {
        const monthIndex = bar.getAttribute("j");
        if (monthIndex === null) return;
        const bars = barsByMonth.get(monthIndex) || [];
        bars.push(bar);
        barsByMonth.set(monthIndex, bars);
      });

    barsByMonth.forEach((bars, monthIndex) => {
      const visibleBars = bars.filter((bar) => {
        const box = bar.getBBox();
        return box.width > 0 && box.height > 0;
      });
      if (visibleBars.length === 0) return;

      const boxes = visibleBars.map((bar) => bar.getBBox());
      const left = Math.min(...boxes.map((box) => box.x));
      const top = Math.min(...boxes.map((box) => box.y));
      const right = Math.max(...boxes.map((box) => box.x + box.width));
      const bottom = Math.max(...boxes.map((box) => box.y + box.height));
      const clipId = `investor-stack-${monthIndex}`;
      const clipPath = document.createElementNS(
        "http://www.w3.org/2000/svg",
        "clipPath",
      );
      const rect = document.createElementNS(
        "http://www.w3.org/2000/svg",
        "rect",
      );

      clipPath.setAttribute("id", clipId);
      clipPath.setAttribute("clipPathUnits", "userSpaceOnUse");
      clipPath.setAttribute("data-investor-stack-clip", "true");
      rect.setAttribute("x", left);
      rect.setAttribute("y", top);
      rect.setAttribute("width", right - left);
      rect.setAttribute("height", bottom - top);
      rect.setAttribute("rx", "6");
      rect.setAttribute("ry", "6");
      clipPath.appendChild(rect);
      defs.appendChild(clipPath);

      visibleBars.forEach((bar) => {
        bar.setAttribute("clip-path", `url(#${clipId})`);
      });
    });
  });
};

const FyBarGraphPercentage = ({
  data = [],
  dateKey = "date",
  valueKey = "revenue",
  totalValue,
  chartOptions = {},
  graphTitle = "",
  chartHeight = 350,
  tooltipBuilder,
  hideYearNavigation = false,
  investorVariant = false,
  seriesColors = {},
  legendItems = [],
  showSmallLabels = false,
  hideHeaderAmounts = false,
  hideTooltipCurrencySymbol = false,
  tooltipValueFormatter,
  showFiscalYearInTitle = true,
  balanceTooltipPercentages = false,
  includeWorkation = false,
  sectionBorderColor,
  sectionBodyBorderColor,
  headerStyle,
  bodyStyle,
  containerStyle,
  titleClassName = "",
  totalHeaderChip = false,
  sharedDashboardChart = false,
}) => {
  const { convert, format } = useCurrency();
  const formatTooltipAmount = useCallback(
    (amount) => {
      if (typeof tooltipValueFormatter === "function") {
        return tooltipValueFormatter(amount);
      }

      return hideTooltipCurrencySymbol
        ? new Intl.NumberFormat("en-IN", {
            minimumFractionDigits: 0,
            maximumFractionDigits: 0,
          }).format(Math.trunc(convert(amount)))
        : format(amount);
    },
    [convert, format, hideTooltipCurrencySymbol, tooltipValueFormatter],
  );
  const currentFYStartYear = getCurrentFinancialYearStart();
  const fyOptions = useMemo(() => {
    const yearsSet = new Set();
    data.forEach((item) => {
      const fyStart = getFinancialYearStart(item?.[dateKey]);
      if (fyStart !== null) yearsSet.add(fyStart);
    });
    return Array.from(yearsSet)
      .sort((a, b) => a - b)
      .map((fyStart) => `FY ${fyStart}-${String((fyStart + 1) % 100).padStart(2, "0")}`);
  }, [data, dateKey]);

  const [selectedFYStartYear, setSelectedFYStartYear] = useState(
    currentFYStartYear
  );
  const [hiddenInvestorLegendItems, setHiddenInvestorLegendItems] = useState([]);
  const [hiddenLegendSeries, setHiddenLegendSeries] = useState([]);

  useEffect(() => {
    if (fyOptions.length > 0) {
      const lastAvailableFY = fyOptions[fyOptions.length - 1];
      const [startYearStr] = lastAvailableFY.replace("FY", "").trim().split("-");
      const parsedStartYear = parseInt(startYearStr, 10);
      setSelectedFYStartYear(
        Number.isNaN(parsedStartYear) ? currentFYStartYear : parsedStartYear
      );
    } else {
      setSelectedFYStartYear(currentFYStartYear);
    }
  }, [fyOptions, currentFYStartYear]);

  const selectedFY = `FY ${selectedFYStartYear}-${String((selectedFYStartYear + 1) % 100).padStart(2, "0")}`;

  const monthsWithLabels = useMemo(() => {
    return getMonthsWithYearLabels(selectedFY);
  }, [selectedFY]);

  const filteredData = useMemo(() => {
    return data.filter(
      (item) => getFinancialYear(item?.[dateKey]) === selectedFY
    );
  }, [data, selectedFY, dateKey]);

  const { stackedSeries, rawDataMap, monthlyTotals, actualTotal, projectedTotal } = useMemo(() => {
    if (!selectedFY)
      return {
        stackedSeries: [],
        rawDataMap: {},
        monthlyTotals: {},
        actualTotal: 0,
        projectedTotal: 0,
      };

    const months = getMonthsWithYearLabels(selectedFY);
    const monthlyTotals = {};
    let actualTotal = 0;
    let projectedTotal = 0;
    const base = {};

    filteredData.forEach((item) => {
      const date = dayjs(item?.[dateKey]);
      if (!date.isValid()) return;

      const month = date.format("MMM");
      const match = months.find((m) => m.month === month);
      if (!match) return;

      const label = match.label;
      const vertical = item?.vertical || "Unknown";
      const seriesName =
        investorVariant && item?.isProjected
          ? `${PROJECTED_SERIES_PREFIX}${vertical}`
          : vertical;
      const value = parseFloat(item?.[valueKey]) || 0;

      if (!base[seriesName]) base[seriesName] = {};
      base[seriesName][label] = (base[seriesName][label] || 0) + value;
      monthlyTotals[label] = (monthlyTotals[label] || 0) + value;

      if (investorVariant && item?.isProjected) {
        projectedTotal += value;
      } else {
        actualTotal += value;
      }
    });

    const preferredStackOrder = investorVariant
      ? [...INVESTOR_ACTUAL_STACK_ORDER, ...INVESTOR_PROJECTED_STACK_ORDER]
      : Object.keys(base);
    const orderedVerticals = investorVariant
      ? [
        ...preferredStackOrder.filter((vertical) => base[vertical]),
        ...Object.keys(base).filter(
          (vertical) => !preferredStackOrder.includes(vertical)
        ),
      ]
      : preferredStackOrder;

    const rawDataMap = {};
    const categorySeries = orderedVerticals.map((vertical) => {
      const monthData = base[vertical] || {};
      const raw = months.map(({ label }) => monthData[label] || 0);
      rawDataMap[vertical] = raw;

      const data = raw.map((val, i) => {
        const label = months[i].label;
        let total =
          typeof totalValue === "function"
            ? totalValue(label)
            : typeof totalValue === "number"
              ? totalValue
              : monthlyTotals[label] || 1;
        return parseFloat(((val / total) * 100).toFixed(2));
      });

      return { name: vertical, data };
    });

    const createRankedSeries = (seriesGroup, rankPrefix, projected = false) =>
      Array.from({ length: seriesGroup.length }, (_, rankIndex) => ({
        name: `${rankPrefix}${rankIndex + 1}`,
        data: months.map(({ label }, monthIndex) => {
          const rankedValues = seriesGroup
            .map(({ name, data }) => ({
              name,
              value: data[monthIndex] || 0,
            }))
            .sort((a, b) => b.value - a.value);
          const rankedPoint = rankedValues[rankIndex];
          const vertical = projected
            ? rankedPoint?.name.replace(PROJECTED_SERIES_PREFIX, "")
            : rankedPoint?.name;
          const stackIndex = INVESTOR_ACTUAL_STACK_ORDER.indexOf(vertical);

          return {
            x: label,
            y: rankedPoint?.value || 0,
            sourceSeriesName: rankedPoint?.name,
            fillColor: projected
              ? INVESTOR_PROJECTED_COLORS[stackIndex] || "#f0f0f0"
              : INVESTOR_ACTUAL_COLORS[vertical] || "#1E3D73",
          };
        }),
      }));

    const stackedSeries = investorVariant
      ? [
          ...createRankedSeries(
            categorySeries.filter(
              ({ name }) => !name.startsWith(PROJECTED_SERIES_PREFIX)
            ),
            ACTUAL_RANK_PREFIX
          ),
          ...createRankedSeries(
            categorySeries.filter(({ name }) =>
              name.startsWith(PROJECTED_SERIES_PREFIX)
            ),
            PROJECTED_RANK_PREFIX,
            true
          ),
        ]
      : categorySeries;

    return { stackedSeries, rawDataMap, monthlyTotals, actualTotal, projectedTotal };
  }, [filteredData, selectedFY, valueKey, dateKey, totalValue, investorVariant]);

  const hiddenInvestorSeriesNames = useMemo(() => {
    if (!investorVariant) return new Set();

    const hiddenSeries = new Set();

    hiddenInvestorLegendItems.forEach((label) => {
      if (label === "Projected") {
        stackedSeries
          .filter(({ name }) => name.startsWith(PROJECTED_RANK_PREFIX))
          .forEach(({ name }) => hiddenSeries.add(name));
        return;
      }

      const seriesName = label === "Workation" ? "Workation" : INVESTOR_LEGEND_TO_SERIES[label];
      if (seriesName) hiddenSeries.add(seriesName);
    });

    return hiddenSeries;
  }, [hiddenInvestorLegendItems, investorVariant, stackedSeries]);

  const displayedStackedSeries = useMemo(() => {
    const hiddenSeriesNames = investorVariant
      ? hiddenInvestorSeriesNames
      : new Set(hiddenLegendSeries);

    if (hiddenSeriesNames.size === 0) {
      return stackedSeries;
    }

    return stackedSeries.map((series) => ({
      ...series,
      data: series.data.map((point) => {
        const sourceSeriesName = point?.sourceSeriesName;
        const shouldHide =
          hiddenSeriesNames.has(series.name) ||
          (sourceSeriesName && hiddenSeriesNames.has(sourceSeriesName));

        return shouldHide
          ? typeof point === "object"
            ? { ...point, y: 0 }
            : 0
          : point;
      }),
    }));
  }, [hiddenInvestorSeriesNames, hiddenLegendSeries, investorVariant, stackedSeries]);

  const displayedRawDataMap = useMemo(() => {
    const hiddenSeriesNames = investorVariant
      ? hiddenInvestorSeriesNames
      : new Set(hiddenLegendSeries);

    if (hiddenSeriesNames.size === 0) {
      return rawDataMap;
    }

    return Object.fromEntries(
      Object.entries(rawDataMap).map(([seriesName, values]) => [
        seriesName,
        hiddenSeriesNames.has(seriesName)
          ? values.map(() => 0)
          : values,
      ])
    );
  }, [hiddenInvestorSeriesNames, hiddenLegendSeries, investorVariant, rawDataMap]);

  const toggleInvestorLegendItem = (label) => {
    setHiddenInvestorLegendItems((current) =>
      current.includes(label)
        ? current.filter((item) => item !== label)
        : [...current, label]
    );
  };

  const mergedChartOptions = useMemo(() => {
    return {
      chart: {
        type: "bar",
        stacked: true,
        height: chartHeight,
        toolbar: { show: false },
        fontFamily: "Poppins-Regular",
        ...(investorVariant
          ? {
              events: {
                mounted: roundInvestorStackedBars,
                updated: roundInvestorStackedBars,
              },
            }
          : {}),
      },
      plotOptions: {
        bar: {
          borderRadius: investorVariant ? 0 : 4,
          horizontal: false,
          columnWidth: investorVariant ? "38%" : "40%",
          ...(investorVariant
            ? {
                dataLabels: {
                  hideOverflowingLabels: false,
                  maxItems: 100,
                },
              }
            : showSmallLabels
              ? {
                  dataLabels: {
                    hideOverflowingLabels: false,
                    maxItems: 100,
                  },
                }
              : {}),
        },
      },
      dataLabels: {
        enabled: true,
        formatter: function (val) {
          const numericValue = typeof val === "number" ? val : Number(val?.y ?? val);
          const roundedValue = Math.round(numericValue);
          if (!investorVariant) {
            return !showSmallLabels || roundedValue >= 4
              ? `${roundedValue}%`
              : "";
          }
          return roundedValue >= 4 ? `${roundedValue}%` : "";
        },
        style: {
          fontSize: "12px",
          fontWeight: "bold",
          colors: ["#fff"],
        },
        offsetY: investorVariant ? -1 : 0,
      },
      xaxis: {
        categories: monthsWithLabels.map((m) => m.label),
        ...(investorVariant
          ? {
              crosshairs: {
                show: false,
              },
            }
          : {}),
        labels: {
          style: investorVariant
            ? {
              colors: "#1E3D73",
            }
            : {},
        },
      },
      yaxis: {
        min: 0,
        max: 100,
        labels: {
          style: investorVariant
            ? {
              colors: "#1E3D73",
            }
            : {},
          formatter: (val) => `${val.toFixed(0)}%`,
        },
      },
      legend: {
        show: !investorVariant && legendItems.length === 0,
        position: "top",
        ...(investorVariant
          ? {
            labels: {
              colors: "#1E3D73",
            },
          }
          : {}),
      },
      tooltip: {
        shared: false,
        custom: ({ series, dataPointIndex, w }) => {
          const monthLabel =
            w?.globals?.categoryLabels?.[dataPointIndex] ||
            w?.globals?.labels?.[dataPointIndex] ||
            w?.config?.xaxis?.categories?.[dataPointIndex] ||
            "N/A";

          if (typeof tooltipBuilder === "function") {
            return tooltipBuilder({
              series,
              dataPointIndex,
              w,
              monthLabel,
              rawDataMap: displayedRawDataMap,
              inrFormat,
            });
          }

          if (investorVariant) {
            const workationValue = displayedRawDataMap?.Workation?.[dataPointIndex] ?? 0;
            const tooltipRows = includeWorkation && workationValue > 0
              ? [...INVESTOR_TOOLTIP_ROWS, { vertical: "Workation", label: "Workation" }]
              : INVESTOR_TOOLTIP_ROWS;
            const hasProjectedValue = tooltipRows.some(({ vertical }) => {
              const seriesName = `${PROJECTED_SERIES_PREFIX}${vertical}`;
              return (displayedRawDataMap?.[seriesName]?.[dataPointIndex] ?? 0) > 0;
            });

            const total = tooltipRows.reduce((sum, { vertical }) => {
              const seriesName = hasProjectedValue
                ? `${PROJECTED_SERIES_PREFIX}${vertical}`
                : vertical;
              return sum + (displayedRawDataMap?.[seriesName]?.[dataPointIndex] ?? 0);
            }, 0);

            const shares = tooltipRows.map(({ vertical }) => {
              const name = hasProjectedValue ? `${PROJECTED_SERIES_PREFIX}${vertical}` : vertical;
              const value = displayedRawDataMap?.[name]?.[dataPointIndex] ?? 0;
              const exact = total > 0 ? (value / total) * 100 : 0;
              return { exact, percentage: value > 0 ? Math.max(1, Math.floor(exact)) : 0 };
            });
            if (balanceTooltipPercentages && total > 0) {
              let remainder = 100 - shares.reduce((sum, share) => sum + share.percentage, 0);
              while (remainder !== 0) {
                const candidates = shares.filter((share) => share.exact > 0 && (remainder > 0 || share.percentage > 1));
                if (!candidates.length) break;
                candidates.sort((a, b) => remainder > 0
                  ? (b.exact - b.percentage) - (a.exact - a.percentage)
                  : (b.percentage - b.exact) - (a.percentage - a.exact));
                const adjustment = remainder > 0 ? 1 : -1;
                candidates[0].percentage += adjustment;
                remainder -= adjustment;
              }
            }
            const rowsHtml = tooltipRows.map(({ vertical, label }, rowIndex) => {
              const seriesName = hasProjectedValue
                ? `${PROJECTED_SERIES_PREFIX}${vertical}`
                : vertical;
              const projectedColorIndex =
                INVESTOR_ACTUAL_STACK_ORDER.indexOf(vertical);
              const color = hasProjectedValue
                ? INVESTOR_PROJECTED_COLORS[projectedColorIndex] || "#787878"
                : INVESTOR_ACTUAL_COLORS[vertical] || "#2f8edc";
              const rawVal = displayedRawDataMap?.[seriesName]?.[dataPointIndex] ?? 0;
              const percentage = balanceTooltipPercentages ? shares[rowIndex].percentage : total > 0 ? Math.round((rawVal / total) * 100) : 0;

              return `
                <div style="display:flex; align-items:center; gap:8px; margin-bottom:7px;">
                  <span style="width:10px; height:10px; flex:0 0 10px; border-radius:50%; background:${color}; display:inline-block;"></span>
                  <span style="display:flex; align-items:center; gap:6px; color:#111827; white-space:nowrap;">
                    <span>${percentage}% = ${label} =</span>
                    <strong>${formatTooltipAmount(rawVal)}</strong>
                  </span>
                </div>
                ${rowIndex === tooltipRows.length - 1 ? '<hr style="margin:2px 0 8px; border:0; border-top:1px solid #e5e7eb;" />' : ""}`;
            }).join("");

            return `
              <div style="width:max-content; min-width:0; font-family:Poppins-Regular,sans-serif; font-size:12px; line-height:1.4;">
                <div class="apexcharts-tooltip-title" style="margin-bottom:8px; font-size:12px; font-weight:400;">${monthLabel}</div>
                <div style="padding:0 10px 10px;">
                  ${rowsHtml}
                  <div style="display:flex; align-items:center; gap:8px;">
                    <span style="width:10px; height:10px; flex:0 0 10px; border-radius:50%; background:${hasProjectedValue ? "#778899" : "#98FB98"}; display:inline-block;"></span>
                    <span style="display:flex; align-items:center; gap:6px; color:#111827; white-space:nowrap;">
                      <span>100% = Overall Revenues =</span>
                      <strong>${formatTooltipAmount(total)}</strong>
                    </span>
                  </div>
                </div>
              </div>`;
          }

          let tooltipHtml = `<div class="apex-tooltip-title">${monthLabel}</div>`;
          let total = 0;

          w.globals.seriesNames.forEach((seriesName, i) => {
            // const percentVal = series[i][dataPointIndex];
            const rawVal = displayedRawDataMap?.[seriesName]?.[dataPointIndex] ?? 0;
            const isProjectedSeries = seriesName.startsWith(PROJECTED_SERIES_PREFIX);

            if (investorVariant && rawVal <= 0) return;

            total += rawVal;

            const displaySeriesName =
              investorVariant && isProjectedSeries
                ? seriesName.replace(PROJECTED_SERIES_PREFIX, "Projected ")
                : seriesName;

            tooltipHtml += `
              <div style="display: flex; justify-content: space-between; gap: 40px;">
                <span style="color: ${w.globals.colors[i]
              }; font-weight: 500;">${displaySeriesName}</span>
                <span>${inrFormat(rawVal)}</span>
              </div>`;
          });

          tooltipHtml += `<hr style="margin-top: 6px;"/>
            <div style="text-align: right; font-weight: 600;">Total: INR ${inrFormat(
            total
          )}</div>`;

          return `<div class="apex-tooltip-custom" style="padding : 10px">${tooltipHtml}</div>`;
        },
      },

      colors: investorVariant
        ? displayedStackedSeries.map(({ name }) =>
            name.startsWith(PROJECTED_RANK_PREFIX) ? "#787878" : "#1E3D73"
          )
        : Object.keys(seriesColors).length > 0
          ? displayedStackedSeries.map(
              ({ name }) => seriesColors[name] || "#6B7280"
            )
          : ["#1E3D73", "#4CAF50", "#FF9800", "#9C27B0", "#F44336"],
      ...(investorVariant
        ? {
          grid: {
            padding: {
              top: 8,
              bottom: 8,
            },
          },
        }
        : {}),
      ...chartOptions,
    };
  }, [
    monthsWithLabels,
    chartOptions,
    displayedRawDataMap,
    displayedStackedSeries,
    chartHeight,
    tooltipBuilder,
    investorVariant,
    formatTooltipAmount,
    balanceTooltipPercentages,
    includeWorkation,
    seriesColors,
    legendItems.length,
    showSmallLabels,
  ]);

  if (fyOptions.length === 0) {
    return (
      <div className="text-center text-gray-500 py-10">
        No valid financial year data available.
      </div>
    );
  }

  const title = React.isValidElement(graphTitle) ? (
    <>
      {graphTitle}
      {showFiscalYearInTitle && (
        <span className={investorVariant ? "ml-1 text-[#1E3D73]" : "ml-1"}>
          {investorVariant ? `- ${selectedFY}` : selectedFY}
        </span>
      )}
    </>
  ) : (
    `${graphTitle}${showFiscalYearInTitle ? `${sharedDashboardChart ? " - " : " "}${selectedFY}` : ""}`
  );
  const totalHeaderAmount = `INR ${inrFormat(
    Object.values(monthlyTotals).reduce((sum, val) => sum + val, 0)
  )}`;
  const actualHeaderAmount = investorVariant
    ? format(actualTotal)
    : `INR ${inrFormat(actualTotal)}`;
  const projectedHeaderAmount = investorVariant
    ? format(projectedTotal)
    : `INR ${inrFormat(projectedTotal)}`;
  const headerProps = investorVariant
    ? {
      headerRightContent: hideHeaderAmounts ? null : (
        <div className="flex flex-wrap items-center justify-end gap-2">
          <div className="flex items-center justify-center rounded-lg border border-[#aec6fb] bg-[#dbe4ff] px-3 py-2 text-body font-pmedium uppercase text-[#274784]">
            {actualHeaderAmount}
          </div>
          <div className="flex items-center justify-center rounded-lg border border-[#c8c8c8] bg-[#f0f0f0] px-3 py-2 text-body font-pmedium uppercase text-[#3c3c3c]">
            {projectedHeaderAmount}
          </div>
        </div>
      ),
    }
    : {
      ...(totalHeaderChip
        ? {
            TitleAmountTotal: totalHeaderAmount,
            totalTitle: "Total",
            summaryChipVariant: "ticket",
          }
        : { TitleAmount: totalHeaderAmount }),
    };
  const sectionProps = sharedDashboardChart
    ? { title, chips: [], headerClassName: "min-h-[66px]" }
    : {
        border: true,
        borderColor: investorVariant ? "#1E3D73" : sectionBorderColor,
        bodyBorderColor: investorVariant ? "#9FB2CF" : sectionBodyBorderColor,
        ...(!investorVariant && {
          headerStyle,
          bodyStyle,
          containerStyle,
          titleClassName,
        }),
        title,
        ...headerProps,
      };
  const SectionWrapper = sharedDashboardChart ? DashboardSection : WidgetSection;

  return (
    <SectionWrapper {...sectionProps}>
    <div
      className={`flex flex-col rounded-md ${sharedDashboardChart ? "gap-2" : "gap-4"}`}
    >
        {investorVariant && (
          <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 pt-3 text-xs text-[#1E3D73]">
            {(includeWorkation && (rawDataMap.Workation || []).some((value) => value > 0)
              ? [...INVESTOR_LEGEND_ITEMS.slice(0, -1), { label: "Workation", color: INVESTOR_ACTUAL_COLORS.Workation }, INVESTOR_LEGEND_ITEMS.at(-1)]
              : INVESTOR_LEGEND_ITEMS).map((item) => (
              <button
                key={item.label}
                type="button"
                onClick={() => toggleInvestorLegendItem(item.label)}
                className={`flex items-center gap-1 ${
                  hiddenInvestorLegendItems.includes(item.label)
                    ? "opacity-40"
                    : ""
                }`}
              >
                <span
                  className="h-3 w-3 rounded-sm"
                  style={{ backgroundColor: item.color }}
                />
                <span>{item.label}</span>
              </button>
            ))}
          </div>
        )}

        {!investorVariant && legendItems.length > 0 && (
          <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 pt-3 text-content text-gray-700">
            {legendItems.map(({ label, seriesName }) => (
              <button
                key={seriesName}
                type="button"
                onClick={() =>
                  setHiddenLegendSeries((current) =>
                    current.includes(seriesName)
                      ? current.filter((item) => item !== seriesName)
                      : [...current, seriesName]
                  )
                }
                className={`flex items-center gap-1 ${
                  hiddenLegendSeries.includes(seriesName) ? "opacity-40" : ""
                }`}
              >
                <span
                  className="h-3 w-3 rounded-sm"
                  style={{ backgroundColor: seriesColors[seriesName] }}
                />
                <span>{label}</span>
              </button>
            ))}
          </div>
        )}

        <div className="fy-percentage-chart">
          {sharedDashboardChart ? (
            <DashboardBarChart
              categories={monthsWithLabels.map((month) => month.label)}
              series={displayedStackedSeries}
              height={chartHeight}
              chartId="investor-monthly-income-breakdown"
              chartEvents={{
                ...mergedChartOptions.chart.events,
                animationEnd: roundInvestorStackedBars,
              }}
              colors={mergedChartOptions.colors}
              customTooltip={mergedChartOptions.tooltip.custom}
              stacked
              showTotals={false}
              showDataLabels
              dataLabelPosition="center"
              dataLabelOffsetY={-1}
              dataLabelColor="#ffffff"
              dataLabelFontSize="12px"
              columnWidth="38%"
              barBorderRadius={0}
              barBorderRadiusApplication="around"
              showLegend={false}
              yTitle=""
              formatAxis={(value) => `${Math.round(value)}%`}
              yAxisMax={100}
              yAxisTickAmount={5}
              formatDataLabel={(value) => {
                const numericValue =
                  typeof value === "number" ? value : Number(value?.y ?? value);
                const roundedValue = Math.round(numericValue);
                return roundedValue >= 4 ? `${roundedValue}%` : "";
              }}
            />
          ) : (
            <Chart
              options={mergedChartOptions}
              series={displayedStackedSeries}
              type="bar"
              height={chartHeight}
            />
          )}
        </div>

        {!hideYearNavigation && (
          sharedDashboardChart ? (
            <PeriodPager
              label={selectedFY || "N/A"}
              unit="financial year"
              compact
              onPrevious={() =>
                setSelectedFYStartYear((year) => year - 1)
              }
              onNext={() => setSelectedFYStartYear((year) => year + 1)}
            />
          ) : (
            <div className="flex justify-center items-center gap-4 mt-4">
              <SecondaryButton
                title={<MdNavigateBefore />}
                handleSubmit={() =>
                  setSelectedFYStartYear((prevYear) => prevYear - 1)
                }
              />

              <span className="text-primary text-content font-semibold">
                {selectedFY || "N/A"}
              </span>

              <SecondaryButton
                handleSubmit={() =>
                  setSelectedFYStartYear((prevYear) => prevYear + 1)
                }
                title={<MdNavigateNext />}
              />
            </div>
          )
        )}
      </div>
    </SectionWrapper>
  );
};

export default FyBarGraphPercentage;
