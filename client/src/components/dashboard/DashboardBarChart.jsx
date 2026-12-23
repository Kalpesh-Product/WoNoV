import { useMemo } from "react";
import Chart from "react-apexcharts";
import ChartFrame from "./ChartFrame";
import {
  COLORS,
  FONT_FAMILY,
  FONT_FAMILY_BOLD,
  chartAnimations,
} from "./dashboardTheme";

// Stacked bars. series: [{ name, color, data }]
const DashboardBarChart = ({
  categories,
  series,
  yTitle,
  formatAxis = String,
  formatTotal = String,
  formatTooltip = String,
  onBarClick,
  height = 300,
}) => {
  const options = useMemo(
    () => ({
      chart: {
        type: "bar",
        stacked: true,
        toolbar: { show: false },
        zoom: { enabled: false },
        fontFamily: FONT_FAMILY,
        animations: chartAnimations(350),
        events: onBarClick ? { dataPointSelection: () => onBarClick() } : {},
      },
      colors: series.map((item) => item.color),
      plotOptions: {
        bar: {
          columnWidth: "40%",
          borderRadius: 2,
          borderRadiusApplication: "end",
          dataLabels: {
            position: "top",
            total: {
              enabled: true,
              offsetY: -6,
              formatter: (value) =>
                Number(value) > 0 ? formatTotal(value) : "",
              style: {
                fontSize: "11px",
                fontFamily: FONT_FAMILY_BOLD,
                fontWeight: 600,
                color: COLORS.navy,
              },
            },
          },
        },
      },
      dataLabels: { enabled: false },
      stroke: { show: false },
      states: { active: { filter: { type: "none" } } },
      grid: { borderColor: COLORS.grid, padding: { top: 10 } },
      legend: {
        position: "top",
        fontSize: "11px",
        labels: { colors: "#374151" },
        markers: { size: 5, shape: "square" },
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
        forceNiceScale: true,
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
      tooltip: {
        shared: true,
        intersect: false,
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
      onBarClick,
    ],
  );

  return (
    <ChartFrame height={height}>
      <Chart options={options} series={series} type="bar" height={height} />
    </ChartFrame>
  );
};

export default DashboardBarChart;
