import { useEffect, useMemo, useRef, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { Chip, IconButton, TextField } from "@mui/material";
import { Add } from "@mui/icons-material";
import { DatePicker } from "@mui/x-date-pickers";
import dayjs from "dayjs";
import SalesDashboardChartSkeleton from "../../SalesDashboard/SalesDashboardChartSkeleton";
import { MdNavigateBefore, MdNavigateNext } from "react-icons/md";
import { FaEye } from "react-icons/fa";
import { HiOutlinePencilSquare } from "react-icons/hi2";
import {
  MdAddCircleOutline,
  MdOutlineRemoveRedEye,
  MdOutlineSend,
} from "react-icons/md";

import WidgetSection from "../../../../components/WidgetSection";
import YearlyGraph from "../../../../components/graphs/YearlyGraph";
import DetalisFormatted from "../../../../components/DetalisFormatted";
import ThreeDotMenu from "../../../../components/ThreeDotMenu";
import AgTable from "../../../../components/AgTable";
import CommonManageModal from "../../../../components/Forms/CommonManageModal";
import useAuth from "../../../../hooks/useAuth";
import useAxiosPrivate from "../../../../hooks/useAxiosPrivate";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";

const ST_ENERGY_MONTHLY_API = "/api/maintenance";
const ST_ENERGY_MONTHLY_GET_API = `${ST_ENERGY_MONTHLY_API}/get-st-energy-monthly`;
const ST_ENERGY_MONTHLY_FORM_API = `${ST_ENERGY_MONTHLY_GET_API}/form-data`;
const ST_ENERGY_MONTHLY_ADD_API = `${ST_ENERGY_MONTHLY_API}/add-st-energy-monthly`;
const ST_ENERGY_MONTHLY_EDIT_API = `${ST_ENERGY_MONTHLY_API}/edit-st-energy-monthly`;


const monthKeyFromValue = (value) => dayjs(value).format("YYYY-MM");
const formatDate = (value) => (value ? dayjs(value).format("DD-MM-YYYY") : "-");
const formatDateTime = (value) =>
  value ? dayjs(value).format("DD-MM-YYYY, hh:mm A") : "-";

const formatAmount = (value) =>
  `INR ${Math.round(Number(value || 0)).toLocaleString("en-IN")}`;

const formatWholeNumber = (value) =>
  Math.round(Number(value || 0)).toLocaleString("en-IN");

const getTodayDateKey = () => dayjs().format("YYYY-MM-DD");
const normalizeMonthlyRows = (rows = []) =>
  rows.map((row) => ({
    ...row,
    billRecordedAt: row.billTimestamp || row.date,
  }));

// const getConsumptionForMonth = (unit, monthValue, index) => {
//   const monthFactor = dayjs(monthValue).month() + 1;
//   return unit.baseConsumption + monthFactor * 15 + index * 8;
// };

// const buildBillTimestamp = (baseDate, index) =>
//   dayjs(baseDate)
//     .hour(9 + index)
//     .minute((index * 13) % 60)
//     .second(0)
//     .millisecond(0)
//     .toISOString();

// const getBillAmountForConsumption = (consumption, index) => {
//   const rate = 7.4 + index * 0.18;
//   return Math.round(consumption * rate);
// };

// const getSeedRecords = () => {
//   const currentMonth = dayjs().startOf("month");
//   const previousMonth = dayjs().subtract(1, "month").startOf("month");
//   const months = [previousMonth, currentMonth];

//   return months.flatMap((month, monthIndex) =>
//     MONTHLY_UNIT_MASTER.map((unit, index) => {
//       const totalConsumption = getConsumptionForMonth(
//         unit,
//         month,
//         index + monthIndex,
//       );
//       const totalBillAmount = getBillAmountForConsumption(
//         totalConsumption,
//         index + monthIndex,
//       );
//       const date = month.add(20 + index, "day").format("YYYY-MM-DD");
//       const billTimestamp = buildBillTimestamp(date, index + monthIndex);

//       return {
//         id: createId(),
//         unitNo: unit.unitNo,
//         meterNo: unit.meterNo,
//         totalConsumption,
//         totalBillAmount,
//         date,
//         billTimestamp,
//         addedBy: "System Admin",
//         monthKey: monthKeyFromValue(date),
//       };
//     }),
//   );
// };

// const buildMonthRows = (monthValue, existingRows, addedBy) => {
//   const monthKey = monthKeyFromValue(monthValue);

//   return MONTHLY_UNIT_MASTER.map((unit, index) => {
//     const existingRow = existingRows.find((row) => row.unitNo === unit.unitNo);
//     const dateValue =
//       existingRow?.date || dayjs(monthValue).endOf("month").format("YYYY-MM-DD");
//     const billTimestamp =
//       existingRow?.billTimestamp || buildBillTimestamp(dateValue, index);
//     const totalConsumption =
//       existingRow?.totalConsumption ??
//       getConsumptionForMonth(unit, monthValue, index);

//     return {
//       id: existingRow?.id || createId(),
//       unitNo: unit.unitNo,
//       meterNo: existingRow?.meterNo || unit.meterNo,
//       totalConsumption,
//       totalBillAmount: existingRow?.totalBillAmount ?? "",
//       date: dateValue,
//       billTimestamp,
//       addedBy: existingRow?.addedBy || addedBy,
//       monthKey,
//     };
//   });
// };

const modalFieldSx = {
  "& .MuiInputLabel-root": {
    fontSize: "0.8rem",
    color: "#7a8497",
    top: "-2px",
  },
  "& .MuiInputLabel-root.Mui-focused": {
    color: "#1f3f7a",
  },
  "& .MuiOutlinedInput-root": {
    borderRadius: "12px",
    backgroundColor: "#fafafa",
    minHeight: "48px",
    "& fieldset": {
      borderColor: "#d6dbe6",
    },
    "&:hover fieldset": {
      borderColor: "#9aa7bd",
    },
    "&.Mui-disabled": {
      backgroundColor: "#f8fafc",
    },
  },
  "& .MuiInputBase-input": {
    padding: "13px 14px",
    fontSize: "0.96rem",
  },
  "& .MuiInputBase-input.Mui-disabled": {
    WebkitTextFillColor: "#6b7280",
  },
};

const editFieldSx = modalFieldSx;

const currentBillFieldSx = {
  ...modalFieldSx,
  position: "relative",
  "& .MuiFormHelperText-root": {
    position: "absolute",
    left: 0,
    bottom: "-15px",
    margin: 0,
    lineHeight: 1,
    fontSize: "0.72rem",
    whiteSpace: "nowrap",
  },
};

const emptyEditValues = {
  totalBillAmount: "",
};

const MaintainanceStEnergyReadingMonthly = () => {
  const navigate = useNavigate();
  const axiosPrivate = useAxiosPrivate();
  const { auth } = useAuth();
  const readingName = auth?.user
    ? `${auth.user.firstName || ""} ${auth.user.lastName || ""}`.trim()
    : "System Admin";

  const [selectedMonth, setSelectedMonth] = useState(
    dayjs().startOf("month"),
  );
  const [graphSelectedMonth, setGraphSelectedMonth] = useState(
    dayjs().startOf("month"),
  );
  const [todayDateKey, setTodayDateKey] = useState(getTodayDateKey);
  const [records, setRecords] = useState([]);
  const [graphRecords, setGraphRecords] = useState([]);
  const [isRecordsLoading, setIsRecordsLoading] = useState(true);
  const [isGraphLoading, setIsGraphLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [detailOpen, setDetailOpen] = useState(false);
  const [modalMode, setModalMode] = useState("add");
  const [selectedRecord, setSelectedRecord] = useState(null);
  const [billRows, setBillRows] = useState([]);
  const [billErrors, setBillErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const lastKnownMonthKeyRef = useRef(dayjs().format("YYYY-MM"));

  const { control, handleSubmit, reset } = useForm({
    defaultValues: emptyEditValues,
  });

  const selectedMonthKey = useMemo(
    () => monthKeyFromValue(selectedMonth),
    [selectedMonth],
  );
  const graphSelectedMonthKey = useMemo(
    () => monthKeyFromValue(graphSelectedMonth),
    [graphSelectedMonth],
  );
  const currentMonthKey = todayDateKey.slice(0, 7);
  const graphMonthBillDate =
    graphSelectedMonthKey === currentMonthKey
      ? todayDateKey
      : graphSelectedMonth.endOf("month").format("YYYY-MM-DD");

  const monthRecords = records;

  const totalConsumption = useMemo(
    () =>
      graphRecords.reduce(
        (sum, row) => sum + Number(row.totalConsumption || 0),
        0,
      ),
    [graphRecords],
  );

  const totalBillAmount = useMemo(
    () =>
      graphRecords.reduce(
        (sum, row) => sum + Number(row.totalBillAmount || 0),
        0,
      ),
    [graphRecords],
  );

  const tableTotalConsumption = useMemo(
    () =>
      records.reduce(
        (sum, row) => sum + Number(row.totalConsumption || 0),
        0,
      ),
    [records],
  );

  const tableTotalBillAmount = useMemo(
    () =>
      records.reduce(
        (sum, row) => sum + Number(row.totalBillAmount || 0),
        0,
      ),
    [records],
  );

  const graphSelectedMonthLabel =
    graphSelectedMonth.format("MMMM").toUpperCase();
  const graphUnitLabels = useMemo(
    () =>
      graphRecords.length > 0
        ? graphRecords.map((row) => row.unitNo)
        : monthRecords.map((row) => row.unitNo),
    [graphRecords, monthRecords],
  );
  const graphHasVisibleData = useMemo(
    () =>
      graphRecords.some(
        (row) =>
          Number(row.totalConsumption || 0) > 0 ||
          Number(row.totalBillAmount || 0) > 0,
      ),
    [graphRecords],
  );

  const chartSeries = useMemo(
    () => [
      {
        name: "Consumption",
        data: graphUnitLabels.map((unitNo) => {
          const row = graphRecords.find((item) => item.unitNo === unitNo);
          return {
            x: unitNo,
            y: graphHasVisibleData ? Number(row?.totalConsumption || 0) : null,
          };
        }),
      },
      {
        name: "Bill Amount",
        data: graphUnitLabels.map((unitNo) => {
          const row = graphRecords.find((item) => item.unitNo === unitNo);
          return {
            x: unitNo,
            y: graphHasVisibleData ? Number(row?.totalBillAmount || 0) : null,
          };
        }),
      },
    ],
    [graphHasVisibleData, graphRecords, graphUnitLabels],
  );

  const chartMax = useMemo(() => {
    const highestValue = graphRecords.reduce((maxValue, row) => {
      return Math.max(
        maxValue,
        Number(row.totalConsumption || 0),
        Number(row.totalBillAmount || 0),
      );
    }, 0);

    return Math.max(100, Math.ceil((highestValue * 1.2) / 100) * 100);
  }, [graphRecords]);

  const chartOptions = useMemo(
    () => ({
      chart: {
        type: "bar",
        stacked: false,
        animations: { enabled: false },
        toolbar: { show: false },
        fontFamily: "Poppins-Regular",
      },
      plotOptions: {
        bar: {
          horizontal: false,
          columnWidth: "38%",
          borderRadius: 3,
          dataLabels: {
            position: "top",
          },
        },
      },
      dataLabels: {
        enabled: graphHasVisibleData,
        offsetY: -26,
        dropShadow: {
          enabled: false,
        },
        style: {
          fontSize: "12px",
          fontWeight: 700,
          colors: ["#111827", "#111827"],
        },
        formatter: (value) =>
          Number(value || 0) > 0 ? formatWholeNumber(value) : "",
      },
      stroke: {
        show: true,
        width: 1,
        colors: ["transparent"],
      },
      grid: {
        borderColor: "#e5e7eb",
        strokeDashArray: 0,
        padding: {
          top: 18,
        },
        xaxis: {
          lines: {
            show: false,
          },
        },
        yaxis: {
          lines: {
            show: true,
          },
        },
      },
      colors: ["#355ae8", "#ef233c"],
      fill: {
        opacity: 1,
      },
      legend: {
        show: true,
        position: "top",
        horizontalAlign: "center",
        onItemClick: {
          toggleDataSeries: true,
        },
        markers: {
          width: 12,
          height: 12,
          radius: 2,
        },
        itemMargin: {
          horizontal: 8,
          vertical: 4,
        },
        fontSize: "13px",
      },
      xaxis: {
        categories: graphUnitLabels,
        axisBorder: {
          show: false,
        },
        axisTicks: {
          show: false,
        },
        crosshairs: {
          show: false,
        },
        title: {
          text: "Unit",
        },
        labels: {
          style: {
            fontSize: "12px",
          },
        },
      },
      yaxis: {
        min: 0,
        max: chartMax,
        axisBorder: {
          show: false,
        },
        axisTicks: {
          show: false,
        },
        title: {
          text: "Consumption & Bill Amount",
        },
        labels: {
          formatter: formatWholeNumber,
        },
      },
      tooltip: {
        y: {
          formatter: formatWholeNumber,
        },
      },
      noData: {
        text: "",
        align: "center",
        verticalAlign: "middle",
        style: {
          color: "transparent",
          fontSize: "0px",
        },
      },
    }),
    [chartMax, graphHasVisibleData, graphUnitLabels],
  );

  useEffect(() => {
    const timer = setInterval(() => {
      setTodayDateKey((currentDateKey) => {
        const nextDateKey = getTodayDateKey();
        return currentDateKey === nextDateKey ? currentDateKey : nextDateKey;
      });
    }, 60 * 1000);

    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (
      selectedMonthKey === lastKnownMonthKeyRef.current &&
      currentMonthKey !== lastKnownMonthKeyRef.current
    ) {
      setSelectedMonth(dayjs().startOf("month"));
    }

    lastKnownMonthKeyRef.current = currentMonthKey;
  }, [currentMonthKey, selectedMonthKey]);

  const monthBillDate = selectedMonthKey === currentMonthKey
    ? todayDateKey
    : selectedMonth.endOf("month").format("YYYY-MM-DD");
  useEffect(() => {
    let active = true;
    setIsRecordsLoading(true);
    const loadMonthlyBills = () => {
      axiosPrivate
        .get(ST_ENERGY_MONTHLY_GET_API, { params: { date: monthBillDate } })
        .then(({ data }) => {
          if (active) {
            const nextRows = normalizeMonthlyRows(data.data || []);
            setRecords(nextRows);
            if (graphSelectedMonthKey === selectedMonthKey) {
              setGraphRecords(nextRows);
            }
          }
        })
        .catch((error) => {
          if (active) {
            toast.error(
              error.response?.data?.message || "Unable to load ST monthly bills",
            );
          }
        })
        .finally(() => { if (active) setIsRecordsLoading(false); });
    };

    loadMonthlyBills();
    const shouldPollCurrentMonth = selectedMonthKey === currentMonthKey;
    const timer = shouldPollCurrentMonth
      ? setInterval(loadMonthlyBills, 5 * 60 * 1000)
      : null;

    return () => {
      active = false;
      if (timer) {
        clearInterval(timer);
      }
    };
  }, [
    axiosPrivate,
    currentMonthKey,
    graphSelectedMonthKey,
    monthBillDate,
    selectedMonthKey,
  ]);

  useEffect(() => {
    let active = true;
    setIsGraphLoading(true);
    const loadGraphMonthlyBills = () => {
      axiosPrivate
        .get(ST_ENERGY_MONTHLY_GET_API, {
          params: { date: graphMonthBillDate },
        })
        .then(({ data }) => {
          if (active) {
            setGraphRecords(normalizeMonthlyRows(data.data || []));
          }
        })
        .catch((error) => {
          if (active) {
            toast.error(
              error.response?.data?.message ||
                "Unable to load ST graph monthly bills",
            );
          }
        })
        .finally(() => { if (active) setIsGraphLoading(false); });
    };

    loadGraphMonthlyBills();
    const shouldPollCurrentMonth = graphSelectedMonthKey === currentMonthKey;
    const timer = shouldPollCurrentMonth
      ? setInterval(loadGraphMonthlyBills, 5 * 60 * 1000)
      : null;

    return () => {
      active = false;
      if (timer) {
        clearInterval(timer);
      }
    };
  }, [axiosPrivate, currentMonthKey, graphMonthBillDate, graphSelectedMonthKey]);

  const openAddModal = async () => {
    try {
      const { data } = await axiosPrivate.get(ST_ENERGY_MONTHLY_FORM_API, {
        params: { date: monthBillDate },
      });
      setBillRows(
        (data.data || []).map((row) => ({
          ...row,
          totalBillAmount:
            records.find((record) => record.unitId === row.unitId)
              ?.totalBillAmount ?? "",
        })),
      );
      setBillErrors({});
      setModalMode("add");
      setSelectedRecord(null);
      setModalOpen(true);
    } catch (error) {
      toast.error(error.response?.data?.message || "Unable to load ST units");
    }
  };

  const openEditModal = (row) => {
    setModalMode("edit");
    setSelectedRecord(row);
    reset({
      totalBillAmount: row.totalBillAmount,
    });
    setModalOpen(true);
  };

  const openViewModal = (row) => {
    setSelectedRecord(row);
    setDetailOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
  };

  const closeDetailModal = () => {
    setDetailOpen(false);
  };

  const handleBillAmountChange = (index, value) => {
    setBillErrors((current) => {
      const rowErrors = current[index];
      if (!rowErrors?.totalBillAmount) return current;

      const next = { ...current };
      const nextRowErrors = { ...rowErrors };
      delete nextRowErrors.totalBillAmount;
      if (Object.keys(nextRowErrors).length === 0) {
        delete next[index];
      } else {
        next[index] = nextRowErrors;
      }
      return next;
    });

    setBillRows((current) =>
      current.map((row, rowIndex) =>
        rowIndex === index
          ? {
              ...row,
              totalBillAmount: value,
            }
          : row,
      ),
    );
  };

  const handleAddBills = async () => {
    const nextErrors = {};

    billRows.forEach((row, index) => {
      const rowErrors = {};

      if (Number(row.totalConsumption) <= 0) {
        rowErrors.totalConsumption = "Total Consumption is required";
      }

      if (row.totalConsumption > 0 && (row.totalBillAmount === "" || Number(row.totalBillAmount) <= 0)) {
        rowErrors.totalBillAmount = "Total Bill Amount is required";
      }

      if (Object.keys(rowErrors).length > 0) {
        nextErrors[index] = rowErrors;
      }
    });

    setBillErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    try {
      setSaving(true);
      await axiosPrivate.post(ST_ENERGY_MONTHLY_ADD_API, {
        date: monthBillDate,
        bills: billRows.map(({ unitId, totalBillAmount }) => ({
          unitId,
          totalBillAmount: Number(totalBillAmount),
        })),
      });
      const { data } = await axiosPrivate.get(ST_ENERGY_MONTHLY_GET_API, {
        params: { date: monthBillDate },
      });
      const nextRows = normalizeMonthlyRows(data.data || []);
      setRecords(nextRows);
      if (graphSelectedMonthKey === selectedMonthKey) {
        setGraphRecords(nextRows);
      }

      toast.success("ST energy bills added");
      setModalOpen(false);
      setBillErrors({});
    } catch (error) {
      toast.error(error.response?.data?.message || "Unable to add ST energy bills");
    } finally {
      setSaving(false);
    }
  };

  const handleEditBill = async (formValues) => {
    if (!selectedRecord) return;

    try {
      setSaving(true);
      const nextBillAmount = Number(formValues.totalBillAmount || 0);

      if (nextBillAmount <= 0) {
        toast.error("Bill amount is required");
        return;
      }

      const { data } = await axiosPrivate.patch(
        `${ST_ENERGY_MONTHLY_EDIT_API}/${selectedRecord.id}`,
        { totalBillAmount: nextBillAmount },
      );
      setRecords((current) =>
        current.map((row) =>
          row.id === selectedRecord.id
            ? {
                ...row,
                ...data.data,
                totalConsumption: row.totalConsumption,
                billRecordedAt: data.data.billTimestamp || data.data.date,
              }
            : row,
        ),
      );
      if (graphSelectedMonthKey === selectedMonthKey) {
        setGraphRecords((current) =>
          current.map((row) =>
            row.id === selectedRecord.id
              ? {
                  ...row,
                  ...data.data,
                  totalConsumption: row.totalConsumption,
                  billRecordedAt: data.data.billTimestamp || data.data.date,
                }
              : row,
          ),
        );
      }

      toast.success("ST energy bill updated");
      setModalOpen(false);
      reset(emptyEditValues);
    } catch (error) {
      toast.error(error.response?.data?.message || "Unable to update ST energy bill");
    } finally {
      setSaving(false);
    }
  };

  const columns = [
    { field: "srNo", headerName: "Sr. No", flex: 0.45, minWidth: 90 },
   //{ field: "unitNo", headerName: "Unit No", flex: 0.9, minWidth: 140 },
    {
      field: "unitNo",
      headerName: "Unit No",
      flex: 0.9,
      minWidth: 140,
      cellRenderer: (params) => (
        <button
          type="button"
          className="font-semibold text-[#355ae8] underline decoration-transparent underline-offset-4 transition hover:decoration-current"
          onClick={() => navigate(`${encodeURIComponent(params.value)}`)}
        >
          {params.value}
        </button>
      ),
    },
    { field: "meterNo", headerName: "Meter No", flex: 1, minWidth: 140 },
    {
      field: "totalConsumption",
      headerName: "Total Consumption (KWH)",
      flex: 1,
      minWidth: 180,
      valueFormatter: (params) => formatWholeNumber(params.value),
    },
    {
      field: "totalBillAmount",
      headerName: "Total Bill Amount",
      flex: 1,
      minWidth: 170,
      valueFormatter: (params) => formatWholeNumber(params.value),
    },
    { field: "addedBy", headerName: "Added By", flex: 1, minWidth: 180 },
    {
      field: "billRecordedAt",
      headerName: "Added At",
      flex: 1.05,
      minWidth: 150,
      exportFormat: "datetime-comma",
      valueFormatter: (params) => formatDateTime(params.value),
    },
    {
      field: "editedBy",
      headerName: "Modified By",
      flex: 1,
      minWidth: 180,
      valueFormatter: (params) => params.value || "-",
    },
    {
      field: "editedAt",
      headerName: "Modified At",
      flex: 1.05,
      minWidth: 150,
      exportFormat: "datetime-comma",
      valueFormatter: (params) => formatDateTime(params.value),
    },
    {
      field: "action",
      headerName: "Action",
      flex: 1,
      minWidth: 170,
      pinned: "right",
      cellRenderer: (params) =>
        params.data?.id ? (
          <div className="flex items-center gap-1">
            <IconButton
              size="small"
              onClick={() => openViewModal(params.data)}
              aria-label="view-record"
            >
              <FaEye />
            </IconButton>

            <ThreeDotMenu
              rowId={params.data.id}
              menuItems={[
                {
                  label: "Edit",
                  onClick: () => openEditModal(params.data),
                },
                {
                  label: "View Record",
                  //onClick: () => openViewModal(params.data),
                  onClick: () =>
                    navigate(
                      "/app/dashboard/maintenance-dashboard/mix-bag/st-energy-monthly-reading/energy-monthly-reading-history",
                      {
                        state: { readingId: params.data.id },
                      },
                    ),
                },
              ]}
            />
          </div>
        ) : null,
    },
  ];

  return (
    <div className="p-4">
      <div className="flex flex-col gap-4">
        {isGraphLoading ? (
          <WidgetSection
            normalCase
            border
            title={`SUNTECK BUILDING – UNIT WISE ENERGY CONSUMPTION & BILLING - ${graphSelectedMonthLabel}`}
            summaryChipVariant="budget"
            summaryChipsClassName="!flex-nowrap [&>span>div]:!whitespace-nowrap"
            TitleAmountTotal={formatWholeNumber(totalConsumption)}
            totalTitle="Consumption"
            TitleAmountGreen={formatAmount(totalBillAmount)}
            greenTitle="Bill Amount"
          >
              <SalesDashboardChartSkeleton
                title="Sunteck Building Energy Consumption"
                height={450}
              />
        </WidgetSection>
        ) : (
          <YearlyGraph
            chartId="st-monthly-energy-consumption-billing"
            data={chartSeries}
            options={chartOptions}
            categories={graphUnitLabels}
            rawData
            responsiveResize
            refreshOnDataChange
            chartHeight={350}
            title={`SUNTECK BUILDING – UNIT WISE ENERGY CONSUMPTION & BILLING - ${graphSelectedMonthLabel}`}
            summaryChipVariant="budget"
            summaryChipsClassName="!flex-nowrap [&>span>div]:!whitespace-nowrap"
            TitleAmountTotal={formatWholeNumber(totalConsumption)}
            totalTitle="Consumption"
            TitleAmountGreen={formatAmount(totalBillAmount)}
            greenTitle="Bill Amount"
            navigationDisplayValue={graphSelectedMonthLabel}
            uniformNavigationButtons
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
            bodyStyle={{
              border: 0,
              borderTop: 0,
              borderRadius: 0,
            }}
            containerStyle={{
              boxSizing: "border-box",
              padding: "12px",
              border: "1px solid #e5e7eb",
              borderRadius: "16px",
              background: "#fff",
              boxShadow: "0 3px 10px rgba(30, 61, 115, 0.09)",
            }}
            titleClassName="!whitespace-nowrap !text-left !text-[clamp(0.875rem,1.1vw,1.05rem)] min-[1800px]:!text-[1.375rem]"
            onPreviousNavigation={() =>
              setGraphSelectedMonth((current) => current.subtract(1, "month"))
            }
            onNextNavigation={() =>
              setGraphSelectedMonth((current) => current.add(1, "month"))
            }
          />
        )}
          <div className="flex min-w-0 w-full max-w-full flex-col gap-5">
            <AgTable
              containerClassName="meeting-reports-table book-meetings-table"
              loading={isRecordsLoading}
              data={records}
              columns={columns}
              tableTitle="Sunteck Building - Energy Consumption Bill"
              titleDivider
              titleRightContent={
                <div className="flex flex-wrap items-center justify-end gap-2">
                  <Chip
                    label={`TOTAL CONSUMPTION : ${formatWholeNumber(tableTotalConsumption)}`}
                    sx={{
                      backgroundColor: "#dfe8ff",
                      color: "#1f3f7a",
                      border: "1px solid #b8cbff",
                      fontFamily: "Poppins-SemiBold, serif",
                      fontWeight: 600,
                      fontSize: "0.875rem",
                      textTransform: "uppercase",
                      height: "40px",
                      borderRadius: "10px",
                      px: 1.5,
                      "& .MuiChip-label": {
                        px: 1,
                        fontFamily: "Poppins-SemiBold, serif",
                      },
                    }}
                  />
                  <Chip
                    label={`TOTAL BILL AMOUNT : ${formatAmount(tableTotalBillAmount)}`}
                    sx={{
                      backgroundColor: "#eef7ef",
                      color: "#17693a",
                      border: "1px solid #c7e6d0",
                      fontFamily: "Poppins-SemiBold, serif",
                      fontWeight: 600,
                      fontSize: "0.875rem",
                      textTransform: "uppercase",
                      height: "40px",
                      borderRadius: "10px",
                      px: 1.5,
                      "& .MuiChip-label": {
                        px: 1,
                        fontFamily: "Poppins-SemiBold, serif",
                      },
                    }}
                  />
                </div>
              }
              search
              searchAlignment="left"
              tableHeight={450}
              showDateControls={false}
              toolbarDateControls={
                <div className="flex items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={() =>
                      setSelectedMonth((current) =>
                        current.subtract(1, "month").startOf("month"),
                      )
                    }
                    className="flex h-[38px] w-[38px] items-center justify-center rounded-md bg-[#1e3d73] text-white transition hover:bg-[#16305d]"
                    aria-label="Previous month"
                  >
                    <MdNavigateBefore size={22} />
                  </button>

                  <DatePicker
                    views={["year", "month"]}
                    format="MMMM YYYY"
                    value={selectedMonth}
                    onChange={(value) => {
                      if (value?.isValid?.()) {
                        setSelectedMonth(value.startOf("month"));
                      }
                    }}
                    slotProps={{
                      textField: {
                        size: "small",
                        sx: {
                          width: 305,
                          "& .MuiOutlinedInput-root": {
                            borderRadius: "10px",
                            height: 46,
                            backgroundColor: "#fff",
                          },
                          "& .MuiOutlinedInput-notchedOutline": {
                            borderColor: "#d8e0ea",
                          },
                          "& .MuiInputBase-input": {
                            color: "#111827",
                            fontSize: "0.95rem",
                            fontWeight: 500,
                          },
                          "& .MuiSvgIcon-root": { color: "#1e3d73" },
                        },
                      },
                    }}
                  />

                  <button
                    type="button"
                    onClick={() =>
                      setSelectedMonth((current) =>
                        current.add(1, "month").startOf("month"),
                      )
                    }
                    className="flex h-[38px] w-[38px] items-center justify-center rounded-md bg-[#1e3d73] text-white transition hover:bg-[#16305d]"
                    aria-label="Next month"
                  >
                    <MdNavigateNext size={22} />
                  </button>
                </div>
              }
              buttonTitle="Add Bill"
              buttonIcon={Add}
              handleClick={openAddModal}
              exportData
              exportButtonVariant="light"
              hideFilter={false}
            />
          </div>
      </div>

      {modalMode === "add" && (
        <CommonManageModal
          open={modalOpen}
          onClose={closeModal}
          title="ADD ST ENERGY CONSUMPTION BILL - MONTHLY"
          mode="edit"
          headerIcon={MdAddCircleOutline}
          sectionIcon={MdAddCircleOutline}
          formSectionTitle="Bill Information"
          formId="st-energy-monthly-add-form"
          submitLabel="Add Bill"
          submitIcon={MdAddCircleOutline}
          submitDisabled={saving}
          submitLoading={saving}
          editWidthClass="w-[min(94vw,780px)]"
          editMaxWidth={780}
          onReset={() => {
            setBillErrors({});
            setBillRows((current) =>
              current.map((row) => ({ ...row, totalBillAmount: "" })),
            );
          }}
        >
          <form
            id="st-energy-monthly-add-form"
            className="w-full space-y-4"
            onSubmit={(event) => {
              event.preventDefault();
              handleAddBills();
            }}
          >
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              <TextField
                label="Name"
                size="small"
                fullWidth
                disabled
                value={readingName}
                sx={modalFieldSx}
              />

              <TextField
                label="Date"
                size="small"
                disabled
                fullWidth
                value={formatDate(monthBillDate)}
                InputLabelProps={{ shrink: true }}
                sx={modalFieldSx}
              />
            </div>

            <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-[0_12px_30px_rgba(15,23,42,0.08)]">
              <table className="w-full table-fixed border-collapse">
                <colgroup>
                  <col className="w-[18%]" />
                  <col className="w-[24%]" />
                  <col className="w-[30%]" />
                  <col className="w-[28%]" />
                </colgroup>

                <thead>
                  <tr className="bg-[#1f3f7a] text-white">
                    <th className="px-4 py-3 text-center text-[13px] font-medium tracking-wide">
                      Unit No.
                    </th>
                    <th className="px-4 py-3 text-center text-[13px] font-medium tracking-wide">
                      Meter No.
                    </th>
                    <th className="px-4 py-3 text-center text-[13px] font-medium tracking-wide">
                      Total Consumption (KWH)
                    </th>
                    <th className="px-4 py-3 text-center text-[13px] font-medium tracking-wide">
                      Total Bill Amount (INR)
                    </th>
                  </tr>
                </thead>

                <tbody>
                  {billRows.map((row, index) => (
                    <tr
                      key={row.unitId}
                      className="border-b border-slate-200 last:border-b-0 even:bg-slate-50/50"
                    >
                      <td className="border-r border-slate-200 px-3 py-2.5 text-center">
                        <span className="text-sm font-medium text-slate-800">
                          {row.unitNo}
                        </span>
                      </td>

                      <td className="border-r border-slate-200 px-2 py-2">
                        <TextField
                          size="small"
                          fullWidth
                          value={row.meterNo}
                          disabled
                          sx={modalFieldSx}
                        />
                      </td>

                      <td className="border-r border-slate-200 px-2 py-2">
                        <TextField
                          size="small"
                          fullWidth
                          value={formatWholeNumber(row.totalConsumption)}
                          disabled
                          error={Boolean(billErrors[index]?.totalConsumption)}
                          helperText={billErrors[index]?.totalConsumption}
                          sx={modalFieldSx}
                        />
                      </td>

                      <td className="px-2 py-2">
                        <TextField
                          size="small"
                          fullWidth
                          type="number"
                          value={row.totalBillAmount}
                          placeholder="Enter bill amount"
                          onChange={(event) =>
                            handleBillAmountChange(index, event.target.value)
                          }
                          error={Boolean(billErrors[index]?.totalBillAmount)}
                          helperText={billErrors[index]?.totalBillAmount}
                          inputProps={{
                            min: 0,
                          }}
                          sx={currentBillFieldSx}
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

          </form>
        </CommonManageModal>
      )}

      {modalMode === "edit" && (
        <CommonManageModal
          open={modalOpen}
          onClose={closeModal}
          title="EDIT CONSUMPTION BILL"
          mode="edit"
          headerIcon={HiOutlinePencilSquare}
          sectionIcon={HiOutlinePencilSquare}
          formSectionTitle="Bill Information"
          formId="st-energy-monthly-edit-form"
          submitLabel="Save Changes"
          submitIcon={MdOutlineSend}
          submitDisabled={saving}
          submitLoading={saving}
          editWidthClass="w-[min(94vw,780px)]"
          editMaxWidth={780}
          onReset={() =>
            reset({
              totalBillAmount: selectedRecord?.totalBillAmount ?? "",
            })
          }
        >
          <form
            id="st-energy-monthly-edit-form"
            className="space-y-3.5"
            onSubmit={handleSubmit(handleEditBill)}
          >
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              <TextField
                label="Name"
                size="small"
                fullWidth
                disabled
                value={selectedRecord?.addedBy || readingName}
                InputLabelProps={{ shrink: true }}
                sx={editFieldSx}
              />

              <TextField
                label="Date"
                size="small"
                fullWidth
                disabled
                value={formatDate(selectedRecord?.billRecordedAt)}
                InputLabelProps={{ shrink: true }}
                sx={editFieldSx}
              />
            </div>

            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              <TextField
                label="Unit No"
                size="small"
                fullWidth
                disabled
                value={selectedRecord?.unitNo || "-"}
                InputLabelProps={{ shrink: true }}
                sx={editFieldSx}
              />

              <TextField
                label="Meter No"
                size="small"
                fullWidth
                disabled
                value={selectedRecord?.meterNo || "-"}
                InputLabelProps={{ shrink: true }}
                sx={editFieldSx}
              />
            </div>

            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              <TextField
                label="Total Consumption (KWH)"
                size="small"
                fullWidth
                disabled
                value={
                  selectedRecord?.totalConsumption === null ||
                  selectedRecord?.totalConsumption === undefined
                    ? "-"
                    : formatWholeNumber(selectedRecord.totalConsumption)
                }
                InputLabelProps={{ shrink: true }}
                sx={editFieldSx}
              />

              <Controller
                name="totalBillAmount"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label="Total Bill Amount"
                    type="number"
                    fullWidth
                    size="small"
                    InputLabelProps={{ shrink: true }}
                    sx={editFieldSx}
                  />
                )}
              />

            </div>

          </form>
        </CommonManageModal>
      )}

      <CommonManageModal
        open={detailOpen}
        onClose={closeDetailModal}
        title="VIEW CONSUMPTION BILL DETAILS"
        mode="view"
        headerIcon={MdOutlineRemoveRedEye}
        sectionIcon={MdOutlineRemoveRedEye}
        viewSectionTitle="Bill Information"
        viewWidthClass="w-[min(94vw,620px)]"
        viewHeightClass="h-auto max-h-[90vh]"
      >
        {selectedRecord && (
          <div className="flex flex-col gap-4">
              <DetalisFormatted title="Sr. No" detail={selectedRecord.srNo ?? "-"} />
              <DetalisFormatted title="Unit No" detail={selectedRecord.unitNo || "-"} />
              <DetalisFormatted title="Meter No" detail={selectedRecord.meterNo || "-"} />
              <DetalisFormatted
                title="Total Consumption (KWH)"
                detail={
                  selectedRecord.totalConsumption === null ||
                  selectedRecord.totalConsumption === undefined
                    ? "-"
                    : formatWholeNumber(selectedRecord.totalConsumption)
                }
              />
              <DetalisFormatted
                title="Total Bill Amount"
                detail={formatAmount(selectedRecord.totalBillAmount)}
              />
              <DetalisFormatted title="Added By" detail={selectedRecord.addedBy || "-"} />
              <DetalisFormatted
                title="Added At"
                detail={formatDateTime(selectedRecord.billRecordedAt)}
              />
              <DetalisFormatted title="Modified By" detail={selectedRecord.editedBy || "-"} />
              <DetalisFormatted
                title="Modified At"
                detail={formatDateTime(selectedRecord.editedAt)}
              />
          </div>
        )}
      </CommonManageModal>
    </div>
  );
};

export default MaintainanceStEnergyReadingMonthly;
