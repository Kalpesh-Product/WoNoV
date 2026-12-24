import { useMemo, useState } from "react";
import Chart from "react-apexcharts";
import WidgetSection from "../WidgetSection";
import SecondaryButton from "../SecondaryButton";
import { MdNavigateBefore, MdNavigateNext } from "react-icons/md";
import { inrFormat } from "../../utils/currencyFormat";
import dayjs from "dayjs";
import useUserPermissions from "../../hooks/useUserPermissions";

const SERIES = [
  { key: "paid", label: "Paid", color: "#9DD9B8" },
  { key: "unpaid", label: "Unpaid", color: "#FF7F7F" },
];
const formatLakhs = (value) => value > 0
  ? (Math.trunc(value / 1000) / 100).toFixed(2)
  : "";

const ADAPTIVE_STEPS = [
  0.005, 0.01, 0.02, 0.025, 0.05, 0.1, 0.2, 0.25, 0.5,
  1, 2, 2.5, 5, 10, 25, 50, 100,
];

/** Smallest nice step that gives about 4 ticks for the given max. */
const getAdaptiveStep = (maxLakhs) => {
  if (maxLakhs <= 0) return 1;
  const target = maxLakhs / 4;
  const nice = ADAPTIVE_STEPS.find((value) => value >= target);
  if (nice) return nice;
  const magnitude = 10 ** Math.floor(Math.log10(target));
  return Math.ceil(target / magnitude) * magnitude;
};

/** Monthly INR amounts as { month, paid, unpaid } rows. */
const InvoiceBarChart = ({
  rows = [],
  fiscalYear,
  title = "PAID VS UNPAID",
  tooltipPaidLabel = "Paid",
  tooltipUnpaidLabel = "Unpaid",
  adaptiveScale = false,
  onPreviousYear,
  onNextYear,
}) => {
  const [visibleSeries, setVisibleSeries] = useState({ paid: true, unpaid: true });
  const series = useMemo(
    () => SERIES.map(({ key, label }) => ({
      name: label,
      data: rows.map((row) => visibleSeries[key] ? Number(row[key]) || 0 : 0),
    })),
    [rows, visibleSeries],
  );
  const paidTotal = rows.reduce((sum, row) => sum + (Number(row.paid) || 0), 0);
  const unpaidTotal = rows.reduce((sum, row) => sum + (Number(row.unpaid) || 0), 0);
  const maxLakhs = Math.max(0, ...rows.map((row) =>
    (Number(row.paid) || 0) + (Number(row.unpaid) || 0),
  )) / 100000;
  const step = adaptiveScale
    ? getAdaptiveStep(maxLakhs)
    : (maxLakhs <= 100 ? 25 : Math.ceil(maxLakhs / 3 / 25) * 25);
  let yTicks = Math.ceil(maxLakhs / step);
  if (adaptiveScale) {
    const wholeTicks = Math.max(1, Math.ceil(maxLakhs / step - 1e-9));
    yTicks = wholeTicks * step <= maxLakhs + 1e-9 * step ? wholeTicks + 1 : wholeTicks;
  }
  const yMax = adaptiveScale
    ? Math.max(1, yTicks) * step
    : Math.max(step, Math.ceil(maxLakhs / step) * step);
  const yTickAmount = adaptiveScale
    ? Math.max(1, yTicks)
    : yMax / step;
  const stepDecimals = step.toFixed(4).replace(/0+$/, "").split(".")[1]?.length || 0;
  const yDecimals = adaptiveScale ? stepDecimals : 0;

  const options = {
    chart: {
      type: "bar",
      stacked: true,
      toolbar: { show: false },
      fontFamily: "Poppins-Regular",
      animations: {
        enabled: true,
        speed: 550,
        animateGradually: { enabled: false },
        dynamicAnimation: { enabled: true, speed: 550 },
      },
    },
    colors: SERIES.map(({ color }) => color),
    states: {
      hover: { filter: { type: "none" } },
      active: { filter: { type: "none" } },
    },
    stroke: { show: true, width: 1, colors: ["#fff"] },
    plotOptions: {
      bar: {
        horizontal: false,
        columnWidth: "38%",
        borderRadius: 4,
        borderRadiusApplication: "end",
        borderRadiusWhenStacked: "last",
        dataLabels: {
          position: "center",
          hideOverflowingLabels: false,
          total: {
            enabled: true,
            formatter: formatLakhs,
            offsetY: -5,
            style: { color: "#111827", fontSize: "11px", fontWeight: 600 },
          },
        },
      },
    },
    dataLabels: {
      enabled: true,
      formatter: formatLakhs,
      offsetY: 0,
      style: { fontSize: "11px", fontWeight: 600, colors: ["#111827"] },
    },
    xaxis: {
      categories: rows.map((row) => row.month),
      labels: { style: { colors: "#4b5563" } },
      crosshairs: { show: false },
      tooltip: { enabled: false },
    },
    yaxis: {
      min: 0,
      max: yMax * 100000,
      tickAmount: yTickAmount,
      title: { text: "Amount In Lakhs (INR)", style: { color: "#374151" } },
      labels: { formatter: (value) => (value / 100000).toFixed(yDecimals), style: { colors: "#4b5563" } },
    },
    legend: { show: false },
    grid: { borderColor: "#e1e1e1", padding: { top: 16 } },
    tooltip: {
      shared: false,
      intersect: true,
      followCursor: false,
      custom: ({ dataPointIndex }) => {
        const row = rows[dataPointIndex];
        if (!row) return "";
        const paid = Number(row.paid) || 0;
        const unpaid = Number(row.unpaid) || 0;
        const month = String(row.month || "").replace(/[&<>"']/g, (character) => ({
          "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
        })[character]);
        return `
          <div style="width: 166px; box-sizing: border-box; font-family: Poppins-Regular, sans-serif; font-size: 12px; color: #1f2937;">
            <div class="apexcharts-tooltip-title">${month}</div>
            <div style="padding: 8px; display: grid; gap: 6px;">
              <div style="display: flex; align-items: center; gap: 4px;"><span style="width: 9px; height: 9px; flex: 0 0 9px; border-radius: 50%; background: #1E3D73;"></span><span>Total:</span><strong style="font-weight: 600;">INR ${inrFormat(paid + unpaid)}</strong></div>
              <hr style="width: 100%; margin: 0; border: 0; border-top: 1px solid #e5e7eb;" />
              <div style="display: flex; align-items: center; gap: 4px;"><span style="width: 9px; height: 9px; flex: 0 0 9px; border-radius: 50%; background: ${SERIES[1].color};"></span><span>${tooltipUnpaidLabel}:</span><strong style="font-weight: 600;">INR ${inrFormat(unpaid)}</strong></div>
              <div style="display: flex; align-items: center; gap: 4px;"><span style="width: 9px; height: 9px; flex: 0 0 9px; border-radius: 50%; background: ${SERIES[0].color};"></span><span>${tooltipPaidLabel}:</span><strong style="font-weight: 600;">INR ${inrFormat(paid)}</strong></div>
            </div>
          </div>
        `;
      },
    },
  };

  return (
    <WidgetSection
      border
      title={`${title} - ${fiscalYear}`}
      TitleAmountGreen={`INR ${inrFormat(paidTotal)}`}
      TitleAmountRed={`INR ${inrFormat(unpaidTotal)}`}
      greenTitle="Total Paid"
      redTitle="Total Unpaid"
      summaryChipVariant="ticket"
      headerStyle={{ border: "1px solid #e2e8f0" }}
      bodyStyle={{ border: "1px solid #e2e8f0", borderTop: 0 }}
      containerStyle={{ borderRadius: 16, boxShadow: "0 2px 8px rgba(15, 23, 42, 0.06)" }}
    >
      <div className="flex flex-col gap-4 rounded-md bg-white">
        <div className="flex items-center justify-center gap-4 text-xs text-[#4b5563]">
          {SERIES.map(({ key, label, color }) => (
            <button
              key={key}
              type="button"
              aria-label={`${label} series`}
              aria-pressed={visibleSeries[key]}
              onClick={() => setVisibleSeries((current) => ({ ...current, [key]: !current[key] }))}
              className={`flex items-center gap-1.5 transition-opacity duration-200 ${visibleSeries[key] ? "opacity-100" : "opacity-40"}`}
            >
              <span className="h-3 w-3 rounded-sm" style={{ backgroundColor: color }} />
              {label}
            </button>
          ))}
        </div>
        <Chart options={options} series={series} type="bar" height={350} />
        {onPreviousYear && onNextYear && (
          <div className="mt-4 flex items-center justify-center gap-4">
            <SecondaryButton
              title={<MdNavigateBefore />}
              handleSubmit={onPreviousYear}
            />
            <span className="min-w-[110px] text-center text-content font-semibold text-primary">
              {fiscalYear}
            </span>
            <SecondaryButton
              title={<MdNavigateNext />}
              handleSubmit={onNextYear}
            />
          </div>
        )}
      </div>
    </WidgetSection>
  );
};

export default InvoiceBarChart;

const currentFYStart = () => {
  const today = dayjs();
  return today.month() < 3 ? today.year() - 1 : today.year();
};

export const InvoiceStatusChart = ({
  permission,
  records = [],
  dateKey,
  amountKey,
  statusKey = "normalizedStatus",
  tooltipPaidLabel,
  tooltipUnpaidLabel,
}) => {
  const { hasPermission } = useUserPermissions();
  const [fyStart, setFYStart] = useState(currentFYStart);
  const rows = useMemo(() => {
    const months = Array.from({ length: 12 }, (_, index) =>
      dayjs(`${fyStart}-04-01`).add(index, "month"),
    );
    const totals = new Map(months.map((month) => [
      month.format("YYYY-MM"), { paid: 0, unpaid: 0 },
    ]));
    const currentMonth = dayjs().format("YYYY-MM");

    records.forEach((record) => {
      const date = dayjs(record?.[dateKey]);
      if (!date.isValid()) return;
      const monthKey = date.format("YYYY-MM");
      if (monthKey > currentMonth || !totals.has(monthKey)) return;
      const status = String(record?.[statusKey] || "").trim().toLowerCase();
      if (status !== "paid" && status !== "unpaid") return;
      const amount = Number(String(record?.[amountKey] ?? 0).replace(/,/g, ""));
      if (Number.isFinite(amount)) totals.get(monthKey)[status] += amount;
    });

    return months.map((month) => ({
      month: month.format("MMM-YY"),
      ...totals.get(month.format("YYYY-MM")),
    }));
  }, [records, dateKey, amountKey, statusKey, fyStart]);

  if (!hasPermission(permission)) return null;

  return (
    <InvoiceBarChart
      fiscalYear={`FY ${fyStart}-${String((fyStart + 1) % 100).padStart(2, "0")}`}
      rows={rows}
      tooltipPaidLabel={tooltipPaidLabel}
      tooltipUnpaidLabel={tooltipUnpaidLabel}
      adaptiveScale
      onPreviousYear={() => setFYStart((year) => year - 1)}
      onNextYear={() => setFYStart((year) => year + 1)}
    />
  );
};
