import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  Avatar,
  Popover,
  Divider,
  useMediaQuery,
  IconButton,
  Badge,
  CircularProgress,
} from "@mui/material";
import {
  IoIosArrowDown,
  IoMdNotificationsOutline,
} from "react-icons/io";
import { IoVolumeHighOutline, IoVolumeMuteOutline } from "react-icons/io5";
import {
  MdKeyboardDoubleArrowLeft,
  MdKeyboardDoubleArrowRight,
  MdOutlineMailOutline,
} from "react-icons/md";
import { useSidebar } from "../context/SideBarContext";
import biznestLogo from "../assets/biznest/biznest_logo.jpg";
import useAuth from "../hooks/useAuth";
import { useLocation, useNavigate } from "react-router-dom";
import useLogout from "../hooks/useLogout";
import { FaCheck } from "react-icons/fa6";
import { FiLogOut } from "react-icons/fi";
import { MdOutlinePerson } from "react-icons/md";
import useAxiosPrivate from "../hooks/useAxiosPrivate";
import { useMutation, useQuery } from "@tanstack/react-query";
import { HiOutlineRefresh } from "react-icons/hi";
import { toast } from "sonner";
import { queryClient } from "../main";
import relativeTime from "dayjs/plugin/relativeTime";
import dayjs from "dayjs";
import CurrencySelector from "./CurrencySelector";
import HrSearchPalette from "./HrSearchPalette";

const notificationRoutes = {
  meeting: "/app/meetings/calendar",
  meetings: "/app/meetings/calendar",
  ticket: "/app/tickets/manage-tickets",
  tickets: "/app/tickets/manage-tickets",
  task: "/app/tasks/department-tasks",
  tasks: "/app/tasks/department-tasks",
  performance: "/app/performance",
};

const Header = ({
  notifications = [],
  unseenCount = 0,
  onRefreshNotifications,
  isRefreshingNotifications = false,
}) => {
  const axios = useAxiosPrivate();
  dayjs.extend(relativeTime);
  //const [isHovered, setIsHovered] = useState(false);
  const { isSidebarOpen, setIsSidebarOpen } = useSidebar();
  const navigate = useNavigate();
  const location = useLocation();
  const { auth } = useAuth(); // Assuming signOut is a method from useAuth()
  const logout = useLogout();
  const isMobile = useMediaQuery("(max-width: 768px)");
  const [notificationAnchorEl, setNotificationAnchorEl] = useState(null);
  const audioContextRef = useRef(null);
  const previousNotificationIdsRef = useRef(null);
  const notificationSoundStorageKey = `notification-sound-muted:${
    auth?.user?._id || "default"
  }`;
  const [isNotificationMuted, setIsNotificationMuted] = useState(
    () => localStorage.getItem(notificationSoundStorageKey) === "true",
  );
  const showCurrencySelector = location.pathname.includes("/investor-dashboard");

  const getAudioContext = useCallback(() => {
    if (typeof window === "undefined") return null;
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return null;
    if (!audioContextRef.current) {
      audioContextRef.current = new AudioContext();
    }
    return audioContextRef.current;
  }, []);

  const playNotificationSound = useCallback(() => {
    const audioContext = getAudioContext();
    if (!audioContext || audioContext.state !== "running") return;

    const now = audioContext.currentTime;
    [
      { frequency: 880, start: 0, duration: 0.12 },
      { frequency: 1175, start: 0.14, duration: 0.16 },
    ].forEach(({ frequency, start, duration }) => {
      const oscillator = audioContext.createOscillator();
      const gain = audioContext.createGain();
      const startAt = now + start;
      const endAt = startAt + duration;

      oscillator.type = "sine";
      oscillator.frequency.setValueAtTime(frequency, startAt);
      gain.gain.setValueAtTime(0.0001, startAt);
      gain.gain.exponentialRampToValueAtTime(0.16, startAt + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, endAt);
      oscillator.connect(gain);
      gain.connect(audioContext.destination);
      oscillator.start(startAt);
      oscillator.stop(endAt);
    });
  }, [getAudioContext]);

  useEffect(() => {
    const unlockAudio = () => {
      const audioContext = getAudioContext();
      if (audioContext?.state === "suspended") {
        audioContext.resume().catch(() => undefined);
      }
      document.removeEventListener("pointerdown", unlockAudio);
      document.removeEventListener("keydown", unlockAudio);
    };

    document.addEventListener("pointerdown", unlockAudio);
    document.addEventListener("keydown", unlockAudio);
    return () => {
      document.removeEventListener("pointerdown", unlockAudio);
      document.removeEventListener("keydown", unlockAudio);
    };
  }, [getAudioContext]);

  useEffect(() => {
    if (isRefreshingNotifications) return;

    const currentUserId = String(auth?.user?._id || "");
    const currentIds = new Set(notifications.map((notification) => notification._id));

    if (previousNotificationIdsRef.current === null) {
      previousNotificationIdsRef.current = currentIds;
      return;
    }

    const hasNewUnreadNotification = notifications.some((notification) => {
      if (previousNotificationIdsRef.current.has(notification._id)) return false;
      const userEntry = notification.users?.find(
        (item) =>
          String(
            item.userActions?.whichUser?._id || item.userActions?.whichUser,
          ) === currentUserId,
      );
      return userEntry?.userActions?.hasRead === false;
    });

    previousNotificationIdsRef.current = currentIds;
    if (hasNewUnreadNotification && !isNotificationMuted) {
      playNotificationSound();
    }
  }, [
    auth?.user?._id,
    isNotificationMuted,
    isRefreshingNotifications,
    notifications,
    playNotificationSound,
  ]);

  const toggleNotificationSound = () => {
    setIsNotificationMuted((isMuted) => {
      const nextValue = !isMuted;
      localStorage.setItem(notificationSoundStorageKey, String(nextValue));
      return nextValue;
    });
  };

  const { mutate: updateRead, isPending: isUpdatePending } = useMutation({
    mutationKey: ["updateRead"],
    mutationFn: async (notificationId) => {
      const response = await axios.patch(
        `/api/notifications/mark-as-read/${notificationId}`
      );
      return response.data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
      toast.success(data.message || "UPDATED");
    },
    onError: (error) => {
      toast.error(error.message || "Error");
    },
  });

  const { mutate: markAllRead, isPending: isMarkingAllRead } = useMutation({
    mutationKey: ["markAllRead"],
    mutationFn: async () => {
      const response = await axios.patch(`/api/notifications/mark-all-read`);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
    },
    onError: (error) => {
      toast.error(error.message || "Error");
    },
  });


  // State for Popover
  const [anchorEl, setAnchorEl] = useState(null);
  const { data: companyLogo } = useQuery({
    queryKey: ["companyLogo"],
    queryFn: async () => {
      try {
        const response = await axios.get("/api/company/get-company-logo");

        return response.data;
      } catch (error) {
        console.warn(error);
      }
    },
  });

  const handleAvatarClick = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handlePopoverClose = () => {
    setAnchorEl(null);
  };

  const handleSignOut = async () => {
    await logout();
  };

  const handleProfileClick = () => {
    navigate("/app/profile");
    handlePopoverClose();
  };

  const open = Boolean(anchorEl);
  const id = open ? "avatar-popover" : undefined;

  const openNotification = Boolean(notificationAnchorEl);
  const notificationId = openNotification ? "notification-popover" : undefined;

  return (
    <>
      <div className="flex w-full justify-between gap-x-10 items-center py-2 ">
        <div>
          <div>
            <div className={`w-48 flex items-center gap-16 h-full pl-4`}>
              <img
                onClick={() => navigate("dashboard")}
                className="w-[70%] h-full object-contain cursor-pointer"
                src={companyLogo?.logoUrl || biznestLogo}
                alt="logo"
              />
              {!isMobile && (
                <button
                  onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                  type="button"
                  className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-[#0A2472] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_2px_5px_rgba(10,36,114,0.22)] transition-colors hover:bg-[#12358A]"
                  aria-label={isSidebarOpen ? "Collapse sidebar" : "Expand sidebar"}
                  title={isSidebarOpen ? "Collapse sidebar" : "Expand sidebar"}
                >
                  {isSidebarOpen ? (
                    <MdKeyboardDoubleArrowLeft size={18} />
                  ) : (
                    <MdKeyboardDoubleArrowRight size={18} />
                  )}
                </button>
              )}
            </div>
          </div>
        </div>
        {!isMobile && (
          <>
            <div
              className={`flex w-full items-center ${
                showCurrencySelector
                  ? "justify-between pl-8"
                  : "justify-center pl-12"
              }`}
            >
              {showCurrencySelector && (
                <nav className="flex shrink-0 items-center gap-6 whitespace-nowrap text-sm font-pmedium text-[#1E3D73] xl:gap-10">
                  <button
                    type="button"
                    className="relative pb-2 text-[#1E3D73] after:absolute after:bottom-0 after:left-0 after:h-0.5 after:w-full after:rounded-full after:bg-[#f04a4a]"
                    aria-current="page"
                  >
                    CURRENT COMPANY POSITION
                  </button>
                  <button
                    type="button"
                    className="relative pb-2 text-[#1E3D73] after:absolute after:bottom-0 after:left-0 after:h-0.5 after:w-full after:origin-left after:scale-x-0 after:rounded-full after:bg-[#f04a4a] after:transition-transform hover:after:scale-x-100"
                    aria-disabled="true"
                  >
                    POST SERIES A
                  </button>
                  <button
                    type="button"
                    className="relative pb-2 text-[#1E3D73] after:absolute after:bottom-0 after:left-0 after:h-0.5 after:w-full after:origin-left after:scale-x-0 after:rounded-full after:bg-[#f04a4a] after:transition-transform hover:after:scale-x-100"
                    aria-disabled="true"
                  >
                    END VISION
                  </button>
                </nav>
              )}
              {!showCurrencySelector && <HrSearchPalette />}
              {/* <TextField
                fullWidth
                size="small"
                type="search"
                placeholder="Type here to search..."
                variant="standard"
                slotProps={{
                  input: {
                    disableUnderline: true,
                    startAdornment: (
                      <InputAdornment position="start">
                        <IoIosSearch size={20} />
                      </InputAdornment>
                    ),
                  },
                }}
              /> */}
            </div>

            <div className="flex shrink-0 justify-end items-center gap-4">
              {showCurrencySelector && <CurrencySelector />}

              <button
                onClick={(e) => {
                  setNotificationAnchorEl(e.currentTarget);
                }}


                className="relative bg-[#1E3D73] text-white rounded-md "
              >
                <Badge
                  badgeContent={unseenCount > 9 ? "9+" : unseenCount}
                  color="error"
                  className="bg-primary rounded-md p-2"
                  anchorOrigin={{ vertical: "top", horizontal: "right" }}
                  overlap="circular"
                >
                  <IoMdNotificationsOutline size={20} />
                </Badge>
              </button>

              {/* <button className="bg-[#1E3D73] p-2 text-white rounded-md">
                <MdOutlineMailOutline size={20} />
              </button> */}
            </div>
          </>
        )}
        {/* <div className="flex items-center gap-4 w-[40%]"> */}
        <button
          type="button"
          onClick={handleAvatarClick}
          aria-haspopup="true"
          aria-expanded={open}
          className="flex min-h-[60px] shrink-0 items-center gap-3 rounded-2xl border border-[#e7edf6] bg-white px-3 py-1.5 text-left shadow-[0_2px_8px_rgba(16,24,40,0.06)] transition-colors hover:bg-[#f8faff]"
        >
          <Avatar className="!h-11 !w-11 shrink-0">
            {auth?.user?.profilePicture?.url ? (
              <img
                src={auth.user.profilePicture.url}
                alt={`${auth?.user?.firstName || "User"} profile`}
                className="h-full w-full object-cover"
              />
            ) : (
              auth?.user?.firstName?.charAt(0) || "U"
            )}
          </Avatar>
          {!isMobile && (
            <span className="flex min-w-0 flex-col">
              <span className="max-w-44 truncate text-base font-pmedium leading-5 text-[#0A2472]">
                {[auth?.user?.firstName, auth?.user?.lastName]
                  .filter(Boolean)
                  .join(" ")}
              </span>
              <span className="max-w-44 truncate text-sm leading-5 text-slate-500">
                {auth?.user?.designation || ""}
              </span>
            </span>
          )}
          <IoIosArrowDown className="shrink-0 text-lg text-slate-500" />
        </button>
      </div>

      {/* Popover Component */}
      <Popover
        id={id}
        open={open}
        anchorEl={anchorEl}
        onClose={handlePopoverClose}
        anchorOrigin={{
          vertical: "bottom",
          horizontal: "center",
        }}
        transformOrigin={{
          vertical: "top",
          horizontal: "center",
        }}
        PaperProps={{
          sx: {
            width: anchorEl?.offsetWidth || 260,
            borderRadius: "20px",
            boxShadow: "0 10px 28px rgba(15, 23, 42, 0.14)",
            border: "1px solid #edf0f5",
            overflow: "hidden",
          },
        }}
      >
        <div className="flex flex-col gap-1 bg-white p-3">
          <button
            type="button"
            onClick={handleProfileClick}
            className="flex w-full items-center gap-3 rounded-xl px-2.5 py-2.5 text-left text-slate-700 transition-colors hover:bg-[#f8faff]"
          >
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#f1f4fa] text-[#475569]">
              <MdOutlinePerson size={21} />
            </span>
            <span className="text-base font-pregular text-gray-500">Profile</span>
          </button>
          <button
            type="button"
            onClick={handleSignOut}
            className="group flex w-full items-center gap-3 rounded-xl px-2.5 py-2.5 text-left text-slate-700 transition-colors hover:bg-red-50 hover:text-red-600"
          >
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#f1f4fa] text-[#475569] transition-colors group-hover:bg-red-100 group-hover:text-red-600">
              <FiLogOut size={19} />
            </span>
            <span className="text-base font-pregular text-gray-500 transition-colors group-hover:text-red-600">Sign Out</span>
          </button>
        </div>
      </Popover>

      {/* 🔔 Notification Popover */}
      <Popover
        id={notificationId}
        open={openNotification}
        anchorEl={notificationAnchorEl}
        onClose={() => setNotificationAnchorEl(null)}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
        transformOrigin={{ vertical: "top", horizontal: "right" }}
        PaperProps={{
          sx: {
            borderRadius: "12px",
            boxShadow: "0 10px 30px rgba(0, 0, 0, 0.12)",
          },
        }}
      >
        <div className="w-[30rem] max-h-[400px] overflow-y-auto bg-white p-4">
          <div className="mb-2 flex items-center justify-between">
            <div className="flex items-center gap-5 rounded-full">
              <span className="font-pmedium text-subtitle">Notifications</span>
              <Badge
                badgeContent={unseenCount > 9 ? "9+" : unseenCount}
                color="error"
                anchorOrigin={{ vertical: "top", horizontal: "right" }}
                overlap="circular"
              ></Badge>
            </div>
            <div className="flex items-center gap-2">
              <IconButton
                size="small"
                onClick={toggleNotificationSound}
                aria-label={
                  isNotificationMuted
                    ? "Turn on notification sound"
                    : "Mute notification sound"
                }
                aria-pressed={isNotificationMuted}
                title={
                  isNotificationMuted
                    ? "Turn on notification sound"
                    : "Mute notification sound"
                }
              >
                {isNotificationMuted ? (
                  <IoVolumeMuteOutline className="text-slate-500" />
                ) : (
                  <IoVolumeHighOutline className="text-primary" />
                )}
              </IconButton>
              <button
                type="button"
                onClick={() => markAllRead()}
                disabled={unseenCount === 0 || isMarkingAllRead}
                className="text-xs font-pmedium text-primary hover:underline disabled:cursor-not-allowed disabled:text-gray-400 disabled:no-underline"
              >
                {isMarkingAllRead ? "Marking..." : "Mark all as read"}
              </button>
              <IconButton
                size="small"
                onClick={onRefreshNotifications}
                disabled={isRefreshingNotifications}
              >
                <HiOutlineRefresh
                  className={`${isRefreshingNotifications ? "animate-spin" : ""}`}
                />
              </IconButton>
            </div>
          </div>
          <Divider className="my-2" />
          {isRefreshingNotifications ? (
            <div className="h-52 flex justify-center items-center">
              <CircularProgress size={15} />
            </div>
          ) : (
            <div className="mt-2">
              {notifications.length === 0 ? (
                <p className="text-gray-500 text-sm">No notifications yet.</p>
              ) : (
                <>
                  <div className="h-52 overflow-y-auto pr-2">
                    <ul className="space-y-3">
                      {notifications.slice(0, 9).map((n, index) => {
                        const initiator = `${n.initiatorData?.firstName} ${n.initiatorData?.lastName}`;
                        const currentUser = auth?.user?._id;
                        const module = n.module || "";
                        const notificationRoute =
                          notificationRoutes[module.trim().toLowerCase()];

                        const userEntry = n.users?.find(
                          (item) =>
                            String(
                              item.userActions?.whichUser?._id ||
                                item.userActions?.whichUser
                            ) === String(currentUser)
                        );

                        const hasRead = userEntry?.userActions?.hasRead;

                        return (
                          <li
                            key={n._id || index}
                            className={`rounded-md border p-3 text-sm shadow-sm transition-colors ${
                              !hasRead
                                ? "bg-[#E2E5E9] border-[#C8CDD3]"
                                : "bg-[#EEF1F4] border-[#C8CDD3]"
                            }`}
                          >
                            <div className="flex items-start justify-between gap-4">
                              <div
                                role="button"
                                onClick={() => {
                                  if (!hasRead) {
                                    updateRead(n._id);
                                  }
                                  if (notificationRoute) {
                                    navigate(notificationRoute);
                                    setNotificationAnchorEl(null);
                                  }
                                }}
                                className={`min-w-0 flex-1 ${
                                  notificationRoute
                                    ? "cursor-pointer"
                                    : "cursor-default"
                                }`}
                              >
                                <div className="flex items-start justify-between gap-3">
                                  <span className="font-pmedium text-slate-900">
                                    {n.module}
                                  </span>

                                  <span className="shrink-0 text-xs text-slate-500">
                                    {dayjs(n.createdAt).fromNow()}
                                  </span>
                                </div>
                                <p className="mt-2 text-sm leading-5 text-slate-700">
                                  {n.message}
                                </p>
                              </div>
                              <div className="flex items-start pt-0.5">
                                {!hasRead && (
                                  <button
                                    onClick={() => updateRead(n._id)}
                                    disabled={isUpdatePending}
                                    className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-green-300 text-green-700"
                                    title="Mark as Read"
                                  >
                                    <FaCheck size={12} />
                                  </button>
                                )}
                              </div>
                            </div>
                          </li>
                        );
                      })}
                    </ul>
                  </div>

                  {notifications.length > 9 && (
                    <div className="mt-2 text-start">
                      <button
                        onClick={() => {
                          setNotificationAnchorEl(null);
                          navigate("/app/notifications");
                        }}
                        className="text-primary text-content font-pregular hover:underline"
                      >
                        View more
                      </button>
                    </div>
                  )}
                </>
              )}
            </div>
          )}
        </div>
      </Popover>
    </>
  );
};

export default Header;
