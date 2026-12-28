import { useFinanceNavigate as useNavigate } from "../financeDashboard1";
import { useCallback, useMemo, useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import dayjs from "dayjs";
import { Chip, MenuItem, TextField } from "@mui/material";
import { CancelOutlined, CheckCircleOutline, DescriptionOutlined } from "@mui/icons-material";
import { MdOutlineDescription, MdOutlineRemoveRedEye } from "react-icons/md";
import { toast } from "sonner";

import DetalisFormatted from "../../../../components/DetalisFormatted";
import PaidAmountHistory from "../../../../components/PaidAmountHistory";
import CommonManageModal from "../../../../components/Forms/CommonManageModal";
import { FormSection } from "../../../../components/Forms/FormLayout";
import WidgetSection from "../../../../components/WidgetSection";
import SummaryCards from "../../../../components/SummaryCards";
import ThreeDotMenu from "../../../../components/ThreeDotMenu";
import YearWiseTable from "../../../../components/Tables/YearWiseTable";
import useAxiosPrivate from "../../../../hooks/useAxiosPrivate";
import useAuth from "../../../../hooks/useAuth";
import { inrFormat } from "../../../../utils/currencyFormat";
import humanDate from "../../../../utils/humanDateForamt";
import getUserName from "../../../../utils/getUserName";
import { queryClient } from "../../../../main";
import { useLocation } from "react-router-dom";
import { filterBillingRows, getFinanceEntity } from "../../../../utils/billingBuildingFilter.js";

const TECH_DEPARTMENT_ID = "6798ba9de469e809084e2494";
const EMPTY_BUDGET_HISTORY = [];
const getBudgetHistoryRowId = ({ data }) => String(data._id);
const refreshDepartmentInvoiceBudget = (budgetIds) => {
  const ids = new Set(budgetIds.map(String));
  queryClient.setQueryData(["departmentInvoiceBudgets"], (current) =>
    Array.isArray(current)
      ? current.map((budget) =>
          ids.has(String(budget._id)) ? { ...budget, status: "Pending" } : budget,
        )
      : current,
  );
  queryClient.invalidateQueries({
    queryKey: ["departmentInvoiceBudgets"],
    refetchType: "all",
  });
};

const isTechDepartmentUser = (user) =>
  (Array.isArray(user?.departments) ? user.departments : []).some(
    (department) =>
      String(department?._id || department) === TECH_DEPARTMENT_ID ||
      String(department?.name || "")
        .trim()
        .toLowerCase() === "tech department",
  );

const BudgetViewDetail = ({ detail, ...props }) => {
  const isMissing =
    detail == null ||
    (typeof detail === "string" &&
      ["", "-", "--", "\u2013", "\u2014"].includes(detail.trim()));
  return <DetalisFormatted {...props} detail={isMissing ? "\u2014" : detail} />;
};

const BudgetHistory = () => {
  const axios = useAxiosPrivate();
  const { auth } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const entity = getFinanceEntity(pathname);
  const [viewDetails, setViewDetails] = useState(null);
  const [selectedStatus, setSelectedStatus] = useState("All");
  const [selectedMonthRows, setSelectedMonthRows] = useState([]);
  const handleDateFilterChange = useCallback(({ filteredData }) => {
    setSelectedMonthRows(filteredData);
  }, []);
  const canUseBulkBudgetActions = isTechDepartmentUser(auth?.user);
  const pendingApprovalsPath =
    "/app/dashboard/finance-dashboard/billing/budget-request/pending-approvals-budget";

  const { data: budgetHistory = EMPTY_BUDGET_HISTORY, isPending: isBudgetLoading } = useQuery({
    queryKey: ["budgetHistory", entity],
    queryFn: async () => {
      try {
        const response = await axios.get("/api/budget/company-budget");
        const budgets = response.data.allBudgets;
        const rows = Array.isArray(budgets) ? budgets : [];
        return entity ? filterBillingRows(rows, entity) : rows;
      } catch (error) {
        console.error("Error fetching budget history:", error);
        return [];
      }
    },
  });

  const { mutate: unapproveBudget, isPending: isUnapprovePending } =
    useMutation({
      mutationKey: ["unapproveBudget"],
      mutationFn: async (budgetId) => {
        const response = await axios.patch(
          `/api/budget/unapprove-budget/${budgetId}`,
        );
        return response.data;
      },
      onSuccess: (data, budgetId) => {
        toast.success(data.message || "Budget returned to pending approvals");
        refreshDepartmentInvoiceBudget([budgetId]);
        queryClient.invalidateQueries({ queryKey: ["budgetHistory"] });
        queryClient.invalidateQueries({ queryKey: ["pendingApprovalsBudget"] });
        queryClient.invalidateQueries({ queryKey: ["allBudgets"] });
        navigate(pendingApprovalsPath);
      },
      onError: (error) => {
        toast.error(
          error?.response?.data?.message ||
            error?.message ||
            "Failed to unapprove budget",
        );
      },
    });

  const {
    mutate: unapproveSelectedBudgets,
    isPending: isBulkUnapprovePending,
  } = useMutation({
    mutationKey: ["bulkUnapproveBudget"],
    mutationFn: async (selectedRows) => {
      const budgetIds = selectedRows.map((row) => row._id).filter(Boolean);

      if (!budgetIds.length) {
        throw new Error("Please select at least one approved budget");
      }

      const responses = await Promise.all(
        budgetIds.map((budgetId) =>
          axios.patch(`/api/budget/unapprove-budget/${budgetId}`),
        ),
      );

      return responses.map((response) => response.data);
    },
    onSuccess: (_, selectedRows) => {
      toast.success(`${selectedRows.length} budget(s) returned to pending`);
      refreshDepartmentInvoiceBudget(selectedRows.map((row) => row._id));
      queryClient.invalidateQueries({ queryKey: ["budgetHistory"] });
      queryClient.invalidateQueries({ queryKey: ["pendingApprovalsBudget"] });
      queryClient.invalidateQueries({ queryKey: ["allBudgets"] });
      navigate(pendingApprovalsPath);
    },
    onError: (error) => {
      toast.error(
        error?.response?.data?.message ||
          error?.message ||
          "Failed to unapprove selected budgets",
      );
    },
  });

  const columns = [
    {
      field: "srNo",
      headerName: "Sr No",
      flex: 0.8,
      sortable: false,
      valueGetter: (params) =>
        params.node?.rowIndex == null ? "" : params.node.rowIndex + 1,
    },
    { field: "department", headerName: "Department", flex: 1 },
    { field: "buildingName", headerName: "Building", flex: 1 },
    { field: "expanseName", headerName: "Expense Name", flex: 1.5 },
    { field: "expanseType", headerName: "Expense Type", flex: 1.2 },
    { field: "paymentType", headerName: "Payment Type", flex: 1.2 },
    {
      field: "projectedAmount",
      headerName: "Projected Amount (INR)",
      flex: 1.2,
    },
    { field: "actualAmount", headerName: "Actual Amount (INR)", flex: 1.2 },
    { field: "gstRateDisplay", headerName: "GST Rate", flex: 0.8 },
    { field: "invoiceAmountDisplay", headerName: "Invoice Amount (INR)", flex: 1.2 },
    { field: "addOnsSummary", headerName: "Add-ons", flex: 1.5 },
    { field: "financeAmount", headerName: "Paid Amount (INR)", flex: 1.2 },
    {
      field: "remainingAmount",
      headerName: "Remaining Amount (INR)",
      flex: 1.2,
    },
    { field: "dueDate", headerName: "Due Date", flex: 1.1 },
    {
      field: "status",
      headerName: "Approval Status",
      flex: 1,
      pinned: "right",
      cellRenderer: (params) => {
        const status = String(params?.value || "-");
        const normalizedStatus = status.toLowerCase();

        const styleMap = {
          approved: { backgroundColor: "#DCFCE7", color: "#166534" },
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
    {
      field: "actions",
      headerName: "Actions",
      pinned: "right",
      width: canUseBulkBudgetActions ? 140 : 100,
      cellRenderer: (params) => {
        const isApproved =
          String(params.data?.status || "").toLowerCase() === "approved";

        return (
          <div className="flex h-full w-full items-center justify-center gap-3 px-2">
            <button
              type="button"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-subtitle text-primary hover:bg-[#eef3fb]"
              title="View budget details"
              aria-label="View budget details"
              onClick={() =>
                setViewDetails({
                  ...params.data,
                  srNo:
                    params.node?.rowIndex == null
                      ? params.data.srNo
                      : params.node.rowIndex + 1,
                })
              }
            >
              <MdOutlineRemoveRedEye />
            </button>

            {canUseBulkBudgetActions && isApproved && (
              <ThreeDotMenu
                rowId={params.data?._id}
                buttonSx={{ width: 36, height: 36, color: "#1E3D73" }}
                menuItems={[
                  {
                    label: isUnapprovePending ? "Returning..." : "Unapprove",
                    onClick: () => {
                      if (isUnapprovePending) return;
                      unapproveBudget(params.data._id);
                    },
                  },
                ]}
              />
            )}
          </div>
        );
      },
    },
  ].map((column) => ({
    ...column,
    minWidth: {
      srNo: 90,
      department: 160,
      buildingName: 170,
      expanseName: 210,
      expanseType: 170,
      paymentType: 160,
      projectedAmount: 190,
      actualAmount: 190,
      gstRateDisplay: 110,
      invoiceAmountDisplay: 190,
      addOnsSummary: 200,
      financeAmount: 180,
      remainingAmount: 190,
      dueDate: 150,
      status: 155,
      actions: canUseBulkBudgetActions ? 140 : 100,
    }[column.field] || 160,
    tooltipField: column.field === "actions" ? undefined : column.field,
  }));

  const tableData = useMemo(() => budgetHistory
    .filter((item) => {
      const hasBudgetShape =
        item?.expanseName || item?.expanseType || item?.projectedAmount;
      const hasVoucherData =
        item?.finance?.voucher?.name ||
        item?.finance?.voucher?.link ||
        item?.voucher?.name ||
        item?.voucher?.link;

      const normalizedStatus = String(item?.status || "").toLowerCase();
      const isApprovedOrRejected =
        normalizedStatus === "approved" || normalizedStatus === "rejected";
      const isExtraBudget = item?.isExtraBudget === true;
      const isBulkBudget = item?.isExtraBudget === false;

      return (
        hasBudgetShape &&
        !hasVoucherData &&
        isApprovedOrRejected &&
        (isExtraBudget || isBulkBudget)
      );
    })
    .map((item) => {
      const { srNo: budgetSerial, ...budgetFields } = item;
      const invoice = item?.invoice || {};
      const unit = item?.unit || {};
      const projectedAmountRaw = Number(item?.projectedAmount || 0);
      const financeAmountRaw = Number(item?.financeAmount || 0);

      return {
        ...budgetFields,
        budgetSrNo: budgetSerial || "-",
        department: item?.department?.name || item?.department || "-",
        unitName: unit?.unitName || "-",
        unitNo: unit?.unitNo || "-",
        buildingName: unit?.building?.buildingName || "-",
        projectedAmountRaw,
        actualAmountRaw: item?.actualAmount || 0,
        financeAmountRaw,
        remainingAmountRaw: Number(item?.actualAmount || 0) - financeAmountRaw,
        projectedAmount: inrFormat(projectedAmountRaw),
        financeAmount: inrFormat(financeAmountRaw),
        remainingAmount: inrFormat(
          Number(item?.actualAmount || 0) - financeAmountRaw,
        ),
        actualAmount: inrFormat(item?.actualAmount || 0),
        gstRateDisplay: item?.gstRate ? `${item.gstRate}%` : "-",
        invoiceAmountDisplay: item?.invoiceAmount == null ? "-" : inrFormat(item.invoiceAmount),
        addOnsSummary: (item?.addOns || []).map((addon) => `${addon.name}: INR ${inrFormat(addon.amount)}`).join(", ") || "-",
        dueDate: item?.dueDate ? humanDate(item.dueDate) : "-",
        dueDateRaw: item?.dueDate ? dayjs(item.dueDate).toISOString() : null,
        invoiceName: invoice?.name || "-",
        invoiceDate: invoice?.date ? humanDate(invoice.date) : "-",
        invoiceLink: invoice?.link || "-",
        status: item?.status || "-",
        isPaid: item?.status === "Approved" ? "Paid" : "Unpaid",
      };
    }), [budgetHistory]);

  const statusCounts = selectedMonthRows.reduce((counts, row) => {
    counts.total += 1;
    const status = String(row.status || "").trim().toLowerCase();
    if (status === "approved" || status === "rejected") counts[status] += 1;
    return counts;
  }, { total: 0, approved: 0, rejected: 0 });

  const invoiceFiles = viewDetails
    ? (viewDetails?.invoices?.length
        ? viewDetails.invoices
        : viewDetails?.invoice?.link
          ? [viewDetails.invoice]
          : []
      ).filter((file) => file?.link)
    : [];

  const invoiceChips = invoiceFiles.length ? (
    <span className="flex max-w-full flex-wrap gap-2">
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
            label={name}
            title={name}
            size="small"
            variant="outlined"
            color="primary"
            sx={{ maxWidth: "100%" }}
          />
        );
      })}
    </span>
  ) : (
    "-"
  );

  return (
    <div className="flex flex-col gap-8">
      <SummaryCards
        columns={3}
        cards={[
          {
            id: "budget-history-total",
            label: "Total Budget",
            value: statusCounts.total,
            subtitle: "Selected month",
            icon: DescriptionOutlined,
            color: "#1E3D73",
            iconBackground: "#eaf0ff",
          },
          {
            id: "budget-history-rejected",
            label: "Rejected Budget",
            value: statusCounts.rejected,
            subtitle: "Selected month",
            icon: CancelOutlined,
            color: "#1E3D73",
            iconBackground: "#eaf0ff",
          },
          {
            id: "budget-history-approved",
            label: "Approved Budget",
            value: statusCounts.approved,
            subtitle: "Selected month",
            icon: CheckCircleOutline,
            color: "#1E3D73",
            iconBackground: "#eaf0ff",
          },
        ]}
      />
      <WidgetSection
        title="Budget History"
        titleClassName="!text-title"
        className="standard-widget-table standard-widget-table--center-dates"
        border
        flushBody
      >
      <YearWiseTable
        data={tableData}
        tableDataFilter={(row) =>
          selectedStatus === "All" ||
          String(row.status || "").trim().toLowerCase() === selectedStatus.toLowerCase()
        }
        onDateFilterChange={handleDateFilterChange}
        columns={columns}
        dateColumn="dueDateRaw"
        preserveCurrentMonthRange
        search
        tableHeight={450}
        loading={isBudgetLoading}
        exportData
        exportFileName="Budget History"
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
            {["All", "Rejected", "Approved"].map((status) => (
              <MenuItem key={status} value={status}>{status}</MenuItem>
            ))}
          </TextField>
        }
        checkbox={canUseBulkBudgetActions}
        checkAll={canUseBulkBudgetActions}
        getRowId={getBudgetHistoryRowId}
        isRowSelectable={(node) =>
          canUseBulkBudgetActions &&
          String(node.data?.status || "").toLowerCase() === "approved"
        }
        batchButton={
          canUseBulkBudgetActions
            ? isBulkUnapprovePending
              ? "Returning..."
              : "Unapprove All"
            : undefined
        }
        batchButtonPosition="aboveFilter"
        handleBatchAction={(selectedRows) => {
          if (!canUseBulkBudgetActions || isBulkUnapprovePending) return;
          unapproveSelectedBudgets(selectedRows);
        }}
      />
      </WidgetSection>

      {viewDetails && (
        <CommonManageModal
          open={Boolean(viewDetails)}
          onClose={() => setViewDetails(null)}
          title="Budget History Details"
          mode="view"
          headerIcon={MdOutlineDescription}
          viewWidthClass="w-[min(94vw,620px)]"
          viewHeightClass="h-auto max-h-[90vh]"
          viewContentClassName="ticket-view-modal-content"
        >
          <FormSection
            title="Department-Invoice Approval Budget Summary"
            icon={MdOutlineDescription}
            fullWidth
            bodyClassName="!block !p-4"
          >
          <div className="flex flex-col gap-2">
            <BudgetViewDetail title="Sr No" detail={viewDetails.srNo} />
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
              detail={
                viewDetails.vendor?.companyName ||
                viewDetails.vendor?.name ||
                "-"
              }
            />
            <BudgetViewDetail
              title="Payment Type"
              detail={viewDetails.paymentType || "-"}
            />
            <BudgetViewDetail
              title="Projected Amount"
              detail={`INR ${Number(viewDetails.projectedAmountRaw || 0).toLocaleString("en-IN")}`}
            />
            <BudgetViewDetail
              title="Actual Amount"
              detail={`INR ${Number(viewDetails.actualAmountRaw || 0).toLocaleString("en-IN")}`}
            />
            <BudgetViewDetail title="GST Rate" detail={viewDetails.gstRate ? `${viewDetails.gstRate}%` : "-"} />
            <BudgetViewDetail title="Invoice Amount" detail={viewDetails.invoiceAmount == null ? "-" : `INR ${inrFormat(viewDetails.invoiceAmount)}`} />
            <BudgetViewDetail
              title="Add-ons"
              detail={viewDetails.addOns?.length
                ? viewDetails.addOns.map((addon) => `${addon.name}: INR ${inrFormat(addon.amount)}`).join(", ")
                : "-"}
            />
            <BudgetViewDetail
              title="Paid Amount"
              detail={`INR ${Number(viewDetails.financeAmountRaw || 0).toLocaleString("en-IN")}`}
            />
            <BudgetViewDetail
              title="Paid Amount History"
              detail={
                <PaidAmountHistory
                  history={viewDetails.financeAmountHistory}
                  currentAmount={viewDetails.financeAmountRaw}
                  currentDate={viewDetails.financeAmountDate}
                />
              }
            />
            <BudgetViewDetail
              title="Remaining Amount"
              detail={`INR ${Number(viewDetails.remainingAmountRaw || 0).toLocaleString("en-IN")}`}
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
              detail={viewDetails.dueDate || "-"}
            />
            <BudgetViewDetail
              title="Invoice Name"
              detail={`${invoiceFiles.length} ${invoiceFiles.length === 1 ? "file" : "files"} uploaded`}
            />
            <BudgetViewDetail
              title="Invoice Date"
              detail={viewDetails.invoiceDate || "-"}
            />
            <BudgetViewDetail
              title="Approval Status"
              detail={viewDetails.status || "-"}
            />
            {viewDetails.status === "Rejected" && (
              <BudgetViewDetail
                title="Rejected By"
                detail={viewDetails.rejectedByName}
              />
            )}
            {viewDetails.status === "Approved" && (
              <BudgetViewDetail
                title="Approver Name"
                detail={
                  viewDetails.approverName ||
                  viewDetails.requiredApprover ||
                  "\u2014"
                }
              />
            )}
            <BudgetViewDetail
              title="Paid Status"
              detail={viewDetails.isPaid || "Unpaid"}
            />
            <BudgetViewDetail title="Invoice File" detail={invoiceChips} />
            <BudgetViewDetail
              title="Level"
              detail={viewDetails.approvalLevel || "\u2014"}
            />
          </div>
          </FormSection>
        </CommonManageModal>
      )}
    </div>
  );
};

export default BudgetHistory;

// import { useQuery } from "@tanstack/react-query";
// import dayjs from "dayjs";
// import PageFrame from "../../../../components/Pages/PageFrame";
// import YearWiseTable from "../../../../components/Tables/YearWiseTable";
// import useAxiosPrivate from "../../../../hooks/useAxiosPrivate";
// import { inrFormat } from "../../../../utils/currencyFormat";
// import humanDate from "../../../../utils/humanDateForamt";

// const BudgetHistory = () => {
//   const axios = useAxiosPrivate();

//   const { data: budgetHistory = [], isPending: isBudgetLoading } = useQuery({
//     queryKey: ["budgetHistory"],
//     queryFn: async () => {
//       try {
//         const response = await axios.get("/api/budget/company-budget");
//         const budgets = response.data.allBudgets;
//         return Array.isArray(budgets) ? budgets : [];
//       } catch (error) {
//         console.error("Error fetching budget history:", error);
//         return [];
//       }
//     },
//   });

//   const columns = [
//     { field: "srNo", headerName: "Sr No", flex: 0.8 },
//     { field: "expanseName", headerName: "Expense Name", flex: 1.5 },
//     { field: "expanseType", headerName: "Expense Type", flex: 1.2 },
//     { field: "projectedAmount", headerName: "Amount (INR)", flex: 1.2 },
//     { field: "actualAmount", headerName: "Actual Amount (INR)", flex: 1.2 },
//     { field: "dueDate", headerName: "Due Date", flex: 1.1 },
//     { field: "status", headerName: "Status", flex: 1 },
//   ];

//   const tableData = budgetHistory
//     .filter((item) => {
//       const hasBudgetShape =
//         item?.expanseName || item?.expanseType || item?.projectedAmount;
//       const hasVoucherData =
//         item?.finance?.voucher?.name ||
//         item?.finance?.voucher?.link ||
//         item?.voucher?.name ||
//         item?.voucher?.link;

//       const normalizedStatus = String(item?.status || "").toLowerCase();
//       const isApprovedOrRejected =
//         normalizedStatus === "approved" || normalizedStatus === "rejected";

//       return hasBudgetShape && !hasVoucherData && isApprovedOrRejected;
//     })
//     .map((item, index) => ({
//       ...item,
//       srNo: index + 1,
//       projectedAmount: inrFormat(item?.projectedAmount || 0),
//       actualAmount: inrFormat(item?.actualAmount || 0),
//       dueDate: item?.dueDate ? humanDate(item.dueDate) : "-",
//       dueDateRaw: item?.dueDate ? dayjs(item.dueDate).toISOString() : null,
//       status: item?.status || "-",
//     }));

//   return (
//     <PageFrame>
//       <YearWiseTable
//         data={tableData}
//         columns={columns}
//         dateColumn="dueDateRaw"
//         search
//         tableTitle="Budget History"
//         tableHeight={450}
//         isLoading={isBudgetLoading}
//       />
//     </PageFrame>
//   );
// };

// export default BudgetHistory;

// import dayjs from "dayjs";
// import { useQuery } from "@tanstack/react-query";
// import AllocatedBudget from "../../../../components/Tables/AllocatedBudget";
// import useAxiosPrivate from "../../../../hooks/useAxiosPrivate";
// import { inrFormat } from "../../../../utils/currencyFormat";

// const BudgetHistory = () => {
//   const axios = useAxiosPrivate();

//   const { data: financeBudget = [], isPending: isBudgetLoading } = useQuery({
//     queryKey: ["financeBudget"],
//     queryFn: async () => {
//       try {
//         const response = await axios.get(
//           `/api/budget/company-budget?departmentId=6798bab0e469e809084e249a`
//         );
//         const budgets = response.data.allBudgets;
//         return Array.isArray(budgets) ? budgets : [];
//       } catch (error) {
//         console.error("Error fetching budget:", error);
//         return [];
//       }
//     },
//   });

//   const groupedData = financeBudget.reduce((acc, item) => {
//     const month = dayjs(item.dueDate).format("MMMM YYYY");

//     if (!acc[month]) {
//       acc[month] = {
//         month,
//         latestDueDate: item.dueDate,
//         projectedAmount: 0,
//         amount: 0,
//         tableData: {
//           rows: [],
//           columns: [
//             { field: "expanseName", headerName: "Expense Name", flex: 1 },
//             { field: "expanseType", headerName: "Expense Type", flex: 1 },
//             { field: "projectedAmount", headerName: "Projected Amount(INR)", flex: 1 },
//             { field: "actualAmount", headerName: "Actual Amount(INR)", flex: 1 },
//             { field: "dueDate", headerName: "Due Date", flex: 1 },
//             { field: "status", headerName: "Status", flex: 1 },
//           ],
//         },
//       };
//     }

//     acc[month].projectedAmount += item.projectedAmount;
//     acc[month].amount += item?.actualAmount;
//     acc[month].tableData.rows.push({
//       id: item._id,
//       expanseName: item.expanseName,
//       expanseType: item.expanseType,
//       projectedAmount: item?.projectedAmount?.toFixed(2),
//       actualAmount: inrFormat(item?.actualAmount || 0),
//       dueDate: dayjs(item.dueDate).format("DD-MM-YYYY"),
//       status: item.status,
//       invoiceAttached: item.invoiceAttached,
//     });

//     return acc;
//   }, {});

//   const financialData = Object.values(groupedData)
//     .map((data) => {
//       const transformedRows = data.tableData.rows.map((row, index) => ({
//         ...row,
//         srNo: index + 1,
//         projectedAmount: Number(
//           row.projectedAmount?.toLocaleString("en-IN").replace(/,/g, "")
//         ).toLocaleString("en-IN", { maximumFractionDigits: 0 }),
//       }));

//       return {
//         ...data,
//         projectedAmount: data.projectedAmount.toLocaleString("en-IN"),
//         amount: data.amount.toLocaleString("en-IN"),
//         tableData: {
//           ...data.tableData,
//           rows: transformedRows,
//           columns: [{ field: "srNo", headerName: "SR NO", width: 100 }, ...data.tableData.columns],
//         },
//       };
//     })
//     .sort((a, b) => dayjs(b.latestDueDate).diff(dayjs(a.latestDueDate)));

//   return <AllocatedBudget financialData={financialData} isLoading={isBudgetLoading} noInvoice />;
// };

// export default BudgetHistory;
