import {
  IconButton,
  MenuItem,
  TextField,
} from "@mui/material";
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
import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import useBillingBuildingFilter from "../../../hooks/useBillingBuildingFilter";
import { Controller, useForm } from "react-hook-form";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import dayjs from "dayjs";
import { inrFormat } from "../../../utils/currencyFormat";
import { useQuery } from "@tanstack/react-query";
import useAxiosPrivate from "../../../hooks/useAxiosPrivate";
import useUserPermissions from "../../../hooks/useUserPermissions";
import { PERMISSIONS } from "../../../constants/permissions";
import WidgetTable from "../../../components/Tables/WidgetTable";
import StatusChip from "../../../components/StatusChip";
import FyBarGraph from "../../../components/graphs/FyBarGraph";
import InvoiceBarChart from "../../../components/graphs/InvoiceBarChart";
import DetalisFormatted from "../../../components/DetalisFormatted";
import UploadFileInput from "../../../components/UploadFileInput";
import PrimaryButton from "../../../components/PrimaryButton";
import ThreeDotMenu from "../../../components/ThreeDotMenu";
import { queryClient } from "../../../main";
import CommonManageModal from "../../../components/Forms/CommonManageModal";
import { FormSection } from "../../../components/Forms/FormLayout";

const getNormalizedRentStatus = (status) =>
  String(status || "").trim().toLowerCase();

const INVOICE_STATUS_FILTERS = [
  { label: "All", value: "all" },
  { label: "Paid", value: "paid" },
  { label: "Unpaid", value: "unpaid" },
];

const getNumericAmount = (value) =>
  parseFloat(String(value || "0").replace(/,/g, "")) || 0;

const normalizeAmount = (value) => {
  if (value === null || value === undefined || value === "") return 0;
  const parsed = Number(String(value).replace(/,/g, ""));
  return Number.isNaN(parsed) ? 0 : parsed;
};

const normalizeForMatch = (value) =>
  String(value || "")
    .normalize("NFKD")
    .replace(/[^a-zA-Z0-9]+/g, "")
    .toLowerCase();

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

const resolveClientIdFromRow = (row, clientList = []) => {
  const directClient = row?.clients || row?.client;
  if (directClient) {
    if (typeof directClient === "object") {
      return String(directClient._id || directClient.id || directClient);
    }
    return String(directClient);
  }

  const rowNames = [row?.clientName, row?.clientInvoiceName]
    .filter(Boolean)
    .map(normalizeForMatch)
    .filter(Boolean);

  if (!rowNames.length) return "";

  const matchedClient = clientList.find((client) => {
    const clientNames = [client?.clientName, client?.clientInvoiceName, client?.brandName]
      .filter(Boolean)
      .map(normalizeForMatch)
      .filter(Boolean);

    return rowNames.some((rowName) =>
      clientNames.some(
        (clientName) =>
          clientName === rowName ||
          clientName.includes(rowName) ||
          rowName.includes(clientName),
      ),
    );
  });

  return matchedClient?._id ? String(matchedClient._id) : "";
};

const getInvoiceClient = (row, clientList) => {
  const clientId = resolveClientIdFromRow(row, clientList);
  return clientList.find((item) => String(item._id) === clientId) ||
    (typeof row.clients === "object" ? row.clients : null);
};

const getInvoiceBillingFrequency = (row, clientList) => {
  const client = getInvoiceClient(row, clientList);
  return client ? client.billingFrequency || "" : row.billingFrequency || "";
};

const getInvoiceClientType = (row, clientList) => {
  const client = getInvoiceClient(row, clientList);
  const clientType = client?.clientType || row.clientType;
  if (clientType) return clientType;

  const billingFrequency = client?.billingFrequency || row.billingFrequency;
  if (billingFrequency === "Yearly") return "Annual Client";
  if (billingFrequency === "Monthly") return "Flexy Desk Client";
  return "";
};

const getCoworkingSegment = (row, clientList) => {
  const client = getInvoiceClient(row, clientList);
  const clientType = String(client?.clientType || row.clientType || "")
    .trim()
    .toLowerCase();
  if (["flexy desk client", "flexi desk client", "flexible desk client"].includes(clientType)) {
    return "flexible-desk";
  }
  if (clientType === "annual client") return "coworking";

  const billingFrequency = String(
    client?.billingFrequency || row.billingFrequency || "",
  )
    .trim()
    .toLowerCase();
  if (billingFrequency === "monthly") return "flexible-desk";
  return "coworking";
};

const getCoworkingClientBillingValues = (client, billingDate = dayjs()) => {
  if (!client) {
    return {
      noOfDesks: 0,
      deskRate: 0,
      revenue: 0,
      totalTerm: 0,
      annualIncrement: 0,
      channel: "",
      billingFrequency: "",
      clientType: "",
      nextIncrementDate: null,
    };
  }

  const allocatedDesks = Number(client.cabinDesks || 0) + Number(client.openDesks || 0);
  const noOfDesks = allocatedDesks || Number(client.totalDesks) || 0;
  const baseRate =
    [client.ratePerCabinDesk, client.ratePerOpenDesk]
      .map(Number)
      .find((rate) => Number.isFinite(rate) && rate > 0) || 0;
  const startDate = dayjs(client.startDate);
  const endDate = dayjs(client.endDate);
  const annualIncrement = Number(client.annualIncrement) || 0;
  const referenceDate = dayjs(billingDate);
  const yearsElapsed =
    startDate.isValid() &&
    referenceDate.isValid() &&
    !referenceDate.isBefore(startDate, "day")
      ? Math.max(referenceDate.diff(startDate, "year"), 0)
      : 0;
  const currentRate = baseRate * Math.pow(1 + annualIncrement / 100, yearsElapsed);
  const billingMultiplier = client.billingFrequency === "Half-Yearly" ? 6 : 1;
  const totalTerm =
    startDate.isValid() && endDate.isValid() && endDate.isAfter(startDate)
      ? endDate.diff(startDate, "month")
      : Number(client.lockinPeriod) || 0;

  return {
    noOfDesks,
    deskRate: currentRate,
    revenue: noOfDesks * currentRate * billingMultiplier,
    totalTerm,
    annualIncrement,
    channel: client.bookingType || client.channel || "",
    billingFrequency: client.billingFrequency || "",
    clientType: client.clientType || "",
    nextIncrementDate: client.nextIncrement || null,
  };
};

const CoworkingInvoiceActions = ({ row, onView, onEdit }) => (
  <div className="flex items-center justify-start gap-0.5 w-full pl-2">
    <IconButton
      size="small"
      aria-label="View invoice details"
      onClick={() => onView(row)}
      sx={{
        padding: "6px",
        color: "#6B7280",
        "&:hover": {
          backgroundColor: "rgba(30, 61, 115, 0.08)",
          color: "#1E3D73",
        },
      }}
    >
      <MdOutlineRemoveRedEye size={18} />
    </IconButton>

    <ThreeDotMenu
      rowId={row?._id || row?.id}
      disabled={dayjs(row?.rentDate)
        .startOf("month")
        .isAfter(dayjs().startOf("month"))}
      menuItems={[
        {
          label: "Edit",
          onClick: () => onEdit(row),
        },
      ]}
    />
  </div>
);

// const getUnpaidInvoiceRowsForMonth = (rows, selectedDate) => {
  const getClientIdentity = (row) => {
  const clientId = row?.clients?._id || row?.clients;
  if (clientId) return `id:${String(clientId)}`;

  return `name:${String(row?.clientName || row?.clientInvoiceName || "")
    .trim()
    .toLowerCase()}`;
};

const getUnpaidInvoiceRowsForMonth = (
  rows,
  selectedDate,
  existingMonthRows = [],
  clientList = [],
) => {
  const targetMonth = dayjs(selectedDate).startOf("month");
  const currentMonth = dayjs().startOf("month");
  if (
    !targetMonth.isValid() ||
    targetMonth.isBefore(dayjs("2026-09-01").startOf("month"))
  ) {
    return [];
  }

  const validRows = rows.filter((row) => dayjs(row.rentDate).isValid());
  if (!validRows.length) return [];
  const sourceRows = validRows.filter((row) => {
    const rowMonth = dayjs(row.rentDate).startOf("month");
    return (
      !rowMonth.isAfter(currentMonth) &&
      getNormalizedRentStatus(row.rentStatus) === "paid"
    );
  });

  const latestSourceMonth = sourceRows.length
    ? sourceRows.reduce((latest, row) => {
        const rowMonth = dayjs(row.rentDate).startOf("month");
        return rowMonth.isAfter(latest) ? rowMonth : latest;
      }, dayjs(sourceRows[0].rentDate).startOf("month"))
    : null;

  const templateRows = latestSourceMonth
    ? sourceRows.filter((row) =>
        dayjs(row.rentDate).isSame(latestSourceMonth, "month"),
      )
    : [];

  const existingClients = new Set(existingMonthRows.map(getClientIdentity));
  const projectedClients = new Set();
  const templateByClient = new Map(
    templateRows.map((row) => [getClientIdentity(row), row]),
  );
  const candidates = clientList.length
    ? clientList
        .filter(
          (client) =>
            client?.isActive !== false && client?.clientStatus !== false,
        )
        .map((client) => {
          const clientId = client._id;
          const template = templateByClient.get(`id:${String(clientId)}`) || {};
          const allocatedDesks =
            Number(client.cabinDesks || 0) + Number(client.openDesks || 0);
          const noOfDesks =
            allocatedDesks || Number(client.totalDesks) || 0;
          const baseRate =
            Number(client.ratePerCabinDesk) ||
            Number(client.ratePerOpenDesk) ||
            Number(template.deskRate) ||
            0;
          const annualIncrement = Number(client.annualIncrement) || 0;
          const billingMultiplier =
            client.billingFrequency === "Half-Yearly" ? 6 : 1;
          const startDate = dayjs(client.startDate);
          const yearsElapsed = startDate.isValid()
            ? Math.max(targetMonth.diff(startDate, "year"), 0)
            : 0;
          const deskRate =
            baseRate * Math.pow(1 + annualIncrement / 100, yearsElapsed);

          return {
            ...template,
            clients: clientId,
            clientName: client.clientName || template.clientName,
            billingFrequency: client.billingFrequency || "",
            clientType: client.clientType || "",
            channel: client.bookingType || template.channel,
            noOfDesks: noOfDesks || template.noOfDesks || 0,
            deskRate: deskRate || template.deskRate || 0,
            revenue:
              (noOfDesks || template.noOfDesks || 0) *
              (deskRate || template.deskRate || 0) *
              billingMultiplier,
            annualIncrement: client.annualIncrement ?? template.annualIncrement,
            nextIncrementDate: client.nextIncrement || template.nextIncrementDate,
            rentDate: client.rentDate || template.rentDate,
          };
        })
    : templateRows;

  return candidates
    .filter((row) => !existingClients.has(getClientIdentity(row)))
    .filter((row) => {
      const identity = getClientIdentity(row);
      if (projectedClients.has(identity)) return false;
      projectedClients.add(identity);
      return true;
    })
    .map((row, index) => {
      const originalRentDate = dayjs(row.rentDate);
      const projectedRentDate = targetMonth.date(
        Math.min(
          originalRentDate.isValid() ? originalRentDate.date() : 1,
          targetMonth.daysInMonth(),
        ),
      );

      return {
        ...row,
        id: `projected-${targetMonth.format("YYYY-MM")}-${index}`,
        rentDate: projectedRentDate.toISOString(),
        invoice: null,
        invoiceLink: "",
        invoiceName: "",
        invoiceUploadedAt: null,
        invoiceUploadedBy: null,
        invoiceUploadedByName: "",
        rentStatus: "Unpaid",
        normalizedRentStatus: "unpaid",
        isProjectedInvoice: true,
      };
    });
};
// const CoWorking = () => {
  // const CoWorking = ({ showChart = true }) => {
const CoWorking = ({ showChart = true, showInvoiceProjections = false, clientSegment = "all" }) => {
  const location = useLocation();
  const selectBillingRows = useBillingBuildingFilter();
  const isSalesMixBagRevenue = location.pathname.includes("/mix-bag/revenue/");
  const [invoiceStatusFilter, setInvoiceStatusFilter] = useState("all");
  const { hasPermission } = useUserPermissions();
  const canViewInvoiceChart =
    showInvoiceProjections &&
    (clientSegment === "coworking" || clientSegment === "flexible-desk") &&
    hasPermission(
      clientSegment === "flexible-desk"
        ? PERMISSIONS.FINANCE_BILLING_FLEXIBLE_DESK_PAID_UNPAID_GRAPH.value
        : PERMISSIONS.FINANCE_BILLING_COWORKING_PAID_UNPAID_GRAPH.value,
    );
  const [chartFYStart, setChartFYStart] = useState(() => {
    const today = dayjs();
    return today.month() < 3 ? today.year() - 1 : today.year();
  });
  const axios = useAxiosPrivate();
  const [viewRow, setViewRow] = useState(null);
  const [editRow, setEditRow] = useState(null);
  const [addRow, setAddRow] = useState(false);
  const { control, handleSubmit, reset, setValue, getValues } = useForm();
  const {
    control: addControl,
    handleSubmit: handleAddSubmit,
    reset: resetAdd,
    setValue: setAddValue,
  } = useForm();

  const { data: coworkingClients = [] } = useQuery({
    queryKey: ["coworkingInvoiceClients"],
    select: selectBillingRows,
    queryFn: async () => {
      const response = await axios.get("/api/sales/co-working-clients");
      return Array.isArray(response.data) ? response.data : [];
    },
  });
  const flexibleDeskView = clientSegment === "flexible-desk";
  const belongsToSegment = (row) =>
    clientSegment === "all" ||
    getCoworkingSegment(row, coworkingClients) === clientSegment;
  const clientsInSegment = coworkingClients.filter(
    belongsToSegment,
  );
  const addableClients = clientsInSegment.filter(
    (client) => client?.isActive !== false && client?.clientStatus !== false,
  );

  const openAdd = () => {
    resetAdd({
      documentType: "",
      clients: "",
      clientName: "",
      clientInvoiceName: "",
      channel: "",
      billingFrequency: "",
      clientType: "",
      noOfDesks: "",
      deskRate: "",
      revenue: "",
      totalTerm: "",
      annualIncrement: "",
      nextIncrementDate: null,
      pastDueDate: null,
      rentDate: dayjs(),
      invoiceUploadedAt: dayjs(),
      rentStatus: "Unpaid",
      invoiceFile: null,
    });
    setAddRow(true);
  };

  const handleAddClientChange = (event) => {
    const clientId = event.target.value;
    const client = addableClients.find(
      (item) => String(item._id) === String(clientId),
    );
    setAddValue("clients", clientId);
    if (!client) return;

    const billingValues = getCoworkingClientBillingValues(client, dayjs());
    setAddValue("clientName", client.clientName || "");
    setAddValue(
      "clientInvoiceName",
      client.clientInvoiceName || client.clientName || "",
    );
    setAddValue("channel", billingValues.channel);
    setAddValue("billingFrequency", billingValues.billingFrequency);
    setAddValue("clientType", billingValues.clientType);
    setAddValue("noOfDesks", billingValues.noOfDesks);
    setAddValue("deskRate", billingValues.deskRate);
    setAddValue("revenue", billingValues.revenue);
    setAddValue("totalTerm", billingValues.totalTerm);
    setAddValue("annualIncrement", billingValues.annualIncrement);
    setAddValue(
      "nextIncrementDate",
      billingValues.nextIncrementDate
        ? dayjs(billingValues.nextIncrementDate)
        : null,
    );
  };

  const openEdit = (row) => {
    setEditRow(row);
    reset({
      ...row,
      clients: resolveClientIdFromRow(row, coworkingClients),
      invoiceFile: row.invoice?.link
        ? {
            name: row.invoice?.name || "",
            url: row.invoice.link,
          }
        : null,
        clientInvoiceName: row.clientInvoiceName || row.clientName || row.invoice?.name || "",
     // clientInvoiceName: row.clientName || row.clientInvoiceName || row.invoice?.name || "",
      invoiceUploadedAt: dayjs(),
      rentDate: dayjs(row.rentDate),
      pastDueDate: row.pastDueDate ? dayjs(row.pastDueDate) : null,
      nextIncrementDate: row.nextIncrementDate ? dayjs(row.nextIncrementDate) : null,
      rentStatus: row.isProjectedInvoice ? "Unpaid" : row.rentStatus,
      documentType: row.documentType || "",
    });
  };

  useEffect(() => {
    if (!showInvoiceProjections || !editRow) return;

    const resolvedClientId = resolveClientIdFromRow(editRow, coworkingClients);
    if (!resolvedClientId) return;

    const currentClientValue = getValues("clients");
    if (String(currentClientValue || "") !== String(resolvedClientId)) {
      setValue("clients", resolvedClientId, {
        shouldDirty: false,
        shouldTouch: false,
        shouldValidate: false,
      });
    }
  }, [showInvoiceProjections, coworkingClients, editRow, getValues, setValue]);

  const { mutate: saveInvoice, isPending: isSavingInvoice } = useMutation({
    mutationFn: async (values) => {
      const formData = new FormData();
      if (editRow?._id) formData.append("revenueId", editRow._id);
      formData.append("isProjectedInvoice", String(Boolean(editRow.isProjectedInvoice)));
      formData.append(
        "removeInvoice",
        String(Boolean(editRow?.invoice?.link) && !values.invoiceFile),
      );

      [
        ["clients", values.clients],
        ["service", values.service],
        ["clientName", values.clientName],
        ["clientInvoiceName", values.clientInvoiceName],
        ["channel", values.channel],
        ["noOfDesks", values.noOfDesks],
        ["deskRate", values.deskRate],
        ["occupation", values.occupation],
        ["revenue", values.revenue],
        ["totalTerm", values.totalTerm],
        ["dueTerm", values.dueTerm],
        ["rentDate", values.rentDate?.toISOString()],
        ["invoiceUploadedAt", values.invoiceUploadedAt?.toISOString()],
        ["rentStatus", values.rentStatus],
        ["documentType", values.documentType],
        ["pastDueDate", values.pastDueDate?.toISOString()],
        ["annualIncrement", values.annualIncrement],
        ["nextIncrementDate", values.nextIncrementDate?.toISOString()],
      ].forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== "") {
          formData.append(key, value);
        }
      });

      if (values.invoiceFile instanceof File) {
        formData.append("client-invoice", values.invoiceFile);
      }

      await axios.patch("/api/sales/coworking-revenue-invoice", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });
    },
    onSuccess: () => {
      toast.success("Invoice updated successfully");
      queryClient.invalidateQueries({ queryKey: ["coWorkingData"] });
      setEditRow(null);
    },
    onError: (error) => toast.error(error.response?.data?.message || "Unable to update invoice"),
  });
  const { mutate: addCoworkingInvoice, isPending: isAddingCoworkingInvoice } =
    useMutation({
      mutationFn: async (values) => {
        const formData = new FormData();
        [
          ["client", values.clients],
          ["documentType", values.documentType],
          ["clientName", values.clientName],
          ["clientInvoiceName", values.clientInvoiceName],
          ["channel", values.channel],
          ["noOfDesks", values.noOfDesks],
          ["deskRate", values.deskRate],
          ["revenue", values.revenue],
          ["totalTerm", values.totalTerm],
          ["annualIncrement", values.annualIncrement],
          ["rentStatus", values.rentStatus],
        ].forEach(([key, value]) => {
          if (value !== undefined && value !== null && value !== "") {
            formData.append(key, value);
          }
        });
        ["rentDate", "invoiceUploadedAt", "pastDueDate", "nextIncrementDate"].forEach(
          (field) => {
            if (values[field]) {
              formData.append(field, dayjs(values[field]).toISOString());
            }
          },
        );
        if (values.invoiceFile instanceof File) {
          formData.append("client-invoice", values.invoiceFile);
        }

        await axios.post("/api/sales/create-coworking-revenue", formData, {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        });
      },
      onSuccess: () => {
        toast.success("Co-working invoice added successfully");
        queryClient.invalidateQueries({ queryKey: ["coWorkingData"] });
        setAddRow(false);
        resetAdd();
      },
      onError: (error) =>
        toast.error(error.response?.data?.message || "Unable to add invoice"),
    });
  const { data: coWorkingData = [], isLoading: isCoWorkingLoading } = useQuery({
    // queryKey: ["coWorkingData"],
    // queryFn: async () => {
    //   try {
    //     const response = await axios.get(`/api/sales/fetch-coworking-revenues`);
    //queryKey: ["coWorkingData", { useClientDetails: showInvoiceProjections }],
     queryKey: ["coWorkingData"],
    select: selectBillingRows,
    queryFn: async () => {
      try {
        const response = await axios.get(`/api/sales/fetch-coworking-revenues`, {
         // params: showInvoiceProjections ? { useClientDetails: true } : undefined,
          params: { useClientDetails: true },
        });
        return Array.isArray(response.data) ? response.data : [];
      } catch (error) {
        throw new Error(error.response.data.message);
      }
    },
  });

  const graphData = isCoWorkingLoading
    ? []
    : coWorkingData.flatMap((item) =>
      (item.clients || []).filter(
        (client) =>
          getNormalizedRentStatus(client.rentStatus) === "paid" &&
          belongsToSegment(client)
      ).map((client) => ({
        ...client,
        vertical: flexibleDeskView ? "Flexy Desk" : "Co-Working",
      }))
    );

  const options = {
    dataLabels: {
      enabled: true,
      formatter: function (val) {
        return `${inrFormat(val)}`;
      },
      style: {
        fontSize: "10px",
        fontWeight: "bold",
        colors: ["#000"],
      },
      offsetY: -22,
    },
    yaxis: {
      title: { text: "Amount In Lakhs (INR)" },
      labels: {
        formatter: (val) => `${(val / 100000).toLocaleString()}`,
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
          w?.globals?.seriesNames?.[seriesIndex] || "Co-Working";
        const value = series?.[seriesIndex]?.[dataPointIndex] || 0;
        const color =
          w?.globals?.colors?.[seriesIndex] ||
          (flexibleDeskView ? "#0077B6" : "#1E3D73");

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
    colors: [flexibleDeskView ? "#0077B6" : "#1E3D73"],
  };

  let serialNumber = 1;
  const tableData = isCoWorkingLoading
    ? []
    : coWorkingData.map((monthData) => ({
      revenue: monthData?.clients?.map((client) => ({
        id: serialNumber++,
       _id: client._id,
        clients: client.clients,
        service: client.service,
        clientName: client.clientName,
        documentType: client.documentType || "",
        billingFrequency: getInvoiceBillingFrequency(client, coworkingClients),
        clientType: getInvoiceClientType(client, coworkingClients),
        clientInvoiceName: client.clientInvoiceName || "",
        invoice: client.invoice || null,
        invoiceName: client.invoice?.name || "",
        invoiceLink: client.invoice?.link || "",
        invoiceUploadedAt: client.invoice?.date || null,
        invoiceUploadedBy: client.invoiceUploadedBy || null,
        invoiceUploadedByName: getUserDisplayName(client.invoiceUploadedBy),
        channel: client.channel,
        occupation: client.occupation,
        noOfDesks: client.noOfDesks,
        deskRate: normalizeAmount(client.deskRate),
        revenue: normalizeAmount(client.revenue),
        totalTerm: client.totalTerm || 0,
        dueTerm: client.dueTerm || 0,
        rentDate: client.rentDate,
        rentStatus: client.rentStatus,
        normalizedRentStatus: getNormalizedRentStatus(client.rentStatus),
        isBulkUpload: client.isBulkUpload === true,
        pastDueDate: client.pastDueDate,
        annualIncrement: client.annualIncrement || 0,
        nextIncrementDate: client.nextIncrementDate,
      })),
    }));

  //const flattenedRevenueData = tableData.flatMap((month) => month.revenue);
  const activeCoworkingClientIds = new Set(
    clientsInSegment
      .filter(
        (client) =>
          client?.isActive !== false && client?.clientStatus !== false,
      )
      .map((client) => String(client._id)),
  );
  const baseRevenueData = tableData
    .flatMap((month) => month.revenue)
    .filter((row) => {
      if (!belongsToSegment(row)) return false;
      const rowMonth = dayjs(row.rentDate).startOf("month");
      const currentMonth = dayjs().startOf("month");
      const isPaid = row.normalizedRentStatus === "paid";
      const clientId = resolveClientIdFromRow(row, coworkingClients);
      const isActiveClient = activeCoworkingClientIds.has(String(clientId));

      if (rowMonth.isBefore(currentMonth)) {
        return !row.isBulkUpload || isPaid;
      }
      if (rowMonth.isSame(currentMonth, "month")) {
        return isActiveClient || isPaid;
      }

      return isActiveClient;
    });
  const flattenedRevenueData =
    showInvoiceProjections && invoiceStatusFilter !== "all"
      ? baseRevenueData.filter(
          (row) => row.normalizedRentStatus === invoiceStatusFilter,
        )
      : baseRevenueData;
  const currentMonthKey = dayjs().format("YYYY-MM");
  const fiscalMonths = Array.from({ length: 12 }, (_, index) =>
    dayjs(`${chartFYStart}-04-01`).add(index, "month"),
  );
  const chartInvoiceRows =
    canViewInvoiceChart
      ? [
          ...baseRevenueData,
          ...fiscalMonths.filter((month) => month.format("YYYY-MM") <= currentMonthKey).flatMap((month) =>
            getUnpaidInvoiceRowsForMonth(
              baseRevenueData,
              month,
              baseRevenueData.filter((row) =>
                dayjs(row.rentDate).isSame(month, "month"),
              ),
              clientsInSegment,
            ),
          ),
        ]
      : [];
  const paidUnpaidByMonth = new Map();
  if (chartInvoiceRows.length) {
    chartInvoiceRows.forEach((row) => {
      const date = dayjs(row.rentDate);
      if (!date.isValid()) return;
      const monthKey = date.format("YYYY-MM");
      if (monthKey < fiscalMonths[0].format("YYYY-MM") || monthKey > fiscalMonths[11].format("YYYY-MM") || monthKey > currentMonthKey) return;
      const status = row.normalizedRentStatus;
      if (status !== "paid" && status !== "unpaid") return;
      const totals = paidUnpaidByMonth.get(monthKey) || { paid: 0, unpaid: 0 };
      totals[status] += normalizeAmount(row.revenue);
      paidUnpaidByMonth.set(monthKey, totals);
    });
  }
  const paidUnpaidRows = fiscalMonths.map((month) => ({
    month: month.format("MMM-YY"),
    paid: 0,
    unpaid: 0,
    ...paidUnpaidByMonth.get(month.format("YYYY-MM")),
  }));

  return (
    <div className="flex flex-col gap-4">
      {canViewInvoiceChart && (
        <InvoiceBarChart
          fiscalYear={`FY ${chartFYStart}-${String((chartFYStart + 1) % 100).padStart(2, "0")}`}
          rows={paidUnpaidRows}
          adaptiveScale={flexibleDeskView}
          onPreviousYear={() => setChartFYStart((year) => year - 1)}
          onNextYear={() => setChartFYStart((year) => year + 1)}
        />
      )}
      {/* {!isCoWorkingLoading ? ( */}
       {showChart && (!isCoWorkingLoading ? (
        // <YearlyGraph
        //   title={"ANNUAL MONTHLY CO WORKING REVENUES"}
        //   titleAmount={`INR ${inrFormat(totalActual)}`}
        //   data={series}
        //   options={options}
        // />
        <FyBarGraph
          data={graphData}
          chartOptions={options}
          dateKey="rentDate"
          valueKey="revenue"
          graphTitle={flexibleDeskView
            ? "ANNUAL MONTHLY FLEXY DESK REVENUES"
            : "ANNUAL MONTHLY CO WORKING REVENUES"}
          disableHoverCrosshair
          totalHeaderChip={isSalesMixBagRevenue}
          sectionBorderColor={isSalesMixBagRevenue ? "#e5ebf3" : undefined}
          sectionBodyBorderColor={isSalesMixBagRevenue ? "#e5ebf3" : undefined}
          headerStyle={isSalesMixBagRevenue ? {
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
          bodyStyle={isSalesMixBagRevenue ? { border: 0, borderTop: 0, borderRadius: 0 } : undefined}
          containerStyle={isSalesMixBagRevenue ? {
            boxSizing: "border-box",
            padding: "12px",
            border: "1px solid #e5e7eb",
            borderRadius: "16px",
            background: "#fff",
            boxShadow: "0 3px 10px rgba(30, 61, 115, 0.09)",
          } : undefined}
        />
      ) : (
        <SalesDashboardPageSkeleton
          chartTitle={flexibleDeskView ? "ANNUAL MONTHLY FLEXY DESK REVENUES" : "ANNUAL MONTHLY CO WORKING REVENUES"}
        />
      // )}
      ))}

      {!isCoWorkingLoading ? (
        <WidgetTable
          standardTableStyle={isSalesMixBagRevenue || showInvoiceProjections}
          searchAlignment={isSalesMixBagRevenue ? "left" : undefined}
          exportButtonVariant={isSalesMixBagRevenue ? "light" : undefined}
          rowHeight={isSalesMixBagRevenue ? 46 : 50}
          titleDivider={isSalesMixBagRevenue}
          titleClassName={showInvoiceProjections && !flexibleDeskView
            ? "!text-mobileTitle lg:!text-widgetTitle !text-primary !font-pmedium !text-left uppercase"
            : isSalesMixBagRevenue ? "!text-title" : ""}
          centerDateControls={isSalesMixBagRevenue || showInvoiceProjections}
          headerActions={
            showInvoiceProjections ? (
              <PrimaryButton
                title={flexibleDeskView ? "Add Flexy Desk" : "Add Co-Working"}
                icon={MdAdd}
                iconSize={22}
                variant="toolbar"
                handleSubmit={openAdd}
              />
            ) : null
          }
          tableContainerClassName={
            isSalesMixBagRevenue ? "sales-mix-bag-revenue-table" : ""
          }
          toolbarTabs={showInvoiceProjections ? INVOICE_STATUS_FILTERS : []}
          activeToolbarTab={invoiceStatusFilter}
          onToolbarTabChange={setInvoiceStatusFilter}
          data={flattenedRevenueData}
          dateColumn={"rentDate"}
          exportData
          formatDate
          tableTitle={
            showInvoiceProjections
              ? flexibleDeskView
                ? "Flexy Desk Revenue Invoicing"
                : "CO-WORKING REVENUE CLIENT INVOICING"
              : flexibleDeskView
                ? "MONTHLY FLEXY DESK REVENUE WITH CLIENT DETAILS"
                : "MONTHLY REVENUE WITH CLIENT DETAILS"
          }
          totalKey="revenue"
          titleAmountOverride=""
          titleAmountGreen={({ filteredData }) =>
            `INR ${inrFormat(
              filteredData.reduce((sum, item) => {
                if (item.normalizedRentStatus !== "paid") return sum;
                return sum + getNumericAmount(item.revenue);
              }, 0)
            )}`
          }
          titleAmountRed={({ filteredData }) =>
            `INR ${inrFormat(
              filteredData.reduce((sum, item) => {
                if (item.normalizedRentStatus !== "unpaid") return sum;
                return sum + getNumericAmount(item.revenue);
              }, 0)
            )}`
          }
          titleAmountTotal={({ rangeTotal }) => `INR ${inrFormat(rangeTotal)}`}
          greenTitle="Paid"
          redTitle="Unpaid"
          totalTitle="Total"
          summaryChipVariant="ticket"
         preserveCurrentMonthRange={showInvoiceProjections}
          showCalendarWhenEmpty
          getMissingRangeData={
            showInvoiceProjections && invoiceStatusFilter !== "paid"
              // ? (selectedDate) =>
              //     getUnpaidInvoiceRowsForMonth(baseRevenueData, selectedDate)
               ? (selectedDate, existingMonthRows) =>
                  getUnpaidInvoiceRowsForMonth(
                    baseRevenueData,
                    selectedDate,
                    existingMonthRows,
                    clientsInSegment,
                  )
              : undefined
          }
          columns={[
            { headerName: "Sr No", field: "srNo", width: 100 },
            { headerName: "Client Name", field: "clientName", width: 350 },
            { headerName: "Channel", field: "channel" },
            ...(clientSegment === "all"
              ? [{ headerName: "Client Type", field: "clientType", minWidth: 170 }]
              : []),
            {
              headerName: "Revenue (INR)",
              field: "revenue",
              cellRenderer: (params) => inrFormat(params.value),
            },
            { headerName: "No. of Desks", field: "noOfDesks" },
            {
              headerName: "Desk Rate",
              field: "deskRate",
              cellRenderer: (params) => `INR ${inrFormat(params.value || 0)}`,
            },
            { headerName: "Total Term", field: "totalTerm" },
            { headerName: "Rent Date", field: "rentDate" },

            { headerName: "Past Due Date", field: "pastDueDate" },
            {
              headerName: "Annual Increment (%)",
              field: "annualIncrement",
            },
            {
              headerName: "Next Increment Date",
              field: "nextIncrementDate",
            },
            ...(showInvoiceProjections
              ? [
                  {
                    headerName: "Invoice Link",
                    field: "invoiceLink",
                    flex: 1,
                    pinned: "right",
                    cellRenderer: (params) =>
                      params.value ? (
                        <a
                          href={params.value}
                          target="_blank"
                          rel="noopener noreferrer"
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
                    flex: 1,
                    pinned: "right",
                    valueFormatter: (params) =>
                      params.value ? dayjs(params.value).format("DD-MM-YYYY") : "-",
                  },
                ]
              : []),
            {
              headerName: "Rent Status",
              field: "rentStatus",
              flex: 1,
              pinned: "right",
              cellRenderer: (params) => <StatusChip status={params.value} />,
            },
            ...(showInvoiceProjections
              ? [
                  {
                    headerName: "Action",
                    field: "actions",
                    pinned: "right",
                    flex: 1,
                    minWidth: 130,
                    maxWidth: 130,
                    sortable: false,
                    filter: false,
                    cellStyle: {
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "flex-start",
                      paddingLeft: "8px",
                      paddingRight: "8px",
                    },
                    cellRenderer: (params) => (
                      <CoworkingInvoiceActions
                        row={params.data}
                        onView={setViewRow}
                        onEdit={openEdit}
                      />
                    ),
                  },
                ]
              : [
                  {
                    headerName: "Action",
                    field: "actions",
                    pinned: "right",
                    flex: 1,
                    minWidth: 110,
                    maxWidth: 110,
                    sortable: false,
                    filter: false,
                    cellStyle: {
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "flex-start",
                      paddingLeft: "8px",
                      paddingRight: "8px",
                    },
                    cellRenderer: (params) => (
                      <IconButton
                        size="small"
                        aria-label="View invoice details"
                        onClick={() => setViewRow(params.data)}
                        sx={{
                          padding: "6px",
                          color: "#6B7280",
                          "&:hover": {
                            backgroundColor: "rgba(30, 61, 115, 0.08)",
                            color: "#1E3D73",
                          },
                        }}
                      >
                        <MdOutlineRemoveRedEye size={18} />
                      </IconButton>
                    ),
                  },
                ]),
          ]}
        />
      ) : (
        <SalesDashboardPageSkeleton tableTitle={flexibleDeskView ? "MONTHLY FLEXY DESK REVENUE WITH CLIENT DETAILS" : "MONTHLY REVENUE WITH CLIENT DETAILS"} />
      )}

      {viewRow && (
        <CommonManageModal
          open
          onClose={() => setViewRow(null)}
          title="Invoice Details"
          mode="view"
          headerIcon={MdReceiptLong}
          viewWidthClass="w-[min(94vw,620px)]"
          viewHeightClass="h-auto max-h-[90vh]"
        >
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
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
                <DetalisFormatted title="No. of Desks" detail={viewRow.noOfDesks ?? "-"} />
                <DetalisFormatted title="Desk Rate" detail={`INR ${inrFormat(normalizeAmount(viewRow.deskRate))}`} />
                <DetalisFormatted title="Revenue" detail={`INR ${inrFormat(normalizeAmount(viewRow.revenue))}`} />
                <DetalisFormatted title="Annual Increment (%)" detail={`${viewRow.annualIncrement ?? 0}%`} />
                <DetalisFormatted title="Billing Frequency" detail={viewRow.billingFrequency || "-"} />
                <DetalisFormatted title="Client Type" detail={viewRow.clientType || "-"} />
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
                  title="Rent Date"
                  detail={viewRow.rentDate ? dayjs(viewRow.rentDate).format("DD-MM-YYYY") : "-"}
                />
                <DetalisFormatted title="Paid/Rent Status" detail={viewRow.rentStatus || "-"} />
                <DetalisFormatted title="Total Term" detail={viewRow.totalTerm ?? "-"} />
                <DetalisFormatted
                  title="Next Increment Date"
                  detail={viewRow.nextIncrementDate ? dayjs(viewRow.nextIncrementDate).format("DD-MM-YYYY") : "-"}
                />
                <DetalisFormatted
                  title="Past Due Date"
                  detail={viewRow.pastDueDate ? dayjs(viewRow.pastDueDate).format("DD-MM-YYYY") : "-"}
                />
              </div>
            </FormSection>

            <FormSection
              title="Finance Invoice Details"
              icon={MdReceiptLong}
              fullWidth
              className="md:col-span-2"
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
                        rel="noopener noreferrer"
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
                  detail={viewRow.invoiceUploadedByName || "-"}
                />
              </div>
            </FormSection>
          </div>
        </CommonManageModal>
      )}
{editRow && (
  <CommonManageModal
    open
    onClose={() => setEditRow(null)}
    title="Edit Invoice"
    mode="edit"
    headerIcon={MdReceiptLong}
    sectionIcon={MdReceiptLong}
    formSectionTitle="Invoice Information"
    formId="edit-coworking-invoice-form"
    submitLabel="Update Invoice"
    submitIcon={MdSave}
    submitDisabled={isSavingInvoice}
    submitLoading={isSavingInvoice}
    onReset={() => openEdit(editRow)}
    editWidthClass="w-[min(94vw,700px)]"
    editMaxWidth={700}
    footerAlignWithContent
  >
    <form
      id="edit-coworking-invoice-form"
      onSubmit={handleSubmit((values) => saveInvoice(values))}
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
        name="clients"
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
            {clientsInSegment.map((client) => (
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
        ["billingFrequency", "Billing Frequency", "text"],
        ["clientType", "Client Type", "text"],
        ["noOfDesks", "No. of Desks", "number"],
        // ["occupation", "Occupation", "text"],
        // ["dueTerm", "Due Term", "number"],
        ["deskRate", "Desk Rate", "number"],
        ["revenue", "Revenue", "number"],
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
            select={name === "billingFrequency" || name === "clientType"}
            label={label}
            size="small"
            fullWidth
            disabled
          >
            {name === "billingFrequency" || name === "clientType" ? (
              [
                ...(field.value === "-" ? ["-"] : []),
                ...(name === "billingFrequency"
                  ? ["Yearly", "Monthly", "Half-Yearly"]
                  : ["Annual Client", "Flexy Desk Client"]),
              ].map((option) => (
                <MenuItem key={option} value={option}>
                  {option}
                </MenuItem>
              ))
            ) : null}
          </TextField>
        )}
      />
      ))}

      {[
        ["rentDate", "Rent Date"],
        ["pastDueDate", "Past Due Date"],
        ["nextIncrementDate", "Next Increment Date"],
        ["invoiceUploadedAt", "Invoice Upload Date"],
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
              disabled={!['rentDate', 'invoiceUploadedAt'].includes(name)}
              maxDate={['rentDate', 'invoiceUploadedAt'].includes(name) ? dayjs() : undefined}
              slotProps={{
                textField: {
                  size: "small",
                  fullWidth: true,
                  disabled: !['rentDate', 'invoiceUploadedAt'].includes(name),
                },
              }}
            />
          )}
        />
      ))}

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
            <MenuItem value="Paid">Paid</MenuItem>
            <MenuItem value="Unpaid">Unpaid</MenuItem>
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
              allowedExtensions={["pdf", "doc", "docx"]}
            />
          </div>
        )}
      />
    </form>
  </CommonManageModal>
)}
      {addRow && (
        <CommonManageModal
          open
          onClose={() => {
            setAddRow(false);
            resetAdd();
          }}
          title={flexibleDeskView ? "Add Flexy Desk" : "Add Co-Working"}
          mode="edit"
          headerIcon={MdReceiptLong}
          sectionIcon={MdReceiptLong}
          formSectionTitle="Invoice Information"
          formId="add-coworking-invoice-form"
          submitLabel={flexibleDeskView ? "Add Flexy Desk" : "Add Co-Working"}
          submitIcon={MdAdd}
          submitDisabled={isAddingCoworkingInvoice}
          submitLoading={isAddingCoworkingInvoice}
          onReset={openAdd}
          editWidthClass="w-[min(94vw,700px)]"
          editMaxWidth={700}
          footerAlignWithContent
        >
          <form
            id="add-coworking-invoice-form"
            onSubmit={handleAddSubmit((values) => addCoworkingInvoice(values))}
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
              name="clients"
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
                  <MenuItem value="">Select Client</MenuItem>
                  {addableClients.map((client) => (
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
              ["billingFrequency", "Billing Frequency", "text"],
              ["clientType", "Client Type", "text"],
              ["noOfDesks", "No. of Desks", "number"],
              ["deskRate", "Desk Rate", "number"],
              ["revenue", "Revenue", "number"],
              ["totalTerm", "Total Term", "number"],
              ["annualIncrement", "Annual Increment (%)", "number"],
            ].map(([name, label, type]) => (
              <Controller
                key={name}
                name={name}
                control={addControl}
                render={({ field }) => (
                  <TextField
                    {...field}
                    value={field.value ?? ""}
                    type={type}
                    select={name === "billingFrequency" || name === "clientType"}
                    label={label}
                    size="small"
                    fullWidth
                    disabled
                  >
                    {name === "billingFrequency" || name === "clientType" ? (
                      [
                        ...(name === "billingFrequency"
                          ? ["Yearly", "Monthly", "Half-Yearly"]
                          : ["Annual Client", "Flexy Desk Client"]),
                      ].map((option) => (
                        <MenuItem key={option} value={option}>
                          {option}
                        </MenuItem>
                      ))
                    ) : null}
                  </TextField>
                )}
              />
            ))}

            {[
              ["rentDate", "Rent Date"],
              ["pastDueDate", "Past Due Date"],
              ["nextIncrementDate", "Next Increment Date"],
              ["invoiceUploadedAt", "Invoice Upload Date"],
            ].map(([name, label]) => (
              <Controller
                key={name}
                name={name}
                control={addControl}
                render={({ field }) => (
                  <DatePicker
                    {...field}
                    value={field.value ?? null}
                    label={label}
                    format="DD-MM-YYYY"
                    disabled={!["rentDate", "invoiceUploadedAt"].includes(name)}
                    maxDate={["rentDate", "invoiceUploadedAt"].includes(name) ? dayjs() : undefined}
                    slotProps={{
                      textField: {
                        size: "small",
                        fullWidth: true,
                        disabled: !["rentDate", "invoiceUploadedAt"].includes(name),
                      },
                    }}
                  />
                )}
              />
            ))}

            <Controller
              name="rentStatus"
              control={addControl}
              render={({ field }) => (
                <TextField
                  {...field}
                  select
                  label="Paid/Rent Status"
                  size="small"
                  fullWidth
                >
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
    </div>
  );
};

export default CoWorking;
