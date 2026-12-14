import { useEffect, useMemo, useState } from "react";
import dayjs from "dayjs";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "sonner";

import AgTable from "../../../../components/AgTable";
import WidgetSection from "../../../../components/WidgetSection";
import YearlyGraph from "../../../../components/graphs/YearlyGraph";
import useAxiosPrivate from "../../../../hooks/useAxiosPrivate";
import SalesDashboardChartSkeleton from "../../SalesDashboard/SalesDashboardChartSkeleton";

const FINANCIAL_YEAR = {
  label: "FY 2026-27",
  start: dayjs("2026-04-01"),
};

const BUILDING_CONFIG = {
  st: {
    name: "Sunteck Building",
    overallTitle: "ST - OVERALL CONSUMPTION & BILLING",
    endpoint: "/api/maintenance/get-st-energy-monthly",
  },
  dtc: {
    name: "Dempo Trade Centre",
    overallTitle: "DTC - OVERALL CONSUMPTION & BILLING",
    endpoint: "/api/maintenance/get-dtc-energy-monthly",
  },
};

const formatNumber = (value) =>
  Math.round(Number(value || 0)).toLocaleString("en-IN");
const SHOW_PAGE_HEADER = false;
const Y_AXIS_PADDING_RATIO = 0.2;
const Y_AXIS_MIN = 100;
const Y_AXIS_TICK_AMOUNT = 4;

const getFinancialYearLabel = (startYear) =>
  `FY ${startYear}-${String(startYear + 1).slice(-2)}`;

const getSharedYAxisMax = (values = []) => {
  const maxValue = values.reduce((currentMax, value) => {
    const numericValue = Number(value || 0);
    return Number.isFinite(numericValue)
      ? Math.max(currentMax, numericValue)
      : currentMax;
  }, 0);

  if (maxValue <= 0) {
    return Y_AXIS_MIN;
  }

  return Math.max(
    Y_AXIS_MIN,
    Math.ceil((maxValue * (1 + Y_AXIS_PADDING_RATIO)) / 100) * 100,
  );
};

const createFinancialYearMonths = (startYear) =>
  Array.from({ length: 12 }, (_, index) => {
    const month = dayjs(`${startYear}-04-01`).add(index, "month");

    return {
      id: month.format("YYYY-MM"),
      srNo: index + 1,
      month: month.format("MMMM YYYY"),
      shortMonth: month.format("MMM-YY"),
      requestDate: month.endOf("month").format("YYYY-MM-DD"),
      totalConsumption: 0,
      totalBillAmount: 0,
    };
  });

const YearwiseEnergyBilling = ({
  building = "st",
  overall = false,
  embedded = false,
  detailsRoute,
}) => {
  const { unitNo = "" } = useParams();
  const navigate = useNavigate();
  const axiosPrivate = useAxiosPrivate();
  const config = BUILDING_CONFIG[building] || BUILDING_CONFIG.st;
  const selectedUnit = decodeURIComponent(unitNo);
  const [selectedFYStartYear, setSelectedFYStartYear] = useState(
    FINANCIAL_YEAR.start.year(),
  );
  const [monthlyData, setMonthlyData] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  const financialYearMonths = useMemo(
    () => createFinancialYearMonths(selectedFYStartYear),
    [selectedFYStartYear],
  );

  useEffect(() => {
    let active = true;
    setIsLoading(true);
    setMonthlyData([]);

    Promise.all(
      financialYearMonths.map((month) =>
        axiosPrivate.get(config.endpoint, { params: { date: month.requestDate } }),
      ),
    )
      .then((responses) => {
        if (!active) return;

        setMonthlyData(
          financialYearMonths.map((month, index) => {
            const records = responses[index].data?.data || [];
            const unitRecord = records.find(
              (record) =>
                String(record.unitNo || "").trim().toLowerCase() ===
                selectedUnit.trim().toLowerCase(),
            );

            if (overall) {
              return records.reduce(
                (totals, record) => ({
                  ...totals,
                  totalConsumption:
                    totals.totalConsumption +
                    Number(record?.totalConsumption || 0),
                  totalBillAmount:
                    totals.totalBillAmount +
                    Number(record?.totalBillAmount || 0),
                }),
                { ...month },
              );
            }

            return {
              ...month,
              totalConsumption: Number(unitRecord?.totalConsumption || 0),
              totalBillAmount: Number(unitRecord?.totalBillAmount || 0),
            };
          }),
        );
      })
      .catch((error) => {
        if (active) {
          toast.error(
            error.response?.data?.message ||
              `Unable to load ${overall ? "overall" : "unit-wise"} energy bills`,
          );
        }
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [
    axiosPrivate,
    config.endpoint,
    financialYearMonths,
    overall,
    selectedUnit,
  ]);

  const rows = monthlyData.length ? monthlyData : financialYearMonths;
  const selectedFYLabel = getFinancialYearLabel(selectedFYStartYear);
  const totalConsumption = rows.reduce(
    (sum, row) => sum + Number(row.totalConsumption || 0),
    0,
  );
  const totalBillAmount = rows.reduce(
    (sum, row) => sum + Number(row.totalBillAmount || 0),
    0,
  );
  const yAxisMax = useMemo(
    () =>
      getSharedYAxisMax(
        rows.flatMap((row) => [
          Number(row.totalConsumption || 0),
          Number(row.totalBillAmount || 0),
        ]),
      ),
    [rows],
  );

  const series = [
    {
      name: "Consumption",
      data: rows.map((row) =>
        Number(row.totalConsumption || 0) > 0 ? Number(row.totalConsumption || 0) : null,
      ),
    },
    {
      name: "Bill Amount",
      data: rows.map((row) =>
        Number(row.totalBillAmount || 0) > 0 ? Number(row.totalBillAmount || 0) : null,
      ),
    },
  ];

  const chartOptions = {
    chart: {
      toolbar: { show: false },
      fontFamily: "inherit",
      events: detailsRoute
        ? {
            dataPointSelection: () => navigate(detailsRoute),
          }
        : {},
    },
    colors: ["#355ae8", "#ef233c"],
    plotOptions: {
      bar: {
        horizontal: false,
        columnWidth: "58%",
        borderRadius: 3,
        dataLabels: { position: "top" },
      },
    },
    dataLabels: {
      enabled: !overall,
      offsetY: -22,
      formatter: (value) => (value === null || Number(value) === 0 ? "" : formatNumber(value)),
      style: { fontSize: "11px", fontWeight: 700, colors: ["#1f2937"] },
    },
    legend: { position: "top", horizontalAlign: "center" },
    grid: { borderColor: "#e5e7eb", padding: { top: 24 } },
    xaxis: {
      categories: rows.map((row) => row.shortMonth),
      title: { text: "" },
      axisBorder: { show: false },
      axisTicks: { show: false },
    },
    yaxis: {
      min: 0,
      max: yAxisMax,
      tickAmount: Y_AXIS_TICK_AMOUNT,
      forceNiceScale: true,
      title: { text: "Consumption & Bill Amount" },
      labels: { formatter: formatNumber },
    },
    tooltip: { y: { formatter: formatNumber } },
  };

  const columns = [
    { field: "srNo", headerName: "Sr. No.", flex: 0.5, minWidth: 90 },
    { field: "month", headerName: "Month", flex: 1, minWidth: 150 },
    {
      field: "totalConsumption",
      headerName: "Total Consumption(KWH)",
      flex: 1,
      minWidth: 180,
      valueFormatter: (params) => formatNumber(params.value),
    },
    {
      field: "totalBillAmount",
      headerName: "Total Bill Amount",
      flex: 1,
      minWidth: 180,
      valueFormatter: (params) => formatNumber(params.value),
    },
  ];

  const graphTitle = overall
    ? config.overallTitle ||
      `${config.name.toUpperCase()} - OVERALL ENERGY CONSUMPTION & BILLING`
    : `${config.name.toUpperCase()} - OVERALL ENERGY CONSUMPTION & BILLING - ${selectedUnit}`;

  return (
    <div className={embedded ? "" : "p-4"}>
      {SHOW_PAGE_HEADER && !embedded ? (
        <div className="mb-4 rounded-lg border border-slate-200 bg-white px-5 py-4 shadow-sm">
          <p className="text-sm font-semibold uppercase tracking-wide text-slate-500">
            {FINANCIAL_YEAR.label}
          </p>
          <h1 className="mt-1 text-xl font-bold text-[#1f3f7a]">
            Unit-wise Energy Consumption &amp; Billing - {selectedUnit}
          </h1>
        </div>
      ) : null}

      <div className="flex flex-col gap-4">
        {isLoading ? (
          <WidgetSection
            normalCase
            border
            title={graphTitle}
            summaryChipVariant="budget"
            summaryChipsClassName="!flex-nowrap [&>span>div]:!whitespace-nowrap"
            TitleAmountTotal={formatNumber(totalConsumption)}
            totalTitle="Consumption"
            TitleAmountGreen={`INR ${formatNumber(totalBillAmount)}`}
            greenTitle="Bill Amount"
          >
            <SalesDashboardChartSkeleton
              title={graphTitle}
              height={embedded ? 360 : 350}
            />
          </WidgetSection>
        ) : (
          <YearlyGraph
            chartId={`${building}-yearwise-energy-billing-${selectedUnit || "overall"}`}
            data={series}
            options={chartOptions}
            categories={rows.map((row) => row.shortMonth)}
            rawData
            responsiveResize
            refreshOnDataChange
            chartHeight={embedded ? 360 : 350}
            title={graphTitle}
            summaryChipVariant="budget"
            summaryChipsClassName={
              embedded
                ? "!flex-nowrap [&>span>div]:!whitespace-nowrap [&>span>div]:!text-[0.625rem] [&>span>div]:!px-2"
                : "!flex-nowrap [&>span>div]:!whitespace-nowrap"
            }
            TitleAmountTotal={formatNumber(totalConsumption)}
            totalTitle="Consumption"
            TitleAmountGreen={`INR ${formatNumber(totalBillAmount)}`}
            greenTitle="Bill Amount"
            navigationDisplayValue={selectedFYLabel}
            uniformNavigationButtons
            sectionBorderColor={embedded ? undefined : "#e5ebf3"}
            sectionBodyBorderColor={embedded ? undefined : "#e5ebf3"}
            headerStyle={
              embedded
                ? undefined
                : {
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
                  }
            }
            bodyStyle={
              embedded ? undefined : { border: 0, borderTop: 0, borderRadius: 0 }
            }
            containerStyle={
              embedded
                ? undefined
                : {
                    boxSizing: "border-box",
                    padding: "12px",
                    border: "1px solid #e5e7eb",
                    borderRadius: "16px",
                    background: "#fff",
                    boxShadow: "0 3px 10px rgba(30, 61, 115, 0.09)",
                  }
            }
            titleClassName={
              embedded
                ? "!whitespace-normal !break-words !text-left !text-[14px]"
                : "!whitespace-nowrap !text-left !text-[clamp(0.875rem,1.1vw,1.05rem)] min-[1800px]:!text-[1.375rem]"
            }
            onPreviousNavigation={() =>
              setSelectedFYStartYear((current) => current - 1)
            }
            onNextNavigation={() =>
              setSelectedFYStartYear((current) => current + 1)
            }
          />
        )}

        {!embedded ? (
          <div className="flex min-w-0 w-full max-w-full flex-col gap-5">
            <AgTable
              containerClassName="meeting-reports-table book-meetings-table"
              loading={isLoading}
              data={rows}
              columns={columns}
              tableTitle={`${graphTitle} - ${selectedFYLabel}`}
              titleDivider
              search
              searchAlignment="left"
              tableHeight={500}
              showDateControls={false}
              exportData
              exportButtonVariant="light"
              hideFilter={false}
            />
          </div>
        ) : null}
      </div>
    </div>
  );
};

export default YearwiseEnergyBilling;
