import { useCallback, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useLocation } from "react-router-dom";
import { Chip, MenuItem, TextField } from "@mui/material";
import { CancelOutlined, CheckCircleOutline, DescriptionOutlined } from "@mui/icons-material";
import { MdOutlineRemoveRedEye } from "react-icons/md";
import dayjs from "dayjs";
import YearWiseTable from "../Tables/YearWiseTable";
import SummaryCards from "../SummaryCards";
import CommonManageModal from "../Forms/CommonManageModal";
import DetalisFormatted from "../DetalisFormatted";
import PaidAmountHistory from "../PaidAmountHistory";
import useAxiosPrivate from "../../hooks/useAxiosPrivate";
import usePageDepartment from "../../hooks/usePageDepartment";
import { inrFormat } from "../../utils/currencyFormat";
import humanDate from "../../utils/humanDateForamt";
import { filterBillingRows, getFinanceEntity } from "../../utils/billingBuildingFilter";

const DepartmentBudgetHistory = () => {
  const [viewDetails, setViewDetails] = useState(null);
  const [selectedStatus, setSelectedStatus] = useState("All");
  const [selectedDateRange, setSelectedDateRange] = useState(null);
  const axios = useAxiosPrivate();
  const department = usePageDepartment();
  const { pathname } = useLocation();
  const departmentTitle = department?.name || "Department";
  const isFinanceBudgetHistory = departmentTitle.trim().toLowerCase().startsWith("finance");
  const financeEntity = getFinanceEntity(pathname);

  const { data: budgetHistory = [], isPending: isBudgetLoading } = useQuery({
    queryKey: [
      "departmentBudgetHistory",
      department?._id,
      isFinanceBudgetHistory ? financeEntity || "overall" : "overall",
    ],
    queryFn: async () => {
      const response = await axios.get(
        `/api/budget/company-budget?departmentId=${department?._id}`,
      );
      const budgets = response?.data?.allBudgets;
      return Array.isArray(budgets) ? budgets : [];
    },
    enabled: !!department?._id,
    select: (rows) =>
      isFinanceBudgetHistory && financeEntity
        ? filterBillingRows(rows || [], financeEntity)
        : rows || [],
  });

  const hasBuildingData = budgetHistory.some(
    (item) =>
      item?.unit?.building?.buildingName ||
      item?.building?.buildingName ||
      item?.buildingName ||
      typeof item?.building === "string",
  );

  const columns = [
    {
      field: "srNo",
      headerName: "Sr No",
      width: 90,
      minWidth: 90,
      maxWidth: 90,
      flex: 0,
      sortable: false,
      valueGetter: (params) =>
        params.node?.rowIndex == null ? "" : params.node.rowIndex + 1,
    },
    { field: "expanseName", headerName: "Expense Name", flex: 1, minWidth: 180 },
    ...(hasBuildingData
      ? [{ field: "building", headerName: "Building", flex: 1, minWidth: 170 }]
      : []),
    { field: "expanseType", headerName: "Expense Type", flex: 1, minWidth: 150 },
    { field: "paymentType", headerName: "Payment Type", flex: 1, minWidth: 150 },
    { field: "projectedAmount", headerName: "Projected Amount (INR)", flex: 1, minWidth: 190 },
    { field: "financeAmount", headerName: "Paid Amount (INR)", flex: 1, minWidth: 170 },
    { field: "remainingAmount", headerName: "Remaining Amount (INR)", flex: 1, minWidth: 190 },
    { field: "actualAmount", headerName: "Actual Amount (INR)", flex: 1, minWidth: 170 },
    { field: "gstRateDisplay", headerName: "GST Rate", flex: 0.8, minWidth: 110 },
    { field: "invoiceAmountDisplay", headerName: "Invoice Amount (INR)", flex: 1.2, minWidth: 190 },
    { field: "addOnsSummary", headerName: "Add-ons", flex: 1.5, minWidth: 220 },
    { field: "dueDate", headerName: "Due Date", flex: 1, minWidth: 130 },
    {
      field: "status",
      headerName: "Approval Status",
      pinned:"right",
      flex: 1,
      minWidth: 150,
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
      width: 80,
      minWidth: 80,
      sortable: false,
      cellRenderer: (params) => (
        <button
          type="button"
          className="text-subtitle text-primary cursor-pointer"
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
      ),
    },
  ];

  const allTableData = budgetHistory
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
        return hasBudgetShape && !hasVoucherData && isApprovedOrRejected;

      //   const isExtraBudget = item?.isExtraBudget === true;

      //      return (
      //   hasBudgetShape && !hasVoucherData && isApprovedOrRejected && isExtraBudget
      // );
    })
    .map((item) => {
      const projectedAmount = Number(item?.projectedAmount || 0);
      const financeAmount = Number(item?.financeAmount || 0);
      const actualAmount = Number(item?.actualAmount || 0);

      return {
        ...item,
        building:
          item?.unit?.building?.buildingName ||
          item?.building?.buildingName ||
          item?.buildingName ||
          (typeof item?.building === "string" ? item.building : "-"),
        financeAmountRaw: financeAmount,
        actualAmountRaw: actualAmount,
        remainingAmountRaw: actualAmount - financeAmount,
        projectedAmount: inrFormat(projectedAmount),
        financeAmount: inrFormat(financeAmount),
        remainingAmount: inrFormat(actualAmount - financeAmount),
        actualAmount: inrFormat(actualAmount),
        gstRateDisplay: item?.gstRate ? `${item.gstRate}%` : "-",
        invoiceAmountDisplay:
          item?.invoiceAmount == null ? "-" : inrFormat(item.invoiceAmount),
        addOnsSummary: (item?.addOns || [])
          .map((addon) => `${addon.name}: INR ${inrFormat(addon.amount)}`)
          .join(", ") || "-",
        dueDate: item?.dueDate ? humanDate(item.dueDate) : "-",
        dueDateRaw: item?.dueDate ? dayjs(item.dueDate).toISOString() : null,
        status: item?.status || "-",
      };
    });

  const tableData = allTableData.filter(
    (item) => {
      if (selectedStatus === "All") return true;
      if (selectedStatus === "Paid") return item.financeAmountRaw > 0;
      if (selectedStatus === "Unpaid") return item.financeAmountRaw <= 0;
      return String(item.status || "").toLowerCase() === selectedStatus.toLowerCase();
    },
  );

  const handleDateFilterChange = useCallback(({ selectedRange }) => {
    setSelectedDateRange((currentRange) => {
      if (!selectedRange) return currentRange;
      const currentStart = dayjs(currentRange?.startDate).valueOf();
      const currentEnd = dayjs(currentRange?.endDate).valueOf();
      const nextStart = dayjs(selectedRange.startDate).valueOf();
      const nextEnd = dayjs(selectedRange.endDate).valueOf();
      return currentStart === nextStart && currentEnd === nextEnd
        ? currentRange
        : selectedRange;
    });
  }, []);

  const budgetSummaryCards = useMemo(() => {
    const start = dayjs(selectedDateRange?.startDate).startOf("day");
    const end = dayjs(selectedDateRange?.endDate).endOf("day");
    const monthRows = selectedDateRange
      ? tableData.filter((item) => {
          const dueDate = dayjs(item?.dueDateRaw);
          return (
            dueDate.isValid() &&
            !dueDate.isBefore(start) &&
            !dueDate.isAfter(end)
          );
        })
      : tableData;
    const approvedCount = monthRows.filter(
      (item) => String(item.status || "").toLowerCase() === "approved",
    ).length;
    const rejectedCount = monthRows.filter(
      (item) => String(item.status || "").toLowerCase() === "rejected",
    ).length;
    const monthLabel = selectedDateRange
      ? start.format("MMMM YYYY")
      : "Selected Month";

    return [
      {
        id: "budget-history-total-items",
        label: "Total Item",
        value: monthRows.length,
        subtitle: `Budget Items In ${monthLabel}`,
        icon: DescriptionOutlined,
        color: "#1E3D73",
        iconBackground: "#eaf0ff",
      },
      {
        id: "budget-history-approved-items",
        label: "Total Approved Item",
        value: approvedCount,
        subtitle: `Approved In ${monthLabel}`,
        icon: CheckCircleOutline,
        color: "#1E3D73",
        iconBackground: "#eaf0ff",
      },
      {
        id: "budget-history-rejected-items",
        label: "Total Rejected Item",
        value: rejectedCount,
        subtitle: `Rejected In ${monthLabel}`,
        icon: CancelOutlined,
        color: "#1E3D73",
        iconBackground: "#eaf0ff",
      },
    ];
  }, [tableData, selectedDateRange]);

  return (
    <div className="flex w-full flex-col gap-8">
      <SummaryCards cards={budgetSummaryCards} columns={3} className="mt-6" />
      <YearWiseTable
        data={tableData}
        columns={columns}
        dateColumn="dueDateRaw"
        search
        tableTitle={`${departmentTitle} Budget History`}
        tableHeight={450}
        loading={isBudgetLoading}
        exportData
        exportButtonVariant="light"
        searchAlignment="left"
        titleDivider
        containerClassName="meeting-reports-table book-meetings-table"
        onDateFilterChange={handleDateFilterChange}
        toolbarActions={
          <TextField
            select
            size="small"
            label="Select Filter"
            value={selectedStatus}
            onChange={(event) => setSelectedStatus(event.target.value)}
            className="table-toolbar-filter-select shrink-0"
            sx={{ width: 170, backgroundColor: "#fff" }}
          >
            {["All", "Approved", "Rejected", "Paid", "Unpaid"].map((status) => (
              <MenuItem key={status} value={status}>
                {status}
              </MenuItem>
            ))}
          </TextField>
        }
      />
      {viewDetails && (
        <CommonManageModal
          open={Boolean(viewDetails)}
          onClose={() => setViewDetails(null)}
          title="Budget Details"
          mode="view"
          headerIcon={MdOutlineRemoveRedEye}
          viewSectionTitle="Budget Information"
          viewWidthClass="w-[min(94vw,768px)]"
          viewHeightClass="h-auto max-h-[86vh]"
        >
          <div className="space-y-3">
            <DetalisFormatted title="Sr No" detail={viewDetails.srNo} />
            <DetalisFormatted title="Expense Name" detail={viewDetails.expanseName || "-"} />
            <DetalisFormatted title="Expense Type" detail={viewDetails.expanseType || "-"} />
            <DetalisFormatted title="Vendor" detail={viewDetails.vendor?.companyName || viewDetails.vendor?.name || "-"} />
            <DetalisFormatted title="Paid Amount" detail={`INR ${inrFormat(viewDetails.financeAmountRaw || 0)}`} />
            <DetalisFormatted
              title="Paid Amount History"
              detail={
                <PaidAmountHistory
                  history={viewDetails.financeAmountHistory}
                  currentAmount={viewDetails.financeAmountRaw}
                  currentDate={viewDetails.financeAmountDate}
                />
              }
            />
            <DetalisFormatted title="Remaining Amount" detail={`INR ${inrFormat(viewDetails.remainingAmountRaw ?? (Number(viewDetails.actualAmountRaw || 0) - Number(viewDetails.financeAmountRaw || 0)))}`} />
            <DetalisFormatted title="Actual Amount" detail={`INR ${inrFormat(viewDetails.actualAmountRaw || 0)}`} />
            <DetalisFormatted title="GST Rate" detail={viewDetails.gstRate ? `${viewDetails.gstRate}%` : "-"} />
            <DetalisFormatted title="Invoice Amount" detail={viewDetails.invoiceAmount == null ? "-" : `INR ${inrFormat(viewDetails.invoiceAmount)}`} />
            <DetalisFormatted
              title="Add-ons"
              detail={viewDetails.addOns?.length
                ? viewDetails.addOns.map((addon) => `${addon.name}: INR ${inrFormat(addon.amount)}`).join(", ")
                : "-"}
            />
            <DetalisFormatted title="Due Date" detail={viewDetails.dueDate || "-"} />
            <DetalisFormatted title="Approval Status" detail={viewDetails.status || "-"} />
          </div>
        </CommonManageModal>
      )}
    </div>
  );
};

export default DepartmentBudgetHistory;
