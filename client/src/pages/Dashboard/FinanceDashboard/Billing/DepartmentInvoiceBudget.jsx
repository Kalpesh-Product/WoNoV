import { useCallback, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { MdOutlineDescription, MdOutlineRemoveRedEye } from "react-icons/md";
import { CancelOutlined, CheckCircleOutline, DescriptionOutlined, HourglassEmptyOutlined } from "@mui/icons-material";
import { Chip, MenuItem, TextField } from "@mui/material";
import CommonManageModal from "../../../../components/Forms/CommonManageModal";
import { FormSection } from "../../../../components/Forms/FormLayout";
import DetalisFormatted from "../../../../components/DetalisFormatted";
import ThreeDotMenu from "../../../../components/ThreeDotMenu";
import { inrFormat } from "../../../../utils/currencyFormat";
import WidgetSection from "../../../../components/WidgetSection";
import SummaryCards from "../../../../components/SummaryCards";
import YearWiseTable from "../../../../components/Tables/YearWiseTable";
import useAxiosPrivate from "../../../../hooks/useAxiosPrivate";
import StatusChip from "../../../../components/StatusChip";
import getUserName from "../../../../utils/getUserName";
import { filterBillingRows, getFinanceEntity } from "../../../../utils/billingBuildingFilter";

const BudgetViewDetail = ({ detail, ...props }) => {
  const isMissing = detail == null ||
    (typeof detail === "string" && ["", "-", "--", "\u2013", "\u2014"].includes(detail.trim()));
  return <DetalisFormatted {...props} detail={isMissing ? "\u2014" : detail} />;
};

const DepartmentInvoiceBudget = () => {
  const navigate = useNavigate();
  const axios = useAxiosPrivate();
  const { pathname } = useLocation();
  const financeEntity = getFinanceEntity(pathname);

  const [viewModal, setViewModal] = useState(false);
  const [viewDetails, setViewDetails] = useState(null);
  const [selectedStatus, setSelectedStatus] = useState("All");
  const [monthRows, setMonthRows] = useState([]);
  const handleDateFilterChange = useCallback(({ filteredData }) => {
    setMonthRows(filteredData);
  }, []);

  const { data: hrFinance = [], isPending: isHrLoading } = useQuery({
    queryKey: ["departmentInvoiceBudgets", financeEntity || "overall"],
    queryFn: async () => {
      try {
        const response = await axios.get(`/api/budget/company-budget`);
        const budgets = Array.isArray(response.data.allBudgets)
          ? response.data.allBudgets
          : [];

        const entityBudgets = financeEntity
          ? filterBillingRows(budgets, financeEntity)
          : budgets;

        return entityBudgets.filter((budget) => {
          const expenseType = String(budget.expanseType || "")
            .trim()
            .toLowerCase();
          return !(
            expenseType.includes("reimbursement") ||
            expenseType.includes("voucher")
          );
        });
      } catch (error) {
        console.error("Error fetching budget:", error);
        return [];
      }
    },
  });

  const invoiceCreationColumns = [
    { headerName: "Sr No", field: "srNo", width: 100 },
    { headerName: "Department", field: "department", flex: 1 },
    { headerName: "Building", field: "buildingName", flex: 1 },
    { headerName: "Expense Name", field: "expanseName", flex: 1 },
    { headerName: "Expense Type", field: "expanseType", flex: 1 },
    { headerName: "Payment Type", field: "paymentType", flex: 1,hide: true },
    { headerName: "Projected Amount(INR)", field: "projectedAmount", flex: 1,valueFormatter: (params) => inrFormat(params.value), },
    { headerName: "Actual Amount(INR)", field: "actualAmount", flex: 1,valueFormatter: (params) => inrFormat(params.value), },
    { headerName: "GST Rate", field: "gstRate", flex: 0.8, valueFormatter: (params) => params.value === 0 || params.value ? `${params.value}%` : "-" },
    { headerName: "Invoice Amount(INR)", field: "invoiceAmount", flex: 1.2, valueFormatter: (params) => params.value == null ? "-" : inrFormat(params.value) },
    { headerName: "Add-ons", field: "addOnsSummary", flex: 1.5 },
    { headerName: "Unit", field: "unitName", flex: 1, hide: true },
    { headerName: "Unit No", field: "unitNo", flex: 1, hide: true },
    { headerName: "Due Date", field: "dueDate", flex: 1 },
    { headerName: "Invoice Name", field: "invoiceName", flex: 1, hide: true },
    { headerName: "Invoice Date", field: "invoiceDate", flex: 1, hide: true },
    { headerName: "Approval Status", field: "status", flex: 1, pinned: "right",  
      // cellRenderer: (params) => <StatusChip status={params.value || "-"} />,},
      cellRenderer: (params) => {
        const status = String(params?.value || "-");
        const normalizedStatus = status.toLowerCase();

        const styleMap = {
          approved: { backgroundColor: "#DCFCE7", color: "#166534" },
          pending: { backgroundColor: "#FEF3C7", color: "#92400E" },
          rejected: { backgroundColor: "#FEE2E2", color: "#991B1B" },
        };

        const chipStyle = styleMap[normalizedStatus] || {
          backgroundColor: "#F5F5F5",
          color: "#616161",
        };

        return (
          <Chip
            label={status}
            size="small"
            sx={{
              ...chipStyle,
              fontWeight: 500,
              textTransform: "capitalize",
            }}
          />
        );
      },
    },
    { headerName: "Paid Status", field: "isPaid", flex: 1, hide: true },
    { headerName: "Invoice File", field: "invoiceLink", flex: 1, hide: true },
    //{ headerName: "Invoice Name", field: "invoiceName", flex: 1 },
    // { headerName: "GSTIN", field: "gstIn", flex: 1 },
    //{ headerName: "Invoice Date", field: "invoiceDate", flex: 1 },
   
   

    {
      field: "actions",
      headerName: "Actions",
      pinned: "right",
      cellRenderer: (params) => (
        <div className="p-2 flex gap-2 items-center">
          <span
            className="text-subtitle cursor-pointer"
            onClick={() => {
              setViewDetails(params.data);
              setViewModal(true);
            }}>
            <MdOutlineRemoveRedEye />
          </span>
        </div>
      ),
    },
  ].map((column) => ({
    ...column,
    minWidth: {
      srNo: 90,
      department: 160,
      buildingName: 170,
      expanseName: 200,
      expanseType: 170,
      projectedAmount: 190,
      actualAmount: 180,
      gstRate: 105,
      invoiceAmount: 185,
      addOnsSummary: 190,
      dueDate: 145,
      status: 155,
      actions: 100,
    }[column.field] || 150,
    tooltipField: column.field === "actions" ? undefined : column.field,
  }));

   const mappedRows = useMemo(() => (hrFinance || [])
    .map((item) => {
    const { srNo: budgetSerial, ...budgetFields } = item;
    const invoice = item.invoice || {};
    const finance = item.finance || {};
    const unit = item.unit || {};
    const building = unit.building || {};
    const departmentName = item.department?.name || "-";

    return {
      ...budgetFields,
      budgetSrNo: budgetSerial || "-",

      id: item._id,
      expanseName: item.expanseName || "-",
      expanseType: item.expanseType || "-",
      department: departmentName,
      vendorName: item.vendor?.companyName || item.vendor?.name || "-",
      unitName: unit.unitName || "-",
      unitNo: unit.unitNo || "-",
      buildingName: building.buildingName || "-",
      dueDate: item.dueDate || "-",
      gstIn: item.gstIn || "-",
       // isPaid: item.isPaid || "Unpaid",
      //isPaid: item.status === "Approved" ? "Paid" : "Unpaid",
      isPaid: item.status === "Approved" ? "Paid" : "Unpaid",
      projectedAmount: item.projectedAmount || 0,
      actualAmount: item.actualAmount || 0,
      gstRate: item.gstRate ?? null,
      invoiceAmount: item.invoiceAmount ?? null,
      addOns: Array.isArray(item.addOns) ? item.addOns : [],
      addOnsSummary: (item.addOns || [])
        .map((addon) => `${addon.name}: INR ${inrFormat(addon.amount)}`)
        .join(", ") || "-",

      invoiceName: invoice.name || "-",
      invoiceLink: invoice.link || "-",
      invoiceDate: invoice.date || null,

      finance: {
        fSrNo: finance.fSrNo || "-",
        modeOfPayment: finance.modeOfPayment || "-",
        chequeNo: finance.chequeNo || "-",
        chequeDate: finance.chequeDate || null,
        approvedAt: finance.approvedAt || null,
        expectedDateInvoice: finance.expectedDateInvoice || null,
        advanceAmount: finance.advanceAmount || 0,
        voucher: finance.voucher || null,
        particulars: Array.isArray(finance.particulars)
          ? finance.particulars
          : [],
      },
      unit: unit,
    };
   })
    .filter((row) => ["approved", "pending", "rejected"].includes(
      String(row.status || "").trim().toLowerCase(),
    )), [hrFinance]);

  const statusCounts = monthRows.reduce((counts, row) => {
    counts.all += 1;
    counts[String(row.status).trim().toLowerCase()] += 1;
    return counts;
  }, { all: 0, pending: 0, rejected: 0, approved: 0 });
  const statusCards = [
    { id: "all", label: "Total Budget", value: statusCounts.all, icon: DescriptionOutlined },
    { id: "pending", label: "Pending Budget", value: statusCounts.pending, icon: HourglassEmptyOutlined },
    { id: "rejected", label: "Rejected Budget", value: statusCounts.rejected, icon: CancelOutlined },
    { id: "approved", label: "Approved Budget", value: statusCounts.approved, icon: CheckCircleOutline },
  ].map((card) => ({ ...card, subtitle: "Selected month", color: "#1E3D73", iconBackground: "#eaf0ff" }));


  const invoiceFiles = (viewDetails?.invoices?.length
    ? viewDetails.invoices
    : viewDetails?.invoice?.link ? [viewDetails.invoice] : []
  ).filter((file) => file.link);
  const invoiceChips = invoiceFiles.length ? (
    <span className="flex flex-wrap gap-2 max-w-full">
      {invoiceFiles.map((file, index) => {
        const name = file.name || `Invoice ${index + 1}`;
        return (
          <Chip
            key={file.id || `${file.link}-${index}`}
            component="a"
            href={file.link}
            target="_blank"
            rel="noopener noreferrer"
            clickable
            label={name.length > 28
              ? `${name.slice(0, 20)}...${name.includes(".") ? name.slice(name.lastIndexOf(".")) : ""}`
              : name}
            title={name}
            size="small"
            variant="outlined"
            color="primary"
            sx={{ maxWidth: "100%" }}
          />
        );
      })}
    </span>
  ) : "-";

  return (
    <div className="flex flex-col gap-8">
      <SummaryCards cards={statusCards} columns={4} />
      <WidgetSection
        title="Department-Invoice Budget"
        titleClassName="!text-title"
        className="standard-widget-table standard-widget-table--center-dates"
        border
        flushBody
      >
        <YearWiseTable
          loading={isHrLoading}
          data={mappedRows}
          tableDataFilter={(row) =>
            selectedStatus === "All" ||
            String(row.status || "").trim().toLowerCase() === selectedStatus.toLowerCase()
          }
          onDateFilterChange={handleDateFilterChange}
          dropdownColumns={["department"]}
          columns={invoiceCreationColumns}
          search
          dateColumn="dueDate"
          formatDate={true}
          tableHeight={450}
          exportData
          exportFileName="Department-Invoice Budget"
          standardTableStyle
          compactToolbar
          searchAlignment="left"
          exportButtonVariant="light"
          rowHeight={46}
          toolbarActions={
            <TextField
              select
              size="small"
              label="Status Filter"
              value={selectedStatus}
              onChange={(event) => setSelectedStatus(event.target.value)}
              className="table-toolbar-filter-select shrink-0"
              sx={{ width: 170, backgroundColor: "#fff" }}
            >
              {["All", "Pending", "Rejected", "Approved"].map((status) => (
                <MenuItem key={status} value={status}>{status}</MenuItem>
              ))}
            </TextField>
          }
        />
      </WidgetSection>

      {viewModal && viewDetails && (
        <CommonManageModal
          open={viewModal}
          onClose={() => {
            setViewModal(false);
            setViewDetails(null);
          }}
          title="Department-Invoice Budget Summary"
          mode="view"
          headerIcon={MdOutlineDescription}
          viewWidthClass="w-[min(94vw,620px)]"
          viewHeightClass="h-auto max-h-[90vh]"
          viewContentClassName="ticket-view-modal-content"
        >
          <FormSection
            title="Department-Invoice Budget Summary"
            icon={MdOutlineDescription}
            fullWidth
            bodyClassName="!block !p-4"
          >
          <div className="flex flex-col gap-2">
            <BudgetViewDetail title="Sr No" detail={viewDetails.srNo} />
            {/* <div className="font-bold">Department Invoice Budget Summary</div> */}
              {/* <span className="text-subtitle font-pmedium text-primary my-4 uppercase">
                Department-Invoice Budget Summary
              </span> */}
            <BudgetViewDetail
              title="Department"
              detail={viewDetails.department || "-"}
            />
            <BudgetViewDetail
              title="Expense Name"
              detail={viewDetails.expanseName || "-"}
            />
            <BudgetViewDetail
              title="Requested By"
              detail={getUserName(viewDetails.requestedBy)}
            />
            <BudgetViewDetail
              title="Expense Type"
              detail={viewDetails.expanseType || "-"}
            />
            <BudgetViewDetail
              title="Vendor"
              detail={viewDetails.vendorName || "-"}
            />
            <BudgetViewDetail
              title="Payment Type"
              detail={viewDetails.paymentType || "-"}
            />
            <BudgetViewDetail
              title="Projected Amount"
              detail={`INR ${(viewDetails.projectedAmount || 0).toLocaleString()}`}
            />
            <BudgetViewDetail
              title="Actual Amount"
              detail={`INR ${(viewDetails.actualAmount || 0).toLocaleString()}`}
            />
            <BudgetViewDetail title="GST Rate" detail={viewDetails.gstRate === 0 || viewDetails.gstRate ? `${viewDetails.gstRate}%` : "-"} />
            <BudgetViewDetail
              title="Invoice Amount"
              detail={viewDetails.invoiceAmount == null ? "-" : `INR ${inrFormat(viewDetails.invoiceAmount)}`}
            />
            <BudgetViewDetail
              title="Add-ons"
              detail={viewDetails.addOns?.length
                ? viewDetails.addOns.map((addon) => `${addon.name}: INR ${inrFormat(addon.amount)}`).join(", ")
                : "-"}
            />
            <BudgetViewDetail
              title="Unit"
              detail={viewDetails.unitName || "-"}
            />
            <BudgetViewDetail
              title="Unit No"
              detail={viewDetails.unitNo || "-"}
            />
            <BudgetViewDetail
              title="Building"
              detail={viewDetails.buildingName || "-"}
            />
            <BudgetViewDetail
              title="Due Date"
              detail={
                viewDetails.dueDate
                  ? new Date(viewDetails.dueDate).toLocaleDateString("en-IN", {
                      day: "2-digit",
                      month: "short",
                      year: "numeric",
                    })
                  : "-"
              }
            />
            <BudgetViewDetail
              title="Invoice Name"
              detail={`${invoiceFiles.length} ${invoiceFiles.length === 1 ? "file" : "files"} uploaded`}
            />
            {/* <BudgetViewDetail title="GSTIN" detail={viewDetails.gstIn || "-"} /> */}
            <BudgetViewDetail
              title="Invoice Date"
              detail={
                viewDetails.invoiceDate
                  ? new Date(viewDetails.invoiceDate).toLocaleDateString(
                      "en-IN",
                      {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                      }
                    )
                  : "-"
              }
            />
            <BudgetViewDetail title="Approval Status" detail={viewDetails.status} />
            {viewDetails.status === "Approved" && (
              <BudgetViewDetail title="Approver Name" detail={viewDetails.approverName || viewDetails.requiredApprover || "\u2014"} />
            )}
            {viewDetails.status === "Rejected" && (
              <BudgetViewDetail title="Rejected By" detail={viewDetails.rejectedByName || "\u2014"} />
            )}
            <BudgetViewDetail
              title="Paid Status"
              detail={viewDetails.isPaid || "Unpaid"}
            />
            <BudgetViewDetail
              title="Invoice File"
              detail={invoiceChips}
            />
            <BudgetViewDetail title="Level" detail={viewDetails.approvalLevel || "\u2014"} />

            {/* Finance details fields are intentionally commented out for Department-Invoice Budget popup. */}
          </div>
          </FormSection>
        </CommonManageModal>
      )}
    </div>
  );
};

export default DepartmentInvoiceBudget;
