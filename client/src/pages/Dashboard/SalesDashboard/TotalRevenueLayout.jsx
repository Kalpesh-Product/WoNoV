import React from "react";
import { useLocation } from "react-router-dom";
import { PERMISSIONS } from "../../../constants/permissions";
import TabLayout from "../../../components/Tabs/TabLayout";

const TotalRevenueLayout = () => {
  const location = useLocation();
  const isFinance1Route = location.pathname.includes("/finance-dashboard1/");
  const isFinanceRoute =
    isFinance1Route || location.pathname.includes("/finance-dashboard/");
  const isMixBagRoute = location.pathname.includes("/mix-bag/");
  const entityMatch = location.pathname.match(
    /\/finance-dashboard1?\/(mustaro|dempo|stc|dtc)(?=\/|$)/,
  );
  const financeEntity = entityMatch?.[1] || null;
  const isDtcFinance = (financeEntity === "dtc" || financeEntity === "dempo");
  // const basePath = isMixBagRoute
  //   ? "/app/dashboard/sales-dashboard/mix-bag/revenue"
  //   : "/app/dashboard/sales-dashboard/revenue";

  // // Map routes to tabs
  // const tabs = [
  //   {
  //     label: "Total Revenue",
  //     path: "total-revenue",
  //     permission: PERMISSIONS.SALES_TOTAL_REVENUE.value,
  //   },
  //   {
  //     label: "Co-Working",
  //     path: "co-working",
  //     permission: PERMISSIONS.SALES_COWORKING.value,
  //   },
  //   {
  //     label: "Meetings",
  //     path: "meetings",
  //     permission: PERMISSIONS.SALES_MEETINGS.value,
  //   },
  //   {
  //     label: "Virtual Office",
  //     path: "virtual-office",
  //     permission: PERMISSIONS.SALES_VIRTUAL_OFFICE.value,
  //   },
  //   {
  //     label: "Workations",
  //     path: "workation",
  //     permission: PERMISSIONS.SALES_WORKATIONS.value,
  //   },
  //   {
  //     label: "Alt. Revenues",
  //     path: "alt-revenue",
  //     permission: PERMISSIONS.SALES_ALT_REVENUE.value,
  //   },
  // ];

  const entityPrefix = financeEntity ? `/${financeEntity}` : "";
  const basePath = isFinance1Route
    ? `/app/dashboard/finance-dashboard1${entityPrefix}/mix-bag/revenue`
    : isFinanceRoute
    ? `/app/dashboard/finance-dashboard${entityPrefix}/mix-bag/revenue`
    : isMixBagRoute
      ? "/app/dashboard/sales-dashboard/mix-bag/revenue"
      : "/app/dashboard/sales-dashboard/revenue";
  const revenuePermissions = isFinanceRoute
    ? {
        totalRevenue: PERMISSIONS.FINANCE_TOTAL_REVENUE,
        coworking: PERMISSIONS.FINANCE_COWORKING_REVENUE,
        flexyDesk: PERMISSIONS.FINANCE_COWORKING_REVENUE,
        meetings: PERMISSIONS.FINANCE_MEETINGS_REVENUE,
        virtualOffice: PERMISSIONS.FINANCE_VIRTUAL_OFFICE_REVENUE,
        workations: PERMISSIONS.FINANCE_WORKATIONS_REVENUE,
        altRevenue: PERMISSIONS.FINANCE_ALT_REVENUE,
      }
    : {
        totalRevenue: PERMISSIONS.SALES_TOTAL_REVENUE,
        coworking: PERMISSIONS.SALES_COWORKING,
        flexyDesk: PERMISSIONS.SALES_FLEXY_DESK_REVENUE,
        meetings: PERMISSIONS.SALES_MEETINGS,
        virtualOffice: PERMISSIONS.SALES_VIRTUAL_OFFICE,
        workations: PERMISSIONS.SALES_WORKATIONS,
        altRevenue: PERMISSIONS.SALES_ALT_REVENUE,
      };

  // Map routes to tabs
  const tabs = [
    {
      label: "Total Revenue",
      path: "total-revenue",
      permission: revenuePermissions.totalRevenue.value,
    },
    {
      label: "Co-Working",
      path: "co-working",
      permission: revenuePermissions.coworking.value,
    },
    {
      label: "Flexy Desk",
      path: "flexible-desk-clients",
      permission: revenuePermissions.flexyDesk.value,
    },
    {
      label: "Meetings",
      path: "meetings",
      permission: revenuePermissions.meetings.value,
    },
    {
      label: "Day Pass",
      path: "day-pass",
      permission: revenuePermissions.meetings.value,
    },
    {
      label: "Virtual Office",
      path: "virtual-office",
      permission: revenuePermissions.virtualOffice.value,
    },
    {
      label: "Workations",
      path: "workation",
      permission: revenuePermissions.workations.value,
    },
    {
      label: "Alt. Revenues",
      path: "alt-revenue",
      permission: revenuePermissions.altRevenue.value,
    },
    ...(!isFinance1Route && ["mustaro", "stc"].includes(financeEntity) ? [{
      label: "Central Management",
      path: "compensation",
      permission: PERMISSIONS.FINANCE_CENTRAL_MANAGEMENT_REVENUE.value,
    }] : []),
  ].filter((tab) => {
    if (!isDtcFinance) return true;
    return !["virtual-office", "workation", "alt-revenue"].includes(tab.path);
  });
  return (
    <TabLayout
      basePath={basePath}
      defaultTabPath="total-revenue"
      tabs={tabs}
      hideTabsCondition={(pathname) => pathname.includes("total-revenue/")}
    />
  );
};

export default TotalRevenueLayout;
