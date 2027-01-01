import React, { startTransition, useEffect, useState } from "react";
import {
  FaAngleDown,
  FaChevronUp,
  FaLaptopMedical,
  FaBoxesStacked,
} from "react-icons/fa6";
import {
  FaRegCalendarAlt,
  FaTasks,
  FaChartLine,
  FaUserShield,
  FaLaptopCode,
} from "react-icons/fa";
import { TbReportSearch } from "react-icons/tb";
import { IoMdNotifications } from "react-icons/io";
import { SiAuthelia } from "react-icons/si";
import { HiOutlineChatAlt2 } from "react-icons/hi";
import { useNavigate, useLocation } from "react-router-dom";
import { useSidebar } from "../context/SideBarContext";
import { MdHome } from "react-icons/md";
import { RiAdminFill } from "react-icons/ri";
import { PiHandCoinsFill } from "react-icons/pi";
import { TbCashRegister } from "react-icons/tb";
import { FaUserTie } from "react-icons/fa6";
import { MdMeetingRoom } from "react-icons/md";
import { GiAutoRepair } from "react-icons/gi";
import { GrCafeteria } from "react-icons/gr";
import { MdGavel } from "react-icons/md";
import { TiTicket } from "react-icons/ti";
import SeperatorUnderline from "./SeperatorUnderline";
import { VscPersonAdd } from "react-icons/vsc";
import { GrDocumentPerformance } from "react-icons/gr";
import { FaClipboardUser } from "react-icons/fa6";
import { IoPrintOutline } from "react-icons/io5";
import { RiStockLine } from "react-icons/ri";
import { FiLogOut } from "react-icons/fi";
import useAuth from "../hooks/useAuth";
import useLogout from "../hooks/useLogout";
import { PERMISSIONS } from "../constants/permissions";
import { LayoutGroup, motion } from "motion/react";

const activeSidebarBoxStyle = {
  position: "absolute",
  inset: 0,
  zIndex: 0,
  backgroundColor: "#EFF6FF",
  borderRadius: 8,
  boxSizing: "border-box",
  pointerEvents: "none",
};

const Sidebar = ({ drawerOpen, onCloseDrawer }) => {
  const { isSidebarOpen, setIsSidebarOpen } = useSidebar();
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const [expandedModule, setExpandedModule] = useState(0);
  const [expandedSections, setExpandedSections] = useState({
    apps: true,
    general: true,
    upcoming: true,
    account: true,
  });
  const [activeClickedItem, setActiveClickedItem] = useState(null);
  const [pendingActivePath, setPendingActivePath] = useState(null);
  const [expandedMenuItems, setExpandedMenuItems] = useState(() =>
    location.pathname === "/app/dashboard/sales-dashboard" ||
    location.pathname.startsWith("/app/dashboard/sales-dashboard/") ||
    location.pathname === "/app/dashboard/sales-dashboard1" ||
    location.pathname.startsWith("/app/dashboard/sales-dashboard1/")
      ? ["Sales Dashboard"]
      : [],
  );
  const { auth } = useAuth();
  const logout = useLogout();

  // const allowedVisitorDeptIds = [
  //   "6798bae6e469e809084e24a4",
  //   "67b2cf85b9b6ed5cedeb9a2e",
  //   "6798ba9de469e809084e2494",
  // ];

  useEffect(() => {
    setMobileOpen(drawerOpen);
  }, [drawerOpen]);

  useEffect(() => {
    setPendingActivePath(null);
  }, [location.pathname]);

  const userPermissions = auth?.user?.permissions?.permissions || [];
  const canAccessSidebarItem = (permission) =>
    !permission || userPermissions.includes(permission);

  // const userDeptIds = auth?.user?.departments?.map((d) => d._id) || [];

  // const canAccessVisitorsByDepartment = userDeptIds.some((id) =>
  //   allowedVisitorDeptIds.includes(id),
  // );

  // Menu items array (without DASHBOARD)
  const menuItems = [
    {
      name: "Assets",
      icon: <FaBoxesStacked />,
      route: "assets",
      permission: PERMISSIONS.SIDEBAR_ASSETS.value,
    },
    {
      name: "Tickets",
      icon: <TiTicket />,
      route: "tickets",
      permission: PERMISSIONS.SIDEBAR_TICKETS.value,
    },
    {
      name: "Meetings",
      icon: <MdMeetingRoom />,
      route: "meetings",
      permission: PERMISSIONS.SIDEBAR_MEETINGS.value,
    },
    {
      name: "Tasks",
      icon: <FaTasks />,
      route: "tasks",
      permission: PERMISSIONS.SIDEBAR_TASKS.value,
    },

    {
      name: "Performance",
      icon: <GrDocumentPerformance />,
      route: "performance",
      permission: PERMISSIONS.SIDEBAR_PERFORMANCE.value,
    },
    {
      name: "KRA & KPA",
      icon: <GrDocumentPerformance />,
      route: "kra-kpa",
      permission: PERMISSIONS.KRAKPA_MODULE_ACCESS.value,
    },

    {
      name: "Visitors",
      icon: <VscPersonAdd />,
      route: "visitors",
      permission: PERMISSIONS.SIDEBAR_VISITORS.value,
    },
    {
      name: "Reports",
      icon: <TbReportSearch />,
      route: "reports",
      permission: PERMISSIONS.SIDEBAR_REPORTS.value,
    },
    {
      name: "Printout",
      icon: <IoPrintOutline />,
      route: "printouts",
      permission: PERMISSIONS.SIDEBAR_PRINTOUTS.value,
    },
  ].filter((item) => canAccessSidebarItem(item.permission));
  // ].filter(
  //   (item) =>
  //     canAccessSidebarItem(item.permission) &&
  //     (item.route !== "visitors" || canAccessVisitorsByDepartment),
  // );

  const generalItems = [
    {
      name: "Calendar",
      icon: <FaRegCalendarAlt />,
      route: "calendar",
      permission: PERMISSIONS.SIDEBAR_CALENDAR.value,
    },
    {
      name: "Access",
      icon: <SiAuthelia />,
      route: "access",
      permission: PERMISSIONS.SIDEBAR_ACCESS.value,
    },
    {
      name: "Notifications",
      icon: <IoMdNotifications />,
      route: "notifications",
      permission: PERMISSIONS.SIDEBAR_NOTIFICATIONS.value,
    },
  ].filter((item) => canAccessSidebarItem(item.permission));

  const accountItems = [
    {
      name: "Profile",
      icon: <FaUserTie />,
      route: "profile",
      permission: PERMISSIONS.SIDEBAR_PROFILE.value,
    },
  ].filter((item) => canAccessSidebarItem(item.permission));

  const upcomingItems = [
    {
      name: "Chat",
      icon: <HiOutlineChatAlt2 />,
      route: "#",
      permission: PERMISSIONS.SIDEBAR_CHAT.value,
    },
    {
      name: "Logs",
      icon: <FaClipboardUser />,
      route: "logs",
      permission: PERMISSIONS.SIDEBAR_LOGS.value,
    },
  ].filter((item) => canAccessSidebarItem(item.permission));

  const defaultModules = [
    {
      id: 1,
      icon: <MdHome />,
      title: "Dashboard",
      route: "/app/dashboard",
      permission: PERMISSIONS.SIDEBAR_DASHBOARD.value,
      submenus: [
        {
          id: 11,
          title: "Investor Dashboard",
          codeName: "Investor",
          route: "/app/dashboard/investor-dashboard",
          icon: <RiStockLine />,
          permission: PERMISSIONS.SIDEBAR_INVESTOR_DASHBOARD.value,
        },
        {
          id: 12,
          title: "Finance Dashboard",
          codeName: "Finance1",
          menuKey: "Finance1",
          route: "/app/dashboard/finance-dashboard1",
          icon: <PiHandCoinsFill />,
          permission: PERMISSIONS.SIDEBAR_FINANCE_DASHBOARD1.value,
          submenus: [
            {
              id: 1201,
              title: "Mustaro",
              route: "/app/dashboard/finance-dashboard1/mustaro",
              permission: PERMISSIONS.FINANCE1_MUSTARO.value,
            },
            {
              id: 1202,
              title: "Dempo",
              route: "/app/dashboard/finance-dashboard1/dempo",
              permission: PERMISSIONS.FINANCE1_DEMPO.value,
            },
          ],
        },
        {
          id: 4,
          title: "Finance Dashboard",
          codeName: "Finance",
          menuKey: "Finance",
          route: "/app/dashboard/finance-dashboard",
          icon: <TbCashRegister />,
          permission: PERMISSIONS.SIDEBAR_FINANCE_DASHBOARD.value,
          submenus: [
            {
              id: 401,
              title: "Mustaro",
              route: "/app/dashboard/finance-dashboard/mustaro",
              permission: PERMISSIONS.SIDEBAR_FINANCE_DASHBOARD.value,
            },
            {
              id: 402,
              title: "Dempo",
              route: "/app/dashboard/finance-dashboard/dempo",
              permission: PERMISSIONS.SIDEBAR_FINANCE_DASHBOARD.value,
            },
          ],
        },

        {
          id: 5,
          title: "Sales Dashboard",
          codeName: "Sales",
          icon: <FaChartLine />,
          route: "/app/dashboard/sales-dashboard",
          permission: PERMISSIONS.SIDEBAR_SALES_DASHBOARD.value,
          submenus: [
            {
              id: 57,
              title: "Sales Dashboard",
              route: "/app/dashboard/sales-dashboard1",
              permission: PERMISSIONS.SALES_DASHBOARD1_ACCESS.value,
            },
            {
              id: 51,
              title: "Virtual Office",
              route: "/app/dashboard/sales-dashboard/virtual-office",
              permission: PERMISSIONS.SALES_VERTICAL_VIRTUAL_OFFICE.value,
            },
            {
              id: 52,
              title: "Meeting Room",
              route: "/app/dashboard/sales-dashboard/meeting-room",
              permission: PERMISSIONS.SALES_VERTICAL_MEETING_ROOM.value,
            },
            {
              id: 56,
              title: "Day Pass",
              route: "/app/dashboard/sales-dashboard/day-pass",
              permission: PERMISSIONS.SALES_VERTICAL_DAY_PASS.value,
            },
            {
              id: 54,
              title: "Workation",
              route: "/app/dashboard/sales-dashboard/workation",
              permission: PERMISSIONS.SALES_VERTICAL_WORKATION.value,
            },
            {
              id: 55,
              title: "Alternate Channel",
              route: "/app/dashboard/sales-dashboard/alternate-channel",
              permission: PERMISSIONS.SALES_VERTICAL_ALTERNATE_CHANNEL.value,
            },
            {
              id: 53,
              title: "Co-Working",
              route: "/app/dashboard/sales-dashboard/co-working",
              permission: PERMISSIONS.SALES_VERTICAL_COWORKING.value,
            },
          ],
        },
        {
          id: 3,
          title: "HR Dashboard",
          codeName: "HR",
          icon: <RiAdminFill />,
          route: "/app/dashboard/HR-dashboard",
          permission: PERMISSIONS.SIDEBAR_HR_DASHBOARD.value,
        },

        {
          id: 2,
          title: "Frontend Dashboard",
          codeName: "Tec",
          icon: <FaLaptopCode />,
          route: "/app/dashboard/frontend-dashboard",
          permission: PERMISSIONS.SIDEBAR_FRONTEND_DASHBOARD.value,
        },

        {
          id: 6,
          title: "Admin Dashboard",
          codeName: "Administration",
          route: "/app/dashboard/admin-dashboard",
          icon: <FaUserShield />,
          permission: PERMISSIONS.SIDEBAR_ADMIN_DASHBOARD.value,
        },

        {
          id: 7,
          title: "Maintenance Dashboard",
          codeName: "Maintenance",
          route: "/app/dashboard/maintenance-dashboard",
          icon: <GiAutoRepair />,
          permission: PERMISSIONS.SIDEBAR_MAINTENANCE_DASHBOARD.value,
        },
        {
          id: 9,
          title: "IT Dashboard",
          codeName: "IT",
          route: "/app/dashboard/IT-dashboard",
          icon: <FaLaptopMedical />,
          permission: PERMISSIONS.SIDEBAR_IT_DASHBOARD.value,
        },

        {
          id: 8,
          title: "Cafe Dashboard",
          codeName: "Cafe",
          route: "/app/dashboard/cafe-dashboard",
          icon: <GrCafeteria />,
          permission: PERMISSIONS.SIDEBAR_CAFE_DASHBOARD.value,
        },
        {
          id: 10,
          title: "Legal Dashboard",
          codeName: "Legal",
          route: "/app/dashboard/legal-dashboard",
          icon: <MdGavel />,
          permission: PERMISSIONS.SIDEBAR_LEGAL_DASHBOARD.value,
        },
        {
          id: 13,
          title: "Legal Dashboard 2",
          codeName: "Legal2",
          route: "/app/dashboard/legal-dashboard2",
          icon: <MdGavel />,
          permission: PERMISSIONS.SIDEBAR_LEGAL_DASHBOARD2.value,
        },
      ],
    },
  ];

  const filterMenuTree = (items) =>
    items
      .map((item) => {
        const filteredSubmenus = item.submenus
          ? filterMenuTree(item.submenus)
          : [];
        const hasModulePermission = canAccessSidebarItem(item.permission);

        if (
          (!hasModulePermission && filteredSubmenus.length === 0) ||
          (item.requireOwnPermission && !hasModulePermission)
        ) {
          return null;
        }

        return {
          ...item,
          hasModulePermission,
          ...(item.submenus ? { submenus: filteredSubmenus } : {}),
        };
      })
      .filter(Boolean);

  const filteredModules = filterMenuTree(defaultModules);

  const handleMenuOpen = (item) => {
    const targetPath =
      typeof item.route === "string" && item.route.startsWith("/")
        ? item.route
        : `/app/${item.route}`;
    if (item.route && !String(item.route).includes("#")) {
      setPendingActivePath(targetPath);
    }
    startTransition(() => {
      navigate(item.route);
    });
    if (onCloseDrawer) onCloseDrawer(); // 🔁 Close drawer on menu click
  };

  const handleSignOut = async () => {
    if (onCloseDrawer) onCloseDrawer();
    await logout();
  };

  const toggleModule = (index) => {
    setExpandedModule((prev) => (prev === index ? null : index));
  };

  const toggleSection = (section) => {
    setExpandedSections((current) => ({
      ...current,
      [section]: !current[section],
    }));
  };

  const currentActivePath = pendingActivePath || location.pathname;
  const isActive = (path) =>
    currentActivePath === path || currentActivePath.startsWith(`${path}/`);
  const isModuleActive = (module) =>
    module.hasModulePermission &&
    isActive(module.route) &&
    !hasActiveChild(module);
  const isAppsActive = (path) => {
    const itemPath = `/app/${path}`;
    return isActive(itemPath);
  };
  const sidebarItemStateClass = (active) =>
    active
      ? "border-transparent text-[#16346E]"
      : "border-transparent text-gray-500";

  const toggleMenuItem = (menuKey) => {
    setExpandedMenuItems((currentItems) =>
      currentItems.includes(menuKey)
        ? currentItems.filter((item) => item !== menuKey)
        : [...currentItems, menuKey],
    );
  };

  const hasActiveChild = (item) =>
    Boolean(
      item.submenus?.some(
        (child) =>
          (child.route && isActive(child.route)) || hasActiveChild(child),
      ),
    );

  const hasSameRouteChild = (item) =>
    Boolean(
      item.submenus?.some((child) => child.route === item.route),
    );

  const renderNestedMenus = (items, parentKey = "", depth = 0, parentRoute = "") =>
    items.map((item) => {
      const itemKey = item.menuKey || item.title;
      const menuKey = parentKey ? `${parentKey}/${itemKey}` : itemKey;
      const hasChildren = Boolean(item.submenus?.length);
      const isExpanded = expandedMenuItems.includes(menuKey);
      const canNavigate = Boolean(item.route);
      const isSameAsParent = Boolean(item.route) && item.route === parentRoute;
      const isClickedHere = Boolean(
        activeClickedItem &&
          activeClickedItem.key === menuKey &&
          isActive(activeClickedItem.path),
      );
      const isParentClicked =
        isSameAsParent && activeClickedItem?.key === parentKey;
      const isItemActive = isClickedHere
        ? canNavigate && isActive(item.route)
        : canNavigate &&
          !isParentClicked &&
          isActive(item.route) &&
          (!hasChildren || !hasActiveChild(item));

      return (
        <div key={item.id || menuKey}>
          <div
            role={hasChildren ? "button" : undefined}
            aria-expanded={hasChildren ? isExpanded : undefined}
            className={`${
              hasChildren || canNavigate ? "cursor-pointer" : "cursor-default"
            } relative mx-1 rounded-lg border py-2.5 transition-all duration-150 ${
              isItemActive
                ? "border-transparent text-[#16346E]"
                : "border-transparent text-gray-500"
            }`}
            style={{ position: "relative" }}
            onClick={() => {
              if (canNavigate) {
                setActiveClickedItem({ key: menuKey, path: item.route });
                handleMenuOpen(item);
              } else if (hasChildren) {
                toggleMenuItem(menuKey);
              }
            }}
          >
            {isItemActive && (
              <motion.span
                layoutId="sidebarActivePill"
                transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
                style={activeSidebarBoxStyle}
              />
            )}
            <div
              className={`relative z-10 flex items-center ${
                isSidebarOpen ? "justify-start" : "justify-center"
              }`}
              style={
                isSidebarOpen
                  ? { paddingLeft: `${depth * 16}px`, position: "relative", zIndex: 1 }
                  : { position: "relative", zIndex: 1 }
              }
            >
              <div className="flex w-8 items-center justify-center text-sm">
                {item.icon || (
                  <span className="h-1.5 w-1.5 rounded-full bg-current" />
                )}
              </div>
              {isSidebarOpen && (
                <>
                  <span className="flex-1 pl-4 text-sm">{item.title}</span>
                  {hasChildren && (
                    <span
                      role="button"
                      tabIndex={0}
                      aria-label={`${isExpanded ? "Collapse" : "Expand"} ${item.title}`}
                      onClick={(event) => {
                        event.stopPropagation();
                        toggleMenuItem(menuKey);
                      }}
                      onKeyDown={(event) => {
                        if (event.key === "Enter" || event.key === " ") {
                          event.preventDefault();
                          event.stopPropagation();
                          toggleMenuItem(menuKey);
                        }
                      }}
                      className={`mr-3 transition-transform duration-300 ${
                        isExpanded ? "rotate-180" : "rotate-0"
                      }`}
                    >
                      <FaAngleDown />
                    </span>
                  )}
                </>
              )}
            </div>
          </div>

          {hasChildren && (
            <div
              className={`overflow-hidden transition-[max-height] duration-300 ease-in-out ${
                isExpanded ? "max-h-96" : "max-h-0"
              }`}
            >
              {renderNestedMenus(
                item.submenus,
                menuKey,
                depth + 1,
                item.route || "",
              )}
            </div>
          )}
        </div>
      );
    });

  return (
    <LayoutGroup>
    <div className={`flex flex-col px-2  bg-gray`}>
      <div
        className={`${
          isSidebarOpen ? "w-60" : "w-16"
        } bg-white  text-black flex flex-shrink-0 h-[90vh] hideScrollBar overflow-y-auto transition-all duration-100 z-[1]`}
      >
        <div className="flex relative w-full">
          <div className="p-0 flex flex-col gap-2 w-full">
            <div
              className={`rounded-b-md  ${
                expandedModule === 0 ? "bg-gray-200" : "bg-white"
              }`}
            >
              {filteredModules.map((module, index) => (
                <div key={index} className="">
                  <div
                    className={`relative cursor-pointer flex rounded-lg border pt-1 transition-all duration-150 ${
                      expandedModule === null && isSidebarOpen
                        ? "justify-between pr-2"
                        : expandedModule === 0 && isSidebarOpen
                          ? "justify-between text-[#16346E] pr-2"
                          : "justify-center pr-0"
                    } items-center   ${
                      !isModuleActive(module) &&
                      expandedModule === 0 &&
                      "bg-gray-200 text-black"
                    } ${sidebarItemStateClass(isModuleActive(module))}`}
                    onClick={() => {
                      if (module.hasModulePermission) {
                        setPendingActivePath(module.route);
                        startTransition(() => {
                          navigate(module.route);
                        });
                      } else if (module.submenus?.length) {
                        toggleModule(index);
                      }
                    }}
                  >
                    {isModuleActive(module) && (
                      <motion.span
                        layoutId="sidebarActivePill"
                        transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
                        style={activeSidebarBoxStyle}
                      />
                    )}
                    <div className="relative z-10 flex justify-start items-center">
                      <div
                        className={`flex items-center justify-center text-sm h-9 w-9 ${
                          isModuleActive(module)
                            ? "bg-primary text-white rounded-md"
                            : expandedModule === 0
                              ? "bg-primary text-white rounded-md"
                              : ""
                        }`}
                      >
                        {module.icon}
                      </div>
                      {isSidebarOpen && (
                        <span className="pl-5 text-sm ">{module.title}</span>
                      )}
                    </div>
                    {isSidebarOpen && module.submenus && (
                      <span
                        onClick={() => module.submenus && toggleModule(index)}
                        className={`relative z-10 transition-transform duration-300 ease-in-out ${
                          expandedModule === index ? "rotate-180" : "rotate-0"
                        }`}
                      >
                        {expandedModule === index ? (
                          <FaChevronUp />
                        ) : (
                          <FaAngleDown />
                        )}
                      </span>
                    )}
                  </div>
                  <div
                    className={`overflow-hidden transition-[max-height] duration-300 ease-in-out ${
                      expandedModule === index ? "max-h-[1200px]" : "max-h-0"
                    }`}
                  >
                    {module.submenus && (
                      <div>{renderNestedMenus(module.submenus)}</div>
                    )}
                  </div>
                </div>
              ))}
            </div>
            {/* menuitems */}
            {menuItems.length > 0 && (
              <div className="pt-2  flex flex-col gap-2 w-full">
                <SeperatorUnderline
                  title="Apps"
                  expanded={expandedSections.apps}
                  onToggle={() => toggleSection("apps")}
                />
                <div
                  className={`overflow-hidden transition-[max-height,opacity] duration-300 ease-in-out ${
                    expandedSections.apps
                      ? "max-h-[1000px] opacity-100"
                      : "max-h-0 opacity-0"
                  }`}
                >
                  <div className="flex flex-col gap-2">
                  {menuItems.map((item, index) => (
                  <div
                    key={index}
                    onClick={() => handleMenuOpen(item)}
                    className={`relative cursor-pointer rounded-lg border px-1 transition-all duration-150 ${isAppsActive(item.route) ? "border-transparent text-[#16346E]" : "border-transparent text-gray-500"} flex ${
                      isSidebarOpen ? "" : "justify-center"
                    } items-center py-0 `}
                  >
                    {isAppsActive(item.route) && (
                      <motion.span
                        layoutId="sidebarActivePill"
                        transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
                        style={activeSidebarBoxStyle}
                      />
                    )}
                    <div
                      className={`relative z-10 flex justify-center items-center w-9 h-9 ${
                        isAppsActive(item.route)
                          ? "text-[#16346E]"
                          : ""
                      } text-sm`}
                    >
                      {item.icon}
                    </div>
                    {isSidebarOpen && (
                      <span className="relative z-10 pl-5 text-sm">{item.name}</span>
                    )}
                  </div>
                  ))}
                  </div>
                </div>
              </div>
            )}
            {/* general */}
            {generalItems.length > 0 && (
              <div className="pt-2  flex flex-col gap-2 w-full">
                <SeperatorUnderline
                  title="General"
                  expanded={expandedSections.general}
                  onToggle={() => toggleSection("general")}
                />
                <div
                  className={`overflow-hidden transition-[max-height,opacity] duration-300 ease-in-out ${
                    expandedSections.general
                      ? "max-h-[600px] opacity-100"
                      : "max-h-0 opacity-0"
                  }`}
                >
                  <div className="flex flex-col gap-2">
                  {generalItems.map((item, index) => (
                  <div
                    key={index}
                    onClick={() => handleMenuOpen(item)}
                    className={`relative cursor-pointer rounded-lg border px-1 transition-all duration-150 ${isAppsActive(item.route) ? "border-transparent text-[#16346E]" : "border-transparent text-gray-500"} flex ${
                      isSidebarOpen ? "" : "justify-center"
                    } items-center py-0 `}
                  >
                    {isAppsActive(item.route) && (
                      <motion.span
                        layoutId="sidebarActivePill"
                        transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
                        style={activeSidebarBoxStyle}
                      />
                    )}
                    <div
                      className={`relative z-10 flex justify-center items-center w-9 h-9 ${
                        isAppsActive(item.route)
                          ? "text-[#16346E]"
                          : ""
                      } text-sm`}
                    >
                      {item.icon}
                    </div>
                    {isSidebarOpen && (
                      <span className="relative z-10 pl-5 text-sm">{item.name}</span>
                    )}
                  </div>
                  ))}
                  </div>
                </div>
              </div>
            )}
            {/* coming soon */}
            {upcomingItems.length > 0 && (
              <div className="pt-2  flex flex-col gap-2 w-full">
                <SeperatorUnderline
                  smallText
                  title="Coming-soon"
                  expanded={expandedSections.upcoming}
                  onToggle={() => toggleSection("upcoming")}
                />
                <div
                  className={`overflow-hidden transition-[max-height,opacity] duration-300 ease-in-out ${
                    expandedSections.upcoming
                      ? "max-h-[600px] opacity-100"
                      : "max-h-0 opacity-0"
                  }`}
                >
                  <div className="flex flex-col gap-2">
                  {upcomingItems.map((item, index) => (
                  <div
                    key={index}
                    onClick={() => handleMenuOpen(item)}
                    className={`relative cursor-pointer rounded-lg border px-1 transition-all duration-150 ${isAppsActive(item.route) ? "border-transparent text-[#16346E]" : "border-transparent text-gray-500"} flex ${
                      isSidebarOpen ? "" : "justify-center"
                    } items-center py-0 `}
                  >
                    {isAppsActive(item.route) && (
                      <motion.span
                        layoutId="sidebarActivePill"
                        transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
                        style={activeSidebarBoxStyle}
                      />
                    )}
                    <div
                      className={`relative z-10 flex justify-center items-center w-9 h-9 ${
                        isAppsActive(item.route)
                          ? "text-[#16346E]"
                          : ""
                      } text-sm`}
                    >
                      {item.icon}
                    </div>
                    {isSidebarOpen && (
                      <span className="relative z-10 pl-5 text-sm">{item.name}</span>
                    )}
                  </div>
                  ))}
                  </div>
                </div>
              </div>
            )}
            {/* account */}
            <div className="pt-2 flex flex-col gap-2 w-full">
              <SeperatorUnderline
                title="Account"
                expanded={expandedSections.account}
                onToggle={() => toggleSection("account")}
              />
              <div
                className={`overflow-hidden transition-[max-height,opacity] duration-300 ease-in-out ${
                  expandedSections.account
                    ? "max-h-[600px] opacity-100"
                    : "max-h-0 opacity-0"
                }`}
              >
                <div className="flex flex-col gap-2">
                {accountItems.map((item, index) => (
                <div
                  key={index}
                  onClick={() => handleMenuOpen(item)}
                  className={`relative cursor-pointer rounded-lg border px-1 transition-all duration-150 ${isAppsActive(item.route) ? "border-transparent text-[#16346E]" : "border-transparent text-gray-500"} flex ${
                    isSidebarOpen ? "" : "justify-center"
                  } items-center py-0`}
                >
                  {isAppsActive(item.route) && (
                    <motion.span
                      layoutId="sidebarActivePill"
                      transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
                      style={activeSidebarBoxStyle}
                    />
                  )}
                  <div
                    className={`relative z-10 flex justify-center items-center w-9 h-9 ${
                      isAppsActive(item.route)
                        ? "text-[#16346E]"
                        : ""
                    } text-sm`}
                  >
                    {item.icon}
                  </div>
                  {isSidebarOpen && (
                    <span className="relative z-10 pl-5 text-sm">{item.name}</span>
                  )}
                </div>
                ))}
                <button
                  type="button"
                  onClick={handleSignOut}
                  className={`flex items-center rounded-lg border border-transparent px-1 py-0 text-red-500 ${
                    isSidebarOpen ? "" : "justify-center"
                  }`}
                >
                  <span className="flex justify-center items-center w-9 h-9 text-sm">
                    <FiLogOut />
                  </span>
                  {isSidebarOpen && (
                    <span className="pl-5 text-sm">Sign Out</span>
                  )}
                </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
    </LayoutGroup>
  );
};

export default Sidebar;
