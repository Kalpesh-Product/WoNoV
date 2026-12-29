import { useMemo } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import TabLayout from "../../../components/Tabs/TabLayout";
import DepartmentAssetCommon from "../../../components/Pages/DepartmentAssetCommon";
import MonthlyBudgetCommon from "../../../components/Pages/MonthlyBudgetCommon";
import MonthlyInvoiceCommon from "../../../components/Pages/MonthlyInvoiceCommon";
import VendorTable from "../../../components/Pages/VendorTable";
import Vendor from "../../../components/Vendor";
import ViewVendor from "../../../components/vendor/ViewVendor";

const BASE_PATH = "/app/dashboard/legal-dashboard2/data";
const tabs = [
  { label: "Asset List", path: "asset-list" },
  { label: "Monthly Budget Reports", path: "monthly-budget-report" },
  { label: "Monthly Invoice Reports", path: "monthly-invoice-reports" },
  { label: "Vendor", path: "vendor" },
];

const LegalDataLayout = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const activePath = location.pathname.split("/").pop();
  const activeTabIndex = Math.max(0, tabs.findIndex((tab) => location.pathname.endsWith(`/${tab.path}`)));

  const content = useMemo(() => {
    if (location.pathname.includes("vendor/vendor-onboard")) {
      return <div className="pt-6"><Vendor /></div>;
    }
    if (location.pathname.includes("/vendor/") && activePath !== "vendor") {
      return <ViewVendor />;
    }
    switch (activePath) {
      case "monthly-budget-report": return <MonthlyBudgetCommon />;
      case "monthly-invoice-reports": return <MonthlyInvoiceCommon />;
      case "vendor": return <div className="pt-6"><VendorTable /></div>;
      case "asset-list":
      default: return <DepartmentAssetCommon />;
    }
  }, [activePath, location.pathname]);

  return (
    <TabLayout
      tabs={tabs}
      basePath={BASE_PATH}
      defaultTabPath="asset-list"
      contentClassName={location.pathname.includes("/vendor") ? "pt-0 pb-4" : "pt-8 pb-4"}
      activeTabIndex={activeTabIndex}
      onTabChange={(index) => navigate(`${BASE_PATH}/${tabs[index].path}`)}
      hideTabsOnPaths={["vendor/"]}
    >
      {content}
    </TabLayout>
  );
};

export default LegalDataLayout;
