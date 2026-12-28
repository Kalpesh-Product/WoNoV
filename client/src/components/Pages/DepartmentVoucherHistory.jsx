import { useState } from "react";
import { useLocation } from "react-router-dom";
import { MdOutlineRemoveRedEye } from "react-icons/md";
import dayjs from "dayjs";
import { useQuery } from "@tanstack/react-query";
import { CancelOutlined, CheckCircleOutline, DescriptionOutlined, HourglassEmptyOutlined } from "@mui/icons-material";
import YearWiseTable from "../Tables/YearWiseTable";
import { MenuItem, TextField, Chip } from "@mui/material";
import useAxiosPrivate from "../../hooks/useAxiosPrivate";
import usePageDepartment from "../../hooks/usePageDepartment";
import CommonManageModal from "../Forms/CommonManageModal";
import DetalisFormatted from "../DetalisFormatted";
import humanDate from "../../utils/humanDateForamt";
import { inrFormat } from "../../utils/currencyFormat";
import SummaryCards from "../SummaryCards";
import { filterBillingRows, getFinanceEntity } from "../../utils/billingBuildingFilter";

const DepartmentVoucherHistory = () => {
  const axios = useAxiosPrivate();
  const department = usePageDepartment();
  const { pathname } = useLocation();
  const departmentTitle = department?.name || "Department";
  const isFinanceVoucherHistory = departmentTitle.trim().toLowerCase().startsWith("finance");
  const financeEntity = getFinanceEntity(pathname);
  const [viewModal, setViewModal] = useState(false);
  const [viewDetails, setViewDetails] = useState(null);
  const [selectedStatus, setSelectedStatus] = useState("All");

  const { data: voucherData = [], isPending: isVoucherPending } = useQuery({
    queryKey: [
      "departmentVoucherHistory",
      department?._id,
      isFinanceVoucherHistory ? financeEntity || "overall" : "overall",
    ],
    queryFn: async () => {
      const response = await axios.get(
        `/api/budget/company-budget?departmentId=${department?._id}`,
      );
      const budgets = response?.data?.allBudgets;
      const rows = isFinanceVoucherHistory && financeEntity
        ? filterBillingRows(Array.isArray(budgets) ? budgets : [], financeEntity)
        : Array.isArray(budgets) ? budgets : [];
      return rows.filter((item) => {
        const expenseType = String(item?.expanseType || "").trim().toLowerCase();
        return (
          (expenseType.includes("reimbursement") || expenseType.includes("voucher")) &&
          String(item?.status || "").trim().toLowerCase() !== "rejected"
        );
      });
    },
    enabled: !!department?._id,
  });

  const voucherHistoryData = voucherData || [];
  const voucherRows = voucherHistoryData.map((item, index) => ({
    ...item,
    srNo: index + 1,
    voucherName: item.finance?.voucher?.name || item.voucher?.name || item.expanseName || "-",
    voucherLink: item.finance?.voucher?.link || item.voucher?.link || "-",
    buildingName:
      item?.unit?.building?.buildingName ||
      item?.building?.buildingName ||
      item?.buildingName ||
      (typeof item?.building === "string" ? item.building : "-"),
    modeOfPayment: item.finance?.modeOfPayment || "-",
    particularSummary: Array.isArray(item.finance?.particulars || item.particulars)
      ? (item.finance?.particulars || item.particulars).map((p) => p.particularName).join(", ")
      : "-",
    totalAmount: Array.isArray(item.finance?.particulars || item.particulars)
      ? (item.finance?.particulars || item.particulars).reduce(
          (sum, entry) => sum + Number(entry?.particularAmount || 0),
          0,
        )
      : Number(item?.actualAmount || item?.projectedAmount || 0),
    advanceAmount: item.finance?.advanceAmount ?? "-",
    chequeNo: item.finance?.chequeNo || "-",
    chequeDate: item.finance?.chequeDate
      ? dayjs(item.finance.chequeDate).format("DD MMM YYYY")
      : "-",
    approvedAt: item.finance?.approvedAt || item.dueDate || item.createdAt || "-",
    expectedDateInvoice: humanDate(item.finance?.expectedDateInvoice) || "-",
    financeParticulars: Array.isArray(item.finance?.particulars)
      ? item.finance.particulars
      : [],
  }));
  const approvedVoucherCount = voucherHistoryData.filter(
    (item) => String(item.status || "").trim().toLowerCase() === "approved",
  ).length;
  const pendingVoucherCount = voucherHistoryData.filter(
    (item) => String(item.status || "").trim().toLowerCase() === "pending",
  ).length;
  const rejectedVoucherCount = voucherHistoryData.filter(
    (item) => String(item.status || "").trim().toLowerCase() === "rejected",
  ).length;
  const filteredVoucherRows = voucherRows.filter((item) => {
    if (selectedStatus === "All") return true;
    return String(item.status || "").trim().toLowerCase() === selectedStatus.toLowerCase();
  });
  const voucherSummaryCards = [
    {
      id: "voucher-history-total",
      label: "Total Voucher",
      value: voucherHistoryData.length,
      subtitle: "All Voucher History Records",
      icon: DescriptionOutlined,
      color: "#1E3D73",
      iconBackground: "#eaf0ff",
    },
    {
      id: "voucher-history-approved",
      label: "Approved Voucher",
      value: approvedVoucherCount,
      subtitle: "Currently Approved",
      icon: CheckCircleOutline,
      color: "#1E3D73",
      iconBackground: "#eaf0ff",
    },
    {
      id: "voucher-history-pending",
      label: "Pending Voucher",
      value: pendingVoucherCount,
      subtitle: "Awaiting Approval",
      icon: HourglassEmptyOutlined,
      color: "#1E3D73",
      iconBackground: "#eaf0ff",
    },
    {
      id: "voucher-history-rejected",
      label: "Rejected Voucher",
      value: rejectedVoucherCount,
      subtitle: "Rejected Vouchers",
      icon: CancelOutlined,
      color: "#1E3D73",
      iconBackground: "#eaf0ff",
    },
  ];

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
    { field: "voucherName", headerName: "Voucher Name", flex: 1 },
    { field: "buildingName", headerName: "Building", flex: 1 },
    { field: "modeOfPayment", headerName: "Mode of Payment", flex: 1 },
    { field: "particularSummary",headerName: "Particulars", hide: true },
    { field: "totalAmount", headerName: "Total Amount(INR)", flex: 1, valueFormatter: (params) => inrFormat(params.value), },
    {
      field: "advanceAmount",
      headerName: "Advance Amount(INR)",
      flex: 1,
      valueFormatter: (params) => inrFormat(params.value),hide: true,
    },
    { field: "chequeNo", headerName: "Cheque No", flex: 1,hide: true },
    { field: "chequeDate", headerName: "Cheque Date", flex: 1,hide: true },
    {field: "expectedDateInvoice", headerName: "Expected Invoice Date", flex: 1, valueFormatter: (params) => humanDate(params.value),hide: true },
    {field: "voucherLink", headerName: "Voucher File", flex: 1,hide: true, cellRenderer: (params) => {
      const link = params.value;
      return link !== "-" ? (<a href={link} target="_blank" rel="noopener noreferrer">View Voucher</a>) : "-";
    }},
    {
      field: "approvedAt",
      headerName: "Approved Date",
      flex: 1,
      cellRenderer: (params) => humanDate(params.value),
    },
    {
          field: "status",
          headerName: "Approval Status",
          flex: 1,
          cellRenderer: (params) => {
            const status = String(params?.value || "-");
            const normalizedStatus = status.toLowerCase();
    
            const styleMap = {
              approved: { backgroundColor: "#DCFCE7", color: "#166534" },
              rejected: { backgroundColor: "#FEE2E2", color: "#991B1B" },
              pending: { backgroundColor: "#FEF3C7", color: "#92400E" },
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
      cellRenderer: (params) => (
        <div className="p-2 flex gap-2 hover:bg-gray-300 rounded-full w-fit">
          <span
            role="button"
            onClick={() => {
              setViewDetails(params.data);
              setViewModal(true);
            }}
          >
            <MdOutlineRemoveRedEye />
          </span>
        </div>
      ),
    },
  ];

  return (
    <>
      <div className="flex w-full flex-col gap-8">
        <SummaryCards cards={voucherSummaryCards} columns={4} className="mt-6" />
        <YearWiseTable
          data={filteredVoucherRows}
          dateColumn="approvedAt"
          columns={columns}
          search
        //   tableTitle="Voucher History"
         tableTitle={`${departmentTitle} Voucher History`}
          tableHeight={450}
          loading={isVoucherPending}
          exportData
          searchAlignment="left"
          exportButtonVariant="light"
          titleDivider
          containerClassName="meeting-reports-table book-meetings-table"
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
              {["All", "Approved", "Pending", "Rejected"].map((status) => (
                <MenuItem key={status} value={status}>
                  {status}
                </MenuItem>
              ))}
            </TextField>
          }
        />
      </div>

      {viewModal && viewDetails && (
        <CommonManageModal
          open={viewModal}
          onClose={() => {
            setViewModal(false);
            setViewDetails(null);
          }}
          title="Voucher Finance Details"
          mode="view"
          headerIcon={MdOutlineRemoveRedEye}
          sectionIcon={MdOutlineRemoveRedEye}
          viewSectionTitle="Voucher History Finance Details"
          viewWidthClass="w-[min(94vw,768px)]"
          viewHeightClass="h-auto max-h-[86vh]"
        >
          <div className="space-y-3">
            {(() => {
              const particulars = Array.isArray(viewDetails.financeParticulars)
                ? viewDetails.financeParticulars
                : [];
              const particularsTotal = particulars.reduce(
                (sum, item) => sum + Number(item?.particularAmount || 0),
                0,
              );

              return (
                <>
                  <DetalisFormatted title="Sr No" detail={viewDetails.srNo || "-"} />
                  <DetalisFormatted
                    title="Mode of Payment"
                    detail={viewDetails.modeOfPayment}
                  />
                <DetalisFormatted title="Cheque No" detail={viewDetails.chequeNo} />
                  <DetalisFormatted
                    title="Cheque Date"
                    detail={viewDetails.chequeDate}
                  />
                  {(viewDetails.financeParticulars || []).length > 0 ? (
                    <>
                      {(viewDetails.financeParticulars || []).map((p, idx) => (
                        <DetalisFormatted
                          key={idx}
                          title={`Particular ${idx + 1}`}
                          detail={`${p.particularName || "-"} — INR ${inrFormat(p.particularAmount || 0)}`}
                        />
                      ))}
                    </>
                  ) : (
                    <DetalisFormatted title="Particulars" detail="-" />
                  )}

                  <DetalisFormatted
                    title="Total Amount"
                    detail={`INR ${inrFormat(particularsTotal)}`}
                  />
                  <DetalisFormatted
                    title="Advance Amount"
                    detail={`INR ${inrFormat(viewDetails.finance?.advanceAmount || 0)}`}
                  />
                  <DetalisFormatted
                    title="Expected Invoice Date"
                    detail={viewDetails.expectedDateInvoice}
                  />
                  <DetalisFormatted
                    title="Voucher File"
                    detail={
                      viewDetails.voucherLink !== "-" ? (
                        <a
                          href={viewDetails.voucherLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-primary underline"
                        >
                          View Voucher
                        </a>
                      ) : (
                        "-"
                      )
                    }
                  />
                </>
              );
            })()}
          </div>
        </CommonManageModal>
      )}
    </>
  );
};

export default DepartmentVoucherHistory;
