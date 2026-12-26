import { useMemo, useState } from "react";
import { useLocation } from "react-router-dom";
import useBillingBuildingFilter from "../../../hooks/useBillingBuildingFilter";
import { Controller, useForm } from "react-hook-form";
import { inrFormat } from "../../../utils/currencyFormat";
import useAxiosPrivate from "../../../hooks/useAxiosPrivate";
import { useQuery } from "@tanstack/react-query";
import { IconButton, MenuItem, TextField } from "@mui/material";
import SalesDashboardPageSkeleton from "./SalesDashboardPageSkeleton";
import {
  MdAdd,
  MdBusiness,
  MdDateRange,
  MdOutlineRemoveRedEye,
  MdPayments,
  MdReceiptLong,
  MdSave,
} from "react-icons/md";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { useMutation } from "@tanstack/react-query";
import dayjs from "dayjs";
import { toast } from "sonner";
import WidgetTable from "../../../components/Tables/WidgetTable";
import StatusChip from "../../../components/StatusChip";
import FyBarGraph from "../../../components/graphs/FyBarGraph";
import { InvoiceStatusChart } from "../../../components/graphs/InvoiceBarChart";
import { PERMISSIONS } from "../../../constants/permissions";
import DetalisFormatted from "../../../components/DetalisFormatted";
import UploadFileInput from "../../../components/UploadFileInput";
import PrimaryButton from "../../../components/PrimaryButton";
import ThreeDotMenu from "../../../components/ThreeDotMenu";
import { queryClient } from "../../../main";
import CommonManageModal from "../../../components/Forms/CommonManageModal";
import { FormSection } from "../../../components/Forms/FormLayout";

const VIRTUAL_OFFICE_MONTHLY_PROJECTION = 500000;
const VIRTUAL_OFFICE_MONTHLY_CLIENT_PROJECTION = 35;

const VIRTUAL_OFFICE_INVOICE_FILTERS = [
  { label: "All", value: "all" },
  { label: "Paid", value: "paid" },
  { label: "Unpaid", value: "unpaid" },
];

const BiznestHeaderLogo = () => (
  <span
    aria-label="BIZNest"
    className="inline-flex shrink-0 items-baseline whitespace-nowrap leading-none text-[#2a2525]"
  >
    <span>BI</span>
    <span className="text-[#e33434]">Z</span>
    <span>&nbsp;N<span className="lowercase">est</span></span>
  </span>
);

const getNormalizedPaymentStatus = (status) => {
  if (typeof status === "string") return status.trim().toLowerCase();
  return status ? "paid" : "unpaid";
};

const getNumericAmount = (value) =>
  parseFloat(String(value || "0").replace(/,/g, "")) || 0;

const isBeforeUploadLogicStart = (value) => {
  const date = dayjs(value);
  return date.isValid() && date.isBefore(dayjs("2026-09-01"), "month");
};

const getReportingAmount = (row) => {
  // Historical bulk uploads use revenue; current and future billing use receipts.
  return isBeforeUploadLogicStart(
    row?.rentDate || row?.invoiceUploadedAt || row?.createdAt,
  )
    ? getNumericAmount(row?.revenue)
    : getNumericAmount(row?.receivedAmount);
};

const isBulkInvoice = (row) => row?.isBulkUpload === true || row?.isHistoricalBilling === true;

const formatBillingNumber = (value, preserveLegacyZero = false) => {
  if (!preserveLegacyZero && (value === null || value === undefined || value === "")) return "";
  const numberValue = Number(String(value ?? "").replace(/,/g, ""));
  if (!Number.isFinite(numberValue)) return "";

  const truncatedValue = Math.trunc(numberValue * 100) / 100;
  return Number.isInteger(truncatedValue)
    ? String(Math.trunc(truncatedValue))
    : truncatedValue.toFixed(2);
};

const getVirtualOfficeCurrentRate = (row) => {
  const client = row?.client || {};
  const startDate = dayjs(
    client.termStartDate || client.startDate || row?.rentDate || row?.createdAt,
  );
  const endDate = dayjs(client.termEnd || client.endDate || row?.pastDueDate);
  const annualIncrement = Number(
    client.annualIncrement ?? row?.annualIncrement ?? 0,
  ) || 0;
  const baseRate = Number(
    client.deskRate ?? row?.deskRate ?? client.openDeskRate ?? client.cabinDeskRate ?? 0,
  ) || 0;

  if (
    !startDate.isValid() ||
    !endDate.isValid() ||
    !endDate.isAfter(startDate, "day")
  ) {
    return baseRate;
  }

  const yearsElapsed = Math.max(endDate.diff(startDate, "year"), 0);

  return baseRate * Math.pow(1 + annualIncrement / 100, yearsElapsed);
};

// Kept for reference. Automatic unpaid projections are currently disabled.
// const getClientIdentity = (row) => {
//   const id = row?.client?._id || row?.client;
//   if (id) return `id:${String(id)}`;
//   return `name:${String(row?.clientName || "").trim().toLowerCase()}`;
// };

// const getUnpaidInvoiceRowsForMonth = (
//   rows,
//   selectedDate,
//   existingMonthRows = [],
// ) => {
//   const targetMonth = dayjs(selectedDate).startOf("month");
//   const currentMonth = dayjs().startOf("month");

//   if (!targetMonth.isValid() || targetMonth.isBefore(currentMonth)) return [];

//   const historicalRows = rows.filter((row) => {
//     const rowMonth = dayjs(row.rentDate).startOf("month");
//     return (
//       rowMonth.isValid() &&
//       rowMonth.isBefore(currentMonth) &&
//       getNormalizedPaymentStatus(row.rentStatus ?? row.status) === "paid" &&
//       row.client?.clientStatus !== false
//     );
//   });
//   if (!historicalRows.length) return [];

//   const latestSourceMonth = historicalRows.reduce((latest, row) => {
//     const rowMonth = dayjs(row.rentDate).startOf("month");
//     return rowMonth.isAfter(latest) ? rowMonth : latest;
//   }, dayjs(historicalRows[0].rentDate).startOf("month"));

//   const existingClientCounts = existingMonthRows.reduce((counts, row) => {
//     const identity = getClientIdentity(row);
//     counts.set(identity, (counts.get(identity) || 0) + 1);
//     return counts;
//   }, new Map());

//   return historicalRows
//     .filter((row) => dayjs(row.rentDate).isSame(latestSourceMonth, "month"))
//     .filter((row) => {
//       const identity = getClientIdentity(row);
//       const existingCount = existingClientCounts.get(identity) || 0;
//       if (existingCount > 0) {
//         existingClientCounts.set(identity, existingCount - 1);
//         return false;
//       }
//       return true;
//     })
//     .map((row, index) => ({
//       ...row,
//       id: `projected-${targetMonth.format("YYYY-MM")}-${index}`,
//       rentDate: targetMonth
//         .date(Math.min(dayjs(row.rentDate).date(), targetMonth.daysInMonth()))
//         .toISOString(),
//       rentStatus: "Unpaid",
//       normalizedStatus: "unpaid",
//       invoice: null,
//       invoiceLink: "",
//       invoiceUploadedAt: null,
//       isProjectedInvoice: true,
//     }));
// };

const getCurrentFinancialYearLabel = () => {
  const today = new Date();
  const startYear =
    today.getMonth() < 3 ? today.getFullYear() - 1 : today.getFullYear();

  return `FY ${startYear}-${String((startYear + 1) % 100).padStart(2, "0")}`;
};

const getFinancialYear = (dateValue) => {
  const date = new Date(dateValue);
  if (Number.isNaN(date.getTime())) return null;

  const startYear =
    date.getMonth() < 3 ? date.getFullYear() - 1 : date.getFullYear();

  return `FY ${startYear}-${String((startYear + 1) % 100).padStart(2, "0")}`;
};

const getFinancialYearMonths = (fyLabel) => {
  const startYear = Number(fyLabel?.replace("FY", "").trim().split("-")[0]);
  if (!Number.isFinite(startYear)) return [];

  return Array.from({ length: 12 }, (_, index) =>
    dayjs(new Date(startYear, 3, 1)).add(index, "month"),
  );
};

const getUserDisplayName = (user) => {
  if (!user) return "";
  if (typeof user === "string") return user;
  return (
    user.employeeName ||
    [user.firstName, user.middleName, user.lastName].filter(Boolean).join(" ") ||
    user.name ||
    ""
  ).trim();
};

// const VirtualOffice = () => {
  //const VirtualOffice = ({ showChart = true }) => {
  const VirtualOffice = ({
    showChart = true,
    graphOnly = false,
    dashboardProjectionMode = false,
    showInvoiceProjections = false,
    useTaxableAmountForGraph = false,
  }) => {
  const location = useLocation();
  const selectBillingRows = useBillingBuildingFilter();
  const isSalesMixBagRevenue = location.pathname.includes("/mix-bag/revenue/");
  const axios = useAxiosPrivate();
  const [viewRow, setViewRow] = useState(null);
  const [editRow, setEditRow] = useState(null);
  const [addRow, setAddRow] = useState(false);
  const [invoiceStatusFilter, setInvoiceStatusFilter] = useState("all");
  const [addedRevenueIds, setAddedRevenueIds] = useState([]);
 const { control, handleSubmit, reset, watch } = useForm();
  const {
    control: addControl,
    handleSubmit: handleAddSubmit,
    reset: resetAdd,
    setValue: setAddValue,
    watch: watchAdd,
  } = useForm();
  const [selectedFY, setSelectedFY] = useState(
    getCurrentFinancialYearLabel(),
  );

  const {
    data: virtualOfficeRevenue = [],
    isLoading: isLoadingVirtualOfficeRevenue = false,
  } = useQuery({
    queryKey: ["virtualOfficeRevenue", { useClientDetails: true }],
    select: selectBillingRows,
   // queryKey: ["virtualOfficeRevenue"],
    // queryKey: [
    //   "virtualOfficeRevenue",
    //   { useClientDetails: showInvoiceProjections },
    // ],
    queryFn: async () => {
      try {
        const response = await axios.get(
          `/api/sales/get-virtual-office-revenue`,
          { params: { useClientDetails: true } },
          //  {
          //   params: showInvoiceProjections
          //     ? { useClientDetails: true }
          //     : undefined,
          // },    
        );
        return Array.isArray(response.data) ? response.data : [];
      } catch (error) {
        throw new Error(error.response.data.message);
      }
    },
  });

  const { data: virtualOfficeClients = [] } = useQuery({
    queryKey: ["virtualOfficeClientOptions"],
    select: selectBillingRows,
    queryFn: async () => {
      try {
        const response = await axios.get("/api/sales/consolidated-clients");
        return Array.isArray(response.data?.virtualOfficeClients)
          ? response.data.virtualOfficeClients
          : [];
      } catch (error) {
        console.error(error);
        return [];
      }
    },
  });

  const activeVirtualOfficeClients = useMemo(
    () =>
      virtualOfficeClients.filter((client) =>
        typeof client?.isActive === "boolean"
          ? client.isActive
          : Boolean(client?.clientStatus),
      ),
    [virtualOfficeClients],
  );

  const tableData = useMemo(
    () =>
      isLoadingVirtualOfficeRevenue
        ? []
        : (Array.isArray(virtualOfficeRevenue) ? virtualOfficeRevenue : []).map((item) => ({
            ...item,
            clientName: (() => {
              const clientId = String(item.client?._id || item.client || "");
              const linkedClient = virtualOfficeClients.find(
                (client) => String(client._id) === clientId,
              );
              return (
                item.clientName ||
                item.client?.clientName ||
                linkedClient?.clientName ||
                "-"
              );
            })(),
            ...(isBulkInvoice(item) && showInvoiceProjections && item.client && item.isHistoricalBilling !== true
              ? {
                  deskRate: getVirtualOfficeCurrentRate(item),
                  revenue: (Number(item.client?.totalDesks || item.noOfDesks ||
                    Number(item.client?.cabinDesks || 0) + Number(item.client?.openDesks || 0)) || 0) * getVirtualOfficeCurrentRate(item),
                }
              : {}),
            securityDeposit:
              item.isHistoricalBilling === true
                ? item.securityDeposit
                : item.securityDeposit ?? item.client?.securityDeposit,
            billingFrequency:
              item.isHistoricalBilling === true
                ? item.billingFrequency
                : item.client?.billingFrequency || item.billingFrequency,
            normalizedStatus: getNormalizedPaymentStatus(
              item.rentStatus ?? item.status,
            ),
            rentStatus: item.rentStatus || (item.status ? "Paid" : "Unpaid"),
            invoiceLink: item.invoice?.link || "",
            invoiceUploadedAt: item.invoice?.date || item.invoiceUploadedAt,
            reportingAmount: getReportingAmount(item),
            //normalizedStatus: getNormalizedPaymentStatus(item.status),
          })),
    [
      isLoadingVirtualOfficeRevenue,
      showInvoiceProjections,
      virtualOfficeClients,
      virtualOfficeRevenue,
    ],
  );

   const openEdit = (row) => {
    setEditRow(row);
    reset({
      ...row,
      client: row.client?._id || row.client,
      clientName: row.clientName || "",
      clientInvoiceName: row.clientInvoiceName || row.clientName || "",
      revenue: formatBillingNumber(row.revenue, isBulkInvoice(row)),
      receivedAmount: formatBillingNumber(row.receivedAmount, isBulkInvoice(row)),
      channel: row.channel || "",
      noOfDesks: row.noOfDesks ?? "",
      deskRate: formatBillingNumber(row.deskRate, isBulkInvoice(row)),
      totalTerm: row.totalTerm ?? "",
      securityDeposit: row.securityDeposit ?? row.client?.securityDeposit ?? "",
      billingFrequency: row.billingFrequency || row.client?.billingFrequency || "Yearly",
      rentDate: row.rentDate ? dayjs(row.rentDate) : null,
      pastDueDate: row.pastDueDate ? dayjs(row.pastDueDate) : null,
      annualIncrement: row.annualIncrement ?? "",
      nextIncrementDate: row.nextIncrementDate ? dayjs(row.nextIncrementDate) : null,
      rentStatus: row.isProjectedInvoice ? "Unpaid" : row.rentStatus,
      documentType: row.documentType || "",
      invoiceUploadedAt: row.invoice?.date ? dayjs(row.invoice.date) : dayjs(),
      invoiceFile: row.invoice?.link ? { name: row.invoice.name, url: row.invoice.link } : null,
    });
  };
  const { mutate: saveInvoice, isPending } = useMutation({
    mutationFn: async (values) => {
      const form = new FormData();
      form.append("revenueId", editRow._id || "");
      form.append(
        "isProjectedInvoice",
        String(Boolean(editRow.isProjectedInvoice)),
      );
      form.append(
        "removeInvoice",
        String(Boolean(editRow?.invoice?.link) && !values.invoiceFile),
      );
      [
        "client",
        "clientName",
        "clientInvoiceName",
        "location",
        "channel",
        "noOfDesks",
        "deskRate",
        "taxableAmount",
        "revenue",
        "receivedAmount",
        "totalTerm",
        "securityDeposit",
        "billingFrequency",
        "rentStatus",
        "annualIncrement",
        "service",
        "documentType",
      ].forEach((field) => {
        if (values[field] !== undefined && values[field] !== null && (isBulkInvoice(editRow) || values[field] !== "")) {
          form.append(field, values[field]);
        }
      });
      if (editTotalReceivedAmount !== "") form.append("totalReceivedAmount", String(editTotalReceivedAmount));
      ["dueTerm", "rentDate", "pastDueDate", "nextIncrementDate"].forEach(
        (field) => {
          if (values[field]) form.append(field, dayjs(values[field]).toISOString());
        },
      );
      form.append("invoiceUploadedAt", values.invoiceUploadedAt.toISOString());
      if (values.invoiceFile instanceof File) form.append("client-invoice", values.invoiceFile);
      return axios.patch("/api/sales/virtual-office-revenue-invoice", form);
    },
    onSuccess: () => {
      toast.success("Virtual office invoice updated successfully");
      queryClient.invalidateQueries({ queryKey: ["virtualOfficeRevenue"] });
      queryClient.invalidateQueries({ queryKey: ["virtualOfficeClient"] });
      queryClient.invalidateQueries({ queryKey: ["virtualOfficeClientByName"] });
      queryClient.invalidateQueries({ queryKey: ["clientDetails"] });
      setEditRow(null);
    },
    onError: (error) => toast.error(error.response?.data?.message || "Unable to update invoice"),
  });

  const selectedAddClientId = watchAdd("client");
  const selectedAddClient = activeVirtualOfficeClients.find(
    (client) => client._id === selectedAddClientId,
  );
  const addTotalDesks =
    Number(selectedAddClient?.totalDesks) ||
    Number(selectedAddClient?.cabinDesks || 0) +
      Number(selectedAddClient?.openDesks || 0);
  const addDeskRate = selectedAddClient
    ? getVirtualOfficeCurrentRate({ client: selectedAddClient })
    : 0;
  const addRevenue = addTotalDesks * addDeskRate;

  const addPaymentState = useMemo(() => {
    if (!selectedAddClientId) {
      return {
        currentReceivedAmount: 0,
        previousTotalAmount: 0,
        latestCycleCompleted: false,
        nextIncrementDate: null,
      };
    }

    const clientRows = tableData.filter(
      (row) => String(row.client?._id || row.client) === String(selectedAddClientId),
    );
    const orderedRows = [...clientRows].sort(
      (first, second) =>
        new Date(first.createdAt || first.rentDate || 0) -
        new Date(second.createdAt || second.rentDate || 0),
    );
    const latestRow = orderedRows.at(-1);
    const latestRevenue = getNumericAmount(latestRow?.revenue);
    const latestReceivedAmount = getNumericAmount(
      latestRow?.totalReceivedAmount ?? latestRow?.receivedAmount,
    );
    const latestCycleCompleted =
      latestRevenue > 0 && latestReceivedAmount >= latestRevenue;
    const previousCompletedRow = [...orderedRows]
      .slice(0, -1)
      .reverse()
      .find((row) => {
        const revenue = getNumericAmount(row.revenue);
        return (
          revenue > 0 &&
          getNumericAmount(row.totalReceivedAmount ?? row.receivedAmount) >= revenue
        );
      });

    return {
      currentReceivedAmount: latestCycleCompleted ? 0 : latestReceivedAmount,
      previousTotalAmount: latestCycleCompleted
        ? latestReceivedAmount
        : getNumericAmount(
            previousCompletedRow?.totalReceivedAmount ??
              previousCompletedRow?.receivedAmount,
          ),
           latestCycleCompleted,
      nextIncrementDate:
        selectedAddClient?.nextIncrementDate || latestRow?.nextIncrementDate || null,
    };
 }, [selectedAddClient, selectedAddClientId, tableData]);

  const addBillingMonth = dayjs(watchAdd("invoiceUploadedAt") || dayjs()).format("YYYY-MM");
  const isAddMonthlyReceivedAmountLocked =
    watchAdd("billingFrequency") === "Monthly" &&
    showInvoiceProjections &&
    Boolean(selectedAddClientId) &&
    tableData.some((row) =>
      String(row.client?._id || row.client) === String(selectedAddClientId) &&
      dayjs(row.rentDate || row.invoiceUploadedAt || row.createdAt || null).format("YYYY-MM") === addBillingMonth &&
      getNumericAmount(row.revenue) > 0 &&
      getNumericAmount(row.totalReceivedAmount ?? row.receivedAmount) >= getNumericAmount(row.revenue),
    );
  const monthlyPaidMessage =
    "This month is paid; the client will be available from next month to paid";

  const addNextIncrementDate = dayjs(addPaymentState.nextIncrementDate);
  const isAddReceivedAmountLocked =
    watchAdd("billingFrequency") !== "Monthly" &&
    showInvoiceProjections &&
    addPaymentState.latestCycleCompleted &&
    (!addNextIncrementDate.isValid() ||
      dayjs().startOf("day").isBefore(addNextIncrementDate.startOf("day")));


  const addReceivedAmount = watchAdd("receivedAmount");
  const addReceivedAmountValue = getNumericAmount(addReceivedAmount);
  const hasEnteredAddAmount =
    addReceivedAmount !== "" &&
    addReceivedAmount !== null &&
    addReceivedAmount !== undefined;
  const addHasIncompleteCycle =
    addPaymentState.currentReceivedAmount > 0 &&
    addPaymentState.currentReceivedAmount < addRevenue;
  const addCycleReceivedAmount = addHasIncompleteCycle
    ? addPaymentState.currentReceivedAmount +
      (hasEnteredAddAmount ? addReceivedAmountValue : 0)
    : addReceivedAmountValue;
  const addHasCompletedCycle =
    addPaymentState.previousTotalAmount > 0 &&
    addPaymentState.currentReceivedAmount === 0 &&
    addReceivedAmountValue === 0;
  const addTotalReceivedAmount =
    addHasCompletedCycle
      ? 0
      : addHasIncompleteCycle
      ? Math.min(addRevenue, addCycleReceivedAmount)
      : addReceivedAmountValue;
  const addRemainingAmount = addHasCompletedCycle
    ? 0
    : Math.max(
        0,
        addRevenue -
          Math.min(addRevenue, addCycleReceivedAmount),
      );
  const editRevenue = watch("revenue");
  const editReceivedAmount = watch("receivedAmount");
  const editPreviousReceivedAmount = Math.max(
    0,
    getNumericAmount(editRow?.totalReceivedAmount) -
      getNumericAmount(editRow?.receivedAmount),
  );
  const editTotalReceivedAmount = isBulkInvoice(editRow)
    ? Math.min(getNumericAmount(editRevenue), editPreviousReceivedAmount + getNumericAmount(editReceivedAmount))
    : editReceivedAmount === "" || editReceivedAmount == null
    ? editRow?.totalReceivedAmount ?? ""
    : editPreviousReceivedAmount + getNumericAmount(editReceivedAmount);
  const editRemainingAmount = !isBulkInvoice(editRow) && (editRevenue === "" || editRevenue == null) ? "" : Math.max(
    0,
    getNumericAmount(editRevenue) - editTotalReceivedAmount,
  );
  const editPreviousTotalAmount = useMemo(() => {
    if (!editRow?.client) return 0;

    return tableData
      .filter(
        (row) =>
          String(row.client?._id || row.client) ===
            String(editRow.client?._id || editRow.client) &&
          getNumericAmount(row.revenue) > 0 &&
          getNumericAmount(row.receivedAmount) >= getNumericAmount(row.revenue),
      )
      .reduce(
        (total, row) => total + getNumericAmount(row.receivedAmount),
        0,
      );
  }, [editRow, tableData]);
  const viewPreviousTotalAmount = useMemo(() => {
    if (!viewRow?.client) return 0;

    const clientRows = tableData
      .filter(
        (row) =>
          String(row.client?._id || row.client) ===
            String(viewRow.client?._id || viewRow.client) &&
          String(row._id) !== String(viewRow._id),
      )
      .sort(
        (first, second) =>
          new Date(first.createdAt || first.rentDate || 0) -
          new Date(second.createdAt || second.rentDate || 0),
      );

    const previousCompletedRow = [...clientRows]
      .reverse()
      .find((row) => {
        const revenue = getNumericAmount(row.revenue);
        return revenue > 0 && getNumericAmount(row.receivedAmount) >= revenue;
      });

    return getNumericAmount(previousCompletedRow?.receivedAmount);
  }, [viewRow, tableData]);

  const { mutate: addVirtualInvoice, isPending: isAddingVirtualInvoice } =
    useMutation({
      mutationFn: async (values) => {
        const payload = {
          client: values.client,
          documentType: values.documentType,
          location: selectedAddClient?.buildingAddress || selectedAddClient?.city || "",
          source: selectedAddClient?.source || "",
          channel: selectedAddClient?.channel || "",
          taxableAmount: addRevenue,
          revenue: addRevenue,
          receivedAmount: addReceivedAmountValue,
          totalReceivedAmount: addTotalReceivedAmount,
          invoiceUploadedAt: values.invoiceUploadedAt
            ? dayjs(values.invoiceUploadedAt).toISOString()
            : new Date().toISOString(),
          totalTerm: selectedAddClient?.totalTerm || 0,
          rentDate:
            values.rentStatus === "Paid" && values.invoiceUploadedAt
              ? dayjs(values.invoiceUploadedAt).toISOString()
              : values.rentDate
                ? dayjs(values.rentDate).toISOString()
                : selectedAddClient?.rentDate || null,
          rentStatus: values.rentStatus,
          annualIncrement: selectedAddClient?.annualIncrement || 0,
          nextIncrementDate: selectedAddClient?.nextIncrementDate || null,
          billingFrequency: values.billingFrequency || "Yearly",
        };
        const response = await axios.post("/api/sales/create-virtual-office-revenue", payload);
        const createdRevenue = response.data?.data || response.data?.revenue;

        if (values.invoiceFile instanceof File && createdRevenue?._id) {
          const form = new FormData();
          form.append("revenueId", createdRevenue._id);
          form.append("rentStatus", values.rentStatus);
          form.append(
            "invoiceUploadedAt",
            values.invoiceUploadedAt
              ? dayjs(values.invoiceUploadedAt).toISOString()
              : new Date().toISOString(),
          );
          form.append("client-invoice", values.invoiceFile);
          await axios.patch("/api/sales/virtual-office-revenue-invoice", form);
        }

        return { ...response.data, createdRevenue };
      },
      onSuccess: (data) => {
        toast.success("Virtual office invoice added successfully");
        if (data.createdRevenue?._id) {
          setAddedRevenueIds((ids) => [...ids, data.createdRevenue._id]);
        }
        queryClient.invalidateQueries({ queryKey: ["virtualOfficeRevenue"] });
        queryClient.invalidateQueries({ queryKey: ["virtualOfficeClient"] });
        queryClient.invalidateQueries({ queryKey: ["virtualOfficeClientByName"] });
        queryClient.invalidateQueries({ queryKey: ["clientDetails"] });
        setAddRow(false);
        resetAdd();
      },
      onError: (error) =>
        toast.error(error.response?.data?.message || "Unable to add invoice"),
    });

  const openAdd = () => {
      resetAdd({
      client: "",
      clientName: "",
      documentType: "",
      receivedAmount: "",
      rentStatus: "Unpaid",
      rentDate: null,
      invoiceUploadedAt: dayjs(),
      invoiceFile: null,
    });
    //resetAdd({ client: "", clientName: "", rentStatus: "Unpaid", invoiceFile: null });
    setAddRow(true);
  };

  const handleAddClientChange = (event) => {
    const client = activeVirtualOfficeClients.find(
      (item) => item._id === event.target.value,
    );
    setAddValue("client", event.target.value);
    setAddValue("clientName", client?.clientName || "");
    setAddValue("billingFrequency", client?.billingFrequency || "Yearly");
    setAddValue("receivedAmount", "");
    setAddValue("rentDate", client?.rentDate ? dayjs(client.rentDate) : null);
  };

  const visibleTableData = useMemo(
    () =>
      tableData.filter((item) =>
        showInvoiceProjections
          ? item.isHistoricalBilling === true ||
            item.normalizedStatus === "paid" ||
            item.normalizedStatus === "unpaid" ||
            addedRevenueIds.includes(item._id)
          : item.isHistoricalBilling === true || item.normalizedStatus === "paid",
      ),
    [addedRevenueIds, showInvoiceProjections, tableData],
  );
  const filteredVisibleTableData = useMemo(
    () =>
      showInvoiceProjections && invoiceStatusFilter !== "all"
        ? visibleTableData.filter(
            (item) => item.normalizedStatus === invoiceStatusFilter,
          )
        : visibleTableData,
    [invoiceStatusFilter, showInvoiceProjections, visibleTableData],
  );

  const graphData = useMemo(
    () =>
      isLoadingVirtualOfficeRevenue
        ? []
        : tableData
            .filter((item) => item.normalizedStatus === "paid")
            .map((item) => ({
              ...item,
              revenue: getNumericAmount(item.revenue),
              receivedAmount: getNumericAmount(item.receivedAmount),
              reportingAmount: useTaxableAmountForGraph
                ? getNumericAmount(item.taxableAmount)
                : getReportingAmount(item),
              graphDate:
                item.rentDate ||
                item.invoiceUploadedAt ||
                item.invoice?.date ||
                item.createdAt,
              vertical: "Virtual Office",
            })),
    [isLoadingVirtualOfficeRevenue, tableData, useTaxableAmountForGraph],
  );

  const selectedFiscalYearRevenue = useMemo(
    () =>
      graphData.filter((item) => getFinancialYear(item.graphDate) === selectedFY),
    [graphData, selectedFY],
  );

  const dashboardGraphData = useMemo(() => {
    if (!dashboardProjectionMode) return graphData;

    const fiscalMonths = getFinancialYearMonths(selectedFY);
    const currentMonth = dayjs().startOf("month");
    const isActualMonthAvailable = (month) =>
      !currentMonth.isBefore(
        month.startOf("month").add(2, "month"),
        "month",
      );
    const actualByMonth = new Map();

    selectedFiscalYearRevenue.forEach((item) => {
      const date = dayjs(item.graphDate);
      if (!date.isValid()) return;

      const monthKey = date.format("YYYY-MM");
      actualByMonth.set(
        monthKey,
        (actualByMonth.get(monthKey) || 0) +
          getNumericAmount(item.reportingAmount),
      );
    });

    const latestActualIndex = fiscalMonths.reduce(
      (latestIndex, month, index) =>
        isActualMonthAvailable(month) ? index : latestIndex,
      -1,
    );

    if (latestActualIndex < 0) return [];

    return fiscalMonths.flatMap((month, index) => {
      const monthKey = month.format("YYYY-MM");
      const actualAmount = actualByMonth.get(monthKey) || 0;

      if (index <= latestActualIndex && actualAmount > 0) {
        return [
          {
            graphDate: month.toISOString(),
            reportingAmount: actualAmount,
            vertical: "Revenue Booked",
          },
        ];
      }

      if (index > latestActualIndex) {
        return [
          {
            graphDate: month.toISOString(),
            reportingAmount: VIRTUAL_OFFICE_MONTHLY_PROJECTION,
            vertical: "Balance KRA Target",
          },
        ];
      }

      return [];
    });
  }, [
    dashboardProjectionMode,
    graphData,
    selectedFY,
    selectedFiscalYearRevenue,
  ]);

  const dashboardGraphSummary = useMemo(
    () =>
      dashboardGraphData.reduce(
        (summary, item) => {
          const amount = getNumericAmount(item.reportingAmount);
          if (item.vertical === "Balance KRA Target") {
            summary.projected += amount;
          } else {
            summary.income += amount;
          }
          return summary;
        },
        { income: 0, projected: 0 },
      ),
    [dashboardGraphData],
  );

  const dashboardMonthlyClientCounts = useMemo(() => {
    if (!dashboardProjectionMode) return [];

    const fiscalMonths = getFinancialYearMonths(selectedFY);
    const currentMonth = dayjs().startOf("month");
    const isActualMonthAvailable = (month) =>
      !currentMonth.isBefore(
        month.startOf("month").add(2, "month"),
        "month",
      );
    const actualCountsByMonth = new Map(
      fiscalMonths.map((month) => [month.format("YYYY-MM"), 0]),
    );

    virtualOfficeRevenue.forEach((row) => {
      const revenueDate = dayjs(
        row?.rentDate ||
          row?.invoiceUploadedAt ||
          row?.invoice?.date ||
          row?.createdAt,
      );
      if (
        !revenueDate.isValid() ||
        getFinancialYear(revenueDate.toDate()) !== selectedFY
      ) {
        return;
      }

      const monthKey = revenueDate.format("YYYY-MM");
      if (!actualCountsByMonth.has(monthKey)) return;
      actualCountsByMonth.set(
        monthKey,
        (actualCountsByMonth.get(monthKey) || 0) + 1,
      );
    });

    return fiscalMonths.map((month) =>
      isActualMonthAvailable(month)
        ? actualCountsByMonth.get(month.format("YYYY-MM")) || 0
        : VIRTUAL_OFFICE_MONTHLY_CLIENT_PROJECTION,
    );
  }, [dashboardProjectionMode, selectedFY, virtualOfficeRevenue]);

  const dashboardAxisScale = useMemo(() => {
    const highestValue = Math.max(
      0,
      ...dashboardGraphData.map((item) =>
        getNumericAmount(item.reportingAmount),
      ),
    );
    if (highestValue <= 0) {
      return { max: 600000, step: 200000, tickAmount: 3 };
    }

    const rawStep = highestValue / 3;
    const magnitude = 10 ** Math.floor(Math.log10(rawStep));
    const normalizedStep = rawStep / magnitude;
    const niceFactor = [1, 2, 5, 10].find(
      (factor) => normalizedStep <= factor,
    );
    const step = (niceFactor || 10) * magnitude;
    const max = Math.max(step, Math.ceil(highestValue / step) * step);

    return { max, step, tickAmount: Math.round(max / step) };
  }, [dashboardGraphData]);
  const dashboardAmountScale = useMemo(() => {
    const highestValue = Math.max(
      0,
      ...dashboardGraphData.map((item) =>
        getNumericAmount(item.reportingAmount),
      ),
    );
    if (highestValue >= 10000000) {
      return { divisor: 10000000, title: "Amount In Crores (INR)" };
    }
    if (highestValue >= 100000) {
      return { divisor: 100000, title: "Amount In Lakhs (INR)" };
    }
    if (highestValue >= 1000) {
      return { divisor: 1000, title: "Amount In Thousands (INR)" };
    }
    return { divisor: 1, title: "Amount (INR)" };
  }, [dashboardGraphData]);

  const maxVirtualOfficeAmount = useMemo(
    () =>
      selectedFiscalYearRevenue.reduce(
        (max, item) => Math.max(max, getNumericAmount(item.reportingAmount)),
        0,
      ),
    [selectedFiscalYearRevenue],
  );
  const amountScale = useMemo(() => {
    if (maxVirtualOfficeAmount >= 10000000) {
      return { divisor: 10000000, title: "Amount In Crores (INR)" };
    }
    if (maxVirtualOfficeAmount >= 100000) {
      return { divisor: 100000, title: "Amount In Lakhs (INR)" };
    }
    if (maxVirtualOfficeAmount >= 1000) {
      return { divisor: 1000, title: "Amount In Thousands (INR)" };
    }
    return { divisor: 1, title: "Amount (INR)" };
  }, [maxVirtualOfficeAmount]);

  const revenueTableColumns = [
    {
      headerName: "Sr No",
      field: "srNo",
      width: 300,
      minWidth: 80,
    },
    {
      headerName: "Client Name",
      field: "clientName",
      flex: 1.9,
      minWidth: 320,
    },
    {
      headerName: "Document Type",
      field: "documentType",
      valueFormatter: ({ value }) => value || "-",
    },
    {
      headerName: "Revenue (INR)",
      field: "revenue",
      flex: 2.5,
      minWidth: 170,
      cellRenderer: (params) => inrFormat(params.value || 0),
    },
    {
      headerName: "No. of Desks",
      field: "noOfDesks",
    },
    {
      headerName: "Open Desk Rate",
      field: "deskRate",
      cellRenderer: (params) => `INR ${inrFormat(params.value || 0)}`,
    },
    {
      headerName: "Total Received Amount",
      field: "totalReceivedAmount",
      valueGetter: ({ data }) =>
        getNumericAmount(data?.totalReceivedAmount ?? data?.receivedAmount),
      cellRenderer: (params) => `INR ${inrFormat(params.value || 0)}`,
    },
    {
      headerName: "Received Amount",
      field: "receivedAmount",
      cellRenderer: (params) => `INR ${inrFormat(params.value || 0)}`,
    },
    {
      headerName: "Remaining Amount",
      field: "remainingAmount",
      valueGetter: ({ data }) =>
        getNumericAmount(data?.revenue) -
        getNumericAmount(data?.totalReceivedAmount ?? data?.receivedAmount),
      cellRenderer: (params) => `INR ${inrFormat(params.value || 0)}`,
    },
    {
      headerName: "Rent Status",
      field: "rentStatus",
     flex:2,
     pinned: "right",
      cellStyle: {
        display: "flex",
        alignItems: "center",
        justifyContent: "flex-start",
        paddingLeft: "12px",
        paddingRight: "12px",
      },
      cellRenderer: (params) => <StatusChip status={params.value} />,
    },
    {
      headerName: "Action",
      field: "actions",
      pinned: "right",
      width: 100,
      minWidth: 90,
      sortable: false,
      filter: false,
      cellStyle: {
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        paddingLeft: "8px",
        paddingRight: "8px",
      },
      cellRenderer: ({ data }) => (
        <IconButton
          size="small"
          onClick={() => setViewRow(data)}
          aria-label="View invoice"
        >
          <MdOutlineRemoveRedEye size={18} />
        </IconButton>
      ),
    },
  ];

  const billingTableColumns = [
    {
      headerName: "Sr No",
      field: "srNo",
      width: 80,
      minWidth: 80,
    },
    {
      headerName: "Client Name",
      field: "clientName",
      width: 350,
      minWidth: 220,
    },
    {
      headerName: "Document Type",
      field: "documentType",
      valueFormatter: ({ value }) => value || "-",
    },
    {
      headerName: "Channel",
      field: "channel",
    },
    {
      headerName: "Client Type",
      field: "billingFrequency",
    },
    {
      headerName: "Revenue (INR)",
      field: "revenue",
      cellRenderer: (params) => inrFormat(params.value || 0),
    },
    {
      headerName: "No. of Desks",
      field: "noOfDesks",
    },
    {
      headerName: "Open Desk Rate",
      field: "deskRate",
      cellRenderer: (params) => `INR ${inrFormat(params.value || 0)}`,
    },
    {
      headerName: "Total Received Amount",
      field: "totalReceivedAmount",
      valueGetter: ({ data }) =>
        getNumericAmount(data?.totalReceivedAmount ?? data?.receivedAmount),
      cellRenderer: (params) =>
        isBeforeUploadLogicStart(
          params.data?.rentDate ||
            params.data?.invoiceUploadedAt ||
            params.data?.createdAt,
        )
          ? "-"
          : `INR ${inrFormat(params.value || 0)}`,
    },
    {
      headerName: "Received Amount",
      field: "receivedAmount",
      cellRenderer: (params) =>
        isBeforeUploadLogicStart(
          params.data?.rentDate ||
            params.data?.invoiceUploadedAt ||
            params.data?.createdAt,
        )
          ? "-"
          : `INR ${inrFormat(params.value || 0)}`,
    },
    {
      headerName: "Remaining Amount",
      field: "remainingAmount",
      valueGetter: ({ data }) =>
        getNumericAmount(data?.revenue) -
        getNumericAmount(data?.totalReceivedAmount ?? data?.receivedAmount),
      cellRenderer: (params) =>
        isBeforeUploadLogicStart(
          params.data?.rentDate ||
            params.data?.invoiceUploadedAt ||
            params.data?.createdAt,
        )
          ? "-"
          : `INR ${inrFormat(params.value || 0)}`,
    },
    {
      headerName: "Total Term",
      field: "totalTerm",
    },
    {
      headerName: "Rent Date",
      field: "rentDate",
    },
    {
      headerName: "Past Due Date",
      field: "pastDueDate",
    },
    {
      headerName: "Annual Increment (%)",
      field: "annualIncrement",
    },
    {
      headerName: "Next Increment Date",
      field: "nextIncrementDate",
    },
    {
      headerName: "Invoice Link",
      field: "invoiceLink",
      pinned: "right",
      flex:1,
      headerClass: "vo-right-pinned-header",
      cellClass: "vo-right-pinned-cell",
      cellStyle: {
        paddingLeft: "16px",
        paddingRight: "16px",
      },
      cellRenderer: ({ value }) =>
        value ? (
          <a
            href={value}
            target="_blank"
            rel="noreferrer"
            className="text-primary underline"
          >
            View PDF
          </a>
        ) : (
          "-"
        ),
    },
    {
      headerName: "Invoice Upload Date",
      field: "invoiceUploadedAt",
      pinned: "right",
      flex:1,
      headerClass: "vo-right-pinned-header",
      cellClass: "vo-right-pinned-cell",
      cellStyle: {
        paddingLeft: "16px",
        paddingRight: "16px",
      },
      valueFormatter: ({ value }) =>
        value ? dayjs(value).format("DD-MM-YYYY") : "-",
    },
    {
      headerName: "Rent Status",
      field: "rentStatus",
      pinned: "right",
      flex:1,
      headerClass: "vo-right-pinned-header",
      cellClass: "vo-right-pinned-cell",
      cellStyle: {
        paddingLeft: "16px",
        paddingRight: "16px",
      },
      cellRenderer: (params) => <StatusChip status={params.value} />,
    },
    {
      headerName: "Action",
      field: "actions",
      pinned: "right",
      flex:1,
      headerClass: "vo-right-pinned-header",
      cellClass: "vo-right-pinned-cell",
      cellStyle: {
        paddingLeft: "16px",
        paddingRight: "16px",
      },
      sortable: false,
      filter: false,
      cellRenderer: ({ data }) => (
        <div className="flex items-center">
          <IconButton
            size="small"
            onClick={() => setViewRow(data)}
            aria-label="View invoice"
          >
            <MdOutlineRemoveRedEye size={18} />
          </IconButton>

          <ThreeDotMenu
            rowId={data._id}
            menuItems={[
              {
                label: "Edit",
                onClick: () => openEdit(data),
              },
            ]}
          />
        </div>
      ),
    },
  ];

  const getVisibleBillingColumns = ({ filteredData }) => {
    const hasCurrentOrFutureRows = filteredData.some((item) =>
      !isBeforeUploadLogicStart(
        item.rentDate || item.invoiceUploadedAt || item.createdAt,
      ),
    );

    if (hasCurrentOrFutureRows) return billingTableColumns;

    const hiddenFields = new Set([
      "totalReceivedAmount",
      "receivedAmount",
      "remainingAmount",
      "deskRate",
    ]);

    return billingTableColumns.filter((column) => !hiddenFields.has(column.field));
  };

  const getVisibleRevenueColumns = ({ filteredData }) => {
    const hasCurrentOrFutureRows = filteredData.some((item) =>
      !isBeforeUploadLogicStart(
        item.rentDate || item.invoiceUploadedAt || item.createdAt,
      ),
    );

    if (hasCurrentOrFutureRows) return revenueTableColumns;

    const hiddenFields = new Set([
      "deskRate",
    ]);

    return revenueTableColumns.filter((column) => !hiddenFields.has(column.field));
  };

  const options = useMemo(() => {
    if (!dashboardProjectionMode) {
      return {
        dataLabels: {
          enabled: true,
          formatter: (val) =>
            Number(val / amountScale.divisor).toLocaleString("en-IN", {
              maximumFractionDigits: 2,
            }),
          style: {
            fontSize: "10px",
            fontWeight: "bold",
            colors: ["#000"],
          },
          offsetY: -22,
        },
        yaxis: {
          min: 0,
          title: {
            text: amountScale.title,
          },
          labels: {
            formatter: (val) =>
              Number(val / amountScale.divisor).toLocaleString("en-IN", {
                maximumFractionDigits: 2,
              }),
          },
        },
        tooltip: {
          enabled: true,
          custom: ({ series, seriesIndex, dataPointIndex, w }) => {
            const label =
              w?.globals?.categoryLabels?.[dataPointIndex] ||
              w?.config?.xaxis?.categories?.[dataPointIndex] ||
              "";
            const seriesName =
              w?.globals?.seriesNames?.[seriesIndex] || "Virtual Office";
            const value = series?.[seriesIndex]?.[dataPointIndex] || 0;
            const color = w?.globals?.colors?.[seriesIndex] || "#11daf5";

            return `
            <div style="min-width: 160px; background: #ffffff; border-radius: 8px; overflow: hidden; box-shadow: 0 4px 14px rgba(15, 23, 42, 0.18); border: 1px solid #e5e7eb;">
              <div style="background: #eef2f6; color: #1f2937; font-size: 12px; padding: 8px 12px; border-bottom: 1px solid #dbe1e8;">
                ${label}
              </div>
              <div style="display: flex; align-items: center; gap: 8px; padding: 10px 12px; font-size: 12px; color: #111827;">
                <span style="width: 12px; height: 12px; border-radius: 999px; background: ${color}; display: inline-block;"></span>
                <span>${seriesName}:</span>
                <span style="font-weight: 700;">INR ${inrFormat(value)}</span>
              </div>
            </div>
          `;
          },
          y: {
            formatter: (val) => `INR ${val.toLocaleString()}`,
          },
        },
        plotOptions: {
          bar: {
            columnWidth: "40%",
            borderRadius: 5,
            dataLabels: {
              position: "top",
            },
          },
        },
        colors: ["#11daf5"],
      };
    }

    return {
      dataLabels: {
        enabled: true,
        formatter: (val) =>
          Number(val / dashboardAmountScale.divisor).toLocaleString("en-IN", {
            maximumFractionDigits: 2,
          }),
        style: {
          fontSize: "10px",
          fontWeight: "bold",
          colors: ["#1E3D73"],
        },
        offsetY: -22,
      },
      yaxis: {
        min: 0,
        max: dashboardAxisScale.max,
        tickAmount: dashboardAxisScale.tickAmount,
        forceNiceScale: false,
        title: {
          text: dashboardAmountScale.title,
          style: { color: "#1E3D73" },
        },
        labels: {
          style: { colors: "#1E3D73" },
          formatter: (val) =>
            Number(val / dashboardAmountScale.divisor).toLocaleString(
              "en-IN",
              { maximumFractionDigits: 2 },
            ),
        },
      },
      xaxis: {
        labels: {
          style: {
            colors: "#1E3D73",
          },
        },
      },
      tooltip: {
        enabled: true,
        custom: ({ series, seriesIndex, dataPointIndex, w }) => {
          const label =
            w?.globals?.categoryLabels?.[dataPointIndex] ||
            w?.config?.xaxis?.categories?.[dataPointIndex] ||
            "";
          const seriesName =
            w?.globals?.seriesNames?.[seriesIndex] || "Virtual Office";
          const value = series?.[seriesIndex]?.[dataPointIndex] || 0;
          const color = w?.globals?.colors?.[seriesIndex] || "#11daf5";

          const revenueLabel =
            seriesName === "Balance KRA Target"
              ? "Projected Revenue"
              : "Booked Revenue";

          return `
          <div style="min-width: 160px; background: #ffffff; border-radius: 8px; overflow: hidden; box-shadow: 0 4px 14px rgba(15, 23, 42, 0.18); border: 1px solid #e5e7eb;">
            <div style="background: #eef2f6; color: #1f2937; font-size: 12px; padding: 8px 12px; border-bottom: 1px solid #dbe1e8;">
              ${label}
            </div>
            <div style="display: flex; align-items: center; gap: 8px; padding: 10px 12px; font-size: 12px; color: #111827;">
              <span style="width: 12px; height: 12px; border-radius: 999px; background: ${color}; display: inline-block;"></span>
              <span>${revenueLabel}:</span>
              <span style="font-weight: 700;">₹ ${inrFormat(value)}</span>
            </div>
            <div style="display: flex; align-items: center; gap: 8px; padding: 0 12px 10px; font-size: 12px; color: #111827;">
              <span aria-hidden="true">&#128101;</span>
              <span>Virtual Office Client:</span>
              <span style="font-weight: 700;">${dashboardMonthlyClientCounts[dataPointIndex] || 0}</span>
            </div>
          </div>
        `;
        },
        y: {
          formatter: (val) => `INR ${val.toLocaleString()}`,
        },
      },
      plotOptions: {
        bar: {
          columnWidth: "40%",
          borderRadius: 5,
          dataLabels: {
            position: "top",
          },
        },
      },
      legend: {
        labels: {
          colors: "#1E3D73",
        },
      },
      colors: ["#3cb37180", "#787878"],
    };
  }, [
    amountScale,
    dashboardAmountScale,
    dashboardAxisScale,
    dashboardMonthlyClientCounts,
    dashboardProjectionMode,
  ]);

  const revenueChart = !isLoadingVirtualOfficeRevenue ? (
        <FyBarGraph
          key={
            dashboardProjectionMode
              ? "virtual-office-dashboard-revenues"
              : "virtual-office-revenues-v2"
          }
          chartId={
            dashboardProjectionMode
              ? "virtual-office-dashboard-revenues"
              : "virtual-office-revenues-v2"
          }
          graphTitle={
            dashboardProjectionMode
              ? (
                  <span className="inline-flex items-baseline gap-2 whitespace-nowrap leading-none text-[#1E3D73]">
                    <BiznestHeaderLogo />
                    <span className="inline-flex items-baseline leading-none">
                      {`VIRTUAL OFFICE REVENUES - ${selectedFY}`}
                    </span>
                  </span>
                )
              : useTaxableAmountForGraph
              ? "ANNUAL MONTHLY VIRTUAL OFFICE TAXABLE AMOUNT"
              : "ANNUAL MONTHLY VIRTUAL OFFICE REVENUES"
          }
          data={dashboardProjectionMode ? dashboardGraphData : graphData}
          dateKey="graphDate"
          valueKey="reportingAmount"
          chartOptions={options}
          selectedFY={selectedFY}
          onSelectedFYChange={setSelectedFY}
          disableHoverCrosshair
          totalHeaderChip={isSalesMixBagRevenue && !dashboardProjectionMode}
          hideYearNavigation={dashboardProjectionMode}
          borderColor={dashboardProjectionMode ? "#1E3D73" : isSalesMixBagRevenue ? "#e5ebf3" : undefined}
          bodyBorderColor={dashboardProjectionMode ? "#9FB2CF" : isSalesMixBagRevenue ? "#e5ebf3" : undefined}
          headerStyle={isSalesMixBagRevenue && !dashboardProjectionMode ? {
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
          } : undefined}
          bodyStyle={isSalesMixBagRevenue && !dashboardProjectionMode ? { border: 0, borderTop: 0, borderRadius: 0 } : undefined}
          containerStyle={isSalesMixBagRevenue && !dashboardProjectionMode ? {
            boxSizing: "border-box",
            padding: "12px",
            border: "1px solid #e5e7eb",
            borderRadius: "16px",
            background: "#fff",
            boxShadow: "0 3px 10px rgba(30, 61, 115, 0.09)",
          } : undefined}
          headerRightContent={
            dashboardProjectionMode ? (
              <div className="flex items-center justify-center gap-2 rounded-lg border border-[#aec6fb] bg-[#dbe4ff] px-3 py-2 text-body font-pmedium uppercase text-[#274784]">
                <span>Projection:</span>
                <span>
                  {inrFormat(
                    dashboardGraphSummary.income +
                      dashboardGraphSummary.projected,
                  )}
                </span>
              </div>
            ) : undefined
          }
        />
      ) : (
        <SalesDashboardPageSkeleton chartTitle={dashboardProjectionMode ? "VIRTUAL OFFICE REVENUES" : "ANNUAL MONTHLY VIRTUAL OFFICE REVENUES"} />
      );

  if (graphOnly) {
    return <div className="flex flex-col gap-4">{revenueChart}</div>;
  }

  return (
    <div className="flex flex-col gap-4">
      {showInvoiceProjections && !isLoadingVirtualOfficeRevenue && (
        <InvoiceStatusChart
          permission={PERMISSIONS.FINANCE_BILLING_VIRTUAL_OFFICE_PAID_UNPAID_GRAPH.value}
          records={visibleTableData}
          dateKey="rentDate"
          amountKey="reportingAmount"
        />
      )}
      {showChart && revenueChart}

      {!isLoadingVirtualOfficeRevenue ? (
        <WidgetTable
          standardTableStyle={isSalesMixBagRevenue || showInvoiceProjections}
          searchAlignment={isSalesMixBagRevenue ? "left" : undefined}
          exportButtonVariant={isSalesMixBagRevenue ? "light" : undefined}
          rowHeight={isSalesMixBagRevenue ? 46 : 50}
          titleDivider={isSalesMixBagRevenue}
          titleClassName={isSalesMixBagRevenue ? "!text-title" : ""}
          centerDateControls={isSalesMixBagRevenue || showInvoiceProjections}
          tableContainerClassName={
            isSalesMixBagRevenue ? "sales-mix-bag-revenue-table" : ""
          }
          toolbarTabs={showInvoiceProjections ? VIRTUAL_OFFICE_INVOICE_FILTERS : []}
          activeToolbarTab={invoiceStatusFilter}
          onToolbarTabChange={setInvoiceStatusFilter}
          tableTitle={
            showInvoiceProjections
              ? "Virtual Office Revenue Client Invoicing"
              : "Monthly Revenue with Client Details"
          }
          data={filteredVisibleTableData}
          totalKey="reportingAmount"
          exportData
          dateColumn={"rentDate"}
          titleAmountOverride=""
          titleAmountGreen={({ filteredData }) =>
            `INR ${inrFormat(
              filteredData.reduce((sum, item) => {
                if (item.normalizedStatus !== "paid") return sum;
                return sum + getReportingAmount(item);
              }, 0),
            )}`
          }
          titleAmountRed={({ filteredData }) =>
            `INR ${inrFormat(
              filteredData.reduce((sum, item) => {
                if (item.normalizedStatus !== "unpaid") return sum;
                return sum + getReportingAmount(item);
              }, 0),
            )}`
          }
          titleAmountTotal={({ filteredData }) =>
            `INR ${inrFormat(
              filteredData.reduce(
                (sum, item) => sum + getReportingAmount(item),
                0,
              ),
            )}`
          }
          greenTitle="Paid"
          redTitle="Unpaid"
          totalTitle="Total"
          summaryChipVariant="ticket"
          preserveCurrentMonthRange={showInvoiceProjections}
          showCalendarWhenEmpty
          headerActions={
            showInvoiceProjections ? (
              <PrimaryButton
                title="Add Virtual"
                icon={MdAdd}
                iconSize={22}
                variant="toolbar"
                handleSubmit={openAdd}
              />
            ) : null
          }
          columns={
            showInvoiceProjections ? billingTableColumns : revenueTableColumns
          }
          getVisibleColumns={
            showInvoiceProjections
              ? getVisibleBillingColumns
              : getVisibleRevenueColumns
          }
        />
      ) : (
        <SalesDashboardPageSkeleton tableTitle={showInvoiceProjections ? "Virtual Office Revenue Client Invoicing" : "Monthly Revenue with Client Details"} columns={showInvoiceProjections ? billingTableColumns : revenueTableColumns} />
      )}
      {addRow && (
        <CommonManageModal
          open
          title="Add Virtual"
          onClose={() => setAddRow(false)}
          mode="edit"
          headerIcon={MdReceiptLong}
          sectionIcon={MdReceiptLong}
          formSectionTitle="Virtual Office Invoice Information"
          formId="add-virtual-office-invoice-form"
          submitLabel="Add Virtual"
          submitIcon={MdAdd}
          submitDisabled={isAddingVirtualInvoice}
          submitLoading={isAddingVirtualInvoice}
          onReset={openAdd}
          editWidthClass="w-[min(94vw,650px)]"
          editMaxWidth={650}
          footerAlignWithContent
        >
          <form
            id="add-virtual-office-invoice-form"
            onSubmit={handleAddSubmit((values) => {
              if (isAddMonthlyReceivedAmountLocked) {
                toast.error(monthlyPaidMessage);
                return;
              }
              if (isAddReceivedAmountLocked && addNextIncrementDate.isValid()) {
                toast.error(
                  "Client has already paid and will be available from the next increment date",
                );
                return;
              }
              addVirtualInvoice(values);
            })}
            className="grid grid-cols-1 gap-4 md:grid-cols-2"
          >
            <div className="md:col-span-2">
              <Controller
                name="documentType"
                control={addControl}
                rules={{ required: "Select a document type" }}
                render={({ field, fieldState }) => (
                  <TextField
                    {...field}
                    select
                    label="Document Type"
                    size="small"
                    fullWidth
                    error={!!fieldState.error}
                    helperText={fieldState.error?.message}
                  >
                    <MenuItem value="">Select Document Type</MenuItem>
                    <MenuItem value="Invoice">Invoice</MenuItem>
                    <MenuItem value="Credit Note">Credit Note</MenuItem>
                  </TextField>
                )}
              />
            </div>
            <Controller
              name="client"
              control={addControl}
              rules={{ required: "Select a client" }}
              render={({ field, fieldState }) => (
                <TextField
                  {...field}
                  select
                  label="Select Client"
                  size="small"
                  fullWidth
                  error={!!fieldState.error}
                  helperText={fieldState.error?.message}
                  onChange={handleAddClientChange}
                >
                  {activeVirtualOfficeClients.map((client) => (
                    <MenuItem key={client._id} value={client._id}>
                      {client.clientName}
                    </MenuItem>
                  ))}
                </TextField>
              )}
            />
            <Controller
              name="clientName"
              control={addControl}
              render={({ field }) => (
                <TextField {...field} label="Client Name" size="small" fullWidth />
              )}
            />

            {[
              ["clientInvoiceName", "Client Invoice Name", selectedAddClient?.clientName],
              ["totalTerm", "Total Term", selectedAddClient?.totalTerm || 0],
              ["source", "Source", selectedAddClient?.source],
              ["channel", "Channel", selectedAddClient?.channel],
              ["noOfDesks", "No. of Desks", addTotalDesks],
              ["deskRate", "Open Desk Rate", addDeskRate],
              ["securityDeposit", "Security Deposit", selectedAddClient?.securityDeposit],
              ["annualIncrement", "Annual Increment (%)", selectedAddClient?.annualIncrement || 0],
            ].map(([name, label, value]) => (
              <TextField
                key={name}
                value={value ?? ""}
                label={label}
                size="small"
                fullWidth
                disabled
              />
            ))}

            {[
              ["nextIncrementDate", "Next Increment Date", selectedAddClient?.nextIncrementDate],
              ["pastDueDate", "Past Due Date", selectedAddClient?.pastDueDate],
            ].map(([name, label, value]) => (
              <TextField
                key={name}
                value={value ? dayjs(value).format("DD-MM-YYYY") : ""}
                label={label}
                size="small"
                fullWidth
                disabled
              />
            ))}
            <Controller
              name="invoiceUploadedAt"
              control={addControl}
              render={({ field }) => (
                <DatePicker
                  {...field}
                  value={field.value ?? null}
                  label="Invoice Upload Date"
                  format="DD-MM-YYYY"
                  maxDate={dayjs()}
                  onChange={(dateValue) => field.onChange(dateValue)}
                  slotProps={{ textField: { size: "small", fullWidth: true } }}
                />
              )}
            />
            <Controller
              name="rentDate"
              control={addControl}
              render={({ field }) => (
                <DatePicker
                  {...field}
                  value={field.value ?? null}
                  label="Rent Date"
                  format="DD-MM-YYYY"
                  maxDate={dayjs()}
                  onChange={(dateValue) => field.onChange(dateValue)}
                  slotProps={{ textField: { size: "small", fullWidth: true } }}
                />
              )}
            />
            <div
              className={`md:col-span-2 grid grid-cols-1 gap-4 ${
                addPaymentState.previousTotalAmount > 0
                  ? "md:grid-cols-5"
                  : "md:grid-cols-4"
              }`}
            >
              <Controller
                name="receivedAmount"
                control={addControl}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label="Received Amount"
                    type="number"
                    size="small"
                    inputProps={{ min: 0 }}
                    fullWidth
                    disabled={isAddReceivedAmountLocked || isAddMonthlyReceivedAmountLocked}
                    helperText={
                      isAddMonthlyReceivedAmountLocked
                        ? monthlyPaidMessage
                        : isAddReceivedAmountLocked
                        ? addNextIncrementDate.isValid()
                          ? `Available From ${addNextIncrementDate.format("DD-MM-YYYY")}`
                          : "Available From Next Increment Date"
                        : undefined
                    }
                    FormHelperTextProps={{
                      sx: {
                        color: "#16a34a !important",
                        whiteSpace: "nowrap",
                        fontSize: "0.72rem",
                        marginLeft: 0,
                        "&.Mui-disabled": { color: "#16a34a !important" },
                      },
                    }}
                    sx={{
                      "& .MuiFormHelperText-root": {
                        color: "#16a34a !important",
                      },
                    }}
                  />
                )}
              />
              <TextField
                value={formatBillingNumber(addRemainingAmount)}
                label="Remaining Amount"
                type="number"
                size="small"
                fullWidth
                disabled
              />
              <TextField
                value={formatBillingNumber(addTotalReceivedAmount)}
                label="Total Received Amount"
                type="number"
                size="small"
                fullWidth
                disabled
              />
              {addPaymentState.previousTotalAmount > 0 && (
                <TextField
                  value={formatBillingNumber(addPaymentState.previousTotalAmount)}
                  label="Previous Total Amount"
                  type="number"
                  size="small"
                  fullWidth
                  disabled
                />
              )}
              <TextField
                value={formatBillingNumber(addRevenue)}
                label="Revenue"
                type="number"
                size="small"
                fullWidth
                disabled
              />
            </div>
            <Controller
              name="billingFrequency"
              control={addControl}
              defaultValue="Yearly"
              render={({ field }) => (
                <TextField
                  {...field}
                  select
                  label="Billing Frequency"
                  size="small"
                  fullWidth
                  disabled
                >
                  <MenuItem value="Monthly">Monthly</MenuItem>
                  <MenuItem value="Yearly">Yearly</MenuItem>
                </TextField>
              )}
            />
            <Controller
              name="rentStatus"
              control={addControl}
              render={({ field }) => (
                <TextField {...field} select label="Paid/Rent Status" size="small" fullWidth>
                  <MenuItem value="Paid">Paid</MenuItem>
                  <MenuItem value="Unpaid">Unpaid</MenuItem>
                </TextField>
              )}
            />
            <Controller
              name="invoiceFile"
              control={addControl}
              render={({ field }) => (
                <div className="md:col-span-2">
                  <UploadFileInput
                    value={field.value}
                    onChange={field.onChange}
                    allowedExtensions={["pdf", "doc", "docx"]}
                  />
                </div>
              )}
            />
          </form>
        </CommonManageModal>
      )}
      {viewRow && (
        <CommonManageModal
          open
          onClose={() => setViewRow(null)}
          title="Invoice Details"
          mode="view"
          headerIcon={MdReceiptLong}
          viewWidthClass="w-[min(94vw,650px)]"
          viewHeightClass="h-auto max-h-[90vh]"
        >
          <div className="flex flex-col gap-4">
            <FormSection
              title="Client Information"
              icon={MdBusiness}
              fullWidth
              bodyClassName="!block !p-4"
            >
              <div className="flex flex-col gap-2">
                <DetalisFormatted title="Client Name" detail={viewRow.clientName || "-"} />
                <DetalisFormatted title="Document Type" detail={viewRow.documentType || "-"} />
                <DetalisFormatted
                  title="Client Invoice Name"
                  detail={viewRow.clientInvoiceName || viewRow.clientName || "-"}
                />
                <DetalisFormatted title="Channel" detail={viewRow.channel || "-"} />
              </div>
            </FormSection>

            <FormSection
              title="Financial Information"
              icon={MdPayments}
              fullWidth
              bodyClassName="!block !p-4"
            >
              <div className="flex flex-col gap-2">
                <DetalisFormatted
                  title="No. of Desks"
                  detail={viewRow.noOfDesks ?? "-"}
                />
                <DetalisFormatted
                  title="Open Desk Rate(Current)"
                  detail={`INR ${inrFormat(getNumericAmount(viewRow.deskRate))}`}
                />
                <DetalisFormatted
                  title="Revenue"
                  detail={`INR ${inrFormat(getNumericAmount(viewRow.revenue))}`}
                />
                {!isBeforeUploadLogicStart(
                    viewRow.rentDate ||
                      viewRow.invoiceUploadedAt ||
                      viewRow.createdAt,
                  ) && (
                    <>
                      <DetalisFormatted
                        title="Received Amount"
                        detail={`INR ${inrFormat(getNumericAmount(viewRow.receivedAmount))}`}
                      />
                      <DetalisFormatted
                        title="Total Received Amount"
                        detail={`INR ${inrFormat(
                          getNumericAmount(
                            viewRow.totalReceivedAmount ?? viewRow.receivedAmount,
                          ),
                        )}`}
                      />
                      <DetalisFormatted
                        title="Previous Total Amount"
                        detail={`INR ${inrFormat(viewPreviousTotalAmount)}`}
                      />
                      <DetalisFormatted
                        title="Remaining Amount"
                        detail={`INR ${inrFormat(
                          getNumericAmount(viewRow.revenue) -
                            getNumericAmount(
                              viewRow.totalReceivedAmount ?? viewRow.receivedAmount,
                            ),
                        )}`}
                      />
                    </>
                  )}
                <DetalisFormatted
                  title="Annual Increment (%)"
                  detail={
                    viewRow.annualIncrement !== undefined &&
                    viewRow.annualIncrement !== null &&
                    viewRow.annualIncrement !== ""
                      ? `${viewRow.annualIncrement}%`
                      : "-"
                  }
                />
              </div>
            </FormSection>

            <FormSection
              title="Rental Terms"
              icon={MdDateRange}
              fullWidth
              bodyClassName="!block !p-4"
            >
              <div className="flex flex-col gap-2">
                <DetalisFormatted
                  title="Security Deposit"
                  detail={viewRow.securityDeposit ?? viewRow.client?.securityDeposit ?? "-"}
                />
                <DetalisFormatted
                  title="Billing Frequency"
                  detail={viewRow.billingFrequency || viewRow.client?.billingFrequency || "-"}
                />
                <DetalisFormatted
                  title="Rent Date"
                  detail={
                    viewRow.rentDate
                      ? dayjs(viewRow.rentDate).format("DD-MM-YYYY")
                      : "-"
                  }
                />
                <DetalisFormatted
                  title="Paid/Rent Status"
                  detail={viewRow.rentStatus || "-"}
                />
                <DetalisFormatted
                  title="Total Term"
                  detail={viewRow.totalTerm ?? "-"}
                />
                <DetalisFormatted
                  title="Next Increment Date"
                  detail={
                    viewRow.nextIncrementDate
                      ? dayjs(viewRow.nextIncrementDate).format("DD-MM-YYYY")
                      : "-"
                  }
                />
                <DetalisFormatted
                  title="Past Due Date"
                  detail={
                    viewRow.pastDueDate
                      ? dayjs(viewRow.pastDueDate).format("DD-MM-YYYY")
                      : "-"
                  }
                />
              </div>
            </FormSection>

            <FormSection
              title="Finance Invoice Details"
              icon={MdReceiptLong}
              fullWidth
              bodyClassName="!block !p-4"
            >
              <div className="flex flex-col gap-2">
                <DetalisFormatted
                  title="Invoice Link"
                  detail={
                    viewRow.invoiceLink ? (
                      <a
                        href={viewRow.invoiceLink}
                        target="_blank"
                        rel="noreferrer"
                        className="text-primary underline"
                      >
                        View PDF
                      </a>
                    ) : (
                      "-"
                    )
                  }
                />
                <DetalisFormatted
                  title="Invoice Uploaded Date"
                  detail={
                    viewRow.invoiceUploadedAt
                      ? dayjs(viewRow.invoiceUploadedAt).format("DD-MM-YYYY")
                      : "-"
                  }
                />
                <DetalisFormatted
                  title="Invoice Uploaded by"
                  detail={
                    viewRow.invoiceUploadedByName ||
                    getUserDisplayName(viewRow.invoiceUploadedBy) ||
                    "-"
                  }
                />
              </div>
            </FormSection>
          </div>
        </CommonManageModal>
)}

{editRow && (
  <CommonManageModal
    open
    title="Edit Invoice"
    onClose={() => setEditRow(null)}
    mode="edit"
    headerIcon={MdReceiptLong}
    sectionIcon={MdReceiptLong}
    formSectionTitle="Virtual Office Invoice Information"
    formId="edit-virtual-office-invoice-form"
    submitLabel="Update Invoice"
    submitIcon={MdSave}
    submitDisabled={isPending}
    submitLoading={isPending}
    onReset={() => openEdit(editRow)}
    editWidthClass="w-[min(94vw,650px)]"
    editMaxWidth={650}
    footerAlignWithContent
  >
    <form
      id="edit-virtual-office-invoice-form"
      onSubmit={handleSubmit(saveInvoice)}
      className="grid grid-cols-1 gap-4 md:grid-cols-2"
    >
      <div className="md:col-span-2">
        <Controller
          name="documentType"
          control={control}
          rules={{ required: "Select a document type" }}
          render={({ field, fieldState }) => (
            <TextField
              {...field}
              select
              label="Document Type"
              size="small"
              fullWidth
              error={!!fieldState.error}
              helperText={fieldState.error?.message}
            >
              <MenuItem value="">Select Document Type</MenuItem>
              <MenuItem value="Invoice">Invoice</MenuItem>
              <MenuItem value="Credit Note">Credit Note</MenuItem>
            </TextField>
          )}
        />
      </div>
      <Controller
        name="client"
        control={control}
        render={({ field }) => (
          <TextField
            {...field}
            select
            label="Select Client"
            size="small"
            fullWidth
            disabled
          >
            {virtualOfficeClients.map((client) => (
              <MenuItem key={client._id} value={client._id}>
                {client.clientName}
              </MenuItem>
            ))}
          </TextField>
        )}
      />

      {[
        ["clientName", "Client Name", "text"],
        ["clientInvoiceName", "Client Invoice Name", "text"],
        ["channel", "Channel", "text"],
        ["noOfDesks", "No. of Desks", "number"],
        ["deskRate", "Open Desk Rate", "number"],
      //  ["revenue", "Revenue", "number"],
        ].map(([name, label, type]) => (
        <Controller
          key={name}
          name={name}
          control={control}
          render={({ field }) => (
            <TextField
              {...field}
              type={type}
              label={label}
              size="small"
              fullWidth
              disabled
            />
          )}
        />
      ))}

      {[
        ["totalTerm", "Total Term", "number"],
        ["annualIncrement", "Annual Increment (%)", "number"],
      ].map(([name, label, type]) => (
        <Controller
          key={name}
          name={name}
          control={control}
          render={({ field }) => (
            <TextField
              {...field}
              type={type}
              label={label}
              size="small"
              fullWidth
              disabled
            />
          )}
        />
      ))}

      <Controller
        name="nextIncrementDate"
        control={control}
        render={({ field }) => (
          <DatePicker
            {...field}
            value={field.value ?? null}
            label="Next Increment Date"
            format="DD-MM-YYYY"
            disabled
            slotProps={{
              textField: {
                size: "small",
                fullWidth: true,
                disabled: true,
              },
            }}
          />
        )}
      />

      <Controller
        name="securityDeposit"
        control={control}
        render={({ field }) => (
          <TextField
            {...field}
            type="number"
            label="Security Deposit"
            size="small"
            fullWidth
            disabled
          />
        )}
      />

      {[
        ["pastDueDate", "Past Due Date"],
        ["rentDate", "Rent Date"],
      ].map(([name, label]) => (
        <Controller
          key={name}
          name={name}
          control={control}
          render={({ field }) => (
            <DatePicker
              {...field}
              value={field.value ?? null}
              label={label}
              format="DD-MM-YYYY"
              disabled={name !== "rentDate"}
              maxDate={name === "rentDate" ? dayjs() : undefined}
              slotProps={{
                textField: {
                  size: "small",
                  fullWidth: true,
                  disabled: name !== "rentDate",
                },
              }}
            />
          )}
        />
      ))}

      <div className="md:col-span-2">
        <Controller
          name="invoiceUploadedAt"
          control={control}
          render={({ field }) => (
            <DatePicker
              {...field}
              value={field.value ?? null}
              label="Invoice Upload Date"
              format="DD-MM-YYYY"
              maxDate={dayjs()}
              slotProps={{
                textField: {
                  size: "small",
                  fullWidth: true,
                },
              }}
            />
          )}
        />
      </div>

      <div
        className={`md:col-span-2 grid grid-cols-1 gap-4 ${
          editPreviousTotalAmount > 0 ? "md:grid-cols-5" : "md:grid-cols-4"
        }`}
      >
        <Controller
          name="receivedAmount"
          control={control}
          render={({ field }) => (
            <TextField
              {...field}
              type="number"
              label="Received Amount"
              size="small"
              inputProps={{ min: 0 }}
              fullWidth
            />
          )}
        />
        <TextField
          value={formatBillingNumber(editRemainingAmount)}
          type="number"
          label="Remaining Amount"
          size="small"
          fullWidth
          disabled
        />
        <TextField
          value={formatBillingNumber(editTotalReceivedAmount)}
          type="number"
          label="Total Received Amount"
          size="small"
          fullWidth
          disabled
        />
        {editPreviousTotalAmount > 0 && (
        <TextField
          value={formatBillingNumber(editPreviousTotalAmount)}
          type="number"
            label="Previous Total Amount"
            size="small"
            fullWidth
            disabled
          />
        )}
        <Controller
          name="revenue"
          control={control}
          render={({ field }) => (
            <TextField
              {...field}
              type="number"
              label="Revenue"
              size="small"
              fullWidth
              disabled
            />
          )}
        />
      </div>

      <Controller
        name="billingFrequency"
        control={control}
        render={({ field }) => (
          <TextField
            {...field}
            select
            label="Billing Frequency"
            size="small"
            fullWidth
           // disabled
          >
            <MenuItem value="Monthly">Monthly</MenuItem>
            <MenuItem value="Yearly">Yearly</MenuItem>
          </TextField>
        )}
      />

      <Controller
        name="rentStatus"
        control={control}
        render={({ field }) => (
          <TextField
            {...field}
            select
            label="Paid/Rent Status"
            size="small"
            fullWidth
          >
            <MenuItem value="Paid">
              Paid
            </MenuItem>

            <MenuItem value="Unpaid">
              Unpaid
            </MenuItem>
          </TextField>
        )}
      />

      <Controller
        name="invoiceFile"
        control={control}
        render={({ field }) => (
          <div className="md:col-span-2">
            <UploadFileInput
              value={field.value}
              onChange={field.onChange}
              allowedExtensions={[
                "pdf",
                "doc",
                "docx",
              ]}
            />
          </div>
        )}
      />

    </form>
  </CommonManageModal>
)}
    </div>
  );
};

export default VirtualOffice;
