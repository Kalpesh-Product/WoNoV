import { useEffect, useMemo } from "react"; // 🆕 added useMemo
import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import useIsMobile from "../../hooks/useIsMobile"; // adjust the path
import { motion } from "motion/react";

const ACTIVE_COLOR = "#0A2472";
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
  const normalizedBasePath = (location.pathname.startsWith("/app/dashboard/finance-dashboard1")
    ? basePath.replace(/^\/app\/dashboard\/finance-dashboard(?=\/|$)/, "/app/dashboard/finance-dashboard1")
    : basePath).replace(/\/+$/, "");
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
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 0,
            backgroundColor: "white",
            borderRadius: 999,
            border: "none",
            padding: 7,
            boxShadow:
              "0 0 0 1px rgba(16, 24, 40, 0.04), 0 2px 8px rgba(16, 24, 40, 0.08)",
            overflowX: isMobile ? "auto" : "hidden",
            scrollbarWidth: "none",
          }}
        >
          {filteredTabs.map((tab, index) => {
            const isActive = index === activeTab;
            return (
              <NavLink
                key={index}
                to={`${normalizedBasePath}/${tab.path}`}
                state={location.state}
                end
                className={`transition-colors ${
                  isActive
                    ? "text-white"
                    : "text-[#0A2472] hover:text-black hover:bg-[#f2f5fb]"
                }`}
                style={{
                  position: "relative",
                  flex: isMobile
                    ? "0 0 auto"
                    : fitTabLabels
                      ? "1 1 auto"
                      : "1 1 0",
                  minWidth: isMobile ? "max-content" : 0,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  padding: "11px 18px",
                  minHeight: 40,
                  borderRadius: 999,
                  textDecoration: "none",
                }}
              >
                {isActive && (
                  <motion.span
                    layoutId="tabLayoutActivePill"
                    transition={{ type: "spring", stiffness: 380, damping: 32 }}
                    style={{
                      position: "absolute",
                      inset: 0,
                      backgroundColor: ACTIVE_COLOR,
                      borderRadius: 999,
                    }}
                  />
                )}
                <span
                  style={{
                    position: "relative",
                    zIndex: 1,
                    fontFamily: "inherit",
                    fontSize: 14,
                    fontWeight: 500,
                    textTransform: "none",
                    letterSpacing: "normal",
                    whiteSpace: "nowrap",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                  }}
                >
                  {tab.label}
                </span>
              </NavLink>
            );
          })}
        </div>
      )}

      <div className={contentClassName}>
        <Outlet />
      </div>
    </div>
  );
};

export default TabLayout;
