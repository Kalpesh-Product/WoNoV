import { useQuery } from "@tanstack/react-query";
import AgTable from "../../components/AgTable";
import YearWiseTable from "../../components/Tables/YearWiseTable";
import { Chip, CircularProgress } from "@mui/material";
import useAxiosPrivate from "../../hooks/useAxiosPrivate";
import { toast } from "sonner";
import MuiModal from "../../components/MuiModal";
import ThreeDotMenu from "../../components/ThreeDotMenu";
import { IoMdClose } from "react-icons/io";
import {
  MdOutlineBusinessCenter,
  MdOutlineEventNote,
  MdOutlineGroups,
  MdOutlinePayments,
  MdOutlineRemoveRedEye,
} from "react-icons/md";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import DetalisFormatted from "../../components/DetalisFormatted";
import MeetingTimeDetails from "../../components/MeetingTimeDetails";
import { formatMeetingDateRange } from "../../utils/formatMeetingDateRange";
import dayjs from "dayjs";
import PageFrame from "../../components/Pages/PageFrame";
import { useTopDepartment } from "../../hooks/useTopDepartment";
import useAuth from "../../hooks/useAuth";
import humanDate from "../../utils/humanDateForamt";
import StatusChip from "../../components/StatusChip";
import { inrFormat } from "../../utils/currencyFormat";
import { useSearchParams } from "react-router-dom";
import { toLocalDayBoundary } from "../../utils/dateRange";
import { getMeetingDisplayStatus } from "../../utils/meetingStatus";
import {
  DEFAULT_PAGE_SIZE,
  PAGE_SIZE_OPTIONS,
} from "../../constants/pagination";
import { FormSection } from "../../components/Forms/FormLayout";

const reportDetailRowsClass =
  "[&>div>span>span:first-child]:!w-[48%] [&>div>span>span:first-child]:shrink-0 [&>div>span>span:last-child]:!pl-5";

const MEETING_STATUS_TABS = [
  { label: "All", value: "all" },
  { label: "Upcoming", value: "upcoming" },
  { label: "Ongoing", value: "ongoing" },
  { label: "Completed", value: "completed" },
  { label: "Cancel", value: "cancel" },
  { label: "Internal", value: "internal" },
  { label: "External", value: "external" },
];

const MeetingReports = () => {
  const axios = useAxiosPrivate();
  const { auth } = useAuth();
  const [searchParams] = useSearchParams();
  const sourceFilter = searchParams.get("source");
  const [openModal, setOpenModal] = useState(false);
  const [selectedMeeting, setSelectedMeeting] = useState(null);
  // const [pagination, setPagination] = useState({
  //   page: 1,
  //   limit: 10,
  //   total: 0,
  // });
  const [pagination, setPagination] = useState({
    page: 1,
    limit: DEFAULT_PAGE_SIZE,
  });
  const [meetingSearch, setMeetingSearch] = useState("");
  const [debouncedMeetingSearch, setDebouncedMeetingSearch] = useState("");
  const [activeFilterTab, setActiveFilterTab] = useState("all");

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
    setActiveFilterTab(value);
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
      startDate: meetingDateRange?.startDate
        ? toLocalDayBoundary(meetingDateRange.startDate)
        : undefined,
      endDate: meetingDateRange?.endDate
        ? toLocalDayBoundary(meetingDateRange.endDate, true)
        : undefined,
    }),
    [meetingDateRange],
  );
  const handleMeetingDateFilterChange = useCallback(({ selectedRange }) => {
    if (!selectedRange?.startDate || !selectedRange?.endDate) return;

    const currentRange = meetingDateRangeRef.current;
    const currentStart = currentRange?.startDate
      ? new Date(currentRange.startDate).getTime()
      : null;
    const currentEnd = currentRange?.endDate
      ? new Date(currentRange.endDate).getTime()
      : null;
    const nextStart = new Date(selectedRange.startDate).getTime();
    const nextEnd = new Date(selectedRange.endDate).getTime();

    if (currentStart === nextStart && currentEnd === nextEnd) return;

    meetingDateRangeRef.current = selectedRange;
    setMeetingDateRange(selectedRange);
    setPagination((current) => ({ ...current, page: 1 }));
  }, []);
  const { isTop } = useTopDepartment({
    additionalTopUserIds: ["67b83885daad0f7bab2f1864"],
    additionalTopDepartmentIds: [
      "6798bae6e469e809084e24a4",
      "6798ba9de469e809084e2494",
    ], //Admin//Tech
  });
  const {
    data: meetingResponse,
    isPending: isMeetingsPending,
    error,
  } = useQuery({
    // queryKey: ["meetings", pagination.page, pagination.limit],
    queryKey: [
      "meetings",
      meetingFilters.startDate,
      meetingFilters.endDate,
      pagination.page,
      pagination.limit,
      debouncedMeetingSearch,
      activeFilterTab,
    ],
    queryFn: async () => {
      try {
        //  const response = await axios.get("/api/meetings/get-meetings", {
        //   params: {
        //     page: pagination.page,
        //     limit: pagination.limit,
        //   },
        // });
        // const responsePagination = response.data.pagination || response.data;

        // setPagination((current) => ({
        //   page: Number(responsePagination.page) || current.page,
        //   limit: Number(responsePagination.limit) || current.limit,
        //   total: Number(responsePagination.total) || 0,
        // }));

        // return response.data.data || [];
        const response = await axios.get("/api/meetings/get-meetings", {
          params: {
            filters: meetingFilters,
            page: pagination.page,
            limit: pagination.limit,
            search: debouncedMeetingSearch || undefined,
            meetingStatusFilter:
              ["all", "internal", "external"].includes(activeFilterTab)
                ? undefined
                : activeFilterTab,
            meetingTypeFilter: ["internal", "external"].includes(activeFilterTab)
              ? activeFilterTab
              : undefined,
          },
        });
        const responsePagination = response.data.pagination || response.data;

        return {
          data: response.data.data || [],
          pagination: responsePagination,
        };
      } catch (error) {
        toast.error("Failed to fetch meetings");
        throw error;
      }
    },
  });

  const meetings = meetingResponse?.data || [];
  const paginationTotal = Number(meetingResponse?.pagination?.total) || 0;

  const loggedDeptIds = auth.user?.departments?.map((d) => d._id) || [];
  const currentUserId = auth?.user?._id;
  const roleTitles = auth?.user?.role?.map((role) => role?.roleTitle) || [];
  const isTechEmployee = roleTitles.includes("Tech Employee"); // With Tech Employee and show report only own Department
  const hasGlobalReportsAccess =
    (isTop && !isTechEmployee) ||
    roleTitles.some((roleTitle) =>
      [
        "Super Admin",
        "Master Admin",
        "Admin",
        "Top Management",
        "Admin Manager",
      ].includes(roleTitle),
    );

  // Without Tech Employee and show report All Derpartment

  // const loggedDeptIds = auth.user?.departments?.map((d) => d._id) || [];
  // const currentUserId = auth?.user?._id;
  // const roleTitles = auth?.user?.role?.map((role) => role?.roleTitle) || [];

  // const hasGlobalReportsAccess =
  //   isTop ||
  //   roleTitles.some((roleTitle) =>
  //     [
  //       "Super Admin",
  //       "Master Admin",
  //       "Admin",
  //       "Top Management",
  //       "Admin Manager",
  //     ].includes(roleTitle),
  //   );

  const isEmployeeLevelUser = roleTitles.some((roleTitle) =>
    roleTitle?.toLowerCase().includes("employee"),
  );

  const isCurrentUserParticipant = (meeting) => {
    if (meeting?.isCurrentUserInvolved === true) {
      return true;
    }

    const bookedById =
      typeof meeting?.bookedBy === "object"
        ? meeting?.bookedBy?._id
        : meeting?.bookedBy;

    return (
      bookedById?.toString() === currentUserId?.toString() ||
      meeting?.clientBookedBy?._id?.toString() === currentUserId?.toString() ||
      (meeting?.participants || []).some(
        (participant) =>
          participant?._id?.toString() === currentUserId?.toString(),
      )
    );
  };

  const filteredMeetings = isMeetingsPending
    ? []
    : meetings.filter((meeting) => {
        if (isCurrentUserParticipant(meeting)) return true;
        const bookedByDepts =
          meeting.bookedBy?.departments?.map((d) => d._id) || [];
        return bookedByDepts.some((deptId) => loggedDeptIds.includes(deptId));
      });

  const employeeOwnMeetings = isMeetingsPending
    ? []
    : meetings.filter((meeting) => isCurrentUserParticipant(meeting));

  // : meetings.filter((meeting) => {
  //   const bookedById =
  //     typeof meeting?.bookedBy === "object"
  //       ? meeting?.bookedBy?._id
  //       : meeting?.bookedBy;
  //   return bookedById?.toString() === currentUserId?.toString();
  // });

  const getEffectiveEndTime = (meeting) => {
    const extendTime = meeting?.extendTime;
    const endTime = meeting?.endTime;

    if (!extendTime) return endTime;
    if (!endTime) return extendTime;

    return dayjs(extendTime).isAfter(dayjs(endTime)) ? extendTime : endTime;
  };

  const getDisplayDuration = (meeting) => {
    if (meeting?.bookingSlots?.length) {
      const minutes = meeting.bookingSlots.reduce((total, slot) =>
        total + dayjs(slot.endTime).diff(dayjs(slot.startTime), "minute"), 0);
      return `${minutes}min`;
    }
    const startTime = meeting?.startTime;
    const endTime = getEffectiveEndTime(meeting);

    if (!startTime || !endTime) return meeting?.duration || "N/A";

    const durationInMinutes = dayjs(endTime).diff(dayjs(startTime), "minute");

    if (!Number.isFinite(durationInMinutes) || durationInMinutes < 0) {
      return meeting?.duration || "N/A";
    }

    return `${durationInMinutes}min`;
  };

  const handleSelectedMeeting = (meeting) => {
    setSelectedMeeting(meeting);
    setOpenModal(true);
  };

  // const meetingReportsData = hasGlobalReportsAccess  // Without Tech Employee and show report All Derpartment
  //   ? meetings
  //   : isEmployeeLevelUser
  //     ? employeeOwnMeetings
  //     : filteredMeetings;

  const meetingReportsData = hasGlobalReportsAccess // With Tech Employee and show report only own Department (Self Booking)
    ? meetings
    : isTechEmployee
      ? employeeOwnMeetings
      : isEmployeeLevelUser
        ? employeeOwnMeetings
        : filteredMeetings;

  const displayMeetings = useMemo(() => {
    if (sourceFilter === "biz-nest") {
      return meetingReportsData.filter(
        (meeting) =>
          meeting?.meetingType === "Internal" && meeting?.client === "BIZNest",
      );
    }
    if (sourceFilter === "cancelled") {
      return meetingReportsData.filter(
        (meeting) => meeting?.meetingStatus === "Cancelled",
      );
    }
    if (sourceFilter === "guest-bookings") {
      return meetingReportsData.filter(
        (meeting) => meeting?.meetingType === "External",
      );
    }

    return meetingReportsData;
  }, [meetingReportsData, sourceFilter]);

  const meetingReportsColumn = [
    { field: "srNo", headerName: "Sr No" },
    { field: "client", headerName: "Client" },
    { field: "bookedBy", headerName: "Booked By" },
    { field: "buildingName", headerName: "Building Name" },
    { field: "roomName", headerName: "Room Name" },
    { field: "unitName", headerName: "Unit Name" },

    { field: "meetingType", headerName: "Meeting Type" },
    { field: "subject", headerName: "Subject", hide: true },
    { field: "agenda", headerName: "Agenda", hide: true },
    { field: "date", headerName: "Start Date", exportFormat: "date" },
    { field: "endDate", headerName: "End Date", hide: true, exportFormat: "date" },
    { field: "duration", headerName: "Duration" },

    {
      field: "startTime",
      headerName: "Start Time",
      hide: true,
      exportFormat: "datetime-comma",
    },
    {
      field: "endTime",
      headerName: "End Time",
      hide: true,
      exportFormat: "datetime-comma",
    },
    {
      field: "housekeepingStatus",
      headerName: "Housekeeping Status",
      hide: true,
    },
    { field: "companyName", headerName: "Company", hide: true },
    { field: "participants", headerName: "Participants", hide: true },
    { field: "receptionist", headerName: "Receptionist", hide: true },
    { field: "department", headerName: "Department", hide: true },
    { field: "location", headerName: "Location", hide: true },
    { field: "paymentAmount", headerName: "Payment Amount", hide: true },
    { field: "paymentBaseAmount", headerName: "Taxable Amount", hide: true },
    { field: "paymentGstAmount", headerName: "GST Amount", hide: true },
    {
      field: "paymnetDiscountAmount",
      headerName: "Payment Discount",
      hide: true,
    },
    { field: "paymentMode", headerName: "Payment Mode", hide: true },
    { field: "paymentStatus", headerName: "Payment Status", hide: true },
    {
      field: "paymentVerification",
      headerName: "Payment Verification",
      hide: true,
    },
    { field: "paymentProofUrl", headerName: "Payment Proof", hide: true },
    { field: "bookingPeriod", headerName: "Booking Period", hide: true },
    { field: "bookingSlotsDisplay", headerName: "Booking Slots", hide: true },
    { field: "extendedTimeDisplay", headerName: "Extended Time", hide: true },
    { field: "extendedDurationDisplay", headerName: "Extended Duration", hide: true },
    { field: "creditsUsed", headerName: "Credits Used", hide: true },
    { field: "completedAt", headerName: "Completed At", hide: true, exportFormat: "datetime-comma" },
    { field: "completedBy", headerName: "Completed By", hide: true },
    { field: "reason", headerName: "Cancellation Reason", hide: true },
    { field: "housekeepingChecklistDisplay", headerName: "Housekeeping Checklist", hide: true },
    {
      field: "displayMeetingStatus",
      headerName: "Status",
      cellRenderer: (params) => <StatusChip status={params.value} />,
    },
    {
      field: "action",
      headerName: "Actions",
      // suppressExport: true,
      pinned: "right",
      cellRenderer: (params) => {
        return (
          <>
            <div className="flex gap-2 items-center">
              <div
                onClick={() => {
                  handleSelectedMeeting(params.data);
                }}
                className="hover:bg-gray-200 cursor-pointer p-2 rounded-full transition-all"
              >
                <span className="text-subtitle">
                  <MdOutlineRemoveRedEye />
                </span>
              </div>
            </div>
          </>
        );
      },
    },
  ];

  return (
    <div className="flex flex-col gap-8 p-4">
      <PageFrame className="!border-0 !p-0">
        <div>
          <YearWiseTable
              search={true}
              exportAllColumns
              taskExportDateTimeFormatting
              showMeetingUtilityActions
              dateColumn={"date"}
              initialDateRange={meetingDateRange}
              onDateFilterChange={handleMeetingDateFilterChange}
              tableTitle={"Meetings Reports"}
              data={[
                ...displayMeetings.map((item, index) => {
                  return {
                    srNo: (pagination.page - 1) * pagination.limit + index + 1,
                    id: index + 1,
                    client:
                      item?.company?.companyName ||
                      item?.client ||
                      item?.companyName ||
                      item?.externalClient ||
                      "N/A",
                    bookedBy: item.bookedBy
                      ? `${item.bookedBy.firstName} ${item.bookedBy.lastName}`
                      : item.externalBookedBy
                        ? typeof item.externalBookedBy === "string"
                          ? item.externalBookedBy
                          : `${item.externalBookedBy.firstName ?? ""} ${item.externalBookedBy.lastName ?? ""}`.trim()
                        : item.clientBookedBy?.employeeName || "Unknown",
                    companyName:
                      item?.company?.companyName ||
                      item?.client ||
                      item?.companyName ||
                      item?.externalClient ||
                      "N/A",

                    receptionist: item?.receptionist,
                    // department: item.department,
                    department: item.department?.length
                      ? item.department
                          .map((dept) => dept?.name)
                          .filter(Boolean)
                          .join(", ")
                      : "",
                    roomName: item.roomName,
                    location: item.location?.unitNo,
                    unitName: item.location?.unitName,
                    buildingName: item.location?.building?.buildingName,
                    meetingType: item.meetingType,
                    housekeepingStatus: item.housekeepingStatus,
                    date: item.date,
                    startDate: item.startDate,
                    endDate: item.endDate,
                    bookingSlots: item.bookingSlots,
                    bookingPeriod: item.bookingPeriod || "Day",
                    bookingSlotsDisplay: item.bookingSlots?.map((slot) =>
                      `${slot.date}: ${dayjs(slot.startTime).format("hh:mm A")} - ${dayjs(slot.endTime).format("hh:mm A")}`,
                    ).join(" | ") || "",
                    startTime: item.startTime,
                    scheduledEndTime: item.endTime,
                    endTime: getEffectiveEndTime(item),
                    extendTime: item.extendTime,
                    extendedTimeDisplay: item.extendTime && dayjs(item.extendTime).isAfter(dayjs(item.endTime))
                      ? `${dayjs(item.endTime).format("hh:mm A")} - ${dayjs(item.extendTime).format("hh:mm A")}`
                      : "",
                    extendedDurationDisplay: item.extendTime && dayjs(item.extendTime).isAfter(dayjs(item.endTime))
                      ? (() => {
                          const minutes = dayjs(item.extendTime).diff(dayjs(item.endTime), "minute");
                          const hours = Math.floor(minutes / 60);
                          const remainingMinutes = minutes % 60;
                          return [hours ? `${hours} hr` : "", remainingMinutes ? `${remainingMinutes} min` : ""]
                            .filter(Boolean)
                            .join(" ");
                        })()
                      : "",
                    creditsUsed: item.creditsUsed ?? 0,
                    completedAt: item.completedAt,
                    completedBy: item.completedBy,
                    reason: item.reason || "",
                    duration: getDisplayDuration(item),
                    meetingStatus: item.meetingStatus,
                    displayMeetingStatus: getMeetingDisplayStatus(item),
                    agenda: item.agenda,
                    subject: item.subject,
                    housekeepingChecklist: item.housekeepingChecklist,
                    housekeepingChecklistDisplay: item.housekeepingChecklist
                      ?.map((task) => task.name)
                      .filter(Boolean)
                      .join(", ") || "",
                    paymentAmount: item.paymentAmount ?? 0,
                    paymentBaseAmount: item.paymentBaseAmount ?? 0,
                    paymentGstAmount: item.paymentGstAmount ?? 0,
                    paymnetDiscountAmount: item.discountAmount ?? 0,
                    paymentMode: item.paymentMode,
                    paymentStatus: item.paymentStatus,
                    paymentVerification: item.paymentVerification,
                    paymentProofUrl: item?.paymentProof,
                    // participants: item.participants
                    //   ?.map((p) =>
                    //     p.firstName
                    //       ? `${p.firstName || ""} ${p.lastName || ""} `
                    //       : `${p.name || ""}`
                    //   )
                    //   .join(", "),
                    participants: item.participants
                      ?.map((participant) => {
                        if (participant?.firstName) {
                          return `${participant.firstName || ""} ${
                            participant.lastName || ""
                          }`.trim();
                        }
                        if (participant?.employeeName) {
                          return participant.employeeName;
                        }
                        return participant?.name || "";
                      })
                      .filter(Boolean)
                      .join(", "),
                  };
                }),
              ]}
              loading={isMeetingsPending && meetings.length === 0}
              rowHeight={46}
              toolbarTabs={MEETING_STATUS_TABS}
              activeToolbarTab={activeFilterTab}
              onToolbarTabChange={handleMeetingStatusTabChange}
              containerClassName="meeting-reports-table"
              columns={meetingReportsColumn}
              serverPagination
              pageSizeOptions={PAGE_SIZE_OPTIONS}
              paginationPageSize={pagination.limit}
              paginationPage={pagination.page}
              paginationTotal={paginationTotal}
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

      <MuiModal
        open={openModal}
        onClose={() => setOpenModal(false)}
        hideHeader
        widthClass="w-[min(94vw,650px)]"
        contentClassName="flex min-h-0 flex-auto flex-col overflow-hidden p-0"
      >
        {!isMeetingsPending && selectedMeeting ? (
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
                onClick={() => setOpenModal(false)}
                className="ml-auto rounded-md p-1 text-[#7b8794] transition-colors duration-150 hover:bg-[#fee2e2] hover:text-[#dc2626]"
              >
                <IoMdClose size={19} />
              </button>
            </header>
            <div className="grid min-h-0 w-full flex-auto auto-rows-max grid-cols-1 content-start gap-3 overflow-y-auto p-4">
              <FormSection
                title="Basic Information"
                icon={MdOutlineEventNote}
                bodyClassName={reportDetailRowsClass}
                fullWidth
              >
                <DetalisFormatted
                  title="Title"
                  detail={selectedMeeting?.subject || "N/A"}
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
                  duration={getDisplayDuration(selectedMeeting)}
                  bookingSlots={selectedMeeting?.bookingSlots}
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
                  detail={
                    selectedMeeting?.companyName ||
                    selectedMeeting?.company?.companyName ||
                    selectedMeeting?.client ||
                    selectedMeeting?.externalClient ||
                    "N/A"
                  }
                />
                <DetalisFormatted
                  title="Booking Period"
                  detail={selectedMeeting?.bookingPeriod || "Day"}
                />
                {selectedMeeting?.bookingSlotsDisplay && (
                  <DetalisFormatted
                    title="Booking Slots"
                    detail={selectedMeeting.bookingSlotsDisplay}
                  />
                )}
                {selectedMeeting?.meetingType === "Internal" && (
                  <DetalisFormatted
                    title="Credits Used"
                    detail={selectedMeeting.creditsUsed ?? 0}
                  />
                )}
                {selectedMeeting?.reason && (
                  <DetalisFormatted
                    title="Cancellation Reason"
                    detail={selectedMeeting.reason}
                  />
                )}
              </FormSection>

              <FormSection
                title="People Involved"
                icon={MdOutlineGroups}
                bodyClassName={reportDetailRowsClass}
                fullWidth
              >
                <DetalisFormatted
                  title="Participants"
                  detail={selectedMeeting?.participants || "N/A"}
                />
                <DetalisFormatted
                  title="Booked By"
                  detail={selectedMeeting?.bookedBy || "Unknown"}
                />
                <DetalisFormatted
                  title="Receptionist"
                  detail={selectedMeeting?.receptionist || "Unknown"}
                />
                <DetalisFormatted
                  title="Department"
                  detail={
                    Array.isArray(selectedMeeting?.department)
                      ? selectedMeeting.department
                          .map((item) => item.name)
                          .filter(Boolean)
                          .join(", ") || ""
                      : selectedMeeting?.department || ""
                  }
                />
              </FormSection>

              <FormSection
                title="Venue Details"
                icon={MdOutlineBusinessCenter}
                bodyClassName={reportDetailRowsClass}
                fullWidth
              >
                <DetalisFormatted
                  title="Room"
                  detail={selectedMeeting?.roomName || "N/A"}
                />
                <DetalisFormatted
                  title="Location"
                  detail={selectedMeeting?.location || "N/A"}
                />
                <DetalisFormatted
                  title="Building"
                  detail={selectedMeeting?.buildingName || "N/A"}
                />
                <DetalisFormatted
                  title="Housekeeping Status"
                  detail={selectedMeeting?.housekeepingStatus || "N/A"}
                />
                <DetalisFormatted
                  title="Housekeeping Checklist"
                  detail={
                    selectedMeeting?.housekeepingChecklistDisplay || "N/A"
                  }
                />
              </FormSection>

              {selectedMeeting?.meetingType
                ?.toLowerCase()
                ?.includes("external") && (
                <FormSection
                  title="Payment Details"
                  icon={MdOutlinePayments}
                  bodyClassName={reportDetailRowsClass}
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
                      selectedMeeting?.paymentStatus === "Paid" ||
                      selectedMeeting?.paymentStatus === true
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
                    detail={selectedMeeting?.paymentVerification || "N/A"}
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
              )}
            </div>
          </div>
        ) : (
          <CircularProgress />
        )}
      </MuiModal>
    </div>
  );
};

export default MeetingReports;
