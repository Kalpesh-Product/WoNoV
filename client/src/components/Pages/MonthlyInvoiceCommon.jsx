import { useState, useMemo, useEffect, useCallback } from "react";
import { useQuery } from "@tanstack/react-query";
import { MdOutlineRemoveRedEye } from "react-icons/md";
import { Chip, MenuItem, TextField } from "@mui/material";
import DetalisFormatted from "../../components/DetalisFormatted";
import CommonManageModal from "../../components/Forms/CommonManageModal";
import YearWiseTable from "../../components/Tables/YearWiseTable";
import useAxiosPrivate from "../../hooks/useAxiosPrivate";
import { inrFormat } from "../../utils/currencyFormat";
import usePageDepartment from "../../hooks/usePageDepartment";
import SummaryCards from "../SummaryCards";
import { ArticleOutlined, CheckCircleOutline, PendingActionsOutlined } from "@mui/icons-material";
import useBillingBuildingFilter from "../../hooks/useBillingBuildingFilter";

const MonthlyInvoiceCommon = () => {
  const axios = useAxiosPrivate();
  const department = usePageDepartment();
  const departmentId = department?._id;
  const selectBillingRows = useBillingBuildingFilter();

  const formatDateTime = (value) => {
    if (!value) return "-";

    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "-";

    return date.toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
  };
  const [viewModal, setViewModal] = useState(false);
  const [viewDetails, setViewDetails] = useState(null);
  const [dateFilteredInvoiceRows, setDateFilteredInvoiceRows] = useState(null);
  const [invoiceFilter, setInvoiceFilter] = useState("All");

  const handleInvoiceDateFilterChange = useCallback(({ filteredData = [] } = {}) => {
    setDateFilteredInvoiceRows(filteredData);
  }, []);

  const { data: hrFinance = [], isPending: isHrLoading } = useQuery({
    queryKey: ["departmentBudget", departmentId],
    enabled: !!departmentId,
    select: selectBillingRows,
    queryFn: async () => {
      try {
        const res = await axios.get(
          `/api/budget/company-budget?departmentId=${departmentId}`,
        );
        // return Array.isArray(res.data?.allBudgets)
        //   ? res.data.allBudgets.filter((data) => data.isPaid === "Paid")
        //   : [];
        return Array.isArray(res.data?.allBudgets) ? res.data.allBudgets : [];
      } catch (err) {
        console.error("Error fetching department budgets:", err);
        return [];
      }
    },
  });

  const invoiceCreationColumns = [
    { headerName: "Sr No", field: "srNo", width: 100, sort: "asc" },
    { headerName: "Voucher Sr.No", field: "voucherSrNo", hide: true },
    { headerName: "Expense Name", field: "expanseName", flex: 1 },
    { headerName: "Invoice Name", field: "invoiceName", flex: 1 },
    //  { headerName: "Expense Name", field: "expanseName", flex: 1 },
    { headerName: "Expense Type", field: "expanseType", hide: true },
    { headerName: "Department", field: "department", flex: 1, hide: true },
    { headerName: "Unit", field: "unitName", hide: true },
    { headerName: "Unit No", field: "unitNo", hide: true },
    { headerName: "Building", field: "buildingName", hide: true },
    { headerName: "Particulars", field: "particularSummary", hide: true },
    { headerName: "Total Amount", field: "projectedAmount", hide: true },
    { headerName: "GSTIN", field: "gstIn", flex: 1 },
    { headerName: "Invoice Date", field: "invoiceDate", flex: 1 },
    {
      headerName: "Due Date",
      field: "dueDate",
      flex: 1,
      valueFormatter: (params) => formatDateTime(params.value),
    },
    {
      headerName: "Approval Status",
      field: "status",
      flex: 1,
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

        return <Chip label={status} size="small" sx={{ ...chipStyle }} />;
      },
    },
    {
      headerName: "Paid Status",
      field: "isPaid",
      flex: 1,
      cellRenderer: (params) => {
        const statusColorMap = {
          Paid: { backgroundColor: "#28a745", color: "#fff" },
          Unpaid: { backgroundColor: "#dc3545", color: "#fff" },
        };

        const label = params.data?.isPaid === "Paid" ? "Paid" : "Unpaid";
        const { backgroundColor, color } =
          statusColorMap[label] || statusColorMap.Unpaid;

        return (
          <Chip
            label={label}
            style={{
              backgroundColor,
              color,
            }}
          />
        );
      },
    },
    { headerName: "Extra Budget", field: "isExtraBudgetText", hide: true },
    { headerName: "Pre-Approved", field: "preApprovedText", hide: true },
    {
      headerName: "Emergency Approval",
      field: "emergencyApprovalText",
      hide: true,
    },
    { headerName: "Budget Approval", field: "budgetApprovalText", hide: true },
    { headerName: "L1 Approval", field: "l1ApprovalText", hide: true },
    {
      headerName: "Invoice Attached",
      field: "invoiceAttachedText",
      hide: true,
    },

    { headerName: "Invoice Link", field: "invoiceLink", hide: true },

    { headerName: "Voucher Name", field: "voucherName", hide: true },
    { headerName: "Voucher Link", field: "voucherLink", hide: true },
    {
      headerName: "Reimbursement Date",
      field: "reimbursementDate",
      hide: true,
    },

    { headerName: "Finance Sr No", field: "financeSrNo", hide: true },
    { headerName: "Mode of Payment", field: "modeOfPayment", hide: true },
    { headerName: "Cheque No", field: "chequeNo", hide: true },
    { headerName: "Cheque Date", field: "chequeDate", hide: true },
    {
      headerName: "Finance Particulars",
      field: "financeParticularSummary",
      hide: true,
    },
    {
      headerName: "Finance Total Amount",
      field: "financeParticularTotal",
      hide: true,
    },
    { headerName: "Advance Amount", field: "advanceAmount", hide: true },
    { headerName: "Approved At", field: "approvedAt", hide: true },
    {
      headerName: "Expected Invoice Date",
      field: "expectedDateInvoice",
      hide: true,
    },
    {
      headerName: "Finance Voucher File",
      field: "financeVoucherLink",
      hide: true,
    },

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
            }}
          >
            <MdOutlineRemoveRedEye />
          </span>
          {/* <ThreeDotMenu
            rowId={params.data?.id}
            menuItems={[
              {
                label: "View",
                onClick: () => {
                  setViewDetails(params.data);
                  setViewModal(true);
                },
              },
            ]}
          /> */}
        </div>
      ),
    },
  ];

  const mappedRows = useMemo(() => {
    if (!Array.isArray(hrFinance)) return [];

    //return hrFinance.map((item, index) => {
    // const voucherOnlyBudgets = hrFinance.filter((item) => {
    //   const expenseType = String(item?.expanseType || "").toLowerCase();
    //   return (
    //     expenseType.includes("voucher") ||
    //     !!item?.finance?.voucher?.name ||
    //     !!item?.finance?.voucher?.link
    //   );
    // });

    // return voucherOnlyBudgets.map((item, index) => {
    const voucherOnlyBudgets = hrFinance.filter((item) => {
      const expenseType = String(item?.expanseType || "")
        .trim()
        .toLowerCase();

      return (
        expenseType.includes("reimbursement") ||
        expenseType.includes("voucher") ||
        !!item?.finance?.voucher?.name ||
        !!item?.finance?.voucher?.link
      );
    });

    return voucherOnlyBudgets.map((item, index) => {
      const invoice = item.invoice || {};
      const voucher = item.voucher || {};
      const finance = item.finance || {};
      const unit = item.unit || {};
      const building = unit.building || {};
      const departmentName = item.department?.name || "-";
      const particulars = Array.isArray(item.particulars)
        ? item.particulars
        : [];
      const particularDetails = particulars.map((p, idx) => ({
        label: `Particular ${idx + 1}`,
        name: p?.particularName || "-",
        amount: Number(p?.particularAmount || 0),
      }));
      const financeParticulars = Array.isArray(finance.particulars)
        ? finance.particulars
        : [];

      return {
        ...item,
        id: item._id,
        srNo: index + 1,
        voucherSrNo: item.srNo || "-",
        expanseName: item.expanseName || "-",
        expanseType: item.expanseType || "-",
        department: departmentName,
        unitName: unit.unitName || "-",
        unitNo: unit.unitNo || "-",
        buildingName: building.buildingName || "-",
        particularDetails,
        particularSummary:
          particularDetails.length > 0
            ? particularDetails
                .map(
                  (p) => `${p.label}: ${p.name} (INR ${inrFormat(p.amount)})`,
                )
                .join(" | ")
            : "-",
        dueDate: item.dueDate || "-",
        gstIn: item.gstIn || "-",
        isPaid: item?.status === "Approved" ? "Paid" : "Unpaid",
        isExtraBudget: Boolean(item.isExtraBudget),
        isExtraBudgetText: item.isExtraBudget ? "Yes" : "No",
        preApproved: Boolean(item.preApproved),
        preApprovedText: item.preApproved ? "Yes" : "No",
        emergencyApproval: Boolean(item.emergencyApproval),
        emergencyApprovalText: item.emergencyApproval ? "Yes" : "No",
        budgetApproval: Boolean(item.budgetApproval),
        budgetApprovalText: item.budgetApproval ? "Yes" : "No",
        l1Approval: Boolean(item.l1Approval),
        l1ApprovalText: item.l1Approval ? "Yes" : "No",
        invoiceAttached: Boolean(item.invoiceAttached),
        invoiceAttachedText: item.invoiceAttached ? "Yes" : "No",
        invoiceName: invoice.name || "-",
        invoiceLink: invoice.link || "-",
        invoiceDate: invoice.date || null,
        voucherName: voucher.name || "-",
        voucherLink: voucher.link || "-",
        financeSrNo: finance.fSrNo || "-",
        modeOfPayment: finance.modeOfPayment || "-",
        chequeNo: finance.chequeNo || "-",
        chequeDate: finance.chequeDate || "-",
        approvedAt: finance.approvedAt || "-",
        expectedDateInvoice: finance.expectedDateInvoice || "-",
        financeParticularSummary:
          financeParticulars.length > 0
            ? financeParticulars
                .map(
                  (p, idx) =>
                    `Particular ${idx + 1}: ${p?.particularName || "-"} (INR ${inrFormat(p?.particularAmount || 0)})`,
                )
                .join(" | ")
            : "-",
        financeParticularTotal: financeParticulars.reduce(
          (sum, p) => sum + Number(p?.particularAmount || 0),
          0,
        ),
        advanceAmount: finance.advanceAmount || 0,
        financeVoucherLink: finance.voucher?.link || "-",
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
    });
  }, [hrFinance]);

  const periodInvoiceRows = dateFilteredInvoiceRows ?? mappedRows;

  const invoiceTableFilter = useCallback((item) => {
    const status = String(item?.status || "").trim().toLowerCase();
    const filter = invoiceFilter.toLowerCase();

    if (filter === "pending") return status === "pending";
    if (filter === "approved") return status === "approved";
    if (filter === "paid") return String(item?.isPaid || "").toLowerCase() === "paid";
    if (filter === "unpaid") return String(item?.isPaid || "").toLowerCase() === "unpaid";
    return true;
  }, [invoiceFilter]);

  const invoiceFilterControl = (
    <TextField
      select
      size="small"
      label="Select Filter"
      value={invoiceFilter}
      onChange={(event) => setInvoiceFilter(event.target.value)}
      sx={{ width: 190, backgroundColor: "#fff" }}
    >
      {["All", "Pending", "Approved", "Paid", "Unpaid"].map((option) => (
        <MenuItem key={option} value={option}>{option}</MenuItem>
      ))}
    </TextField>
  );

  const invoiceSummaryCards = [
    {
      label: "Total Expense",
      value: periodInvoiceRows.length,
      subtitle: "Expenses in Selected Period",
      icon: ArticleOutlined,
      color: "#1E3D73",
      iconBackground: "#EAF1FF",
    },
    {
      label: "Pending Expense",
      value: periodInvoiceRows.filter((item) => String(item.status || "").trim().toLowerCase() === "pending").length,
      subtitle: "Pending in Selected Period",
      icon: PendingActionsOutlined,
      color: "#1E3D73",
      iconBackground: "#EAF1FF",
    },
    {
      label: "Approved Expense",
      value: periodInvoiceRows.filter((item) => String(item.status || "").trim().toLowerCase() === "approved").length,
      subtitle: "Approved in Selected Period",
      icon: CheckCircleOutline,
      color: "#1E3D73",
      iconBackground: "#EAF1FF",
    },
  ];

  useEffect(() => {
    console.log("mappedRows", mappedRows);
  }, [mappedRows]);

  return (
    <div className="flex flex-col gap-8">
        <SummaryCards cards={invoiceSummaryCards} columns={3} />
        {departmentId ? (
          <YearWiseTable
            containerClassName="meeting-reports-table book-meetings-table"
            searchAlignment="left"
            useMeetingTableCard={false}
            titleDivider
            exportButtonVariant="light"
            toolbarActions={invoiceFilterControl}
            tableDataFilter={invoiceTableFilter}
            onDateFilterChange={handleInvoiceDateFilterChange}
            loading={Boolean(departmentId) && isHrLoading}
            data={mappedRows}
            dropdownColumns={["department"]}
            columns={invoiceCreationColumns}
            search
            tableTitle={`${
              department?.name || ""
            } Department - Invoice Voucher Reports`}
            dateColumn="dueDate"
            formatDate={true}
            tableHeight={450}
            exportData
          />
        ) : (
          <div className="text-red-500 text-sm font-medium">
            Department ID not available. Kindly log-in through the relevant
            department.
          </div>
        )}


      {viewModal && viewDetails && (
        <CommonManageModal
          open={viewModal}
          onClose={() => {
            setViewModal(false);
            setViewDetails(null);
          }}
          title="Invoice Details"
          mode="view"
          headerIcon={MdOutlineRemoveRedEye}
          viewSectionTitle="Department-Invoice Voucher Summary"
          viewWidthClass="w-[min(94vw,800px)]"
        >
          <div className="space-y-3">
            <DetalisFormatted
              title="Voucher Sr No"
              detail={viewDetails.voucherSrNo || "-"}
            />
            <DetalisFormatted
              title="Expense Name"
              detail={viewDetails.expanseName || "-"}
            />
            <DetalisFormatted
              title="Expense Type"
              detail={viewDetails.expanseType || "-"}
            />
            <DetalisFormatted
              title="Department"
              detail={viewDetails.department || "-"}
            />
            <DetalisFormatted
              title="Unit"
              detail={viewDetails.unitName || "-"}
            />
            <DetalisFormatted
              title="Unit No"
              detail={viewDetails.unitNo || "-"}
            />
            <DetalisFormatted
              title="Building"
              detail={viewDetails.buildingName || "-"}
            />
            {/* <DetalisFormatted
              title="Particular"
              detail={viewDetails.particularNames || "-"}
            /> */}
            {Array.isArray(viewDetails.particularDetails) &&
            viewDetails.particularDetails.length > 0 ? (
              viewDetails.particularDetails.map((particular, index) => (
                <DetalisFormatted
                  key={`${particular.name}-${index}`}
                  title={particular.label}
                  detail={`${particular.name} — INR ${inrFormat(particular.amount || 0)}`}
                />
              ))
            ) : (
              <DetalisFormatted title="Particular" detail="-" />
            )}
            <DetalisFormatted
              title="Total Amount"
              detail={`INR ${Number(viewDetails.projectedAmount || 0).toLocaleString("en-IN")}`}
            />
            <DetalisFormatted title="GSTIN" detail={viewDetails.gstIn || "-"} />
            <DetalisFormatted
              title="Approval Status"
              detail={viewDetails.status || "Pending"}
            />
            <DetalisFormatted
              title="Paid Status"
              detail={viewDetails.isPaid || "Unpaid"}
            />
            <DetalisFormatted
              title="Extra Budget"
              detail={viewDetails.isExtraBudget ? "Yes" : "No"}
            />
            <DetalisFormatted
              title="Pre-Approved"
              detail={viewDetails.preApproved ? "Yes" : "No"}
            />
            <DetalisFormatted
              title="Emergency Approval"
              detail={viewDetails.emergencyApproval ? "Yes" : "No"}
            />
            <DetalisFormatted
              title="Budget Approval"
              detail={viewDetails.budgetApproval ? "Yes" : "No"}
            />
            <DetalisFormatted
              title="L1 Approval"
              detail={viewDetails.l1Approval ? "Yes" : "No"}
            />
            <DetalisFormatted
              title="Invoice Attached"
              detail={viewDetails.invoiceAttached ? "Yes" : "No"}
            />
            <DetalisFormatted
              title="Invoice Name"
              detail={viewDetails.invoiceName || "-"}
            />
            <DetalisFormatted
              title="Invoice Link"
              detail={
                viewDetails.invoiceLink !== "-" ? (
                  <a
                    href={viewDetails.invoiceLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-primary underline"
                  >
                    {viewDetails.invoiceName}
                  </a>
                ) : (
                  "-"
                )
              }
            />
            <DetalisFormatted
              title="Invoice Date"
              detail={
                viewDetails.invoiceDate
                  ? new Date(viewDetails.invoiceDate).toLocaleDateString(
                      "en-IN",
                      {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                      },
                    )
                  : "-"
              }
            />
            <DetalisFormatted
              title="Voucher Name"
              detail={viewDetails.voucherName || "-"}
            />
            <DetalisFormatted
              title="Voucher Link"
              detail={
                viewDetails.voucherLink !== "-" ? (
                  <a
                    href={viewDetails.voucherLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-primary underline"
                  >
                    {viewDetails.voucherName || "View Voucher"}
                  </a>
                ) : (
                  "-"
                )
              }
            />
            <DetalisFormatted
              title="Reimbursement Date"
              detail={
                viewDetails.reimbursementDate
                  ? new Date(viewDetails.reimbursementDate).toLocaleDateString(
                      "en-IN",
                      {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                      },
                    )
                  : "-"
              }
            />
            <DetalisFormatted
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

            {/* <DetalisFormatted
                title="Status"
                detail={viewDetails.isPaid || "Unpaid"}
              /> */}

            {/* Finance Details */}
            {viewDetails.finance && (
              <div className="mt-4 flex flex-col gap-4">
                <span className="text-subtitle font-pmedium text-primary my-0.5 uppercase">
                  Voucher History Finance Details
                </span>
                <DetalisFormatted
                  title="Finance Sr No"
                  detail={viewDetails.finance.fSrNo || "-"}
                />
                <DetalisFormatted
                  title="Mode of Payment"
                  detail={viewDetails.finance.modeOfPayment || "-"}
                />
                <DetalisFormatted
                  title="Cheque No"
                  detail={viewDetails.finance.chequeNo || "-"}
                />
                <DetalisFormatted
                  title="Cheque Date"
                  detail={
                    viewDetails.finance.chequeDate
                      ? new Date(
                          viewDetails.finance.chequeDate,
                        ).toLocaleDateString("en-IN", {
                          day: "2-digit",
                          month: "short",
                          year: "numeric",
                        })
                      : "-"
                  }
                />
                {(viewDetails.finance.particulars || []).map((p, idx) => (
                  // <div key={idx} className="border-t pt-2">
                  <DetalisFormatted
                    title={`Particular ${idx + 1}`}
                    detail={`${p.particularName || "-"} — INR ${inrFormat(p.particularAmount || 0)}`}
                  />
                  // </div>
                ))}
                <DetalisFormatted
                  title="Total Amount"
                  detail={`INR ${(viewDetails.finance.particulars || []).reduce(
                    (sum, item) => sum + Number(item?.particularAmount || 0),
                    0,
                  )}`}
                />
                <DetalisFormatted
                  title="Advance Amount"
                  detail={`INR ${inrFormat(viewDetails.finance.advanceAmount || 0)}`}
                />
                <DetalisFormatted
                  title="Approved At"
                  detail={
                    viewDetails.finance.approvedAt
                      ? new Date(
                          viewDetails.finance.approvedAt,
                        ).toLocaleDateString("en-IN", {
                          day: "2-digit",
                          month: "short",
                          year: "numeric",
                        })
                      : "-"
                  }
                />
                <DetalisFormatted
                  title="Expected Invoice Date"
                  detail={
                    viewDetails.finance.expectedDateInvoice
                      ? new Date(
                          viewDetails.finance.expectedDateInvoice,
                        ).toLocaleDateString("en-IN", {
                          day: "2-digit",
                          month: "short",
                          year: "numeric",
                        })
                      : "-"
                  }
                />
                <DetalisFormatted
                  title="Voucher File"
                  detail={
                    viewDetails.finance.voucher?.link ? (
                      <a
                        href={viewDetails.finance.voucher.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-primary underline"
                      >
                        {viewDetails.finance.voucher.name}
                      </a>
                    ) : (
                      "-"
                    )
                  }
                />
                {/* {(viewDetails.finance.particulars || []).map((p, idx) => (
                  // <div key={idx} className="border-t pt-2">
                    <DetalisFormatted
                      title={`Particular ${idx + 1}`}
                      detail={`${p.particularName || "-"} — ₹${
                        p.particularAmount || 0
                      }`}
                    />
                  // </div>
                ))} */}
              </div>
            )}
          </div>
        </CommonManageModal>
      )}
    </div>
  );
};

export default MonthlyInvoiceCommon;
