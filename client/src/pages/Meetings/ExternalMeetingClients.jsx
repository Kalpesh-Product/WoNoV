import MeetingFinanceStatusChip from "./MeetingFinanceStatusChip";
import { getMeetingFinanceStatus, isMeetingPaid } from "../../utils/meetingFinanceStatus";
import { useFinanceNavigate as useNavigate } from "../Dashboard/FinanceDashboard/financeDashboard1";
import { useState, useEffect, useMemo, useCallback, useRef } from "react";
import { useLocation } from "react-router-dom";
import { keepPreviousData, useMutation, useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { Check, Delete, Replay } from "@mui/icons-material";
import {
  Button,
  Checkbox,
  Chip,
  IconButton,
  TextField,
  AvatarGroup,
  Avatar,
  MenuItem,
} from "@mui/material";
import AgTable from "../../components/AgTable";
import useAxiosPrivate from "../../hooks/useAxiosPrivate";
import { queryClient } from "../../main";
import MuiModal from "../../components/MuiModal";
import PrimaryButton from "../../components/PrimaryButton";
import ThreeDotMenu from "../../components/ThreeDotMenu";
import { IoMdClose } from "react-icons/io";
import {
  MdOutlineBusinessCenter,
  MdOutlineEventNote,
  MdOutlineGroups,
  MdOutlinePayments,
  MdOutlineRemoveRedEye,
} from "react-icons/md";
import DetalisFormatted from "../../components/DetalisFormatted";
import MeetingTimeDetails from "../../components/MeetingTimeDetails";
import { formatMeetingDateRange } from "../../utils/formatMeetingDateRange";
import { FormSection } from "../../components/Forms/FormLayout";
import { Controller, useForm } from "react-hook-form";
import humanDate from "../../utils/humanDateForamt";
import humanTime from "../../utils/humanTime";
import { DatePicker, TimePicker } from "@mui/x-date-pickers";
import dayjs from "dayjs";
import MeetingPaymentChip from "./MeetingPaymentChip";
import MeetingPaymentModal from "./MeetingPaymentModal";
import { inrFormat } from "../../utils/currencyFormat";
import { getMeetingDisplayStatus } from "../../utils/meetingStatus";
import YearWiseTable from "../../components/Tables/YearWiseTable";
import usePageDepartment from "../../hooks/usePageDepartment";
import useAuth from "../../hooks/useAuth";
import { time } from "motion/react";
import { toLocalDayBoundary } from "../../utils/dateRange";
import {
  DEFAULT_PAGE_SIZE,
  PAGE_SIZE_OPTIONS,
} from "../../constants/pagination";
import SummaryCards, { BOOKING_SUMMARY_ICONS } from "../../components/SummaryCards";
import useBillingBuildingFilter from "../../hooks/useBillingBuildingFilter";
import { getFinanceEntity } from "../../utils/billingBuildingFilter";

const externalDetailRowsClass =
  "[&>div>span>span:first-child]:!w-[48%] [&>div>span>span:first-child]:shrink-0 [&>div>span>span:last-child]:!pl-5";

const MEETING_STATUS_TABS = [
  { label: "All", value: "all" },
  { label: "Upcoming", value: "upcoming" },
  { label: "Ongoing", value: "ongoing" },
  { label: "Completed", value: "completed" },
  { label: "Cancel", value: "cancel" },
];

const refreshMeetingQueries = () => {
  queryClient.invalidateQueries({
    queryKey: ["meetings", "finance-external-meetings"],
    exact: false,
  });
  queryClient.invalidateQueries({
    queryKey: ["meetings", "external-meetings"],
    exact: false,
  });
  queryClient.invalidateQueries({ queryKey: ["meetings-revenue"] });
};

const ExternalMeetingCLients = ({ financeView = false }) => {
  const axios = useAxiosPrivate();
  const navigate = useNavigate();
  const { auth } = useAuth();
  const roleTitles = auth?.user?.role?.map((role) => role?.roleTitle) || [];
  const [checklistModalOpen, setChecklistModalOpen] = useState(false);
  const [selectedMeetingId, setSelectedMeetingId] = useState(null);
  const [checklists, setChecklists] = useState({});
  const [newItem, setNewItem] = useState("");
  const [modalMode, setModalMode] = useState("update"); // 'update', or 'view'
  const [selectedMeeting, setSelectedMeeting] = useState([]);
  const [detailsModal, setDetailsModal] = useState(false);
  const [submittedChecklists, setSubmittedChecklists] = useState({});
  const [pagination, setPagination] = useState({
    page: 1,
    limit: DEFAULT_PAGE_SIZE,
    total: 0,
  });
  const [activeStatusTab, setActiveStatusTab] = useState("all");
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
  const handleMeetingStatusTabChange = useCallback((value) => {
    setActiveStatusTab(value);
    setPagination((current) => ({ ...current, page: 1 }));
  }, []);
  const handleBookRoom = useCallback(() => {
    const isSalesMeetingRoom = window.location.pathname.includes(
      "/dashboard/sales-dashboard/meeting-room/",
    );
    navigate(
      isSalesMeetingRoom
        ? "/app/dashboard/sales-dashboard/meeting-room/book-meeting"
        : "/app/meetings/book-meeting",
    );
  }, [navigate]);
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
  const location = useLocation();
  const financeEntity = getFinanceEntity(location.pathname);
  const selectBillingRows = useBillingBuildingFilter();
  const financeBuildingName =
    financeEntity === "dempo" || financeEntity === "dtc"
      ? "Dempo Trade Centre"
      : financeEntity
        ? "Sunteck Kanaka"
        : undefined;
  const department = usePageDepartment();
  const isTechDepartment = auth?.user?.departments?.some(
    (dept) => dept?.name?.trim().toLowerCase() === "tech",
  );
  const departmentNames =
    auth?.user?.departments?.map((dept) => dept?.name?.trim()) || [];
  const isFinance =
    department?.name?.toLowerCase().includes("finance") ||
    location.pathname.includes("finance-dashboard");
  const isFinanceDepartmentUser = departmentNames.some(
    (deptName) => deptName?.toLowerCase() === "finance",
  );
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
    Upcoming: { bg: "#E3F2FD", text: "#1565C0" }, // Light Blue
    Ongoing: { bg: "#FFF3E0", text: "#E65100" }, // Light Orange
    Completed: { bg: "#E8F5E9", text: "#1B5E20" }, // Light Green
    Extended: { bg: "#EDE9FE", text: "#6D28D9" }, // Light Purple
    Cancelled: { bg: "#FFEBEE", text: "#B71C1C" }, // Light Red
    Available: { bg: "#E3F2FD", text: "#0D47A1" },
    Occupied: { bg: "#ECEFF1", text: "#37474F" },
    Cleaning: { bg: "#E0F2F1", text: "#00796B" },
    Pending: { bg: "#FFFDE7", text: "#F57F17" },
    "In Progress": { bg: "#FBE9E7", text: "#BF360C" },
  };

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
  // const meetings = useSelector((state) => state.meetings?.data);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTime(dayjs().second(0).millisecond(0));
    }, 60 * 1000);

    return () => clearInterval(interval);
  }, []);

  //-----------------------------Form--------------------------------//
  const [paymentMeeting, setPaymentMeeting] = useState(null);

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
    control: editMeetingControl,
    reset: resetEditMeeting,
    setValue: setEditValue,
    getValues: getEditValues,
    formState: { errors: editErrors },
  } = useForm({
    defaultValues: {
      date: null,
      startTime: null,
      endTime: null,
    },
  });

  //-----------------------------Form--------------------------------//

  //------------------------------API--------------------------------//
  const { data: meetings = [], isLoading: isMeetingsLoading } = useQuery({
    queryKey: financeView
      ? [
          "meetings",
          "finance-external-meetings",
          meetingFilters.startDate,
          meetingFilters.endDate,
          pagination.page,
          pagination.limit,
          debouncedMeetingSearch,
          activeStatusTab,
          financeEntity || "overall",
        ]
      : [
          "meetings",
          "external-meetings",
          meetingFilters.startDate,
          meetingFilters.endDate,
          pagination.page,
          pagination.limit,
          debouncedMeetingSearch,
          activeStatusTab,
        ],
    placeholderData: keepPreviousData,
    queryFn: async () => {
      const response = await axios.get("/api/meetings/get-meetings", {
        params: financeView
          ? {
              startDate: meetingFilters.startDate,
              endDate: meetingFilters.endDate,
              type: "External",
              page: pagination.page,
              limit: pagination.limit,
              search: debouncedMeetingSearch || undefined,
              searchContext: "external-table",
              meetingStatusFilter: activeStatusTab === "all" ? undefined : activeStatusTab,
              ...(financeEntity && { buildingName: financeBuildingName }),
            }
          : {
              startDate: meetingFilters.startDate,
              endDate: meetingFilters.endDate,
              type: "External",
              meetingStatusFilter: activeStatusTab === "all" ? undefined : activeStatusTab,
              page: pagination.page,
              limit: pagination.limit,
              search: debouncedMeetingSearch || undefined,
              searchContext: "external-table",
            },
      });
      const rawMeetings = Array.isArray(response.data)
        ? response.data
        : response.data.data || [];
      const filteredRows = selectBillingRows(rawMeetings);
      const responsePagination = response.data.pagination || response.data;

      setPagination((current) => ({
        page: Number(responsePagination.page) || current.page,
        limit: Number(responsePagination.limit) || current.limit,
        total: Number(responsePagination.total) || 0,
      }));

      return filteredRows;
    },
  });
  const { data: allExternalMeetings = [], isLoading: isSummaryLoading } = useQuery({
    queryKey: ["meetings", "external-meeting-summary", meetingFilters.startDate, meetingFilters.endDate, financeEntity || "overall"],
    queryFn: async () => {
      const response = await axios.get("/api/meetings/get-meetings", {
        params: {
          startDate: meetingFilters.startDate,
          endDate: meetingFilters.endDate,
          type: "external",
          calendar: true,
          searchContext: "external-table",
          ...(financeEntity && { buildingName: financeBuildingName }),
        },
      });
      const rows = Array.isArray(response.data) ? response.data : response.data?.data || [];
      return selectBillingRows(rows);
    },
  });
  const summaryCounts = useMemo(() => {
    const external = allExternalMeetings.filter((meeting) => meeting.meetingType === "External");
    return {
      total: external.length,
      upcoming: external.filter((meeting) => meeting.meetingStatus === "Upcoming").length,
      outgoing: external.filter((meeting) => ["Ongoing", "Extended"].includes(meeting.meetingStatus)).length,
      cancelled: external.filter((meeting) => meeting.meetingStatus === "Cancelled").length,
      completed: external.filter((meeting) => meeting.meetingStatus === "Completed").length,
    };
  }, [allExternalMeetings]);
  const transformedMeetings = meetings
    .filter((m) => m.meetingType === "External")
    .map((meeting, index) => {
      return {
        ...meeting,
        title: meeting.subject || meeting.title || "",
        agenda: meeting.agenda || "",
        date: meeting.date,
        time: `${humanTime(meeting.startTime)} - ${humanTime(meeting.endTime)}`,
        bookedBy: meeting.bookedBy
          ? [
              meeting.bookedBy.firstName,
              meeting.bookedBy.middleName,
              meeting.bookedBy.lastName,
            ]
              .filter(Boolean)
              .join(" ")
          : meeting.clientBookedBy?.employeeName || "Unknown",
        startTime: meeting.startTime,
        displayMeetingStatus: getMeetingDisplayStatus(meeting),
        scheduledEndTime: meeting.endTime,
        endTime:
          meeting.extendTime > meeting.endTime
            ? meeting.extendTime
            : meeting.endTime,
        extendTime: meeting.extendTime,
        srNo: (pagination.page - 1) * pagination.limit + index + 1,
        paymentAmount: meeting.paymentAmount ?? 0,
        paymentBaseAmount:
          meeting.paymentBaseAmount ??
          Math.max(
            Number(meeting.paymentAmount || 0) -
              Number(meeting.paymentGstAmount || 0),
            0,
          ),
        paymentGstAmount: meeting.paymentGstAmount ?? 0,
        paymnetDiscountAmount: meeting.discountAmount ?? 0,
        paymentDiscountAmount: meeting.discountAmount ?? 0,
        paymentMode: meeting.paymentMode ?? "",
        paymentProofUrl: meeting?.paymentProof ?? "",
        paymentStatus: meeting.paymentStatus ?? false,
        paymentVerification: meeting.paymentVerification || "Pending",
        client:
          meeting.client ||
          meeting.externalClient?.companyName ||
          meeting.externalClient ||
          "",
        companyName:
          meeting.client ||
          meeting.externalClient?.companyName ||
          meeting.externalClient ||
          "",
        building: meeting.location?.building?.buildingName || "",
        duration: meeting.duration || "",
        receptionist: meeting.receptionist || "",
        departmentLabel: Array.isArray(meeting.department)
          ? meeting.department
              .map((item) => item?.name)
              .filter(Boolean)
              .join(", ")
          : meeting.department?.name || "",
        locationLabel: `${meeting.location?.unitNo || ""}${
          meeting.location?.unitName ? ` (${meeting.location.unitName})` : ""
        }`,
      };
    });

  // API mutation for submitting housekeeping tasks
  const housekeepingMutation = useMutation({
    mutationFn: async (data) => {
      await axios.patch("/api/meetings/create-housekeeping-tasks", data);
    },
    onSuccess: async () => {
      refreshMeetingQueries();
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
      refreshMeetingQueries();
      return respone.data;
    },
    onSuccess: (data) => {
      toast.success(data.message);
    },
    onError: (error) => {},
  });

  const { mutate: extendMeeting, isPending: isExtendPending } = useMutation({
    mutationFn: async (data) => {
      const respone = await axios.patch(`/api/meetings/extend-meeting`, data);
      refreshMeetingQueries();
      return respone.data;
    },
    onSuccess: (data) => {
      toast.success(data.message);
      setDetailsModal(false);
      resetExtendMeeting();
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });
  const { mutate: completeMeeting, isPending: isCompletePending } = useMutation(
    {
      mutationFn: async (data) => {
        const respone = await axios.patch(
          `/api/meetings/update-meeting-status`,
          data,
        );
        refreshMeetingQueries();
        return respone.data;
      },
      onSuccess: (data) => {
        toast.success(data.message);
      },
      onError: (error) => {
        toast.error(error.response?.data?.message || error.message);
      },
    },
  );

  const { mutate: editMeeting, isPending: isEditPending } = useMutation({
    mutationFn: async (data) => {
      const respone = await axios.patch(
        `/api/meetings/update-meeting-details`,
        {
          ...data,
          meetingId: selectedMeetingId,
        },
      );

      return respone.data;
    },
    onSuccess: (data) => {
      refreshMeetingQueries();
      toast.success(data.message || "UPDATED");
      setDetailsModal(false);
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  const { mutate: verifyPayment, isPending: isVerifyPayment } = useMutation({
    mutationFn: async ({ status, meetingId }) => {
      const respone = await axios.patch(
        `/api/meetings/update-meeting-payment-status`,
        {
          status,
          meetingId,
        },
      );

      return respone.data;
    },
    onSuccess: (data, { status: paymentStatus, meetingId }) => {
      const meetingQueryKey = financeView
        ? "finance-external-meetings"
        : "external-meetings";

      queryClient.setQueriesData(
        { queryKey: ["meetings", meetingQueryKey] },
        (oldData) => {
          if (!Array.isArray(oldData)) return oldData;

          return oldData.map((meeting) =>
            meeting?._id === meetingId
              ? { ...meeting, paymentVerification: paymentStatus }
              : meeting,
          );
        },
      );

      refreshMeetingQueries();
      const successMessage =
        paymentStatus === "Completed"
          ? "Verification Completed. Please Upload the Invoice in Billing"
          : data.message || "Review Payment Updated";

      toast.success(successMessage);
      setDetailsModal(false);

      if (paymentStatus === "Completed") {
        navigate(
          "/app/dashboard/finance-dashboard/billing/client-invoicing/meeting-revenue-invoicing",
          { replace: true },
        );
      }
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });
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

  useEffect(() => {
    if (selectedMeeting) {
      setEditValue("date", dayjs(new Date(selectedMeeting?.startTime)));
      setEditValue("startTime", dayjs(new Date(selectedMeeting?.startTime)));
      setEditValue("endTime", dayjs(new Date(selectedMeeting?.endTime)));
    }
  }, [selectedMeeting]);

  const onEditSubmit = (data) => {
    editMeeting({
      ...data,
      date: data.date ? dayjs(data.date).toISOString() : undefined,
      startTime: data.startTime ? dayjs(data.startTime).toISOString() : null,
      endTime: data.endTime ? dayjs(data.endTime).toISOString() : null,
    });
  };

  const handleResetEditMeeting = () => {
    if (!selectedMeeting) return;
    resetEditMeeting({
      date: dayjs(selectedMeeting.startTime),
      startTime: dayjs(selectedMeeting.startTime),
      endTime: dayjs(selectedMeeting.endTime),
    });
  };

  const canEditMeeting = (meeting) => {
    if (!meeting) return false;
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

  //---------------------------------Event handlers----------------------------------------//

  const handleOpenChecklistModal = (mode, meetingId) => {
    setModalMode(mode);
    setSelectedMeetingId(meetingId);
    setChecklistModalOpen(true); // ✅ Open checklist modal
  };

  const handleEditMeeting = (mode, data) => {
    setModalMode(mode);
    setSelectedMeeting(data);
    setSelectedMeetingId(data?._id);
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

  const handleVerifyPayment = (data, status) => {
    verifyPayment({ status, meetingId: data._id });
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

  const handleOpenPaymentModal = setPaymentMeeting;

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

  const handleToggleAllChecklistItems = (type) => {
    if (!selectedMeetingId) return;
    setChecklists((previous) => {
      const checklist = previous[selectedMeetingId];
      if (!checklist) return previous;

      const items = checklist[type] || [];
      const shouldSelectAll = !items.every((item) => item.checked);

      return {
        ...previous,
        [selectedMeetingId]: {
          ...checklist,
          [type]: items.map((item) => ({
            ...item,
            checked: shouldSelectAll,
          })),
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
    const { defaultItems = [], customItems = [] } =
      checklists[selectedMeetingId] || {};
    return [...defaultItems, ...customItems].some((item) => !item.checked);
  };

  const handleResetChecklist = () => {
    if (!selectedMeetingId) return;
    setChecklists((previous) => {
      const checklist = previous[selectedMeetingId];
      if (!checklist) return previous;
      return {
        ...previous,
        [selectedMeetingId]: {
          ...checklist,
          defaultItems: (checklist.defaultItems || []).map((item) => ({
            ...item,
            checked: false,
          })),
          customItems: (checklist.customItems || []).map((item) => ({
            ...item,
            checked: false,
          })),
        },
      };
    });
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
  const columns = [
    { field: "srNo", headerName: "Sr No" },
    ...(financeView ? [{ field: "client", headerName: "Client" }] : []),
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
      field: "paymentAmount",
      headerName: "Amount (INR)",
    },
    {
      field: "paymentMode",
      headerName: "Mode",
    },
    {
      field: "paymentStatus",
      headerName: "Payment Status",
      pinned: "right",
      cellRenderer: ({ value }) => (
        <MeetingPaymentChip status={isMeetingPaid(value) ? "Paid" : "Unpaid"} />
      ),
      cellStyle: { textAlign: "center" },
    },
    ...(isFinance
      ? [
          {
            field: "financeStatus",
            headerName: "Finance Status",
            pinned: "right",
            cellRenderer: ({ data }) => (
              <MeetingFinanceStatusChip status={getMeetingFinanceStatus(data)} />
            ),
          },
        ]
      : []),
    {
      field: "displayMeetingStatus",
      headerName: "Meeting Status",
      sort: "desc",
      cellRenderer: (params) => (
        <Chip
          label={params.value || ""}
          sx={{
            backgroundColor:
              statusColors[params.value]?.bg || "#F5F5F5",
            color: statusColors[params.value]?.text || "#000",
            fontWeight: "bold",
          }}
        />
      ),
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
    { field: "title", headerName: "Title", hide: true },
    { field: "agenda", headerName: "Agenda", hide: true },

    { field: "time", headerName: "Time", hide: true },
    { field: "duration", headerName: "Duration", hide: true },

    { field: "meetingType", headerName: "Meeting Type", hide: true },
    { field: "companyName", headerName: "Company Name", hide: true },

    { field: "receptionist", headerName: "Receptionist", hide: true },
    // { field: "departmentLabel", headerName: "Department", hide: true },
    ...(!financeView ? [{ field: "client", headerName: "Client Name", hide: true }] : []),

    { field: "locationLabel", headerName: "Location", hide: true },

    {
      field: "paymentDiscountAmount",
      headerName: "Discount (INR)",
      hide: true,
      valueFormatter: (params) => `INR ${inrFormat(params.value || 0)}`,
    },

    { field: "paymentVerification", headerName: "Verification", hide: true },
    { field: "paymentProofUrl", headerName: "Proof URL", hide: true },

    // {
    //   field: "extendTime",
    //   headerName: "Extended Time",
    //   cellRenderer: (params) => humanTime(params.value) || "-",
    // },
    {
      field: "action",
      headerName: "Action",
      pinned: "right",
      cellRenderer: (params) => {
        const status = params.data.meetingStatus;
        const housekeepingStatus = params.data.housekeepingStatus;
        const isPaid = isMeetingPaid(params.data.paymentStatus);
        const isUpcoming = status === "Upcoming";
        const isCancelled = status === "Cancelled";
        const isOngoing = status === "Ongoing";
        const isCompleted = status === "Completed";
        const isHousekeepingPending = housekeepingStatus === "Pending";
        const isHousekeepingCompleted = housekeepingStatus === "Completed";
        const meetingStartTime = dayjs(params.data.startTime);
        const hasReachedStartTime =
          meetingStartTime.isValid() && !currentTime.isBefore(meetingStartTime);
        const isVerified = params.data.paymentVerification === "Verified";
        const paymentVerificationStatus = params.data.paymentVerification;

        const editMenuItem = {
          label: "Edit",
          onClick: () => handleEditMeeting("edit", params.data),
        };

        const regularMenuItems = [
          // {
          //   label: "View",
          //   onClick: () => handleSelectedMeeting("viewDetails", params.data),
          // },
          !isPaid &&
            isFinance && {
              label: "wait for payment",
            },

          isPaid &&
            isFinance &&
            paymentVerificationStatus === "Under Review" && {
              label: "Verify Payment",
              onClick: () => handleVerifyPayment(params.data, "Verified"),
            },

          isPaid &&
            isFinance &&
            paymentVerificationStatus === "Pending" && {
              label: "Review Payment",
              onClick: () => handleVerifyPayment(params.data, "Under Review"),
            },

          isPaid &&
            isFinance &&
            paymentVerificationStatus === "Verified" && {
              label: "Completed",
              onClick: () => handleVerifyPayment(params.data, "Completed"),
            },

          // Show the following only when NOT finance
          ...(!isFinance
            ? [
                !isPaid && {
                  label: "Update Payment Details",
                  onClick: () => handleOpenPaymentModal(params.data),
                },
                !isOngoing &&
                  !isHousekeepingCompleted && {
                    label: "Update Checklist",
                    onClick: () =>
                      handleOpenChecklistModal("update", params.data._id),
                  },
                canEditMeeting(params.data) && editMenuItem,
                !isOngoing &&
                  hasReachedStartTime &&
                  !isHousekeepingPending && {
                    label: "Mark As Ongoing",
                    onClick: () => handleOngoing("ongoing", params.data._id),
                  },
                !isUpcoming && {
                  label: "Mark As Completed",
                  onClick: () => handleCompleted("complete", params.data._id),
                },
                // !isCancelled && {
                isUpcoming && {
                  label: "Cancel",
                  onClick: () => handleSelectedMeeting("cancel", params.data),
                },
              ]
            : []),
        ].filter(Boolean);
        const financeMenuItems = [
          !isPaid && { label: "Wait for Payment" },
          isPaid && paymentVerificationStatus === "Pending" && {
            label: "Review Payment",
            onClick: () => handleVerifyPayment(params.data, "Under Review"),
          },
          isPaid && paymentVerificationStatus === "Under Review" && {
            label: "Verify Payment",
            onClick: () => handleVerifyPayment(params.data, "Verified"),
          },
          isPaid && paymentVerificationStatus === "Verified" && {
            label: "Completed",
            onClick: () => handleVerifyPayment(params.data, "Completed"),
          },
          isPaid && paymentVerificationStatus === "Completed" && {
            label: "Completed",
          },
        ].filter(Boolean);
        const menuItems = financeView || isFinance
          ? financeMenuItems
          : isCompleted
            ? [
                !isFinanceDepartmentUser && !isPaid && {
                  label: "Update Payment Details",
                  onClick: () => handleOpenPaymentModal(params.data),
                },
                editMenuItem,
              ].filter(Boolean)
            : regularMenuItems;

        return (
          <div className="flex gap-2 items-center">
            <div
              onClick={() => handleSelectedMeeting("viewDetails", params.data)}
              className="hover:bg-gray-200 cursor-pointer p-2 rounded-full transition-all"
            >
              <span className="text-subtitle">
                <MdOutlineRemoveRedEye />
              </span>
            </div>

            {!isCancelled && menuItems.length > 0 && (
              <ThreeDotMenu menuItems={menuItems} />
            )}
            {/* {shouldHideMenu && menuItems.length > 0 && (
              <ThreeDotMenu menuItems={menuItems} />
            )} */}
          </div>
        );
      },
    },
  ];

  const checklistForModal = checklists[selectedMeetingId] || {
    defaultItems: [],
    customItems: [],
  };
  const checklistItems = [
    ...(checklistForModal.defaultItems || []),
    ...(checklistForModal.customItems || []),
  ];
  const allDefaultTasksSelected =
    checklistForModal.defaultItems.length > 0 &&
    checklistForModal.defaultItems.every((item) => item.checked);
  const someDefaultTasksSelected =
    checklistForModal.defaultItems.some((item) => item.checked);
  const allCustomTasksSelected =
    checklistForModal.customItems.length > 0 &&
    checklistForModal.customItems.every((item) => item.checked);
  const someCustomTasksSelected =
    checklistForModal.customItems.some((item) => item.checked);
  const completedChecklistItems = checklistItems.filter(
    (item) => item.checked,
  ).length;
  const checklistProgress = checklistItems.length
    ? (completedChecklistItems / checklistItems.length) * 100
    : 0;

  return (
    <div className="flex min-w-0 w-full flex-col gap-8">
      <SummaryCards
        cards={[
          { label: "Total Booking", value: summaryCounts.total, color: "#0A2472", iconBackground: "#EFF6FF", icon: BOOKING_SUMMARY_ICONS.CalendarMonthOutlined },
          { label: "Upcoming", value: summaryCounts.upcoming, color: "#0A2472", iconBackground: "#EFF6FF", icon: BOOKING_SUMMARY_ICONS.CalendarMonthOutlined, iconOverlay: BOOKING_SUMMARY_ICONS.AccessTimeOutlined },
          { label: "OnGoing", value: summaryCounts.outgoing, color: "#0A2472", iconBackground: "#EFF6FF", icon: BOOKING_SUMMARY_ICONS.AccessTimeOutlined },
          { label: "Cancel", value: summaryCounts.cancelled, color: "#0A2472", iconBackground: "#EFF6FF", icon: BOOKING_SUMMARY_ICONS.EventBusyOutlined },
          { label: "Completed", value: summaryCounts.completed, color: "#0A2472", iconBackground: "#EFF6FF", icon: BOOKING_SUMMARY_ICONS.CheckCircleOutline },
        ].map((card) => ({ ...card, value: isSummaryLoading ? "…" : card.value }))}
      />
        <YearWiseTable
            tableTitle="External Meeting"
            search
            dateColumn={"date"}
            initialDateRange={initialMeetingDateRange}
            onDateFilterChange={handleMeetingDateFilterChange}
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
            toolbarTabs={MEETING_STATUS_TABS}
            activeToolbarTab={activeStatusTab}
            onToolbarTabChange={handleMeetingStatusTabChange}
            showMeetingUtilityActions
            onBookRoom={handleBookRoom}
            rowHeight={46}
            containerClassName="meeting-reports-table book-meetings-table"
          />

      <MuiModal
        open={checklistModalOpen}
        onClose={handleCloseChecklistModal}
        hideHeader
        widthClass="w-[min(94vw,800px)]"
        contentClassName="flex min-h-0 flex-auto flex-col overflow-hidden p-0"
      >
        <div className="flex min-h-0 flex-auto flex-col border-t-4 border-[#1E3D73]">
          <header className="flex shrink-0 items-center gap-3 border-b border-[#c4c9d1] bg-white px-5 py-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#1E3D73] text-white shadow-sm">
              <MdOutlineEventNote aria-hidden="true" size={20} />
            </div>
            <div>
              <h2 className="text-lg font-pmedium uppercase text-[#1E3D73]">Checklist</h2>
            </div>
            <button
              type="button"
              aria-label="Close checklist"
              onClick={handleCloseChecklistModal}
              className="ml-auto rounded-md p-1 text-[#7b8794] transition-colors hover:bg-[#fee2e2] hover:text-[#dc2626]"
            >
              <IoMdClose size={19} />
            </button>
          </header>

          <div className="min-h-0 flex-auto space-y-4 overflow-y-auto bg-white p-5">
            <section className="overflow-hidden rounded-xl border border-[#d1d7e0]">
              <div className="flex items-center justify-between gap-3 bg-[#e7ebf0] px-4 py-3">
                <h3 className="flex items-center gap-2 font-pmedium text-black">
                  <MdOutlineEventNote size={19} /> Default Tasks
                </h3>
                <div className="flex items-center gap-3">
                  <span className="rounded-full bg-white px-3 py-1 text-xs font-pmedium text-black">
                    {checklistForModal.defaultItems.filter((item) => item.checked).length} of {checklistForModal.defaultItems.length} completed
                  </span>
                  <Checkbox
                    size="small"
                    aria-label="Select all default tasks"
                    disabled={modalMode === "view"}
                    checked={allDefaultTasksSelected}
                    indeterminate={someDefaultTasksSelected && !allDefaultTasksSelected}
                    onChange={() => handleToggleAllChecklistItems("defaultItems")}
                    sx={{ p: 0, color: "#1E3D73", "&.Mui-checked": { color: "#1E3D73" } }}
                  />
                </div>
              </div>
              <div className="space-y-2 p-3">
                {checklistForModal.defaultItems.map((item, index) => (
                  <div key={`default-${index}`} className="flex min-h-11 items-center gap-2 rounded-lg border border-[#d5dce6] px-3">
                    <Checkbox
                      disabled={modalMode === "view"}
                      checked={item.checked}
                      onChange={() => handleToggleChecklistItem(index, "defaultItems")}
                      sx={{ color: "#1E3D73", "&.Mui-checked": { color: "#1E3D73" } }}
                    />
                    <span className="text-sm text-slate-800">{item.name}</span>
                  </div>
                ))}
              </div>
            </section>

            {checklistForModal.customItems.length > 0 && (
              <section className="overflow-hidden rounded-xl border border-[#d1d7e0]">
                <div className="flex items-center justify-between bg-[#e7ebf0] px-4 py-3">
                  <h3 className="flex items-center gap-2 font-pmedium text-black">
                    <MdOutlineEventNote size={19} /> Custom Tasks
                  </h3>
                  <div className="flex items-center gap-3">
                    <span className="rounded-full bg-white px-3 py-1 text-xs font-pmedium text-black">
                      {checklistForModal.customItems.filter((item) => item.checked).length} of {checklistForModal.customItems.length} completed
                    </span>
                    <Checkbox
                      size="small"
                      aria-label="Select all custom tasks"
                      disabled={modalMode === "view"}
                      checked={allCustomTasksSelected}
                      indeterminate={someCustomTasksSelected && !allCustomTasksSelected}
                      onChange={() => handleToggleAllChecklistItems("customItems")}
                      sx={{ p: 0, color: "#1E3D73", "&.Mui-checked": { color: "#1E3D73" } }}
                    />
                  </div>
                </div>
                <div className="space-y-2 p-3">
                  {checklistForModal.customItems.map((item, index) => (
                    <div key={`custom-${index}`} className="flex min-h-11 items-center gap-2 rounded-lg border border-[#d5dce6] px-3">
                      <Checkbox
                        disabled={modalMode === "view"}
                        checked={item.checked}
                        onChange={() => handleToggleChecklistItem(index, "customItems")}
                        sx={{ color: "#1E3D73", "&.Mui-checked": { color: "#1E3D73" } }}
                      />
                      <span className="flex-1 text-sm text-slate-800">{item.name}</span>
                      {modalMode === "update" && (
                        <IconButton aria-label={`Remove ${item.name}`} onClick={() => handleRemoveChecklistItem(index)} size="small" color="error">
                          <Delete fontSize="small" />
                        </IconButton>
                      )}
                    </div>
                  ))}
                </div>
              </section>
            )}

            {modalMode === "update" && (
              <div className="flex items-center gap-3">
                <TextField
                  fullWidth
                  label="Add Checklist Task"
                  value={newItem}
                  size="small"
                  onChange={(event) => setNewItem(event.target.value)}
                />
                <PrimaryButton title="Add" handleSubmit={handleAddChecklistItem} externalStyles={{ whiteSpace: "nowrap" }} />
              </div>
            )}
          </div>

          {modalMode === "update" && (
            <footer className="flex shrink-0 flex-wrap items-center gap-4 border-t border-[#d1d7e0] bg-white px-5 py-4">
              <div className="min-w-[220px] flex-1">
                <div className="mb-2 flex justify-between text-sm text-[#1E3D73]">
                  <span>Completed: {completedChecklistItems} / {checklistItems.length}</span>
                  <span>{Math.round(checklistProgress)}%</span>
                </div>
                <div className="h-2.5 overflow-hidden rounded-full bg-[#d7deea]">
                  <div className="h-full rounded-full bg-[#1E3D73] transition-all" style={{ width: `${checklistProgress}%` }} />
                </div>
              </div>
              <div className="ml-auto flex items-center gap-2">
                <Button variant="outlined" startIcon={<Replay />} onClick={handleResetChecklist} sx={{ color: "#1E3D73", borderColor: "#1E3D73", textTransform: "none" }}>
                  Reset
                </Button>
                <Button variant="contained" startIcon={<Check />} disabled={isSubmitDisabled() || housekeepingMutation.isPending} onClick={handleSubmitChecklist} sx={{ backgroundColor: "#1E3D73", textTransform: "none", "&:hover": { backgroundColor: "#0A2472" } }}>
                  Submit
                </Button>
              </div>
            </footer>
          )}
        </div>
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
        hideHeader={modalMode === "viewDetails" || modalMode === "edit"}
        widthClass={
          modalMode === "viewDetails"
            ? "w-[min(94vw,650px)]"
            : modalMode === "edit"
              ? "w-[min(94vw,800px)]"
              : "w-2/5"
        }
        contentClassName={
          modalMode === "viewDetails" || modalMode === "edit"
            ? "flex min-h-0 flex-auto flex-col overflow-hidden p-0"
            : "p-4 overflow-y-auto"
        }
      >
        {modalMode === "viewDetails" && (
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
                onClick={() => setDetailsModal(false)}
                className="ml-auto rounded-md p-1 text-[#7b8794] transition-colors duration-150 hover:bg-[#fee2e2] hover:text-[#dc2626]"
              >
                <IoMdClose size={19} />
              </button>
            </header>
            <div className="min-h-0 flex-auto overflow-y-auto p-4">
              <div className="grid w-full auto-rows-max grid-cols-1 content-start gap-3">
                <FormSection
                  title="Basic Information"
                  icon={MdOutlineEventNote}
                  bodyClassName={externalDetailRowsClass}
                  fullWidth
                >
                  <DetalisFormatted
                    title="Title"
                    detail={selectedMeeting?.title || "Title"}
                  />
                  <DetalisFormatted
                    title="Agenda"
                    detail={selectedMeeting?.agenda || "N/A"}
                  />
                  <DetalisFormatted
                    title="Date"
                    detail={formatMeetingDateRange(selectedMeeting)}
                  />
                  <MeetingTimeDetails
                    startTime={selectedMeeting?.startTime}
                    endTime={
                      selectedMeeting?.scheduledEndTime ||
                      selectedMeeting?.endTime
                    }
                    extendTime={selectedMeeting?.extendTime}
                    duration={selectedMeeting?.duration || "N/A"}
                  />
                  <DetalisFormatted
                    title="Status"
                    detail={selectedMeeting?.displayMeetingStatus || "N/A"}
                  />
                  <DetalisFormatted
                    title="Type"
                    detail={selectedMeeting?.meetingType || "N/A"}
                  />
                  <DetalisFormatted
                    title="Company"
                    detail={selectedMeeting?.client || "N/A"}
                  />
                </FormSection>

                <FormSection
                  title="People Involved"
                  icon={MdOutlineGroups}
                  bodyClassName={externalDetailRowsClass}
                  fullWidth
                >
                  <DetalisFormatted
                    title="Participants"
                    detail={
                      selectedMeeting?.participants?.length
                        ? selectedMeeting.participants
                            .map(
                              (participant) =>
                                participant?.employeeName ||
                                [
                                  participant?.firstName,
                                  participant?.lastName,
                                ]
                                  .filter(Boolean)
                                  .join(" ") ||
                                participant?.name ||
                                "N/A",
                            )
                            .join(", ")
                        : "N/A"
                    }
                  />
                  <DetalisFormatted
                    title="Booked By"
                    detail={selectedMeeting?.bookedBy}
                  />
                  <DetalisFormatted
                    title="Receptionist"
                    detail={selectedMeeting?.receptionist}
                  />
                  <DetalisFormatted
                    title="Client"
                    detail={selectedMeeting?.client || "Unknown"}
                  />
                </FormSection>

                <FormSection
                  title="Venue Details"
                  icon={MdOutlineBusinessCenter}
                  bodyClassName={externalDetailRowsClass}
                  fullWidth
                >
                  <DetalisFormatted
                    title="Room"
                    detail={selectedMeeting?.roomName}
                  />
                  <DetalisFormatted
                    title="Location"
                    detail={`${selectedMeeting?.location?.unitNo} (${selectedMeeting?.location?.unitName})`}
                  />
                  <DetalisFormatted
                    title="Building"
                    detail={
                      selectedMeeting?.location?.building?.buildingName
                    }
                  />
                  <DetalisFormatted
                    title="Housekeeping Status"
                    detail={selectedMeeting?.housekeepingStatus}
                  />
                </FormSection>

                <FormSection
                  title="Payment Details"
                  icon={MdOutlinePayments}
                  bodyClassName={externalDetailRowsClass}
                  fullWidth
                >
                  <DetalisFormatted
                    title="Discount"
                    detail={`INR ${inrFormat(
                      selectedMeeting?.paymnetDiscountAmount,
                    )}`}
                  />
                  <DetalisFormatted
                    title="Taxable Amount"
                    detail={`INR ${inrFormat(
                      selectedMeeting?.paymentBaseAmount,
                    )}`}
                  />
                  <DetalisFormatted
                    title="GST Amount"
                    detail={`INR ${inrFormat(
                      selectedMeeting?.paymentGstAmount,
                    )}`}
                  />
                  <DetalisFormatted
                    title="Total Amount"
                    detail={`INR ${inrFormat(selectedMeeting?.paymentAmount)}`}
                  />
                  <DetalisFormatted
                    title="Status"
                    detail={
                      isMeetingPaid(selectedMeeting?.paymentStatus)
                        ? "Paid"
                        : "Unpaid"
                    }
                  />
                  <DetalisFormatted
                    title="Payment Mode"
                    detail={selectedMeeting?.paymentMode || "N/A"}
                  />
                  <DetalisFormatted
                    title="Payment Verification"
                    detail={selectedMeeting?.paymentVerification}
                  />
                  {selectedMeeting?.paymentProofUrl && (
                    <DetalisFormatted
                      title="Payment Proof"
                      detail={
                        <a
                          href={selectedMeeting.paymentProofUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-blue-600 underline"
                        >
                          View File
                        </a>
                      }
                    />
                  )}
                </FormSection>
              </div>
            </div>
          </div>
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
          <div className="flex min-h-0 flex-auto flex-col border-t-4 border-[#1E3D73]">
            <header className="flex shrink-0 items-center gap-3 border-b-2 border-[#c4c9d1] bg-white px-4 py-4">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#1E3D73] text-white shadow-md">
                <MdOutlineEventNote aria-hidden="true" size={20} />
              </div>
              <h2 className="text-[1.5rem] font-pmedium uppercase leading-[1.5] text-[#1E3D73]">Edit Meeting</h2>
              <button type="button" aria-label="Close edit meeting" onClick={() => setDetailsModal(false)} className="ml-auto rounded-md p-1 text-[#7b8794] transition-colors hover:bg-[#fee2e2] hover:text-[#dc2626]">
                <IoMdClose size={19} />
              </button>
            </header>
            <form
              onSubmit={handleEditMeetingSubmit(onEditSubmit)}
              className="flex min-h-0 flex-auto flex-col overflow-hidden"
            >
              <section className="min-h-0 flex-auto overflow-y-auto p-5">
                <div className="overflow-hidden rounded-xl border border-[#d1d7e0]">
                  <div className="bg-[#e7ebf0] px-4 py-3">
                    <h3 className="flex items-center gap-2 font-pmedium text-black">
                      <MdOutlineEventNote size={19} /> Meeting Details
                    </h3>
                  </div>
                  <div className="grid grid-cols-2 gap-4 p-4">
              {canEditMeetingDate && (
                <div className="col-span-2">
                  <Controller
                    name="date"
                    control={editMeetingControl}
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
                          const currentStart = getEditValues("startTime");
                          const currentEnd = getEditValues("endTime");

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
              <Controller
                name="startTime"
                control={editMeetingControl}
                rules={{
                  required: "Start time is required",
                }}
                render={({ field }) => (
                  <TimePicker
                    {...field}
                    {...getEditTimeBounds(selectedMeeting?.startTime)}
                    slotProps={{
                      textField: {
                        size: "small",
                        error: !!editErrors.startTime,
                        helperText: editErrors.startTime?.message,
                      },
                    }}
                    label={"Start Time"}
                    shouldDisableTime={(time, view) => {
                      if (isAdminTimingBufferExpired) return true;
                      if (canEditMeetingDate) return false;
                      const startTime = selectedMeeting?.startTime;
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

                      return false;
                    }}
                  />
                )}
              />
              <Controller
                name="endTime"
                control={editMeetingControl}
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
                      const endTime = selectedMeeting?.endTime;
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
                )}
              />
              {isAdminTimingBufferExpired && !editErrors.startTime?.message && (
                <div className="col-span-2 -mt-2 text-[12px] text-[#d32f2f]">
                  You have exceeded the 30 min buffer to Edit the timings.{" "}
                  "Please Raise a Ticket" to fix
                </div>
              )}

                  </div>
                </div>
              </section>
              <footer className="flex shrink-0 justify-between gap-3 border-t border-[#d1d7e0] bg-white px-5 py-4">
                <Button type="button" variant="outlined" startIcon={<Replay />} onClick={handleResetEditMeeting} sx={{ color: "#1E3D73", borderColor: "#1E3D73", textTransform: "none" }}>
                  Reset
                </Button>
                <PrimaryButton
                  title={"Update Meeting"}
                  type={"submit"}
                  disabled={isEditPending}
                  isLoading={isEditPending}
                />
              </footer>
            </form>
          </div>
        )}
      </MuiModal>

      {paymentMeeting && (
        <MeetingPaymentModal
          meeting={paymentMeeting}
          onClose={() => setPaymentMeeting(null)}
          onSaved={refreshMeetingQueries}
        />
      )}
    </div>
  );
};

export default ExternalMeetingCLients;
