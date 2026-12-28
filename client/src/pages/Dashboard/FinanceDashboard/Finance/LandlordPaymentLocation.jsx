import { useCallback, useMemo, useState } from "react";
import AgTable from "../../../../components/AgTable";
import { useLocation, useSearchParams } from "react-router-dom";
import { MdOutlineRemoveRedEye } from "react-icons/md";
import CommonManageModal from "../../../../components/Forms/CommonManageModal";
import { FormSection } from "../../../../components/Forms/FormLayout";
import DetalisFormatted from "../../../../components/DetalisFormatted";
import {
  MdOutlineDescription,
  MdPayments,
} from "react-icons/md";
import useAxiosPrivate from "../../../../hooks/useAxiosPrivate";
import { useQuery } from "@tanstack/react-query";
import WidgetSection from "../../../../components/WidgetSection";
import humanDate from "../../../../utils/humanDateForamt";
import { inrFormat } from "../../../../utils/currencyFormat";
import YearlyGraph from "../../../../components/graphs/YearlyGraph";
import dayjs from "dayjs";
import { calculateMonthTotal } from "../../../../utils/calculateMonthTotal";
import YearWiseTable from "../../../../components/Tables/YearWiseTable";
import StatusChip from "../../../../components/StatusChip";
import FinanceLoadingSkeleton from "../FinanceLoadingSkeleton";

const fiscalMonths = [
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
  "Jan",
  "Feb",
  "Mar",
];

const parseAmount = (value) => {
  if (typeof value === "number") return Number.isFinite(value) ? value : 0;
  if (typeof value === "string") {
    const normalizedValue = value.replace(/,/g, "").trim();
    const parsedValue = Number(normalizedValue);
    return Number.isFinite(parsedValue) ? parsedValue : 0;
  }
  return 0;
};

const getFiscalYearStart = (dateInput) => {
  const parsedDate = dayjs(dateInput);
  if (!parsedDate.isValid()) return null;
  return parsedDate.month() >= 3 ? parsedDate.year() : parsedDate.year() - 1;
};

const formatFiscalYear = (startYear) =>
  `FY ${startYear}-${String(startYear + 1).slice(-2)}`;

const getFiscalYearMonths = (startYear) =>
  fiscalMonths.map((month, index) => {
    const year = index < 9 ? startYear : startYear + 1;
    return `${month}-${String(year).slice(-2)}`;
  });

const getPaymentStatus = (value) => {
  if (typeof value === "boolean") {
    return value ? "paid" : "unpaid";
  }

  if (typeof value === "number") {
    if (value === 1) return "paid";
    if (value === 0) return "unpaid";
  }

  if (typeof value === "string") {
    const normalizedValue = value.trim().toLowerCase();

    if (["paid", "unpaid"].includes(normalizedValue)) return normalizedValue;
    if (["true", "yes", "1"].includes(normalizedValue)) return "paid";
    if (["false", "no", "0"].includes(normalizedValue)) return "unpaid";
  }

  return "";
};

const isApprovedLandlordPayment = (item = {}) =>
  getPaymentStatus(item.isPaid) === "paid" ||
  String(item.status || "").trim().toLowerCase() === "approved";

const getDynamicYAxis = (values = []) => {
  const numericValues = values.filter(
    (value) => Number.isFinite(value) && value > 0,
  );

  if (numericValues.length === 0) {
    return {
      max: 100000,
      tickAmount: 4,
    };
  }

  const maxValue = Math.max(...numericValues);
  const bufferedMax = maxValue * 1.1;
  const roughStep = bufferedMax / 6;
  const magnitude = 10 ** Math.floor(Math.log10(roughStep));
  const normalizedStep = roughStep / magnitude;

  let step;

  if (normalizedStep <= 1) {
    step = magnitude;
  } else if (normalizedStep <= 2) {
    step = 2 * magnitude;
  } else if (normalizedStep <= 5) {
    step = 5 * magnitude;
  } else {
    step = 10 * magnitude;
  }

  const roundedMax = Math.ceil(bufferedMax / step) * step + step;

  return {
    max: roundedMax,
    tickAmount: Math.max(Math.round(roundedMax / step), 1),
  };
};

const getPaymentSignature = (payment = {}) =>
  [
    payment?._id,
    payment?.id,
    payment?.expanseName,
    payment?.dueDate,
    payment?.actualAmount,
    payment?.isPaid,
  ].join("|");

const LandlordPaymentLocation = () => {
  const axios = useAxiosPrivate();
  const [searchParams] = useSearchParams();
  const location = useLocation();
  const { unitId } = location.state || {};
  const [viewModalOpen, setViewModalOpen] = useState(false);
  const [viewDetails, setViewDetails] = useState(null);
  const [selectedMonth, setSelectedMonth] = useState(null);
  const [rangeTotal, setRangeTotal] = useState(0);
  const [visiblePayments, setVisiblePayments] = useState(null);
  const [selectedGraphYearLabel, setSelectedGraphYearLabel] = useState(() =>
    formatFiscalYear(getFiscalYearStart(new Date())),
  );

  const building = searchParams.get("location") || "";
  const rawUnit = searchParams.get("floor") || "";
  const unit = rawUnit?.replace(/[()]/g, "") || "Unknown Unit";

  const {
    data: landlordPayments = {},
    isLoading: landlordPaymentsLoading,
    isError: landlordPaymentsError,
  } = useQuery({
  //   queryKey: ["landlordPayments", unit],
  //   queryFn: async () => {
  //     try {
  //       const response = await axios.get(
  //         `/api/budget/landlord-payments?unit=${unit}`
  //       );
  //       return response.data || {};
  //     } catch (error) {
  //       console.error("Error fetching landlord payments:", error);
  //       return {};
  //     }
  //   },
  // });

  // const payments = Array.isArray(landlordPayments?.allBudgets)
  //   ? landlordPayments.allBudgets
  //   : [];
   queryKey: ["landlordPayments", unitId, building, unit],
    queryFn: async () => {
      const response = await axios.get("/api/budget/landlord-payments", {
        params: { unitId, unit, building },
      });
      return response.data || {};
    },
    enabled: Boolean(unitId || unit),
  });

  const payments = useMemo(
    () =>
      Array.isArray(landlordPayments?.allBudgets)
        ? landlordPayments.allBudgets
        : [],
    [landlordPayments],
  );
  const effectivePayments = visiblePayments ?? payments;
  const tablePayments = useMemo(
    () =>
      payments.map((payment) => ({
        ...payment,
        projectedAmount: inrFormat(payment.projectedAmount),
        actualAmount: inrFormat(payment.actualAmount),
      })),
    [payments],
  );
  const monthlyRentMap = {};
  const fiscalYearStarts = new Set();

  payments.forEach((item) => {
    if (!item.dueDate || !dayjs(item.dueDate).isValid()) return;
    const fiscalYearStart = getFiscalYearStart(item.dueDate);
    if (fiscalYearStart !== null) {
      fiscalYearStarts.add(fiscalYearStart);
    }
    if (!isApprovedLandlordPayment(item)) return;

    const monthKey = dayjs(item.dueDate).format("MMM-YY");
    monthlyRentMap[monthKey] =
      (monthlyRentMap[monthKey] || 0) + parseAmount(item.actualAmount);

    // const fiscalYearStart = getFiscalYearStart(item.dueDate);
    // if (fiscalYearStart !== null) {
    //   fiscalYearStarts.add(fiscalYearStart);
    // }
  });

  const graphData = [...fiscalYearStarts]
    .sort((a, b) => a - b)
    .map((startYear) => ({
      name: "Monthly Rent",
      group: formatFiscalYear(startYear),
      data: getFiscalYearMonths(startYear).map(
        (month) => {
          const value = monthlyRentMap[month] || 0;
          return value > 0 ? value : null;
        },
        ),
    }));

  const graphSeriesData = useMemo(() => {
    const hasSelectedYear = graphData.some(
      (item) => item.group === selectedGraphYearLabel,
    );

    if (hasSelectedYear) return graphData;

    return [
      ...graphData,
      {
        name: "Monthly Rent",
        group: selectedGraphYearLabel,
        data: Array(12).fill(null),
      },
    ];
  }, [graphData, selectedGraphYearLabel]);

  const dynamicYAxis = useMemo(
    () =>
      getDynamicYAxis(
        graphSeriesData
          .find((item) => item.group === selectedGraphYearLabel)
          ?.data || [],
      ),
    [graphSeriesData, selectedGraphYearLabel],
  );

  const totalUnitRent = effectivePayments.reduce(
    (sum, item) => sum + parseAmount(item.actualAmount),
    0
  );
  const paidAmount = effectivePayments
    .filter(isApprovedLandlordPayment)
    .reduce((sum, item) => sum + parseAmount(item.actualAmount), 0);
  const unpaidAmount = effectivePayments
    .filter((item) => String(item?.isPaid || "").trim().toLowerCase() === "unpaid")
    .reduce((sum, item) => sum + parseAmount(item.actualAmount), 0);

  const currentMonthTotal = calculateMonthTotal(
    payments,
    "dueDate", // date key
    "actualAmount", // amount key
    selectedMonth // from MonthWiseTable
  );

  const barGraphOptions = {
    chart: {
      id: "unit-wise-rent",
      type: "bar",
      toolbar: { show: false },
      fontFamily: "Poppins-Regular",
    },
    plotOptions: {
      bar: {
        horizontal: false,
        columnWidth: "40%",
        borderRadius: 5,
        borderRadiusApplication: "end",
        dataLabels: {
          position: "top",
        },
      },
    },
    states: {
      hover: {
        filter: {
          type: "none",
        },
      },
      active: {
        filter: {
          type: "none",
        },
      },
    },
    dataLabels: {
      enabled: true,
      formatter: (val) => {
        if (val === null || val === undefined || Number(val) === 0) return "";
        return inrFormat(val);
      },
      offsetY: -24,
      style: {
        fontSize: "12px",
        colors: ["#000"],
      },
    },
    xaxis: {
      categories: [], // Injected by YearlyGraph
      crosshairs: {
        show: false,
      },
    },
    yaxis: {
      max: dynamicYAxis.max,
      tickAmount: dynamicYAxis.tickAmount,
      labels: {
        formatter: (val) => `${Math.round(val / 100000)}L`,
      },
      title: {
        text: "Amount in INR (Lakhs)",
      },
    },
    tooltip: {
      y: {
        formatter: (val) => `INR ${val.toLocaleString("en-IN")}`,
      },
    },
    colors: ["#9DD9B8"],
    noData: {
      text: "No rent data available",
      align: "center",
      verticalAlign: "middle",
      style: {
        color: "#888",
        fontSize: "14px",
        fontFamily: "Poppins-Regular",
      },
    },
  };

  const paymentColumns = [
    { field: "srNo", headerName: "Sr No", width: 100, flex: 1 },
    {
      field: "expanseName",
      headerName: "Expanse Name",
      flex: 1,
      cellRenderer: (params) => (
        <span
          onClick={() => handleViewModal(params.data)}
          className="text-primary underline cursor-pointer"
        >
          {params.value}
        </span>
      ),
    },
    {
      field: "department",
      headerName: "Department",
      flex: 1,
      hide: true,
      valueGetter: (params) => params.data?.department?.name || "-",
    },
    {
      field: "isExtraBudget",
      headerName: "Extra Budget",
      flex: 1,
      hide: true,
      valueGetter: (params) => (params.data?.isExtraBudget ? "Yes" : "No"),
    },
    { field: "projectedAmount", headerName: "Projected Amount (INR)", flex: 1 },
    { field: "actualAmount", headerName: "Actual Amount (INR)", flex: 1 },
    { field: "dueDate", headerName: "Due Date", flex: 1 },
    {
      field: "status",
      headerName: "Status",
      flex: 1,
      cellRenderer: (params) => <StatusChip status={params.value} />,
    },
  ];

  const handleViewModal = (rowData) => {
    setViewDetails(rowData);
    setViewModalOpen(true);
  };

  const handleDateFilterChange = useCallback(({ filteredData }) => {
    const nextPayments = filteredData || [];

    setVisiblePayments((prev) => {
      if (prev === null) return nextPayments;
      if (prev.length !== nextPayments.length) return nextPayments;

      const isSame = prev.every(
        (item, index) =>
          getPaymentSignature(item) === getPaymentSignature(nextPayments[index]),
      );

      return isSame ? prev : nextPayments;
    });
  }, []);

  return (
    <div className="flex flex-col gap-4">
      {landlordPaymentsError ? (
        <div className="text-red-500 text-center mb-6">
          Failed to fetch landlord payments.
        </div>
      ) : landlordPaymentsLoading ? (
        <FinanceLoadingSkeleton variant="page" />
      ) : payments.length === 0 ? (
        <div className="text-gray-500 text-center mb-6">
          No landlord payment data found for this unit.
        </div>
      ) : (
        <>
          <YearlyGraph
            title={`(${unit}) RENT DETAILS `}
            chartId="unit-wise-rent"
            data={graphSeriesData}
            options={barGraphOptions}
            currentYear={selectedGraphYearLabel}
            onYearChange={setSelectedGraphYearLabel}
            titleClassName="!text-title"
            sectionBorderColor="#e5ebf3"
            sectionBodyBorderColor="#e5ebf3"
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

          <WidgetSection
            layout={1}
            className="standard-widget-table"
            title={`Landlord Payments (${unit})`}
            titleClassName="!text-title"
            TitleAmountTotal={`INR ${inrFormat(totalUnitRent)}`}
            TitleAmountGreen={`INR ${inrFormat(paidAmount)}`}
            TitleAmountRed={`INR ${inrFormat(unpaidAmount)}`}
            totalTitle="Total"
            greenTitle="Paid"
            redTitle="Unpaid"
            summaryChipVariant="ticket"
            border
            flushBody
          >
            <YearWiseTable
              dateColumn={"dueDate"}
              data={tablePayments}
              columns={paymentColumns}
              onMonthChange={setRangeTotal}
              onDateFilterChange={handleDateFilterChange}
              TitleAmount={`INR ${inrFormat(rangeTotal)}`}
              exportData
              standardTableStyle
              compactToolbar
              searchAlignment="left"
              exportButtonVariant="light"
              rowHeight={46}
            />
          </WidgetSection>
        </>
      )}

      {viewDetails && (
        <CommonManageModal
          open={viewModalOpen}
          onClose={() => setViewModalOpen(false)}
          title="Landlord Payment Details"
          mode="view"
          headerIcon={MdOutlineDescription}
          viewWidthClass="w-[min(94vw,650px)]"
          viewHeightClass="h-auto max-h-[90vh]"
        >
          <div className="flex w-full flex-col gap-4">
            <FormSection
              title="Basic Information"
              icon={MdOutlineDescription}
              fullWidth
              bodyClassName="!block !p-4"
            >
              <div className="flex flex-col gap-2">
                <DetalisFormatted
                  title="Expanse Name"
                  detail={viewDetails.expanseName || "-"}
                />
                <DetalisFormatted
                  title="Department"
                  detail={viewDetails.department?.name || "-"}
                />
                <DetalisFormatted
                  title="Status"
                  detail={viewDetails.status || "-"}
                />
                <DetalisFormatted
                  title="Extra Budget"
                  detail={viewDetails.isExtraBudget ? "Yes" : "No"}
                />
              </div>
            </FormSection>

            <FormSection
              title="Financial Details"
              icon={MdPayments}
              fullWidth
              bodyClassName="!block !p-4"
            >
              <div className="flex flex-col gap-2">
                <DetalisFormatted
                  title="Projected Amount"
                  detail={`INR ${viewDetails.projectedAmount}`}
                />
                <DetalisFormatted
                  title="Actual Amount"
                  detail={`INR ${viewDetails.actualAmount}`}
                />
                <DetalisFormatted
                  title="Due Date"
                  detail={
                    viewDetails.dueDate ? humanDate(viewDetails.dueDate) : "-"
                  }
                />
              </div>
            </FormSection>
          </div>
        </CommonManageModal>
      )}
    </div>
  );
};

export default LandlordPaymentLocation;
