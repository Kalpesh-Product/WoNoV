import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  useLocation,
  useNavigate,
  useParams,
  useSearchParams,
} from "react-router-dom";
import MuiModal from "../../components/MuiModal";
import { IoMdClose } from "react-icons/io";
import { useForm, Controller } from "react-hook-form";
import {
  Autocomplete,
  Checkbox,
  Chip,
  CircularProgress,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  TextField,
} from "@mui/material";
import {
  DatePicker,
  LocalizationProvider,
  TimePicker,
} from "@mui/x-date-pickers";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import PrimaryButton from "../../components/PrimaryButton";
import dayjs from "dayjs";
import { toast } from "sonner";
import { useMutation, useQuery } from "@tanstack/react-query";
import useAxiosPrivate from "../../hooks/useAxiosPrivate";
import { queryClient } from "../../main";
import humanDate from "../../utils/humanDateForamt";
import useAuth from "../../hooks/useAuth";
import { useFieldArray } from "react-hook-form";
import { isAlphanumeric, noOnlyWhitespace } from "../../utils/validators";
import { inrFormat } from "../../utils/currencyFormat";
import MeetingDateSelector from "./MeetingDateSelector";
import { bookedSlotsForDay, dateKeysInRange } from "./meetingBookingDates";
import { FormLayout, FormSection } from "../../components/Forms/FormLayout";
import {
  MdAccessTime,
  MdBlock,
  MdCalendarMonth,
  MdCheckCircleOutline,
  MdChevronLeft,
  MdChevronRight,
  MdCurrencyRupee,
  MdOutlineChair,
  MdOutlineEventNote,
  MdOutlineInfo,
  MdOutlineLayers,
  MdOutlineLocationOn,
  MdOutlineMeetingRoom,
  MdLightMode,
  MdOutlineDesktopWindows,
  MdWifi,
} from "react-icons/md";
import { LuRotateCcw, LuSend } from "react-icons/lu";

const BookingSummaryRow = ({ icon: Icon, label, value }) => (
  <div className="flex min-w-0 items-center gap-2">
    <Icon className="shrink-0 text-[#1E3D73]" size={15} />
    <span className="text-[0.78rem] leading-5 text-[#5b6878]">{label} :</span>
    <span className="truncate text-[0.78rem] font-pmedium leading-5 text-[#1E3D73]">
      {value}
    </span>
  </div>
);

const MeetingFormLayout = ({ calendarRoute = "/app/meetings/calendar" }) => {
  const { auth } = useAuth();
  const BIZNEST_COMPANY_ID = "6799f0cd6a01edbe1bc3fcea";
  const [open, setOpen] = useState(false);
  const [searchParams] = useSearchParams();
  const locationName = searchParams.get("location") || "";
  const meetingRoomName = searchParams.get("meetingRoom") || "";
  const locationState = useLocation();
  const meetingRoomId = locationState.state?.meetingRoomId || "";
  const repeatMeetingClient = locationState.state?.repeatMeetingClient;
  const { perHourCredit = 0, perHourPrice = 0, seats = 0 } =
    locationState.state || {};
  const [events, setEvents] = useState([]);
  const [customDates, setCustomDates] = useState(false);
  const [bookingPeriod, setBookingPeriod] = useState("Day");
  const [selectedDateKeys, setSelectedDateKeys] = useState([]);
  const [currentTime, setCurrentTime] = useState(() => dayjs());
  const [scheduleDate, setScheduleDate] = useState(() => dayjs().startOf("day"));
  const [scheduleView, setScheduleView] = useState("Day");
  const scheduleSlotScrollRef = useRef(null);
  const axios = useAxiosPrivate();
  const navigate = useNavigate();
  let showExternalType = false;

  const roles = auth.user.role.map((role) => role.roleTitle);
  const isTechManager =
    roles.includes("Tech Admin") || roles.includes("IT Admin");
  const isTechEmployee =
    roles.includes("Tech Employee") || roles.includes("IT Employee");

  const canBypassMeetingAvailability = useMemo(
    () =>
      // Administration
      roles.includes("Administration Admin") ||
      roles.includes("Administration Employee") ||
      // Tech & IT
      roles.includes("Tech Admin") ||
      roles.includes("Tech Employee") ||
      roles.includes("IT Admin") ||
      roles.includes("IT Employee") ||
      // Finance
      roles.includes("Finance Admin") ||
      roles.includes("Finance Employee") ||
      // Sales
      roles.includes("Sales Admin") ||
      roles.includes("Sales Employee") ||
      // HR
      roles.includes("HR Admin") ||
      roles.includes("HR Employee") ||
      // Marketing
      roles.includes("Marketing Admin") ||
      roles.includes("Marketing Employee") ||
      // Maintenance
      roles.includes("Maintenance Admin") ||
      roles.includes("Maintenance Employee") ||
      // Cafe
      roles.includes("Cafe Admin") ||
      roles.includes("Cafe Employee") ||
      // Global Admins
      roles.includes("Super Admin") ||
      roles.includes("Master Admin"),
    [roles],
  );

  if (
    roles.includes("Master Admin") ||
    roles.includes("Super Admin") ||
    roles.includes("Administration Admin") ||
    roles.includes("Administration Employee")
  ) {
    showExternalType = true;
  }

  // Inside your component, add this state
  const [participantCount, setParticipantCount] = useState(1);

  const {
    control,
    handleSubmit,
    reset,
    setValue,
    watch,
    getValues,
    formState: { errors },
  } = useForm({
    defaultValues: {
      meetingType: "Internal",
      building: "",
      location: "",
      meetingRoom: meetingRoomId,
      startDate: dayjs().startOf("day"),
      endDate: dayjs().startOf("day"),
      startTime: null, // Watch startTime dynamically
      endTime: null,
      subject: "",
      agenda: "",
      internalBooked: auth.user?._id,
      internalParticipants: [],
      externalParticipants: [],
      manualExternalParticipants: [],
    },
    mode: "onChange",
  });
  const { fields, append } = useFieldArray({
    control,
    name: "manualExternalParticipants",
  });

  const handleResetForm = () => {
    reset();
    setSelectedDateKeys([]);
    setCustomDates(false);
    setBookingPeriod("Day");
  };

  const isReceptionist = auth.user?.role?.some((item) =>
    item.roleTitle.startsWith("Administration"),
  );
  const monthlyBookingUserIds = [
    "67b83885daad0f7bab2f18a9",
    "6961fcd737afa664ab215d0a",
  ];
  const canUseMonthlyBooking =
    isReceptionist ||
    roles.includes("Tech Admin") ||
    monthlyBookingUserIds.includes(String(auth.user?._id || "")) ||
    auth.user?.departments?.some(
      (department) =>
        String(department?.name || "")
          .trim()
          .toLowerCase() === "administration",
    );

  // useEffect(() => {
  //   if (!isReceptionist) {
  //     setValue("company", "6799f0cd6a01edbe1bc3fcea");
  //   }
  // }, [isReceptionist, setValue]);

  const meetingType = watch("meetingType");
  const selectedMeetingRoomId = watch("meetingRoom");
  const startDate = watch("startDate"); // Watch startDate
  const endDate = watch("endDate"); // Watch endDate
  const startTime = watch("startTime");
  const endTime = watch("endTime");
  const rangeDateKeys = useMemo(
    () => dateKeysInRange(startDate, endDate),
    [startDate, endDate],
  );
  const bookingDateKeys = customDates ? selectedDateKeys : rangeDateKeys;
  const company = watch("company");
  const isBizNest = company === BIZNEST_COMPANY_ID;
  const externalCompany = watch("externalCompany");
  const bookedBy = watch("bookedBy");

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTime(dayjs());
    }, 60 * 1000);

    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (meetingType !== "External") return;

    setValue("externalParticipants", [], { shouldDirty: true });
  }, [externalCompany, meetingType, setValue]);

  const isSameDaySelection = useMemo(
    () =>
      startDate && endDate && dayjs(startDate).isSame(dayjs(endDate), "day"),
    [endDate, startDate],
  );

  useEffect(() => {
    if (!isReceptionist) return;

    setValue("bookedBy", "");
    setValue("internalParticipants", []);
  }, [company, isReceptionist, setValue]);

  // useEffect(() => {
  //   if (!isReceptionist) {
  //     setValue("company", BIZNEST_COMPANY_ID);
  //   }
  // }, [isReceptionist, setValue]);

  const [shouldFetchParticipants, setShouldFetchParticipants] = useState(false);
  const buildDateTime = (dateValue, timeValue) => {
    if (!dateValue || !timeValue) return null;

    const date = dayjs(dateValue);
    const time = dayjs(timeValue);

    return date
      .hour(time.hour())
      .minute(time.minute())
      .second(time.second())
      .millisecond(time.millisecond());
  };

  const startDateTime = useMemo(
    () => buildDateTime(startDate, startTime),
    [startDate, startTime],
  );

  const endDateTime = useMemo(
    () => buildDateTime(endDate, endTime),
    [endDate, endTime],
  );

  const shouldCheckAvailability =
    !!startDateTime &&
    !!endDateTime &&
    shouldFetchParticipants &&
    bookingDateKeys.length === 1;
  //-------------------------------API-------------------------------//
  const { data: meetingRooms = [] } = useQuery({
    queryKey: ["meetingRooms"],
    queryFn: async () => {
      const response = await axios.get("/api/meetings/get-rooms");
      return response.data || [];
    },
  });

  const activeMeetingRooms = useMemo(
    () => meetingRooms.filter((room) => room?.isActive),
    [meetingRooms],
  );

  const selectedMeetingRoom = useMemo(
    () =>
      activeMeetingRooms.find(
        (room) => String(room?._id) === String(selectedMeetingRoomId),
      ),
    [activeMeetingRooms, selectedMeetingRoomId],
  );

  useEffect(() => {
    if (!meetingRoomId || !activeMeetingRooms.length) return;

    const initialRoom = activeMeetingRooms.find(
      (room) => String(room?._id) === String(meetingRoomId),
    );
    if (!initialRoom) return;

    setValue("meetingRoom", initialRoom._id);
    setValue("building", initialRoom?.location?.building?._id || "");
    setValue("location", initialRoom?.location?._id || "");
  }, [activeMeetingRooms, meetingRoomId, setValue]);

  const displayedLocationName =
    selectedMeetingRoom?.location?.building?.buildingName || locationName;
  const displayedMeetingRoomName =
    selectedMeetingRoom?.name ||
    (selectedMeetingRoomId === meetingRoomId ? meetingRoomName : "");
  const displayedSeatCount =
    selectedMeetingRoomId === meetingRoomId
      ? (selectedMeetingRoom?.seats ?? seats)
      : (selectedMeetingRoom?.seats ?? 0);
  const displayedMeetingRoomSummary = displayedMeetingRoomName
    ? `${displayedMeetingRoomName}${
        displayedSeatCount ? ` (${displayedSeatCount}-Seater)` : ""
      }`
    : "N/A";
  const scheduleHeadingText = `Schedule Meeting in ${displayedLocationName}${
    displayedMeetingRoomName ? `-${displayedMeetingRoomName}` : ""
  }`;
  const displayedUnitName = selectedMeetingRoom?.location
    ? [
        selectedMeetingRoom.location.unitNo,
        selectedMeetingRoom.location.unitName
          ? `(${selectedMeetingRoom.location.unitName})`
          : "",
      ]
        .filter(Boolean)
        .join(" ") || displayedLocationName
    : displayedLocationName;
  const displayedPerHourCredit =
    selectedMeetingRoomId === meetingRoomId
      ? (selectedMeetingRoom?.perHourCredit ?? perHourCredit)
      : (selectedMeetingRoom?.perHourCredit ?? 0);
  const displayedPerHourPrice =
    selectedMeetingRoomId === meetingRoomId
      ? (selectedMeetingRoom?.perHourPrice ?? perHourPrice)
      : (selectedMeetingRoom?.perHourPrice ?? 0);
  const displayedRoomImage =
    selectedMeetingRoom?.images?.find((image) => image?.url)?.url ||
    selectedMeetingRoom?.image?.url ||
    "";
  const displayedRoomDescription =
    selectedMeetingRoom?.description || "Comfortable meeting space";
  const formattedRoomDescription = displayedRoomDescription
    ? `${displayedRoomDescription.charAt(0).toUpperCase()}${displayedRoomDescription.slice(1)}`
    : "Comfortable meeting space";

  const { data: clientsData = [], isPending: isClientsDataPending } = useQuery({
    queryKey: ["clientsData"],
    queryFn: async () => {
      try {
        const response = await axios.get("/api/sales/co-working-clients");
        const data = response.data.filter((item) => item.isActive);
        return data;
      } catch (error) {
        console.error("Error fetching clients data:", error);
      }
    },
  });

  const selectedClient = useMemo(
    () => clientsData.find((item) => item._id === company),
    [clientsData, company],
  );
  const wonoClient = useMemo(
    () =>
      clientsData.find((client) => {
        const names = [
          client?.clientName,
          client?.clientInvoiceName,
          client?.brandName,
        ];

        return names.some((name) =>
          ["WONO", "WONOCO PRIVATE LIMITED"].includes(
            String(name || "")
              .trim()
              .toUpperCase(),
          ),
        );
      }),
    [clientsData],
  );

  useEffect(() => {
    if (isReceptionist || isTechManager) return;

    if (isTechEmployee) {
      if (wonoClient?._id) {
        setValue("company", wonoClient._id);
      }
      return;
    }

    setValue("company", BIZNEST_COMPANY_ID);
  }, [
    isReceptionist,
    isTechEmployee,
    isTechManager,
    setValue,
    wonoClient?._id,
  ]);
  const selectedCreditMonth = useMemo(
    () => (startDate ? dayjs(startDate) : dayjs()),
    [startDate],
  );

  const getMonthlyRemainingCredit = (clientData, month) => {
    if (!clientData) return "-";

    const totalMonthlyCredit = Number(clientData?.totalMeetingCredits || 0);
    const monthHistory = clientData?.meetingCreditBalanceHistory?.find(
      (history) =>
        history?.monthStartDate &&
        dayjs(history.monthStartDate).isSame(month, "month"),
    );

    if (monthHistory) {
      return Number(monthHistory.remainingCredit || 0);
    }

    return totalMonthlyCredit;
  };

  const selectedCreditOwner =
    company === BIZNEST_COMPANY_ID ? auth.user?.company : selectedClient;

  const remainingMeetingCredits = useMemo(() => {
    if (!company) return "-";

    return getMonthlyRemainingCredit(selectedCreditOwner, selectedCreditMonth);
  }, [company, selectedCreditMonth, selectedCreditOwner]);
  //-------------------------------API-------------------------------//
  const usedMeetingCredits = useMemo(() => {
    if (meetingType !== "Internal" || !startTime || !endTime) {
      return 0;
    }

    const minutesPerDay =
      dayjs(endTime).hour() * 60 +
      dayjs(endTime).minute() -
      (dayjs(startTime).hour() * 60 + dayjs(startTime).minute());
    if (minutesPerDay <= 0) return 0;
    return Number(
      (
        (minutesPerDay / 60) *
        bookingDateKeys.length *
        Number(displayedPerHourCredit || 0)
      ).toFixed(2),
    );
  }, [
    displayedPerHourCredit,
    endTime,
    meetingType,
    startTime,
    bookingDateKeys,
  ]);

  const displayedRemainingCredits =
    remainingMeetingCredits === "-"
      ? "-"
      : Number(
          (Number(remainingMeetingCredits) - usedMeetingCredits).toFixed(2),
        );

  const isRemainingCreditsNegative = Number(displayedRemainingCredits) < 0;

  //-------------------------------API-------------------------------//
  const { data: employees = [], isLoading: isEmployeesLoading } = useQuery({
    queryKey: ["participants", company],
    queryFn: async () => {
      if (company === BIZNEST_COMPANY_ID) {
        const response = await axios.get("/api/users/fetch-users");
        return (
          response.data
            // .filter((user) => user._id !== auth.user?._id)
            .filter((u) => u.isActive === true)
        );
      } else {
        const [membersResponse, clientsResponse] = await Promise.all([
          axios.get("/api/sales/co-working-client-members", {
            params: { clientId: company, active: true },
          }),
          axios.get("/api/sales/co-working-clients"),
        ]);
        const selectedClient = (clientsResponse.data || []).find(
          (item) => String(item?._id) === String(company),
        );
        return (membersResponse.data || []).map((member) => ({
          ...member,
          clientName: selectedClient?.clientName || "Client",
        }));
      }
    },
    enabled: shouldFetchParticipants && !!company,
  });

  const {
    data: availableEmployees = [],
    isFetching: isAvailableEmployees,
    refetch: refetchAvailableEmployees,
  } = useQuery({
    queryKey: [
      "available-participants",
      company,
      startDateTime?.toISOString?.(),
      endDateTime?.toISOString?.(),
    ],
    queryFn: async () => {
      const response = await axios.get("/api/meetings/get-available-users", {
        params: {
          startTime: startDateTime.toISOString(),
          endTime: endDateTime.toISOString(),
        },
      });
      return response.data;
    },
    enabled: shouldCheckAvailability,
    staleTime: 0,
    refetchOnMount: "always",
    refetchOnWindowFocus: true,
  });

  useEffect(() => {
    if (!shouldCheckAvailability) return;
    refetchAvailableEmployees();
  }, [
    company,
    startDateTime,
    endDateTime,
    shouldCheckAvailability,
    refetchAvailableEmployees,
  ]);

  const availableEmployeeIds = useMemo(
    () => new Set(availableEmployees.map((user) => user._id)),
    [availableEmployees],
  );

  const participantOptions = shouldCheckAvailability
    ? employees.filter((user) => availableEmployeeIds.has(user._id))
    : employees;

  const { data: biznestEmployees = [] } = useQuery({
    queryKey: ["biznest-participants", company],
    queryFn: async () => {
      const response = await axios.get("/api/users/fetch-users");
      return (response.data || []).filter((user) => user.isActive === true);
    },
    enabled: shouldFetchParticipants && company === wonoClient?._id,
  });

  const internalParticipantOptions = useMemo(() => {
    if (company !== wonoClient?._id) {
      return participantOptions;
    }

    const nonTechEmployees = biznestEmployees.filter(
      (user) =>
        !user.departments?.some(
          (department) =>
            String(department?.name || "")
              .trim()
              .toLowerCase() === "tech",
        ),
    );
    const seen = new Set();
    return [...participantOptions, ...nonTechEmployees].filter((user) => {
      const key = String(user?.email || user?._id || "")
        .trim()
        .toLowerCase();
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  }, [biznestEmployees, company, participantOptions, wonoClient?._id]);

  const getInternalParticipantLabel = (user) => {
    const fullName = [user?.firstName, user?.lastName]
      .filter(Boolean)
      .join(" ")
      .trim();

    return (
      fullName ||
      String(user?.employeeName || user?.name || "").trim() ||
      "Unnamed"
    );
  };

  const bookedByOptions = useMemo(() => {
    if (!isBizNest) return participantOptions;

    return employees.filter(
      (user) =>
        !user?.role?.some((role) =>
          ["Tech Employee"].includes(String(role?.roleTitle || "").trim()),
        ),
    );
  }, [employees, isBizNest, participantOptions]);

  const { data: currentUserAvailability = [] } = useQuery({
    queryKey: [
      "current-user-availability",
      startDateTime?.toISOString?.(),
      endDateTime?.toISOString?.(),
    ],
    queryFn: async () => {
      const response = await axios.get("/api/meetings/get-available-users", {
        params: {
          startTime: startDateTime.toISOString(),
          endTime: endDateTime.toISOString(),
        },
      });
      return response.data;
    },
    enabled: !!startDateTime && !!endDateTime,
  });

  const isCurrentUserUnavailable = useMemo(() => {
    if (!startDate || !endDate) return false;
    if (!startTime || !endTime) return false;
    if (!auth?.user?._id) return false;
    if (canBypassMeetingAvailability) return false;
    if (!isSameDaySelection) return false;

    return !currentUserAvailability?.some(
      (user) => user._id === auth.user?._id,
    );
  }, [
    auth?.user?._id,
    canBypassMeetingAvailability,
    currentUserAvailability,
    endDate,
    endTime,
    isSameDaySelection,
    startDate,
    startTime,
  ]);

  const companyOptions = useMemo(() => {
    // Collect all unique client/company entries
    const opts = [];

    // Add BizNest first to ensure it's at the top if needed,
    // but check if it's already in clientsData to avoid duplicates
    const hasBizNestInClients = clientsData?.some(
      (c) => c._id === BIZNEST_COMPANY_ID,
    );

    if (!hasBizNestInClients) {
      opts.push({
        id: BIZNEST_COMPANY_ID,
        label: "BIZNest",
      });
    }

    if (clientsData?.length) {
      clientsData.forEach((client) => {
        opts.push({
          id: client._id,
          label: client.clientName || client.name || "Unnamed Client",
        });
      });
    }

    if (isTechManager) {
      return opts.filter(
        (option) =>
          option.id === BIZNEST_COMPANY_ID || option.id === wonoClient?._id,
      );
    }

    return opts;
  }, [clientsData, BIZNEST_COMPANY_ID, isTechManager, wonoClient?._id]);

  // useEffect(() => {
  //   if (isCurrentUserUnavailable) {
  //     toast.error(
  //       `You're already booked for another meeting in ${
  //         meetingRoomName || "this room"
  //       } during this time slot. Please pick a different time.`
  //     );
  //   }
  // }, [isCurrentUserUnavailable, meetingRoomName]);
  //-------------------------------API-------------------------------//

  // Prefill participants when "Booked by" already has a value
  useEffect(() => {
    if (meetingType !== "Internal") return;

    const selectedId = bookedBy;
    if (!selectedId) return;

    const selectedParticipants = getValues("internalParticipants") || [];
    if (!selectedParticipants.includes(selectedId)) {
      setValue("internalParticipants", [...selectedParticipants, selectedId], {
        shouldDirty: false,
      });
    }
  }, [bookedBy, getValues, meetingType, setValue]);

  //--------------Handling Date internally----------------//
  const handleDateClick = (arg) => {
    if (!arg.start) return;

    const selectedDate = dayjs(arg.start).startOf("day");
    const startTime = dayjs(arg.start);
    const endTime = dayjs(arg.start).add(30, "minute");

    setValue("startDate", selectedDate, { shouldDirty: true });
    setValue("endDate", selectedDate, { shouldDirty: true });
    setValue("startTime", dayjs(startTime), { shouldDirty: true });
    setValue("endTime", dayjs(endTime), { shouldDirty: true });
    setCustomDates(false);
    setSelectedDateKeys([]);
    setBookingPeriod("Day");

    setOpen(true);
  };
  //--------------Handling Date internally----------------//

  //-------------------------------API-------------------------------//

  const { data: checkAvailability = [], isPending: isCheckingAvailability } =
    useQuery({
      queryKey: ["checkAvailability", selectedMeetingRoomId],
      queryFn: async () => {
        const response = await axios.get(
          `/api/meetings/get-room-meetings/${selectedMeetingRoomId}`,
        );
        return response.data;
      },
      onError: (error) => {
        toast.error("Error checking meeting room availability");
      },
      enabled: !!selectedMeetingRoomId,
      refetchOnWindowFocus: true,
      refetchInterval: 30000,
    });
  const conflictingDateKeys = useMemo(() => {
    if (!startTime || !endTime) return [];
    return bookingDateKeys.filter((key) => {
      const start = dayjs(key)
        .hour(dayjs(startTime).hour())
        .minute(dayjs(startTime).minute())
        .second(0)
        .millisecond(0);
      const end = dayjs(key)
        .hour(dayjs(endTime).hour())
        .minute(dayjs(endTime).minute())
        .second(0)
        .millisecond(0);
      return bookedSlotsForDay(key, checkAvailability).some(
        (slot) => start.isBefore(slot.end) && end.isAfter(slot.start),
      );
    });
  }, [bookingDateKeys, checkAvailability, endTime, startTime]);
  //-------------------------------API-------------------------------//

  // Transform data inside useEffect

  const transformEvents = (bookings) => {
    if (!Array.isArray(bookings)) return;

    // const formattedEvents = bookings.map((booking) => ({
    const activeBookings = bookings.filter((booking) => {
      const bookingStatus = booking?.meetingStatus || booking?.status || "";
      return bookingStatus.toLowerCase() !== "cancelled";
    });

    const formattedEvents = activeBookings.flatMap((booking) => {
      const bookingSlots = booking.bookingSlots?.length
        ? booking.bookingSlots
        : [booking];

      return bookingSlots.map((slot, index) => {
        const slotEnd = new Date(slot.endTime);
        const extendedEnd = booking.extendTime
          ? new Date(booking.extendTime)
          : null;
        const isLastSlot = index === bookingSlots.length - 1;
        const effectiveEnd =
          isLastSlot && extendedEnd && extendedEnd > slotEnd
            ? extendedEnd
            : slotEnd;

        return {
          id: `${booking._id}-${index}`,
          title:
            booking.subject || booking.title || booking.agenda || "Booked",
          start: new Date(slot.startTime),
          end: effectiveEnd,
          backgroundColor: "#d3d3d3",
          borderColor: "#a9a9a9",
          textColor: "#555",
          editable: false,
        };
      });
    });

    setEvents(formattedEvents);
  };

  useEffect(() => {
    transformEvents(checkAvailability);
  }, [checkAvailability]); // ✅ Now using checkAvailability directly
  const scheduleSlots = useMemo(
    () =>
      Array.from({ length: 48 }, (_, index) => {
        const start = scheduleDate
          .startOf("day")
          .add(index * 30, "minute");
        const end = start.add(30, "minute");
        const isBooked = events.some((event) => {
          const eventStart = dayjs(event.start);
          const eventEnd = dayjs(event.end);
          return start.isBefore(eventEnd) && end.isAfter(eventStart);
        });
        const isBeforeBookingStart =
          start.isSame(currentTime, "day") &&
          (start.hour() < 9 || (start.hour() === 9 && start.minute() < 30));
        const isCurrentSlot =
          start.isSame(currentTime, "day") &&
          currentTime.isAfter(start) &&
          currentTime.isBefore(end);
        const isPastSlot = end.isBefore(currentTime) || end.isSame(currentTime);
        const elapsedPercent = isCurrentSlot
          ? Math.min(
              100,
              Math.max(0, (currentTime.diff(start, "minute", true) / 30) * 100),
            )
          : 0;

        const baseStatus = isBeforeBookingStart || isPastSlot
          ? "unavailable"
          : isCurrentSlot
            ? "partial"
            : "available";

        return {
          start,
          end,
          elapsedPercent,
          baseStatus,
          status: isBooked ? "booked" : baseStatus,
        };
      }),
    [currentTime, events, scheduleDate],
  );

  const scheduleBookedBars = useMemo(() => {
    const dayStart = scheduleDate.startOf("day");
    const dayEnd = dayStart.add(1, "day");
    const roomColumnWidth = 64;
    const pixelsPerMinute = 3;

    return events
      .filter((event) => {
        const eventStart = dayjs(event.start);
        const eventEnd = dayjs(event.end);
        return eventStart.isBefore(dayEnd) && eventEnd.isAfter(dayStart);
      })
      .map((event) => {
        const eventStart = dayjs(event.start).isBefore(dayStart)
          ? dayStart
          : dayjs(event.start);
        const eventEnd = dayjs(event.end).isAfter(dayEnd)
          ? dayEnd
          : dayjs(event.end);
        const startMinute = eventStart.diff(dayStart, "minute", true);
        const durationMinutes = Math.max(
          1,
          eventEnd.diff(eventStart, "minute", true),
        );

        return {
          ...event,
          displayStart: eventStart,
          displayEnd: eventEnd,
          left: roomColumnWidth + startMinute * pixelsPerMinute,
          width: durationMinutes * pixelsPerMinute,
        };
      });
  }, [events, scheduleDate]);

  const scheduleWeekDates = useMemo(() => {
    const daysSinceMonday = (scheduleDate.day() + 6) % 7;
    const monday = scheduleDate.subtract(daysSinceMonday, "day");
    return Array.from({ length: 7 }, (_, index) => monday.add(index, "day"));
  }, [scheduleDate]);

  const scheduleDateLabel =
    scheduleView === "Week"
      ? `${scheduleWeekDates[0].format("D MMM")} - ${scheduleWeekDates[6].format("D MMM YYYY")}`
      : scheduleDate.format("ddd, MMMM D, YYYY");
  const selectedWeekDateIndex = Math.max(
    0,
    scheduleWeekDates.findIndex((date) => date.isSame(scheduleDate, "day")),
  );
  const canNavigateToPreviousDate =
    scheduleView === "Week"
      ? scheduleWeekDates[0].isAfter(currentTime, "day")
      : scheduleDate.isAfter(currentTime, "day");

  useEffect(() => {
    const scrollContainer = scheduleSlotScrollRef.current;
    if (!scrollContainer || isCheckingAvailability) return;

    const focusTime = scheduleDate.isSame(currentTime, "day")
      ? currentTime.add(30 - (currentTime.minute() % 30), "minute")
      : scheduleDate.hour(9);
    const slotIndex = focusTime.hour() * 2 + Math.floor(focusTime.minute() / 30);
    const slotWidth = 90;
    const roomColumnWidth = 64;
    const centeredPosition =
      roomColumnWidth + slotIndex * slotWidth - scrollContainer.clientWidth / 2;

    scrollContainer.scrollTo({
      left: Math.max(0, centeredPosition),
      behavior: "smooth",
    });
  }, [currentTime, isCheckingAvailability, scheduleDate]);

  //-------------------------------API POST-------------------------------//
  const { mutate: createMeeting, isPending: isCreateMeeting } = useMutation({
    mutationKey: ["createMeeting"],
    mutationFn: async (data) => {
      const normalizeText = (value) =>
        String(value || "")
          .trim()
          .toLowerCase();

      const currentUserEmail = normalizeText(auth.user?.email);
      const currentUserFullName = normalizeText(
        [auth.user?.firstName, auth.user?.lastName].filter(Boolean).join(" "),
      );
      const currentUserPhone = normalizeText(
        auth.user?.phone || auth.user?.mobileNo || auth.user?.mobileNumber,
      );

      const findCurrentClientMember = (members = []) =>
        members.find((member) => {
          const memberEmail = normalizeText(member?.email);
          const memberName = normalizeText(
            member?.employeeName || member?.name,
          );
          const memberPhone = normalizeText(
            member?.mobileNo || member?.phoneNumber || member?.phone,
          );

          return (
            (currentUserEmail && memberEmail === currentUserEmail) ||
            (currentUserFullName && memberName === currentUserFullName) ||
            (currentUserPhone && memberPhone === currentUserPhone)
          );
        });

      const isClientBooking =
        data.meetingType === "Internal" &&
        String(data.company || "") !== BIZNEST_COMPANY_ID;
      const currentUserId = auth?.user?._id;
      const selectedBookingUserId =
        data.bookedBy || data.internalBooked || currentUserId;
      let clientBookedById = null;

      if (isClientBooking) {
        clientBookedById = data.bookedBy || null;

        if (!clientBookedById) {
          // Fall back to the current user's coworking profile when no explicit booker is selected.
          const membersResponse = await axios.get(
            "/api/sales/co-working-client-members",
            {
              params: { clientId: data.company, active: true },
            },
          );
          const currentClientMember = findCurrentClientMember(
            membersResponse.data || [],
          );

          clientBookedById = currentClientMember?._id || null;
        }
      }

      if (!isClientBooking && !selectedBookingUserId) {
        const membersResponse = await axios.get(
          "/api/sales/co-working-client-members",
          {
            params: { clientId: data.company, active: true },
          },
        );
        const currentClientMember = findCurrentClientMember(
          membersResponse.data || [],
        );

        // Internal users can book meetings for WONO/client companies too.
        // Only attach clientBookedBy when the current user actually has a matching client-member profile.
        if (currentClientMember?._id)
          clientBookedById = currentClientMember._id;
      }

      const internalParticipants = Array.from(
        new Set(
          [
            ...(Array.isArray(data.internalParticipants)
              ? data.internalParticipants
              : []),
          ]
            .filter(Boolean)
            .map((id) => String(id)),
        ),
      );

      const slots = data.bookingDateKeys.map((key) => {
        const day = dayjs(key).startOf("day");
        return {
          date: key,
          startDate: day.toISOString(),
          startTime: day
            .hour(dayjs(data.startTime).hour())
            .minute(dayjs(data.startTime).minute())
            .toISOString(),
          endTime: day
            .hour(dayjs(data.endTime).hour())
            .minute(dayjs(data.endTime).minute())
            .toISOString(),
        };
      });
      const bookingPayload = {
        bookedRoom: data.meetingRoom,
        meetingType: data.meetingType,
        startDate: slots[0].startDate,
        endDate: slots[0].startDate,
        startTime: slots[0].startTime,
        endTime: slots[0].endTime,
        client: data.company,
        subject: data.subject,
        agenda: data.agenda,
        internalParticipants,
        // bookedBy: data.bookedBy || data.internalBooked,
        bookedBy: isClientBooking ? null : selectedBookingUserId,
        ...(isClientBooking && clientBookedById
          ? { clientBookedBy: clientBookedById }
          : {}),
        // ...(data.meetingType === "Internal" &&
        // data.company !== BIZNEST_COMPANY_ID
        //   ? { clientBookedBy: bookingUserId }
        //   : { bookedBy: bookingUserId }),
        externalParticipants: data.externalParticipants,
        externalCompany: data.externalCompany,
      };
      if (slots.length > 1) {
        await axios.post("/api/meetings/create-meeting-dates", {
          ...bookingPayload,
          slots,
        });
      } else {
        await axios.post("/api/meetings/create-meeting", bookingPayload);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["meetings"] });
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
      toast.success("Meeting booked successfully");
      setOpen(false);
      navigate(calendarRoute);
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || error.message || "ERROR");
    },
  });
  //-------------------------------API POST-------------------------------//

  //-------------------------------API vISITORS-------------------------------//

  const {
    data: externalUsers = [],
    isLoading: externalUsersLoading,
    error: externalUsersError,
  } = useQuery({
    queryKey: ["visitors"],
    queryFn: async () => {
      const response = await axios.get("/api/visitors/fetch-visitors", {
        params: {
          visitorFlag: "Client",
          searchContext: "external-meeting-booking",
        },
      });

      return response.data;
    },
  });

  const externalCompanyMembers = useMemo(() => {
    if (!externalCompany) return [];
    const selectedVisitor = externalUsers.find(
      (v) => v._id === externalCompany,
    );
    if (!selectedVisitor || selectedVisitor.visitorFlag !== "Client") return [];

    return [selectedVisitor];
  }, [externalCompany, externalUsers]);

  const externalCompanyOptions = useMemo(() => {
    return externalUsers
      .filter((item) => item.visitorFlag === "Client")
      .map((item) => ({
        id: item._id,
        label: item.registeredClientCompany || "Unnamed Company",
      }));
  }, [externalUsers]);

  useEffect(() => {
    if (!repeatMeetingClient?.visitorId) return;

    const selectedVisitor = externalUsers.find(
      (visitor) => visitor._id === repeatMeetingClient.visitorId,
    );
    if (!selectedVisitor) return;

    setValue("meetingType", "External");
    setValue("externalCompany", selectedVisitor._id);
    setValue("bookedBy", selectedVisitor._id);
    setValue("externalParticipants", [
      {
        name:
          `${selectedVisitor.firstName || ""} ${selectedVisitor.lastName || ""}`.trim() ||
          repeatMeetingClient.visitorName ||
          "External client",
        mobileNumber:
          selectedVisitor.mobileNumber ||
          selectedVisitor.phoneNumber ||
          repeatMeetingClient.phoneNumber ||
          "",
      },
    ]);
  }, [externalUsers, repeatMeetingClient, setValue]);

  //-------------------------------API vISITORS-------------------------------//

  const onSubmit = (data) => {
    const { manualExternalParticipants, ...restData } = data;
    const combinedExternalParticipants = [
      ...(data.externalParticipants || []),
      ...(manualExternalParticipants || []),
    ];

    if (!bookingDateKeys.length) {
      toast.error("Select at least one meeting date.");
      return;
    }
    if (bookingDateKeys.length > 100) {
      toast.error("Select no more than 100 dates per booking.");
      return;
    }
    if (conflictingDateKeys.length) {
      toast.error(
        `Room already booked on ${conflictingDateKeys.map((key) => dayjs(key).format("DD MMM")).join(", ")}.`,
      );
      return;
    }
    createMeeting({
      ...restData,
      bookingDateKeys,
      externalParticipants: combinedExternalParticipants,
    });
  };

  const addParticipant = () => {
    setParticipantCount((prev) => prev + 1);
  };
  return (
    <div className="space-y-4 p-4">
      <div className="grid grid-cols-1 items-stretch gap-4 xl:grid-cols-[auto_minmax(280px,1fr)_auto]">
        <div className="min-h-[78px] w-fit max-w-full rounded-xl border border-[#d7e0f0] bg-white px-4 py-3 shadow-[0_3px_14px_rgba(30,61,115,0.07)]">
          <h2 className="text-xl font-pmedium text-[#0A2472]">
            {displayedMeetingRoomName || "Meeting Room"}
          </h2>
          <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-[#1E3D73]">
            <span>{displayedLocationName || "N/A"}</span>
            <span aria-hidden="true">|</span>
            <span>{displayedUnitName || "N/A"}</span>
          </div>
        </div>
        <section className="flex min-h-[78px] items-center justify-center overflow-hidden rounded-xl border border-[#d7e0f0] bg-white px-4 py-3 shadow-[0_3px_14px_rgba(30,61,115,0.07)]">
          <div className="meeting-heading-content flex w-full min-w-0 items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#0A2472] text-white shadow-[0_4px_10px_rgba(10,36,114,0.22)]">
              <MdCalendarMonth size={22} aria-hidden="true" />
            </span>
            <h1 className="meeting-heading-marquee min-w-0 flex-1 overflow-hidden text-lg font-pmedium uppercase leading-tight text-[#0A2472] xl:text-base min-[1900px]:text-xl">
              <span className="meeting-heading-track">
                <span className="whitespace-nowrap">{scheduleHeadingText}</span>
                <span className="whitespace-nowrap" aria-hidden="true">
                  {scheduleHeadingText}
                </span>
              </span>
            </h1>
          </div>
        </section>
        <div className="flex min-h-[78px] flex-wrap items-center gap-3 rounded-xl border border-[#d7e0f0] bg-white px-3 py-2 shadow-[0_3px_14px_rgba(30,61,115,0.07)]">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              aria-label={scheduleView === "Week" ? "Previous week" : "Previous day"}
              aria-disabled={!canNavigateToPreviousDate}
              title={
                canNavigateToPreviousDate
                  ? scheduleView === "Week"
                    ? "Previous week"
                    : "Previous day"
                  : "Past dates are not available"
              }
              onClick={() => {
                if (!canNavigateToPreviousDate) return;
                setScheduleDate((date) =>
                  date.subtract(scheduleView === "Week" ? 7 : 1, "day"),
                );
              }}
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#e2e8f0] bg-white text-[#0A2472] shadow-[0_3px_10px_rgba(30,61,115,0.1)] transition-colors ${
                canNavigateToPreviousDate
                  ? "hover:bg-[#edf3ff]"
                  : "cursor-not-allowed hover:border-red-200 hover:bg-red-50 hover:text-red-500"
              }`}
            >
              <MdChevronLeft size={22} />
            </button>
            <div className="flex h-10 min-w-[176px] items-center justify-center gap-2 rounded-xl border border-[#d7e0f0] bg-[#f8faff] px-4 text-[#0A2472] shadow-[0_3px_12px_rgba(30,61,115,0.09)]">
              <MdCalendarMonth size={18} />
              <span className="whitespace-nowrap text-center text-sm font-pmedium">
                {scheduleDateLabel}
              </span>
            </div>
            <button
              type="button"
              aria-label={scheduleView === "Week" ? "Next week" : "Next day"}
              onClick={() =>
                setScheduleDate((date) =>
                  date.add(scheduleView === "Week" ? 7 : 1, "day"),
                )
              }
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#e2e8f0] bg-white text-[#0A2472] shadow-[0_3px_10px_rgba(30,61,115,0.1)] transition-colors hover:bg-[#edf3ff]"
            >
              <MdChevronRight size={22} />
            </button>
          </div>
          <div className="flex h-10 overflow-hidden rounded-xl border border-[#d7e0f0] bg-white p-0.5 shadow-[0_3px_12px_rgba(30,61,115,0.09)]">
            {["Week", "Day"].map((view) => (
              <button
                key={view}
                type="button"
                onClick={() => {
                  setScheduleView(view);
                  setScheduleDate(currentTime.startOf("day"));
                }}
                className={`min-w-[68px] rounded-lg px-4 text-sm transition-colors ${
                  scheduleView === view
                    ? "bg-[#0A2472] text-white shadow-sm"
                    : "text-[#0A2472] hover:bg-[#edf3ff]"
                }`}
              >
                {view}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 items-stretch gap-2.5 lg:min-h-[calc(100vh-250px)] lg:grid-cols-[minmax(0,1fr)_250px]">
        <section className="flex h-full min-w-0 flex-col overflow-hidden rounded-xl border border-[#dce4f3] bg-white p-3 shadow-[0_4px_18px_rgba(64,74,130,0.08)]">
          <div className="flex flex-wrap items-center justify-between gap-3 px-1 pb-4 pt-1">
            <div className="flex items-center gap-2 text-lg font-pmedium text-slate-950">
              <MdAccessTime className="text-slate-950" size={22} />
              <span>Meeting Slots</span>
            </div>
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-700 sm:text-sm">
              <span className="flex items-center gap-1.5 rounded-md border border-[#edf0f5] bg-[#f8f9fc] px-2 py-1">
                <span className="h-2.5 w-2.5 rounded-full bg-green-500" />
                Available
              </span>
              <span className="flex items-center gap-1.5 rounded-md border border-[#edf0f5] bg-[#f8f9fc] px-2 py-1">
                <span className="h-2.5 w-2.5 rounded-full border border-[#0A2472]/25 bg-[#e7efff]" />
                Booked
              </span>
              <span className="flex items-center gap-1.5 rounded-md border border-[#edf0f5] bg-[#f8f9fc] px-2 py-1">
                <span className="h-2.5 w-2.5 rounded-full bg-[#FFF9E2]" />
                Unavailable
              </span>
            </div>
          </div>

          {scheduleView === "Week" && (
            <div className="relative mb-3 grid grid-cols-7 gap-1.5 p-1.5">
              <span
                aria-hidden="true"
                className="absolute bottom-1.5 left-1.5 top-1.5 rounded-xl bg-[#0A2472] shadow-[0_3px_8px_rgba(10,36,114,0.2)] transition-transform duration-300 ease-out"
                style={{
                  width: "calc((100% - 48px) / 7)",
                  transform: `translateX(calc(${selectedWeekDateIndex * 100}% + ${selectedWeekDateIndex * 6}px))`,
                }}
              />
              {scheduleWeekDates.map((date) => {
                const isSelected = date.isSame(scheduleDate, "day");
                const isPastDate = date.isBefore(currentTime, "day");
                return (
                  <button
                    key={date.format("YYYY-MM-DD")}
                    type="button"
                    aria-disabled={isPastDate}
                    title={isPastDate ? "Past dates are not available" : date.format("dddd, D MMMM YYYY")}
                    onClick={() => {
                      if (isPastDate) return;
                      setScheduleDate(date.startOf("day"));
                    }}
                    aria-pressed={isSelected}
                    className={`relative z-10 flex h-14 min-w-0 flex-col items-center justify-center rounded-xl border px-1 transition-colors duration-300 ${
                      isSelected
                        ? "border-transparent bg-transparent text-white"
                        : isPastDate
                          ? "cursor-not-allowed border-red-200 bg-red-50 text-red-500"
                          : "border-[#e1e7f2] bg-[#f7f9fc] text-[#0A2472] hover:bg-[#eaf0fb]"
                    }`}
                  >
                    <span className="text-[10px] font-pmedium uppercase leading-none">
                      {date.format("ddd")}
                    </span>
                    <span className="mt-1 text-sm font-pmedium leading-none">
                      {date.format("D")}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
          <div className="mb-3 flex h-9 items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-[#eef0ff] via-[#e5e7ff] to-[#eef0ff] text-base font-pmedium text-slate-950">
            <MdCalendarMonth size={18} />
            {scheduleDate.format("dddd")}
          </div>
          <div
            ref={scheduleSlotScrollRef}
            className="flex min-h-[230px] flex-1 flex-col overflow-x-auto scroll-smooth pb-2 [scrollbar-color:#9aa9c7_#edf1f7] [scrollbar-width:thin]"
          >
            {isCheckingAvailability ? (
              <div className="flex min-h-[250px] flex-1 items-center justify-center">
                <CircularProgress color="#1E3D73" />
              </div>
            ) : (
              <div className="flex h-full w-max min-w-full flex-1 flex-col">
                <div className="grid grid-cols-[64px_repeat(48,90px)] gap-0 rounded-lg bg-[#f4f5fb] p-0.5 text-center text-xs font-pmedium text-slate-950">
                  <div className="sticky left-0 z-20 mr-0.5 flex h-9 items-center bg-[#f4f5fb] px-3 text-left">Room</div>
                  {scheduleSlots.map((slot) => (
                    <div
                      key={slot.start.toISOString()}
                      className="flex h-9 items-center justify-end"
                    >
                      {slot.start.minute() === 0 && (
                        <span className="relative z-10 translate-x-1/2 whitespace-nowrap text-xs font-pmedium text-slate-950">
                          {slot.start.format("h:mm A")}
                        </span>
                      )}
                    </div>
                  ))}
                </div>
                <div className="relative mt-0.5 grid min-h-48 flex-1 grid-cols-[64px_repeat(48,90px)] gap-0">
                  <div className="sticky left-0 z-20 mr-0.5 flex h-full min-h-48 items-center justify-center rounded-lg bg-[#f1f2f4] px-2 py-4 shadow-[4px_0_8px_rgba(15,23,42,0.06)]">
                    <span className="rotate-180 whitespace-nowrap text-sm font-pmedium text-slate-950 [writing-mode:vertical-rl]">
                      {displayedMeetingRoomName || "Meeting Room"}
                    </span>
                  </div>
                  {scheduleSlots.map((slot) => {
                    const isAvailable = slot.status === "available";
                    const isBooked = slot.status === "booked";
                    const isPartial = slot.status === "partial";
                    const isUnavailable = slot.status === "unavailable";
                    const isBasePartial = slot.baseStatus === "partial";
                    const isBaseUnavailable = slot.baseStatus === "unavailable";
                    return (
                      <button
                        key={slot.start.toISOString()}
                        type="button"
                        disabled={!isAvailable}
                        onClick={() => handleDateClick({ start: slot.start.toDate() })}
                        aria-label={`${slot.start.format("h:mm A")} to ${slot.end.format("h:mm A")} ${slot.status}`}
                        title={`${slot.start.format("h:mm A")} - ${slot.end.format("h:mm A")}`}
                        style={
                          isPartial || (isBooked && isBasePartial)
                            ? {
                                background: `linear-gradient(to right, #FFF9E2 0%, #FFF9E2 ${slot.elapsedPercent}%, #ddffe3 ${slot.elapsedPercent}%, #effff2 100%)`,
                                opacity: 1,
                              }
                            : isUnavailable || (isBooked && isBaseUnavailable)
                              ? {
                                  background: "#FFF9E2",
                                  backgroundColor: "#FFF9E2",
                                  backgroundImage: "none",
                                  opacity: 1,
                                }
                              : undefined
                        }
                        className={`relative flex h-full min-h-48 items-start justify-center overflow-hidden pt-4 opacity-100 transition-transform disabled:opacity-100 ${
                          slot.start.minute() === 0
                            ? "ml-0.5 rounded-l-lg border-r border-dashed border-[#cbd5e1]/55"
                            : "mr-0.5 rounded-r-lg"
                        } ${
                          isAvailable
                            ? "cursor-pointer bg-gradient-to-b from-[#ddffe3] to-[#effff2] text-[#00bd2f] hover:-translate-y-0.5 hover:shadow-md"
                            : isBooked
                              ? isBaseUnavailable || isBasePartial
                                ? "cursor-not-allowed text-[#0A2472]"
                                : "cursor-not-allowed bg-gradient-to-b from-[#ddffe3] to-[#effff2] text-[#00bd2f]"
                              : isPartial
                                ? "cursor-not-allowed text-[#0A2472]"
                                : "cursor-not-allowed text-amber-500"
                        }`}
                      >
                        {isBooked ? null : isAvailable ? (
                          <MdCheckCircleOutline size={21} />
                        ) : isPartial ? (
                          <span
                            className="absolute bottom-0 top-0 w-px bg-[#94a3b8]/35"
                            style={{ left: `${slot.elapsedPercent}%` }}
                            aria-hidden="true"
                          />
                        ) : (
                          <MdBlock size={21} />
                        )}
                      </button>
                    );
                  })}
                  {scheduleBookedBars.map((event) => (
                    <div
                      key={event.id}
                      title={`${event.displayStart.format("h:mm A")} - ${event.displayEnd.format("h:mm A")} | Booked`}
                      className="absolute bottom-0 top-0 z-10 flex min-w-6 cursor-default flex-col items-center justify-start overflow-hidden rounded-md border border-[#0A2472]/25 bg-gradient-to-b from-[#e7efff] to-[#f1f5ff] px-2 pt-4 text-[#0A2472] shadow-sm"
                      style={{ left: event.left, width: event.width }}
                    >
                      <span className="w-full overflow-hidden whitespace-nowrap text-center text-[11px] font-pmedium leading-4 text-slate-950">
                        {event.displayStart.format("h:mm")} - {event.displayEnd.format("h:mm")}
                      </span>
                      <span className="mt-0.5 w-full overflow-hidden whitespace-nowrap text-center text-[11px] font-pmedium leading-4 text-slate-950">
                        Booked
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>

        <aside className="h-full overflow-hidden rounded-xl border border-[#dce4f3] bg-white p-4 shadow-[0_4px_18px_rgba(64,74,130,0.08)]">
          {displayedRoomImage ? (
            <img
              src={displayedRoomImage}
              alt={displayedMeetingRoomName || "Meeting room"}
              className="h-56 w-full rounded-xl object-cover sm:h-60"
            />
          ) : (
            <div className="flex h-56 w-full items-center justify-center rounded-xl bg-gradient-to-br from-[#edf3ff] to-[#dfe8f7] text-[#0A2472] sm:h-60">
              <MdOutlineMeetingRoom size={58} aria-hidden="true" />
            </div>
          )}
          <h3 className="mt-3 text-lg font-pmedium text-slate-950">
            {displayedMeetingRoomName || "Meeting Room"}
          </h3>
          <div className="mt-3 space-y-2 text-sm text-slate-800">
            <div className="flex items-center gap-2">
              <MdOutlineChair className="text-[#0A2472]" size={18} />
              <span>
                {displayedSeatCount || 0} Seater
              </span>
            </div>
            <div className="flex items-start gap-2">
              <MdOutlineInfo className="mt-0.5 shrink-0 text-[#0A2472]" size={18} />
              <span>{formattedRoomDescription}</span>
            </div>
            <div className="flex items-center gap-2">
              <MdWifi className="text-[#0A2472]" size={18} />
              <span>High Speed Wi-Fi</span>
            </div>
            <div className="flex items-center gap-2">
              <MdLightMode className="text-[#0A2472]" size={18} />
              <span>Natural Light</span>
            </div>
            <div className="flex items-center gap-2">
              <MdOutlineDesktopWindows className="text-[#0A2472]" size={18} />
              <span>Display Screen</span>
            </div>
          </div>
        </aside>
      </div>

      <MuiModal
        open={open}
        onClose={() => setOpen(false)}
        hideHeader
        widthClass="w-[min(94vw,760px)]"
        contentClassName="flex min-h-0 flex-auto flex-col overflow-hidden p-0"
      >
        <div className="flex min-h-0 flex-auto flex-col overflow-hidden border-t-4 border-[#1E3D73]">
          <header className="flex shrink-0 items-center gap-3 border-b-2 border-[#c4c9d1] bg-white px-4 py-4">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#1E3D73] text-white shadow-md">
              <MdOutlineEventNote aria-hidden="true" size={20} />
            </div>
            <h2 className="text-[1.5rem] font-pmedium uppercase leading-[1.5] text-[#1E3D73]">
              {meetingType} Meeting
            </h2>
            <button
              type="button"
              aria-label="Close"
              onClick={() => setOpen(false)}
              className="ml-auto rounded-md p-1 text-[#7b8794] transition-colors duration-150 hover:bg-[#fee2e2] hover:text-[#dc2626]"
            >
              <IoMdClose size={18} />
            </button>
          </header>
          <div className="min-h-0 flex-auto overflow-y-auto p-4 [&_.shared-form-page]:!p-0 [&_.shared-form-frame]:!rounded-none [&_.shared-form-frame]:!border-0 [&_.shared-form-frame]:!p-0">
          <FormLayout
            title={`${meetingType} Meeting`}
            icon={MdOutlineEventNote}
            hideHeader
            onSubmit={handleSubmit(onSubmit)}
            actions={
              <div className="shared-form-actions">
                <button
                  type="button"
                  className="shared-form-action-button shared-form-reset-button"
                  onClick={handleResetForm}
                >
                  <LuRotateCcw aria-hidden="true" />
                  <span>Reset</span>
                </button>
                <div className="shared-form-primary-actions">
                  <button
                    type="button"
                    className="shared-form-action-button shared-form-draft-button"
                    onClick={() => setOpen(false)}
                  >
                    <IoMdClose aria-hidden="true" />
                    <span>Cancel</span>
                  </button>
                  <PrimaryButton
                    type="submit"
                    title="Submit"
                    icon={LuSend}
                    disabled={isCreateMeeting || isCurrentUserUnavailable}
                    isLoading={isCreateMeeting}
                  />
                </div>
              </div>
            }
          >
            <div className="shared-form-section--full-width rounded-lg border border-[#d4d8de] bg-[#e8ebef] px-4 py-3">
              <div className="mb-2 text-center text-[0.8rem] font-pmedium leading-5 text-[#1E3D73]">
                Date : {humanDate(startDate)}
              </div>
              <div className="grid grid-cols-1 gap-x-6 gap-y-1.5 sm:grid-cols-2">
                <div className="flex flex-col gap-1.5">
                  <BookingSummaryRow
                    icon={MdOutlineLocationOn}
                    label="Location"
                    value={displayedUnitName || "N/A"}
                  />
                  <BookingSummaryRow
                    icon={MdOutlineLayers}
                    label="Per Hour Credit"
                    value={displayedPerHourCredit}
                  />
                  <BookingSummaryRow
                    icon={MdOutlineLayers}
                    label="Per Half Hour Credit"
                    value={displayedPerHourCredit / 2}
                  />
                </div>
                <div className="flex flex-col gap-1.5 border-[#d4d8de] sm:border-l sm:pl-6">
                  <BookingSummaryRow
                    icon={MdOutlineMeetingRoom}
                    label="Selected Room"
                    value={displayedMeetingRoomSummary}
                  />
                  <BookingSummaryRow
                    icon={MdCurrencyRupee}
                    label="Per Hour Price"
                    value={`INR ${inrFormat(displayedPerHourPrice)}`}
                  />
                  <BookingSummaryRow
                    icon={MdCurrencyRupee}
                    label="Per Half Hour Price"
                    value={`INR ${inrFormat(displayedPerHourPrice / 2)}`}
                  />
                </div>
              </div>
            </div>

            <FormSection
              title="Meeting Details"
              icon={MdOutlineEventNote}
              fullWidth
            >
              <div className="grid grid-cols-2 sm:grid-cols-2 gap-4 gap-y-6">
            {isCurrentUserUnavailable && (
              <div className="col-span-2">
                <p className="text-sm text-red-600 text-center">
                  You already have another meeting booked{" "}
                  {/* <span className="font-medium">
                    {meetingRoomName || "this room"}
                  </span>{" "} */}
                  during this time range.
                </p>
              </div>
            )}
            <div className={canUseMonthlyBooking ? "col-span-1" : "col-span-2"}>
              <Controller
                name="meetingType"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label="Meeting Type"
                    select
                    fullWidth
                    disabled={!showExternalType}
                    size="small"
                  >
                    <MenuItem value="" disabled>
                      Select a Meeting Type
                    </MenuItem>
                    <MenuItem value="Internal">Internal</MenuItem>
                    {showExternalType && (
                      <MenuItem value="External">External</MenuItem>
                    )}
                  </TextField>
                )}
              />
            </div>
            {canUseMonthlyBooking && (
              <TextField
                label="Booking Period"
                select
                fullWidth
                size="small"
                value={bookingPeriod}
                onChange={(event) => {
                  const period = event.target.value;
                  setBookingPeriod(period);
                  setCustomDates(false);
                  setSelectedDateKeys([]);
                  setValue(
                    "endDate",
                    period === "Day"
                      ? startDate
                      : dayjs(startDate).endOf("month"),
                    { shouldValidate: true },
                  );
                }}
              >
                <MenuItem value="Day">One Day</MenuItem>
                <MenuItem value="Month">Multiple Days</MenuItem>
              </TextField>
            )}
            <LocalizationProvider dateAdapter={AdapterDayjs}>
              <Controller
                name="startDate"
                control={control}
                rules={{ required: "Start date is required" }}
                render={({ field, fieldState }) => (
                  <DatePicker
                    {...field}
                    label="Start Date"
                    minDate={dayjs().startOf("day")}
                    onChange={(value) => {
                      field.onChange(value);
                      if (
                        value &&
                        (bookingPeriod === "Day" ||
                          dayjs(endDate).isBefore(value, "day"))
                      ) {
                        setValue(
                          "endDate",
                          bookingPeriod === "Day"
                            ? value
                            : dayjs(value).endOf("month"),
                          { shouldValidate: true },
                        );
                      }
                      setSelectedDateKeys((dates) =>
                        dates.filter(
                          (key) => !dayjs(key).isBefore(value, "day"),
                        ),
                      );
                    }}
                    slotProps={{
                      textField: {
                        size: "small",
                        fullWidth: true,
                        error: !!fieldState.error,
                        helperText: fieldState.error?.message,
                      },
                    }}
                  />
                )}
              />
              <Controller
                name="endDate"
                control={control}
                rules={{ required: "End date is required" }}
                render={({ field, fieldState }) => (
                  <DatePicker
                    {...field}
                    label="End Date"
                    disabled={bookingPeriod === "Day"}
                    minDate={dayjs(startDate || dayjs()).startOf("day")}
                    onChange={(value) => {
                      field.onChange(value);
                      setSelectedDateKeys((dates) =>
                        dates.filter(
                          (key) => !dayjs(key).isAfter(value, "day"),
                        ),
                      );
                    }}
                    slotProps={{
                      textField: {
                        size: "small",
                        fullWidth: true,
                        error: !!fieldState.error,
                        helperText: fieldState.error?.message,
                      },
                    }}
                  />
                )}
              />
              <Controller
                name="startTime"
                control={control}
                rules={{
                  validate: (value) => {
                    if (!value) return "Start time is required";

                    const selectedTime = buildDateTime(startDate, value);
                    const minAllowedTime = new Date();
                    minAllowedTime.setHours(9, 30, 0, 0); // 09:30 AM today

                    const now = new Date();

                    if (selectedTime < minAllowedTime) {
                      return "Start time must be after 9:30 AM";
                    }

                    if (selectedTime < now) {
                      return "Start time cannot be in the past";
                    }

                    return true;
                  },
                }}
                render={({ field, fieldState }) => (
                  <TimePicker
                    {...field}
                    label="Select a Start Time"
                    slotProps={{
                      textField: {
                        size: "small",
                        error: !!fieldState.error,
                        helperText: fieldState.error?.message,
                      },
                    }}
                  />
                )}
              />
              <Controller
                name="endTime"
                control={control}
                rules={{
                  validate: (value) => {
                    if (!value) return "End time is required";

                    const start = buildDateTime(startDate, startTime);
                    const end = buildDateTime(startDate, value);

                    if (end <= start) {
                      return "End time must be after start time";
                    }

                    return true;
                  },
                }}
                render={({ field, fieldState }) => (
                  <TimePicker
                    {...field}
                    label="Select an End Time"
                    slotProps={{
                      textField: {
                        size: "small",
                        error: !!fieldState.error,
                        helperText: fieldState.error?.message,
                      },
                    }}
                  />
                )}
              />
              {canUseMonthlyBooking && bookingPeriod === "Month" && (
                <div className="col-span-2 flex items-center gap-1">
                  <Checkbox
                    size="small"
                    checked={customDates}
                    onChange={(event) => {
                      setCustomDates(event.target.checked);
                      setSelectedDateKeys(
                        event.target.checked ? rangeDateKeys : [],
                      );
                    }}
                    sx={{ padding: "3px" }}
                  />
                  <span className="text-sm">
                    Custom dates (choose individual days)
                  </span>
                </div>
              )}
              {canUseMonthlyBooking && customDates && (
                <MeetingDateSelector
                  startDate={startDate}
                  endDate={endDate}
                  selectedDateKeys={selectedDateKeys}
                  onChange={setSelectedDateKeys}
                  bookings={checkAvailability}
                  startTime={startTime}
                  endTime={endTime}
                />
              )}
            </LocalizationProvider>
            {!customDates && rangeDateKeys.length > 1 && (
              <div className="col-span-2 text-sm text-gray-600">
                All {rangeDateKeys.length} days in the range will be booked at
                the selected times. Use Custom dates to exclude days.
              </div>
            )}
            {conflictingDateKeys.length > 0 && !customDates && (
              <div className="col-span-2 text-sm text-red-600">
                Booked at this time:{" "}
                {conflictingDateKeys
                  .map((key) => dayjs(key).format("DD MMM"))
                  .join(", ")}
                . Choose other dates or times.
              </div>
            )}
              </div>
            </FormSection>

            <FormSection
              title="Company & Participants"
              icon={MdOutlineInfo}
              fullWidth
            >
              <div className="grid grid-cols-2 sm:grid-cols-2 gap-4 gap-y-6">
            {meetingType === "Internal" ? (
              <>
                {isReceptionist || isTechManager ? (
                  <Controller
                    name="company"
                    control={control}
                    rules={{ required: "Company is required" }} // ← optional but recommended
                    render={({
                      field: { onChange, value, ...field },
                      fieldState,
                    }) => (
                      <Autocomplete
                        {...field}
                        options={companyOptions} // ← defined below
                        getOptionLabel={(option) => option.label} // what to show in input & dropdown
                        isOptionEqualToValue={(option, val) =>
                          option.id === val
                        }
                        value={
                          companyOptions.find((opt) => opt.id === value) || null
                        }
                        onChange={(_, newValue) => {
                          onChange(newValue ? newValue.id : ""); // store only _id in form
                          setShouldFetchParticipants(true);
                        }}
                        loading={isClientsDataPending}
                        renderInput={(params) => (
                          <TextField
                            {...params}
                            label="Company"
                            size="small"
                            fullWidth
                            error={!!fieldState.error}
                            helperText={fieldState.error?.message}
                            InputProps={{
                              ...params.InputProps,
                              endAdornment: (
                                <>
                                  {isClientsDataPending ? (
                                    <CircularProgress
                                      color="inherit"
                                      size={20}
                                    />
                                  ) : null}
                                  {params.InputProps.endAdornment}
                                </>
                              ),
                            }}
                          />
                        )}
                      />
                    )}
                  />
                ) : (
                  <div>
                    <TextField
                      fullWidth
                      size="small"
                      // value={`${auth.user?.company?.companyName || "BIZNest"} `}
                      value={
                        isTechEmployee
                          ? wonoClient?.clientName || "WONO"
                          : auth.user?.company?.companyName || "BIZNest"
                      }
                      disabled
                      label="Company"
                    />
                  </div>
                )}
                <TextField
                  fullWidth
                  size="small"
                  value={remainingMeetingCredits}
                  disabled
                  label="Current Credit Balance"
                  sx={
                    company
                      ? {
                          "& .MuiOutlinedInput-root.Mui-disabled": {
                            backgroundColor: "#eaf4fd",
                          },
                          "& .MuiOutlinedInput-root.Mui-disabled .MuiOutlinedInput-notchedOutline":
                            {
                              borderColor: "#c3ddf3",
                            },
                        }
                      : undefined
                  }
                />
                <TextField
                  fullWidth
                  size="small"
                  value={usedMeetingCredits}
                  disabled
                  label="Used Credits (This Meeting)"
                  sx={
                    company
                      ? {
                          "& .MuiOutlinedInput-root.Mui-disabled": {
                            backgroundColor: "#fdecec",
                          },
                          "& .MuiOutlinedInput-root.Mui-disabled .MuiOutlinedInput-notchedOutline":
                            {
                              borderColor: "#f0bcbc",
                            },
                        }
                      : undefined
                  }
                />
                <TextField
                  fullWidth
                  size="small"
                  value={displayedRemainingCredits}
                  disabled
                  label="Remaining Credits After Booking"
                  sx={
                    company
                      ? {
                          "& .MuiOutlinedInput-root.Mui-disabled": {
                            backgroundColor: "#e9f7ee",
                          },
                          "& .MuiOutlinedInput-root.Mui-disabled .MuiOutlinedInput-notchedOutline":
                            {
                              borderColor: "#bce3c9",
                            },
                        }
                      : undefined
                  }
                  InputProps={{
                    sx: isRemainingCreditsNegative
                      ? {
                          "& .MuiInputBase-input.Mui-disabled": {
                            WebkitTextFillColor: "#d32f2f",
                          },
                        }
                      : undefined,
                  }}
                />

                {isReceptionist ? (
                  <div className="col-span-1">
                    <Controller
                      name="bookedBy"
                      control={control}
                      rules={{
                        required: "Please select who is booking the meeting",
                      }}
                      render={({ field }) => (
                        <Autocomplete
                          options={bookedByOptions}
                          loading={isEmployeesLoading || isAvailableEmployees}
                          getOptionLabel={(user) =>
                            isBizNest
                              ? `${user.firstName ?? ""} ${user.lastName ?? ""}`.trim() ||
                                "Unnamed"
                              : `${user.employeeName ?? ""}`.trim() || "Unnamed"
                          }
                          value={
                            bookedByOptions.find(
                              (u) => u._id === field.value,
                            ) || null
                          }
                          // Very important when company changes
                          key={company} // ← forces remount when company changes
                          onFocus={() => {
                            setShouldFetchParticipants(true);
                            if (shouldCheckAvailability) {
                              refetchAvailableEmployees();
                            }
                          }}
                          onChange={(_, newValue) => {
                            const selectedId = newValue?._id || "";

                            // Auto-add the bookedBy person to participants (common UX)
                            const currentParticipants =
                              getValues("internalParticipants") || [];
                            if (
                              selectedId &&
                              !currentParticipants.includes(selectedId)
                            ) {
                              setValue(
                                "internalParticipants",
                                [...currentParticipants, selectedId],
                                { shouldDirty: true },
                              );
                            }

                            field.onChange(selectedId);
                          }}
                          isOptionEqualToValue={(option, value) =>
                            option._id === value?._id
                          }
                          renderInput={(params) => (
                            <TextField
                              {...params}
                              label="Booked by"
                              size="small"
                              fullWidth
                              required
                              error={!!errors.bookedBy}
                              helperText={errors.bookedBy?.message}
                            />
                          )}
                        />
                      )}
                    />
                  </div>
                ) : null}
                <div className="hidden">
                  <Controller
                    name="internalBooked"
                    control={control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        fullWidth
                        size="small"
                        value={`${auth.user?._id} `}
                        disabled
                        label={`${
                          isReceptionist ? "Receptionist" : "Booked By"
                        }`}
                      />
                    )}
                  />
                </div>
                <TextField
                  name="internalBooked"
                  fullWidth
                  size="small"
                  value={`${auth.user?.firstName} ${auth.user?.lastName} `}
                  disabled
                  label={`${isReceptionist ? "Receptionist" : "Booked By"}`}
                />
                <div
                  className={isReceptionist ? "col-span-2" : "col-span-1"}
                >
                  <div className="">
                    <Controller
                      name="internalParticipants"
                      control={control}
                      render={({ field }) => (
                        <Autocomplete
                          multiple
                          disableCloseOnSelect
                          sx={
                            !isReceptionist && field.value?.length > 0
                              ? {
                                  "& .MuiAutocomplete-inputRoot": {
                                    flexWrap: "wrap",
                                    paddingRight: "48px !important",
                                  },
                                  "& .MuiAutocomplete-input": {
                                    minWidth: "0 !important",
                                    width: "0 !important",
                                    padding: "0 !important",
                                  },
                                }
                              : undefined
                          }
                          options={internalParticipantOptions}
                          loading={isAvailableEmployees}
                          getOptionLabel={getInternalParticipantLabel}
                          isOptionEqualToValue={(option, value) =>
                            option?._id === value?._id
                          }
                          onFocus={() => {
                            setShouldFetchParticipants(true);
                            if (shouldCheckAvailability) {
                              refetchAvailableEmployees();
                            }
                          }}
                          value={internalParticipantOptions.filter((user) =>
                            field.value?.includes(user._id),
                          )}
                          onChange={(_, newValue) =>
                            field.onChange(newValue.map((user) => user._id))
                          }
                          renderOption={(props, user, { selected }) => (
                            <li {...props} key={user._id}>
                              <Checkbox
                                checked={selected}
                                size="small"
                                sx={{ marginRight: 1 }}
                              />
                              {getInternalParticipantLabel(user)}
                            </li>
                          )}
                          renderTags={(selected, getTagProps) => {
                            const visibleParticipants = isReceptionist
                              ? selected
                              : selected.slice(0, 2);
                            const hiddenParticipantsCount =
                              selected.length - visibleParticipants.length;

                            return (
                              <>
                                {visibleParticipants.map((user, index) => (
                                  <Chip
                                    key={user._id}
                                    label={getInternalParticipantLabel(user)}
                                    title={getInternalParticipantLabel(user)}
                                    {...getTagProps({ index })}
                                    deleteIcon={<IoMdClose />}
                                    sx={
                                      !isReceptionist
                                        ? {
                                            maxWidth: 82,
                                            height: 28,
                                            flexShrink: 1,
                                            fontSize: "0.75rem",
                                            "& .MuiChip-label": {
                                              px: 0.75,
                                              overflow: "hidden",
                                              textOverflow: "ellipsis",
                                            },
                                            "& .MuiChip-deleteIcon": {
                                              mx: 0.25,
                                              fontSize: 16,
                                            },
                                          }
                                        : undefined
                                    }
                                  />
                                ))}
                                {hiddenParticipantsCount > 0 && (
                                  <Chip
                                    size="small"
                                    label={`+${hiddenParticipantsCount} more`}
                                    title={selected
                                      .slice(visibleParticipants.length)
                                      .map(getInternalParticipantLabel)
                                      .join(", ")}
                                    sx={{
                                      maxWidth: 70,
                                      mr: 1.5,
                                      flexShrink: 0,
                                      fontSize: "0.75rem",
                                    }}
                                  />
                                )}
                              </>
                            );
                          }}
                          renderInput={(params) => (
                            <TextField
                              {...params}
                              label="Select Participants"
                              size="small"
                              fullWidth
                            />
                          )}
                        />
                      )}
                    />
                  </div>
                </div>
              </>
            ) : null}
            {/* New Start */}
            {meetingType === "External" ? (
              <>
                <div className="hidden">
                  <Controller
                    name="internalBooked"
                    control={control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        fullWidth
                        size="small"
                        value={`${auth.user?._id} `}
                        disabled
                        label={`${isReceptionist ? "Receptionist" : "Booked By"}`}
                      />
                    )}
                  />
                </div>
                {isReceptionist ? (
                  <div className="col-span-2">
                    <TextField
                      name="internalBooked"
                      fullWidth
                      size="small"
                      value={`${auth.user?.firstName} ${auth.user?.lastName} `}
                      disabled
                      label="Receptionist"
                    />
                  </div>
                ) : null}

                <div className="col-span-1">
                  <Controller
                    name="externalCompany"
                    control={control}
                    render={({
                      field: { onChange, value, ...field },
                      fieldState,
                    }) => (
                      <Autocomplete
                        {...field}
                        options={externalCompanyOptions}
                        getOptionLabel={(option) => option.label}
                        isOptionEqualToValue={(option, val) =>
                          option.id === val
                        }
                        value={
                          externalCompanyOptions.find(
                            (opt) => opt.id === value,
                          ) || null
                        }
                        onChange={(_, newValue) => {
                          onChange(newValue ? newValue.id : "");
                        }}
                        loading={externalUsersLoading}
                        renderInput={(params) => (
                          <TextField
                            {...params}
                            label="External Company"
                            size="small"
                            fullWidth
                            error={!!fieldState.error}
                            helperText={fieldState.error?.message}
                            InputProps={{
                              ...params.InputProps,
                              endAdornment: (
                                <>
                                  {externalUsersLoading ? (
                                    <CircularProgress
                                      color="inherit"
                                      size={20}
                                    />
                                  ) : null}
                                  {params.InputProps.endAdornment}
                                </>
                              ),
                            }}
                          />
                        )}
                      />
                    )}
                  />
                </div>
                <div className="col-span-1">
                  {isReceptionist ? (
                    <Controller
                      name="bookedBy"
                      control={control}
                      rules={{
                        required: "Please select who is booking the meeting",
                      }}
                      render={({ field }) => (
                        <Autocomplete
                          options={externalCompanyMembers}
                          loading={externalUsersLoading}
                          getOptionLabel={(user) =>
                            `${user.firstName ?? ""} ${user.lastName ?? ""}`.trim() ||
                            "Unnamed"
                          }
                          value={
                            externalCompanyMembers.find(
                              (u) => u._id === field.value,
                            ) || null
                          }
                          key={externalCompany} // ← forces remount when external company changes
                          onFocus={() => setShouldFetchParticipants(true)}
                          onChange={(_, newValue) => {
                            const selectedId = newValue?._id || "";

                            const currentParticipants =
                              getValues("externalParticipants") || [];
                            const isAlreadyParticipant =
                              currentParticipants.some(
                                (p) =>
                                  p.mobileNumber === newValue?.mobileNumber,
                              );

                            if (newValue && !isAlreadyParticipant) {
                              setValue(
                                "externalParticipants",
                                [
                                  ...currentParticipants,
                                  {
                                    name: `${newValue.firstName ?? ""} ${newValue.lastName ?? ""}`.trim(),
                                    mobileNumber: newValue.mobileNumber,
                                  },
                                ],
                                { shouldDirty: true },
                              );
                            }

                            field.onChange(selectedId);
                          }}
                          isOptionEqualToValue={(option, value) =>
                            option._id === value?._id
                          }
                          renderInput={(params) => (
                            <TextField
                              {...params}
                              label="Booked by"
                              size="small"
                              fullWidth
                              required
                              error={!!errors.bookedBy}
                              helperText={errors.bookedBy?.message}
                            />
                          )}
                        />
                      )}
                    />
                  ) : (
                    <TextField
                      name="internalBooked"
                      fullWidth
                      size="small"
                      value={`${auth.user?.firstName} ${auth.user?.lastName} `}
                      disabled
                      label="Booked By"
                    />
                  )}
                </div>
              </>
            ) : null}
            {meetingType === "External" && (
              <>
                {fields.map((field, index) => (
                  <React.Fragment key={field.id}>
                    <Controller
                      name={`manualExternalParticipants.${index}.name`}
                      control={control}
                      render={({ field }) => (
                        <TextField
                          label={`Name ${index + 1}`}
                          placeholder="John Doe"
                          {...field}
                          fullWidth
                          size="small"
                        />
                      )}
                    />
                    <Controller
                      name={`manualExternalParticipants.${index}.mobileNumber`}
                      control={control}
                      render={({ field }) => (
                        <TextField
                          label={`Mobile Number ${index + 1}`}
                          placeholder="+919876543210"
                          {...field}
                          fullWidth
                          size="small"
                        />
                      )}
                    />
                  </React.Fragment>
                ))}

                <div className="col-span-2 place-items-center">
                  <PrimaryButton
                    title="Add Participant"
                    type="button"
                    handleSubmit={() => append({ name: "", mobileNumber: "" })}
                  />
                </div>
              </>
            )}
            {/* {meetingType === "External" && (
              <div className="grid grid-cols-1 md:grid-cols-1 gap-4 p-2 col-span-2">
                <Controller
                  name="paymentAmount"
                  control={control}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      size="small"
                      label="Payment Amount"
                      fullWidth
                      onChange={(e) => field.onChange(e.target.value)}
                      value={field.value}
                    />
                  )}
                />
                <Controller
                  name="paymentStatus"
                  control={control}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      size="small"
                      label="Payment Status"
                      select
                      fullWidth
                    >
                      <MenuItem value="" disabled>
                        Select Payment Status
                      </MenuItem>
                      <MenuItem value="paid">Paid</MenuItem>
                      <MenuItem value="unpaid">Unpaid</MenuItem>
                    </TextField>
                  )}
                />
               
              </div>
            )} */}

            {/* New End */}
            <div className="col-span-2 sm:col-span-1 md:col-span-2">
              <Controller
                name="subject"
                control={control}
                rules={{
                  validate: {
                    noOnlyWhitespace,
                  },
                }}
                render={({ field }) => (
                  <TextField
                    label={"Subject"}
                    placeholder="Product Demonstration"
                    {...field}
                    fullWidth
                    multiline
                    rows={1}
                    size="small"
                    error={!!errors.subject}
                    helperText={errors?.subject?.message}
                  />
                )}
              />
            </div>
            <div className="col-span-2 sm:col-span-1 md:col-span-2 sm">
              <Controller
                name="agenda"
                control={control}
                rules={{
                  validate: {
                    noOnlyWhitespace,
                  },
                }}
                render={({ field }) => (
                  <TextField
                    label={"Agenda"}
                    placeholder="Agenda"
                    {...field}
                    fullWidth
                    multiline
                    rows={3}
                    size="small"
                    error={!!errors.agenda}
                    helperText={errors?.agenda?.message}
                  />
                )}
              />
            </div>
              </div>
            </FormSection>
          </FormLayout>
          </div>
        </div>
      </MuiModal>
    </div>
  );
};

export default MeetingFormLayout;
