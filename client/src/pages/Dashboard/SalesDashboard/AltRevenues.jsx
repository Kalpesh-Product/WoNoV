import { useEffect, useMemo, useState } from "react";
import { useLocation } from "react-router-dom";
import { Controller, useForm } from "react-hook-form";
import { useMutation, useQuery } from "@tanstack/react-query";
import { MenuItem, TextField } from "@mui/material";
import SalesDashboardPageSkeleton from "./SalesDashboardPageSkeleton";
import {
  MdAdd,
  MdBusiness,
  MdOutlineRemoveRedEye,
  MdPayments,
  MdReceiptLong,
  MdSave,
} from "react-icons/md";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import dayjs from "dayjs";
import { toast } from "sonner";
import useAxiosPrivate from "../../../hooks/useAxiosPrivate";
import WidgetTable from "../../../components/Tables/WidgetTable";
import StatusChip from "../../../components/StatusChip";
import FyBarGraph from "../../../components/graphs/FyBarGraph";
import { InvoiceStatusChart } from "../../../components/graphs/InvoiceBarChart";
import { PERMISSIONS } from "../../../constants/permissions";
import DetalisFormatted from "../../../components/DetalisFormatted";
import UploadFileInput from "../../../components/UploadFileInput";
import PrimaryButton from "../../../components/PrimaryButton";
import ThreeDotMenu from "../../../components/ThreeDotMenu";
import { inrFormatExact } from "../../../utils/currencyFormat";
import { queryClient } from "../../../main";
import CommonManageModal from "../../../components/Forms/CommonManageModal";
import { FormSection } from "../../../components/Forms/FormLayout";
import useBillingBuildingFilter from "../../../hooks/useBillingBuildingFilter";

const ALTERNATE_INVOICE_FILTERS = [
  { label: "All", value: "all" },
  { label: "Paid", value: "paid" },
  { label: "Unpaid", value: "unpaid" },
];

const CENTRAL_MANAGEMENT_FIELDS = {
  selectedClient: "Dempo Biznest LLP",
  name: "Dempo Biznest LLP",
  clientInvoiceName: "Dempo Biznest LLP",
  particulars: "Central Management",
};

const getNormalizedStatus = (status) =>
  String(status || "").trim().toLowerCase();

const getNumericAmount = (value) =>
  parseFloat(String(value || "0").replace(/,/g, "")) || 0;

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

const getUserDisplayName = (user) => {
  if (!user) return "-";
  if (typeof user === "string") return user;
  return (
    user.employeeName ||
    [user.firstName, user.middleName, user.lastName].filter(Boolean).join(" ") ||
    user.name ||
    "-"
  );
};

const getAlternateTaxCalculations = (taxableAmount, gstRate = 18) => {
  const taxable = getNumericAmount(taxableAmount);
  if (String(taxableAmount ?? "").trim() === "") {
    return { gst: "", invoiceAmount: "" };
  }

  const gst = Number(((taxable * gstRate) / 100).toFixed(2));
  const invoiceAmount = Number((taxable + gst).toFixed(2));

  return { gst, invoiceAmount };
};

const getEmptyAlternateFormValues = (centralManagement) => ({
  selectedClient: "",
  documentType: "",
  name: "",
  clientInvoiceName: "",
  particulars: "",
  taxableAmount: "",
  gstRate: 18,
  gst: "",
  invoiceAmount: "",
  invoiceCreationDate: dayjs(),
  invoicePaidDate: dayjs(),
  status: "Unpaid",
  invoiceFile: null,
  ...(centralManagement ? CENTRAL_MANAGEMENT_FIELDS : {}),
});

const AlternateRevenueActions = ({ row, onView, onEdit }) => (
  <div className="flex items-center justify-start gap-0.5 w-full pl-2">
    <button
      type="button"
      aria-label="View alternate revenue details"
      onClick={() => onView(row)}
      className="rounded p-2 text-gray-500 hover:bg-slate-100 hover:text-primary"
    >
      <MdOutlineRemoveRedEye size={18} />
    </button>

    {onEdit && <ThreeDotMenu
      rowId={row?._id || row?.id}
      menuItems={[
        {
          label: "Edit",
          onClick: () => onEdit(row),
        },
      ]}
    />}
  </div>
);

const AltRevenues = ({
  showChart = true,
  particularsGroup,
  canAdd = true,
}) => {
  const location = useLocation();
  const selectBillingRows = useBillingBuildingFilter();
  const isSalesMixBagRevenue = location.pathname.includes("/mix-bag/revenue/");
  const axios = useAxiosPrivate();
  const [viewRow, setViewRow] = useState(null);
  const [editRow, setEditRow] = useState(null);
  const [modalMode, setModalMode] = useState(null);
  const [invoiceStatusFilter, setInvoiceStatusFilter] = useState("all");
  const [selectedFY, setSelectedFY] = useState(getCurrentFinancialYearLabel());
  const isBillingView = !showChart;
  const centralManagement = particularsGroup === "centre-management";
  const accessContext = isBillingView ? "invoicing" : "revenue";
  const amountKey = centralManagement ? "invoiceAmount" : "taxableAmount";
  const revenueLabel = centralManagement ? "Central Management" : "Alternate Revenue";
  const addLabel = centralManagement ? "Add Central Management" : "Add Alternate";
  const chartTitle = centralManagement
    ? "ANNUAL MONTHLY CENTRAL MANAGEMENT AMOUNTS"
    : "ANNUAL MONTHLY ALTERNATE REVENUES";
  const tableTitle = centralManagement
    ? isBillingView ? "Central Management Client Invoicing" : "Monthly Central Management Details"
    : isBillingView ? "Alternate Revenue Source Invoicing" : "Monthly Revenue with Source Details";

  const { control, handleSubmit, reset, setValue, watch } = useForm({
    defaultValues: getEmptyAlternateFormValues(centralManagement),
  });

  const selectedClientValue = watch("selectedClient");
  const clientNameValue = watch("name");
  const taxableAmountValue = watch("taxableAmount");
  const gstRateValue = watch("gstRate");
  const gstValue = watch("gst");

  const { data: alternateRevenue = [], isLoading: isLoadingAlternateRevenue, isError } =
    useQuery({
      queryKey: particularsGroup
        ? ["alternateRevenue", particularsGroup, centralManagement ? accessContext : null]
        : ["alternateRevenue"],
      select: selectBillingRows,
      queryFn: async () => {
        const response = await axios.get("/api/sales/get-alternate-revenue", {
          params: { particularsGroup, accessContext: centralManagement ? accessContext : undefined },
        });
        return Array.isArray(response.data) ? response.data : [];
      },
    });

  const { data: alternateClients = [] } = useQuery({
    queryKey: ["alternateClients"],
    enabled: !centralManagement,
    select: selectBillingRows,
    queryFn: async () => {
      const response = await axios.get("/api/sales/get-alternate-clients");
      return Array.isArray(response.data) ? response.data : [];
    },
  });

  useEffect(() => {
    const { gst, invoiceAmount } = getAlternateTaxCalculations(
      taxableAmountValue,
      gstRateValue,
    );
    setValue("gst", gst, { shouldDirty: false });
    setValue("invoiceAmount", invoiceAmount, { shouldDirty: false });
  }, [setValue, taxableAmountValue, gstRateValue]);

  const alternateRevenueRows = useMemo(
    () =>
      alternateRevenue.flatMap((monthData, monthIndex) => {
        if (Array.isArray(monthData?.revenue)) {
          return monthData.revenue.map((item, index) => ({
            ...item,
            id: item._id || `${monthData.month || monthIndex}-${index}`,
          }));
        }

        return [
          {
            ...monthData,
            id: monthData?._id || monthData?.id || `alt-${monthIndex}`,
          },
        ];
      }),
    [alternateRevenue],
  );

  const tableData = useMemo(
    () =>
      alternateRevenueRows.map((item) => {
        const invoice = item.invoice || {};

        return {
          ...item,
          name: item.name || "-",
          clientName: item.name || item.clientName || "-",
          clientInvoiceName: item.clientInvoiceName || "-",
          particulars: item.particulars || "-",
          taxableAmount: getNumericAmount(item.taxableAmount),
          gst: getNumericAmount(item.gst),
          invoiceAmount: getNumericAmount(item.invoiceAmount),
          invoiceCreationDate: item.invoiceCreationDate,
          invoicePaidDate: item.invoicePaidDate || invoice.date || null,
          status: item.status || "Unpaid",
          normalizedStatus: getNormalizedStatus(item.status || "Unpaid"),
          invoice: invoice || null,
          invoiceName: invoice.name || item.invoiceName || "-",
          invoiceLink: invoice.link || item.invoiceLink || "-",
          invoiceAttached: Boolean(invoice.link),
          invoiceUploadedByName: getUserDisplayName(item.invoiceUploadedBy),
        };
      }),
    [alternateRevenueRows],
  );
  const filteredTableData = useMemo(
    () =>
      isBillingView && invoiceStatusFilter !== "all"
        ? tableData.filter(
            (item) => item.normalizedStatus === invoiceStatusFilter,
          )
        : tableData,
    [invoiceStatusFilter, isBillingView, tableData],
  );

  const clientOptions = useMemo(
    () =>
      alternateClients
        .filter(
          (client) => client?.clientName && client?.isActive !== false,
        )
        .map((client) => ({
          value: client.clientName,
          label: client.clientName,
          particulars: client.particulars || "",
        }))
        .sort((first, second) => first.label.localeCompare(second.label)),
    [alternateClients],
  );

  const graphData = useMemo(
    () =>
      isLoadingAlternateRevenue
        ? []
        : tableData
            .filter((item) => item.normalizedStatus === "paid")
            .map((item) => ({
              ...item,
              vertical: revenueLabel,
            })),
    [isLoadingAlternateRevenue, revenueLabel, tableData],
  );

  const selectedFiscalYearRevenue = useMemo(
    () =>
      graphData.filter(
        (item) => getFinancialYear(item.invoiceCreationDate) === selectedFY,
      ),
    [graphData, selectedFY],
  );

  const maxAlternateRevenueAmount = useMemo(
    () =>
      selectedFiscalYearRevenue.reduce(
        (max, item) => Math.max(max, getNumericAmount(item[amountKey])),
        0,
      ),
    [amountKey, selectedFiscalYearRevenue],
  );

  const useLakhsScale = maxAlternateRevenueAmount >= 100000;

  const options = useMemo(
    () => ({
      dataLabels: {
        enabled: true,
        formatter: function (val) {
          return inrFormatExact(val);
        },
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
          text: useLakhsScale ? "Amount In Lakhs (INR)" : "Amount (INR)",
        },
        labels: {
          formatter: (val) =>
            useLakhsScale
              ? `${Number(val / 100000).toLocaleString("en-IN", {
                  maximumFractionDigits: 1,
                })}`
              : `${Number(val).toLocaleString("en-IN", {
                  maximumFractionDigits: 0,
                })}`,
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
            w?.globals?.seriesNames?.[seriesIndex] || "Alternate Revenue";
          const value = series?.[seriesIndex]?.[dataPointIndex] || 0;
          const color = w?.globals?.colors?.[seriesIndex] || "#1976D2";

          return `
          <div style="min-width: 160px; background: #ffffff; border-radius: 8px; overflow: hidden; box-shadow: 0 4px 14px rgba(15, 23, 42, 0.18); border: 1px solid #e5e7eb;">
            <div style="background: #eef2f6; color: #1f2937; font-size: 12px; padding: 8px 12px; border-bottom: 1px solid #dbe1e8;">
              ${label}
            </div>
            <div style="display: flex; align-items: center; gap: 8px; padding: 10px 12px; font-size: 12px; color: #111827;">
              <span style="width: 12px; height: 12px; border-radius: 999px; background: ${color}; display: inline-block;"></span>
              <span>${seriesName}:</span>
              <span style="font-weight: 700;">INR ${inrFormatExact(value)}</span>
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
      colors: ["#1976D2"],
    }),
    [useLakhsScale],
  );

  const openCreate = () => {
    setModalMode("create");
    setEditRow(null);
    reset(getEmptyAlternateFormValues(centralManagement));
  };

  const openEdit = (row) => {
    setModalMode("edit");
    setEditRow(row);

    const gstRate =
      getNumericAmount(row.taxableAmount) > 0 &&
      getNumericAmount(row.gst) ===
        getAlternateTaxCalculations(row.taxableAmount, 5).gst
        ? 5
        : 18;
    const calculatedAmounts = getAlternateTaxCalculations(
      row.taxableAmount,
      gstRate,
    );

    reset({
      selectedClient: clientOptions.some(
        (option) => option.value === row.name,
      )
        ? row.name
        : "",
      documentType: row.documentType || "",
      name: row.name || "",
      clientInvoiceName: row.clientInvoiceName || "",
      particulars: row.particulars || "",
      taxableAmount:
        row.taxableAmount !== undefined && row.taxableAmount !== null
          ? row.taxableAmount
          : "",
      gstRate,
      gst: calculatedAmounts.gst,
      invoiceAmount: calculatedAmounts.invoiceAmount,
      invoiceCreationDate: row.invoiceCreationDate
        ? dayjs(row.invoiceCreationDate)
        : dayjs(),
      invoicePaidDate: row.invoicePaidDate
        ? dayjs(row.invoicePaidDate)
        : dayjs(),
      status: row.status || "Unpaid",
      invoiceFile: row.invoice?.link
        ? { name: row.invoice?.name || "Invoice", url: row.invoice.link }
        : null,
    });
  };

  const closeFormModal = () => {
    setModalMode(null);
    setEditRow(null);
    reset(getEmptyAlternateFormValues(centralManagement));
  };

  const { mutate: saveAlternateRevenue, isPending: isSavingAlternateRevenue } =
    useMutation({
      mutationFn: async (values) => {
        const identity = centralManagement ? CENTRAL_MANAGEMENT_FIELDS : values;
        const formData = new FormData();
        formData.append("revenueId", editRow?._id || "");
        if (editRow?.name) {
          formData.append("originalClientName", editRow.name);
        }

        [
          ["name", identity.name || identity.selectedClient],
          ["clientInvoiceName", identity.clientInvoiceName],
          ["particulars", identity.particulars],
          ["taxableAmount", values.taxableAmount],
          ["gstRate", values.gstRate],
          ["gst", values.gst],
          ["invoiceAmount", values.invoiceAmount],
          ["status", values.status],
          ["documentType", values.documentType],
        ].forEach(([key, value]) => {
          if (value !== undefined && value !== null && value !== "") {
            formData.append(key, value);
          }
        });

        if (values.invoiceCreationDate) {
          formData.append(
            "invoiceCreationDate",
            dayjs(values.invoiceCreationDate).toISOString(),
          );
        }

        if (values.invoicePaidDate) {
          formData.append(
            "invoicePaidDate",
            dayjs(values.invoicePaidDate).toISOString(),
          );
        }

        if (values.invoiceFile instanceof File) {
          formData.append("client-invoice", values.invoiceFile);
        }

        const config = {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        };
        if (centralManagement) {
          await axios.post("/api/sales/create-alternate-revenue", formData, {
            ...config,
            params: { particularsGroup, accessContext },
          });
        } else {
          await axios.patch("/api/sales/alternate-revenue-invoice", formData, config);
        }
      },
      onSuccess: () => {
        toast.success(
          modalMode === "edit"
            ? "Alternate revenue updated successfully"
            : `${revenueLabel} added successfully`,
        );
        queryClient.invalidateQueries({ queryKey: ["alternateRevenue"] });
        queryClient.invalidateQueries({ queryKey: ["alternateClients"] });
        queryClient.invalidateQueries({ queryKey: ["view-clients-alternate"] });
        closeFormModal();
      },
      onError: (error) =>
        toast.error(
          error.response?.data?.message || `Unable to save ${revenueLabel.toLowerCase()}`,
        ),
    });

  const revenueColumns = [
    { headerName: "Sr No", field: "srNo", width: 90 },
    { headerName: "Particulars", field: "particulars", minWidth: 190, flex: 1.2 },
    { headerName: "Document Type", field: "documentType", valueFormatter: ({ value }) => value || "-" },
    {
      headerName: "Taxable Amount (INR)",
      field: "taxableAmount",
      minWidth: 170,
      cellRenderer: (params) => inrFormatExact(params.value),
    },
    {
      headerName: "Revenue Collection Date",
      field: "invoiceCreationDate",
      minWidth: 180,
      valueFormatter: (params) =>
        params.value ? dayjs(params.value).format("DD-MM-YYYY") : "-",
    },
    {
      headerName: "Invoice Paid Date",
      field: "invoicePaidDate",
      minWidth: 170,
      valueFormatter: (params) =>
        params.value ? dayjs(params.value).format("DD-MM-YYYY") : "-",
    },
    {
      headerName: "GST (INR)",
      field: "gst",
      minWidth: 130,
      cellRenderer: (params) => inrFormatExact(params.value),
    },
    {
      headerName: "Status",
      field: "status",
      minWidth: 120,
      pinned: "right",
      cellRenderer: (params) => <StatusChip status={params.value || "Unpaid"} />,
    },
    {
      headerName: "Actions",
      field: "actions",
      pinned: "right",
      minWidth: 100,
      sortable: false,
      filter: false,
      cellRenderer: (params) => (
        <button
          type="button"
          aria-label="View alternate revenue details"
          onClick={() => setViewRow(params.data)}
          className="rounded p-2 text-gray-500 hover:bg-slate-100 hover:text-primary"
        >
          <MdOutlineRemoveRedEye size={18} />
        </button>
      ),
    },
  ];

  const billingColumns = [
    { headerName: "Sr No", field: "srNo", width: 90 },
    { headerName: "Client Name", field: "clientName"},
    { headerName: "Document Type", field: "documentType", valueFormatter: ({ value }) => value || "-" },
    { headerName: "Particulars", field: "particulars"},
    {
      headerName: "Taxable Amount (INR)",
      field: "taxableAmount",
      cellRenderer: (params) => inrFormatExact(params.value),
    },
    {
      headerName: "GST (INR)",
      field: "gst",
      cellRenderer: (params) => inrFormatExact(params.value),
    },
    {
      headerName: "Invoice Amount (INR)",
      field: "invoiceAmount",
      cellRenderer: (params) => inrFormatExact(params.value),
    },
    {
      headerName: "Revenue Collection Date",
      field: "invoiceCreationDate",
      valueFormatter: (params) =>
        params.value ? dayjs(params.value).format("DD-MM-YYYY") : "-",
    },
    {
      headerName: "Client Invoice Name",
      field: "clientInvoiceName",
      valueFormatter: (params) => params.value || "-",
    },
    {
      headerName: "Invoice Link",
      field: "invoiceLink",
      flex:1,
      pinned:"right",
      cellRenderer: (params) =>
        params.value && params.value !== "-" ? (
          <a
            href={params.value}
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
      headerName: "Invoice Paid Date",
      field: "invoicePaidDate",
      flex:1,
      pinned:"right",
      valueFormatter: (params) =>
        params.value ? dayjs(params.value).format("DD-MM-YYYY") : "-",
    },
    {
      headerName: "Status",
      field: "status",
      flex:1,
      pinned: "right",
      cellRenderer: (params) => <StatusChip status={params.value || "Unpaid"} />,
    },
    {
      headerName: "Actions",
      field: "actions",
      minWidth: 110,
      pinned: "right",
      sortable: false,
      filter: false,
      cellRenderer: (params) => (
        <AlternateRevenueActions
          row={params.data}
          onView={setViewRow}
          onEdit={centralManagement ? undefined : openEdit}
        />
      ),
    },
  ];

  const columns = isBillingView || centralManagement ? billingColumns : revenueColumns;

  if (centralManagement && isError) {
    return <p>Unable to load central management records. Please try again.</p>;
  }

  return (
    <div className="flex flex-col gap-4">
      {isBillingView && !isLoadingAlternateRevenue && (
        <InvoiceStatusChart
          permission={centralManagement
            ? PERMISSIONS.FINANCE_BILLING_CENTRAL_MANAGEMENT_PAID_UNPAID_GRAPH.value
            : PERMISSIONS.FINANCE_BILLING_ALTERNATE_PAID_UNPAID_GRAPH.value}
          records={tableData}
          dateKey="invoiceCreationDate"
          amountKey={amountKey}
        />
      )}
      {showChart && (isLoadingAlternateRevenue ? (
        <SalesDashboardPageSkeleton chartTitle={chartTitle} />
      ) : (
        <FyBarGraph
          graphTitle={chartTitle}
          chartOptions={options}
          data={graphData}
          dateKey="invoiceCreationDate"
          valueKey={amountKey}
          titleAmount={centralManagement ? `INR ${inrFormatExact(
            selectedFiscalYearRevenue.reduce((sum, item) => sum + item.invoiceAmount, 0),
          )}` : undefined}
          selectedFY={selectedFY}
          onSelectedFYChange={setSelectedFY}
          disableHoverCrosshair
          totalHeaderChip={isSalesMixBagRevenue && showChart}
          sectionBorderColor={isSalesMixBagRevenue && showChart ? "#e5ebf3" : undefined}
          sectionBodyBorderColor={isSalesMixBagRevenue && showChart ? "#e5ebf3" : undefined}
          headerStyle={isSalesMixBagRevenue && showChart ? {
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
          bodyStyle={isSalesMixBagRevenue && showChart ? { border: 0, borderTop: 0, borderRadius: 0 } : undefined}
          containerStyle={isSalesMixBagRevenue && showChart ? {
            boxSizing: "border-box",
            padding: "12px",
            border: "1px solid #e5e7eb",
            borderRadius: "16px",
            background: "#fff",
            boxShadow: "0 3px 10px rgba(30, 61, 115, 0.09)",
          } : undefined}
        />
      ))}

      {isLoadingAlternateRevenue ? (
        <SalesDashboardPageSkeleton tableTitle={tableTitle} />
      ) : (
        <WidgetTable
          standardTableStyle={
            (isSalesMixBagRevenue && showChart) || isBillingView
          }
          searchAlignment={isSalesMixBagRevenue && showChart ? "left" : undefined}
          exportButtonVariant={isSalesMixBagRevenue && showChart ? "light" : undefined}
          rowHeight={isSalesMixBagRevenue && showChart ? 46 : 50}
          titleDivider={isSalesMixBagRevenue && showChart}
          titleClassName={isSalesMixBagRevenue && showChart ? "!text-title" : ""}
          centerDateControls={
            (isSalesMixBagRevenue && showChart) || isBillingView
          }
          tableContainerClassName={
            isSalesMixBagRevenue && showChart
              ? "sales-mix-bag-revenue-table"
              : centralManagement && isBillingView
                ? "central-management-invoicing-table"
                : ""
          }
          toolbarTabs={isBillingView ? ALTERNATE_INVOICE_FILTERS : []}
          activeToolbarTab={invoiceStatusFilter}
          onToolbarTabChange={setInvoiceStatusFilter}
          tableTitle={tableTitle}
          data={filteredTableData}
          dateColumn="invoiceCreationDate"
          totalKey={amountKey}
          exportData
          search
          preserveCurrentMonthRange={isBillingView}
          titleAmountOverride=""
          titleAmountGreen={({ filteredData }) =>
            `INR ${inrFormatExact(
              filteredData.reduce((sum, item) => {
                if (item.normalizedStatus !== "paid") return sum;
                return sum + item[amountKey];
              }, 0),
            )}`
          }
          titleAmountRed={({ filteredData }) =>
            `INR ${inrFormatExact(
              filteredData.reduce((sum, item) => {
                if (item.normalizedStatus !== "unpaid") return sum;
                return sum + item[amountKey];
              }, 0),
            )}`
          }
          titleAmountTotal={({ rangeTotal }) => `INR ${inrFormatExact(rangeTotal)}`}
          greenTitle="Paid"
          redTitle="Unpaid"
          totalTitle="Total"
          summaryChipVariant="ticket"
          headerActions={
            isBillingView && canAdd ? (
              <PrimaryButton
                type="button"
                title={addLabel}
                icon={MdAdd}
                iconSize={22}
                variant="toolbar"
                handleSubmit={openCreate}
              />
            ) : null
          }
          columns={columns}
        />
      )}

      {viewRow && (
        <CommonManageModal
          open
          onClose={() => setViewRow(null)}
          title={`${revenueLabel} Details`}
          mode="view"
          headerIcon={MdReceiptLong}
          viewWidthClass="w-[min(94vw,650px)]"
          viewHeightClass="h-auto max-h-[90vh]"
        >
          <div className="flex w-full flex-col gap-4">
            <FormSection
              title="Client Details"
              icon={MdBusiness}
              fullWidth
              bodyClassName="!block !p-4"
            >
              <div className="flex flex-col gap-2">
            <DetalisFormatted
              title="Client Name"
              detail={viewRow.name || viewRow.clientName || "-"}
            />
            <DetalisFormatted
              title="Document Type"
              detail={viewRow.documentType || "-"}
            />
            <DetalisFormatted
              title="Client Invoice Name"
              detail={viewRow.clientInvoiceName || "-"}
            />
            <DetalisFormatted
              title="Particulars"
              detail={viewRow.particulars || "-"}
            />
              </div>
            </FormSection>

            <FormSection
              title="Payment Details"
              icon={MdPayments}
              fullWidth
              bodyClassName="!block !p-4"
            >
              <div className="flex flex-col gap-2">
            <DetalisFormatted
              title="Taxable Amount"
              detail={`INR ${inrFormatExact(viewRow.taxableAmount)}`}
            />
            <DetalisFormatted
              title="GST %"
              detail={
                viewRow.taxableAmount
                  ? `${Number(((viewRow.gst / viewRow.taxableAmount) * 100).toFixed(2))}%`
                  : "-"
              }
            />
            <DetalisFormatted
              title="GST Amount"
              detail={`INR ${inrFormatExact(viewRow.gst)}`}
            />
            <DetalisFormatted
              title="Invoice Amount"
              detail={`INR ${inrFormatExact(viewRow.invoiceAmount)}`}
            />
            <DetalisFormatted
              title="Revenue Collection Date"
              detail={
                viewRow.invoiceCreationDate
                  ? dayjs(viewRow.invoiceCreationDate).format("DD-MM-YYYY")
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
              title="Invoice Attached"
              detail={viewRow.invoice?.link ? "Yes" : "No"}
            />
            <DetalisFormatted
              title="Invoice Link"
              detail={
                viewRow.invoice?.link ? (
                  <a
                    href={viewRow.invoice.link}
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
              title="Invoice Uploaded At"
              detail={
                viewRow.invoicePaidDate
                  ? dayjs(viewRow.invoicePaidDate).format("DD-MM-YYYY")
                  : "-"
              }
            />
            <DetalisFormatted
              title="Invoice Uploaded By"
              detail={viewRow.invoiceUploadedByName || "-"}
            />
            <DetalisFormatted
              title="Paid/Rent Status"
              detail={viewRow.status || "Unpaid"}
            />
              </div>
            </FormSection>
          </div>
        </CommonManageModal>
      )}

      {modalMode && (
        <CommonManageModal
          open
          onClose={closeFormModal}
          title={modalMode === "edit" ? "Edit Alternate" : addLabel}
          mode="edit"
          headerIcon={MdReceiptLong}
          sectionIcon={MdReceiptLong}
          formSectionTitle={`${revenueLabel} Information`}
          formId="alternate-revenue-form"
          submitLabel={modalMode === "edit" ? "Update Alternate" : addLabel}
          submitIcon={modalMode === "edit" ? MdSave : MdAdd}
          submitDisabled={isSavingAlternateRevenue}
          submitLoading={isSavingAlternateRevenue}
          onReset={() =>
            modalMode === "edit" ? openEdit(editRow) : openCreate()
          }
          editWidthClass="w-[min(94vw,650px)]"
          editMaxWidth={650}
          footerAlignWithContent
        >
          <form
            id="alternate-revenue-form"
            onSubmit={handleSubmit(saveAlternateRevenue)}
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
            <div className="grid grid-cols-1 gap-4 md:col-span-2 md:grid-cols-2">
              <Controller
                name="selectedClient"
                control={control}
                render={({ field, fieldState }) => (
                  <TextField
                    {...field}
                    select
                    label="Select Client"
                    size="small"
                    fullWidth
                    displayEmpty
                    disabled={
                      centralManagement || (!selectedClientValue &&
                      Boolean(String(clientNameValue || "").trim()))
                    }
                    onChange={(event) => {
                      const value = event.target.value;
                      field.onChange(value);
                      const selectedOption = clientOptions.find(
                        (option) => option.value === value,
                      );
                      setValue("name", selectedOption?.label || "", {
                        shouldDirty: true,
                      });
                      setValue("particulars", selectedOption?.particulars || "", {
                        shouldDirty: true,
                      });
                    }}
                    error={!!fieldState.error}
                    helperText={fieldState.error?.message}
                  >
                    <MenuItem value="">Select Client</MenuItem>
                    {centralManagement && <MenuItem value={CENTRAL_MANAGEMENT_FIELDS.selectedClient}>
                      {CENTRAL_MANAGEMENT_FIELDS.selectedClient}
                    </MenuItem>}
                    {clientOptions.map((client) => (
                      <MenuItem key={client.value} value={client.value}>
                        {client.label}
                      </MenuItem>
                    ))}
                  </TextField>
                )}
              />

              <Controller
                name="name"
                control={control}
                render={({ field, fieldState }) => (
                  <TextField
                    {...field}
                    label="Client Name"
                    size="small"
                    fullWidth
                    disabled={centralManagement || Boolean(selectedClientValue)}
                    error={!!fieldState.error}
                    helperText={fieldState.error?.message}
                  />
                )}
              />
            </div>

            <Controller
              name="clientInvoiceName"
              control={control}
              render={({ field, fieldState }) => (
                <TextField
                  {...field}
                  label="Client Invoice Name"
                  size="small"
                  fullWidth
                  disabled={centralManagement}
                  error={!!fieldState.error}
                  helperText={fieldState.error?.message}
                />
              )}
            />

            <Controller
              name="particulars"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  label="Particulars"
                  size="small"
                  fullWidth
                  disabled={centralManagement}
                />
              )}
            />

            <div className="grid grid-cols-1 gap-4 md:col-span-2 md:grid-cols-3">
              <Controller
                name="taxableAmount"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    type="number"
                    label="Taxable Amount"
                    size="small"
                    fullWidth
                    slotProps={{ htmlInput: { step: "any" } }}
                  />
                )}
              />

              <Controller
                name="gstRate"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    select
                    label="GST (%)"
                    size="small"
                    fullWidth
                    helperText={
                      gstValue !== "" ? `GST: INR ${inrFormatExact(gstValue)}` : ""
                    }
                    FormHelperTextProps={{ sx: { color: "#16a34a" } }}
                  >
                    <MenuItem value={18}>18%</MenuItem>
                    <MenuItem value={5}>5%</MenuItem>
                  </TextField>
                )}
              />

              <Controller
                name="invoiceAmount"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    type="number"
                    label="Invoice Amount"
                    size="small"
                    fullWidth
                    slotProps={{ htmlInput: { step: "any" } }}
                    disabled
                    InputProps={{ readOnly: true }}
                  />
                )}
              />
            </div>

            <div className="grid grid-cols-1 gap-4 md:col-span-2 md:grid-cols-3">
              <Controller
                name="invoiceCreationDate"
                control={control}
                render={({ field }) => (
                  <DatePicker
                    {...field}
                    value={field.value || null}
                    onChange={(value) => field.onChange(value)}
                    label="Revenue Collection Date"
                    format="DD-MM-YYYY"
                    slotProps={{ textField: { fullWidth: true, size: "small" } }}
                  />
                )}
              />

              <Controller
                name="invoicePaidDate"
                control={control}
                render={({ field }) => (
                  <DatePicker
                    {...field}
                    value={field.value || null}
                    onChange={(value) => field.onChange(value)}
                    label="Invoice Paid Date"
                    format="DD-MM-YYYY"
                    disabled
                    slotProps={{ textField: { fullWidth: true, size: "small" } }}
                  />
                )}
              />

              <Controller
                name="status"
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
            </div>

            <Controller
              name="invoiceFile"
              control={control}
              render={({ field }) => (
                <div className="md:col-span-2">
                  <UploadFileInput
                    value={field.value}
                    onChange={field.onChange}
                    allowedExtensions={["pdf", "doc", "docx"]}
                    previewType="pdf"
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

export default AltRevenues;
