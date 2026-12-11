import React, { useState, useEffect, useMemo } from "react";
import { toast } from "sonner";
import FullCalendar from "@fullcalendar/react";
import dayGridPlugin from "@fullcalendar/daygrid";
import timeGridPlugin from "@fullcalendar/timegrid";
import interactionPlugin from "@fullcalendar/interaction";
import "../../pages/LoginPage/CalenderModal.css";

import {
  Checkbox,
  CircularProgress,
  FormControlLabel,
  FormGroup,
  Skeleton,
} from "@mui/material";
import dayjs from "dayjs";

import MuiModal from "../../components/MuiModal";
import useAxiosPrivate from "../../hooks/useAxiosPrivate";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import DetalisFormatted from "../../components/DetalisFormatted";
import MeetingTimeDetails from "../../components/MeetingTimeDetails";
import { formatMeetingDateRange } from "../../utils/formatMeetingDateRange";
import { useSelector } from "react-redux";
import { setMeetings } from "../../redux/slices/meetingSlice";
import useAuth from "../../hooks/useAuth";
import { toUtcDayBoundary } from "../../utils/dateRange";
import { getStatusColors } from "../../constants/statusColors";
import {
  hasValidMeetingExtension,
  getMeetingDisplayStatus,
  getNormalizedMeetingDisplayStatus,
} from "../../utils/meetingStatus";
import { IoMdClose } from "react-icons/io";
import {
  MdCalendarMonth,
  MdFilterList,
  MdOutlineBusinessCenter,
  MdOutlineEventNote,
  MdOutlineGroups,
  MdToday,
} from "react-icons/md";
import { FormSection } from "../../components/Forms/FormLayout";
import PageFrame from "../../components/Pages/PageFrame";

const calendarDetailRowsClass =
  "[&>div>span>span:first-child]:!w-[48%] [&>div>span>span:first-child]:shrink-0 [&>div>span>span:last-child]:!pl-5";

const getMonthRange = (value = dayjs()) => ({
  startDate: value.startOf("month").toDate(),
  endDate: value.endOf("month").toDate(),
});

const FILTER_COLORS = {
  internal: "#8B5CF6",
  external: "#F59E0B",
};

const STATUS_FILTERS = [
  "upcoming",
  "ongoing",
  "completed",
  "extended",
  "cancelled",
];
const ALL_FILTERS = STATUS_FILTERS;
const getFilterColors = (filter) => getStatusColors(filter);

const normalize = (value) =>
  String(value || "")
    .trim()
    .toLowerCase();

const getMeetingStatus = getNormalizedMeetingDisplayStatus;
const getMeetingCalendarColorStatus = (meeting) =>
  hasValidMeetingExtension(meeting) ? "extended" : getMeetingStatus(meeting);

const Calender = () => {
  const { auth } = useAuth();
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [drawerMode, setDrawerMode] = useState(""); // 'view' or 'add'
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [headerBackground, setHeaderBackground] = useState("");
  const axios = useAxiosPrivate();
  const [newEvent, setNewEvent] = useState({
    title: "",
    start: "",
    description: "",
  });

  const [eventFilter, setEventFilter] = useState(ALL_FILTERS);

  const [calendarRange, setCalendarRange] = useState(() => getMonthRange());
  const calendarFilters = useMemo(
    () => ({
      startDate: toUtcDayBoundary(calendarRange.startDate),
      endDate: toUtcDayBoundary(calendarRange.endDate, true),
    }),
    [calendarRange],
  );

  const {
    data: meetings = [],
    isLoading: isMeetingsLoading,
    isPlaceholderData,
  } = useQuery({
    queryKey: [
      "meetings-calendar",
      calendarFilters.startDate,
      calendarFilters.endDate,
    ],
    placeholderData: keepPreviousData,
    queryFn: async () => {
      try {
        const respone = await axios.get("/api/meetings/get-meetings", {
          params: {
            ...calendarFilters,
            calendar: "true",
            includeTotal: "true",
          },
        });
        return respone.data.data || respone.data || [];
      } catch (error) {
        console.error(error);
      }
    },
  });

  // const transformedMeetings = isMeetingsLoading
  //   ? []
  //   : meetings.map((meeting) => {
  //       const formattedStart = meeting.startTime.split("/").reverse().join("-");
  //       const formattedEnd = meeting.endTime.split("/").reverse().join("-");

  //       const status = meeting.meetingStatus.toLowerCase();
  //       const colors = {
  //         upcoming: "#3BACFF",
  //         completed: "#5EFE1F",
  //       };

  //       return {
  //         id: meeting._id,
  //         title: meeting.subject,
  //         start: formattedStart,
  //         end: formattedEnd,
  //         backgroundColor: colors[status] || undefined, // ✅ Add background color here
  //         borderColor: colors[status] || undefined,
  //         extendedProps: { ...meeting },
  //       };
  //     });

  const roleTitles = useMemo(
    () =>
      (auth?.user?.role || [])
        .map((role) => role?.roleTitle?.toLowerCase?.())
        .filter(Boolean),
    [auth?.user?.role],
  );

  const roleIds = useMemo(
    () =>
      (auth?.user?.role || [])
        .map((role) => role?.roleID?.toUpperCase?.())
        .filter(Boolean),
    [auth?.user?.role],
  );

  const isFinanceAdmin = useMemo(
    () =>
      roleIds.includes("ROLE_FINANCE_ADMIN") ||
      roleTitles.some((role) => role.includes("finance admin")),
    [roleIds, roleTitles],
  );

  const isPrivilegedAdmin = useMemo(
    () =>
      roleTitles.some(
        (role) =>
          role === "super admin" ||
          role === "master admin" ||
          role.includes("admin"),
      ) && !isFinanceAdmin,
    [roleTitles, isFinanceAdmin],
  );

  const isFinanceManager = useMemo(
    () =>
      roleTitles.some(
        (role) => role.includes("finance") && role.includes("manager"),
      ),
    [roleTitles],
  );

  const isFinanceEmployee = useMemo(
    () =>
      roleIds.includes("ROLE_FINANCE_EMPLOYEE") ||
      roleTitles.some(
        (role) => role.includes("finance") && role.includes("employee"),
      ),
    [roleTitles, roleIds],
  );

  const isManager = useMemo(
    () => roleTitles.some((role) => role.includes("manager")),
    [roleTitles],
  );

  const isTopManagement = useMemo(
    () =>
      roleTitles.some((role) => role.includes("top management")) ||
      (auth?.user?.departments || []).some(
        (department) =>
          normalize(department?.name || department) === "top management",
      ),
    [roleTitles, auth?.user?.departments],
  );

  const userDepartmentIds = useMemo(
    () => (auth?.user?.departments || []).map((dept) => dept?._id?.toString()),
    [auth?.user?.departments],
  );

  const allowedMeetingStatuses = useMemo(
    () =>
      new Set(["upcoming", "ongoing", "completed", "extended", "cancelled"]),
    [],
  );

  const visibleMeetings = useMemo(() => {
    if (isPlaceholderData || !Array.isArray(meetings)) return [];

    return meetings.filter((meeting) => {
      const meetingDepartmentIds = (meeting?.department || [])
        .map((dept) => dept?._id?.toString())
        .filter(Boolean);

      const meetingStatus = getMeetingStatus(meeting);

      const isCurrentUserInvolved =
        meeting?.isCurrentUserInvolved === true;

      if (!allowedMeetingStatuses.has(meetingStatus)) {
        return false;
      }

      if (isTopManagement) return true;

      if (isFinanceEmployee) {
        return isCurrentUserInvolved;
      }

      if (isFinanceAdmin || isFinanceManager || isManager) {
        return (
          meetingDepartmentIds.some((deptId) =>
            userDepartmentIds.includes(deptId),
          ) || isCurrentUserInvolved
        );
      }

      if (isPrivilegedAdmin) return true;

      return isCurrentUserInvolved;
    });
  }, [
    meetings,
    isPrivilegedAdmin,
    isFinanceAdmin,
    isFinanceManager,
    isFinanceEmployee,
    isManager,
    isTopManagement,
    userDepartmentIds,
    allowedMeetingStatuses,
    isPlaceholderData,
  ]);

  const meetingCounts = useMemo(() => {
    const counts = Object.fromEntries(ALL_FILTERS.map((key) => [key, 0]));

    visibleMeetings.forEach((meeting) => {
      const status = getMeetingStatus(meeting);
      if (status in counts) counts[status]++;
      if (hasValidMeetingExtension(meeting) && status !== "extended") {
        counts.extended++;
      }
    });

    return counts;
  }, [visibleMeetings]);

  const transformedMeetings = useMemo(() => {
    return visibleMeetings.flatMap((meeting) => {
      const statusColors = getStatusColors(
        getMeetingCalendarColorStatus(meeting),
      );

      const slots = meeting.bookingSlots?.length ? meeting.bookingSlots : [meeting];
      return slots.map((slot, index) => ({
        id: `${meeting._id}-${index}`,
        title: meeting.subject,
        start: slot.startTime.includes("/") ? slot.startTime.split("/").reverse().join("-") : slot.startTime,
        end: slot.endTime.includes("/") ? slot.endTime.split("/").reverse().join("-") : slot.endTime,
        backgroundColor: statusColors.backgroundColor,
        borderColor: "transparent",
        textColor: statusColors.color,
        extendedProps: { ...meeting, startTime: slot.startTime, endTime: slot.endTime },
      }));
    });
  }, [visibleMeetings]);

  const filteredEvents = useMemo(() => {
    const selectedStatuses = eventFilter.filter((filter) =>
      STATUS_FILTERS.includes(filter),
    );

    if (!selectedStatuses.length) {
      return [];
    }

    return transformedMeetings.filter((event) => {
      const status = getMeetingStatus(event.extendedProps);

      const matchesStatus =
        selectedStatuses.includes(status) ||
        (hasValidMeetingExtension(event.extendedProps) &&
          selectedStatuses.includes("extended"));

      return matchesStatus;
    });
  }, [transformedMeetings, eventFilter]);

  const getTodaysEvents = () => {
    const today = dayjs().startOf("day");
    return transformedMeetings.filter((event) => {
      const eventStart = dayjs(event.start).startOf("day");
      const eventEnd = dayjs(event.end).startOf("day");
      return (
        today.isSame(eventStart) ||
        (today.isAfter(eventStart) && today.isBefore(eventEnd))
      );
    });
  };

  const todaysEvents = getTodaysEvents();

  const handleEventClick = (clickInfo) => {
    const event = clickInfo.event;
    const headerBackground = getStatusColors(
      getMeetingCalendarColorStatus(event.extendedProps),
    ).backgroundColor;
    // Fallback to empty if type doesn't match

    setSelectedEvent(event);
    setDrawerMode("view");
    setIsDrawerOpen(true);
    setHeaderBackground(headerBackground); // Set the background color
  };

  const closeDrawer = () => {
    setIsDrawerOpen(false);
    setSelectedEvent(null);
    setNewEvent({
      title: "",
      start: "",
      description: "",
    });
  };

  return (
    <div className="p-4">
      <PageFrame className="bg-white !border-0 !p-0 !shadow-none">
        {!isMeetingsLoading || isPlaceholderData ? (
          <>
            <div className="relative grid w-full grid-cols-1 items-start gap-4 xl:grid-cols-[280px_minmax(0,1fr)]">
              <div className="flex min-w-0 flex-col gap-4">
                <FormSection
                  title="Meeting Filters"
                  icon={MdFilterList}
                  bodyClassName="!gap-0 !p-2 text-content"
                >
                    {[
                      { title: "Meeting Status", filters: STATUS_FILTERS },
                    ].map((section, sectionIndex) => (
                      <div
                        key={section.title}
                        className={sectionIndex ? "border-t border-borderGray p-2" : "p-2"}
                      >
                        <div className="mb-1 text-xs font-semibold uppercase text-gray-500">
                          {section.title}
                        </div>
                        <FormGroup>
                          {section.filters.map((filter) => (
                            <div
                              key={filter}
                              className="flex w-full items-center justify-between pr-3"
                            >
                              <FormControlLabel
                                sx={{ marginRight: 0 }}
                                control={
                                  <Checkbox
                                    size="small"
                                    checked={eventFilter.includes(filter)}
                                    onChange={(event) => {
                                      setEventFilter((previous) =>
                                        event.target.checked
                                          ? [...previous, filter]
                                          : previous.filter(
                                              (item) => item !== filter,
                                            ),
                                      );
                                    }}
                                    sx={{
                                      color: getFilterColors(filter).color,
                                      "&.Mui-checked": {
                                        color: getFilterColors(filter).color,
                                      },
                                    }}
                                  />
                                }
                                label={
                                  <span className="text-sm capitalize">
                                    {filter}
                                  </span>
                                }
                              />
                              <span
                                className="rounded-full px-2 py-1 text-xs font-semibold"
                                style={{
                                  color: getFilterColors(filter).color,
                                  backgroundColor:
                                    getFilterColors(filter).backgroundColor,
                                }}
                              >
                                {isPlaceholderData
                                  ? "…"
                                  : meetingCounts[filter]}
                              </span>
                            </div>
                          ))}
                        </FormGroup>
                      </div>
                    ))}
                </FormSection>

                <FormSection
                  title="Today's Schedule"
                  icon={MdToday}
                  bodyClassName="!block !p-3"
                >
                  <div>
                    {todaysEvents.length > 0 ? (
                      todaysEvents.map((event, index) => {
                        const statusColors = getStatusColors(
                          getMeetingCalendarColorStatus(event.extendedProps),
                        );
                        const meetingType = normalize(
                          event.extendedProps.meetingType,
                        );
                        return (
                          <div
                            key={index}
                            className="flex gap-2 items-center mb-2"
                          >
                            <div
                              className="w-3 h-3 rounded-full mr-2"
                              style={{
                                backgroundColor: statusColors.color,
                                border: `2px solid ${FILTER_COLORS[meetingType] || "transparent"}`,
                                boxSizing: "border-box",
                              }}
                            ></div>
                            <div className="flex flex-col">
                              <span className="text-content font-medium">
                                {event.title}
                              </span>
                              <span className="text-small text-gray-500">
                                {event.start
                                  ? dayjs(event.start).format("h:mm A")
                                  : "All Day"}
                              </span>
                            </div>
                          </div>
                        );
                      })
                    ) : (
                      <span>No meetings today.</span>
                    )}
                  </div>
                </FormSection>
              </div>
              <FormSection
                title="Meeting Calendar"
                icon={MdCalendarMonth}
                className="meeting-calendar-card"
                bodyClassName="relative !block !p-3"
              >
                {isPlaceholderData && (
                  <div className="absolute inset-0 z-10 flex items-center justify-center bg-white/70">
                    <CircularProgress size={36} />
                  </div>
                )}
                <div className="meeting-calendar">
                  <FullCalendar
                    allDayText="All Day"
                    headerToolbar={{
                      left: "today",
                      center: "prev title next",
                      right: "dayGridMonth,timeGridWeek,timeGridDay",
                    }}
                    dayMaxEvents={2}
                    eventDisplay="block"
                    eventContent={(meeting) => (
                      <span className="text-content">{meeting.event.title}</span>
                    )}
                    eventClick={handleEventClick}
                    contentHeight={520}
                    plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
                    initialView="dayGridMonth"
                    datesSet={(dateInfo) =>
                      setCalendarRange({
                        startDate: dayjs(dateInfo.view.calendar.getDate())
                          .startOf("month")
                          .toDate(),
                        endDate: dayjs(dateInfo.view.calendar.getDate())
                          .endOf("month")
                          .toDate(),
                      })
                    }
                    events={filteredEvents}
                  />
                </div>
              </FormSection>
            </div>
          </>
        ) : (
          <div className="grid w-full grid-cols-1 gap-4 xl:grid-cols-[280px_minmax(0,1fr)]">
            <div className="space-y-4">
              <Skeleton variant="rounded" height={240} />
              <Skeleton variant="rounded" height={110} />
            </div>
            <Skeleton variant="rounded" height={560} />
          </div>
        )}
      </PageFrame>

      <MuiModal
          open={isDrawerOpen}
          onClose={closeDrawer}
          headerBackground={headerBackground}
          title="Meeting Details"
          hideHeader={drawerMode === "view"}
          widthClass={
            drawerMode === "view" ? "w-[min(94vw,650px)]" : "w-2/5"
          }
          contentClassName={
            drawerMode === "view"
              ? "flex min-h-0 flex-auto flex-col overflow-hidden p-0"
              : "p-4 overflow-y-auto"
          }
        >
          {drawerMode === "view" && selectedEvent && (
            <div className="flex min-h-0 flex-auto flex-col border-t-4 border-[#1E3D73]">
              <header className="flex shrink-0 items-center gap-3 border-b-2 border-[#c4c9d1] bg-white px-4 py-4">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#1E3D73] text-white shadow-md">
                  <MdOutlineEventNote aria-hidden="true" size={20} />
                </div>
                <h2 className="text-[1.5rem] font-pmedium uppercase leading-[1.5] text-[#1E3D73]">
                  Meeting Details
                </h2>
                <button
                  type="button"
                  aria-label="Close meeting details"
                  onClick={closeDrawer}
                  className="ml-auto rounded-md p-1 text-[#7b8794] transition-colors duration-150 hover:bg-[#fee2e2] hover:text-[#dc2626]"
                >
                  <IoMdClose size={19} />
                </button>
              </header>
              <div className="grid min-h-0 w-full flex-auto auto-rows-max grid-cols-1 content-start gap-3 overflow-y-auto p-4">
                <FormSection
                  title="Basic Information"
                  icon={MdOutlineEventNote}
                  bodyClassName={calendarDetailRowsClass}
                  fullWidth
                >
                  <DetalisFormatted
                    title="Title"
                    detail={selectedEvent.title}
                  />
                  <DetalisFormatted
                    title="Agenda"
                    detail={selectedEvent.extendedProps.agenda}
                  />
                  <DetalisFormatted
                    title="Date"
                    detail={formatMeetingDateRange(
                      selectedEvent.extendedProps,
                    )}
                  />
                  <MeetingTimeDetails
                    startTime={selectedEvent.start}
                    endTime={selectedEvent.extendedProps.endTime}
                    extendTime={selectedEvent.extendedProps.extendTime}
                    duration={selectedEvent.extendedProps.duration}
                    bookingSlots={selectedEvent.extendedProps.bookingSlots}
                  />
                  <DetalisFormatted
                    title="Status"
                    detail={getMeetingDisplayStatus(
                      selectedEvent.extendedProps,
                    )}
                  />
                  <DetalisFormatted
                    title="Type"
                    detail={selectedEvent.extendedProps.meetingType}
                  />
                  <DetalisFormatted
                    title="Company"
                    detail={
                      selectedEvent.extendedProps.client?.companyName ||
                      selectedEvent.extendedProps.externalClient ||
                      selectedEvent.extendedProps.client ||
                      "N/A"
                    }
                  />
                </FormSection>

                <FormSection
                  title="People Involved"
                  icon={MdOutlineGroups}
                  bodyClassName={calendarDetailRowsClass}
                  fullWidth
                >
                  {selectedEvent.extendedProps.participants?.length > 0 && (
                    <DetalisFormatted
                      title="Participants"
                      detail={
                        selectedEvent.extendedProps.participants
                          .map((participant) =>
                            participant.employeeName
                              ? participant.employeeName
                              : participant.firstName
                                ? `${participant.firstName} ${participant.lastName}`
                                : participant.name || "N/A",
                          )
                          .join(", ") || "N/A"
                      }
                    />
                  )}

                  <DetalisFormatted
                    title="Booked By"
                    detail={
                      selectedEvent.extendedProps.bookedBy
                        ? `${selectedEvent.extendedProps.bookedBy?.firstName || ""} ${selectedEvent.extendedProps.bookedBy?.lastName || ""}`
                        : selectedEvent.extendedProps?.clientBookedBy
                            ?.employeeName
                    }
                  />
                  <DetalisFormatted
                    title="Receptionist"
                    detail={
                      selectedEvent.extendedProps.receptionist || "N/A"
                    }
                  />
                  <DetalisFormatted
                    title="Department"
                    detail={selectedEvent.extendedProps.department
                      ?.map((item) => item.name)
                      .join(", ")}
                  />
                </FormSection>

                <FormSection
                  title="Venue Details"
                  icon={MdOutlineBusinessCenter}
                  bodyClassName={calendarDetailRowsClass}
                  fullWidth
                >
                  <DetalisFormatted
                    title="Room"
                    detail={selectedEvent.extendedProps.roomName}
                  />
                  <DetalisFormatted
                    title="Location"
                    detail={`${selectedEvent.extendedProps.location?.unitNo} (${selectedEvent.extendedProps.location?.unitName})`}
                  />
                  <DetalisFormatted
                    title="Building"
                    detail={
                      selectedEvent.extendedProps.location?.building
                        ?.buildingName
                    }
                  />
                  <DetalisFormatted
                    title="Housekeeping Status"
                    detail={selectedEvent.extendedProps.housekeepingStatus}
                  />
                  {selectedEvent.extendedProps.mobileNumber && (
                    <>
                      <DetalisFormatted
                        title="Mobile Number"
                        detail={
                          selectedEvent.extendedProps.mobileNumber || "N/A"
                        }
                      />
                      <DetalisFormatted
                        title="POC Name"
                        detail={selectedEvent.extendedProps.pocName || "N/A"}
                      />
                    </>
                  )}
                </FormSection>
              </div>
            </div>
          )}
      </MuiModal>
    </div>
  );
};

export default Calender;
