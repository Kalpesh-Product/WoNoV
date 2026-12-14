import { useEffect, useMemo } from "react"; // 🆕 added useMemo
import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import useIsMobile from "../../hooks/useIsMobile"; // adjust the path
import { motion } from "motion/react";

const ACTIVE_COLOR = "#0A2472";
const EMPTY_PERMISSIONS = [];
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
  tabTransition = { type: "spring", stiffness: 380, damping: 32 },
  activeTabIndex,
  onTabChange,
  children,
}) => {
  const location = useLocation();
  const navigate = useNavigate();
  const isMobile = useIsMobile(768);
  const isLocalTabs =
    Number.isInteger(activeTabIndex) && typeof onTabChange === "function";
  const entityMatch = location.pathname.match(
    /\/finance-dashboard1?\/(mustaro|dempo|stc|dtc)(?=\/|$)/,
  );
  const financeEntity = entityMatch?.[1] || null;

  const withFinanceEntity = (path) => {
    if (
      !financeEntity ||
      typeof path !== "string" ||
      !/^\/app\/dashboard\/finance-dashboard(?=\/|$)/.test(path) ||
      /^\/app\/dashboard\/finance-dashboard\/(mustaro|dempo|stc|dtc)(?=\/|$)/.test(
        path,
      )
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
      ? (basePath || location.pathname).replace(
          /^\/app\/dashboard\/finance-dashboard(?=\/|$)/,
          "/app/dashboard/finance-dashboard1",
        )
      : basePath || location.pathname,
  ).replace(/\/+$/, "");
  const { auth } = useAuth(); // 🆕 get user
  const userPermissions =
    auth?.user?.permissions?.permissions || EMPTY_PERMISSIONS;

  // 🧠 Filter tabs based on permissions
  const filteredTabs = useMemo(() => {
    return tabs.filter((tab) => {
      if (!tab.permission) return true;
      const requiredPermissions = Array.isArray(tab.permission)
        ? tab.permission
        : [tab.permission];
      return requiredPermissions.some((permission) =>
        userPermissions.includes(permission),
      );
    });
  }, [tabs, userPermissions]);

  // 🧠 Check if current path is authorized
  const isAuthorized = useMemo(() => {
    if (isLocalTabs) return true;
    const currentTab = tabs.find((tab) => location.pathname.includes(tab.path));
    if (!currentTab) return true;
    if (!currentTab.permission) return true;
    const requiredPermissions = Array.isArray(currentTab.permission)
      ? currentTab.permission
      : [currentTab.permission];
    return requiredPermissions.some((permission) =>
      userPermissions.includes(permission),
    );
  }, [tabs, location.pathname, userPermissions, isLocalTabs]);

  // Redirect to first allowed default tab if on basePath
  useEffect(() => {
    if (
      !isLocalTabs &&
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
    isLocalTabs,
  ]);

  useEffect(() => {
    if (!isLocalTabs && !isAuthorized && filteredTabs.length > 0) {
      navigate(`${normalizedBasePath}/${filteredTabs[0].path}`, {
        replace: true,
      });
    }
  }, [isAuthorized, filteredTabs, navigate, normalizedBasePath, isLocalTabs]);

  // const activeTab = filteredTabs.findIndex((tab) =>
  //   location.pathname.includes(tab.path)
  const routeActiveTab = filteredTabs.reduce(
    (activeIndex, tab, index) =>
      location.pathname.includes(tab.path) &&
      (activeIndex === -1 ||
        tab.path.length > filteredTabs[activeIndex].path.length)
        ? index
        : activeIndex,
    -1,
  );
  const activeTab = isLocalTabs ? activeTabIndex : routeActiveTab;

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
            borderRadius: 18,
            border: "1px solid #edf0f5",
            padding: "7px 4px",
            boxShadow: "0 2px 8px rgba(16, 24, 40, 0.06)",
            overflowX: isMobile ? "auto" : "hidden",
            scrollbarWidth: "none",
          }}
        >
          {filteredTabs.map((tab, index) => {
            const isActive = index === activeTab;
            const tabContent = (
              <>
                {isActive && (
                  <motion.span
                    layoutId={`tabLayoutActivePill-${normalizedBasePath}`}
                    transition={tabTransition}
                    style={{
                      position: "absolute",
                      inset: 0,
                      backgroundColor: ACTIVE_COLOR,
                      borderRadius: 12,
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
              </>
            );
            const tabStyle = {
              position: "relative",
              flex: isMobile ? "0 0 auto" : fitTabLabels ? "1 1 auto" : "1 1 0",
              minWidth: isMobile ? "max-content" : 0,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              padding: "11px 18px",
              minHeight: 44,
              borderRadius: 16,
              border: "1px solid transparent",
              borderLeftWidth: 5,
              borderLeftColor: isActive ? "transparent" : ACTIVE_COLOR,
              textDecoration: "none",
            };

            return (
              <NavLink
                key={tab.path || index}
                to={
                  isLocalTabs
                    ? location.pathname
                    : `${normalizedBasePath}/${tab.path}`
                }
                state={location.state}
                end={!isLocalTabs}
                aria-current={isLocalTabs && isActive ? "page" : undefined}
                onClick={
                  isLocalTabs
                    ? (event) => {
                        event.preventDefault();
                        onTabChange(index);
                      }
                    : undefined
                }
                className={`transition-colors duration-200 ${isActive ? "text-white hover:brightness-105" : "text-[#0A2472] hover:bg-[#f1f4fa] hover:text-black"}`}
                style={tabStyle}
              >
                {tabContent}
              </NavLink>
            );
          })}
        </div>
      )}

      <div className={contentClassName}>
        {isLocalTabs ? children : <Outlet />}
      </div>
    </div>
  );
};

export default TabLayout;
