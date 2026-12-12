import { useLocation } from "react-router-dom";
import TabLayout from "../../../../components/Tabs/TabLayout";
import { PERMISSIONS } from "../../../../constants/permissions";

const ManageMeetingsFinanceLayout = () => {
  const location = useLocation();
  const entityMatch = location.pathname.match(
    /\/finance-dashboard1?\/(mustaro|dempo|stc|dtc)(?=\/|$)/,
  );
  const financeEntity = entityMatch?.[1] || null;
  const entityPrefix = financeEntity ? `/${financeEntity}` : "";

  // Map routes to tabs
  const tabs = [
    {
      label: "Internal Meetings",
      path: "internal-meetings",
      permission: PERMISSIONS.FINANCE_MEETINGS_INTERNAL.value,
    },
    {
      label: "External Clients",
      path: "external-clients",
      permission: PERMISSIONS.FINANCE_MEETINGS_EXTERNAL.value,
    },
    {
      label: "Day Pass",
      path: "day-pass",
      permission: PERMISSIONS.FINANCE_VISITORS_DAY_PASS.value,
    },
  ];

  return (
    <TabLayout
      basePath={`/app/dashboard/finance-dashboard${entityPrefix}/mix-bag/manage-meetings`}
      defaultTabPath="internal-meetings"
      tabs={tabs}
      hideTabsCondition={(pathname) => pathname.includes("internal-meetings/")}
    />
  );
};

export default ManageMeetingsFinanceLayout;
