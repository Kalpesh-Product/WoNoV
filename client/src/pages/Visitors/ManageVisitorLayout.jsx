import { Outlet, useLocation } from "react-router-dom";
import { PERMISSIONS } from "../../constants/permissions";
import TabLayout from "../../components/Tabs/TabLayout";
import PageFrame from "../../components/Pages/PageFrame";

const ManageVisitorLayout = () => {
  const { pathname } = useLocation();
  if (pathname.includes("visitor-history/")) return <Outlet />;
  // const location = useLocation();
  // const navigate = useNavigate();

  // Map routes to tabs
  const tabs = [
    {
      label: "Internal Visitors",
      path: "internal-visitors",
      permission: PERMISSIONS.VISITORS_MANAGE_INTERNAL_VISITORS.value,
    },
    {
      label: "External Clients",
      path: "external-clients",
      permission: PERMISSIONS.VISITORS_MANAGE_EXTERNAL_CLIENTS.value,
    },
  ];
  // Redirect to "assets-categories" if the current path is "/assets/categories"
  // useEffect(() => {
  //   if (location.pathname === "/app/visitors/manage-visitors") {
  //     navigate("/app/visitors/manage-visitors/internal-visitors", {
  //       replace: true,
  //     });
  //   }
  // }, [location, navigate]);

  // Determine active tab based on location
  // const activeTab = tabs.findIndex((tab) =>
  //   location.pathname.includes(tab.path)
  // );

  return (
    <PageFrame className="mx-4 mt-4 min-w-0 max-w-full flex-none overflow-visible !border-0 !p-0">
      <TabLayout
        basePath="/app/visitors/manage-visitors"
        defaultTabPath="internal-visitors"
        tabs={tabs}
        containerClassName="p-0"
        contentClassName="pt-8 pb-0"
        tabRadius={16}
        tabTransition={{ type: "tween", duration: 0.5, ease: "easeInOut" }}
        hideTabsCondition={(pathname) =>
          pathname.includes("internal-visitors/") ||
          pathname.includes("visitor-history/")
        }
      />
    </PageFrame>
  );
};

export default ManageVisitorLayout;
