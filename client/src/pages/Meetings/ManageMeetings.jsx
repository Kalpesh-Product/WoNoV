import { useFinanceNavigate } from "../Dashboard/FinanceDashboard/financeDashboard1";
import MeetingFinanceStatusChip from "./MeetingFinanceStatusChip";
import MeetingPaymentChip from "./MeetingPaymentChip";
import DetalisFormatted from "../../components/DetalisFormatted";
import { inrFormat } from "../../utils/currencyFormat";
import {
  getMeetingFinanceStatus,
  isMeetingPaid,
  meetingPaymentVerification,
} from "../../utils/meetingFinanceStatus";
import InternalMeetingDetails from "./InternalMeetingDetails";
import MeetingStatusChip from "./MeetingStatusChip";
import { useState, useEffect, useMemo, useCallback, useRef } from "react";
import { keepPreviousData, useMutation, useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { Delete } from "@mui/icons-material";
import {
  Button,
  Chip,
  Box,
  TextField,
  Checkbox,
  List,
  ListItem,
  IconButton,
  AvatarGroup,
  Avatar,
  Autocomplete,
  CircularProgress,
} from "@mui/material";
import AgTable from "../../components/AgTable";
import useAxiosPrivate from "../../hooks/useAxiosPrivate";
import { queryClient } from "../../main";
import MuiModal from "../../components/MuiModal";
import PrimaryButton from "../../components/PrimaryButton";
import ThreeDotMenu from "../../components/ThreeDotMenu";
import ViewMeetingButton from "./ViewMeetingButton";
import { Controller, useForm } from "react-hook-form";
import humanDate from "../../utils/humanDateForamt";
import humanTime from "../../utils/humanTime";
import { getMeetingDepartmentLabel } from "../../utils/meetingDepartment";
import { getMeetingDisplayStatus } from "../../utils/meetingStatus";
import { DatePicker, TimePicker } from "@mui/x-date-pickers";
import dayjs from "dayjs";
import PageFrame from "../../components/Pages/PageFrame";
import YearWiseTable from "../../components/Tables/YearWiseTable";
import usePageDepartment from "../../hooks/usePageDepartment";
import useAuth from "../../hooks/useAuth";
import { toLocalDayBoundary } from "../../utils/dateRange";
import {
  DEFAULT_PAGE_SIZE,
  PAGE_SIZE_OPTIONS,
} from "../../constants/pagination";

const defaultChecklist = [
  { name: "Desk is cleaned", checked: false },
  { name: "Chairs are clean and neatly arranged", checked: false },
  { name: "AC is cooling", checked: false },
  {
    name: "TV, HDMI cable, LAN cable are available and active",
    checked: false,
  },
  { name: "TV & AC remotes in place", checked: false },
  { name: "Air freshener sprayed", checked: false },
  { name: "Water bottle & glass placed", checked: false },
  { name: "Tissue placed on the table", checked: false },
];

const ManageMeetings = ({ financeView = false }) => {
  const axios = useAxiosPrivate();
  const navigate = useFinanceNavigate();
  const { auth } = useAuth();
  const roleTitles = auth?.user?.role?.map((role) => role?.roleTitle) || [];
  const [checklistModalOpen, setChecklistModalOpen] = useState(false);
  const [selectedMeetingId, setSelectedMeetingId] = useState(null);
  const [checklists, setChecklists] = useState({});
  const department = usePageDepartment();
  const isFinance = department?.name === "Finance";
  const isTechDepartment = auth?.user?.departments?.some(
    (dept) => dept._id === "6798ba9de469e809084e2494",
  );
  const departmentNames =
    auth?.user?.departments?.map((dept) => dept?.name?.trim()) || [];
  const [newItem, setNewItem] = useState("");
  const [modalMode, setModalMode] = useState("update"); // 'update', or 'view'
  const [selectedMeeting, setSelectedMeeting] = useState(null);
  const [detailsModal, setDetailsModal] = useState(false);
  const [submittedChecklists, setSubmittedChecklists] = useState({});
  const [pagination, setPagination] = useState({
    page: 1,
    limit: DEFAULT_PAGE_SIZE,
    total: 0,
  });
  const [meetingSearch, setMeetingSearch] = useState("");
  const [debouncedMeetingSearch, setDebouncedMeetingSearch] = useState("");

  useEffect(() => {
    const timeoutId = setTimeout(
      () => setDebouncedMeetingSearch(meetingSearch.trim()),
      400,
    );
    return () => clearTimeout(timeoutId);
  }, [meetingSearch]);

  const handleMeetingSearchChange = useCallback((value) => {
    setMeetingSearch(value);
    setPagination((current) => ({ ...current, page: 1 }));
  }, []);
  const initialMeetingDateRange = useMemo(
    () => ({
      startDate: dayjs().startOf("month").toDate(),
      endDate: dayjs().endOf("month").toDate(),
      key: "selection",
    }),
    [],
  );
  const [meetingDateRange, setMeetingDateRange] = useState(
    initialMeetingDateRange,
  );
  const meetingDateRangeRef = useRef(initialMeetingDateRange);
  const meetingFilters = useMemo(
    () => ({
      startDate: toLocalDayBoundary(meetingDateRange.startDate),
      endDate: toLocalDayBoundary(meetingDateRange.endDate, true),
    }),
    [meetingDateRange],
  );
  const handleMeetingDateFilterChange = useCallback(({ selectedRange }) => {
    if (!selectedRange?.startDate || !selectedRange?.endDate) return;

    const currentRange = meetingDateRangeRef.current;
    const currentStart = new Date(currentRange.startDate).getTime();
    const currentEnd = new Date(currentRange.endDate).getTime();
    const nextStart = new Date(selectedRange.startDate).getTime();
    const nextEnd = new Date(selectedRange.endDate).getTime();

    if (currentStart === nextStart && currentEnd === nextEnd) return;

    meetingDateRangeRef.current = selectedRange;
    setMeetingDateRange(selectedRange);
    setPagination((current) => ({ ...current, page: 1 }));
  }, []);
  const [currentTime, setCurrentTime] = useState(() =>
    dayjs().second(0).millisecond(0),
  );
  const adminTimingRoles = [
    "Admin Admin",
    "Admin Manager",
    "Admin Employee",
    "Administration Admin",
    "Administration Manager",
    "Administration Employee",
  ];
  const isAdminTimingUser =
    roleTitles.some((roleTitle) => adminTimingRoles.includes(roleTitle)) ||
    departmentNames.some((deptName) =>
      ["Admin", "Administration"].includes(deptName),
    );
  const meetingDateEditRoles = [
    "Super Admin",
    "Master Admin",
    "Tech Admin",
    "Tech Employee",
  ];
  const canEditMeetingDate = roleTitles.some((roleTitle) =>
    meetingDateEditRoles.includes(roleTitle),
  );
  const hasSpecialEditWindowAccess = isAdminTimingUser || canEditMeetingDate;
  const isAdminTimingRestrictedUser = isAdminTimingUser;

  const statusColors = {
    Available: { bg: "#E3F2FD", text: "#0D47A1" },
    Occupied: { bg: "#ECEFF1", text: "#37474F" },
    Cleaning: { bg: "#E0F2F1", text: "#00796B" },
    Pending: { bg: "#FFFDE7", text: "#F57F17" },
    "In Progress": { bg: "#FBE9E7", text: "#BF360C" },
  };

  // const meetings = useSelector((state) => state.meetings?.data);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTime(dayjs().second(0).millisecond(0));
    }, 60 * 1000);

    return () => clearInterval(interval);
  }, []);

  //-----------------------API-----------------------------//
  //-------------------------------API-------------------------------//
  const { data: employees = [], isLoading: isEmployeesLoading } = useQuery({
    queryKey: ["biznest-participants"],
    queryFn: async () => {
      const response = await axios.get("/api/users/fetch-users");
      return response.data
        .filter((user) => user._id !== auth.user?._id)
        .filter((u) => u.isActive === true);
    },
  });
  const { data: clientDetails = [], isLoading: isClientDetailsLoading } =
    useQuery({
      queryKey: ["clientsData"],
      queryFn: async () => {
        const response = await axios.get("/api/sales/co-working-clients");
        return response.data;
      },
    });

  const selectedMeetingClientId = useMemo(() => {
    if (selectedMeeting?.clientId) return selectedMeeting.clientId;

    const meetingClientName = String(selectedMeeting?.client || "")
      .trim()
      .toLowerCase();

    if (!meetingClientName) return null;

    const matchingClient = clientDetails.find((client) =>
      [client?.clientName, client?.clientInvoiceName, client?.brandName].some(
        (name) =>
          String(name || "")
            .trim()
            .toLowerCase() === meetingClientName,
      ),
    );

    return matchingClient?._id || null;
  }, [clientDetails, selectedMeeting?.client, selectedMeeting?.clientId]);

  // console.log("clientDetails", clientDetails);
  const { data: clientEmployees = [], isLoading: isClientEmployeesLoading } =
    useQuery({
      queryKey: ["client-participants", selectedMeetingClientId],
      enabled: Boolean(selectedMeetingClientId),
      queryFn: async () => {
        const response = await axios.get(
          "/api/sales/co-working-client-members",
          {
            params: { clientId: selectedMeetingClientId, active: true },
          },
        );

        return Array.isArray(response.data) ? response.data : [];
      },
    });
  //-------------------------------API-------------------------------//
  //-----------------------API-----------------------------//

  //-----------------------------Form--------------------------------//
  const {
    handleSubmit: cancelMeetingSubmit,
    control: cancelMeetingControl,
    reset: resetCancelMeeting,
    formState: { errors: cancelMeetingErrors },
  } = useForm({
    defaultValues: {
      reason: "",
    },
  });
  const {
    handleSubmit: extendMeetingSubmit,
    control: extendMeetingControl,
    reset: resetExtendMeeting,
    formState: { errors: extendMeetingErrors },
  } = useForm({
    mode: "onChange",
    defaultValues: {
      newEndTime: null,
    },
  });

  const {
    handleSubmit: handleEditMeetingSubmit,
    control: editControl,
    setValue: setEditValue,
    getValues,
    formState: { errors: editErrors },
  } = useForm({
    defaultValues: {
      date: null,
      startTime: null,
      endTime: null,
      internalParticipants: [],
      clientParticipants: [],
    },
  });

  const { mutate: updateMeeting, isPending: isUpdatePending } = useMutation({
    mutationKey: ["update-meeting"],
    mutationFn: async (data) => {
      const response = await axios.patch(
        "/api/meetings/update-meeting-details",
        // { ...data, meetingId: selectedMeetingId, internalParticipants: [] }
        { ...data, meetingId: selectedMeetingId },
      );
      return response.data;
    },
    onSuccess: (data) => {
      toast.success(data.message || "UPDATED");
      queryClient.invalidateQueries({ queryKey: ["meetings"] });
      setDetailsModal(false);
    },
    onError: (error) => {
      toast.error(error.response.data.message || "Failed to update meeting");
    },
  });

  const onEditSubmit = (data) => {
    const mapParticipantIds = (participants = []) =>
      participants
        .map((participant) =>
          typeof participant === "string" ? participant : participant?._id,
        )
        .filter(Boolean);
    const payload = {
      ...data,
      date: data.date ? dayjs(data.date).toISOString() : undefined,
      startTime: data.startTime ? dayjs(data.startTime).toISOString() : null,
      endTime: data.endTime ? dayjs(data.endTime).toISOString() : null,
      // internalParticipants: data.internalParticipants?.map((p) => p._id),
      // clientParticipants: data.clientParticipants?.map((p) => p._id),
      internalParticipants: mapParticipantIds(data.internalParticipants),
      clientParticipants: mapParticipantIds(data.clientParticipants),
    };
    updateMeeting(payload);
    console.log("Final payload:", payload);
    // Send `payload` in your mutation or API call
  };

  useEffect(() => {
    if (selectedMeeting) {
      setEditValue("date", dayjs(new Date(selectedMeeting.startTime)));
      setEditValue("startTime", dayjs(new Date(selectedMeeting.startTime)));
      setEditValue("endTime", dayjs(new Date(selectedMeeting.endTime)));

      const formattedInternal =
        selectedMeeting.participants
          ?.filter((p) => p?.firstName)
          .map((p) => ({
            _id: p._id,
            firstName: p.firstName,
            lastName: p.lastName,
            email: p.email,
          })) || [];

      const formattedExternal =
        selectedMeeting.participants
          ?.filter((p) => p?.employeeName)
          .map((p) => ({
            _id: p._id,
            employeeName: p.employeeName,
            email: p.email,
          })) || [];
      //   selectedMeeting.participants?.map((p) => ({
      //     _id: p._id,
      //     firstName: p.firstName,
      //     lastName: p.lastName,
      //     email: p.email,
      //   })) || [];

      // const formattedExternal =
      //   selectedMeeting.participants?.map((p) => ({
      //     _id: p._id,
      //     employeeName: p.employeeName,
      //     email: p.email,
      //   })) || [];

      setEditValue("internalParticipants", formattedInternal);
      setEditValue("clientParticipants", formattedExternal);
    }
  }, [selectedMeeting, setEditValue]);

  //-----------------------------Form--------------------------------//

  //------------------------------API--------------------------------//
  const { data: meetings = [], isLoading: isMeetingsLoading } = useQuery({
    queryKey: financeView
      ? [
          "meetings",
          "finance-internal-meetings",
          meetingFilters.startDate,
          meetingFilters.endDate,
          pagination.page,
          pagination.limit,
          debouncedMeetingSearch,
        ]
      : [
          "meetings",
          "internal-meetings",
          meetingFilters.startDate,
          meetingFilters.endDate,
          pagination.page,
          pagination.limit,
          debouncedMeetingSearch,
        ],
    placeholderData: keepPreviousData,
    queryFn: async () => {
      const response = await axios.get("/api/meetings/get-meetings", {
        params: financeView
          ? {
              startDate: meetingFilters.startDate,
              endDate: meetingFilters.endDate,
              type: "internal",
              includeInternalPaymentRevenue: true,
              page: pagination.page,
              limit: pagination.limit,
              search: debouncedMeetingSearch || undefined,
              searchContext: "internal-table",
            }
          : {
              startDate: meetingFilters.startDate,
              endDate: meetingFilters.endDate,
              type: "internal",
              completed: "false",
              page: pagination.page,
              limit: pagination.limit,
              search: debouncedMeetingSearch || undefined,
              searchContext: "internal-table",
            },
      });
      const responsePagination = response.data.pagination || response.data;

      setPagination((current) => ({
        page: Number(responsePagination.page) || current.page,
        limit: Number(responsePagination.limit) || current.limit,
        total: Number(responsePagination.total) || 0,
      }));

      return Array.isArray(response.data)
        ? response.data
        : response.data.data || [];
    },
  });
  const filteredMeetings = meetings.filter(
    (item) =>
      (financeView ||
        (item.meetingStatus !== "Completed" &&
          item.meetingStatus !== "Cancelled")) &&
      item.meetingType === "Internal",
  );

  const transformedMeetings = filteredMeetings.map((meeting, index) => ({
    ...(() => {
      console.log("meeting booked", meeting.booked);
      const client = clientDetails.find((c) => c.clientName === meeting.client);
      const meetingMonth = dayjs(meeting.date);
      const monthHistory = client?.meetingCreditBalanceHistory?.find(
        (history) =>
          dayjs(history.monthStartDate).isSame(meetingMonth, "month"),
      );
      const totalMonthlyCredit = Number(client?.totalMeetingCredits || 0);

      let monthlyRemainingCredit = totalMonthlyCredit;

      if (monthHistory) {
        monthlyRemainingCredit = Number(monthHistory.remainingCredit || 0);
      } else if (meetingMonth.isSame(dayjs(), "month")) {
        monthlyRemainingCredit = Number(client?.meetingCreditBalance || 0);
      }

      return {
        monthlyRemainingCredit: monthlyRemainingCredit.toFixed(2),
      };
    })(),
    ...meeting,
    date: meeting.date,
    bookedBy: meeting.bookedBy
      ? `${meeting.bookedBy.firstName} ${meeting.bookedBy.lastName}`
      : meeting.externalBookedBy
        ? typeof meeting.externalBookedBy === "string"
          ? meeting.externalBookedBy
          : `${meeting.externalBookedBy.firstName ?? ""} ${meeting.externalBookedBy.lastName ?? ""}`.trim()
        : meeting.clientBookedBy?.employeeName || "Unknown",
    bookedById: meeting.bookedBy ? meeting.bookedBy._id : "",
    displayMeetingStatus: getMeetingDisplayStatus(meeting),
    startTime: meeting.startTime,
    scheduledEndTime: meeting.endTime,
    endTime:
      meeting.extendTime > meeting.endTime
        ? meeting.extendTime
        : meeting.endTime,
    extendTime: meeting.extendTime,
    srNo: (pagination.page - 1) * pagination.limit + index + 1,
    company: meeting.client || "",
    clientBookedBy: meeting.clientBookedBy || "",
    building: meeting.location?.building?.buildingName || "",
    department: getMeetingDepartmentLabel(meeting),
    // meetingCreditBalance: clientDetails.find((c) => c.clientName === meeting.client)?.meetingCreditBalance.toFixed(2) || "0.00",
  }));

  const canEditMeeting = (meeting) => {
    if (!meeting) return false;
    if (meeting.bookingSlots?.length > 1) return false;
    if (
      meeting.meetingStatus === "Cancelled" ||
      meeting.meetingStatus === "Completed"
    ) {
      return false;
    }

    const meetingStart = dayjs(meeting.startTime);

    if (meetingStart.isAfter(currentTime)) {
      return true;
    }

    if (!hasSpecialEditWindowAccess) {
      return false;
    }

    return true;
  };

  const getEditTimeBounds = (meetingTime) => {
    if (!meetingTime) return {};

    const originalTime = dayjs(meetingTime);

    if (isAdminTimingRestrictedUser) {
      return {
        minTime: isAdminTimingBufferExpired
          ? originalTime
          : originalTime.subtract(30, "minute"),
      };
    }

    if (isTechDepartment) return {};

    return {
      minTime: originalTime,
    };
  };

  const isAdminTimingBufferExpired =
    isAdminTimingRestrictedUser &&
    selectedMeeting?.startTime &&
    currentTime.isAfter(dayjs(selectedMeeting.startTime).add(30, "minute"));

  // API mutation for submitting housekeeping tasks
  const housekeepingMutation = useMutation({
    mutationFn: async (data) => {
      await axios.patch("/api/meetings/create-housekeeping-tasks", data);
    },
    onSuccess: async () => {
      queryClient.invalidateQueries({ queryKey: ["meetings"] });
      setSubmittedChecklists((prev) => ({
        ...prev,
        [selectedMeetingId]: true,
      }));
      toast.success("Checklist completed");
      handleCloseChecklistModal();
    },

    onError: () => {
      toast.error("Failed to submit checklist");
    },
  });

  const { mutate: cancelMeeting, isPending: isCancelPending } = useMutation({
    mutationFn: async (data) => {
      const respone = await axios.patch(
        `/api/meetings/cancel-meeting/${selectedMeetingId}`,
        data,
      );
      queryClient.invalidateQueries({ queryKey: ["meetings"] });
      return respone.data;
    },
    onSuccess: (data) => {
      toast.success(data.message);
    },
    onError: (error) => {
      toast.error(error.response.data.message);
    },
  });

  const { mutate: extendMeeting, isPending: isExtendPending } = useMutation({
    mutationFn: async (data) => {
      const respone = await axios.patch(`/api/meetings/extend-meeting`, data);
      queryClient.invalidateQueries({ queryKey: ["meetings"] });
      return respone.data;
    },
    onSuccess: (data) => {
      toast.success(data.message);
      setDetailsModal(false);
      resetExtendMeeting();
    },
    onError: (error) => {
      toast.error(error.response.data.message);
    },
  });
  const { mutate: completeMeeting, isPending: isCompletePending } = useMutation(
    {
      mutationFn: async (data) => {
        const respone = await axios.patch(
          `/api/meetings/update-meeting-status`,
          data,
        );
        queryClient.invalidateQueries({ queryKey: ["meetings"] });
        return respone.data;
      },
      onSuccess: (data) => {
        toast.success(data.message);
      },
      onError: (error) => {
        toast.error(error.response.data.message);
      },
    },
  );
  //------------------------------API--------------------------------//

  // Initialize checklists when meetings are loaded
  useEffect(() => {
    if (meetings.length > 0) {
      const initialChecklists = {};
      meetings.forEach((meeting) => {
        initialChecklists[meeting._id] = {
          defaultItems: [...defaultChecklist],
          customItems: [],
        };
      });
      setChecklists(initialChecklists);
    }
  }, [meetings]);

  //---------------------------------Event handlers----------------------------------------//

  const handleOpenChecklistModal = (mode, meetingId) => {
    setModalMode(mode);
    setSelectedMeetingId(meetingId);
    setChecklistModalOpen(true); // ✅ Open checklist modal
  };

  const handleExtendMeetingModal = (mode, meetingId) => {
    setModalMode(mode);
    setSelectedMeeting(meetingId);
    setDetailsModal(true);
  };

  const handleOngoing = (mode, meetingId) => {
    setSelectedMeetingId(meetingId);
    completeMeeting({
      meetingId: meetingId,
      status: "Ongoing",
    });
  };
  const handleCompleted = (mode, meetingId) => {
    setSelectedMeetingId(meetingId);
    completeMeeting({
      meetingId: meetingId,
      status: "Completed",
    });
  };

  const handleCloseChecklistModal = () => {
    setChecklistModalOpen(false);
    setSelectedMeetingId(null);
  };
  const handleSelectedMeeting = (mode, data) => {
    setModalMode(mode);
    setSelectedMeeting(data);
    setSelectedMeetingId(data._id);
    setDetailsModal(true);
  };
  const handleEditMeeting = (mode, data) => {
    setModalMode(mode);
    setSelectedMeeting(data);
    setSelectedMeetingId(data._id);
    setDetailsModal(true);
  };

  const handleAddChecklistItem = () => {
    if (!newItem.trim() || !selectedMeetingId) return;
    setChecklists((prev) => {
      const updatedCustomItems = [
        ...prev[selectedMeetingId].customItems,
        { name: newItem.trim(), checked: false },
      ];
      return {
        ...prev,
        [selectedMeetingId]: {
          ...prev[selectedMeetingId],
          customItems: updatedCustomItems,
        },
      };
    });
    setNewItem("");
  };

  const handleToggleChecklistItem = (index, type) => {
    if (!selectedMeetingId) return;
    setChecklists((prev) => {
      const updatedItems = prev[selectedMeetingId][type].map((item, i) =>
        i === index ? { ...item, checked: !item.checked } : item,
      );
      return {
        ...prev,
        [selectedMeetingId]: {
          ...prev[selectedMeetingId],
          [type]: updatedItems,
        },
      };
    });
  };

  const handleRemoveChecklistItem = (index) => {
    if (!selectedMeetingId) return;
    setChecklists((prev) => {
      const updatedCustomItems = prev[selectedMeetingId].customItems.filter(
        (_, i) => i !== index,
      );
      return {
        ...prev,
        [selectedMeetingId]: {
          ...prev[selectedMeetingId],
          customItems: updatedCustomItems,
        },
      };
    });
  };

  const isSubmitDisabled = () => {
    if (!selectedMeetingId) return true;
    const { defaultItems, customItems } = checklists[selectedMeetingId] || {
      defaultItems: [],
      customItems: [],
    };
    return [...defaultItems, ...customItems].some((item) => !item.checked);
  };

  const handleSubmitChecklist = async () => {
    if (!selectedMeetingId) return;

    const selectedMeeting = meetings.find(
      (meeting) => meeting._id === selectedMeetingId,
    );
    if (!selectedMeeting) return;

    const { defaultItems = [], customItems = [] } =
      checklists[selectedMeetingId] || {};

    const allCheckedItems = [...defaultItems, ...customItems].filter(
      (item) => item.checked,
    );

    const housekeepingTasks = allCheckedItems.map((item) => ({
      name: item.name,
      status: "Completed",
    }));

    const payload = {
      meetingId: selectedMeetingId,
      roomName: selectedMeeting.roomName,
      housekeepingTasks,
    };

    housekeepingMutation.mutate(payload);
  };

  //---------------------------------Event handlers----------------------------------------//

  const getAvatarName = (participant) => {
    if (participant.firstName && participant.lastName) {
      return `${participant.firstName}+${participant.lastName}`;
    }

    // External participants (client side)
    if (participant.employeeName) {
      return participant.employeeName.replace(/\s+/g, "+");
    }

    return "User";
  };

  const { mutate: verifyPayment, isPending: isVerifyingPayment } = useMutation({
    mutationFn: async ({ meetingId, status }) => {
      const response = await axios.patch(
        "/api/meetings/update-meeting-payment-status",
        { meetingId, status },
      );
      return response.data;
    },
    onSuccess: async (data, { status }) => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["meetings"] }),
        queryClient.invalidateQueries({ queryKey: ["meetings-revenue"] }),
      ]);
      if (status === "Completed") {
        toast.success(
          "Verification Completed. Please Upload the Invoice in Billing",
        );
        navigate(
          "/app/dashboard/finance-dashboard/billing/client-invoicing/meeting-revenue-invoicing",
          { replace: true },
        );
      } else {
        toast.success(data.message);
      }
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || error.message);
      if (error.response?.status === 409) {
        queryClient.invalidateQueries({
          queryKey: ["meetings", "finance-internal-meetings"],
        });
      }
    },
  });

  const requiresPayment = (meeting) =>
    meeting.creditsExceeded && meeting.meetingStatus !== "Cancelled";

  const columns = [
    { field: "srNo", headerName: "Sr No" },
    { field: "client", headerName: "Company" },
    { field: "bookedBy", headerName: "Booked By" },
    { field: "building", headerName: "Building" },
    { field: "roomName", headerName: "Room Name" },
    {
      field: "date",
      headerName: "Date",
      cellRenderer: (params) => params.value,
    },
    {
      field: "startTime",
      headerName: "Start Time",
      cellRenderer: (params) => humanTime(params.value),
    },
    {
      field: "endTime",
      headerName: "End Time",
      cellRenderer: (params) => humanTime(params.value),
    },
    {
      field: "monthlyRemainingCredit",
      headerName: "Remaining Credit",
      cellRenderer: (params) => params.value,
    },
    // {
    //   field: "extendTime",
    //   headerName: "Extended Time",
    //   cellRenderer: (params) => humanTime(params.value) || "-",
    // },
    {
      field: "displayMeetingStatus",
      headerName: "Meeting Status",
      sort: "desc",
      cellRenderer: MeetingStatusChip,
    },
    {
      field: "housekeepingStatus",
      headerName: "Housekeeping Status",
      cellRenderer: (params) => {
        return (
          <Chip
            label={params.value || ""}
            sx={{
              backgroundColor: statusColors[params.value]?.bg || "#F5F5F5",
              color: statusColors[params.value]?.text || "#000",
              fontWeight: "bold",
            }}
          />
        );
      },
    },
    {
      field: "participants",
      headerName: "Participants",
      cellRenderer: (params) => {
        const participants = Array.isArray(params.data?.participants)
          ? params.data?.participants
          : [];
        return (
          <div className="flex justify-start items-center">
            <AvatarGroup max={4}>
              {participants?.map((participant, index) => {
                return (
                  <Avatar
                    key={index}
                    alt={participant.firstName}
                    // src={participant.avatar}
                    // src="https://ui-avatars.com/api/?name=Alice+Johnson&background=random"
                    src={`https://ui-avatars.com/api/?name=${getAvatarName(
                      participant,
                    )}&background=random`}
                    sx={{ width: 23, height: 23 }}
                  />
                );
              })}
            </AvatarGroup>
          </div>
        );
      },
    },
    ...(financeView
      ? [
          {
            colId: "internalPaymentStatus",
            headerName: "Payment Status",
            valueGetter: ({ data }) =>
              !requiresPayment(data)
                ? "Not Required"
                : isMeetingPaid(data.paymentStatus)
                  ? "Paid"
                  : "Unpaid",
            cellRenderer: ({ value }) => <MeetingPaymentChip status={value} />,
          },
          {
            colId: "internalFinanceStatus",
            headerName: "Finance Status",
            minWidth: 150,
            pinned: "right",
            valueGetter: ({ data }) => {
              if (requiresPayment(data)) return getMeetingFinanceStatus(data);
              const credits = data.creditsUsed ?? 0;
              return "Credits used";
            },
            cellRenderer: ({ value }) => (
              <MeetingFinanceStatusChip status={value} />
            ),
          },
        ]
      : []),
    {
      field: "action",
      headerName: "Action",
      pinned: "right",
      cellRenderer: (params) => {
        if (financeView) {
          const meeting = params.data;
          const step =
            meetingPaymentVerification[
              meeting.paymentVerification || "Pending"
            ];
          const canVerify =
            requiresPayment(meeting) &&
            isMeetingPaid(meeting.paymentStatus) &&
            meeting.paymentRevenue &&
            step?.next;

          return (
            <div className="flex items-center gap-2">
              <ViewMeetingButton
                onClick={() => handleSelectedMeeting("viewDetails", meeting)}
              />
              {canVerify && (
                <ThreeDotMenu
                  disabled={isVerifyingPayment}
                  menuItems={[
                    {
                      label: step.action,
                      onClick: () =>
                        verifyPayment({
                          meetingId: meeting._id,
                          status: step.next,
                        }),
                    },
                  ]}
                />
              )}
            </div>
          );
        }

        const status = params.data.meetingStatus;
        const housekeepingStatus = params.data.housekeepingStatus;

        const isUpcoming = status === "Upcoming";
        const isCancelled = status === "Cancelled";
        const isOngoing = status === "Ongoing";
        const isCompleted = status === "Completed";
        const isHousekeepingPending = housekeepingStatus === "Pending";
        const isHousekeepingCompleted = housekeepingStatus === "Completed";
        const meetingStartTime = dayjs(params.data.startTime);
        const hasReachedStartTime =
          meetingStartTime.isValid() && !currentTime.isBefore(meetingStartTime);
        const isEditAllowed = canEditMeeting(params.data);
        const isMonthBooking = params.data.bookingSlots?.length > 1;
        const lastSlotEnd = isMonthBooking
          ? dayjs(params.data.bookingSlots.at(-1).endTime)
          : null;
        const editMenuItem = {
          label: "Edit",
          onClick: () => handleEditMeeting("edit", params.data),
        };

        const menuItems = isCompleted
          ? isMonthBooking
            ? []
            : [editMenuItem]
          : [
              !isOngoing &&
                !isHousekeepingCompleted && {
                  label: "Update Checklist",
                  onClick: () =>
                    handleOpenChecklistModal("update", params.data._id),
                },
              isEditAllowed && editMenuItem,
              !isOngoing &&
                hasReachedStartTime &&
                !isHousekeepingPending && {
                  label: "Mark As Ongoing",
                  onClick: () => handleOngoing("ongoing", params.data._id),
                },
              !isUpcoming &&
                (!isMonthBooking || currentTime.isAfter(lastSlotEnd)) && {
                  label: "Mark As Completed",
                  onClick: () => handleCompleted("complete", params.data._id),
                },
              !isUpcoming &&
                !isMonthBooking && {
                  label: "Extend Meeting",
                  onClick: () =>
                    handleExtendMeetingModal("extend", params.data),
                },
              isUpcoming &&
                !isMonthBooking && {
                  label: "Cancel",
                  onClick: () => handleSelectedMeeting("cancel", params.data),
                },
            ].filter(Boolean);

        return (
          <div className="flex gap-2 items-center">
            <ViewMeetingButton
              onClick={() => handleSelectedMeeting("viewDetails", params.data)}
            />

            {!financeView &&
              !isFinance &&
              !isCancelled &&
              menuItems.length > 0 && <ThreeDotMenu menuItems={menuItems} />}
          </div>
        );
      },
    },
  ];

  return (
    <div className="flex min-w-0 w-full max-w-full flex-col gap-4">
      <PageFrame className="min-w-0 w-full max-w-full">
        <div className="min-w-0 w-full max-w-full overflow-x-auto">
          <YearWiseTable
            search
            dateColumn={"date"}
            initialDateRange={initialMeetingDateRange}
            onDateFilterChange={handleMeetingDateFilterChange}
            tableTitle={"Manage Meetings"}
            data={transformedMeetings || []}
            loading={isMeetingsLoading && meetings.length === 0}
            columns={columns}
            serverPagination
            pageSizeOptions={PAGE_SIZE_OPTIONS}
            paginationPageSize={pagination.limit}
            paginationPage={pagination.page}
            paginationTotal={pagination.total}
            onPaginationPageChange={(page) =>
              setPagination((current) => ({ ...current, page }))
            }
            onPaginationPageSizeChange={(limit) =>
              setPagination((current) =>
                current.limit === limit
                  ? current
                  : { ...current, page: 1, limit },
              )
            }
            serverSearch
            searchValue={meetingSearch}
            onSearchChange={handleMeetingSearchChange}
          />
        </div>
      </PageFrame>

      {/* Checklist Modal */}
      <MuiModal
        open={checklistModalOpen}
        onClose={handleCloseChecklistModal}
        title={"Checklist"}
      >
        <Box
          sx={{
            maxHeight: "80vh",
            display: "flex",
            flexDirection: "column",
            overflow: "hidden",
            justifyContent: "start",
            alignItems: "start",
          }}
        >
          {/* Scrollable Checklist Section */}
          <div className="h-[60vh] overflow-y-auto w-full">
            <span className="text-subtitle text-primary font-pmedium">
              Default Tasks
            </span>
            <List>
              {checklists[selectedMeetingId]?.defaultItems?.map(
                (item, index) => (
                  <ListItem key={index}>
                    <Checkbox
                      disabled={modalMode === "view"}
                      checked={item.checked}
                      onChange={() =>
                        handleToggleChecklistItem(index, "defaultItems")
                      }
                    />
                    {item.name}
                  </ListItem>
                ),
              )}
            </List>

            {checklists[selectedMeetingId]?.customItems?.length > 0 && (
              <>
                <span className="text-subtitle text-primary font-pmedium">
                  Custom Tasks
                </span>
                <List sx={{ width: "100%" }}>
                  {checklists[selectedMeetingId]?.customItems.map(
                    (item, index) => (
                      <ListItem key={index} sx={{ width: "100%" }}>
                        <div className="flex items-center justify-between w-full">
                          <div>
                            <Checkbox
                              disabled={modalMode === "view"}
                              checked={item.checked}
                              onChange={() =>
                                handleToggleChecklistItem(index, "customItems")
                              }
                            />
                            {item.name}
                          </div>
                          <div>
                            {modalMode === "update" && (
                              <IconButton
                                onClick={() => handleRemoveChecklistItem(index)}
                                color="error"
                              >
                                <Delete />
                              </IconButton>
                            )}
                          </div>
                        </div>
                      </ListItem>
                    ),
                  )}
                </List>
              </>
            )}

            {/* Add New Checklist Item Section */}
            {modalMode === "update" && (
              <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                <TextField
                  fullWidth
                  label="Add Checklist Task"
                  value={newItem}
                  size="small"
                  onChange={(e) => setNewItem(e.target.value)}
                />
                <PrimaryButton
                  title={"Add"}
                  handleSubmit={handleAddChecklistItem}
                  externalStyles={{ whiteSpace: "nowrap" }} // Prevents text from wrapping
                />
              </Box>
            )}
          </div>

          {/* Sticky Footer Section */}
          {modalMode === "update" && (
            <div className="p-4 bg-white flex justify-center items-center w-full">
              {/* todo - PrimaryButton needs a disabled look */}
              <Button
                variant="contained"
                disabled={isSubmitDisabled()}
                onClick={handleSubmitChecklist}
              >
                Submit
              </Button>
            </div>
          )}
        </Box>
      </MuiModal>
      <MuiModal
        // title={"Meeting Details"}
        title={
          modalMode === "viewDetails"
            ? "Meeting Details"
            : modalMode === "cancel"
              ? "Cancel Meeting"
              : modalMode === "extend"
                ? "Extend Meeting"
                : modalMode === "edit"
                  ? "Edit Meeting"
                  : ""
        }
        open={detailsModal}
        onClose={() => setDetailsModal(false)}
      >
        {modalMode === "viewDetails" && selectedMeeting && (
          <InternalMeetingDetails meeting={selectedMeeting}>
            {financeView && selectedMeeting.creditsExceeded && (
              <>
                <div className="pt-4 font-bold">Payment Details</div>
                <DetalisFormatted
                  title="Invoice Date"
                  detail={selectedMeeting.invoiceDate
                    ? dayjs(selectedMeeting.invoiceDate.slice(0, 10)).format("DD MMM YYYY")
                    : "N/A"}
                />
                <DetalisFormatted
                  title="Payment Status"
                  detail={selectedMeeting.paymentStatus}
                />
                <DetalisFormatted
                  title="Finance Status"
                  detail={getMeetingFinanceStatus(selectedMeeting)}
                />
                <DetalisFormatted
                  title="Payment Mode"
                  detail={selectedMeeting.paymentMode || "N/A"}
                />
                {selectedMeeting.paymentRevenue?.meetingCount > 1 && (
                  <DetalisFormatted
                    title="Meetings in This Payment"
                    detail={selectedMeeting.paymentRevenue.meetingCount}
                  />
                )}
                <DetalisFormatted
                  title="Total Payment Amount"
                  detail={`INR ${inrFormat(selectedMeeting.paymentRevenue?.totalAmount ?? selectedMeeting.paymentAmount)}`}
                />
                {(selectedMeeting.paymentRevenue?.proof ||
                  selectedMeeting.paymentProof) && (
                  <DetalisFormatted
                    title="Payment Proof"
                    detail={
                      <a
                        href={
                          selectedMeeting.paymentRevenue?.proof ||
                          selectedMeeting.paymentProof
                        }
                        target="_blank"
                        rel="noreferrer"
                        className="text-primary underline"
                      >
                        View File
                      </a>
                    }
                  />
                )}
              </>
            )}
          </InternalMeetingDetails>
        )}
        {modalMode === "cancel" && (
          <div>
            <form
              className="flex flex-col gap-4"
              onSubmit={cancelMeetingSubmit((data) => {
                cancelMeeting({
                  meetingId: selectedMeeting?.meetingId,
                  reason: data.reason,
                });
                resetCancelMeeting();
                setDetailsModal(false);
              })}
            >
              <Controller
                name="reason"
                control={cancelMeetingControl}
                rules={{ required: "Reason for cancellation is required" }}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label={"Reason"}
                    fullWidth
                    size="small"
                    multiline
                    rows={4}
                    error={!!cancelMeetingErrors.reason}
                    helperText={cancelMeetingErrors.reason?.message}
                  />
                )}
              />
              <div className="flex w-full">
                <PrimaryButton
                  title={"Cancel Meeting"}
                  type={"submit"}
                  disabled={isCancelPending}
                  isLoading={isCancelPending}
                  externalStyles={"w-full"}
                />
              </div>
            </form>
          </div>
        )}
        {modalMode === "extend" && (
          <div>
            <form
              className="flex flex-col gap-4"
              onSubmit={extendMeetingSubmit((data) => {
                extendMeeting({
                  meetingId: selectedMeeting?._id,
                  newEndTime: data.newEndTime,
                });
              })}
            >
              <div className="flex flex-col gap-4">
                <span className="text-content">Meeting Details</span>
                <hr />
              </div>
              <div className="flex justify-between w-full items-center">
                <div>
                  <span>
                    Start Time :{" "}
                    <span>{humanTime(selectedMeeting?.startTime)}</span>
                  </span>
                </div>
                <div>
                  <span>
                    End Time :{" "}
                    <span>{humanTime(selectedMeeting?.endTime)}</span>
                  </span>
                </div>
              </div>
              <Controller
                name="newEndTime"
                control={extendMeetingControl}
                rules={{
                  required: "New end time is required",
                  validate: (value) => {
                    if (!value || !selectedMeeting?.endTime) return true;
                    const originalEnd = dayjs(selectedMeeting.endTime);
                    const newEnd = dayjs(value);

                    if (newEnd.diff(originalEnd, "minute") < 30) {
                      return "New end time must be at least 30 minutes after current end time.";
                    }

                    return true;
                  },
                }}
                render={({ field }) => (
                  <TimePicker
                    {...field}
                    slotProps={{
                      textField: {
                        size: "small",
                        error: !!extendMeetingErrors.newEndTime,
                        helperText: extendMeetingErrors.newEndTime?.message,
                      },
                    }}
                    label={"Select an End Time"}
                  />
                )}
              />

              <PrimaryButton
                title={"Extend Meeting"}
                type={"submit"}
                disabled={isExtendPending}
                isLoading={isExtendPending}
              />
            </form>
          </div>
        )}
        {modalMode === "edit" && (
          <div>
            <form
              onSubmit={handleEditMeetingSubmit(onEditSubmit)}
              className="grid grid-cols-2 gap-4"
            >
              {canEditMeetingDate && (
                <div className="col-span-2">
                  <Controller
                    name="date"
                    control={editControl}
                    rules={{
                      required: "Date is required",
                    }}
                    render={({ field }) => (
                      <DatePicker
                        {...field}
                        label="Date"
                        format="DD-MM-YYYY"
                        slotProps={{
                          textField: {
                            size: "small",
                            fullWidth: true,
                            error: !!editErrors.date,
                            helperText: editErrors.date?.message,
                          },
                        }}
                        onChange={(value) => {
                          field.onChange(value);

                          if (!value) return;

                          const nextDate = dayjs(value);
                          const currentStart = getValues("startTime");
                          const currentEnd = getValues("endTime");

                          if (currentStart) {
                            setEditValue(
                              "startTime",
                              dayjs(currentStart)
                                .year(nextDate.year())
                                .month(nextDate.month())
                                .date(nextDate.date()),
                            );
                          }

                          if (currentEnd) {
                            setEditValue(
                              "endTime",
                              dayjs(currentEnd)
                                .year(nextDate.year())
                                .month(nextDate.month())
                                .date(nextDate.date()),
                            );
                          }
                        }}
                      />
                    )}
                  />
                </div>
              )}
              {/* <Controller
                name="startTime"
                control={editControl}
                rules={{
                  required: "Start time is required",
                }}
                render={({ field }) => (
                  <TimePicker
                    {...field}
                    slotProps={{
                      textField: {
                        size: "small",
                        error: !!editErrors.startTime,
                        helperText: editErrors.startTime?.message,
                      },
                    }}
                    label={"Start Time"}

                  />
                )}
              /> */}
              <Controller
                name="startTime"
                control={editControl}
                rules={{
                  required: "Start time is required",
                }}
                render={({ field }) => (
                  <TimePicker
                    {...field}
                    label="Start Time"
                    {...getEditTimeBounds(selectedMeeting?.startTime)}
                    slotProps={{
                      textField: {
                        size: "small",
                        error: !!editErrors.startTime,
                        helperText: editErrors.startTime?.message,
                      },
                    }}
                    shouldDisableTime={(time, view) => {
                      if (isAdminTimingBufferExpired) return true;
                      if (canEditMeetingDate) return false;
                      const startTime = selectedMeeting.startTime;
                      const timeValue = time.$d;

                      if (!startTime) return false;

                      const startDate = new Date(startTime);
                      const thresholdDate =
                        isAdminTimingRestrictedUser &&
                        !isAdminTimingBufferExpired
                          ? new Date(startDate.getTime() - 30 * 60000)
                          : startDate;

                      if (view === "hours") {
                        return timeValue.getHours() < thresholdDate.getHours();
                      }

                      if (view === "minutes") {
                        const selectedHour = field.value
                          ? new Date(field.value).getHours()
                          : null;

                        return (
                          selectedHour === thresholdDate.getHours() &&
                          timeValue.getMinutes() < thresholdDate.getMinutes()
                        );
                      }

                      // Disable AM/PM
                      //   const currentHour = time.$d.getHours();
                      //    const selectedHour = field.value
                      //   ? new Date(field.value).getHours()
                      //   : null;

                      //   console.log("curr")

                      // if (selectedHour !== null) {

                      //   const isPMSelected = selectedHour >= 12;
                      //   const isAMSelected = selectedHour < 12;

                      //   // Disable AM hours (0–11) if PM is selected
                      //   if (isPMSelected && currentHour < 12) return true;

                      //   // Disable PM hours (12–23) if AM is selected
                      //   if (isAMSelected && currentHour >= 12) return true;
                      // }

                      return false;
                    }}
                  />
                )}
              />

              <Controller
                name="endTime"
                control={editControl}
                rules={{
                  required: "End time is required",
                }}
                render={({ field }) => (
                  <TimePicker
                    {...field}
                    {...getEditTimeBounds(selectedMeeting?.endTime)}
                    slotProps={{
                      textField: {
                        size: "small",
                        error: !!editErrors.endTime,
                        helperText: editErrors.endTime?.message,
                      },
                    }}
                    label={"End Time"}
                    shouldDisableTime={(time, view) => {
                      if (isAdminTimingBufferExpired) return true;
                      if (canEditMeetingDate) return false;
                      const endTime = selectedMeeting.endTime;
                      const timeValue = time.$d;

                      if (!endTime) return false;

                      const endDate = new Date(endTime);
                      const thresholdDate =
                        isAdminTimingRestrictedUser &&
                        !isAdminTimingBufferExpired
                          ? new Date(endDate.getTime() - 30 * 60000)
                          : endDate;

                      if (view === "hours") {
                        return timeValue.getHours() < thresholdDate.getHours();
                      }

                      if (view === "minutes") {
                        const selectedHour = field.value
                          ? new Date(field.value).getHours()
                          : null;

                        return (
                          selectedHour === thresholdDate.getHours() &&
                          timeValue.getMinutes() < thresholdDate.getMinutes()
                        );
                      }

                      return false;
                    }}
                  />

                  // <TimePicker
                  //   {...field}
                  //   label="Start Time"
                  //   slotProps={{
                  //     textField: {
                  //       size: "small",
                  //       error: !!editErrors.startTime,
                  //       helperText: editErrors.startTime?.message,
                  //     },
                  //   }}
                  //   shouldDisableTime={(timeValue, view) => {
                  //     if (!field.value) return false;

                  //     console.log("field",field.value)
                  //     const value = new Date(field.value)
                  //     const selectedHour = value.getHours();
                  //     const selectedMinute = value.getMinutes();

                  //     if (view === "hours") {
                  //       return timeValue < selectedHour;
                  //     }

                  //     if (view === "minutes") {
                  //       // Only restrict minutes if same hour is selected
                  //       return (
                  //         value.getHours() === selectedHour &&
                  //         timeValue < selectedMinute
                  //       );
                  //     }

                  //     return false;
                  //   }}
                  // />
                )}
              />
              {isAdminTimingBufferExpired && !editErrors.startTime?.message && (
                <div className="col-span-2 -mt-2 text-[12px] text-[#d32f2f]">
                  You have exceeded the 30 min buffer to Edit the timings.{" "}
                  "Please Raise a Ticket" to fix
                </div>
              )}
              {!selectedMeeting?.clientBookedBy ? (
                <div className="col-span-2">
                  <Controller
                    name="internalParticipants"
                    control={editControl}
                    render={({ field }) => {
                      const selectedParticipantIds =
                        field.value?.map((p) => p._id) || [];
                      const bookedById = selectedMeeting?.bookedById;

                      const availableOptions = employees.filter(
                        (emp) =>
                          !selectedParticipantIds.includes(emp._id) &&
                          emp._id !== bookedById,
                      );

                      const mergedOptions = [
                        ...field.value,
                        ...availableOptions,
                      ];

                      return (
                        <Autocomplete
                          {...field}
                          multiple
                          options={mergedOptions}
                          getOptionLabel={(option) =>
                            `${option.firstName} ${option.lastName}`
                          }
                          value={field.value || []}
                          onChange={(_, newValue) => field.onChange(newValue)}
                          isOptionEqualToValue={(option, value) =>
                            option._id === value._id
                          }
                          renderInput={(params) =>
                            !isEmployeesLoading ? (
                              <TextField
                                {...params}
                                label="Participants"
                                size="small"
                                error={!!editErrors.internalParticipants}
                                helperText={
                                  editErrors.internalParticipants?.message
                                }
                              />
                            ) : (
                              <CircularProgress size={10} />
                            )
                          }
                        />
                      );
                    }}
                  />
                </div>
              ) : (
                <div className="col-span-2">
                  <Controller
                    name="clientParticipants"
                    control={editControl}
                    render={({ field }) => {
                      const selectedExternalIds =
                        field.value?.map((p) => String(p._id)) || [];

                      const bookedByEmployeeName =
                        selectedMeeting?.clientBookedBy?.employeeName;

                      // Find the booking employee from clientEmployees
                      const bookedByEmployee = clientEmployees.find(
                        (emp) =>
                          String(emp._id) ===
                            String(selectedMeeting?.clientBookedBy?._id) ||
                          emp.employeeName === bookedByEmployeeName,
                      );
                      const bookedByCompanyId =
                        selectedMeeting?.clientBookedBy?.client?._id ||
                        bookedByEmployee?.clientId ||
                        bookedByEmployee?.client?._id ||
                        selectedMeetingClientId;

                      // Filter members of the same company, excluding the person who booked
                      const companyMembers = clientEmployees.filter(
                        (emp) =>
                          String(emp.clientId || emp.client?._id) ===
                            String(bookedByCompanyId) &&
                          String(emp._id) !==
                            String(selectedMeeting?.clientBookedBy?._id) &&
                          !selectedExternalIds.includes(String(emp._id)),
                      );
                      const mergedExternalOptions = [
                        ...field.value,
                        ...companyMembers,
                      ];

                      return (
                        <Autocomplete
                          {...field}
                          multiple
                          options={mergedExternalOptions}
                          getOptionLabel={(option) =>
                            option?.employeeName ||
                            option?.name ||
                            option?.email ||
                            ""
                          }
                          value={field.value || []}
                          onChange={(_, newValue) => field.onChange(newValue)}
                          isOptionEqualToValue={(option, value) =>
                            option._id === value._id
                          }
                          renderInput={(params) =>
                            !isClientEmployeesLoading ? (
                              <TextField
                                {...params}
                                label="External Participants"
                                size="small"
                                error={!!editErrors.clientParticipants}
                                helperText={
                                  editErrors.clientParticipants?.message
                                }
                              />
                            ) : (
                              <CircularProgress size={10} />
                            )
                          }
                        />
                      );
                    }}
                  />
                </div>
              )}

              <PrimaryButton
                title={"Update Meeting"}
                type={"submit"}
                externalStyles={"col-span-2"}
                disabled={isUpdatePending}
                isLoading={isUpdatePending}
              />
            </form>
          </div>
        )}
      </MuiModal>
    </div>
  );
};

export default ManageMeetings;
