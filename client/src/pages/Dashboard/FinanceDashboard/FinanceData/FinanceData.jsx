import TabLayout from "../../../../components/Tabs/TabLayout";
import { PERMISSIONS } from "../../../../constants/permissions";
import { useLocation } from "react-router-dom";
import { getFinanceEntity } from "../../../../utils/billingBuildingFilter";

const FinanceData = () => {
  const { pathname } = useLocation();
  const entity = getFinanceEntity(pathname);
  const baseRoot = pathname.includes("/finance-dashboard1")
    ? "/app/dashboard/finance-dashboard1"
    : "/app/dashboard/finance-dashboard";
  const basePath = `${baseRoot}${entity ? `/${entity}` : ""}/data`;
  const tabs = [
    {
      label: "Asset List",
      path: "asset-list",
      permission: PERMISSIONS.FINANCE_DATA_ASSET_LIST.value,
    },
     {
      label: "Monthly Budget Reports",
      path: "monthly-budget-report",
      permission: PERMISSIONS.FINANCE_DATA_MONTHLY_BUDGET_REPORT.value,
    },
    {
      label: "Monthly Invoice Reports",
      path: "monthly-invoice-reports",
      permission: PERMISSIONS.FINANCE_DATA_MONTHLY_INVOICE_REPORTS.value,
    },
    {
      label: "Vendor",
      path: "vendor",
      permission: PERMISSIONS.FINANCE_DATA_VENDORS.value,
    },
    // {
    //   label: "Monthly Vouchers",
    //   path: "finance-monthly-vouchers",
    // },
  ];

  return (
    <div>
      <TabLayout
        basePath={basePath}
        defaultTabPath={"asset-list"}
        contentClassName="pt-8 pb-4"
        tabs={tabs}
        hideTabsCondition={(pathname) => pathname.includes("asset-list/")}
        hideTabsOnPaths={["vendor/"]}
      />
    </div>
  );
};

export default FinanceData;
