import { useLocation } from "react-router-dom";
import TabLayout from "../../../../components/Tabs/TabLayout";
import { PERMISSIONS } from "../../../../constants/permissions";

const CollectionPaymentsFinanceLayout = () => {
  const location = useLocation();
  const isFinance1Route = location.pathname.includes("/finance-dashboard1/");
  const isFinanceRoute =
    isFinance1Route || location.pathname.includes("/finance-dashboard/");
  const entityMatch = location.pathname.match(
    /\/finance-dashboard1?\/(mustaro|dempo|stc|dtc)(?=\/|$)/,
  );
  const financeEntity = entityMatch?.[1] || null;
  const entityPrefix = financeEntity ? `/${financeEntity}` : "";

  const basePath = isFinance1Route
    ? "/app/dashboard/finance-dashboard1/mix-bag/collection-payments"
    : isFinanceRoute
      ? `/app/dashboard/finance-dashboard${entityPrefix}/mix-bag/collection-payments`
      : "/app/dashboard/finance-dashboard/mix-bag/collection-payments";

  const tabs = [
    {
      label: "Collection",
      path: "collection",
      permission: PERMISSIONS.FINANCE_COLLECTIONS.value,
    },
    {
      label: "Statutory Payments",
      path: "statutory-payments",
      permission: PERMISSIONS.FINANCE_STATUTORY_PAYMENTS.value,
    },
    {
      label: "Landlord Payments",
      path: "landlord-payments",
      permission: PERMISSIONS.FINANCE_LANDLORD_PAYMENTS.value,
    },
  ];

  return (
    <TabLayout
      basePath={basePath}
      defaultTabPath="collection"
      tabs={tabs}
      hideTabsOnPaths={["/collection-payments/landlord-payments-unit"]}
    />
  );
};

export default CollectionPaymentsFinanceLayout;