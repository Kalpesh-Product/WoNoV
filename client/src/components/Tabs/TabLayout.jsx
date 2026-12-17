import { startTransition, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react"; // 🆕 added useMemo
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
  const tabsBarRef = useRef(null);
  const tabLabelRefs = useRef([]);
  const [useFitTabLabels, setUseFitTabLabels] = useState(false);
  const shouldFitTabLabels = fitTabLabels || useFitTabLabels;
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

  // Equal-width tabs cut long labels with "...". When that would happen,
  // switch the tabs to label-width sizing so every tab shows its full text.
  useLayoutEffect(() => {
    if (isMobile || fitTabLabels || !showTabs) {
      setUseFitTabLabels(false);
      return undefined;
    }

    const measure = () => {
      const container = tabsBarRef.current;
      const tabCount = filteredTabs.length;
      if (!container || tabCount === 0) return;
      const innerWidth = container.clientWidth - 8;
      if (innerWidth <= 0) return;
      const equalSlotWidth = innerWidth / tabCount;
      const needsFit = filteredTabs.some((_, index) => {
        const labelNode = tabLabelRefs.current[index];
        if (!labelNode) return false;
        const requiredWidth = labelNode.scrollWidth + 42;
        return requiredWidth > equalSlotWidth + 0.5;
      });
      setUseFitTabLabels((current) =>
        current === needsFit ? current : needsFit,
      );
    };

    measure();
    document.fonts?.ready?.then(measure).catch(() => {});

    if (typeof ResizeObserver === "undefined") {
      window.addEventListener("resize", measure);
      return () => window.removeEventListener("resize", measure);
    }
    const observer = new ResizeObserver(measure);
    if (tabsBarRef.current) observer.observe(tabsBarRef.current);
    return () => observer.disconnect();
  }, [filteredTabs, fitTabLabels, isMobile, showTabs]);

  if (!isAuthorized && filteredTabs.length === 0) {
    return null; // Or show an "Unauthorized" message wrapper
  }

  return (
    <div className={containerClassName}>
      {showTabs && filteredTabs.length > 0 && (
        <div
          ref={tabsBarRef}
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
                  ref={(node) => {
                    tabLabelRefs.current[index] = node;
                  }}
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
              flex: isMobile ? "0 0 auto" : shouldFitTabLabels ? "1 1 auto" : "1 1 0",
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

            const tabTo = isLocalTabs
              ? location.pathname
              : `${normalizedBasePath}/${tab.path}`;

            return (
              <NavLink
                key={tab.path || index}
                to={tabTo}
                state={location.state}
                end={!isLocalTabs}
                aria-current={isLocalTabs && isActive ? "page" : undefined}
                onClick={(event) => {
                  if (isLocalTabs) {
                    event.preventDefault();
                    onTabChange(index);
                    return;
                  }
                  if (
                    event.defaultPrevented ||
                    event.button !== 0 ||
                    event.metaKey ||
                    event.altKey ||
                    event.ctrlKey ||
                    event.shiftKey
                  ) {
                    return;
                  }
                  event.preventDefault();
                  startTransition(() => {
                    navigate(tabTo, { state: location.state });
                  });
                }}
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
