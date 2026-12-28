import { useFinanceNavigate as useNavigate } from "../financeDashboard1";
import { useLocation, useSearchParams } from "react-router-dom";
import { inrFormat } from "../../../../utils/currencyFormat";
import { isDayPassRevenue } from "../../../../utils/dayPassRevenue";
import useAxiosPrivate from "../../../../hooks/useAxiosPrivate";
import { useQuery } from "@tanstack/react-query";
import { useMemo } from "react";

import FinanceLoadingSkeleton from "../FinanceLoadingSkeleton";
import WidgetTable from "../../../../components/Tables/WidgetTable";
import FyBarGraphPercentage from "../../../../components/graphs/FyBarGraphPercentage";
import dayjs from "dayjs";
import customParseFormat from "dayjs/plugin/customParseFormat";
import {
  filterFinanceRevenue,
  getFinanceEntity,
} from "../../../../utils/billingBuildingFilter";

dayjs.extend(customParseFormat);

const FINANCE_REVENUE_BASE_PATH =
  "/app/dashboard/finance-dashboard/mix-bag/revenue";

const VERTICAL_ROUTE_MAP = {
  Meeting: "meetings",
  "Day Pass": "day-pass",
  "Alternate Revenue": "alt-revenue",
  "Virtual Office": "virtual-office",
  Workation: "workation",
  Coworking: "co-working",
  "Flexy Desk": "flexible-desk-clients",
};

const REVENUE_SERIES_COLORS = {
  Coworking: "#1E3D73",
  "Flexy Desk": "#0077B6",
  Meeting: "#2196F3",
  "Day Pass": "#F59E0B",
  "Virtual Office": "#11daf5",
  Workation: "#54C4A7",
  "Alternate Revenue": "#1976D2",
};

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
      ""
  )
    .trim()
    .toLowerCase();

  if (clientType === "annual client") return false;
  if (
    ["flexy desk client", "flexi desk client", "flexible desk client"].includes(
      clientType
    )
  ) {
    return true;
  }

  return (
    String(
      item?.billingFrequency ||
        item?.clients?.billingFrequency ||
        item?.client?.billingFrequency ||
        ""
    )
      .trim()
      .toLowerCase() === "monthly"
  );
};

const isBeforeVirtualOfficeUploadLogicStart = (value) => {
  const date = dayjs(value);
  return date.isValid() && date.isBefore(dayjs("2026-09-01"), "month");
};

const getVirtualOfficeReportingAmount = (item) =>
  isBeforeVirtualOfficeUploadLogicStart(
    item?.rentDate || item?.invoiceUploadedAt || item?.createdAt
  )
    ? getNumericAmount(item?.revenue ?? item?.taxableAmount)
    : getNumericAmount(
        item?.reportingAmount ??
          item?.receivedAmount ??
          item?.revenue ??
          item?.taxableAmount
      );

const getRevenueSummaryForDateRange = (data, dateRange) => {
  const selectedRange = Array.isArray(dateRange) ? dateRange[0] : null;

  const filteredData =
    selectedRange?.startDate && selectedRange?.endDate
      ? data.filter((item) => {
          const itemDate = dayjs(item.date);
          if (!itemDate.isValid()) return false;

          return (
            itemDate.isAfter(
              dayjs(selectedRange.startDate)
                .startOf("day")
                .subtract(1, "millisecond")
            ) &&
            itemDate.isBefore(
              dayjs(selectedRange.endDate)
                .endOf("day")
                .add(1, "millisecond")
            )
          );
        })
      : data;

  return filteredData.reduce(
    (summary, item) => {
      const amount = getNumericAmount(item.revenue);
      summary.total += amount;

      if (item.normalizedStatus === "paid") {
        summary.paid += amount;
      } else {
        summary.unpaid += amount;
      }

      return summary;
    },
    { total: 0, paid: 0, unpaid: 0 }
  );
};

const IncomeDetails = ({ revenueBasePath = FINANCE_REVENUE_BASE_PATH }) => {
  const axios = useAxiosPrivate();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const entity = getFinanceEntity(pathname);
  const [searchParams] = useSearchParams();
  const month = searchParams.get("month");
  const initialDateRange = useMemo(() => {
    const selectedMonth = dayjs(month, "MMM-YY", true);
    if (!selectedMonth.isValid()) return undefined;

    return {
      startDate: selectedMonth.startOf("month").toDate(),
      endDate: selectedMonth.endOf("month").toDate(),
    };
  }, [month]);

  const { data: simpleRevenue = [], isLoading: isTotalLoading } = useQuery({
    queryKey: ["simpleRevenue", entity || "overall"],
    select: (revenue) => filterFinanceRevenue(revenue || {}, entity),
    queryFn: async () => {
      try {
        const response = await axios.get(
          "/api/sales/simple-consolidated-revenue"
        );
        return response.data;
      } catch (error) {
        console.error(error);
      }
    },
  });

  const unifiedRevenueData = useMemo(() => {
    if (!simpleRevenue) return [];
    const flatten = [];

    simpleRevenue.meetingRevenue?.forEach((item) => {
      const isDayPass = isDayPassRevenue(item);
      const isPaid = getNormalizedPaymentStatus(item.status) === "paid";

      flatten.push({
        vertical: isDayPass ? "Day Pass" : "Meeting",
        revenue: getNumericAmount(item.taxable),
        date: item.date,
        normalizedStatus:
          isMeetingFinancePaid(item) && (!isDayPass || isPaid)
            ? "paid"
            : "unpaid",
      });
    });

    simpleRevenue.alternateRevenues?.forEach((item) => {
      flatten.push({
        vertical: "Alternate Revenue",
        revenue: getNumericAmount(item.taxableAmount),
        date: item.invoiceCreationDate,
        normalizedStatus: getNormalizedPaymentStatus(item.status),
      });
    });

    simpleRevenue.virtualOfficeRevenues?.forEach((item) => {
      flatten.push({
        vertical: "Virtual Office",
        revenue: getVirtualOfficeReportingAmount(item),
        date: item.rentDate,
        normalizedStatus: getNormalizedPaymentStatus(
          item.rentStatus ?? item.status
        ),
      });
    });

    simpleRevenue.workationRevenues?.forEach((item) => {
      flatten.push({
        vertical: "Workation",
        revenue: getNumericAmount(item.taxableAmount),
        date: item.date,
        normalizedStatus: getNormalizedPaymentStatus(item.status),
      });
    });

    simpleRevenue.coworkingRevenues?.forEach((item) => {
      flatten.push({
        vertical: isFlexyDeskRevenue(item) ? "Flexy Desk" : "Coworking",
        revenue: getNumericAmount(item.revenue),
        date: item.rentDate,
        normalizedStatus: getNormalizedPaymentStatus(item.rentStatus),
      });
    });

    return flatten;
  }, [simpleRevenue]);

  const paidRevenueData = useMemo(
    () =>
      unifiedRevenueData.filter(
        (item) => item.normalizedStatus === "paid"
      ),
    [unifiedRevenueData]
  );

  const handleVerticalNavigation = (vertical) => {
    const targetPath = VERTICAL_ROUTE_MAP[vertical];
    if (!targetPath) return;

    navigate(`${revenueBasePath}/${targetPath}`, {
      state: { selectedVertical: vertical },
    });
  };

  const clickableCellClass =
    "m-0 h-full w-auto cursor-pointer border-none bg-transparent p-0 text-left font-pregular text-primary underline underline-offset-2 hover:text-primary focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2";

  const verticalLinkRenderer = (params) => {
    const vertical = params.data?.vertical;
    if (!VERTICAL_ROUTE_MAP[vertical]) return params.value;

    return (
      <button
        type="button"
        className={clickableCellClass}
        onMouseDown={(event) => {
          event.preventDefault();
          event.stopPropagation();
        }}
        onClick={(event) => {
          event.stopPropagation();
          handleVerticalNavigation(vertical);
        }}
        aria-label={`Open ${vertical} income details`}
      >
        {params.value}
      </button>
    );
  };

  const options = {};

  const tooltipBuilder = ({ monthLabel, rawDataMap, w, dataPointIndex }) => {
    const tooltipRows = [
      { label: "Co-Working", seriesName: "Coworking" },
      { label: "Flexy Desk", seriesName: "Flexy Desk" },
      { label: "Virtual Office", seriesName: "Virtual Office" },
      { label: "Meetings", seriesName: "Meeting" },
      { label: "Day Pass", seriesName: "Day Pass" },
      { label: "Workation", seriesName: "Workation" },
      { label: "Alt Revenues", seriesName: "Alternate Revenue" },
    ].map(({ label, seriesName }) => {
      const seriesIndex = w.globals.seriesNames.indexOf(seriesName);
      return {
        label,
        color:
          seriesIndex >= 0
            ? w.globals.colors[seriesIndex]
            : REVENUE_SERIES_COLORS[seriesName] || "#6B7280",
        value: rawDataMap?.[seriesName]?.[dataPointIndex] ?? 0,
      };
    });
    const total = tooltipRows.reduce((sum, row) => sum + row.value, 0);
    const formatShare = (value) => {
      if (total <= 0 || value <= 0) return "0%";
      const percentage = (value / total) * 100;
      return `${Number(percentage.toFixed(2))}%`;
    };
    const rowsHtml = tooltipRows
      .map(({ label, color, value }) => `
        <div style="display:flex; align-items:center; gap:8px; padding:4px 10px; white-space:nowrap;">
          <span style="width:11px; height:11px; flex:none; border-radius:50%; background:${color};"></span>
          <span>${formatShare(value)} = ${label} =</span>
          <strong>INR ${inrFormat(value)}</strong>
        </div>`)
      .join("");

    return `
      <div style="overflow:hidden; border:1px solid #e5e7eb; border-radius:6px; background:#fff; box-shadow:0 4px 12px #0002; color:#1f2937; font-size:13px;">
        <div style="background:#eef0f2; padding:8px 10px;">${monthLabel}</div>
        <div style="padding:7px 0 9px;">
          ${rowsHtml}
          <div style="display:flex; align-items:center; gap:8px; margin:7px 10px 0; border-top:1px solid #e5e7eb; padding-top:10px; white-space:nowrap;">
            <span style="width:11px; height:11px; flex:none; border-radius:50%; background:#54C4A7;"></span>
            <span>${total > 0 ? 100 : 0}% = Overall Revenues =</span>
            <strong>INR ${inrFormat(total)}</strong>
          </div>
        </div>
      </div>`;
  };

  return (
    <div className="flex flex-col gap-4 p-4">
      {isTotalLoading ? (
        <FinanceLoadingSkeleton />
      ) : (
        <FyBarGraphPercentage
          data={paidRevenueData}
          dateKey="date"
          valueKey="revenue"
          graphTitle="ANNUAL MONTHLY MIX INCOME"
          chartOptions={options}
          tooltipBuilder={tooltipBuilder}
          showSmallLabels
          seriesColors={REVENUE_SERIES_COLORS}
          legendItems={[
            { label: "Co-Working", seriesName: "Coworking" },
            { label: "Flexy Desk", seriesName: "Flexy Desk" },
            { label: "Virtual Office", seriesName: "Virtual Office" },
            { label: "Meetings", seriesName: "Meeting" },
            { label: "Day Pass", seriesName: "Day Pass" },
            { label: "Workation", seriesName: "Workation" },
            { label: "Alt Revenues", seriesName: "Alternate Revenue" },
          ]}
            totalHeaderChip
            sectionBorderColor="#e5ebf3"
            sectionBodyBorderColor="#e5ebf3"
            titleClassName="!text-title"
            headerStyle={{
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
            }}
            bodyStyle={{ border: 0, borderTop: 0, borderRadius: 0 }}
            containerStyle={{
              boxSizing: "border-box",
              padding: "12px",
              border: "1px solid #e5e7eb",
              borderRadius: "16px",
              background: "#fff",
              boxShadow: "0 3px 10px rgba(30, 61, 115, 0.09)",
            }}
        />
      )}

      <WidgetTable
        key={initialDateRange ? month : "default"}
        initialDateRange={initialDateRange}
        loading={isTotalLoading}
        tableTitle="Annual Monthly Income Breakup"
        data={paidRevenueData}
        dateColumn="date"
        totalKey="revenue"
        totalText="INR"
        titleAmountOverride=""
        titleAmountTotal={({ dateRange }) => {
          const summary = getRevenueSummaryForDateRange(
            unifiedRevenueData,
            dateRange
          );
          return `INR ${inrFormat(summary.total)}`;
        }}
        titleAmountGreen={({ dateRange }) => {
          const summary = getRevenueSummaryForDateRange(
            unifiedRevenueData,
            dateRange
          );
          return `INR ${inrFormat(summary.paid)}`;
        }}
        titleAmountRed={({ dateRange }) => {
          const summary = getRevenueSummaryForDateRange(
            unifiedRevenueData,
            dateRange
          );
          return `INR ${inrFormat(summary.unpaid)}`;
        }}
        greenTitle="Paid"
        redTitle="Unpaid"
        totalTitle="Total"
        summaryChipVariant="ticket"
        groupByKey="vertical"
        standardTableStyle
        titleDivider
        titleClassName="!text-title"
        searchAlignment="left"
        exportButtonVariant="light"
        rowHeight={46}
        columns={[
          { headerName: "Sr No", field: "srNo", flex: 1 },
          {
            headerName: "Vertical",
            field: "vertical",
            flex: 1,
            cellRenderer: verticalLinkRenderer,
          },
          {
            headerName: "Revenue (INR)",
            field: "revenue",
            flex: 1,
            cellRenderer: (params) => params.value,
          },
        ]}
        exportData
      />
    </div>
  );
};

export default IncomeDetails;
