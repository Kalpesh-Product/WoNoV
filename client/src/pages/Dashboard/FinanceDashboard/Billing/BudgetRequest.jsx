import TabLayout from "../../../../components/Tabs/TabLayout";
import { PERMISSIONS } from "../../../../constants/permissions";
import { useLocation } from "react-router-dom";

const BudgetRequest = () => {
  const isReviewRequest = useLocation().pathname.includes("review-request");
  const tabs = [
    {
      label: "Pending Approvals Budget",
      path: "pending-approvals-budget",
      permission: PERMISSIONS.FINANCE_BILLING_PENDING_APPROVALS_BUDGET.value,
      //permission: PERMISSIONS.FINANCE_BILLING_PENDING_APPROVALS.value,
    },
    {
      label: "Manage Budgets",
      path: "manage-budgets",
      permission: PERMISSIONS.FINANCE_BILLING_BUDGET_HISTORY.value,
    },
    {
      label: "Department Invoice Budget",
      path: "department-invoice-budget",
      permission: PERMISSIONS.FINANCE_BILLING_DEPARTMENT_INVOICE_BUDGET.value,
      // permission: PERMISSIONS.FINANCE_BILLING_DEPARTMENT_INVOICE.value,
    },
    {
      label: "Budget History",
      path: "budget-history",
      permission: PERMISSIONS.FINANCE_BILLING_BUDGET_HISTORY.value,
      //permission: PERMISSIONS.FINANCE_BILLING_VOUCHER_HISTORY.value,
    },
  ];

  return (
    <TabLayout
      basePath="/app/dashboard/finance-dashboard/billing/budget-request"
      defaultTabPath="department-invoice-budget"
      tabs={tabs}
      hideTabsCondition={(pathname) => pathname.includes("review-request")}
      contentClassName={isReviewRequest ? "py-0" : "pt-8 pb-4"}
    />
  );
};

export default BudgetRequest;
