import { useEffect, useMemo, useState } from "react";
import { useLocation } from "react-router-dom";
import { Controller, useForm } from "react-hook-form";
import { useMutation, useQuery } from "@tanstack/react-query";
import { MenuItem, TextField } from "@mui/material";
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
import { inrFormat } from "../../../utils/currencyFormat";
import { queryClient } from "../../../main";
import CommonManageModal from "../../../components/Forms/CommonManageModal";
import { FormSection } from "../../../components/Forms/FormLayout";
import useBillingBuildingFilter from "../../../hooks/useBillingBuildingFilter";

const WORKATION_INVOICE_FILTERS = [
  { label: "All", value: "all" },
  { label: "Paid", value: "paid" },
  { label: "Unpaid", value: "unpaid" },
];

const getNormalizedStatus = (status) =>
  String(status || "").trim().toLowerCase();

const getNumericAmount = (value) =>
  parseFloat(String(value || "0").replace(/,/g, "")) || 0;

const getWorkationTaxCalculations = (taxableAmount, gstRate = 18) => {
  const hasValue = String(taxableAmount ?? "").trim() !== "";
  if (!hasValue) {
    return {
      gst: "",
      totalAmount: "",
    };
  }

  const taxable = getNumericAmount(taxableAmount);
  const gst = Number(((taxable * gstRate) / 100).toFixed(2));
  const totalAmount = Number((taxable + gst).toFixed(2));

  return { gst, totalAmount };
};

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

const getEmptyWorkationFormValues = () => ({
  selectedClient: "",
  documentType: "",
  nameOfClient: "",
  clientInvoiceName: "",
  particulars: "",
  taxableAmount: "",
  gstRate: 18,
  gst: "",
  totalAmount: "",
  date: dayjs(),
  status: "Unpaid",
  invoiceUploadedAt: dayjs(),
  invoiceFile: null,
});

const WorkationInvoiceActions = ({ row, onView, onEdit }) => (
  <div className="flex items-center justify-start gap-0.5 w-full pl-2">
    <button
      type="button"
      aria-label="View invoice details"
      onClick={() => onView(row)}
      className="rounded p-2 text-gray-500 hover:bg-slate-100 hover:text-primary"
    >
      <MdOutlineRemoveRedEye size={18} />
    </button>

    <ThreeDotMenu
      rowId={row?._id || row?.id}
      menuItems={[
        {
          label: "Edit",
          onClick: () => onEdit(row),
        },
      ]}
    />
  </div>
);

const Workations = ({ showChart = true, showInvoiceProjections = false }) => {
  const location = useLocation();
  const selectBillingRows = useBillingBuildingFilter();
  const isSalesMixBagRevenue = location.pathname.includes("/mix-bag/revenue/");
  const axios = useAxiosPrivate();
  const [viewRow, setViewRow] = useState(null);
  const [editRow, setEditRow] = useState(null);
  const [modalMode, setModalMode] = useState(null);
  const [invoiceStatusFilter, setInvoiceStatusFilter] = useState("all");
  const [selectedFY, setSelectedFY] = useState(getCurrentFinancialYearLabel());

  const { control, handleSubmit, reset, setValue, watch } = useForm({
    defaultValues: getEmptyWorkationFormValues(),
  });

  const selectedClientValue = watch("selectedClient");
  const clientNameValue = watch("nameOfClient");
  const taxableAmountValue = watch("taxableAmount");
  const gstRateValue = watch("gstRate");
  const gstValue = watch("gst");

  const { data: workationRevenue = [], isLoading: isWorkationLoading } =
    useQuery({
      queryKey: ["workationData"],
      select: selectBillingRows,
      queryFn: async () => {
        const response = await axios.get("/api/sales/get-workation-revenue");
        return Array.isArray(response.data) ? response.data : [];
      },
    });

  const { data: workationClients = [] } = useQuery({
    queryKey: ["workationClients"],
    select: selectBillingRows,
    queryFn: async () => {
      const response = await axios.get("/api/sales/get-workation-clients");
      return Array.isArray(response.data) ? response.data : [];
    },
  });

  const clientOptions = useMemo(
    () =>
      workationClients
        .filter(
          (client) => client?.clientName && client?.isActive !== false,
        )
        .map((client) => ({
          value: client._id ? String(client._id) : `name:${client.clientName}`,
          label: client.clientName,
          clientId: client._id ? String(client._id) : "",
          particulars: client.particulars || "",
        })),
    [workationClients],
  );

  useEffect(() => {
    const { gst, totalAmount } = getWorkationTaxCalculations(
      taxableAmountValue,
      gstRateValue,
    );
    setValue("gst", gst, { shouldDirty: false });
    setValue("totalAmount", totalAmount, { shouldDirty: false });
  }, [setValue, taxableAmountValue, gstRateValue]);

  const tableData = useMemo(
    () =>
      isWorkationLoading
        ? []
        : workationRevenue.map((item) => {
            const invoice = item.invoice || {};
            const clientName =
              item.client?.clientName || item.nameOfClient || "-";

            return {
              ...item,
              id: item._id,
              clientName,
              nameOfClient: item.nameOfClient || clientName,
              clientInvoiceName: item.clientInvoiceName || "",
              particulars: item.particulars || "-",
              taxableAmount: getNumericAmount(item.taxableAmount),
              gst: getNumericAmount(item.gst),
              totalAmount: getNumericAmount(item.totalAmount),
              date: item.date,
              status: item.status || "Unpaid",
              normalizedStatus: getNormalizedStatus(item.status || "Unpaid"),
              invoice: invoice || null,
              invoiceName: invoice.name || item.invoiceName || "-",
              invoiceLink: invoice.link || item.invoiceLink || "-",
              invoiceUploadedAt:
                item.invoiceUploadedAt || invoice.date || null,
              invoiceUploadedByName: getUserDisplayName(
                item.invoiceUploadedBy,
              ),
              invoiceAttached: Boolean(invoice.link),
            };
          })
          .sort((a, b) => new Date(b.date || 0) - new Date(a.date || 0)),
    [isWorkationLoading, workationRevenue],
  );
  const filteredTableData = useMemo(
    () =>
      showInvoiceProjections && invoiceStatusFilter !== "all"
        ? tableData.filter(
            (item) => item.normalizedStatus === invoiceStatusFilter,
          )
        : tableData,
    [invoiceStatusFilter, showInvoiceProjections, tableData],
  );

  const graphData = useMemo(
    () =>
      isWorkationLoading
        ? []
        : tableData
            .filter((item) => item.normalizedStatus === "paid")
            .map((item) => ({
              ...item,
              taxableAmount: getNumericAmount(item.taxableAmount),
              vertical: "Workation",
            })),
    [isWorkationLoading, tableData],
  );

  const selectedFiscalYearRevenue = useMemo(
    () => graphData.filter((item) => getFinancialYear(item.date) === selectedFY),
    [graphData, selectedFY],
  );

  const maxWorkationAmount = useMemo(
    () =>
      selectedFiscalYearRevenue.reduce(
        (max, item) => Math.max(max, getNumericAmount(item.taxableAmount)),
        0,
      ),
    [selectedFiscalYearRevenue],
  );

  const useLakhsScale = maxWorkationAmount >= 100000;

  const options = useMemo(
    () => ({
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
            w?.globals?.seriesNames?.[seriesIndex] || "Workation";
          const value = series?.[seriesIndex]?.[dataPointIndex] || 0;
          const color = w?.globals?.colors?.[seriesIndex] || "#54C4A7";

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
      colors: ["#54C4A7", "#EB5C45"],
    }),
    [useLakhsScale],
  );

  const openEdit = (row) => {
    setModalMode("edit");
    setEditRow(row);
    const gstRate =
      getNumericAmount(row.taxableAmount) > 0 &&
      getNumericAmount(row.gst) ===
        getWorkationTaxCalculations(row.taxableAmount, 5).gst
        ? 5
        : 18;
    const calculatedAmounts = getWorkationTaxCalculations(
      row.taxableAmount,
      gstRate,
    );
    reset({
      selectedClient: row.client?._id
        ? String(row.client._id)
        : row.nameOfClient
          ? `name:${row.nameOfClient}`
          : "",
      documentType: row.documentType || "",
      nameOfClient: row.nameOfClient || row.clientName || "",
      clientInvoiceName: row.clientInvoiceName || "",
      particulars: row.particulars || "",
      taxableAmount:
        row.taxableAmount !== undefined && row.taxableAmount !== null
          ? row.taxableAmount
          : "",
      gstRate,
      gst: calculatedAmounts.gst,
      totalAmount: calculatedAmounts.totalAmount,
      date: row.date ? dayjs(row.date) : dayjs(),
      status: row.status || "Unpaid",
      invoiceUploadedAt: row.invoiceUploadedAt
        ? dayjs(row.invoiceUploadedAt)
        : dayjs(),
      invoiceFile: row.invoice?.link
        ? { name: row.invoice?.name || "Invoice", url: row.invoice.link }
        : null,
    });
  };

  const openCreate = () => {
    setModalMode("create");
    setEditRow(null);
    reset(getEmptyWorkationFormValues());
  };

  const closeFormModal = () => {
    setModalMode(null);
    setEditRow(null);
    reset(getEmptyWorkationFormValues());
  };

  const { mutate: saveInvoice, isPending: isSavingInvoice } = useMutation({
    mutationFn: async (values) => {
      const formData = new FormData();
      const selectedClient = clientOptions.find(
        (option) => option.value === values.selectedClient,
      );
      formData.append("revenueId", editRow?._id || "");
      formData.append(
        "isProjectedInvoice",
        String(Boolean(editRow?.isProjectedInvoice)),
      );

      [
        ["nameOfClient", values.nameOfClient],
        ["clientInvoiceName", values.clientInvoiceName],
        ["particulars", values.particulars],
        ["taxableAmount", values.taxableAmount],
        ["gst", values.gst],
        ["totalAmount", values.totalAmount],
        ["status", values.status],
        ["documentType", values.documentType],
      ].forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== "") {
          formData.append(key, value);
        }
      });

      if (selectedClient?.clientId) {
        formData.append("clientId", selectedClient.clientId);
        formData.append("client", selectedClient.clientId);
      }

      if (values.date) {
        formData.append("date", dayjs(values.date).toISOString());
      }

      if (values.invoiceUploadedAt) {
        formData.append(
          "invoiceUploadedAt",
          dayjs(values.invoiceUploadedAt).toISOString(),
        );
      }

      if (values.invoiceFile instanceof File) {
        formData.append("client-invoice", values.invoiceFile);
      }

      await axios.patch("/api/sales/workation-revenue-invoice", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });
    },
    onSuccess: () => {
      toast.success(
        modalMode === "edit"
          ? "Workation invoice updated successfully"
          : "Workation added successfully",
      );
      queryClient.invalidateQueries({ queryKey: ["workationData"] });
      queryClient.invalidateQueries({ queryKey: ["workationClients"] });
      closeFormModal();
    },
    onError: (error) =>
      toast.error(
        error.response?.data?.message || "Unable to update invoice",
      ),
  });

  const revenueColumns = [
    { headerName: "Sr No", field: "srNo", width: 90 },
    { headerName: "Client Name", field: "clientName", flex: 1.4 },
    { headerName: "Document Type", field: "documentType", valueFormatter: ({ value }) => value || "-" },
    {
      headerName: "Taxable (INR)",
      field: "taxableAmount",
      flex: 1,
      cellRenderer: (params) => inrFormat(params.value || 0),
    },
    {
      headerName: "GST (INR)",
      field: "gst",
      cellRenderer: (params) => inrFormat(params.value || 0),
    },
    {
      headerName: "Total (INR)",
      field: "totalAmount",
      flex: 1,
      cellRenderer: (params) => inrFormat(params.value || 0),
    },
    {
      headerName: "Status",
      field: "status",
      flex: 1,
      pinned: "right",
      cellRenderer: (params) => <StatusChip status={params.value || "Unpaid"} />,
    },
    {
      headerName: "Actions",
      field: "actions",
      pinned: "right",
      flex: 1,
      sortable: false,
      filter: false,
      cellRenderer: (params) => (
        <button
          type="button"
          aria-label="View invoice details"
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
    { headerName: "Client Name", field: "clientName" },
    { headerName: "Document Type", field: "documentType", valueFormatter: ({ value }) => value || "-" },
    { headerName: "Particulars", field: "particulars" },
    {
      headerName: "Taxable (INR)",
      field: "taxableAmount",
      cellRenderer: (params) => inrFormat(params.value || 0),
    },
    {
      headerName: "GST (INR)",
      field: "gst",
      cellRenderer: (params) => inrFormat(params.value || 0),
    },
    {
      headerName: "Total (INR)",
      field: "totalAmount",
      cellRenderer: (params) => inrFormat(params.value || 0),
    },
    {
      headerName: "Revenue Collection Date",
      field: "date",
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
      flex: 1,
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
      headerName: "Invoice Uploaded At",
      field: "invoiceUploadedAt",
      flex: 1,
      pinned:"right",
      valueFormatter: (params) =>
        params.value ? dayjs(params.value).format("DD-MM-YYYY") : "-",
    },
    {
      headerName: "Status",
      field: "status",
      flex: 1,
      pinned: "right",
      cellRenderer: (params) => <StatusChip status={params.value || "Unpaid"} />,
    },
    {
      headerName: "Actions",
      field: "actions",
      pinned: "right",
      flex:1,
      sortable: false,
      filter: false,
      cellRenderer: (params) => (
        <WorkationInvoiceActions
          row={params.data}
          onView={setViewRow}
          onEdit={openEdit}
        />
      ),
    },
  ];

  return (
    <div className="flex flex-col gap-4">
      {showInvoiceProjections && !isWorkationLoading && (
        <InvoiceStatusChart
          permission={PERMISSIONS.FINANCE_BILLING_WORKATION_PAID_UNPAID_GRAPH.value}
          records={tableData}
          dateKey="date"
          amountKey="taxableAmount"
        />
      )}
      {showChart && !isWorkationLoading ? (
        <FyBarGraph
          graphTitle="ANNUAL MONTHLY WORKATION REVENUES"
          data={graphData}
          chartOptions={options}
          dateKey="date"
          valueKey="taxableAmount"
          selectedFY={selectedFY}
          onSelectedFYChange={setSelectedFY}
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
      ) : null}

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
        toolbarTabs={showInvoiceProjections ? WORKATION_INVOICE_FILTERS : []}
        activeToolbarTab={invoiceStatusFilter}
        onToolbarTabChange={setInvoiceStatusFilter}
        data={filteredTableData}
        tableTitle={
          showInvoiceProjections
            ? "Workation Revenue Client Invoicing"
            : "Monthly Revenue with Client Details"
        }
        totalKey="taxableAmount"
        dateColumn="date"
        exportData
        search
        titleAmountOverride=""
        titleAmountGreen={({ filteredData }) =>
          `INR ${inrFormat(
            filteredData.reduce((sum, item) => {
              if (item.normalizedStatus !== "paid") return sum;
              return sum + getNumericAmount(item.taxableAmount);
            }, 0),
          )}`
        }
        titleAmountRed={({ filteredData }) =>
          `INR ${inrFormat(
            filteredData.reduce((sum, item) => {
              if (item.normalizedStatus !== "unpaid") return sum;
              return sum + getNumericAmount(item.taxableAmount);
            }, 0),
          )}`
        }
        titleAmountTotal={({ rangeTotal }) => `INR ${inrFormat(rangeTotal)}`}
        greenTitle="Paid"
        redTitle="Unpaid"
        totalTitle="Total"
        summaryChipVariant="ticket"
        preserveCurrentMonthRange={showInvoiceProjections}
        getMissingRangeData={undefined}
        headerActions={
          showInvoiceProjections ? (
            <PrimaryButton
              type="button"
              title="Add Workation"
              icon={MdAdd}
              iconSize={22}
              variant="toolbar"
              handleSubmit={openCreate}
            />
          ) : null
        }
        columns={showInvoiceProjections ? billingColumns : revenueColumns}
      />

      {viewRow && (
        <CommonManageModal
          open
          onClose={() => setViewRow(null)}
          title="Workation Invoice Details"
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
              detail={viewRow.nameOfClient || viewRow.clientName || "-"}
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
              detail={`INR ${inrFormat(viewRow.taxableAmount || 0)}`}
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
              detail={`INR ${inrFormat(viewRow.gst || 0)}`}
            />
            <DetalisFormatted
              title="Total Amount"
              detail={`INR ${inrFormat(viewRow.totalAmount || 0)}`}
            />
            <DetalisFormatted
              title="Revenue Collection Date"
              detail={
                viewRow.date ? dayjs(viewRow.date).format("DD-MM-YYYY") : "-"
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
                viewRow.invoiceUploadedAt
                  ? dayjs(viewRow.invoiceUploadedAt).format("DD-MM-YYYY")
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
          title={modalMode === "edit" ? "Edit Workation" : "Add Workation"}
          mode="edit"
          headerIcon={MdReceiptLong}
          sectionIcon={MdReceiptLong}
          formSectionTitle="Workation Invoice Information"
          formId="workation-invoice-form"
          submitLabel={modalMode === "edit" ? "Update Invoice" : "Add Workation"}
          submitIcon={modalMode === "edit" ? MdSave : MdAdd}
          submitDisabled={isSavingInvoice}
          submitLoading={isSavingInvoice}
          onReset={() =>
            modalMode === "edit" ? openEdit(editRow) : openCreate()
          }
          editWidthClass="w-[min(94vw,650px)]"
          editMaxWidth={650}
          footerAlignWithContent
        >
          <form
            id="workation-invoice-form"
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
              name="selectedClient"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  select
                  label="Select Client"
                  size="small"
                  fullWidth
                  disabled={
                    !selectedClientValue &&
                    Boolean(String(clientNameValue || "").trim())
                  }
                  onChange={(event) => {
                    const value = event.target.value;
                    field.onChange(value);

                    if (!value) {
                      setValue("nameOfClient", "", { shouldDirty: true });
                      setValue("particulars", "", { shouldDirty: true });
                      return;
                    }

                    const selectedOption = clientOptions.find(
                      (option) => option.value === value,
                    );

                    if (selectedOption) {
                      setValue("nameOfClient", selectedOption.label, {
                        shouldDirty: true,
                      });
                      setValue("particulars", selectedOption.particulars, {
                        shouldDirty: true,
                      });
                    }
                  }}
                >
                  <MenuItem value="">Select Client</MenuItem>
                  {clientOptions.map((client) => (
                    <MenuItem key={client.value} value={client.value}>
                      {client.label}
                    </MenuItem>
                  ))}
                </TextField>
              )}
            />

            <Controller
              name="nameOfClient"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  label="Client Name"
                  size="small"
                  fullWidth
                  disabled={Boolean(selectedClientValue)}
                  InputProps={{ readOnly: Boolean(selectedClientValue) }}
                  onChange={(event) => {
                    field.onChange(event);
                    if (selectedClientValue) {
                      setValue("selectedClient", "", { shouldDirty: true });
                    }
                  }}
                />
              )}
            />

            <div className="grid grid-cols-1 gap-4 md:col-span-2 md:grid-cols-2">
              <Controller
                name="clientInvoiceName"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label="Client Invoice Name"
                    size="small"
                    fullWidth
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
                  />
                )}
              />
            </div>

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
                      gstValue !== "" ? `GST: INR ${inrFormat(gstValue)}` : ""
                    }
                    FormHelperTextProps={{ sx: { color: "#16a34a" } }}
                  >
                    <MenuItem value={18}>18%</MenuItem>
                    <MenuItem value={5}>5%</MenuItem>
                  </TextField>
                )}
              />

              <Controller
                name="totalAmount"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    type="number"
                    label="Total Amount"
                    size="small"
                    fullWidth
                    disabled
                    InputProps={{ readOnly: true }}
                  />
                )}
              />
            </div>

            <div className="grid grid-cols-1 gap-4 md:col-span-2 md:grid-cols-3">
              <Controller
                name="date"
                control={control}
                render={({ field }) => (
                  <DatePicker
                    {...field}
                    value={field.value || null}
                    onChange={(value) => field.onChange(value)}
                    label="Revenue Collection Date"
                    format="DD-MM-YYYY"
                    slotProps={{
                      textField: { fullWidth: true, size: "small" },
                    }}
                  />
                )}
              />

              <Controller
                name="invoiceUploadedAt"
                control={control}
                render={({ field }) => (
                  <DatePicker
                    {...field}
                    value={field.value || null}
                    onChange={(value) => field.onChange(value)}
                    label="Invoice Upload Date"
                    format="DD-MM-YYYY"
                    slotProps={{
                      textField: {
                        fullWidth: true,
                        size: "small",
                        disabled: true,
                      },
                    }}
                    disabled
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

export default Workations;
