import React, { useEffect, useMemo, useState } from "react";
import Chart from "react-apexcharts";
import dayjs from "dayjs";
import SecondaryButton from "../SecondaryButton";
import { MdNavigateBefore, MdNavigateNext } from "react-icons/md";
import WidgetSection from "../WidgetSection";
import { inrFormat } from "../../utils/currencyFormat";
import BarGraph from "./BarGraph";
import DashboardBarChart from "../dashboard/DashboardBarChart";
import DashboardSection from "../dashboard/DashboardSection";

const getCurrentFinancialYearLabel = () => {
  const today = dayjs();
  const startYear = today.month() < 3 ? today.year() - 1 : today.year();
  return `FY ${startYear}-${String((startYear + 1) % 100).padStart(2, "0")}`;
};

const getFinancialYear = (dateStr) => {
  const date = dayjs(dateStr);
  if (!date.isValid()) return null;
  const year = date.month() < 3 ? date.year() - 1 : date.year();
  return `FY ${year}-${String((year + 1) % 100).padStart(2, "0")}`;
};

const shiftFinancialYear = (fyLabel, direction) => {
  if (!fyLabel?.startsWith("FY")) {
    return getCurrentFinancialYearLabel();
  }

  const [startYearStr] = fyLabel.replace("FY", "").trim().split("-");
  const startYear = parseInt(startYearStr, 10);

  if (Number.isNaN(startYear)) {
    return getCurrentFinancialYearLabel();
  }

  const nextStartYear = startYear + direction;
  return `FY ${nextStartYear}-${String((nextStartYear + 1) % 100).padStart(2, "0")}`;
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

const FyBarGraph = ({
  data = [],
  dateKey = "date",
  valueKey = "revenue",
  chartOptions = {},
  graphTitle = "",
  titleAmount,
  TitleAmountGreen,
  TitleAmountRed,
  TitleAmountTotal,
  greenTitle,
  redTitle,
  totalTitle,
  summaryChipVariant,
  headerRightContent,
  selectedFY: controlledSelectedFY,
  onSelectedFYChange,
  responsiveResize = true,
  chartId = "bargraph",
  includePointMeta = false,
  tooltipValueMode = "raw",
  disableHoverCrosshair = false,
  hideYearNavigation = false,
  borderColor,
  bodyBorderColor,
  headerStyle,
  bodyStyle,
  containerStyle,
  titleClassName = "",
  totalHeaderChip = false,
  sharedDashboardBarChart = false,
}) => {
  const [internalSelectedFY, setInternalSelectedFY] = useState(
    getCurrentFinancialYearLabel(),
  );
  const selectedFY = controlledSelectedFY ?? internalSelectedFY;

  const updateSelectedFY = (fy) => {
    if (onSelectedFYChange) {
      onSelectedFYChange(fy);
      return;
    }
    setInternalSelectedFY(fy);
  };

  useEffect(() => {
    if (!selectedFY) {
      const fallbackFY = getCurrentFinancialYearLabel();
      if (onSelectedFYChange) {
        onSelectedFYChange(fallbackFY);
        return;
      }
      setInternalSelectedFY(fallbackFY);
    }
  }, [selectedFY, onSelectedFYChange]);

  const monthsWithLabels = useMemo(() => {
    return getMonthsWithYearLabels(selectedFY);
  }, [selectedFY]);

  const filteredData = useMemo(() => {
    return data.filter(
      (item) => getFinancialYear(item?.[dateKey]) === selectedFY
    );
  }, [data, selectedFY, dateKey]);

  const stackedSeries = useMemo(() => {
    if (!selectedFY) return [];
    const base = {};
    const months = getMonthsWithYearLabels(selectedFY);

    filteredData.forEach((item) => {
      const date = dayjs(item?.[dateKey]);
      if (!date.isValid()) return;

      const month = date.format("MMM");
      const match = months.find((m) => m.month === month);
      if (!match) return;

      const label = match.label;
      const vertical = item?.vertical || "Unknown";

      if (!base[vertical]) base[vertical] = {};
      if (includePointMeta) {
        if (!base[vertical][label]) {
          base[vertical][label] = {
            y: 0,
            actualAmount: 0,
            projectedAmount: 0,
            displayAmount: 0,
          };
        }

        base[vertical][label].y += parseFloat(item?.[valueKey]) || 0;
        base[vertical][label].actualAmount +=
          parseFloat(item?.actualAmount) || 0;
        base[vertical][label].projectedAmount +=
          parseFloat(item?.projectedAmount) || 0;
        base[vertical][label].displayAmount +=
          parseFloat(item?.displayAmount) || 0;
        return;
      }

      base[vertical][label] =
        (base[vertical][label] || 0) + (parseFloat(item?.[valueKey]) || 0);
    });

    return Object.entries(base).map(([vertical, monthData]) => ({
      name: vertical,
      data: months.map(({ label }) =>
        includePointMeta
          ? {
              x: label,
              y: monthData[label]?.y || 0,
              meta: monthData[label] || {
                y: 0,
                actualAmount: 0,
                projectedAmount: 0,
                displayAmount: 0,
              },
            }
          : monthData[label] || 0,
      ),
    }));
  }, [filteredData, selectedFY, valueKey, dateKey, includePointMeta]);

  const mergedChartOptions = useMemo(() => {
    const userTooltipFormatter = chartOptions?.tooltip?.y?.formatter;

    const tooltipFormatter = (value, { seriesIndex, dataPointIndex, w } = {}) => {
      const seriesName = w?.config?.series?.[seriesIndex]?.name;
      const point = w?.config?.series?.[seriesIndex]?.data?.[dataPointIndex];
      const meta = point?.meta || {};

      let displayValue = Number(value || 0);

      if (includePointMeta && tooltipValueMode === "meta") {
        if (
          seriesName === "Projected Amount" &&
          Number(meta.projectedAmount || 0) > 0
        ) {
          displayValue = Number(meta.projectedAmount || 0);
        } else if (
          seriesName === "Actual Amount" &&
          Number(meta.actualAmount || 0) > 0
        ) {
          displayValue = Number(meta.actualAmount || 0);
        } else if (Number(meta.displayAmount || 0) > 0) {
          displayValue = Number(meta.displayAmount || 0);
        }
      }

      if (typeof userTooltipFormatter === "function") {
        return userTooltipFormatter(displayValue, {
          seriesIndex,
          dataPointIndex,
          w,
        });
      }

      return typeof displayValue === "number"
        ? displayValue.toLocaleString("en-IN")
        : "0";
    };

    return {
      ...chartOptions,
      chart: {
        type: "bar",
        stacked: true,
        height: 350,
        toolbar: { show: false },
        fontFamily: "Poppins-Regular",
        ...chartOptions?.chart,
      },
      plotOptions: {
        bar: {
          ...chartOptions?.plotOptions?.bar,
          borderRadius: 4,
          horizontal: false,
          columnWidth: "40%",
        },
      },
      dataLabels: { enabled: false, ...chartOptions?.dataLabels },
      xaxis: {
        ...chartOptions?.xaxis,
        categories: monthsWithLabels.map((m) => m.label),
        ...(disableHoverCrosshair
          ? {
              crosshairs: {
                show: false,
              },
              tooltip: {
                enabled: false,
              },
            }
          : {}),
      },
      yaxis: {
        ...chartOptions?.yaxis,
      },
      legend: {
        ...chartOptions?.legend,
        position: "top",
      },
      colors: chartOptions?.colors || [
        "#1E3D73",
        "#4CAF50",
        "#FF9800",
        "#9C27B0",
        "#F44336",
      ],
      tooltip: {
        ...chartOptions?.tooltip,
        y: {
          ...chartOptions?.tooltip?.y,
          formatter: tooltipFormatter,
        },
      },
    };
  }, [
    monthsWithLabels,
    chartOptions,
    includePointMeta,
    tooltipValueMode,
    disableHoverCrosshair,
  ]);
  const fyTotal = useMemo(() => {
    return stackedSeries.reduce((total, vertical) => {
      return (
        total +
        vertical.data.reduce(
          (sum, val) => sum + (parseFloat(val?.y ?? val) || 0),
          0,
        )
      );
    }, 0);
  }, [stackedSeries]);

  const chartDataKey = useMemo(
    () =>
      stackedSeries
        .map((series) =>
          [
            series.name,
            ...series.data.map((point) => Number(point?.y ?? point) || 0),
          ].join(":"),
        )
        .join("|"),
    [stackedSeries],
  );

  const effectiveTitleAmountTotal =
    TitleAmountTotal !== undefined
      ? TitleAmountTotal
      : totalHeaderChip
        ? `INR ${inrFormat(fyTotal)}`
        : undefined;
  if (sharedDashboardBarChart) {
    return (
      <DashboardSection
        title={
          React.isValidElement(graphTitle)
            ? graphTitle
            : `${graphTitle} ${selectedFY}`
        }
        headerRightContent={headerRightContent}
      >
        <DashboardBarChart
          categories={monthsWithLabels.map((month) => month.label)}
          series={stackedSeries}
          height={300}
          chartId={chartId}
          colors={chartOptions?.colors}
          stacked
          showTotals={false}
          showDataLabels={Boolean(chartOptions?.dataLabels?.enabled)}
          formatDataLabel={chartOptions?.dataLabels?.formatter}
          dataLabelOffsetY={-20}
          columnWidth={chartOptions?.plotOptions?.bar?.columnWidth || "40%"}
          barBorderRadius={chartOptions?.plotOptions?.bar?.borderRadius ?? 4}
          yTitle={chartOptions?.yaxis?.title?.text}
          formatAxis={chartOptions?.yaxis?.labels?.formatter || String}
          yAxisMax={chartOptions?.yaxis?.max}
          yAxisTickAmount={chartOptions?.yaxis?.tickAmount}
          customTooltip={chartOptions?.tooltip?.custom}
          showLegend={chartOptions?.legend?.show !== false}
          animationsEnabled
        />
      </DashboardSection>
    );
  }

  const effectiveTotalTitle =
    totalTitle !== undefined ? totalTitle : totalHeaderChip ? "Total" : undefined;
  const effectiveSummaryChipVariant =
    summaryChipVariant !== undefined
      ? summaryChipVariant
      : totalHeaderChip
        ? "ticket"
        : undefined;
  const hasSummaryChips =
    TitleAmountGreen !== undefined ||
    TitleAmountRed !== undefined ||
    effectiveTitleAmountTotal !== undefined;

  return (
    <WidgetSection
      border
      borderColor={borderColor}
      bodyBorderColor={bodyBorderColor}
      headerStyle={headerStyle}
      bodyStyle={bodyStyle}
      containerStyle={containerStyle}
      titleClassName={titleClassName}
      title={
        React.isValidElement(graphTitle)
          ? graphTitle
          : `${graphTitle} ${selectedFY}`
      }
      TitleAmount={hasSummaryChips ? "" : titleAmount || `INR ${inrFormat(fyTotal)}`}
      TitleAmountGreen={TitleAmountGreen}
      TitleAmountRed={TitleAmountRed}
      TitleAmountTotal={effectiveTitleAmountTotal}
      greenTitle={greenTitle}
      redTitle={redTitle}
      totalTitle={effectiveTotalTitle}
      summaryChipVariant={effectiveSummaryChipVariant}
      headerRightContent={headerRightContent}
    >
      <div className="flex flex-col gap-4 rounded-md">
        <BarGraph
          key={`${chartId}-${selectedFY}-${chartDataKey}`}
          options={mergedChartOptions}
          data={stackedSeries}
          responsiveResize={responsiveResize}
          chartId={chartId}
          height={350}
        />

        {!hideYearNavigation && (
          <div className="mt-4 flex items-center justify-center gap-4">
            <SecondaryButton
              title={<MdNavigateBefore />}
              handleSubmit={() =>
                updateSelectedFY(shiftFinancialYear(selectedFY, -1))
              }
            />

            <span className="text-content font-semibold text-primary">
              {selectedFY || "N/A"}
            </span>

            <SecondaryButton
              handleSubmit={() =>
                updateSelectedFY(shiftFinancialYear(selectedFY, 1))
              }
              title={<MdNavigateNext />}
            />
          </div>
        )}
      </div>
    </WidgetSection>
  );
};

export default FyBarGraph;
