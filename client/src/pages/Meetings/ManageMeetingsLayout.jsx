import { useEffect } from "react";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { Tabs } from "@mui/material";
import TabLayout from "../../components/Tabs/TabLayout";
import PageFrame from "../../components/Pages/PageFrame";
import { PERMISSIONS } from "../../constants/permissions";

const ManageMeetingsLayout = ({
  basePath = "/app/meetings/manage-meetings",
  ignoreTabPermissions = false,
}) => {
  // Map routes to tabs
  const tabs = [
    {
      label: "Internal Meetings",
      path: "internal-meetings",
      permission: ignoreTabPermissions
        ? undefined
        : PERMISSIONS.MEETINGS_MEETINGS_INTERNAL.value,
    },
    {
      label: "External Clients",
      path: "external-clients",
      permission: ignoreTabPermissions
        ? undefined
        : PERMISSIONS.MEETINGS_MEETINGS_EXTERNAL.value,
    },
  ];

  return (
    <PageFrame className="mx-4 mt-4 min-w-0 max-w-full flex-none overflow-visible !border-0 !p-0">
      <TabLayout
        basePath={basePath}
        defaultTabPath="internal-meetings"
        tabs={tabs}
        containerClassName="p-0"
        contentClassName="pt-8 pb-0"
        tabRadius={16}
        tabTransition={{ type: "tween", duration: 0.5, ease: "easeInOut" }}
        hideTabsCondition={(pathname) => pathname.includes("internal-meetings/")}
      />
    </PageFrame>
  );
};

export default ManageMeetingsLayout;
