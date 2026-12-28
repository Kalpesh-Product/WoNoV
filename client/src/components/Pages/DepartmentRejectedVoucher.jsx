import { useCallback, useState } from "react";
import { useLocation } from "react-router-dom";
import dayjs from "dayjs";
import { Chip, MenuItem, TextField } from "@mui/material";
import { MdOutlineRemoveRedEye } from "react-icons/md";
import { useQuery } from "@tanstack/react-query";
import { CancelOutlined, CheckCircleOutline, DescriptionOutlined } from "@mui/icons-material";
import DetalisFormatted from "../DetalisFormatted";
import CommonManageModal from "../Forms/CommonManageModal";
import SummaryCards from "../SummaryCards";
import YearWiseTable from "../Tables/YearWiseTable";
import useAxiosPrivate from "../../hooks/useAxiosPrivate";
import usePageDepartment from "../../hooks/usePageDepartment";
import { inrFormat } from "../../utils/currencyFormat";
import humanDate from "../../utils/humanDateForamt";
import { filterBillingRows, getFinanceEntity } from "../../utils/billingBuildingFilter";

const DepartmentRejectedVoucher = () => {
  const axios = useAxiosPrivate();
  const department = usePageDepartment();
  const { pathname } = useLocation();
  const departmentTitle = department?.name || "Department";
  const isFinanceRejectVoucher = departmentTitle.trim().toLowerCase().startsWith("finance");
  const financeEntity = getFinanceEntity(pathname);
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedBudget, setSelectedBudget] = useState(null);
  const [selectedType, setSelectedType] = useState("All");
  const [selectedDateRange, setSelectedDateRange] = useState(null);

  const { data: voucherItems = [], isPending: isRejectedLoading } = useQuery({
    queryKey: [
      "departmentRejectedVouchers",
      department?._id,
      isFinanceRejectVoucher ? financeEntity || "overall" : "overall",
    ],
    queryFn: async () => {
      try {
        const response = await axios.get(
          `/api/budget/company-budget?departmentId=${department?._id}`,
        );
        const budgets = response.data.allBudgets;

        const rows = isFinanceRejectVoucher && financeEntity
          ? filterBillingRows(Array.isArray(budgets) ? budgets : [], financeEntity)
          : Array.isArray(budgets) ? budgets : [];

        return rows.filter((budget) => {
              const expenseType = String(budget.expanseType || "")
                .trim()
                .toLowerCase();
              return expenseType.includes("reimbursement") || expenseType.includes("voucher");
            });
      } catch (error) {
        console.error("Error fetching rejected vouchers:", error);
        return [];
      }
    },
    enabled: !!department?._id,
  });

  const rejectedVouchers = voucherItems.filter(
    (item) => {
      if (!selectedDateRange) return String(item.status || "").trim().toLowerCase() === "rejected";
      const dueDate = dayjs(item?.dueDate);
      const start = dayjs(selectedDateRange.startDate).startOf("day");
      const end = dayjs(selectedDateRange.endDate).endOf("day");
      return (
        dueDate.isValid() &&
        !dueDate.isBefore(start) &&
        !dueDate.isAfter(end) &&
        String(item.status || "").trim().toLowerCase() === "rejected"
      );
    },
  );
  const approvedVoucherCount = voucherItems.filter(
    (item) => {
      if (!selectedDateRange) return String(item.status || "").trim().toLowerCase() === "approved";
      const dueDate = dayjs(item?.dueDate);
      const start = dayjs(selectedDateRange.startDate).startOf("day");
      const end = dayjs(selectedDateRange.endDate).endOf("day");
      return (
        dueDate.isValid() &&
        !dueDate.isBefore(start) &&
        !dueDate.isAfter(end) &&
        String(item.status || "").trim().toLowerCase() === "approved"
      );
    },
  ).length;
  const visibleVoucherCount = selectedDateRange
    ? voucherItems.filter((item) => {
        const dueDate = dayjs(item?.dueDate);
        return (
          dueDate.isValid() &&
          !dueDate.isBefore(dayjs(selectedDateRange.startDate).startOf("day")) &&
          !dueDate.isAfter(dayjs(selectedDateRange.endDate).endOf("day"))
        );
      }).length
    : voucherItems.length;
  const voucherSummaryCards = [
    {
      id: "total-vouchers",
      label: "Total Voucher",
      value: visibleVoucherCount,
      subtitle: selectedDateRange
        ? `Vouchers In ${dayjs(selectedDateRange.startDate).format("MMMM YYYY")}`
        : "Vouchers",
      icon: DescriptionOutlined,
      color: "#1E3D73",
      iconBackground: "#eaf0ff",
    },
    {
      id: "approved-vouchers",
      label: "Approved Voucher",
      value: approvedVoucherCount,
      subtitle: "Currently Approved",
      icon: CheckCircleOutline,
      color: "#1E3D73",
      iconBackground: "#eaf0ff",
    },
    {
      id: "rejected-vouchers",
      label: "Rejected Voucher",
      value: rejectedVouchers.length,
      subtitle: "Rejected Vouchers",
      icon: CancelOutlined,
      color: "#1E3D73",
      iconBackground: "#eaf0ff",
    },
  ];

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
      { headerName: "Building", field: "buildingName", flex: 1 },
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
      { headerName: "Month", field: "budgetMonth", flex: 1 },
      {
        field: "status",
        headerName: "Approval Status",
        cellRenderer: (params) => (
          <Chip
            label={params.value || "-"}
            size="small"
            sx={{
              backgroundColor:
                String(params.value || "").toLowerCase() === "rejected"
                  ? "#FEE2E2"
                  : "#F5F5F5",
              color:
                String(params.value || "").toLowerCase() === "rejected"
                  ? "#991B1B"
                  : "#616161",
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
  
    const allTableData = rejectedVouchers.map((item, index) => ({
      ...item,
      srNo: item.srNo,
      srno: index + 1,
      department: item.department?.name,
      unitName: item.unit?.unitName || "-",
      unitNo: item.unit?.unitNo || "-",
      buildingName: item.unit?.building?.buildingName || "-",
      reimbursementDate: item.reimbursementDate ? humanDate(item.reimbursementDate) : "-",
      dueDate: item.dueDate ? humanDate(item.dueDate) : "-",
      budgetMonth: item.dueDate ? dayjs(item.dueDate).format("MMMM YYYY") : "-",
      dueDateRaw: item?.dueDate || null,
      projectedAmount: inrFormat(item.projectedAmount),
      status: item?.status || "Rejected",
      voucherSrNo: item.srNo || "-",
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
    }));

  const tableData = allTableData.filter((item) => {
    if (selectedType === "All") return true;
    return String(item.expanseType || "")
      .toLowerCase()
      .includes(selectedType.toLowerCase());
  });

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

  // const columns = [
  //   { field: "srno", headerName: "Sr No", flex:0.5},
  //   { field: "expanseName", headerName: "Expense Name ", flex:1},
  //   { field: "department", headerName: "Department", flex:1 , hide:true},
  //   { field: "expanseType", headerName: "Expense Type " ,flex:1},
  //   { field: "projectedAmount", headerName: "Particular Amount (INR)" ,flex:1},
  //  // { field: "reimbursementDate", headerName: "Date" },
  //   { field: "dueDate", headerName: "Due Date" ,flex:1},
  //   {
  //     field: "status",
  //     headerName: "Approval Status",
  //     flex:1,
  //     cellRenderer: (params) => (
  //       <Chip
  //         label={params.value || "-"}
  //         size="small"
  //         sx={{
  //           backgroundColor: "#FEE2E2",
  //           color: "#991B1B",
  //           fontWeight: 500,
  //           textTransform: "capitalize",
  //         }}
  //       />
  //     ),
  //   },
  //   {
  //     field: "actions",
  //     headerName: "Actions",
  //     flex:1,
  //     pinned: "right",
  //     cellRenderer: (params) => (
  //       <div className="h-10 flex items-center gap-3">
  //         <MdOutlineRemoveRedEye
  //           className="cursor-pointer text-lg"
  //           onClick={() => {
  //             setSelectedBudget(params.data);
  //             setModalOpen(true);
  //           }}
  //         />
  //       </div>
  //     ),
  //   },
  // ];

  // const tableData = rejectedVouchers.map((item, index) => ({
  //   ...item,
  //   srNo: item.srNo,
  //   srno: index + 1,
  //   department: item.department?.name,
  //   unitName: item.unit?.unitName || "-",
  //   unitNo: item.unit?.unitNo || "-",
  //   buildingName: item.unit?.building?.buildingName || "-",
  //   reimbursementDate: item.reimbursementDate
  //     ? humanDate(item.reimbursementDate)
  //     : "-",
  //   dueDate: item.dueDate ? humanDate(item.dueDate) : "-",
  //   dueDateRaw: item?.dueDate || null,
  //   projectedAmount: inrFormat(item.projectedAmount),
  //   status: item?.status || "Rejected",
  // }));

  return (
    <div className="flex w-full flex-col gap-8">
      <SummaryCards cards={voucherSummaryCards} columns={3} className="mt-6" />
      <YearWiseTable
        dateColumn="dueDateRaw"
        search
        searchAlignment="left"
        tableTitle={`${departmentTitle} Rejected Voucher`}
        data={tableData}
        columns={columns}
        loading={isRejectedLoading}
        tableHeight={450}
        exportData
        exportButtonVariant="light"
        titleDivider
        onDateFilterChange={handleDateFilterChange}
        containerClassName="meeting-reports-table book-meetings-table"
        toolbarActions={
          <TextField
            select
            size="small"
            label="Select Filter"
            value={selectedType}
            onChange={(event) => setSelectedType(event.target.value)}
            className="table-toolbar-filter-select shrink-0"
            sx={{ width: 170, backgroundColor: "#fff" }}
          >
            {["All", "Reimbursement", "Voucher"].map((type) => (
              <MenuItem key={type} value={type}>
                {type}
              </MenuItem>
            ))}
          </TextField>
        }
      />

      <CommonManageModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Rejected Voucher Details"
        mode="view"
        headerIcon={MdOutlineRemoveRedEye}
        sectionIcon={MdOutlineRemoveRedEye}
        viewSectionTitle="Voucher Information"
        viewWidthClass="w-[min(94vw,768px)]"
        viewHeightClass="h-auto max-h-[86vh]"
      >
        {selectedBudget && (
          <div className="flex flex-col gap-4">
              <span className="text-subtitle font-pmedium text-primary my-0.5 uppercase">
                 Rejected Voucher
                </span>
              {/* <DetalisFormatted title="Sr No" detail={selectedBudget.srNo} /> */}
              <DetalisFormatted
                title="Sr No"
                detail={selectedBudget.srNo}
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
        )}
      </CommonManageModal>
    </div>
  );
};

export default DepartmentRejectedVoucher;
