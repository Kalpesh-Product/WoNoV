import { useMemo } from "react";
import Chart from "react-apexcharts";
import ChartFrame from "./ChartFrame";
import {
  COLORS,
  FONT_FAMILY,
  FONT_FAMILY_BOLD,
  chartAnimations,
} from "./dashboardTheme";

const updateExpandedBars = (chartContext, expansion) => {
  const chartRoot = chartContext?.el;
  if (!chartRoot) return;

  const allBars = chartRoot.querySelectorAll(".apexcharts-series path, .apexcharts-series rect");
  allBars.forEach((bar) => {
    bar.style.transition = "transform 600ms ease-in-out";
    bar.style.transformBox = "fill-box";
    bar.style.transformOrigin = "center";
    bar.style.transform = "scaleX(1)";
  });

  if (!expansion) return;
  window.requestAnimationFrame(() => {
    const seriesGroup = [...chartRoot.querySelectorAll(".apexcharts-series")].find(
      (group) => group.getAttribute("seriesName") === expansion.seriesName,
    );
    if (!seriesGroup) return;

    const expandedIndexes = new Set(expansion.dataPointIndexes || []);
    seriesGroup.querySelectorAll("path, rect").forEach((bar) => {
      const index = Number(
        bar.getAttribute("j") ??
          bar.getAttribute("data:realIndex") ??
          bar.getAttribute("data-realIndex"),
      );
      if (expandedIndexes.has(index)) bar.style.transform = "scaleX(1.9)";
    });
  });
};

const roundStackedOuterCorners = (chartContext) => {
  window.requestAnimationFrame(() => {
    const chartRoot = chartContext?.el;
    if (!chartRoot) return;

    chartRoot
      .querySelectorAll("clipPath[data-dashboard-stack-clip]")
      .forEach((clipPath) => clipPath.remove());

    const barsByPoint = new Map();
    chartRoot
      .querySelectorAll(".apexcharts-bar-series path.apexcharts-bar-area")
      .forEach((bar) => {
        if (bar.getAttribute("clip-path")?.includes("dashboard-stack-")) {
          bar.removeAttribute("clip-path");
        }
        const pointIndex = bar.getAttribute("j");
        if (pointIndex === null) return;
        const bars = barsByPoint.get(pointIndex) || [];
        bars.push(bar);
        barsByPoint.set(pointIndex, bars);
      });

    barsByPoint.forEach((bars) => {
      const visibleBars = bars.filter((bar) => {
        const box = bar.getBBox();
        return box.width > 0 && box.height > 0;
      });
      if (!visibleBars.length) return;

      const orderedBars = visibleBars
        .map((bar) => ({ bar, top: bar.getBoundingClientRect().top }))
        .sort((a, b) => a.top - b.top);
      const topBar = orderedBars[0].bar;
      const bottomBar = orderedBars[orderedBars.length - 1].bar;

      [topBar, bottomBar].forEach((bar, outerIndex) => {
        if (outerIndex === 1 && bottomBar === topBar) return;
        const { x, y, width, height } = bar.getBBox();
        const radiusX = Math.min(5, width / 2);
        const radiusY = Math.min(5, height / 2);
        const right = x + width;
        const bottom = y + height;
        const roundsTop = bar === topBar;
        const roundsBottom = bar === bottomBar;
        const pathData = roundsTop && roundsBottom
          ? `M ${x} ${bottom - radiusY} Q ${x} ${bottom} ${x + radiusX} ${bottom} L ${right - radiusX} ${bottom} Q ${right} ${bottom} ${right} ${bottom - radiusY} L ${right} ${y + radiusY} Q ${right} ${y} ${right - radiusX} ${y} L ${x + radiusX} ${y} Q ${x} ${y} ${x} ${y + radiusY} Z`
          : roundsTop
            ? `M ${x} ${bottom} L ${x} ${y + radiusY} Q ${x} ${y} ${x + radiusX} ${y} L ${right - radiusX} ${y} Q ${right} ${y} ${right} ${y + radiusY} L ${right} ${bottom} Z`
            : `M ${x} ${y} L ${right} ${y} L ${right} ${bottom - radiusY} Q ${right} ${bottom} ${right - radiusX} ${bottom} L ${x + radiusX} ${bottom} Q ${x} ${bottom} ${x} ${bottom - radiusY} Z`;
        bar.setAttribute("d", pathData);
      });

    });
  });
};

// Stacked bars. series: [{ name, color, data }]
const DashboardBarChart = ({
  categories,
  series,
  yTitle,
  formatAxis = String,
  formatTotal = String,
  formatTooltip = String,
  customTooltip,
  onBarClick,
  height = 300,
  chartId,
  colors,
  stacked = true,
  stackType,
  showTotals = true,
  showDataLabels = false,
  formatDataLabel = String,
  columnWidth = "40%",
  barStrokeWidth = 0,
  barStrokeColor = "#ffffff",
  animationsEnabled = true,
  legendToggleAnimation = false,
  barBorderRadius = 2,
  barBorderRadiusApplication = "end",
  roundStackCorners = false,
  yAxisMax,
  yAxisTickAmount,
  dataLabelPosition = "top",
  dataLabelOffsetY = -14,
  dataLabelColor = COLORS.navy,
  dataLabelFontSize = "10px",
  totalLabelColor = COLORS.navy,
  totalLabelFontSize = "11px",
  totalLabelOffsetY = -6,
  expandBars,
  chartEvents = {},
  showLegend = true,
  sharedTooltip = true,
  tooltipIntersect = false,
  chartFrameClassName = "",
}) => {
  const options = useMemo(
    () => ({
      chart: {
        id: chartId,
        type: "bar",
        stacked,
        ...(stackType ? { stackType } : {}),
        toolbar: { show: false },
        zoom: { enabled: false },
        fontFamily: FONT_FAMILY,
        animations: animationsEnabled
          ? {
              ...chartAnimations(350),
              ...(legendToggleAnimation && {
                dynamicAnimation: { enabled: true, speed: 600 },
              }),
            }
          : { enabled: false },
        events: {
          ...(onBarClick
            ? { dataPointSelection: () => onBarClick() }
            : {}),
          mounted: (chartContext) =>
            {
              updateExpandedBars(chartContext, expandBars);
              chartEvents.mounted?.(chartContext);
              if (roundStackCorners) roundStackedOuterCorners(chartContext);
            },
          updated: (chartContext) =>
            {
              updateExpandedBars(chartContext, expandBars);
              chartEvents.updated?.(chartContext);
              if (roundStackCorners) roundStackedOuterCorners(chartContext);
            },
          animationEnd: (chartContext) =>
            {
              chartEvents.animationEnd?.(chartContext);
              if (roundStackCorners) roundStackedOuterCorners(chartContext);
            },
        },
      },
      colors: colors || series.map((item) => item.color),
      plotOptions: {
        bar: {
          columnWidth,
          borderRadius: barBorderRadius,
          borderRadiusApplication: barBorderRadiusApplication,
          dataLabels: {
            position: dataLabelPosition,
            total: {
              enabled: showTotals,
              offsetY: totalLabelOffsetY,
              formatter: (value, options) =>
                Number(value) > 0 ? formatTotal(value, options) : "",
              style: {
                fontSize: totalLabelFontSize,
                fontFamily: FONT_FAMILY_BOLD,
                fontWeight: 600,
                color: totalLabelColor,
              },
            },
          },
        },
      },
      dataLabels: {
        enabled: showDataLabels,
        formatter: (value, options) =>
          Number(value) > 0 ? formatDataLabel(value, options) : "",
        offsetY: dataLabelOffsetY,
        style: {
          colors: [dataLabelColor],
          fontSize: dataLabelFontSize,
          fontFamily: FONT_FAMILY_BOLD,
          fontWeight: 600,
        },
        background: { enabled: false },
      },
      stroke: {
        show: barStrokeWidth > 0,
        width: barStrokeWidth,
        colors: [barStrokeColor],
      },
      states: { active: { filter: { type: "none" } } },
      grid: { borderColor: COLORS.grid, padding: { top: 10 } },
      legend: {
        show: showLegend,
        position: "top",
        fontSize: "11px",
        labels: { colors: "#374151" },
        markers: { size: 5, shape: "square" },
        onItemClick: { toggleDataSeries: true },
      },
      xaxis: {
        categories,
        axisTicks: { show: false },
        axisBorder: { color: "#c3cedd" },
        crosshairs: { show: false },
        labels: { style: { colors: "#3f536e", fontSize: "11px" } },
      },
      yaxis: {
        min: 0,
        ...(yAxisMax !== undefined ? { max: yAxisMax } : {}),
        ...(yAxisTickAmount !== undefined
          ? { tickAmount: yAxisTickAmount }
          : {}),
        forceNiceScale: yAxisMax === undefined,
        title: {
          text: yTitle,
          style: {
            color: "#3f536e",
            fontSize: "11px",
            fontFamily: FONT_FAMILY_BOLD,
            fontWeight: 600,
          },
        },
        labels: {
          formatter: formatAxis,
          style: { colors: "#52657f", fontSize: "11px" },
        },
      },
      tooltip: customTooltip
        ? { custom: customTooltip, shared: false, intersect: true }
        : {
            shared: sharedTooltip,
            intersect: tooltipIntersect,
            y: { formatter: formatTooltip },
          },
      // The numbers above the bars overlap on phones; the tooltip still has them.
      responsive: [
        {
          breakpoint: 640,
          options: {
            plotOptions: {
              bar: { dataLabels: { total: { enabled: false } } },
            },
          },
        },
      ],
    }),
    [
      categories,
      series,
      yTitle,
      formatAxis,
      formatTotal,
      formatTooltip,
      customTooltip,
      onBarClick,
      chartId,
      colors,
      stacked,
      stackType,
      showTotals,
      showDataLabels,
      formatDataLabel,
      columnWidth,
      barStrokeWidth,
      barStrokeColor,
      animationsEnabled,
      legendToggleAnimation,
      barBorderRadius,
      barBorderRadiusApplication,
      roundStackCorners,
      yAxisMax,
      yAxisTickAmount,
      dataLabelPosition,
      dataLabelOffsetY,
      dataLabelColor,
      dataLabelFontSize,
      totalLabelColor,
      totalLabelFontSize,
      totalLabelOffsetY,
      expandBars,
      chartEvents,
      showLegend,
      sharedTooltip,
      tooltipIntersect,
    ],
  );

  const chartSeries = series.map(({ name, data }) => ({ name, data }));

  return (
    <ChartFrame height={height} className={chartFrameClassName}>
      <Chart options={options} series={chartSeries} type="bar" height={height} />
    </ChartFrame>
  );
};

export default DashboardBarChart;
