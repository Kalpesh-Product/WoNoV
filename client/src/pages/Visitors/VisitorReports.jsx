import MeetingPaymentDetails from "../../components/MeetingPaymentDetails";
import { isMeetingVisit } from "../../utils/isMeetingVisit";
import DayPassPaymentDetails from "../../components/DayPassPaymentDetails";
import { getDayPassPaymentDetails } from "../../utils/dayPassPaymentDetails";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { motion } from "motion/react";
import useAxiosPrivate from "../../hooks/useAxiosPrivate";
import { useQuery } from "@tanstack/react-query";
import humanTime from "../../utils/humanTime";
import humanDate from "../../utils/humanDateForamt";
import { formatMeetingDateRange } from "../../utils/formatMeetingDateRange";
import CommonManageModal from "../../components/Forms/CommonManageModal";
import DetalisFormatted from "../../components/DetalisFormatted";
import MeetingTimeDetails from "../../components/MeetingTimeDetails";
import YearWiseTable from "../../components/Tables/YearWiseTable";
import SummaryCards from "../../components/SummaryCards";
import { FormSection } from "../../components/Forms/FormLayout";
import { formatDateTimeFields } from "../../utils/formatDateTime";
import { State } from "country-state-city";
import dayjs from "dayjs";
import {
  MdOutlineAccessTime,
  MdOutlineBusinessCenter,
  MdOutlineEventNote,
  MdOutlinePayments,
  MdOutlinePerson,
  MdOutlineRemoveRedEye,
  MdOutlineVerifiedUser,
} from "react-icons/md";
import {
  DEFAULT_PAGE_SIZE,
  PAGE_SIZE_OPTIONS,
} from "../../constants/pagination";
import {
  DirectionsWalkOutlined,
  EventAvailableOutlined,
  GroupsOutlined,
  LoginOutlined,
  LogoutOutlined,
  MeetingRoomOutlined,
  WbSunnyOutlined,
} from "@mui/icons-material";

const ALL_VISIT_STATUS_TABS = [
  { label: "All", value: "all" },
  { label: "Walk-In", value: "walk-in" },
  { label: "Scheduled", value: "scheduled" },
  { label: "Half Day Pass", value: "half-day" },
  { label: "Full Day Pass", value: "full-day" },
  { label: "Meeting Room", value: "meeting-room" },
  { label: "Checked-In", value: "check-in" },
  { label: "Checked-Out", value: "check-out" },
];

const MEETING_VISIT_STATUS_TABS = [
  { label: "All", value: "all" },
  { label: "Half Day Pass", value: "half-day" },
  { label: "Full Day Pass", value: "full-day" },
  { label: "Meeting Room", value: "meeting-room" },
  { label: "Checked-In", value: "check-in" },
  { label: "Checked-Out", value: "check-out" },
];

const getStateName = (stateValue) => {
  if (!stateValue) return "-";

  const normalizedStateValue = String(stateValue).trim();
  const state = State.getStateByCodeAndCountry(
    normalizedStateValue.toUpperCase(),
    "IN",
  );

  return state?.name || normalizedStateValue;
};

const formatDateValue = (value) => {
  if (!value) return "-";
  const formattedValue = humanDate(value);
  return formattedValue === "N/A" || formattedValue === "â€”"
    ? "-"
    : formattedValue;
};

const formatTimeValue = (value) => {
  if (!value) return "-";
  const formattedValue = humanTime(value);
  return formattedValue === "Invalid date" || formattedValue === "â€”"
    ? "-"
    : formattedValue;
};
const toUtcDayBoundary = (value, endOfDay = false) => {
  const date = dayjs(value);

  return new Date(
    Date.UTC(
      date.year(),
      date.month(),
      date.date(),
      endOfDay ? 23 : 0,
      endOfDay ? 59 : 0,
      endOfDay ? 59 : 0,
      endOfDay ? 999 : 0,
    ),
  ).toISOString();
};

const VisitorReports = ({ dayPassOnly = false }) => {
  const axios = useAxiosPrivate();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedVisitor, setSelectedVisitor] = useState(null);
  const [activeTab, setActiveTab] = useState(0);
  const [activeVisitStatus, setActiveVisitStatus] = useState("all");
  const [pagination, setPagination] = useState({
    page: 1,
    limit: DEFAULT_PAGE_SIZE,
    total: 0,
  });

  const [visitorSearch, setVisitorSearch] = useState("");
  const [debouncedVisitorSearch, setDebouncedVisitorSearch] = useState("");

  const handleVisitorSearchChange = (value) => {
    setVisitorSearch(value);
    setPagination((current) => ({ ...current, page: 1 }));
  };

  const initialVisitorDateRange = useMemo(
    () => ({
      startDate: dayjs().startOf("month").toDate(),
      endDate: dayjs().endOf("month").toDate(),
      key: "selection",
    }),
    [],
  );
  const [visitorDateRange, setVisitorDateRange] = useState(
    initialVisitorDateRange,
  );
  const visitorDateRangeRef = useRef(initialVisitorDateRange);
  const visitorFilters = useMemo(
    () => ({
      startDate: visitorDateRange?.startDate
        ? toUtcDayBoundary(visitorDateRange.startDate)
        : undefined,
      endDate: visitorDateRange?.endDate
        ? toUtcDayBoundary(visitorDateRange.endDate, true)
        : undefined,
    }),
    [visitorDateRange],
  );
  const handleVisitorDateFilterChange = useCallback(({ selectedRange }) => {
    if (!selectedRange?.startDate || !selectedRange?.endDate) return;

    // setVisitorDateRange((currentRange) => {
    //   const currentStart = currentRange?.startDate
    //     ? new Date(currentRange.startDate).getTime()
    //     : null;
    //   const currentEnd = currentRange?.endDate
    //     ? new Date(currentRange.endDate).getTime()
    //     : null;
    //   const nextStart = new Date(selectedRange.startDate).getTime();
    //   const nextEnd = new Date(selectedRange.endDate).getTime();

    //   if (currentStart === nextStart && currentEnd === nextEnd) {
    //     return currentRange;
    //   }

    //   return selectedRange;
    // });
    const currentRange = visitorDateRangeRef.current;
    const currentStart = currentRange?.startDate
      ? new Date(currentRange.startDate).getTime()
      : null;
    const currentEnd = currentRange?.endDate
      ? new Date(currentRange.endDate).getTime()
      : null;
    const nextStart = new Date(selectedRange.startDate).getTime();
    const nextEnd = new Date(selectedRange.endDate).getTime();

    if (currentStart === nextStart && currentEnd === nextEnd) return;

    visitorDateRangeRef.current = selectedRange;
    setVisitorDateRange(selectedRange);
    setPagination((current) => ({ ...current, page: 1 }));
  }, []);

  useEffect(() => {
    const timeoutId = setTimeout(
      () => setDebouncedVisitorSearch(visitorSearch.trim()),
      400,
    );
    return () => clearTimeout(timeoutId);
  }, [visitorSearch]);

  const { data: visitorReportResponse, isPending: isVisitorsData } = useQuery({
    queryKey: [
      "visitor-reports",
      visitorFilters.startDate,
      visitorFilters.endDate,
      pagination.page,
      pagination.limit,
      debouncedVisitorSearch,
      activeTab,
      activeVisitStatus,
      dayPassOnly,
    ],
    queryFn: async () => {
      const response = await axios.get("/api/visitors/fetch-visitors", {
        params: {
          filters: visitorFilters,
          page: pagination.page,
          limit: pagination.limit,
          search: debouncedVisitorSearch || undefined,
          searchContext: "visitor-reports",
          type: dayPassOnly ? "day-pass" : undefined,
          visitScope: activeTab === 1 ? "meeting" : undefined,
          visitStatus: activeVisitStatus,
          uniqueByVisitor: activeTab === 0 ? true : undefined,
        },
      });
      return response.data;
    },
  });

  const visitorsData = Array.isArray(visitorReportResponse)
    ? visitorReportResponse
    : visitorReportResponse?.data || [];
  const visitorSummary = visitorReportResponse?.summary || {};

  useEffect(() => {
    const responsePagination = visitorReportResponse?.pagination;
    if (!responsePagination) return;

    setPagination((current) => {
      const nextPagination = {
        page: Number(responsePagination.page) || current.page,
        limit: Number(responsePagination.limit) || current.limit,
        total: Number(responsePagination.total) || 0,
      };

      return current.page === nextPagination.page &&
        current.limit === nextPagination.limit &&
        current.total === nextPagination.total
        ? current
        : nextPagination;
    });
  }, [visitorReportResponse]);

  const handleDetailsClick = (visitor) => {
    setSelectedVisitor(formatDateTimeFields(visitor));
    setIsModalOpen(true);
  };

  const viewActionColumn = {
    field: "action",
    headerName: "Action",
    pinned: "right",
    lockPinned: true,
    lockPosition: "right",
    sortable: false,
    filter: false,
    width: 100,
    minWidth: 100,
    maxWidth: 100,
    cellRenderer: (params) => (
      <div className="flex h-full items-center justify-center">
        <button
          type="button"
          aria-label={`View details for ${params.data?.name || "visitor"}`}
          title="View Details"
          onClick={() => handleDetailsClick(params.data)}
          className="rounded-full p-2 text-[#1E3D73] transition-colors hover:bg-gray-200"
        >
          <MdOutlineRemoveRedEye size={18} />
        </button>
      </div>
    ),
  };

  const meetingReportsColumn = [
    { field: "srNo", headerName: "Sr No" },
    //{ field: "firstName", headerName: "First Name", hide: true },
    //{ field: "lastName", headerName: "Last Name", hide: true },
    {
      field: "name",
      headerName: "Name",
    },
    { field: "visitorType", headerName: "Type" },
    { field: "registeredClientCompany", headerName: "Client Company" },
    { field: "purpose", headerName: "Purpose" },
    { field: "toMeet", headerName: "To Meet" },
    {
      field: "dateOfVisit",
      headerName: "Date Of Visit",
    },
    { field: "gender", headerName: "Gender", hide: true },
    { field: "building", headerName: "Building", hide: true },
    { field: "unit", headerName: "Unit", hide: true },
    // { field: "buildingName", headerName: "Building Name", hide: true },
    //{ field: "unitNo", headerName: "Unit No", hide: true },
    { field: "unitName", headerName: "Unit Name", hide: true },
    { field: "visitorCompany", headerName: "Visitor Company", hide: true },
    { field: "brandName", headerName: "Brand Name", hide: true },
    { field: "toMeetCompany", headerName: "Company To Meet", hide: true },
    // {
    //   field: "toMeetCompanyClientName",
    //   headerName: "To Meet Company - Client Name",
    //   hide: true,
    // },
    // {
    //   field: "clientToMeetEmployeeName",
    //   headerName: "Client To Meet - Employee Name",
    //   hide: true,
    // },
    { field: "department", headerName: "Department", hide: true },
    { field: "city", headerName: "City", hide: true },
    { field: "state", headerName: "State", hide: true },
    { field: "sector", headerName: "Sector", hide: true },
    { field: "idProofType", headerName: "ID Type", hide: true },
    { field: "idProofNumber", headerName: "ID Number", hide: true },
    { field: "gstNumber", headerName: "GST Number", hide: true },
    { field: "gstFile", headerName: "GST File", hide: true },
    { field: "panNumber", headerName: "PAN Number", hide: true },
    { field: "panFile", headerName: "Pan File", hide: true },
    { field: "otherFile", headerName: "Other File", hide: true },
    { field: "email", headerName: "Email" },
    { field: "phone", headerName: "Phone No" },

    {
      field: "scheduledDate",
      headerName: "Scheduled Date",
      hide: true,
    },
    { field: "checkInDate", headerName: "Check In Date", hide: true },

    {
      field: "checkInTime",
      headerName: "Check In Time",
    },
    {
      field: "checkInBy",
      headerName: "Checked In By",
    },
    { field: "checkOutDate", headerName: "Check Out Date", hide: true },
    {
      field: "checkOutTime",
      headerName: "Check Out Time",
    },
    {
      field: "checkOutBy",
      headerName: "Checked Out By",
    },
    { field: "paymentAmount", headerName: "Amount", hide: true },
    { field: "discountAmount", headerName: "Discount", hide: true },
    { field: "gstAmount", headerName: "Gst Amount", hide: true },
    { field: "totalAmount", headerName: "Total Amount", hide: true },
    { field: "paymentStatus", headerName: "Payment Status", hide: true },
    {
      field: "paymentVerification",
      headerName: "Payment Verification",
      hide: true,
    },
    { field: "paymentMode", headerName: "Payment Mode", hide: true },
    {
      field: "paymentProofUrl",
      headerName: "Payment Proof - Url",
      hide: true,
    },
    viewActionColumn,

    // {
    //   field: "actions",
    //   headerName: "Actions",
    //   cellRenderer: (params) => (
    //     <div className="p-2">
    //       <PrimaryButton
    //         title={"View Details"}
    //         handleSubmit={() => handleDetailsClick(params.data)}
    //       />
    //     </div>
    //   ),
    // },
  ];

  const meetingVisitsColumns = [
    { field: "srNo", headerName: "Sr No", width: 90 },
    {
      field: "name",
      headerName: "Visitor Name",
      minWidth: 180,
    },
    {
      field: "registeredClientCompany",
      headerName: "Client Company",
      minWidth: 180,
    },
    { field: "phone", headerName: "Phone No", minWidth: 140 },
    {
      field: "meetingSubject",
      headerName: "Meeting Subject",
      minWidth: 200,
    },
    {
      field: "meetingAgenda",
      headerName: "Meeting Agenda",
      minWidth: 200,
    },
    { field: "meetingRoom", headerName: "Meeting Room", minWidth: 150 },
    { field: "meetingBuilding", headerName: "Building", minWidth: 150 },
    { field: "meetingUnit", headerName: "Unit", minWidth: 140 },
    { field: "meetingDate", headerName: "Meeting Date", minWidth: 140 },
    {
      field: "meetingStartTime",
      headerName: "Start Time",
      minWidth: 130,
    },
    { field: "meetingEndTime", headerName: "End Time", minWidth: 130 },
    {
      field: "meetingStatus",
      headerName: "Meeting Status",
      minWidth: 150,
    },
    { field: "meetingType", headerName: "Meeting Type", minWidth: 140 },
    { field: "checkInTime", headerName: "Check In Time", minWidth: 140 },
    { field: "checkOutTime", headerName: "Check Out Time", minWidth: 150 },
    { field: "paymentStatus", headerName: "Payment Status", minWidth: 150 },
    {
      field: "paymentVerification",
      headerName: "Payment Verification",
      minWidth: 180,
    },
    { field: "paymentMode", headerName: "Payment Mode", minWidth: 140 },
    { field: "totalAmount", headerName: "Total Amount", minWidth: 140 },
    viewActionColumn,
  ];

  // Format table rows for AgTable

  // const rows = visitorsData.map((visitor, index) => ({
  //   srNo: index + 1,
  //   name: `${visitor.firstName || ""} ${visitor.lastName || ""}`,
  //   address: visitor.address || "-",
  //   email: visitor.email || "-",
  //   phone: visitor.phoneNumber || "-",
  //   purpose: visitor.purposeOfVisit || "-",
  //   toMeet: visitor.toMeet
  //     ? `${visitor.toMeet?.firstName} ${visitor.toMeet?.lastName}`
  //     : visitor.clientToMeet
  //     ? visitor?.clientToMeet?.employeeName
  //     : "",
  //   checkIn: visitor.checkIn,
  //   checkInTime: humanTime(visitor.checkIn),
  //   checkOut: visitor.checkOut,
  //   checkOutTime: humanTime(visitor.checkOut),
  //   rawData: visitor, // Pass full object for modal
  //   visitorType: visitor.visitorFlag || "-",
  //   date: visitor.checkIn,
  //   dateOfVisit: visitor.checkIn,
  // }));

  const rows = visitorsData.map((visitor, index) => {
    const visitRecords = Array.isArray(visitor?.externalVisits)
      ? visitor.externalVisits
      : [];

    const latestVisit = [...visitRecords].sort((a, b) => {
      const aTime = new Date(
        a?.checkIn || a?.dateOfVisit || a?.createdAt || 0,
      ).getTime();
      const bTime = new Date(
        b?.checkIn || b?.dateOfVisit || b?.createdAt || 0,
      ).getTime();
      return bTime - aTime;
    })[0];

    const paymentSource = latestVisit || visitor;
    const meeting = paymentSource?.meeting || visitor?.meeting || null;
    const meetingRoom = meeting?.bookedRoom || null;
    const meetingLocation = meetingRoom?.location || null;
    const effectiveMeetingEndTime =
      meeting?.extendTime &&
      new Date(meeting.extendTime).getTime() >
        new Date(meeting?.endTime || 0).getTime()
        ? meeting.extendTime
        : meeting?.endTime;
    const toMeetName = visitor.toMeet
      ? `${visitor.toMeet?.firstName} ${visitor.toMeet?.lastName}`
      : visitor.clientToMeet
        ? visitor?.clientToMeet?.employeeName
        : "-";

    const toMeetCompany =
      visitor.toMeetCompany === "6799f0cd6a01edbe1bc3fcea"
        ? "BIZNest"
        : visitor?.toMeetCompany?.clientName ||
          visitor?.toMeetCompany?.companyName ||
          visitor?.toMeetCompany?.name ||
          visitor?.toMeetCompany?.company?.companyName ||
          visitor?.toMeetCompany ||
          "-";

    const buildingName =
      visitor?.building?.buildingName || visitor?.building || "-";
    const unitNo = visitor?.unit?.unitNo || "-";
    const unitName = visitor?.unit?.unitName || visitor?.unit || "-";

    return {
      srNo: (pagination.page - 1) * pagination.limit + index + 1,
      firstName: visitor.firstName || "-",
      lastName: visitor.lastName || "-",
      name:
        `${visitor.firstName || ""} ${visitor.lastName || ""}`.trim() || "-",
      gender: visitor.gender || "-",
      building: buildingName,
      unit:
        visitor?.unit?.unitNo ||
        visitor?.unit?.unitName ||
        visitor?.unit ||
        "-",
      buildingName,
      unitNo,
      unitName,
      email: visitor.email || "-",
      phone: visitor.phoneNumber || "-",
      purpose: visitor.purposeOfVisit || "-",
      toMeet: toMeetName,
      toMeetCompany,
      toMeetCompanyClientName:
        visitor?.toMeetCompany?.clientName ||
        visitor?.toMeetCompany?.companyName ||
        visitor?.toMeetCompany?.name ||
        "-",
      clientToMeetEmployeeName: visitor?.clientToMeet?.employeeName || "-",
      visitorCompany: visitor.visitorCompany || "-",
      brandName: visitor?.brandName || "-",
      department: visitor.department?.name || "-",
      city: visitor?.city || visitor?.hoCity || "-",
      state: getStateName(visitor?.state || visitor?.hoState),
      sector: visitor?.sector || "-",
      idProofType: visitor.idProof?.idType || "-",
      idProofNumber: visitor.idProof?.idNumber || "-",
      panNumber: visitor.panNumber || "-",
      gstNumber: visitor.gstNumber || "-",
      checkIn: visitor.checkIn,
      checkInDate: formatDateValue(visitor.checkIn),
      checkInTime:
        visitor.checkIn || activeTab === 0
          ? formatTimeValue(visitor.checkIn)
          : "Not recorded",
      checkInBy: visitor.checkedInBy
        ? `${visitor.checkedInBy.firstName} ${visitor.checkedInBy.lastName}`
        : activeTab === 1
          ? "Not recorded"
          : "-",
      checkOut: visitor.checkOut,
      checkOutDate: formatDateValue(visitor.checkOut),
      checkOutTime:
        visitor.checkOut || activeTab === 0
          ? formatTimeValue(visitor.checkOut)
          : "Not recorded",
      checkOutBy: visitor.checkedOutBy
        ? `${visitor.checkedOutBy.firstName} ${visitor.checkedOutBy.lastName}`
        : activeTab === 1
          ? "Not recorded"
          : "-",
      rawData: visitor, // Pass full object for modal
      visitorFlag: visitor.visitorFlag || "-",
      visitorType: visitor.visitorType || "-",
      date: visitor.checkIn,
      // The report is queried and paginated by check-in, so show that same DB
      // value instead of a separately scheduled visit date.
      dateOfVisit: formatDateValue(visitor.dateOfVisit || visitor.checkIn),
      scheduledDate: formatDateValue(visitor.scheduledDate),
      gstFile: visitor?.gstFile?.link,
      otherFile: visitor?.otherFile?.link,
      panFile: visitor?.panFile?.link,
      isMeeting: isMeetingVisit(paymentSource),
      meetingPaymentDetails: paymentSource.meetingPaymentDetails,
      meeting,
      meetingSubject: meeting?.subject || "-",
      meetingAgenda: meeting?.agenda || "-",
      meetingRoom: meetingRoom?.name || "-",
      meetingBuilding: meetingLocation?.building?.buildingName || "-",
      meetingUnit:
        meetingLocation?.unitNo || meetingLocation?.unitName
          ? [meetingLocation?.unitNo, meetingLocation?.unitName]
              .filter(Boolean)
              .join(" - ")
          : "-",
      meetingDate: formatMeetingDateRange(meeting),
      meetingStartTime: formatTimeValue(meeting?.startTime),
      meetingEndTime: formatTimeValue(effectiveMeetingEndTime),
      meetingStatus: meeting?.status || "-",
      meetingType: meeting?.meetingType || "-",
      meetingParticipants: Array.isArray(meeting?.externalParticipants)
        ? meeting.externalParticipants
            .map((participant) =>
              [participant?.name, participant?.mobileNumber]
                .filter(Boolean)
                .join(" - "),
            )
            .filter(Boolean)
            .join(", ") || "-"
        : "-",
      paymentDetails: getDayPassPaymentDetails(paymentSource),
      paymentAmount:
        paymentSource?.amount ??
        paymentSource?.paymentAmount ??
        paymentSource?.totalAmount ??
        "-",
      deskAmount: paymentSource?.amount ?? "-",
      taxableAmount:
        paymentSource?.amount != null
          ? Math.max(
              Number(paymentSource.amount) -
                Number(paymentSource.discount ?? 0),
              0,
            )
          : "-",
      discountAmount:
        paymentSource?.discount ?? paymentSource?.discountAmount ?? "-",
      gstAmount: paymentSource?.gstAmount ?? "-",
      totalAmount: paymentSource?.totalAmount ?? "-",
      paymentStatus:
        typeof paymentSource?.paymentStatus === "boolean"
          ? paymentSource.paymentStatus
            ? "true"
            : "false"
          : paymentSource?.paymentStatus || "-",
      paymentVerification: paymentSource?.paymentVerification || "-",
      paymentMode: paymentSource?.paymentMode || "-",
      paymentProofUrl:
        paymentSource?.paymentProof?.url ||
        paymentSource?.paymentProof?.link ||
        visitor?.paymentProof?.url ||
        visitor?.paymentProof?.link ||
        "-",
      registeredClientCompany:
        visitor?.registeredClientCompany ||
        visitor?.visitorCompany ||
        visitor?.brandName ||
        "-",
    };
  });

  const allVisitSummaryCards = [
    {
      label: "Total Visitors",
      value: visitorSummary.all,
      icon: GroupsOutlined,
    },
    {
      label: "Walk-In",
      value: visitorSummary.walkIn,
      subtitle: "Manage Walk-In",
      icon: DirectionsWalkOutlined,
    },
    {
      label: "Scheduled",
      value: visitorSummary.scheduled,
      subtitle: "Manage Scheduled",
      icon: EventAvailableOutlined,
    },
    {
      label: "Half Day Pass",
      value: visitorSummary.halfDay,
      icon: WbSunnyOutlined,
    },
    {
      label: "Full Day Pass",
      value: visitorSummary.fullDay,
      icon: WbSunnyOutlined,
    },
    {
      label: "Meeting Room",
      value: visitorSummary.meetingRoom,
      icon: MeetingRoomOutlined,
    },
    {
      label: "Checked-In",
      value: visitorSummary.checkedIn,
      icon: LoginOutlined,
    },
    {
      label: "Checked-Out",
      value: visitorSummary.checkedOut,
      icon: LogoutOutlined,
    },
  ].map((card) => ({
    ...card,
    color: "#1E3D73",
    iconBackground: "#EAF1FF",
  }));

  const meetingVisitSummaryCards = [
    { label: "Total Meeting", value: visitorSummary.all, icon: GroupsOutlined },
    {
      label: "Half Day Pass",
      value: visitorSummary.halfDay,
      icon: WbSunnyOutlined,
    },
    {
      label: "Full Day Pass",
      value: visitorSummary.fullDay,
      icon: WbSunnyOutlined,
    },
    {
      label: "Meeting Room",
      value: visitorSummary.meetingRoom,
      icon: MeetingRoomOutlined,
    },
    {
      label: "Checked-In",
      value: visitorSummary.checkedIn,
      icon: LoginOutlined,
    },
    {
      label: "Checked-Out",
      value: visitorSummary.checkedOut,
      icon: LogoutOutlined,
    },
  ].map((card) => ({
    ...card,
    color: "#1E3D73",
    iconBackground: "#EAF1FF",
  }));

  return (
    <div className="flex flex-col gap-4 p-4">
      <div className="flex flex-col gap-8">
        {!dayPassOnly && (
          <div className="flex items-center gap-0 rounded-[18px] border border-[#edf0f5] bg-white px-1 py-[7px] shadow-[0_2px_8px_rgba(16,24,40,0.06)]">
            {["All Visits", "Meeting Visits"].map((label, index) => {
              const isActive = activeTab === index;
              return (
                <button
                  key={label}
                  type="button"
                  onClick={() => {
                    setActiveTab(index);
                    setActiveVisitStatus("all");
                    setPagination((current) => ({
                      ...current,
                      page: 1,
                      total: 0,
                    }));
                  }}
                  className={`relative flex min-h-11 flex-1 items-center justify-center rounded-2xl border border-transparent px-[18px] py-[11px] text-sm font-medium transition-colors ${isActive ? "text-white" : "border-l-[5px] border-l-[#0A2472] text-[#0A2472] hover:bg-[#f1f4fa] hover:text-black"}`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="visitorReportsActiveTab"
                      transition={{
                        type: "spring",
                        stiffness: 380,
                        damping: 32,
                      }}
                      className="absolute inset-0 rounded-2xl bg-[#0A2472]"
                    />
                  )}
                  <span className="relative z-10">{label}</span>
                </button>
              );
            })}
          </div>
        )}

        {!dayPassOnly && (
          <SummaryCards
            columns={activeTab === 0 ? 4 : 6}
            cards={
              activeTab === 0 ? allVisitSummaryCards : meetingVisitSummaryCards
            }
          />
        )}

        <div>
          <YearWiseTable
            key={activeTab}
            containerClassName={`meeting-reports-table book-meetings-table visitor-reports-table ${
              dayPassOnly ? "day-pass-reports-table" : ""
            }`}
            showMeetingUtilityActions
            exportAllColumns
            taskExportDateTimeFormatting
            dateColumn={"checkIn"}
            initialDateRange={initialVisitorDateRange}
            onDateFilterChange={handleVisitorDateFilterChange}
            search={true}
            searchColumn={"name"}
            tableTitle={activeTab === 0 ? "All Visits" : "Meeting Visits"}
            data={rows}
            columns={
              activeTab === 0 ? meetingReportsColumn : meetingVisitsColumns
            }
            loading={isVisitorsData}
            toolbarTabs={
              !dayPassOnly
                ? activeTab === 0
                  ? ALL_VISIT_STATUS_TABS
                  : MEETING_VISIT_STATUS_TABS
                : undefined
            }
            activeToolbarTab={!dayPassOnly ? activeVisitStatus : undefined}
            onToolbarTabChange={(status) => {
              setActiveVisitStatus(status);
              setPagination((current) => ({ ...current, page: 1, total: 0 }));
            }}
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
            searchValue={visitorSearch}
            onSearchChange={handleVisitorSearchChange}
          />
        </div>
      </div>

      <CommonManageModal
        open={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Visitor Details"
        mode="view"
      >
        {selectedVisitor && (
          <div className="flex flex-col gap-3">
            <FormSection
              title="Visitor Information"
              icon={MdOutlinePerson}
              fullWidth
            >
              <DetalisFormatted title="Name" detail={selectedVisitor.name} />
              <DetalisFormatted
                title="Visitor Type"
                detail={selectedVisitor.visitorType}
              />
              <DetalisFormatted
                title="Gender"
                detail={selectedVisitor.gender}
              />
              <DetalisFormatted title="Phone" detail={selectedVisitor.phone} />
              <DetalisFormatted title="Email" detail={selectedVisitor.email} />
              <DetalisFormatted
                title="Building"
                detail={
                  selectedVisitor?.building?.buildingName ||
                  selectedVisitor?.building ||
                  "-"
                }
              />
              <DetalisFormatted
                title="Unit"
                detail={
                  selectedVisitor?.unit?.unitNo ||
                  selectedVisitor?.unit?.unitName ||
                  selectedVisitor?.unit ||
                  "-"
                }
              />
              {selectedVisitor.visitorFlag !== "Client" && (
                <DetalisFormatted
                  title="Visitor Company"
                  detail={selectedVisitor.visitorCompany}
                />
              )}
            </FormSection>

            <FormSection
              title="Visit Details"
              icon={MdOutlineEventNote}
              fullWidth
            >
              {selectedVisitor.visitorFlag !== "Client" && (
                <>
                  <DetalisFormatted
                    title="To Meet"
                    detail={selectedVisitor.toMeet}
                  />
                  <DetalisFormatted
                    title="Company To Meet"
                    detail={selectedVisitor.toMeetCompany}
                  />
                  {selectedVisitor.toMeetCompany === "BIZNest" && (
                    <DetalisFormatted
                      title="Department"
                      detail={selectedVisitor.department}
                    />
                  )}
                </>
              )}
              <DetalisFormatted
                title="Purpose"
                detail={selectedVisitor.purpose}
              />
              <DetalisFormatted
                title="Date of Visit"
                detail={selectedVisitor.dateOfVisit}
              />
              <DetalisFormatted
                title="Scheduled Date"
                detail={selectedVisitor.scheduledDate}
              />
            </FormSection>

            {selectedVisitor.visitorFlag === "Client" && (
              <FormSection
                title="Verification"
                icon={MdOutlineVerifiedUser}
                fullWidth
              >
                <DetalisFormatted
                  title="ID Type"
                  detail={selectedVisitor.idProofType}
                />
                <DetalisFormatted
                  title="ID Number"
                  detail={selectedVisitor.idProofNumber}
                />
                <DetalisFormatted
                  title="GST Number"
                  detail={selectedVisitor.gstNumber}
                />
                <DetalisFormatted
                  title="GST File"
                  detail={
                    selectedVisitor.gstFile ? (
                      <a
                        href={selectedVisitor.gstFile}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-primary underline"
                      >
                        View File
                      </a>
                    ) : (
                      "-"
                    )
                  }
                />
                <DetalisFormatted
                  title="PAN Number"
                  detail={selectedVisitor.panNumber}
                />
                <DetalisFormatted
                  title="PAN File"
                  detail={
                    selectedVisitor.panFile ? (
                      <a
                        href={selectedVisitor.panFile}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-primary underline"
                      >
                        View File
                      </a>
                    ) : (
                      "-"
                    )
                  }
                />
                <DetalisFormatted
                  title="Other File"
                  detail={
                    selectedVisitor.otherFile ? (
                      <a
                        href={selectedVisitor.otherFile}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-primary underline"
                      >
                        View File
                      </a>
                    ) : (
                      "-"
                    )
                  }
                />
              </FormSection>
            )}

            <FormSection
              title="Attendance"
              icon={MdOutlineAccessTime}
              fullWidth
            >
              <DetalisFormatted
                title="Check In"
                detail={selectedVisitor.checkInTime}
              />
              <DetalisFormatted
                title="Checked In By"
                detail={selectedVisitor.checkInBy}
              />
              <DetalisFormatted
                title="Check Out"
                detail={
                  selectedVisitor.checkOutTime ||
                  selectedVisitor.rawData?.checkOut ||
                  "-"
                }
              />
              <DetalisFormatted
                title="Checked Out By"
                detail={
                  selectedVisitor.checkOutBy ||
                  (selectedVisitor.rawData?.checkedOutBy
                    ? `${selectedVisitor.rawData.checkedOutBy.firstName || ""} ${selectedVisitor.rawData.checkedOutBy.lastName || ""}`.trim()
                    : "-")
                }
              />
            </FormSection>

            {selectedVisitor.isMeeting && selectedVisitor.meeting && (
              <FormSection
                title="Meeting Details"
                icon={MdOutlineBusinessCenter}
                fullWidth
              >
                <DetalisFormatted
                  title="Subject"
                  detail={selectedVisitor.meetingSubject}
                />
                <DetalisFormatted
                  title="Agenda"
                  detail={selectedVisitor.meetingAgenda}
                />
                <DetalisFormatted
                  title="Meeting Room"
                  detail={selectedVisitor.meetingRoom}
                />
                <DetalisFormatted
                  title="Building"
                  detail={selectedVisitor.meetingBuilding}
                />
                <DetalisFormatted
                  title="Unit"
                  detail={selectedVisitor.meetingUnit}
                />
                <DetalisFormatted
                  title="Meeting Date"
                  detail={selectedVisitor.meetingDate}
                />
                <MeetingTimeDetails
                  startTime={selectedVisitor.meeting.startTime}
                  endTime={selectedVisitor.meeting.endTime}
                  extendTime={selectedVisitor.meeting.extendTime}
                />
                <DetalisFormatted
                  title="Meeting Status"
                  detail={selectedVisitor.meetingStatus}
                />
                <DetalisFormatted
                  title="Meeting Type"
                  detail={selectedVisitor.meetingType}
                />
                <DetalisFormatted
                  title="External Participants"
                  detail={selectedVisitor.meetingParticipants}
                />
              </FormSection>
            )}

            {(selectedVisitor.isMeeting ||
              selectedVisitor.visitorFlag === "Client" ||
              ["Full-Day Pass", "Half-Day Pass", "Meeting"].includes(
                selectedVisitor.visitorType,
              )) && (
              <FormSection
                title="Payment Details"
                icon={MdOutlinePayments}
                fullWidth
                bodyClassName="!grid !grid-cols-1 !gap-3 !p-4"
              >
                {selectedVisitor.isMeeting ? (
                  <MeetingPaymentDetails
                    revenue={selectedVisitor.meetingPaymentDetails}
                    showFinanceDetails={false}
                  />
                ) : (
                  <DayPassPaymentDetails
                    revenue={selectedVisitor.paymentDetails}
                    showFinanceDetails={false}
                    showHeading={false}
                  />
                )}
              </FormSection>
            )}

            {selectedVisitor.rawData?.image?.url && (
              <FormSection
                title="Attachment"
                icon={MdOutlineEventNote}
                fullWidth
                bodyClassName="!block !p-4"
              >
                <img
                  src={selectedVisitor.rawData.image.url}
                  alt="Visitor Attachment"
                  className="max-h-96 max-w-full rounded border"
                />
              </FormSection>
            )}
          </div>
        )}
      </CommonManageModal>
    </div>
  );
};

export default VisitorReports;
