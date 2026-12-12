import React, { useState, useMemo } from "react";
import { toast } from "sonner";
import FullCalendar from "@fullcalendar/react";
import dayGridPlugin from "@fullcalendar/daygrid";
import timeGridPlugin from "@fullcalendar/timegrid";
import interactionPlugin from "@fullcalendar/interaction";
import "../pages/LoginPage/CalenderModal.css";

import {
  Checkbox,
  CircularProgress,
  FormControlLabel,
  FormGroup,
} from "@mui/material";
import dayjs from "dayjs";

import CommonManageModal from "../components/Forms/CommonManageModal";
import DetalisFormatted from "../components/DetalisFormatted";
import MeetingTimeDetails from "../components/MeetingTimeDetails";
import { formatMeetingDateRange } from "../utils/formatMeetingDateRange";
import useAxiosPrivate from "../hooks/useAxiosPrivate";
import { useQuery } from "@tanstack/react-query";
import { getStatusColors } from "../constants/statusColors";
import {
  hasValidMeetingExtension,
  getMeetingDisplayStatus,
  getNormalizedMeetingDisplayStatus,
} from "../utils/meetingStatus";
import { FormSection } from "../components/Forms/FormLayout";
import PageFrame from "../components/Pages/PageFrame";
import {
  MdCalendarMonth,
  MdFilterList,
  MdOutlineBusinessCenter,
  MdOutlineEventNote,
  MdOutlineGroups,
  MdToday,
} from "react-icons/md";

const MAIN_FILTERS = ["holiday", "event", "meeting"];
const MEETING_STATUS_FILTERS = [
  "upcoming",
  "ongoing",
  "completed",
  "extended",
  "cancelled",
];
const ALL_FILTERS = [
  ...MAIN_FILTERS,
  ...MEETING_STATUS_FILTERS,
];
const FILTER_COLORS = {
  holiday: "#4caf50",
  event: "#ff9800",
  meeting: "#2196f3",
};

const getMonthRange = (value = dayjs()) => ({
  startDate: value.startOf("month"),
  endDate: value.endOf("month"),
});

const normalize = (value) =>
  String(value || "")
    .trim()
    .toLowerCase();

const getDisplayName = (value) => {
  if (!value) return "N/A";
  if (Array.isArray(value)) {
    return value.map(getDisplayName).filter((item) => item !== "N/A").join(", ") || "N/A";
  }
  if (typeof value !== "object") return String(value);

  return (
    value.companyName ||
    value.employeeName ||
    [value.firstName, value.lastName].filter(Boolean).join(" ") ||
    value.name ||
    "N/A"
  );
};

const getMeetingStatus = getNormalizedMeetingDisplayStatus;
const getMeetingCalendarColorStatus = (meeting) =>
  hasValidMeetingExtension(meeting) ? "extended" : getMeetingStatus(meeting);

const Calender = () => {
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [drawerMode, setDrawerMode] = useState(""); // 'view' or 'add'
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [newEvent, setNewEvent] = useState({
    title: "",
    start: "",
    description: "",
  });
  const [eventFilter, setEventFilter] = useState([
    ...ALL_FILTERS,
  ]);
  const [calendarRange, setCalendarRange] = useState(() => getMonthRange());
  const axios = useAxiosPrivate();

  //---------------------------------API------------------------------------------//

  const { data: events = [], isPending: isEventsPending } = useQuery({
    queryKey: ["events"],
    queryFn: async () => {
      try {
        const response = await axios.get("/api/events/all-events");
        return response.data;
      } catch (error) {
        toast.error(error.message);
        return [];
      }
    },
  });

  const { data: meetings = [], isLoading: isMeetingsLoading } = useQuery({
    queryKey: ["meetings"],
    queryFn: async () => {
      const response = await axios.get("/api/meetings/my-meetings");
      return response.data;
    },
  });

  // const transformedMeetings = meetings.map((meeting) => ({
  //   id: meeting._id,
  //   title: meeting.subject || "Meeting",
  //   start: meeting.startTime,
  //   end: meeting.endTime,
  //   allDay: false,
  //   backgroundColor: "#2196f3", // blue for meetings
  //   extendedProps: {
  //     type: "meeting", // so it can be filtered
  //     agenda: meeting.agenda,
  //     roomName: meeting.roomName,
  //     bookedBy: meeting.bookedBy,
  //     receptionist: meeting.receptionist,
  //     client: meeting.client,
  //     meetingType: meeting.meetingType,
  //     duration: meeting.duration,
  //     startTime: meeting.startTime,
  //     endTime: meeting.endTime,
  //     subject: meeting.subject,
  //     department: meeting.department,
  //     participants: meeting.participants?.map(
  //       (p) => `${p.firstName} ${p.lastName}`
  //     ),
  //     meetingStatus: meeting.meetingStatus,
  //     housekeepingStatus: meeting.housekeepingStatus,
  //     location: meeting.location,
  //   },
  // }));

  // const transformedEvents = events.map((event) => {
  //   const type = event?.extendedProps?.type?.toLowerCase?.() || "event";
  //   const colorMap = {
  //     holiday: "#4caf50",
  //     event: "#ff9800",
  //     meeting: "#2196f3",
  //   };

  //   return {
  //     ...event,
  //     backgroundColor: colorMap[type] || "#757575", // default gray if unknown
  //   };
  // });

  // const currentUserId = auth?.user?._id?.toString();

  // const ownMeetings = useMemo(
  //   () =>
  //     meetings.filter(
  //       (meeting) => meeting?.bookedById?.toString() === currentUserId
  //     ),
  //   [meetings, currentUserId]
  // );

  // const transformedMeetings = useMemo(
  //   () =>
  //     ownMeetings.map((meeting) => ({
  const visibleMeetings = useMemo(
    () =>
      meetings.filter((meeting) => {
        const isVisibleStatus = MEETING_STATUS_FILTERS.includes(
          getMeetingStatus(meeting),
        );
        const isCurrentUserInvolved =
          meeting?.isCurrentUserInvolved === true;

        return isVisibleStatus && isCurrentUserInvolved;
      }),
    [meetings],
  );

  const transformedMeetings = useMemo(
    () =>
      visibleMeetings.flatMap((meeting) => {
        const eventStatusColors = getStatusColors(
          getMeetingCalendarColorStatus(meeting),
        );

        return (meeting.bookingSlots?.length ? meeting.bookingSlots : [meeting]).map((slot, index) => ({
          id: `${meeting._id}-${index}`,
          title: meeting.subject || "Meeting",
          start: slot.startTime,
          end: slot.endTime,
          allDay: false,
          backgroundColor: eventStatusColors.backgroundColor,
          borderColor: "transparent",
          textColor: eventStatusColors.color,
          extendedProps: {
            type: "meeting", // so it can be filtered
            agenda: meeting.agenda,
            roomName: meeting.roomName,
            bookedBy: meeting.bookedBy,
            receptionist: meeting.receptionist,
            client: meeting.client,
            duration: meeting.duration,
            bookingSlots: meeting.bookingSlots,
            startDate: meeting.startDate,
            endDate: meeting.endDate,
            date: meeting.date,
            startTime: slot.startTime,
            endTime: slot.endTime,
            extendTime: meeting.extendTime,
            subject: meeting.subject,
            department: meeting.department,
    //       participants: meeting.participants?.map(
    //         (p) => `${p.firstName} ${p.lastName}`
    //       ),
    //       meetingStatus: meeting.meetingStatus,
    //       housekeepingStatus: meeting.housekeepingStatus,
    //       location: meeting.location,
    //     },
    //   })),
    // [ownMeetings]
            participants: meeting.participants?.map((participant) =>
              participant?.firstName
                ? `${participant.firstName} ${participant.lastName || ""}`.trim()
                : participant?.employeeName || participant?.name || "N/A",
            ),
            meetingStatus: meeting.meetingStatus,
            housekeepingStatus: meeting.housekeepingStatus,
            location: meeting.location,
          },
        }));
      }),
    [visibleMeetings],
  );

  const transformedEvents = useMemo(
    () =>
      events.map((event) => {
        const type = event?.extendedProps?.type?.toLowerCase?.() || "event";
        return {
          ...event,
          backgroundColor: FILTER_COLORS[type] || "#757575",
        };
      }),
    [events],
  );


  //---------------------------------API------------------------------------------//

  const allCombinedEvents = useMemo(
    () => [...transformedEvents, ...transformedMeetings],
    [transformedEvents, transformedMeetings],
  );
  const filterCounts = useMemo(() => {
    const counts = Object.fromEntries(ALL_FILTERS.map((key) => [key, 0]));
    const monthEvents = allCombinedEvents.filter((event) => {
      const eventStart = dayjs(event.start);
      const eventEnd = event.end ? dayjs(event.end) : eventStart;
      if (!eventStart.isValid() || !eventEnd.isValid()) return false;

      return (
        !eventEnd.isBefore(calendarRange.startDate) &&
        !eventStart.isAfter(calendarRange.endDate)
      );
    });

    monthEvents.forEach((event) => {
      const type = normalize(event.extendedProps?.type);
      if (type in counts) counts[type]++;

      if (type === "meeting") {
        const status = getMeetingStatus(event.extendedProps);
        if (status in counts) counts[status]++;
        if (
          hasValidMeetingExtension(event.extendedProps) &&
          status !== "extended"
        ) {
          counts.extended++;
        }
      }
    });

    return counts;
  }, [allCombinedEvents, calendarRange]);

  const visibleEvents = useMemo(
    () =>
      allCombinedEvents.filter((event) => {
        const type = normalize(event.extendedProps?.type);
        if (!eventFilter.includes(type)) return false;

        if (type !== "meeting") return true;

        const meetingStatus = getMeetingStatus(event.extendedProps);
        return (
          eventFilter.includes(meetingStatus) ||
          (hasValidMeetingExtension(event.extendedProps) &&
            eventFilter.includes("extended"))
        );
      }),
    [allCombinedEvents, eventFilter],
  );

  const getTodaysEvents = () => {
    const today = dayjs().startOf("day");

     return visibleEvents.filter((event) => {
      const start = dayjs(event.start).startOf("day");
      const end = event.end ? dayjs(event.end).startOf("day") : start;

      return (
        today.isSame(start) ||
        today.isSame(end) ||
        (today.isAfter(start) && today.isBefore(end))
      );
    });
  };

  console.log("filtered events : ", visibleEvents);
  const todaysEvents = getTodaysEvents();

  const handleEventClick = (clickInfo) => {
    const event = clickInfo.event;
    const type = normalize(event.extendedProps?.type);
    setSelectedEvent(event);
    setDrawerMode("view");
    setIsDrawerOpen(true);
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
        {!isMeetingsLoading && !isEventsPending ? (
          <>
          <div className="relative grid w-full grid-cols-1 items-start gap-4 xl:grid-cols-[280px_minmax(0,1fr)]">
            <div className="flex min-w-0 flex-col gap-4">
              <FormSection
                title="Event Filters"
                icon={MdFilterList}
                bodyClassName="!gap-0 !p-2 text-content"
              >
                  {MAIN_FILTERS.map((type, sectionIndex) => (
                    <div
                      key={type}
                      className={
                        sectionIndex
                          ? "border-t border-borderGray p-2"
                          : "p-2"
                      }
                    >
                      <div className="flex items-center justify-between pr-3">
                        <FormControlLabel
                          sx={{ marginRight: 0 }}
                          control={
                            <Checkbox
                              size="small"
                              checked={eventFilter.includes(type)}
                              onChange={(event) =>
                                setEventFilter((previous) => {
                                  if (type === "meeting") {
                                    const otherFilters = previous.filter(
                                      (item) =>
                                        item !== "meeting" &&
                                        !MEETING_STATUS_FILTERS.includes(item),
                                    );
                                    return event.target.checked
                                      ? [...otherFilters, "meeting", ...MEETING_STATUS_FILTERS]
                                      : otherFilters;
                                  }

                                  return event.target.checked
                                    ? [...previous, type]
                                    : previous.filter((item) => item !== type);
                                })
                              }
                              sx={{
                                color: FILTER_COLORS[type],
                                "&.Mui-checked": {
                                  color: FILTER_COLORS[type],
                                },
                              }}
                            />
                          }
                          label={
                            <span className="text-sm capitalize">{type}</span>
                          }
                        />
                        <span
                          className="rounded-full px-2 py-1 text-xs font-semibold"
                          style={{
                            color: FILTER_COLORS[type],
                            backgroundColor: `${FILTER_COLORS[type]}18`,
                          }}
                        >
                          {filterCounts[type]}
                        </span>
                      </div>

                      {type === "meeting" && (
                        <div className="ml-6 mt-1 border-l-2 border-blue-100 pl-3">
                          <div className="mb-1 text-xs font-medium text-gray-500">
                            Filter by status
                          </div>
                          <FormGroup>
                            {MEETING_STATUS_FILTERS.map((status) => (
                              <div
                                key={status}
                                className="flex items-center justify-between pr-3"
                              >
                                <FormControlLabel
                                  sx={{ marginRight: 0 }}
                                  control={
                                    <Checkbox
                                      size="small"
                                      checked={eventFilter.includes(status)}
                                      onChange={(event) =>
                                        setEventFilter((previous) =>
                                          event.target.checked
                                            ? [...previous, status]
                                            : previous.filter(
                                                (item) => item !== status,
                                              ),
                                        )
                                      }
                                      sx={{
                                        color: getStatusColors(status).color,
                                        "&.Mui-checked": {
                                          color: getStatusColors(status).color,
                                        },
                                      }}
                                    />
                                  }
                                  label={
                                    <span className="text-sm capitalize">
                                      {status}
                                    </span>
                                  }
                                />
                                <span
                                  className="rounded-full px-2 py-1 text-xs font-semibold"
                                  style={{
                                    color: getStatusColors(status).color,
                                    backgroundColor:
                                      getStatusColors(status).backgroundColor,
                                  }}
                                >
                                  {filterCounts[status]}
                                </span>
                              </div>
                            ))}
                          </FormGroup>

                        </div>
                      )}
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
                      const type = normalize(event.extendedProps.type);
                      const colorKey =
                        type === "meeting"
                          ? getMeetingCalendarColorStatus(event.extendedProps)
                          : type;
                      const indicatorColor = type === "meeting"
                        ? getStatusColors(colorKey).color
                        : FILTER_COLORS[colorKey];
                      return (
                        <div
                          key={index}
                          className="flex gap-2 items-center mb-2"
                        >
                          <div
                            className="w-3 h-3 rounded-full mr-2"
                            style={{
                              backgroundColor: indicatorColor,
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
                    <span>No events today.</span>
                  )}
                </div>
              </FormSection>
            </div>
            <FormSection
              title="Calendar"
              icon={MdCalendarMonth}
              className="meeting-calendar-card"
              bodyClassName="relative !block !p-3"
            >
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
                    setCalendarRange(
                      getMonthRange(dayjs(dateInfo.view.calendar.getDate())),
                    )
                  }
                  events={visibleEvents}
                />
              </div>
            </FormSection>
          </div>

          <CommonManageModal
            open={isDrawerOpen}
            onClose={closeDrawer}
            mode="view"
            title={`${
              selectedEvent?.extendedProps?.type
                ? String(selectedEvent.extendedProps.type)
                    .charAt(0)
                    .toUpperCase() +
                  String(selectedEvent.extendedProps.type).slice(1).toLowerCase()
                : "Calendar"
            } Details`}
            headerIcon={MdOutlineEventNote}
            viewHeightClass="h-auto max-h-[86vh]"
            viewWidthClass="w-[min(94vw,650px)]"
          >
            {drawerMode === "view" && selectedEvent && (
              <div className="grid grid-cols-1 gap-4">
                <FormSection
                  title={
                    normalize(selectedEvent.extendedProps?.type) === "meeting"
                      ? "Basic Information"
                      : `${
                          String(selectedEvent.extendedProps?.type || "Event")
                            .charAt(0)
                            .toUpperCase() +
                          String(selectedEvent.extendedProps?.type || "Event")
                            .slice(1)
                            .toLowerCase()
                        } Information`
                  }
                  icon={MdOutlineEventNote}
                  bodyClassName="!flex !flex-col !gap-3 !p-4"
                  fullWidth
                >
                  <DetalisFormatted
                    title="Title"
                    detail={selectedEvent.title || "N/A"}
                  />
                  {selectedEvent.extendedProps?.agenda && (
                    <DetalisFormatted
                      title="Agenda"
                      detail={selectedEvent.extendedProps.agenda}
                      detailClassName="min-w-0 !block !whitespace-normal break-words"
                    />
                  )}
                  <DetalisFormatted
                    title="Date"
                    detail={
                      normalize(selectedEvent.extendedProps?.type) === "meeting"
                        ? formatMeetingDateRange(selectedEvent.extendedProps)
                        : formatMeetingDateRange({
                            startDate: selectedEvent.start,
                            endDate:
                              selectedEvent.allDay && selectedEvent.end
                                ? dayjs(selectedEvent.end).subtract(1, "day")
                                : selectedEvent.end || selectedEvent.start,
                          })
                    }
                  />
                  {selectedEvent.extendedProps?.startTime && (
                    <MeetingTimeDetails
                      startTime={selectedEvent.start}
                      endTime={selectedEvent.extendedProps.endTime}
                      extendTime={selectedEvent.extendedProps.extendTime}
                      duration={selectedEvent.extendedProps.duration}
                      bookingSlots={selectedEvent.extendedProps.bookingSlots}
                    />
                  )}
                  {selectedEvent.extendedProps?.meetingStatus && (
                    <DetalisFormatted
                      title="Status"
                      detail={getMeetingDisplayStatus(selectedEvent.extendedProps)}
                    />
                  )}
                  {(selectedEvent.extendedProps?.client ||
                    selectedEvent.extendedProps?.externalClient) && (
                    <DetalisFormatted
                      title="Company"
                      detail={getDisplayName(
                        selectedEvent.extendedProps.client ||
                          selectedEvent.extendedProps.externalClient,
                      )}
                    />
                  )}
                  {selectedEvent.extendedProps?.description && (
                    <DetalisFormatted
                      title="Description"
                      detail={selectedEvent.extendedProps.description}
                    />
                  )}
                </FormSection>

                {normalize(selectedEvent.extendedProps?.type) === "meeting" && (
                  <>
                    <FormSection
                      title="People Involved"
                      icon={MdOutlineGroups}
                      bodyClassName="!flex !flex-col !gap-3 !p-4"
                      fullWidth
                    >
                      {selectedEvent.extendedProps?.participants?.length > 0 && (
                        <DetalisFormatted
                          title="Participants"
                          detail={selectedEvent.extendedProps.participants.join(", ")}
                          detailClassName="min-w-0 !block !whitespace-normal break-words"
                        />
                      )}
                      {selectedEvent.extendedProps?.bookedBy && (
                        <DetalisFormatted
                          title="Booked By"
                          detail={getDisplayName(
                            selectedEvent.extendedProps.bookedBy,
                          )}
                        />
                      )}
                      {selectedEvent.extendedProps?.receptionist && (
                        <DetalisFormatted
                          title="Receptionist"
                          detail={getDisplayName(
                            selectedEvent.extendedProps.receptionist,
                          )}
                        />
                      )}
                      {selectedEvent.extendedProps?.department && (
                        <DetalisFormatted
                          title="Department"
                          detail={selectedEvent.extendedProps.department
                            .map((item) => item.name)
                            .filter(Boolean)
                            .join(", ")}
                        />
                      )}
                    </FormSection>

                    <FormSection
                      title="Venue Details"
                      icon={MdOutlineBusinessCenter}
                      bodyClassName="!flex !flex-col !gap-3 !p-4"
                      fullWidth
                    >
                      {selectedEvent.extendedProps?.roomName && (
                        <DetalisFormatted
                          title="Room"
                          detail={selectedEvent.extendedProps.roomName}
                        />
                      )}
                      {selectedEvent.extendedProps?.location?.unitNo &&
                        selectedEvent.extendedProps?.location?.unitName && (
                          <DetalisFormatted
                            title="Location"
                            detail={`${selectedEvent.extendedProps.location.unitNo} (${selectedEvent.extendedProps.location.unitName})`}
                          />
                        )}
                      {selectedEvent.extendedProps?.location?.building
                        ?.buildingName && (
                        <DetalisFormatted
                          title="Building"
                          detail={
                            selectedEvent.extendedProps.location.building
                              .buildingName
                          }
                        />
                      )}
                      {selectedEvent.extendedProps?.housekeepingStatus && (
                        <DetalisFormatted
                          title="Housekeeping Status"
                          detail={selectedEvent.extendedProps.housekeepingStatus}
                        />
                      )}
                    </FormSection>
                  </>
                )}
              </div>
            )}
          </CommonManageModal>
          </>
      ) : (
          <div className="flex min-h-[560px] items-center justify-center">
            <CircularProgress color="#1E3D73" size={36} />
          </div>
      )}
      </PageFrame>
    </div>
  );
};

export default Calender;
