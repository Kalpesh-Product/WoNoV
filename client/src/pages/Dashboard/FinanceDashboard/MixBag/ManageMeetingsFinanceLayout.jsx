import { useLocation } from "react-router-dom";
import TabLayout from "../../../../components/Tabs/TabLayout";
import PageFrame from "../../../../components/Pages/PageFrame";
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
    <PageFrame className="mx-4 mt-4 min-w-0 max-w-full flex-none overflow-visible">
      <h1 className="mb-4 font-pmedium text-title uppercase text-[#1E3D73]">
        Manage Meetings
      </h1>
      <TabLayout
        basePath="/app/dashboard/finance-dashboard/mix-bag/manage-meetings"
        defaultTabPath="internal-meetings"
        tabs={tabs}
        containerClassName="p-0"
        contentClassName="pt-8 pb-0"
        hideTabsCondition={(pathname) =>
          pathname.includes("internal-meetings/")
        }
      />
    </PageFrame>
  );
};

export default ManageMeetingsFinanceLayout;
