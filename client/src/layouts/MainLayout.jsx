import React, { useState, useEffect, useRef } from "react";
import { Outlet, useLocation, useNavigate } from "react-router-dom";
import { Drawer, IconButton } from "@mui/material";
import MenuIcon from "@mui/icons-material/Menu";
import { useMediaQuery } from "@mui/material";
import Sidebar from "../components/Sidebar";
import Header from "../components/Header";
import BreadCrumbComponent from "../components/BreadCrumbComponent";
import Footer from "../components/Footer";
import { useSidebar } from "../context/SideBarContext";
import { GiHamburgerMenu } from "react-icons/gi";
import { IoIosArrowForward } from "react-icons/io";
import ScrollToTop from "../components/ScrollToTop"; // Adjust path if needed
import { useQuery } from "@tanstack/react-query";
import useAxiosPrivate from "../hooks/useAxiosPrivate";
import useAuth from "../hooks/useAuth";
import { PERMISSIONS } from "../constants/permissions";
import { CurrencyProvider } from "../context/CurrencyContext";

const MainLayout = () => {
  const { auth } = useAuth();
  const [showFooter, setShowFooter] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const dummyRef = useRef(null);
  const location = useLocation();
  const navigate = useNavigate();
  const axios = useAxiosPrivate();
  const { isSidebarOpen, setIsSidebarOpen } = useSidebar();
  const [permissionChecked, setPermissionChecked] = useState(false);
  const {
    data: notifications = [],
    isLoading: isNotificationsLoading,
    refetch: refetchNotifications,
  } = useQuery({
    queryKey: ["notifications"],
    queryFn: async () => {
      const res = await axios.get("/api/notifications/get-my-notifications");
      return res.data;
    },
    refetchInterval: 60000,
    refetchOnWindowFocus: false,
  });

  useEffect(() => {
    const pathname = location.pathname;
    console.log("🔍 Current pathname:", pathname);

    const rawPermissions = auth?.user?.permissions?.permissions || [];

    const guardedRoutes = Object.values(PERMISSIONS).filter(
      (perm) => perm.route
    );

    // const currentRoutePermission = guardedRoutes.find((perm) =>
    const currentRoutePermissions = guardedRoutes.filter((perm) =>
      pathname.includes(perm.route)
    );

    // if (currentRoutePermission) {
    //   const userHasPermission = rawPermissions.includes(
    //     currentRoutePermission.value
    //   );
     if (currentRoutePermissions.length > 0) {
      const userHasPermission = currentRoutePermissions.some((perm) =>
        rawPermissions.includes(perm.value)
      );
      // console.log("🛡️ User permission check:", {
      //     requiredPermissions: currentRoutePermissions.map((perm) => perm.value),
      //   userPermissions: rawPermissions,
      //   isAllowed: userHasPermission,
      // });

      if (!userHasPermission) {
        console.warn("⛔ Unauthorized access detected, redirecting...");
        navigate("/unauthorized");
        return; // Stop here, don't set permissionChecked
      } else {
        // console.log("✅ User has permission for this route.");
      }
    } else {
      // console.log("✅ This route is public or not permission-controlled.");
    }

    // ✅ Finally mark permission check as completed
    setPermissionChecked(true);
  }, [location.pathname, auth, navigate]);

  const unreadCount = notifications.reduce((total, notification) => {
    const count = notification.users.filter(
      (user) =>
        user.userActions?.hasRead === false &&
        String(user.userActions?.whichUser?._id || user.userActions?.whichUser) ===
          String(auth?.user?._id)
    ).length;
    return total + count;
  }, 0);
  const isMobile = useMediaQuery("(max-width: 768px)");
  const isInvestorDashboard = location.pathname.includes("/investor-dashboard");

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        setShowFooter(entry.isIntersecting);
      },
      { threshold: 0.1 }
    );

    if (dummyRef.current) {
      observer.observe(dummyRef.current);
    }

    return () => {
      if (dummyRef.current) {
        observer.unobserve(dummyRef.current);
      }
    };
  }, []);

  return (
    <CurrencyProvider>
    <div className="w-full flex flex-col justify-between h-screen overflow-y-auto">
      <header className="sticky top-0 z-[1200] flex w-full items-center bg-white px-4 shadow-md">
        {isMobile && (
          <IconButton onClick={() => setMobileOpen(true)} edge="start">
            <MenuIcon />
          </IconButton>
        )}
        <Header
          notifications={notifications}
          unseenCount={unreadCount || 0}
          onRefreshNotifications={refetchNotifications}
          isRefreshingNotifications={isNotificationsLoading}
        />
      </header>

      <div className="flex w-full flex-grow">
        {isMobile ? (
          <Drawer
            anchor="left"
            open={mobileOpen}
            onClose={() => setMobileOpen(false)}
            PaperProps={{
              style: { width: 250 },
            }}
          >
            <div className="py-2">
              <Sidebar
                drawerOpen={mobileOpen}
                onCloseDrawer={() => setMobileOpen(false)}
              />
            </div>
          </Drawer>
        ) : (
          <aside className="bg-white">
            <Sidebar />
          </aside>
        )}

        <div className="w-full">
          <main className="w-full bg-[#F7F8FA] p-3 flex flex-col gap-2">
            <div
              aria-hidden={isInvestorDashboard || undefined}
              className={`grid overflow-hidden rounded-t-md bg-white transition-[grid-template-rows,opacity] duration-200 ease-out ${
                isInvestorDashboard
                  ? "pointer-events-none grid-rows-[0fr] opacity-0"
                  : "grid-rows-[1fr] opacity-100"
              }`}
            >
              <div className="min-h-0 overflow-hidden">
                <div className="p-4">
                  <BreadCrumbComponent />
                </div>
              </div>
            </div>
            <div
              id="scrollable-content"
              className="bg-white h-[80vh] overflow-y-auto flex flex-col justify-between"
            >
              <ScrollToTop preserveWithinPath="/app/profile/HR" />
              {permissionChecked ? (
                <div
                  key={
                    location.pathname === "/app/profile/HR" ||
                    location.pathname.startsWith("/app/profile/HR/")
                      ? "/app/profile/HR"
                      : location.pathname
                  }
                  className="route-transition"
                >
                  <Outlet />
                </div>
              ) : null}

              <div
                ref={dummyRef}
                className="h-1 w-1 bg-red-500 text-red-500"
              ></div>
            </div>
          </main>
        </div>
      </div>

      {showFooter && (
        <footer
          className={`transition-all duration-500 transform ${
            showFooter
              ? "opacity-100 translate-y-0"
              : "opacity-0 translate-y-10"
          }`}
        >
          <Footer />
        </footer>
      )}
    </div>
    </CurrencyProvider>
  );
};

export default MainLayout;
