import { Chip } from "@mui/material";
import dayjs from "dayjs";
import { MdOutlineRemoveRedEye } from "react-icons/md";
import DetalisFormatted from "../../../components/DetalisFormatted";
import CommonManageModal from "../../../components/Forms/CommonManageModal";
import PaidAmountHistory from "../../../components/PaidAmountHistory";
import {
  formatBudgetAmount,
  normalizeBudgetAmount,
} from "../../../utils/budgetAmounts";
import getUserName from "../../../utils/getUserName";
import { getInvoiceFiles } from "./legalInvoiceFiles";

const formatInr = (value) => `INR ${formatBudgetAmount(value)}`;
const formatDate = (value) =>
  value && dayjs(value).isValid() ? dayjs(value).format("DD MMM YYYY") : "-";

// All details of one Legal expense, as on the Budget page.
const LegalExpenseView = ({ budget, onClose }) => {
  const files = getInvoiceFiles(budget);
  const paid = normalizeBudgetAmount(budget.financeAmount);
  const details = [
    ["Expense Name", budget.expanseName],
    ["Requested By", getUserName(budget.requestedBy)],
    ["Expense Type", budget.expanseType],
    ["Payment Type", budget.paymentType],
    ["Projected Amount", formatInr(budget.projectedAmount)],
    ["Actual Amount", formatInr(budget.actualAmount)],
    ["Paid Amount", formatInr(paid)],
    [
      "Paid Amount History",
      <PaidAmountHistory
        key="history"
        history={budget.financeAmountHistory}
        currentAmount={paid}
        currentDate={budget.financeAmountDate}
      />,
    ],
    [
      "Remaining Amount",
      formatInr(normalizeBudgetAmount(budget.actualAmount) - paid),
    ],
    ["Vendor", budget.vendor?.companyName || budget.vendor?.name],
    ["Unit", budget.unit?.unitName],
    ["Unit No", budget.unit?.unitNo],
    ["Building", budget.unit?.building?.buildingName],
    ["Due Date", formatDate(budget.dueDate)],
    ["Approval Status", budget.status],
    [
      "Invoice Status",
      budget.invoiceAttached || files.length ? "Uploaded" : "Not Uploaded",
    ],
    [
      "Invoice Date",
      formatDate(budget.invoice?.date || budget.invoices?.[0]?.date),
    ],
    [
      "Invoice Files",
      files.length > 0 && (
        <span className="flex w-full min-w-0 flex-wrap gap-2">
          {files.map((file, index) => (
            <Chip
              key={file.id || `${file.link}-${index}`}
              component="a"
              href={file.link}
              target="_blank"
              rel="noopener noreferrer"
              clickable
              label={file.name}
              title={file.name}
              size="small"
              variant="outlined"
              color="primary"
              sx={{ maxWidth: { xs: 160, sm: "100%" } }}
            />
          ))}
        </span>
      ),
    ],
  ];

  return (
    <CommonManageModal
      open
      onClose={onClose}
      title="Expense Details"
      mode="view"
      headerIcon={MdOutlineRemoveRedEye}
      viewSectionTitle="Legal Expense Details"
      viewWidthClass="w-[min(95vw,768px)]"
      viewHeightClass="h-auto"
      viewContentClassName="ticket-view-modal-content !px-4 !pt-3 !pb-4"
    >
      <div className="space-y-4 break-words">
        {details.map(([title, detail]) => (
          <DetalisFormatted
            key={title}
            title={title}
            detail={detail || "-"}
            // Let long names wrap; the popup keeps details on one line.
            detailClassName="!flex !whitespace-normal [&>span]:!whitespace-normal"
          />
        ))}
      </div>
    </CommonManageModal>
  );
};

export default LegalExpenseView;
