import { useCallback, useState } from "react";
import { useLocation } from "react-router-dom";
import { Chip } from "@mui/material";
import { MdOutlineDescription, MdOutlineRemoveRedEye, MdOutlineCancel } from "react-icons/md";
import { useQuery } from "@tanstack/react-query";
import CommonManageModal from "../../../../components/Forms/CommonManageModal";
import { FormSection } from "../../../../components/Forms/FormLayout";
import DetalisFormatted from "../../../../components/DetalisFormatted";
import WidgetSection from "../../../../components/WidgetSection";
import SummaryCards from "../../../../components/SummaryCards";
import YearWiseTable from "../../../../components/Tables/YearWiseTable";
import useAxiosPrivate from "../../../../hooks/useAxiosPrivate";
import { inrFormat } from "../../../../utils/currencyFormat";
import humanDate from "../../../../utils/humanDateForamt";
import { filterBillingRows, getFinanceEntity } from "../../../../utils/billingBuildingFilter";

const RejectedVoucher = () => {
  const axios = useAxiosPrivate();
  const { pathname } = useLocation();
  const financeEntity = getFinanceEntity(pathname);
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedBudget, setSelectedBudget] = useState(null);
  const [selectedMonthCount, setSelectedMonthCount] = useState(0);
  const handleDateFilterChange = useCallback(({ filteredData }) => {
    setSelectedMonthCount(filteredData.length);
  }, []);

  const { data: rejectedVouchers = [], isPending: isRejectedLoading } = useQuery({
    queryKey: ["rejectedVouchers", financeEntity || "overall"],
    queryFn: async () => {
      try {
        const response = await axios.get(`/api/budget/company-budget`);
        const budgets = response.data.allBudgets;

        const entityBudgets = financeEntity
          ? filterBillingRows(Array.isArray(budgets) ? budgets : [], financeEntity)
          : Array.isArray(budgets) ? budgets : [];

        return entityBudgets.filter((budget) => {
              const expenseType = String(budget.expanseType || "")
                .trim()
                .toLowerCase();
              const status = String(budget.status || "").trim().toLowerCase();

              return (
                (expenseType.includes("reimbursement") ||
                  expenseType.includes("voucher")) &&
                status === "rejected"
              );
            });
      } catch (error) {
        console.error("Error fetching rejected vouchers:", error);
        return [];
      }
    },
  });

  const columns = [
    // { field: "srno", headerName: "Sr No", flex: 0.8 },
    // { field: "expanseName", headerName: "Expense Name ", flex: 1.5  },
    // { field: "department", headerName: "Department", flex: 1.5},
    // { field: "expanseType", headerName: "Expense Type " ,flex: 1.5},
    // { field: "projectedAmount", headerName: "Particular Amount (INR)",flex: 1.5 },
    // { field: "reimbursementDate", headerName: "Date" ,hide: true},
    // { field: "dueDate", headerName: "Due Date" ,flex: 1.5},
    { headerName: "Sr No", field: "srNo", width: 100 },
   // { headerName: "Voucher Sr.No", field: "voucherSrNo", hide: true },
    { headerName: "Expense Name", field: "expanseName", flex: 1 },
    { headerName: "Department", field: "department", flex: 1},
    { headerName: "Building", field: "buildingName", flex: 1},
    { headerName: "Expense Type", field: "expanseType"},
    { headerName: "Unit", field: "unitName", hide: true },
    { headerName: "Unit No", field: "unitNo", hide: true },
    { headerName: "Particulars", field: "particularSummary", hide: true },
    { headerName: "Total Amount (INR)", field: "projectedAmount" },
    { headerName: "Paid Status", field: "isPaid", hide: true },
    { headerName: "Extra Budget", field: "isExtraBudgetText", hide: true },
    { headerName: "Pre-Approved", field: "preApprovedText", hide: true },
    { headerName: "Emergency Approval", field: "emergencyApprovalText", hide: true },
    { headerName: "Budget Approval", field: "budgetApprovalText", hide: true },
    { headerName: "L1 Approval", field: "l1ApprovalText", hide: true },
    { headerName: "Invoice Attached", field: "invoiceAttachedText", hide: true },
    { headerName: "Invoice Name", field: "invoiceName", flex: 1, hide: true },
    { headerName: "GSTIN", field: "gstIn", flex: 1, hide: true },
    { headerName: "Invoice Link", field: "invoiceLink", hide: true },
    { headerName: "Invoice Date", field: "invoiceDate", flex: 1, hide: true },
    { headerName: "Voucher Name", field: "voucherName", hide: true },
    { headerName: "Voucher Link", field: "voucherLink", hide: true },
    { headerName: "Reimbursement Date", field: "reimbursementDate", hide: true},
    { headerName: "Due Date", field: "dueDate", flex: 1 },
    {
      field: "status",
      headerName: "Approval Status",
      cellRenderer: (params) => (
        <Chip
          label={params.value || "-"}
          size="small"
          sx={{
            backgroundColor: "#FEE2E2",
            color: "#991B1B",
            fontWeight: 500,
            textTransform: "capitalize",
          }}
        />
      ),
    },
    {
      field: "actions",
      headerName: "Actions",
      pinned: "right",
      cellRenderer: (params) => (
        <div className="h-10 flex items-center gap-3">
          <MdOutlineRemoveRedEye
            className="cursor-pointer text-lg"
            onClick={() => {
              setSelectedBudget(params.data);
              setModalOpen(true);
            }}
          />
        </div>
      ),
    },
  ];

  const tableData = rejectedVouchers.map((item) => {
    const { srNo: voucherSerial, ...budgetFields } = item;
    return {
    ...budgetFields,
    voucherSrNo: voucherSerial || "-",
    department: item.department?.name,
    unitName: item.unit?.unitName || "-",
    unitNo: item.unit?.unitNo || "-",
    buildingName: item.unit?.building?.buildingName || "-",
    reimbursementDate: item.reimbursementDate ? humanDate(item.reimbursementDate) : "-",
    dueDate: item.dueDate ? humanDate(item.dueDate) : "-",
    dueDateRaw: item?.dueDate || null,
    projectedAmount: inrFormat(item.projectedAmount),
    status: item?.status || "Rejected",
      expanseName: item.expanseName || "-",
      expanseType: item.expanseType || "-",

    particularSummary: Array.isArray(item.particulars)
  ? item.particulars
      .map(
        (p, idx) =>
          `Particular ${idx + 1}: ${p.particularName || "-"} — INR ${inrFormat(
            p.particularAmount || 0
          )}`
      )
      .join("\n")
  : "-",
     
      // particularDetails: Array.isArray(item.particulars)
      //   ? item.particulars.map((p, idx) => ({
      //       label: `Particular ${idx + 1}`,
      //       name: p?.particularName || "-",
      //       amount: Number(p?.particularAmount || 0),
      //     }))
      //   : [],
     
      // particularSummary: Array.isArray(item.particulars)
      //   ? item.particulars
      //       .map((p) => `${p.particularName || "-"}: INR ${inrFormat(p.amount || 0)}`)
      //       .join(" | ")
      //   : "-",
      
      gstIn: item.gstIn || "-",
      
      isPaid: item.status === "Approved" ? "Paid" : "Unpaid",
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
      invoiceName: item.invoice?.name || "-",
      invoiceLink: item.invoice?.link || "-",
      invoiceDate: item.invoice?.date ? humanDate(item.invoice.date) : "-",
      voucherName: item.voucher?.name || "-",
      voucherLink: item.voucher?.link || "-",
  };});

  return (
    <div className="flex flex-col gap-8">
      <SummaryCards
        columns={2}
        cards={[
          {
            id: "total-rejected-vouchers",
            label: "Total Rejected Voucher",
            value: rejectedVouchers.length,
            subtitle: "All rejected vouchers",
            icon: MdOutlineDescription,
            color: "#1E3D73",
            iconBackground: "#eaf0ff",
          },
          {
            id: "rejected-vouchers-month",
            label: "Rejected Voucher",
            value: selectedMonthCount,
            subtitle: "Selected month",
            icon: MdOutlineCancel,
            color: "#1E3D73",
            iconBackground: "#eaf0ff",
          },
        ]}
      />
      <WidgetSection
        title="Reject Voucher"
        titleClassName="!text-title"
        className="standard-widget-table standard-widget-table--center-dates"
        border
        flushBody
      >
        <YearWiseTable
          dateColumn="dueDateRaw"
          onDateFilterChange={handleDateFilterChange}
          search
          data={tableData}
          columns={columns}
          loading={isRejectedLoading}
          exportData
          exportFileName="Rejected Voucher"
          standardTableStyle
          compactToolbar
          searchAlignment="left"
          exportButtonVariant="light"
          rowHeight={46}
          containerClassName="rejected-voucher-table"
        />
      </WidgetSection>

      <CommonManageModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={"Rejected Voucher Details"}
        mode="view"
        headerIcon={MdOutlineDescription}
        viewWidthClass="w-[min(94vw,620px)]"
        viewHeightClass="h-auto max-h-[90vh]"
      >
        {selectedBudget && (
          <FormSection
            title="Rejected Voucher"
            icon={MdOutlineDescription}
            fullWidth
            bodyClassName="!block !p-4"
          >
           <div className="flex flex-col gap-2">
              {/* <DetalisFormatted title="Sr No" detail={selectedBudget.srNo} /> */}
              <DetalisFormatted
                title="Sr No"
                detail={selectedBudget.voucherSrNo}
              />
              <DetalisFormatted
                title="Expense Name"
                detail={selectedBudget.expanseName}
              />
              <DetalisFormatted
                title="Expense Type"
                detail={selectedBudget.expanseType}
              />
              <DetalisFormatted
                title="Department"
                detail={selectedBudget.department}
              />
              <DetalisFormatted
                title="Vendor"
                detail={selectedBudget.vendor?.companyName || selectedBudget.vendor?.name || "-"}
              />

              <DetalisFormatted title="Unit" detail={selectedBudget.unitName} />
              <DetalisFormatted
                title="Unit No"
                detail={selectedBudget.unitNo}
              />
              <DetalisFormatted
                title="Building"
                detail={selectedBudget.buildingName}
              />
              
           {Array.isArray(selectedBudget.particulars) &&
            selectedBudget.particulars.length > 0 ? (
              <>
                {selectedBudget.particulars.map((item, idx) => (
                  <DetalisFormatted
                    key={`${item.particularName}-${idx}`}
                    title={`Particular ${idx + 1}`}
                    detail={`${item.particularName || "-"} — INR ${
                      inrFormat(item.particularAmount || 0)
                    }`}
                  />
                ))}
              </>
            ) : (
              <DetalisFormatted title="Particulars" detail="-" />
)}

            

              {/* <DetalisFormatted
                title="Particular Amount"
                detail={selectedBudget.projectedAmount?.toLocaleString()}
              /> */}
              
              <DetalisFormatted
                title="Total Amount"
                // detail={`₹${(selectedBudget.projectedAmount || 0).toLocaleString()}`}
                detail={`INR ${(selectedBudget.projectedAmount || 0).toLocaleString()}`}
              />
              <DetalisFormatted title="GSTIN" detail={selectedBudget.gstIn} />
              <DetalisFormatted title="Approval Status" detail={selectedBudget.status} />
              <DetalisFormatted
                title="Paid Status"
                detail={selectedBudget.isPaid}
              />
              <DetalisFormatted
                title="Extra Budget"
                detail={selectedBudget.isExtraBudget ? "Yes" : "No"}
              />
              <DetalisFormatted
                title="Pre-Approved"
                detail={selectedBudget.preApproved ? "Yes" : "No"}
                //detail={selectedBudget.preApproved}
              />
              <DetalisFormatted
                title="Emergency Approval"
                detail={selectedBudget.emergencyApproval ? "Yes" : "No"}
                //detail={selectedBudget.emergencyApproval}
              />
              <DetalisFormatted
                title="Budget Approval"
                detail={selectedBudget.budgetApproval ? "Yes" : "No"}
                //detail={selectedBudget.budgetApproval}
              />
              <DetalisFormatted
                title="L1 Approval"
                detail={selectedBudget.l1Approval ? "Yes" : "No"}
                //detail={selectedBudget.l1Approval}
              />
              <DetalisFormatted
                title="Invoice Attached"
                detail={selectedBudget.invoiceAttached ? "Yes" : "No"}
              />
              <DetalisFormatted
                title="Invoice Name"
                detail={selectedBudget.invoice?.name}
              />
              <DetalisFormatted
                title="Invoice Link"
                detail={
                  <a
                    href={selectedBudget.invoice?.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-600 underline"
                  >
                    View Invoice
                  </a>
                }
              />
              <DetalisFormatted
                title="Invoice Date"
                detail={humanDate(selectedBudget.invoice?.date)}
              />
              <DetalisFormatted
                title="Voucher Name"
                detail={selectedBudget.voucher?.name}
              />
              <DetalisFormatted
                title="Voucher Link"
                detail={
                  <a
                    href={selectedBudget.voucher?.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-600 underline cursor-pointer"
                  >
                    View Voucher
                  </a>
                }
              />

              <DetalisFormatted
                title="Reimbursement Date"
                detail={selectedBudget.reimbursementDate}
              />
              <DetalisFormatted title="Due Date" detail={selectedBudget.dueDate || "-"} />
            </div>
          </FormSection>
        )}
      </CommonManageModal>
    </div>
  );
};

export default RejectedVoucher;
