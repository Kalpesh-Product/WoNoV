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
const DashboardPieChart = ({ data, formatTooltip = String, height = 270 }) => {
  const series = useMemo(() => data.map((item) => item.value), [data]);
  const options = useMemo(
    () => ({
      chart: {
        type: "pie",
        fontFamily: FONT_FAMILY,
        animations: chartAnimations(900),
      },
      labels: data.map((item) => item.label),
      colors: PIE_COLORS,
      stroke: { width: 1, colors: ["#ffffff"] },
      dataLabels: {
        formatter: (percent) => `${percent.toFixed(1)}%`,
        style: {
          fontSize: "11px",
          fontFamily: FONT_FAMILY_BOLD,
          fontWeight: 600,
        },
        dropShadow: { enabled: false },
      },
      legend: {
        position: "bottom",
        fontSize: "11px",
        labels: { colors: "#345580" },
        markers: { size: 5 },
      },
      tooltip: { y: { formatter: formatTooltip } },
    }),
    [data, formatTooltip],
  );

  return (
    <ChartFrame height={height}>
      <Chart options={options} series={series} type="pie" height={height} />
    </ChartFrame>
  );
};

export default DashboardPieChart;
