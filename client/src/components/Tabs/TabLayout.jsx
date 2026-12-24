import { startTransition, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react"; // 🆕 added useMemo
import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import useIsMobile from "../../hooks/useIsMobile"; // adjust the path
import { motion } from "motion/react";

const ACTIVE_COLOR = "#16346E";
const TAB_BG = "#EFF6FF";
const ACCENT_COLOR = "#16346E";
const INACTIVE_TEXT = "#16346E";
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
  tabRadius = 12,
  tabTransition = { type: "tween", duration: 0.5, ease: "easeInOut" },
  activeTabIndex,
  onTabChange,
  children,
}) => {
  const location = useLocation();
  const navigate = useNavigate();
  const isMobile = useIsMobile(768);
  const tabsBarRef = useRef(null);
  const tabLabelRefs = useRef([]);
  const tabRefs = useRef([]);
  const [highlight, setHighlight] = useState(null);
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
      const innerWidth = container.clientWidth;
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

  const getTabRect = (tab) => {
    const container = tabsBarRef.current;
    return {
      x: tab.offsetLeft - (container?.clientLeft || 0),
      y: tab.offsetTop - (container?.clientTop || 0),
      width: tab.offsetWidth,
      height: tab.offsetHeight,
      borderBottomLeftRadius: tab === tabRefs.current[0] ? tabRadius : 0,
      borderBottomRightRadius:
        tab === tabRefs.current[filteredTabs.length - 1] ? tabRadius : 0,
    };
  };

  // Keep one highlight mounted and animate its measured position across tabs.
  useLayoutEffect(() => {
    if (!showTabs || activeTab < 0) {
      setHighlight(null);
      return undefined;
    }
    const measure = () => {
      const tab = tabRefs.current[activeTab];
      if (!tab) return;
      const container = tabsBarRef.current;
      if (container) {
        const tabLeft = tab.offsetLeft - container.clientLeft;
        const tabRight = tabLeft + tab.offsetWidth;
        if (tabLeft < container.scrollLeft) {
          container.scrollLeft = tabLeft;
        } else if (tabRight > container.scrollLeft + container.clientWidth) {
          container.scrollLeft = tabRight - container.clientWidth;
        }
      }
      const next = getTabRect(tab);
      setHighlight((current) =>
        current && Object.keys(next).every((key) => current[key] === next[key])
          ? current
          : next,
      );
    };
    measure();
    const observer = typeof ResizeObserver !== "undefined"
      ? new ResizeObserver(measure)
      : null;
    tabRefs.current.forEach((tab) => tab && observer?.observe(tab));
    window.addEventListener("resize", measure);
    return () => {
      observer?.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [activeTab, showTabs, filteredTabs, shouldFitTabLabels, isMobile]);

  // Update content immediately while the highlight slides to the selected tab.
  const selectTab = (index, commit) => {
    const tab = tabRefs.current[index];
    if (tab) setHighlight(getTabRect(tab));
    commit();
  };

  if (!isAuthorized && filteredTabs.length === 0) {
    return null; // Or show an "Unauthorized" message wrapper
  }

  return (
    <div className={`min-w-0 max-w-full ${containerClassName}`}>
      {showTabs && filteredTabs.length > 0 && (
        <div
          ref={tabsBarRef}
          style={{
            position: "relative",
            display: "flex",
            alignItems: "center",
            gap: 0,
            backgroundColor: "transparent",
            border: 0,
            borderRadius: 0,
            padding: 0,
            maxWidth: "100%",
            minWidth: 0,
            overflowX: "auto",
            overflowY: "hidden",
            scrollbarWidth: "none",
          }}
        >
          {highlight && (
            <motion.span
              aria-hidden="true"
              initial={false}
              animate={highlight}
              transition={tabTransition}
              style={{
                position: "absolute",
                left: 0,
                top: 0,
                zIndex: 1,
                backgroundColor: "transparent",
                borderTopLeftRadius: 0,
                borderTopRightRadius: 0,
                borderBottom: `3px solid ${ACCENT_COLOR}`,
                boxSizing: "border-box",
                pointerEvents: "none",
              }}
            />
          )}
          {filteredTabs.map((tab, index) => {
            const isActive = index === activeTab;
            const tabContent = (
              <>
                <span
                  ref={(node) => {
                    tabLabelRefs.current[index] = node;
                  }}
                  style={{
                    position: "relative",
                    zIndex: 2,
                    fontFamily: "inherit",
                    fontSize: 15,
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
              minWidth: isMobile || shouldFitTabLabels ? "max-content" : 0,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              padding: "10px 20px",
              minHeight: 46,
              gap: 2,
              borderTopLeftRadius: index === 0 ? tabRadius : 0,
              borderBottomLeftRadius: index === 0 ? tabRadius : 0,
              borderTopRightRadius: index === filteredTabs.length - 1 ? tabRadius : 0,
              borderBottomRightRadius: index === filteredTabs.length - 1 ? tabRadius : 0,
              border: "1px solid #E2EAF5",
              borderLeftWidth: index === 0 ? 1 : 0,
              backgroundColor: isActive ? TAB_BG : "#ffffff",
              boxSizing: "border-box",
              color: ACTIVE_COLOR,
              textDecoration: "none",
            };

            const tabTo = isLocalTabs
              ? location.pathname
              : `${normalizedBasePath}/${tab.path}`;

            return (
              <NavLink
                ref={(node) => { tabRefs.current[index] = node; }}
                key={tab.path || index}
                to={tabTo}
                state={location.state}
                end={!isLocalTabs}
                aria-current={isLocalTabs && isActive ? "page" : undefined}
                onClick={(event) => {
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
                  selectTab(index, () => {
                    if (isLocalTabs) {
                      onTabChange(index);
                    } else {
                      startTransition(() => {
                        navigate(tabTo, { state: location.state });
                      });
                    }
                  });
                }}
                className="transition-colors duration-200 hover:bg-[#E2EDFF] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#16346E]"
                style={{
                  ...tabStyle,
                  color: isActive ? ACTIVE_COLOR : INACTIVE_TEXT,
                }}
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
