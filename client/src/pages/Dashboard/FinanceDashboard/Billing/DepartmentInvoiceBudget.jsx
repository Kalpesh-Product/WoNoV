import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { MdOutlineRemoveRedEye } from "react-icons/md";
import { Chip } from "@mui/material";
import MuiModal from "../../../../components/MuiModal";
import DetalisFormatted from "../../../../components/DetalisFormatted";
import ThreeDotMenu from "../../../../components/ThreeDotMenu";
import { inrFormat } from "../../../../utils/currencyFormat";
import PageFrame from "../../../../components/Pages/PageFrame";
import YearWiseTable from "../../../../components/Tables/YearWiseTable";
import useAxiosPrivate from "../../../../hooks/useAxiosPrivate";
import StatusChip from "../../../../components/StatusChip";
import getUserName from "../../../../utils/getUserName";

const BudgetViewDetail = ({ detail, ...props }) => {
  const isMissing = detail == null ||
    (typeof detail === "string" && ["", "-", "--", "\u2013", "\u2014"].includes(detail.trim()));
  return <DetalisFormatted {...props} detail={isMissing ? "\u2014" : detail} />;
};

const DepartmentInvoiceBudget = () => {
  const navigate = useNavigate();
  const axios = useAxiosPrivate();

  const [viewModal, setViewModal] = useState(false);
  const [viewDetails, setViewDetails] = useState(null);

  const { data: hrFinance = [], isPending: isHrLoading } = useQuery({
    queryKey: ["allBudgets"],
    queryFn: async () => {
      try {
        const response = await axios.get(`/api/budget/company-budget`);
        const budgets = Array.isArray(response.data.allBudgets)
          ? response.data.allBudgets
          : [];

        return budgets.filter((budget) => {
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
    { headerName: "Building", field: "buildingName", flex: 1, hide: true },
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
         // rejected: { backgroundColor: "#FEE2E2", color: "#991B1B" },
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
  ];

   const mappedRows = (hrFinance || [])
    .map((item) => {
    const invoice = item.invoice || {};
    const finance = item.finance || {};
    const unit = item.unit || {};
    const building = unit.building || {};
    const departmentName = item.department?.name || "-";

    return {
      ...item,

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
    .filter((row) => ["Approved", "Pending"].includes(row.status));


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
    <div className="flex flex-col gap-4">
      <PageFrame>
        <YearWiseTable
          loading={isHrLoading}
          data={mappedRows}
          dropdownColumns={["department"]}
          columns={invoiceCreationColumns}
          search
          tableTitle="Department-Invoice Budget"
          dateColumn="dueDate"
          formatDate={true}
          tableHeight={450}
          exportData
        />
      </PageFrame>

      {viewModal && viewDetails && (
        <MuiModal
          open={viewModal}
          onClose={() => {
            setViewModal(false);
            setViewDetails(null);
          }}
           title={
            <span className="text-subtitle font-pmedium text-primary my-4 uppercase">
              Department-Invoice Budget Summary
            </span>
          }
        >
          <div className="space-y-3">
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
        </MuiModal>
      )}
    </div>
  );
};

export default DepartmentInvoiceBudget;
