import TabLayout from "../../../../components/Tabs/TabLayout";
import { PERMISSIONS } from "../../../../constants/permissions";

const FinanceBudgetLayout = ({ basePath = "/app/dashboard/finance-dashboard/finance" }) => {
  const isLegalDashboard2 = basePath.includes("/legal-dashboard2/finance");
  // Map routes to tabs
  const tabs = [
    {
      label: "Budget",
      path: "budget",
      permission: isLegalDashboard2
        ? PERMISSIONS.LEGAL_BUDGET.value
        : PERMISSIONS.FINANCE_BUDGET.value,
    },
       {
      label: "Budget History",
      path: "budget-history",
      permission: isLegalDashboard2
        ? PERMISSIONS.LEGAL_BUDGET_HISTORY.value
        : PERMISSIONS.FINANCE_BUDGET_HISTORY.value,
    },
    {
      label: "Payment Schedule",
      path: "payment-schedule",
      permission: isLegalDashboard2
        ? PERMISSIONS.LEGAL_PAYMENT_SCHEDULE.value
        : PERMISSIONS.FINANCE_PAYMENT_SCHEDULE.value,
    },
    {
      label: "Voucher",
      path: "voucher",
      permission: isLegalDashboard2
        ? PERMISSIONS.LEGAL_VOUCHER.value
        : PERMISSIONS.FINANCE_VOUCHER.value,
    },
     {
      label: "Reject Voucher",
      path: "reject-voucher",
      permission: isLegalDashboard2
        ? PERMISSIONS.LEGAL_REJECT_VOUCHER.value
        : PERMISSIONS.FINANCE_REJECT_VOUCHER.value,
    },
     {
      label: "Voucher History",
      path: "voucher-history",
      permission: isLegalDashboard2
        ? PERMISSIONS.LEGAL_VOUCHER_HISTORY.value
        : PERMISSIONS.FINANCE_VOUCHER_HISTORY.value,
    },
    // {
    //   label: "Dept. Wise Budget",
    //   path: "dept-wise-budget",
    //   permission: PERMISSIONS.FINANCE_DEPT_WISE_BUDGET.value,
    // },
    // {
    //   label: "Collections",
    //   path: "collections",
    //   permission: PERMISSIONS.FINANCE_COLLECTIONS.value,
    // },
    // {
    //   label: "Statutory Payments",
    //   path: "statutory-payments",
    //   permission: PERMISSIONS.FINANCE_STATUTORY_PAYMENTS.value,
    // },
    // {
    //   label: "Landlord Payments",
    //   path: "landlord-payments",
    //   permission: PERMISSIONS.FINANCE_LANDLORD_PAYMENTS.value,
    // },
  ];

  return (
    <TabLayout
      tabs={tabs}
      basePath={basePath}
      defaultTabPath={"budget"}
      scrollable={true}
      // hideTabsOnPaths={[
      //   "/app/dashboard/finance-dashboard/finance/dept-wise-budget/:id",
      //   "/app/dashboard/finance-dashboard/finance/landlord-payments-unit",
      // ]}
    />
  );
};

export default FinanceBudgetLayout;
