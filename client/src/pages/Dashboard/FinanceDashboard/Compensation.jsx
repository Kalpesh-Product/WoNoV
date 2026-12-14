import { useEffect, useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { useLocation } from "react-router-dom";
import { Chip, IconButton } from "@mui/material";
import { MdOutlineRemoveRedEye } from "react-icons/md";
import { toast } from "sonner";
import WidgetTable from "../../../components/Tables/WidgetTable";
import FyBarGraph from "../../../components/graphs/FyBarGraph";
import PrimaryButton from "../../../components/PrimaryButton";
import MuiModal from "../../../components/MuiModal";
import DetalisFormatted from "../../../components/DetalisFormatted";
import RequestBudgetForm from "../../../components/Pages/RequestBudgetForm";
import useAxiosPrivate from "../../../hooks/useAxiosPrivate";
import usePageDepartment from "../../../hooks/usePageDepartment";
import useUserPermissions from "../../../hooks/useUserPermissions";
import { PERMISSIONS } from "../../../constants/permissions";
import { inrFormat } from "../../../utils/currencyFormat";
import { centralManagementMonthlySeries, centralManagementTotals } from "../../../utils/centralManagementTotals";

const formatDate = (value) => value && !Number.isNaN(new Date(value).getTime())
  ? new Date(value).toLocaleDateString("en-GB") : "-";
const displayName = (person) => {
  if (!person) return "-";
  if (typeof person === "string") return person;
  return person.employeeName || [person.firstName, person.middleName, person.lastName].filter(Boolean).join(" ") || person.name || "-";
};
const getInvoices = (row) => {
  const files = row?.invoices?.length ? row.invoices : row?.invoice?.link ? [row.invoice] : [];
  return files.filter((file) => file?.link);
};
const invoiceLinks = (files) => files.length ? files.map((file, index) => (
  <a key={`${file.link}-${index}`} href={file.link} target="_blank" rel="noopener noreferrer" className="text-primary underline">
    {file.name || `Invoice ${index + 1}`}
  </a>
)) : "-";

const Compensation = ({ invoicing = false }) => {
  const axios = useAxiosPrivate();
  const { pathname } = useLocation();
  const department = usePageDepartment();
  const { hasPermission } = useUserPermissions();
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [view, setView] = useState(null);
  const [selectedFY, setSelectedFY] = useState(() => {
    const now = new Date();
    const year = now.getMonth() >= 3 ? now.getFullYear() : now.getFullYear() - 1;
    return `FY ${year}-${String(year + 1).slice(-2)}`;
  });
  const { control, handleSubmit, reset, watch, setValue } = useForm({
    defaultValues: { expanseName: "", expanseType: "Central Management", vendor: "", building: "", unitId: "", actualAmount: null, dueDate: "", typeOfBudget: "Direct Budget" },
  });
  const selectedBuilding = watch("building");
  const accessContext = invoicing ? "invoicing" : "revenue";
  const canRequest = hasPermission(PERMISSIONS.FINANCE_REQUEST_BUDGET_BUTTON.value);
  const canView = /\/finance-dashboard\/(mustaro|stc)(?:\/|$)/i.test(pathname) && hasPermission(
    invoicing ? PERMISSIONS.FINANCE_BILLING_CENTRAL_MANAGEMENT_INVOICING.value : PERMISSIONS.FINANCE_CENTRAL_MANAGEMENT_REVENUE.value,
  );
  const { data: budgets = [], isPending, isError } = useQuery({
    queryKey: ["centreManagementBudgets", accessContext],
    enabled: canView,
    queryFn: async () => {
      const response = await axios.get("/api/budget/company-budget", { params: { expenseTypeGroup: "centre-management", accessContext } });
      return Array.isArray(response.data?.allBudgets) ? response.data.allBudgets : [];
    },
  });
  const { data: alternateRevenue = [], isPending: isAlternatePending, isError: isAlternateError } = useQuery({
    queryKey: ["centreManagementAlternateRevenue", accessContext],
    enabled: canView,
    queryFn: async () => {
      const response = await axios.get("/api/sales/get-alternate-revenue", { params: { particularsGroup: "centre-management", accessContext } });
      return Array.isArray(response.data) ? response.data : [];
    },
  });
  const { data: units = [], isLoading: locationsLoading } = useQuery({
    queryKey: ["units"],
    enabled: canView && invoicing && canRequest,
    queryFn: async () => (await axios.get("/api/company/fetch-units")).data,
  });
  const { data: vendors = [], isLoading: vendorsLoading } = useQuery({
    queryKey: ["budgetVendors", department?._id],
    enabled: canView && invoicing && canRequest && Boolean(department?._id),
    queryFn: async () => {
      const response = await axios.get(`/api/vendors/get-vendors/${department._id}`);
      return Array.isArray(response.data) ? response.data.filter((vendor) => vendor?.status === "Active") : [];
    },
  });
  const filteredUnits = useMemo(() => units.filter((unit) =>
    /dempo/i.test(unit.building?.buildingName || "") && ["002", "004"].includes(String(unit.unitNo || "").trim()),
  ), [units]);
  const uniqueBuildings = useMemo(() => [...new Map(filteredUnits.filter((unit) => unit.building?._id).map((unit) => [unit.building._id, unit.building.buildingName])).entries()], [filteredUnits]);
  useEffect(() => {
    if (!open) return;
    setValue("expanseType", "Central Management");
    const building = uniqueBuildings.find(([, name]) => /dempo.*trade\s+cent(?:er|re)/i.test(name));
    if (building && selectedBuilding !== building[1]) {
      setValue("building", building[1], { shouldValidate: true });
      setValue("unitId", "");
    }
  }, [open, selectedBuilding, setValue, uniqueBuildings]);

  const { mutate: requestBudget, isPending: saving } = useMutation({
    mutationFn: async (data) => axios.post(`/api/budget/request-budget/${department._id}`, { ...data, expanseType: "Central Management" }),
    onSuccess: () => {
      toast.success("Budget requested successfully");
      setOpen(false);
      reset();
      queryClient.invalidateQueries({ queryKey: ["centreManagementBudgets"] });
      queryClient.invalidateQueries({ queryKey: ["departmentBudget"] });
    },
    onError: (error) => toast.error(error.response?.data?.message || "Unable to request budget"),
  });
  const rows = useMemo(() => [...budgets.map((budget) => ({
    ...budget, recordSource: "Budget", reportDate: budget.dueDate,
    tableExpenseName: budget.expanseName || "-",
    departmentName: budget.department?.name || "-",
    vendorName: budget.vendor?.companyName || budget.vendor?.name || "-",
    buildingName: budget.unit?.building?.buildingName || "-",
    unitName: budget.unit?.unitNo || "-",
  })), ...alternateRevenue.map((revenue) => ({
    ...revenue, recordSource: "Alternate Revenue", reportDate: revenue.invoiceCreationDate,
    tableExpenseName: revenue.particulars || "-",
    departmentName: "-", vendorName: "-", buildingName: "-", unitName: "-",
  }))].map((row, index) => ({ ...row, srNo: index + 1 })), [budgets, alternateRevenue]);
  const graphData = useMemo(() => centralManagementMonthlySeries(rows).filter((item) => item.vertical === "Paid"), [rows]);
  const graphOptions = {
    chart: { stacked: false },
    colors: ["#3cb371", "#11daf5"],
    dataLabels: { enabled: true, formatter: (value) => inrFormat(value), offsetY: -22, style: { fontSize: "10px", fontWeight: "bold", colors: ["#000"] } },
    yaxis: { title: { text: "Amount (INR)" }, labels: { formatter: (value) => inrFormat(value) } },
    tooltip: { y: { formatter: (value) => `INR ${inrFormat(value)}` } },
    plotOptions: { bar: { columnWidth: "40%", borderRadius: 5, dataLabels: { position: "top" } } },
    legend: { labels: { colors: "#1E3D73" } },
  };
  const graphTotals = centralManagementTotals(rows.filter((row) => {
    if (!row.reportDate) return false;
    const date = new Date(row.reportDate);
    if (Number.isNaN(date.getTime())) return false;
    const year = date.getMonth() >= 3 ? date.getFullYear() : date.getFullYear() - 1;
    return `FY ${year}-${String(year + 1).slice(-2)}` === selectedFY;
  }));
  const money = ({ value }) => value == null ? "-" : `INR ${inrFormat(value)}`;
  const columns = [
    { headerName: "Sr No", field: "srNo", width: 90 },
    { headerName: "Expense Name", field: "tableExpenseName", minWidth: 200 },
    { headerName: "Department", field: "departmentName", minWidth: 150 },
    { headerName: "Expense Type", field: "expanseType", minWidth: 190, valueFormatter: ({ value }) => value || "-" },
    { headerName: "Projected Amount(INR)", field: "projectedAmount", minWidth: 180, valueFormatter: money },
    { headerName: "Actual Amount (INR)", field: "actualAmount", minWidth: 170, valueFormatter: money },
    { headerName: "Due Date", field: "dueDate", minWidth: 130, valueFormatter: ({ value }) => formatDate(value) },
    { headerName: "Finance Approval Status", field: "status", pinned: "right", minWidth: 200, cellRenderer: ({ data }) => {
      if (data.recordSource !== "Budget") return "-";
      const colors = { approved: ["#DCFCE7", "#166534"], rejected: ["#FEE2E2", "#991B1B"], pending: ["#FEF3C7", "#92400E"] };
      const [backgroundColor, color] = colors[String(data.status || "").toLowerCase()] || ["#E5E7EB", "#374151"];
      return <Chip label={data.status || "-"} size="small" style={{ backgroundColor, color, fontWeight: 500 }} />;
    } },
    { headerName: "Invoice Status", pinned: "right", minWidth: 150, cellRenderer: ({ data }) => {
      const files = getInvoices(data);
      return files.length ? <a href={files[0].link} target="_blank" rel="noopener noreferrer" className="text-primary underline">Uploaded</a> : data.invoiceAttached ? "Uploaded" : "Not Uploaded";
    } },
    { headerName: "Action", pinned: "right", width: 100, sortable: false, cellRenderer: ({ data }) => <IconButton size="small" aria-label="View central management record" onClick={() => setView(data)}><MdOutlineRemoveRedEye size={18} /></IconButton> },
  ];

  if (!canView) return <p>You do not have access to this page.</p>;
  if (isError || isAlternateError) return <p>Unable to load central management records. Please try again.</p>;
  return <div className="flex flex-col gap-4">
    {!invoicing && !isPending && !isAlternatePending && <FyBarGraph
      chartId="central-management-revenues"
      graphTitle="ANNUAL MONTHLY CENTRAL MANAGEMENT AMOUNTS"
      data={graphData}
      dateKey="graphDate"
      valueKey="amount"
      chartOptions={graphOptions}
      selectedFY={selectedFY}
      onSelectedFYChange={setSelectedFY}
      titleAmount={`INR ${inrFormat(graphTotals.paid)}`}
      disableHoverCrosshair
    />}
    <WidgetTable tableTitle={invoicing ? "Central Management Client Invoicing" : "Monthly Central Management Details"} data={rows} columns={columns} dateColumn="reportDate" loading={isPending || isAlternatePending} exportData showCalendarWhenEmpty preserveCurrentMonthRange={invoicing}
      {...(!invoicing ? {
        titleAmountOverride: "",
        titleAmountTotal: ({ filteredData }) => `INR ${inrFormat(centralManagementTotals(filteredData).total)}`,
        titleAmountGreen: ({ filteredData }) => `INR ${inrFormat(centralManagementTotals(filteredData).paid)}`,
        titleAmountRed: ({ filteredData }) => `INR ${inrFormat(centralManagementTotals(filteredData).unpaid)}`,
        totalTitle: "Total",
        greenTitle: "Paid",
        redTitle: "Unpaid",
        summaryChipVariant: "ticket",
      } : {})}
      headerActions={invoicing && canRequest ? <PrimaryButton title="Add Central Management" handleSubmit={() => setOpen(true)} /> : null} />
    <MuiModal title="Request Budget Dempo" open={open} onClose={() => setOpen(false)}>
      <RequestBudgetForm control={control} handleSubmit={handleSubmit} onSubmit={(data) => { if (!saving && department?._id) requestBudget(data); }}
        isFinanceEntityRoute isFinanceBudgetPage isFinanceDtc lockCentralManagement isHrLoading={false} hrFinance={budgets}
        vendorsLoading={vendorsLoading} departmentVendors={vendors} locationsLoading={locationsLoading}
        uniqueBuildings={uniqueBuildings} filteredUnits={filteredUnits} units={units} selectedBuilding={selectedBuilding} />
    </MuiModal>
    <MuiModal title="Central Management Details" open={Boolean(view)} onClose={() => setView(null)}>
      {view && <div className="space-y-3">
        {view.recordSource === "Alternate Revenue" ? <>
          <DetalisFormatted title="Client Name" detail={view.name || "-"} />
          <DetalisFormatted title="Client Invoice Name" detail={view.clientInvoiceName || "-"} />
          <DetalisFormatted title="Particulars" detail={view.particulars || "-"} />
          <DetalisFormatted title="Invoice Creation Date" detail={formatDate(view.invoiceCreationDate)} />
          <DetalisFormatted title="Paid Date" detail={formatDate(view.invoicePaidDate)} />
          <DetalisFormatted title="Taxable Amount" detail={money({ value: view.taxableAmount })} />
          <DetalisFormatted title="GST %" detail={Number(view.taxableAmount) ? `${Number(((Number(view.gst) / Number(view.taxableAmount)) * 100).toFixed(2))}%` : "-"} />
          <DetalisFormatted title="GST Amount" detail={money({ value: view.gst })} />
          <DetalisFormatted title="Invoice Amount" detail={money({ value: view.invoiceAmount })} />
          <DetalisFormatted title="Payment Status" detail={view.status || "-"} />
          <DetalisFormatted title="Invoice Uploaded By" detail={displayName(view.invoiceUploadedBy)} />
        </> : <>
        <DetalisFormatted title="Expense Name" detail={view.expanseName || "-"} />
        <DetalisFormatted title="Requested By" detail={displayName(view.requestedBy)} />
        <DetalisFormatted title="Expense Type" detail={view.expanseType || "-"} />
        <DetalisFormatted title="Department" detail={view.departmentName} />
        <DetalisFormatted title="Vendor" detail={view.vendorName} />
        <DetalisFormatted title="Building" detail={view.buildingName} />
        <DetalisFormatted title="Unit Name" detail={view.unit?.unitName || "-"} />
        <DetalisFormatted title="Unit" detail={view.unitName} />
        <DetalisFormatted title="Due Date" detail={formatDate(view.dueDate)} />
        <DetalisFormatted title="Projected Amount" detail={money({ value: view.projectedAmount })} />
        <DetalisFormatted title="Actual Amount" detail={money({ value: view.actualAmount })} />
        <DetalisFormatted title="Finance Approval Status" detail={view.status || "-"} />
        </>}
        <DetalisFormatted title="Invoice Status" detail={getInvoices(view).length || view.invoiceAttached ? "Uploaded" : "Not Uploaded"} />
        <DetalisFormatted title="Invoice File Date" detail={formatDate(view.invoice?.date || view.invoices?.[0]?.date)} />
        <DetalisFormatted title="Invoice File" detail={invoiceLinks(getInvoices(view))} />
      </div>}
    </MuiModal>
  </div>;
};

export default Compensation;
