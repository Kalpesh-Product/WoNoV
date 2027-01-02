import React, { useCallback, useEffect, useMemo, useState } from "react";
import BarGraph from "../../../../components/graphs/BarGraph";
import { Accordion, AccordionSummary, AccordionDetails } from "@mui/material";
import { IoIosArrowDown } from "react-icons/io";
import AgTable from "../../../../components/AgTable";
import WidgetSection from "../../../../components/WidgetSection";
import dayjs from "dayjs";
import DashboardBarChart from "../../../../components/dashboard/DashboardBarChart";
import DashboardSection from "../../../../components/dashboard/DashboardSection";
import PeriodPager from "../../../../components/dashboard/PeriodPager";

const PROJECTED_UNIQUE_CLIENT_SERIES = [
  "Projected Virtual Office",
  "Projected Co-Working",
  "Projected External Meetings",
  "Projected Day Pass",
  "Projected Workation",
  "Projected Alternate",
];
const ACTUAL_UNIQUE_CLIENT_SERIES = [
  "Virtual Office",
  "Co-Working",
  "External Meetings",
  "Day Pass",
  "Workation",
  "Alternate",
];
const ACTUAL_UNIQUE_CLIENT_SERIES_WITH_FLEXIBLE_DESK = [
  "Co-Working",
  "Flexible Desk",
  "Virtual Office",
  "External Meetings",
  "Day Pass",
  "Workation",
  "Alternate",
];
const FLEXIBLE_DESK_UNIQUE_CLIENT_COLOR = "#5B9AA0";
const PROJECTED_UNIQUE_CLIENT_COLORS = [
  "#3c3c3c",
  "#616161",
  "#787878",
  "#b4b4b4",
  "#c4c4c4",
  "#d4d4d4",
];
const UNIQUE_CLIENT_COLOR_BY_SERIES = {
  "Co-Working": "#1E3D73",
  "Flexible Desk": FLEXIBLE_DESK_UNIQUE_CLIENT_COLOR,
  "Virtual Office": "#80BF01",
  "External Meetings": "#D4AC6E",
  "Day Pass": "#00C8D7",
  Workation: "#36486B",
  Alternate: "#4040A1",
  "Projected Co-Working": PROJECTED_UNIQUE_CLIENT_COLORS[0],
  "Projected Virtual Office": PROJECTED_UNIQUE_CLIENT_COLORS[1],
  "Projected External Meetings": PROJECTED_UNIQUE_CLIENT_COLORS[2],
  "Projected Day Pass": PROJECTED_UNIQUE_CLIENT_COLORS[3],
  "Projected Workation": PROJECTED_UNIQUE_CLIENT_COLORS[4],
  "Projected Alternate": PROJECTED_UNIQUE_CLIENT_COLORS[5],
};

// Same verticals / colors / tooltip labels as the investor
// "Monthly Income Breakdown Distribution" chart (FyBarGraphPercentage).
const INVESTOR_ALL_CLIENT_VERTICALS = [
  "Co-Working",
  "Flexy Desk",
  "Virtual Office",
  "Meeting",
  "Day Pass",
  "Alternate",
  "Workation",
];
const INVESTOR_ALL_CLIENT_COLORS = {
  "Co-Working": "#365D96",
  "Flexy Desk": "#0077B6",
  "Virtual Office": "#80BF01",
  Meeting: "#2196F3",
  "Day Pass": "#F59E0B",
  Alternate: "#4040A1",
  Workation: "#36486B",
};
const INVESTOR_ALL_CLIENT_TOOLTIP_LABELS = {
  "Co-Working": "Co-Working",
  "Flexy Desk": "Flexy Desk",
  "Virtual Office": "Virtual Office",
  Meeting: "Meetings",
  "Day Pass": "Day Pass",
  Alternate: "Alternate",
  Workation: "Workation",
};
const INVESTOR_PROJECTED_ALL_CLIENT_COLORS = [
  "#3c3c3c",
  "#525252",
  "#616161",
  "#787878",
  "#9e9e9e",
  "#b4b4b4",
  "#d1d5db",
];

const getWholePercentages = (values) => {
  const normalizedValues = values.map((value) => Math.max(Number(value) || 0, 0));
  const total = normalizedValues.reduce((sum, value) => sum + value, 0);
  if (!total) return normalizedValues.map(() => 0);

  const exactPercentages = normalizedValues.map((value) => (value / total) * 100);
  const percentages = exactPercentages.map(Math.floor);
  let remainder = 100 - percentages.reduce((sum, value) => sum + value, 0);

  exactPercentages
    .map((value, index) => ({ index, fraction: value - Math.floor(value) }))
    .sort((a, b) => b.fraction - a.fraction)
    .forEach(({ index }) => {
      if (remainder <= 0) return;
      percentages[index] += 1;
      remainder -= 1;
    });

  normalizedValues.forEach((value, index) => {
    if (value <= 0 || percentages[index] > 0) return;

    const donorIndex = percentages.reduce(
      (largestIndex, percentage, candidateIndex) =>
        percentage > percentages[largestIndex] ? candidateIndex : largestIndex,
      0,
    );
    if (percentages[donorIndex] > 1) {
      percentages[donorIndex] -= 1;
      percentages[index] = 1;
    }
  });

  return percentages;
};

const LeadsLayout = ({
  hideAccordion,
  data,
  additionalData,
  children,
  title = "Unique Clients",
  titleAmount,
  summaryChipLabel,
  hideMonthAxisTitle = false,
  noOuterPadding = false,
  investorBlueStyle = false,
  investorTitleAmountChip = false,
  titleAmountChip = false,
  hideFinancialYearControls = false,
  actualMonthLag = 2,
  virtualOfficeOnly = false,
  focusedClientSeries = null,
  virtualOfficeActualLegend = "Actual",
  virtualOfficeProjectedLegend = "Projected",
  virtualOfficeActualColor = "#80BF01",
  virtualOfficeProjectedColor = "#9ca3af",
  virtualOfficeProjectedClientCount = null,
  virtualOfficeTooltipLabel,
  virtualOfficeDataLabelsAbove = false,
  onSelectedFinancialYearClientsCountChange,
  showAllInvestorClientVerticals = false,
  hideWorkationInAllInvestorVerticals = false,
  includeFlexibleDeskSeries = false,
  rankStacksByValue = false,
  sharedDashboardBarChart = false,
}) => {
  const singleSeriesOnly =
    virtualOfficeOnly || Boolean(focusedClientSeries);
  const focusedActualSeries = focusedClientSeries || "Virtual Office";
  const focusedProjectedSeries = `Projected ${focusedActualSeries}`;
  const useAllInvestorVerticals =
    showAllInvestorClientVerticals && !singleSeriesOnly;
  const allInvestorClientVerticals = useMemo(
    () =>
      hideWorkationInAllInvestorVerticals
        ? INVESTOR_ALL_CLIENT_VERTICALS.filter(
            (vertical) => vertical !== "Workation",
          )
        : INVESTOR_ALL_CLIENT_VERTICALS,
    [hideWorkationInAllInvestorVerticals],
  );
  const resolvedActualSeriesNames = useAllInvestorVerticals
    ? allInvestorClientVerticals
    : includeFlexibleDeskSeries
      ? ACTUAL_UNIQUE_CLIENT_SERIES_WITH_FLEXIBLE_DESK
      : ACTUAL_UNIQUE_CLIENT_SERIES;
  const resolvedProjectedSeriesNames = useAllInvestorVerticals
    ? allInvestorClientVerticals
        .filter((name) => name !== "Workation")
        .map((name) => `Projected ${name}`)
    : PROJECTED_UNIQUE_CLIENT_SERIES;
  const allClients = useMemo(
    () => data.flatMap((monthData) => monthData.clients || []),
    [data]
  );

  const availableFinancialYears = useMemo(() => {
    const years = allClients.reduce((acc, client) => {
      const clientDate = dayjs(client.date);

      if (!clientDate.isValid()) return acc;

      const financialYearStart = clientDate.month() >= 3 ? clientDate.year() : clientDate.year() - 1;
      acc.add(financialYearStart);
      return acc;
    }, new Set());

    const currentDate = dayjs();
    years.add(
      currentDate.month() >= 3 ? currentDate.year() : currentDate.year() - 1,
    );

    return Array.from(years).sort((a, b) => a - b);
  }, [allClients]);

  const [selectedFinancialYear, setSelectedFinancialYear] = useState(() => {
    const currentDate = dayjs();
    return currentDate.month() >= 3 ? currentDate.year() : currentDate.year() - 1;
  });
  const [hiddenInvestorSeries, setHiddenInvestorSeries] = useState(() => new Set());
  const [reportingMonth, setReportingMonth] = useState(() =>
    dayjs().format("YYYY-MM"),
  );

  useEffect(() => {
    const timer = window.setInterval(
      () => setReportingMonth(dayjs().format("YYYY-MM")),
      60000,
    );
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    setSelectedFinancialYear(
      availableFinancialYears[availableFinancialYears.length - 1]
    );
  }, [availableFinancialYears]);

  const currentFinancialYear = selectedFinancialYear;
  const financialYearLabel = `FY ${currentFinancialYear}-${String(currentFinancialYear + 1).slice(-2)}`;

  const financialYearMonths = useMemo(
    () =>
      Array.from({ length: 12 }, (_, index) =>
        dayjs()
          .year(currentFinancialYear)
          .month(3 + index)
          .format("MMM-YY")
      ),
    [currentFinancialYear]
  );

  const transformedData = useMemo(() => {
    const groupedByMonth = Object.fromEntries(
      financialYearMonths.map((monthLabel) => [monthLabel, []])
    );

    allClients.forEach((client) => {
      const clientDate = dayjs(client.date);
      if (!clientDate.isValid()) return;

      const clientFinancialYear = clientDate.month() >= 3 ? clientDate.year() : clientDate.year() - 1;
      if (clientFinancialYear !== currentFinancialYear) return;

      const monthLabel = clientDate.format("MMM-YY");

      if (groupedByMonth[monthLabel]) {
        groupedByMonth[monthLabel].push(client);
      }
    });

    return financialYearMonths.map((monthLabel) => {
      const domainCounts = {
        "Coworking": 0,
        "Flexible Desk": 0,
        "Co-Living": 0,
        "Workation": 0,
        "Virtualoffice": 0,
        "External Meetings": 0,
        "Day Pass": 0,
        // Investor "all verticals" mode uses the same labels as the income chart.
        "Co-Working": 0,
        "Flexy Desk": 0,
        "Virtual Office": 0,
        Meeting: 0,
        Alternate: 0,
      };

      groupedByMonth[monthLabel].forEach((client) => {
        if (domainCounts[client.typeOfClient] !== undefined) {
          domainCounts[client.typeOfClient] += 1;
        }
      });

      return {
        month: monthLabel,
        clients: groupedByMonth[monthLabel],
        ...domainCounts,
      };
    });
  }, [allClients, currentFinancialYear, financialYearMonths]);

  const selectedFinancialYearClientsCount = useMemo(
    () => {
      const currentMonth = dayjs(`${reportingMonth}-01`);
      const currentFinancialYearStart =
        currentMonth.month() >= 3
          ? currentMonth.year()
          : currentMonth.year() - 1;
      const countableData =
        investorBlueStyle && currentFinancialYear === currentFinancialYearStart
          ? transformedData.filter((_item, monthIndex) => {
              const monthDate = dayjs()
                .year(currentFinancialYear)
                .month(3 + monthIndex)
                .startOf("month");

              return !currentMonth
                .startOf("month")
                .isBefore(monthDate.add(actualMonthLag, "month"), "month");
            })
          : transformedData;

      const actualCountKeys = useAllInvestorVerticals
        ? allInvestorClientVerticals
        : [
            "Coworking",
            ...(includeFlexibleDeskSeries ? ["Flexible Desk"] : []),
            "Virtualoffice",
            "External Meetings",
            "Day Pass",
            "Workation",
            "Alternate",
          ];

      return countableData.reduce(
        (total, item) =>
          total +
          actualCountKeys.reduce(
            (sum, key) => sum + (Number(item[key]) || 0),
            0,
          ),
        0,
      );
    },
    [
      currentFinancialYear,
      investorBlueStyle,
      transformedData,
      actualMonthLag,
      allInvestorClientVerticals,
      useAllInvestorVerticals,
      includeFlexibleDeskSeries,
      reportingMonth,
    ],
  );

  const resolvedTitleAmount =
    typeof titleAmount === "function"
      ? titleAmount({
          count: selectedFinancialYearClientsCount,
          financialYear: currentFinancialYear,
        })
      : titleAmount || `CLIENTS : ${selectedFinancialYearClientsCount}`;
  const sectionProps = sharedDashboardBarChart
    ? {
        title,
        chips: [
          {
            label:
              summaryChipLabel ||
              (virtualOfficeOnly || focusedClientSeries
                ? "Total Unique Clients"
                : "Average Monthly Unique Client"),
            value: String(resolvedTitleAmount).split(":").at(-1)?.trim() || "0",
          },
        ],
      }
    : {
        layout: 1,
        border: true,
        borderColor: investorBlueStyle ? "#1E3D73" : "#e5ebf3",
        bodyBorderColor: investorBlueStyle ? "#9FB2CF" : "#e5ebf3",
        padding: true,
        title,
        TitleAmount:
          investorBlueStyle || titleAmountChip ? "" : resolvedTitleAmount,
        headerRightContent: investorBlueStyle ? (
          <span
            className={
              investorTitleAmountChip
                ? "rounded-lg border border-[#aec6fb] bg-[#dbe4ff] px-3 py-2 text-body font-pmedium uppercase text-[#274784]"
                : "text-widgetTitle font-pmedium uppercase text-[#1E3D73]"
            }
          >
            {resolvedTitleAmount}
          </span>
        ) : (
          <span className="inline-flex items-center rounded-lg border border-[#aec6fb] bg-[#dbe4ff] px-3 py-2 text-body font-pmedium uppercase text-[#274784]">
            {resolvedTitleAmount}
          </span>
        ),
        ...(!investorBlueStyle && {
          headerStyle: {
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
          },
          bodyStyle: { border: 0, borderTop: 0, borderRadius: 0 },
          containerStyle: {
            boxSizing: "border-box",
            padding: "12px",
            border: "1px solid #e5e7eb",
            borderRadius: "16px",
            background: "#fff",
            boxShadow: "0 3px 10px rgba(30, 61, 115, 0.09)",
          },
        }),
      };
  const SectionWrapper = sharedDashboardBarChart
    ? DashboardSection
    : WidgetSection;

  // ✅ Transform Data for ApexCharts
  useEffect(() => {
    onSelectedFinancialYearClientsCountChange?.(
      selectedFinancialYearClientsCount,
      currentFinancialYear,
    );
  }, [
    onSelectedFinancialYearClientsCountChange,
    selectedFinancialYearClientsCount,
    currentFinancialYear,
  ]);

  const uniqueClientsData = useMemo(() => {
    const currentMonth = dayjs(`${reportingMonth}-01`).startOf("month");
    const getMonthDate = (monthIndex) =>
      dayjs()
        .year(currentFinancialYear)
        .month(3 + monthIndex)
        .startOf("month");
    const isActualMonthAvailable = (monthDate) =>
      !currentMonth.isBefore(monthDate.add(actualMonthLag, "month"), "month");
    const getActualValue = (item, monthIndex, key) => {
      if (!investorBlueStyle) return item[key] || 0;

      const monthDate = getMonthDate(monthIndex);

      return isActualMonthAvailable(monthDate) ? item[key] || 0 : 0;
    };
    const actualSeriesDefinitions = useAllInvestorVerticals
      ? allInvestorClientVerticals.map((name) => ({ name, key: name }))
      : [
          { name: "Co-Working", key: "Coworking" },
          ...(includeFlexibleDeskSeries
            ? [{ name: "Flexible Desk", key: "Flexible Desk" }]
            : []),
          {
            name: "Virtual Office",
            key: "Virtualoffice",
          },
          {
            name: "External Meetings",
            key: "External Meetings",
          },
          {
            name: "Day Pass",
            key: "Day Pass",
          },
          {
            name: "Workation",
            key: "Workation",
          },
          {
            name: "Alternate",
            key: "Alternate",
          },
        ];
    const actualSeries = actualSeriesDefinitions.map(({ name, key }) => ({
      name,
      data: transformedData.map((item, monthIndex) =>
        getActualValue(item, monthIndex, key)
      ),
    }));

    if (!investorBlueStyle) {
      return singleSeriesOnly
        ? actualSeries
        : actualSeries.filter((series) =>
            resolvedActualSeriesNames.includes(series.name),
          );
    }

    const elapsedMonths = transformedData.reduce(
      (count, _item, monthIndex) =>
        count + (isActualMonthAvailable(getMonthDate(monthIndex)) ? 1 : 0),
      0,
    );
    const actualSeriesByName = new Map(
      actualSeries.map((series) => [series.name, series]),
    );
    const investorActualSeriesNames = useAllInvestorVerticals
      ? allInvestorClientVerticals
      : singleSeriesOnly && focusedActualSeries === "Workation"
        ? [...ACTUAL_UNIQUE_CLIENT_SERIES, "Workation"]
        : resolvedActualSeriesNames;
    const investorActualSeries = investorActualSeriesNames.map(
      (seriesName) => actualSeriesByName.get(seriesName),
    )
      .filter(Boolean)
      .sort(
        (a, b) =>
          b.data.reduce((sum, value) => sum + value, 0) -
          a.data.reduce((sum, value) => sum + value, 0),
      );
    const projectedSeriesNames = useAllInvestorVerticals
      ? resolvedProjectedSeriesNames
      : singleSeriesOnly && focusedActualSeries === "Workation"
        ? [...PROJECTED_UNIQUE_CLIENT_SERIES, "Projected Workation"]
        : PROJECTED_UNIQUE_CLIENT_SERIES;
    const projectedSeries = projectedSeriesNames.map((seriesName) => ({
      name: seriesName,
      data: transformedData.map((_, monthIndex) => {
        const monthDate = getMonthDate(monthIndex);
        const actualSeriesName = seriesName.replace(/^Projected /, "");
        if (isActualMonthAvailable(monthDate)) return 0;

        const actualValues = actualSeriesByName.get(actualSeriesName)?.data || [];
        const actualTotal = actualValues.reduce(
          (sum, value) => sum + (Number(value) || 0),
          0,
        );

        if (
          singleSeriesOnly &&
          actualSeriesName === focusedActualSeries &&
          virtualOfficeProjectedClientCount != null &&
          Number.isFinite(Number(virtualOfficeProjectedClientCount))
        ) {
          return Number(virtualOfficeProjectedClientCount);
        }

        return elapsedMonths > 0
          ? Math.round(actualTotal / elapsedMonths)
          : 0;
      }),
    })).sort(
      (a, b) =>
        b.data.reduce((sum, value) => sum + value, 0) -
        a.data.reduce((sum, value) => sum + value, 0),
    );

    return [...investorActualSeries, ...projectedSeries];
  }, [
    currentFinancialYear,
    investorBlueStyle,
    transformedData,
    actualMonthLag,
    allInvestorClientVerticals,
    focusedActualSeries,
    singleSeriesOnly,
    virtualOfficeProjectedClientCount,
    useAllInvestorVerticals,
    resolvedProjectedSeriesNames,
    resolvedActualSeriesNames,
    includeFlexibleDeskSeries,
    reportingMonth,
  ]);
  const scopedUniqueClientsData = useMemo(() => {
    if (!singleSeriesOnly) return uniqueClientsData;

    const actual = uniqueClientsData.find(
      (series) => series.name === focusedActualSeries,
    );
    const projected = uniqueClientsData.find(
      (series) => series.name === focusedProjectedSeries,
    );

    return [
      actual && { ...actual, name: "Actual" },
      projected && { ...projected, name: "Projected" },
    ].filter(Boolean);
  }, [
    focusedActualSeries,
    focusedProjectedSeries,
    singleSeriesOnly,
    uniqueClientsData,
  ]);
  const getUniqueClientSeriesColor = useCallback(
    (seriesName) => {
      if (seriesName === "Actual") return virtualOfficeActualColor;
      if (seriesName === "Projected") return virtualOfficeProjectedColor;
      if (useAllInvestorVerticals) {
        if (INVESTOR_ALL_CLIENT_COLORS[seriesName])
          return INVESTOR_ALL_CLIENT_COLORS[seriesName];
        if (seriesName.startsWith("Projected ")) {
          const baseName = seriesName.replace(/^Projected /, "");
          const baseIndex = INVESTOR_ALL_CLIENT_VERTICALS.indexOf(baseName);
          return (
            INVESTOR_PROJECTED_ALL_CLIENT_COLORS[baseIndex] || "#b4b4b4"
          );
        }
      }
      return UNIQUE_CLIENT_COLOR_BY_SERIES[seriesName] || "#6B7280";
    },
    [virtualOfficeActualColor, virtualOfficeProjectedColor, useAllInvestorVerticals],
  );
  const displayedUniqueClientsData = useMemo(
    () =>
      scopedUniqueClientsData.map((series) => {
        const legendKey = singleSeriesOnly
          ? series.name
          : series.name.startsWith("Projected ")
            ? "Projected"
            : series.name;

        return hiddenInvestorSeries.has(legendKey)
          ? { ...series, data: series.data.map(() => 0) }
          : series;
      }),
    [hiddenInvestorSeries, scopedUniqueClientsData, singleSeriesOnly]
  );
  const investorRankedMonthEntries = useMemo(() => {
    if (!investorBlueStyle) return [];

    const actualSeriesCount = singleSeriesOnly
      ? 1
      : resolvedActualSeriesNames.length;
    const actualSeries = displayedUniqueClientsData.slice(0, actualSeriesCount);
    const projectedSeries = displayedUniqueClientsData.slice(
      actualSeriesCount,
    );

    return financialYearMonths.map((_, monthIndex) => {
      const hasProjectedData = projectedSeries.some(
        (series) => (series.data[monthIndex] || 0) > 0,
      );
      const monthSeries = hasProjectedData ? projectedSeries : actualSeries;

      const entries = monthSeries
        .map((series) => ({
          name: series.name,
          value: series.data[monthIndex] || 0,
          color: getUniqueClientSeriesColor(series.name),
        }))
        .filter(
          (entry) =>
            !entry.name.replace(/^Projected /, "").includes("Workation") ||
            entry.value > 0,
        );

      return entries.sort((a, b) => b.value - a.value);
    });
  }, [
    displayedUniqueClientsData,
    financialYearMonths,
    investorBlueStyle,
    singleSeriesOnly,
    getUniqueClientSeriesColor,
    resolvedActualSeriesNames,
  ]);
  const investorRankedSeries = useMemo(() => {
    if (!investorBlueStyle) return [];

    return Array.from(
      { length: resolvedActualSeriesNames.length },
      (_, rankIndex) => ({
        name: `Rank ${rankIndex + 1}`,
        data: investorRankedMonthEntries.map((entries, monthIndex) => {
          const entry = entries[rankIndex];
          return {
            x: financialYearMonths[monthIndex],
            y: entry?.value || 0,
            fillColor: entry?.color || "#6B7280",
          };
        }),
      }),
    );
  }, [
    financialYearMonths,
    investorBlueStyle,
    investorRankedMonthEntries,
    resolvedActualSeriesNames,
  ]);
  const valueRankedMonthEntries = useMemo(() => {
    if (!rankStacksByValue || investorBlueStyle) return [];

    return financialYearMonths.map((_, monthIndex) =>
      scopedUniqueClientsData
        .map((series) => ({
          name: series.name,
          value: Number(series.data[monthIndex]) || 0,
          color: getUniqueClientSeriesColor(series.name),
        }))
        .sort((first, second) => second.value - first.value),
    );
  }, [
    financialYearMonths,
    getUniqueClientSeriesColor,
    investorBlueStyle,
    rankStacksByValue,
    scopedUniqueClientsData,
  ]);
  const valueRankedSeries = useMemo(() => {
    if (!rankStacksByValue || investorBlueStyle) return [];

    return Array.from(
      { length: scopedUniqueClientsData.length },
      (_, rankIndex) => ({
        name: `Rank ${rankIndex + 1}`,
        data: valueRankedMonthEntries.map((entries, monthIndex) => {
          const entry = entries[rankIndex];
          return {
            x: financialYearMonths[monthIndex],
            y: entry?.value || 0,
            fillColor: entry?.color || "#6B7280",
          };
        }),
      }),
    );
  }, [
    financialYearMonths,
    investorBlueStyle,
    rankStacksByValue,
    scopedUniqueClientsData.length,
    valueRankedMonthEntries,
  ]);
  const hasWorkationClientData = useMemo(
    () =>
      scopedUniqueClientsData.some(
        (series) =>
          series.name === "Workation" &&
          series.data.some((value) => (Number(value) || 0) > 0),
      ),
    [scopedUniqueClientsData],
  );
  const toggleInvestorSeries = (seriesName) => {
    setHiddenInvestorSeries((current) => {
      const next = new Set(current);
      if (next.has(seriesName)) next.delete(seriesName);
      else next.add(seriesName);
      return next;
    });
  };
  const barChartOptions = {
    chart: {
      type: "bar",
      toolbar: { show: false },
      stacked: true,
      fontFamily: "Poppins-Regular",
    },
    xaxis: {
      categories: financialYearMonths,
      ...(investorBlueStyle
        ? {
            crosshairs: {
              show: false,
            },
          }
        : {}),
      ...(hideMonthAxisTitle
        ? {}
        : {
            title: {
              text: "Months",
              ...(investorBlueStyle
                ? {
                    style: {
                      color: "#1E3D73",
                    },
                  }
                : {}),
            },
          }),
      ...(investorBlueStyle
        ? {
            labels: {
              style: {
                colors: "#1E3D73",
              },
            },
          }
        : {}),
    },
    yaxis: {
      title: {
        text: "Number of Clients",
        ...(investorBlueStyle
          ? {
              style: {
                color: "#1E3D73",
              },
            }
          : {}),
      },
      ...(investorBlueStyle
        ? {
            labels: {
              style: {
                colors: "#1E3D73",
              },
            },
          }
        : {}),
      min: 0,
      forceNiceScale: true,
    },
    plotOptions: {
      bar: {
        columnWidth: "40%",
        borderRadius: 4,
        ...(virtualOfficeDataLabelsAbove
          ? { dataLabels: { position: "top" } }
          : {}),
      },
    },
    dataLabels: {
      enabled: true,
      formatter: (value) => (value > 0 ? value : ""),
      ...(virtualOfficeDataLabelsAbove ? { offsetY: -22 } : {}),
      ...(investorBlueStyle
        ? {
            style: {
              colors: [
                virtualOfficeDataLabelsAbove ? "#1E3D73" : "#ffffff",
              ],
              fontSize: "10px",
              fontWeight: 600,
            },
          }
        : {}),
    },
    legend: investorBlueStyle || rankStacksByValue
      ? { show: false }
      : {
          position: "top",
          horizontalAlign: "center",
        },
    tooltip: investorBlueStyle
      ? {
          shared: false,
          intersect: true,
          custom: ({ dataPointIndex, w }) => {
            const entries = investorRankedMonthEntries[dataPointIndex] || [];
            if (singleSeriesOnly) {
              const clientCount = entries.reduce(
                (total, entry) => total + (Number(entry.value) || 0),
                0,
              );
              const isProjected = entries.some((entry) =>
                entry.name === "Projected",
              );
              const markerColor = isProjected
                ? virtualOfficeProjectedColor
                : virtualOfficeActualColor;
              const tooltipLabel = virtualOfficeTooltipLabel
                ? virtualOfficeTooltipLabel
                : isProjected
                  ? "Projected Virtual Office Client"
                  : "Actual Virtual Office Client";

              return `
                <div style="min-width:165px;background:#fff;color:#26364d;border:1px solid #d4dbe3;border-radius:5px;box-shadow:0 2px 8px rgba(0,0,0,.16);overflow:hidden;font-family:Poppins-Regular;font-size:12px;white-space:nowrap;">
                  <div style="padding:9px 13px;background:#eef1f4;border-bottom:1px solid #d4dbe3;">
                    ${w.globals.labels[dataPointIndex]}
                  </div>
                  <div style="display:flex;align-items:center;gap:8px;padding:10px 13px;">
                    <span style="width:11px;height:11px;border-radius:50%;background:${markerColor};display:inline-block;flex-shrink:0;"></span>
                    <span>${tooltipLabel}:</span>
                    <strong>${clientCount}${virtualOfficeTooltipLabel ? "" : " Clients"}</strong>
                  </div>
                </div>
              `;
            }
            const isProjectedMonth = entries.some((entry) =>
              entry.name.startsWith("Projected ") ||
              entry.name.includes("(Projected)"),
            );
            const overallClientsCount = entries.reduce(
              (total, entry) => total + (Number(entry.value) || 0),
              0,
            );
            const percentages = getWholePercentages(
              entries.map((entry) => entry.value),
            );
            const rows = entries.map((entry, entryIndex) => {
              const rawName = String(entry.name || "").replace(/^Projected /, "");
              const seriesLabel = useAllInvestorVerticals
                ? INVESTOR_ALL_CLIENT_TOOLTIP_LABELS[rawName] || rawName
                : entry.name;
              const isProjected = String(entry.name || "").startsWith("Projected ");
              const displayLabel = useAllInvestorVerticals
                ? `${isProjected ? "Projected " : ""}${seriesLabel}`
                : entry.name;
              return `
                <div style="display:flex;align-items:center;gap:7px;padding:7px 10px;color:#222;white-space:nowrap;">
                  <span style="display:flex;align-items:center;gap:7px;">
                    <span style="width:9px;height:9px;border-radius:50%;background:${entry.color};display:inline-block;"></span>
                    ${percentages[entryIndex]}% = ${displayLabel} =
                  </span>
                  <strong>${entry.value} Clients</strong>
                </div>
              `;
            });

            return `
              <div style="background:#fff;color:#222;border:1px solid #d9dce1;border-radius:5px;box-shadow:0 2px 8px rgba(0,0,0,.15);overflow:hidden;font-family:Poppins-Regular;font-size:12px;">
                <div style="padding:7px 10px;background:#eef1f4;border-bottom:1px solid #d9dce1;font-weight:500;">
                  ${w.globals.labels[dataPointIndex]}
                </div>
                ${rows.join("")}
                <hr style="margin:0 10px;border:0;border-top:1px solid #d9dce1;" />
                <div style="display:flex;align-items:center;gap:7px;padding:9px 10px;color:#222;white-space:nowrap;">
                  <span style="display:flex;align-items:center;gap:7px;">
                    <span style="width:9px;height:9px;border-radius:50%;background:${isProjectedMonth ? "#778899" : "#98FB98"};display:inline-block;"></span>
                    100% = Overall Clients =
                  </span>
                  <strong>${overallClientsCount} Clients</strong>
                </div>
              </div>
            `;
          },
        }
      : {
          shared: true,
          intersect: false,
          custom: ({ series, dataPointIndex, w }) => {
            const monthLabel =
              w?.globals?.categoryLabels?.[dataPointIndex] ||
              w?.config?.xaxis?.categories?.[dataPointIndex] ||
              "";
            const entries = rankStacksByValue
              ? valueRankedMonthEntries[dataPointIndex] || []
              : (series || [])
                  .map((seriesData, seriesIndex) => ({
                    name:
                      w?.globals?.seriesNames?.[seriesIndex] ||
                      `Series ${seriesIndex + 1}`,
                    value: Number(seriesData?.[dataPointIndex]) || 0,
                    color:
                      w?.globals?.colors?.[seriesIndex] ||
                      getUniqueClientSeriesColor(
                        w?.globals?.seriesNames?.[seriesIndex] || "",
                      ),
                  }))
                  .sort((first, second) => second.value - first.value);
            const overallClientsCount = entries.reduce(
              (total, entry) => total + entry.value,
              0,
            );

            return `
              <div style="min-width:190px;background:#fff;border:1px solid #e5e7eb;border-radius:8px;overflow:hidden;box-shadow:0 4px 14px rgba(15,23,42,.18);">
                <div style="padding:8px 12px;background:#eef2f6;border-bottom:1px solid #dbe1e8;font-size:12px;color:#1f2937;font-weight:600;">${monthLabel}</div>
                ${entries
                  .map(
                    (entry) => `
                      <div style="display:flex;align-items:center;gap:8px;padding:7px 12px;font-size:12px;color:#111827;white-space:nowrap;">
                        <span style="display:flex;align-items:center;gap:7px;">
                          <span style="width:9px;height:9px;border-radius:50%;background:${entry.color};display:inline-block;"></span>
                          ${entry.name}:
                        </span>
                        <strong>${entry.value} Clients</strong>
                      </div>
                    `,
                  )
                  .join("")}
                <hr style="margin:2px 10px 0;border:0;border-top:1px solid #d9dce1;" />
                <div style="display:flex;align-items:center;gap:8px;padding:9px 12px;font-size:12px;color:#111827;white-space:nowrap;">
                  <span style="width:9px;height:9px;border-radius:50%;background:#98FB98;display:inline-block;"></span>
                  <span>Overall Client:</span>
                  <strong>${overallClientsCount} Clients</strong>
                </div>
              </div>
            `;
          },
        },
    colors: scopedUniqueClientsData.map(({ name }) =>
      getUniqueClientSeriesColor(name),
    ),
  };

  const handlePrevYear = () => {
    setSelectedFinancialYear((prev) => prev - 1);
  };

  const handleNextYear = () => {
    setSelectedFinancialYear((prev) => prev + 1);
  };

  // Define Table Columns
  const tableColumns = [
    { field: "client", headerName: "Client", flex: 1 },
    { field: "typeOfClient", headerName: "Type of Client", flex: 1 },
    { field: "date", headerName: "Date", flex: 1 },
    { field: "paymentStatus", headerName: "Payment Status", flex: 1 },
  ];

  return (
    <div className={`flex flex-col gap-4 ${noOuterPadding ? "" : "p-4"}`}>
      <SectionWrapper {...sectionProps}>
        <div className="p-1"></div>

        {investorBlueStyle ? (
          <div className="flex flex-wrap items-center justify-center gap-4 pb-2 pt-1">
            {(singleSeriesOnly
              ? ["Actual", "Projected"]
              : [...resolvedActualSeriesNames, "Projected"]
            )
              .filter(
                (seriesName) =>
                  seriesName !== "Workation" || hasWorkationClientData,
              )
              .map(
              (seriesName, index) => {
                const legendColor =
                  !singleSeriesOnly && seriesName === "Projected"
                    ? "#3c3c3c"
                    : getUniqueClientSeriesColor(seriesName);
                const isHidden = hiddenInvestorSeries.has(seriesName);

                return (
                  <button
                    key={seriesName}
                    type="button"
                    onClick={() => toggleInvestorSeries(seriesName)}
                    className={`flex items-center gap-1 text-xs text-[#1E3D73] transition-opacity ${
                      isHidden ? "opacity-40" : "opacity-100"
                    }`}
                    aria-pressed={!isHidden}
                  >
                    <span
                      className="h-3 w-3"
                      style={{ backgroundColor: legendColor }}
                    />
                    <span>
                      {singleSeriesOnly && seriesName === "Actual"
                        ? virtualOfficeActualLegend
                        : singleSeriesOnly && seriesName === "Projected"
                          ? virtualOfficeProjectedLegend
                          : seriesName}
                    </span>
                  </button>
                );
              }
            )}
          </div>
        ) : null}

        <div className={investorBlueStyle ? "investor-unique-clients-chart" : ""}>
          {rankStacksByValue && !investorBlueStyle ? (
            <div className="flex flex-wrap items-center justify-center gap-4 pb-2 pt-1">
              {resolvedActualSeriesNames.map((seriesName) => (
                <div
                  key={seriesName}
                  className="flex items-center gap-1 text-xs text-[#1E3D73]"
                >
                  <span
                    className="h-3 w-3"
                    style={{
                      backgroundColor: getUniqueClientSeriesColor(seriesName),
                    }}
                  />
                  <span>{seriesName}</span>
                </div>
              ))}
            </div>
          ) : null}
          {sharedDashboardBarChart ? (
            <DashboardBarChart
              categories={financialYearMonths}
              series={investorRankedSeries}
              height={300}
              chartId={virtualOfficeOnly ? "virtual-office-unique-clients" : "finance1-active-unique-clients"}
              stacked
              showTotals
              formatTotal={(_value, options) =>
                (investorRankedMonthEntries[options?.dataPointIndex] || [])
                  .reduce((total, entry) => total + (Number(entry.value) || 0), 0)
              }
              totalLabelOffsetY={-2}
              showDataLabels
              formatDataLabel={(value) => Math.round(Number(value) || 0)}
              dataLabelPosition="center"
              dataLabelOffsetY={0}
              dataLabelColor="#ffffff"
              dataLabelFontSize="10px"
              totalLabelFontSize="10px"
              columnWidth="40%"
              barBorderRadius={0}
              roundStackCorners
              yTitle="Number of Clients"
              formatAxis={(value) => Math.round(value).toLocaleString("en-IN")}
              customTooltip={barChartOptions.tooltip.custom}
              showLegend={false}
              legendToggleAnimation
              chartFrameClassName="investor-unique-clients-chart"
            />
          ) : (
            <BarGraph
              data={
                investorBlueStyle
                  ? investorRankedSeries
                  : rankStacksByValue
                    ? valueRankedSeries
                    : uniqueClientsData
              }
              title=""
              options={barChartOptions}
              height={investorBlueStyle ? 300 : 400}
            />
          )}
        </div>
        {!hideFinancialYearControls && (
          <PeriodPager
            label={financialYearLabel}
            unit="financial year"
            onPrevious={handlePrevYear}
            onNext={handleNextYear}
          />
        )}

        {children ? (
          <div
            className={`border-t border-borderGray pt-4 ${
              rankStacksByValue ? "mt-2" : "mt-6"
            }`}
          >
            {children}
          </div>
        ) : null}
      </SectionWrapper>

      {/* Accordion for Monthly Client Breakdown */}
      {hideAccordion ? (
        ""
      ) : (
        <div className="flex flex-col gap-2 border-default border-borderGray rounded-md p-4">
          <div className="px-4 py-2 border-b-[1px] border-borderGray bg-gray-50">
            <div className="flex justify-between items-center w-full px-4 py-2">
              <span className="text-sm text-muted font-pmedium text-title">
                MONTH
              </span>
              <span className="px-8 text-sm text-muted font-pmedium text-title flex items-center gap-1">
                Total Unique Clients
              </span>
            </div>
          </div>
          {transformedData.map((data, index) => (
            <Accordion key={index} className="py-4">
              <AccordionSummary
                expandIcon={<IoIosArrowDown />}
                className="border-b-[1px] border-borderGray"
              >
                <div className="flex justify-between items-center w-full px-4">
                  <span className="text-subtitle font-medium">
                    {data.month}
                  </span>
                  <span className="px-8 text-subtitle font-medium">
                    {data.clients.length}
                  </span>
                </div>
              </AccordionSummary>
              <AccordionDetails sx={{ borderTop: "1px solid  #d1d5db" }}>
                <AgTable
                  search={true}
                  data={data.clients.map((client) => ({
                    ...client,
                    date: dayjs(client.date).format("DD-MM-YYYY"),
                    paymentStatus: client.paymentStatus || "Paid",
                  }))}
                  columns={tableColumns}
                  tableHeight={250}
                />
              </AccordionDetails>
            </Accordion>
          ))}
        </div>
      )}
    </div>
  );
};

export default LeadsLayout;
