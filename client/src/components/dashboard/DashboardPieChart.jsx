import { useMemo } from "react";
import Chart from "react-apexcharts";
import ChartFrame from "./ChartFrame";
import {
  FONT_FAMILY,
  FONT_FAMILY_BOLD,
  PIE_COLORS,
  chartAnimations,
} from "./dashboardTheme";

// data: [{ label, value }]
const DashboardPieChart = ({
  data,
  formatTooltip = String,
  height = 270,
  options: optionsOverride = {},
  customLegend = null,
}) => {
  const series = useMemo(() => data.map((item) => item.value), [data]);
  const options = useMemo(
    () => ({
      ...optionsOverride,
      chart: {
        ...optionsOverride.chart,
        type: "pie",
        fontFamily: FONT_FAMILY,
        animations: optionsOverride.chart?.animations || chartAnimations(900),
      },
      labels: optionsOverride.labels || data.map((item) => item.label),
      colors: optionsOverride.colors || PIE_COLORS,
      stroke: optionsOverride.stroke || { width: 1, colors: ["#ffffff"] },
      dataLabels: {
        ...optionsOverride.dataLabels,
        formatter: (percent) => `${percent.toFixed(1)}%`,
        style: {
          ...optionsOverride.dataLabels?.style,
          fontSize: "11px",
          fontFamily: FONT_FAMILY_BOLD,
          fontWeight: 600,
        },
        dropShadow: optionsOverride.dataLabels?.dropShadow || { enabled: false },
      },
      legend: {
        ...optionsOverride.legend,
        position: "bottom",
        fontSize: "11px",
        labels: { colors: "#345580", ...optionsOverride.legend?.labels },
        markers: { size: 5, ...optionsOverride.legend?.markers },
      },
      tooltip: optionsOverride.tooltip || { y: { formatter: formatTooltip } },
    }),
    [data, formatTooltip, optionsOverride],
  );

  return (
    <ChartFrame height={height}>
      <Chart options={options} series={series} type="pie" height={customLegend ? height - 38 : height} />
      {customLegend}
    </ChartFrame>
  );
};

export default DashboardPieChart;
