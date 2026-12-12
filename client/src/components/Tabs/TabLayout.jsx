import { useEffect, useMemo } from "react"; // 🆕 added useMemo
import { Tabs } from "@mui/material";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import useIsMobile from "../../hooks/useIsMobile"; // adjust the path
import { AnimatePresence, motion } from "motion/react";
import useAuth from "../../hooks/useAuth"; // 🆕 added

const TabLayout = ({
  basePath,
  tabs = [],
  defaultTabPath,
  hideTabsCondition = () => false,
  hideTabsOnPaths = [], // NEW PROP
  containerClassName = "p-4",
  contentClassName = "py-4",
  fitTabLabels = false,
}) => {
  const location = useLocation();
  const navigate = useNavigate();
  const isMobile = useIsMobile(768);
  const entityMatch = location.pathname.match(
    /\/finance-dashboard1?\/(mustaro|dempo|stc|dtc)(?=\/|$)/,
  );
  const financeEntity = entityMatch?.[1] || null;

  const withFinanceEntity = (path) => {
    if (
      !financeEntity ||
      typeof path !== "string" ||
      !/^\/app\/dashboard\/finance-dashboard(?=\/|$)/.test(path) ||
      /^\/app\/dashboard\/finance-dashboard\/(mustaro|dempo|stc|dtc)(?=\/|$)/.test(path)
    ) {
      return path;
    }
    return path.replace(
      /^\/app\/dashboard\/finance-dashboard(?=\/|$)/,
      `/app/dashboard/finance-dashboard/${financeEntity}`,
    );
  };

  const normalizedBasePath = withFinanceEntity(
    location.pathname.startsWith("/app/dashboard/finance-dashboard1")
      ? basePath.replace(/^\/app\/dashboard\/finance-dashboard(?=\/|$)/, "/app/dashboard/finance-dashboard1")
      : basePath
  ).replace(/\/+$/, "");
  const { auth } = useAuth(); // 🆕 get user
  const userPermissions = auth?.user?.permissions?.permissions || []; // 🆕

  // 🧠 Filter tabs based on permissions
  const filteredTabs = useMemo(() => {
     return tabs.filter((tab) => {
      if (!tab.permission) return true;
      const requiredPermissions = Array.isArray(tab.permission)
        ? tab.permission
        : [tab.permission];
      return requiredPermissions.some((permission) =>
        userPermissions.includes(permission)
      );
    });
  }, [tabs, userPermissions]);

  // 🧠 Check if current path is authorized
  const isAuthorized = useMemo(() => {
    const currentTab = tabs.find((tab) => location.pathname.includes(tab.path));
    if (!currentTab) return true;
    if (!currentTab.permission) return true;
    const requiredPermissions = Array.isArray(currentTab.permission)
      ? currentTab.permission
      : [currentTab.permission];
    return requiredPermissions.some((permission) =>
      userPermissions.includes(permission)
    );
  }, [tabs, location.pathname, userPermissions]);

  // Redirect to first allowed default tab if on basePath
  useEffect(() => {
    if (
      location.pathname === normalizedBasePath &&
      defaultTabPath &&
      filteredTabs.length > 0
    ) {
      navigate(`${normalizedBasePath}/${filteredTabs[0].path}`, {
        replace: true,
      });
    }
  }, [
    location,
    navigate,
    normalizedBasePath,
    defaultTabPath,
    filteredTabs,
  ]);

   useEffect(() => {
    if (!isAuthorized && filteredTabs.length > 0) {
      navigate(`${normalizedBasePath}/${filteredTabs[0].path}`, {
        replace: true,
      });
    }
  }, [isAuthorized, filteredTabs, navigate, normalizedBasePath]);

  // const activeTab = filteredTabs.findIndex((tab) =>
  //   location.pathname.includes(tab.path)
   const activeTab = filteredTabs.reduce(
    (activeIndex, tab, index) =>
      location.pathname.includes(tab.path) &&
      (activeIndex === -1 ||
        tab.path.length > filteredTabs[activeIndex].path.length)
        ? index
        : activeIndex,
    -1,
  );
  const tabPercent = 100 / filteredTabs.length;

  const showTabs =
    //!hideTabsCondition(location.pathname) &&
    !hideTabsCondition(location.pathname, location) &&
    !hideTabsOnPaths.some((path) => location.pathname.includes(path));

  if (!isAuthorized && filteredTabs.length === 0) {
    return null; // Or show an "Unauthorized" message wrapper
  }

  return (
    <div className={containerClassName}>
      {showTabs && filteredTabs.length > 0 && (
        <Tabs
          value={activeTab === -1 ? false : activeTab}
          variant={isMobile ? "scrollable" : "fullWidth"}
          scrollButtons={isMobile ? "auto" : false}
          TabIndicatorProps={{ style: { display: "none" } }}
          sx={{
            backgroundColor: "white",
            borderRadius: 2,
            border: "1px solid #d1d5db",
            overflowX: isMobile ? "auto" : "hidden",
            "& .MuiTab-root": {
              textTransform: "none",
              fontWeight: "medium",
              padding: "12px 16px",
              borderRight: "0.1px solid #d1d5db",
              minWidth: isMobile || fitTabLabels ? "max-content" : "auto",
              whiteSpace: fitTabLabels ? "nowrap" : "normal",
            },
            "& .Mui-selected": {
              backgroundColor: "#1E3D73",
              color: "white",
            },
          }}
        >
          {filteredTabs.map((tab, index) => (
            <NavLink
              key={index}
              className="border-r-[1px] border-borderGray"
              to={`${normalizedBasePath}/${tab.path}`}
              state={location.state}
              end
              style={({ isActive }) => ({
                textDecoration: "none",
                color: isActive ? "white" : "#1E3D73",
                textAlign: "center",
                padding: "12px 16px",
                display: "block",
                backgroundColor: isActive ? "#1E3D73" : "white",
                minWidth: isMobile
                  ? "70%"
                  : fitTabLabels
                    ? "max-content"
                    : `${tabPercent}%`,
                flex: !isMobile && fitTabLabels ? "1 1 auto" : undefined,
              })}
            >
              {tab.label}
            </NavLink>
          ))}
        </Tabs>
      )}

      <div className={contentClassName}>
        <Outlet />
      </div>
    </div>
  );
};

export default TabLayout;
