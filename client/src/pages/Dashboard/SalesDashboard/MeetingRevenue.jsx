import MeetingCreditPaymentDetails from "./MeetingCreditPaymentDetails";
import { useFinanceNavigate as useNavigate } from "../FinanceDashboard/financeDashboard1";
import { useLocation } from "react-router-dom";
import MeetingPaymentDetails from "../../../components/MeetingPaymentDetails";
import DayPassPaymentDetails from "../../../components/DayPassPaymentDetails";
import { useMemo, useState } from "react";

import { inrFormat } from "../../../utils/currencyFormat";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import useAxiosPrivate from "../../../hooks/useAxiosPrivate";
import { MenuItem, TextField } from "@mui/material";
import SalesDashboardPageSkeleton from "./SalesDashboardPageSkeleton";
import WidgetTable from "../../../components/Tables/WidgetTable";
import StatusChip from "../../../components/StatusChip";
import FyBarGraph from "../../../components/graphs/FyBarGraph";
import { InvoiceStatusChart } from "../../../components/graphs/InvoiceBarChart";
import { PERMISSIONS } from "../../../constants/permissions";
import {
  MdInfoOutline,
  MdMeetingRoom,
  MdOutlineRemoveRedEye,
  MdPayments,
  MdReceiptLong,
  MdSave,
  MdPersonOutline,
  MdBusiness,
  MdVerifiedUser,
  MdEventNote,
} from "react-icons/md";
import DetalisFormatted from "../../../components/DetalisFormatted";
import MeetingTimeDetails from "../../../components/MeetingTimeDetails";
import { formatMeetingDateRange } from "../../../utils/formatMeetingDateRange";
import humanDate from "../../../utils/humanDateForamt";
import ThreeDotMenu from "../../../components/ThreeDotMenu";
import UploadFileInput from "../../../components/UploadFileInput";
import PrimaryButton from "../../../components/PrimaryButton";
import dayjs from "dayjs";
import {
  isDayPassRevenue,
  isPaidDayPassRevenue,
} from "../../../utils/dayPassRevenue";
import CommonManageModal from "../../../components/Forms/CommonManageModal";
import { FormSection } from "../../../components/Forms/FormLayout";

const BiznestHeaderLogo = () => (
  <span
    aria-label="BIZNest"
    className="inline-flex shrink-0 items-baseline whitespace-nowrap leading-none text-[#2a2525]"
  >
    <span>BI</span>
    <span className="text-[#e33434]">Z</span>
    <span>
      &nbsp;N<span className="lowercase">est</span>
    </span>
  </span>
);

const getEffectiveMeetingEndTime = (endTime, extendTime) =>
  extendTime && dayjs(extendTime).isAfter(dayjs(endTime))
    ? extendTime
    : endTime;

// const MeetingRevenue = () => {
//   const axios = useAxiosPrivate();

//   const {
//     data: meetingsData = [],
//     isLoading: isMeetingsLoading,
//     isError,
//     error,
//   } = useQuery({
//     queryKey: ["meetings-revenue"],
//     queryFn: async () => {
//       const response = await axios.get("/api/sales/get-meeting-revenue");
//       return Array.isArray(response.data) ? response.data : [];
//     },
//   });

//   const graphData = isMeetingsLoading
//     ? []
//     : meetingsData.flatMap((item) => item.revenue);

//   const hasData = Array.isArray(meetingsData) && meetingsData.length > 0;

const MONTH_INDEX_MAP = {
  Jan: 0,
  Feb: 1,
  Mar: 2,
  Apr: 3,
  May: 4,
  Jun: 5,
  Jul: 6,
  Aug: 7,
  Sep: 8,
  Oct: 9,
  Nov: 10,
  Dec: 11,
};

const getNormalizedPaymentStatus = (status) =>
  String(status || "")
    .trim()
    .toLowerCase();

const MEETING_INVOICE_FILTERS = [
  { label: "All", value: "all" },
  { label: "Paid", value: "paid" },
  { label: "Unpaid", value: "unpaid" },
  { label: "Verified", value: "verified" },
  { label: "Upload Invoice", value: "upload invoice" },
  { label: "Pending", value: "pending" },
];

const getNumericAmount = (value) =>
  parseFloat(String(value || "0").replace(/,/g, "")) || 0;

const getUnitLabel = (unit) => {
  if (!unit) return "N/A";
  if (typeof unit === "string") return unit;
  return unit.unitNo || unit.unitName || "N/A";
};

const getCurrentFinancialYearLabel = () => {
  const today = new Date();
  const startYear =
    today.getMonth() < 3 ? today.getFullYear() - 1 : today.getFullYear();

  return `FY ${startYear}-${String((startYear + 1) % 100).padStart(2, "0")}`;
};

const getFinancialYear = (dateValue) => {
  const date = new Date(dateValue);
  if (Number.isNaN(date.getTime())) return null;

  const startYear =
    date.getMonth() < 3 ? date.getFullYear() - 1 : date.getFullYear();
  return `FY ${startYear}-${String((startYear + 1) % 100).padStart(2, "0")}`;
};

const getFinancialYearMonths = (fyLabel) => {
  const startYear = Number(fyLabel?.replace("FY", "").trim().split("-")[0]);
  if (!Number.isFinite(startYear)) return [];

  return Array.from({ length: 12 }, (_, index) =>
    dayjs(new Date(startYear, 3, 1)).add(index, "month"),
  );
};

const isPreviousMonth = (dateValue) => {
  const date = new Date(dateValue);
  if (Number.isNaN(date.getTime())) return false;

  const today = new Date();
  const currentMonthStart = new Date(today.getFullYear(), today.getMonth(), 1);
  return date < currentMonthStart;
};

const getUserDisplayName = (user) => {
  if (!user) return "";
  if (typeof user === "string") return user;
  return (
    user.employeeName ||
    [user.firstName, user.middleName, user.lastName].filter(Boolean).join(" ")
  );
};

const formatMeetingTimeRange = (startTime, endTime) => {
  const start = dayjs(startTime);
  const end = dayjs(endTime);

  if (!start.isValid() || !end.isValid()) return "N/A";

  return `${start.format("h:mm a")} - ${end.format("h:mm a")}`;
};

const formatMeetingDuration = (startTime, endTime, fallbackHours) => {
  const start = dayjs(startTime);
  const end = dayjs(endTime);

  if (start.isValid() && end.isValid() && end.isAfter(start)) {
    const minutes = end.diff(start, "minute");
    if (minutes < 60) return `${minutes}min`;
    const hours = Math.floor(minutes / 60);
    const remainingMinutes = minutes % 60;
    return remainingMinutes > 0
      ? `${hours}h ${remainingMinutes}min`
      : `${hours}h`;
  }

  const numericHours = Number(fallbackHours || 0);
  if (!Number.isFinite(numericHours) || numericHours <= 0) return "N/A";
  if (numericHours < 1) return `${Math.round(numericHours * 60)}min`;
  return `${numericHours}h`;
};

const getFileLink = (file) => file?.link || file?.url || "";

const formatTimeValue = (value) => {
  const time = dayjs(value);

  return value && time.isValid() ? time.format("h:mm a") : "N/A";
};

const FileDetail = ({ file, label = "View File" }) => {
  const link = getFileLink(file);

  return link ? (
    <a
      href={link}
      target="_blank"
      rel="noreferrer"
      className="text-primary underline"
    >
      {label}
    </a>
  ) : (
    "-"
  );
};

const DayPassRevenueDetails = ({ revenue, sectioned = false }) => {
  const visitor = revenue.visitorDetails || {};
  const Section = ({ title, icon, children }) => (
    sectioned ? (
      <FormSection title={title} icon={icon} fullWidth bodyClassName="!block !p-4">
        <div className="flex flex-col gap-2">{children}</div>
      </FormSection>
    ) : (
      <>
        <div className="font-bold text-lg pt-4 first:pt-0">{title}</div>
        {children}
      </>
    )
  );

  return (
    <div className={sectioned ? "flex w-full flex-col gap-4" : "grid grid-cols-1 gap-4 w-full"}>
      <Section title="Client Details" icon={MdPersonOutline}>

      <DetalisFormatted
        title="First Name"
        detail={visitor.firstName || "N/A"}
      />

      <DetalisFormatted
        title="Last Name"
        detail={visitor.lastName || "N/A"}
      />

      <DetalisFormatted
        title="Email"
        detail={visitor.email || "N/A"}
      />

      <DetalisFormatted
        title="Phone Number"
        detail={visitor.phoneNumber || "N/A"}
      />

      <DetalisFormatted
        title="Gender"
        detail={visitor.gender || "N/A"}
      />

      <DetalisFormatted
        title="Purpose of Visit"
        detail={
          visitor.purposeOfVisit ||
          revenue.meetingType ||
          "N/A"
        }
      />

      <DetalisFormatted
        title="Document Type"
        detail={revenue.documentType || "N/A"}
      />

      <DetalisFormatted
        title="Building"
        detail={revenue.building || "N/A"}
      />

      <DetalisFormatted
        title="Unit"
        detail={getUnitLabel(revenue.unit)}
      />
      </Section>

      <Section title="Company Details" icon={MdBusiness}>

      <DetalisFormatted
        title="Brand Name"
        detail={visitor.brandName || "N/A"}
      />

      <DetalisFormatted
        title="Registered Company"
        detail={visitor.registeredClientCompany || "N/A"}
      />

      <DetalisFormatted
        title="State"
        detail={visitor.state || "N/A"}
      />

      <DetalisFormatted
        title="City"
        detail={visitor.city || "N/A"}
      />

      <DetalisFormatted
        title="Sector"
        detail={visitor.sector || "N/A"}
      />
      </Section>

      <Section title="GST" icon={MdReceiptLong}>

      <DetalisFormatted
        title="GST Number"
        detail={visitor.gstNumber || "N/A"}
      />

      <DetalisFormatted
        title="Upload File"
        detail={<FileDetail file={visitor.gstFile} />}
      />
      </Section>

      <Section title="Verification" icon={MdVerifiedUser}>

      <DetalisFormatted
        title="ID Type"
        detail={visitor.idType || "N/A"}
      />

      <DetalisFormatted
        title="ID Number"
        detail={visitor.idNumber || "N/A"}
      />

      <DetalisFormatted
        title="Upload File"
        detail={<FileDetail file={visitor.otherFile} />}
      />
      </Section>

      <Section title="Others" icon={MdEventNote}>

      <DetalisFormatted
        title="Date of Visit"
        detail={
          revenue.date ? humanDate(revenue.date) : "N/A"
        }
      />

      <DetalisFormatted
        title="Checkin Time"
        detail={formatTimeValue(visitor.checkIn)}
      />

      <DetalisFormatted
        title="Checkin By"
        detail={
          getUserDisplayName(visitor.checkedInBy) || "N/A"
        }
      />

      <DetalisFormatted
        title="Checkout Time"
        detail={formatTimeValue(visitor.checkOut)}
      />

      <DetalisFormatted
        title="Checkout By"
        detail={
          getUserDisplayName(visitor.checkedOutBy) || "N/A"
        }
      />
      </Section>

      <DayPassPaymentDetails revenue={revenue} sectioned={sectioned} />
    </div>
  );
};

const DisabledInvoiceField = ({
  label,
  value,
  className = "",
}) => (
  <TextField
    size="small"
    fullWidth
    label={label}
    value={value || "-"}
    disabled
    className={className}
  />
);

const DayPassInvoiceFields = ({ revenue }) => {
  const visitor = revenue.visitorDetails || {};

  const dateValue = (value) => {
    const date = dayjs(value);

    return value && date.isValid()
      ? date.format("DD-MM-YYYY")
      : "-";
  };

  const amountValue = (value) =>
    `INR ${Number(value || 0).toLocaleString("en-IN")}`;

  return (
    <>
      <DisabledInvoiceField
        label="First Name"
        value={visitor.firstName}
      />

      <DisabledInvoiceField
        label="Last Name"
        value={visitor.lastName}
      />

      <DisabledInvoiceField
        label="Email"
        value={visitor.email}
      />

      <DisabledInvoiceField
        label="Phone Number"
        value={visitor.phoneNumber}
      />

      <DisabledInvoiceField
        label="Gender"
        value={visitor.gender}
      />

      <DisabledInvoiceField
        label="Purpose of Visit"
        value={
          visitor.purposeOfVisit ||
          revenue.meetingType
        }
      />

      <DisabledInvoiceField
        label="Building"
        value={revenue.building}
      />

      <DisabledInvoiceField
        label="Unit"
        value={getUnitLabel(revenue.unit)}
      />

      <DisabledInvoiceField
        label="Brand Name"
        value={visitor.brandName}
      />

      <DisabledInvoiceField
        label="Registered Company"
        value={visitor.registeredClientCompany}
      />

      <div className="md:col-span-2 grid grid-cols-1 gap-4 md:grid-cols-3">
        <DisabledInvoiceField
          label="State"
          value={visitor.state}
        />

        <DisabledInvoiceField
          label="City"
          value={visitor.city}
        />

        <DisabledInvoiceField
          label="Sector"
          value={visitor.sector}
        />
      </div>

      <div className="md:col-span-2 grid grid-cols-1 gap-4 md:grid-cols-2">
        <DisabledInvoiceField
          label="GST Number"
          value={visitor.gstNumber}
        />

        <DisabledInvoiceField
          label="GST File"
          value={getFileLink(visitor.gstFile)}
        />
      </div>

      <div className="md:col-span-2 grid grid-cols-1 gap-4 md:grid-cols-3">
        <DisabledInvoiceField
          label="ID Type"
          value={visitor.idType}
        />

        <DisabledInvoiceField
          label="ID Number"
          value={visitor.idNumber}
        />

        <DisabledInvoiceField
          label="ID File"
          value={getFileLink(visitor.otherFile)}
        />
      </div>

      <div className="md:col-span-2 grid grid-cols-1 gap-4 md:grid-cols-2">
        <DisabledInvoiceField
          label="Checkin Time"
          value={formatTimeValue(visitor.checkIn)}
        />

        <DisabledInvoiceField
          label="Checkin By"
          value={getUserDisplayName(visitor.checkedInBy)}
        />
      </div>

      <div className="md:col-span-2 grid grid-cols-1 gap-4 md:grid-cols-2">
        <DisabledInvoiceField
          label="Checkout Time"
          value={formatTimeValue(visitor.checkOut)}
        />

        <DisabledInvoiceField
          label="Checkout By"
          value={getUserDisplayName(visitor.checkedOutBy)}
        />
      </div>

      <div className="md:col-span-2 grid grid-cols-1 gap-4 md:grid-cols-3">
        <DisabledInvoiceField
          label="Taxable Amount"
          value={amountValue(revenue.taxable)}
        />

        <DisabledInvoiceField
          label="GST Amount"
          value={amountValue(revenue.gst)}
        />

        <DisabledInvoiceField
          label="Total Amount"
          value={amountValue(revenue.totalAmount)}
        />
      </div>

      <DisabledInvoiceField
        label="Discount"
        value={amountValue(revenue.discount)}
      />

      <DisabledInvoiceField
        label="Mode"
        value={
          revenue.paymentMode ||
          revenue.remarks
        }
      />

      <div className="md:col-span-2 grid grid-cols-1 gap-4 md:grid-cols-3">
        <DisabledInvoiceField
          label="Admin Status"
          value={revenue.status}
        />

        <DisabledInvoiceField
          label="Payment Verification"
          value={revenue.paymentVerification}
        />

        <DisabledInvoiceField
          label="Admin Payment Proof"
          value={revenue.paymentProofLink}
        />
      </div>
    </>
  );
};

// const MeetingRevenue = () => {
  // const MeetingRevenue = ({ showChart = true }) => {
  // const axios = useAxiosPrivate();
  // const [selectedFY, setSelectedFY] = useState(getCurrentFinancialYearLabel());
  // const [selectedRevenue, setSelectedRevenue] = useState(null);

  const MeetingRevenue = ({
    showChart = true,
    graphOnly = false,
    dashboardView = false,
    dashboardTitle = "MEETING ROOM REVENUES",
    dashboardClientLabel = "Meeting Room Client",
    revenueKind = "all",
  }) => {
  const axios = useAxiosPrivate();
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const location = useLocation();
  const isSalesMixBagRevenue = location.pathname.includes("/mix-bag/revenue/");
  const [selectedFY, setSelectedFY] = useState(getCurrentFinancialYearLabel());
  const [selectedRevenue, setSelectedRevenue] = useState(null);
  const [editingRevenue, setEditingRevenue] = useState(null);
  const [invoiceFile, setInvoiceFile] = useState(null);
  const [financeStatus, setFinanceStatus] = useState("Pending");
  const [documentType, setDocumentType] = useState("");
  const [invoiceStatusFilter, setInvoiceStatusFilter] = useState("all");
  const [adminPaidTaxable, setAdminPaidTaxable] = useState(0);
 // const [financeStatus, setFinanceStatus] = useState("Upload Invoice");

  const {
    data: meetingsData = [],
    isLoading: isMeetingsLoading,
    isError,
    error,
  } = useQuery({
    queryKey: ["meetings-revenue"],
    queryFn: async () => {
      const response = await axios.get("/api/sales/get-meeting-revenue");
      return Array.isArray(response.data) ? response.data : [];
    },
  });
  const { data: consolidatedMeetingRevenue = [] } = useQuery({
    queryKey: ["meeting-room-tooltip-revenue", dashboardTitle],
    enabled: dashboardView,
    queryFn: async () => {
      const response = await axios.get("/api/sales/simple-consolidated-revenue");
      const revenue = Array.isArray(response.data?.meetingRevenue)
        ? response.data.meetingRevenue
        : [];

      return revenue.filter((item) => {
        // Day Pass tooltip count = Investor dashboard's ACTIVE UNIQUE CLIENTS
        // count: source day-pass rows that are finance-verified and paid.
        if (dashboardTitle.toLowerCase().includes("day pass")) {
          return item?.source === "day-pass" && isPaidDayPassRevenue(item);
        }

        return (
          !isDayPassRevenue(item) &&
          String(item?.financeStatus || "").trim().toLowerCase() === "verified"
        );
      });
    },
  });

  const tableData = meetingsData.map((monthData) => ({
    revenue: monthData?.revenue?.map((client) => ({
      ...client,
      particulars: client.particulars || "-",
      meetingType: client.meetingType || "N/A",
      unitsOrHours: client.unitsOrHours ?? "-",
      taxable: client.taxable ?? 0,
      gst: client.gst ?? 0,
      totalAmount: client.totalAmount ?? 0,
      date: client.date,
      paymentDate: client.paymentDate,
      normalizedStatus: getNormalizedPaymentStatus(client.status),
      normalizedFinanceStatus: getNormalizedPaymentStatus(client.financeStatus),
      hasUploadedInvoice: Boolean(client.invoiceUploadedAt || client.invoiceLink),
      paymentProofLink: client.paymentProofLink || "",
      paymentProofName: client.paymentProofName || "",
      paymentVerification: client.paymentVerification || "N/A",
      paymentMode: client.paymentMode || "N/A",
      meetingTitle: client.meetingTitle || "",
      meetingAgenda: client.meetingAgenda || "",
      meetingStartDate: client.meetingStartDate || null,
      meetingEndDate: client.meetingEndDate || null,
      meetingBookingSlots: client.meetingBookingSlots || [],
      meetingStartTime: client.meetingStartTime || null,
      meetingEndTime: client.meetingEndTime || null,
      meetingExtendTime: client.meetingExtendTime || null,
      meetingStatus: client.meetingStatus || "N/A",
      meetingTypeRaw: client.meetingTypeRaw || client.meetingType || "N/A",
      meetingHousekeepingStatus: client.meetingHousekeepingStatus || "N/A",
      meetingBookedByName: getUserDisplayName(client.meetingBookedBy),
      meetingReceptionistName: getUserDisplayName(client.meetingReceptionist),
      meetingCompanyName: client.meetingCompanyName || client.clientName || "N/A",
      meetingLocationLabel:
        client.unit?.unitNo && client.unit?.unitName
          ? `${client.unit.unitNo} (${client.unit.unitName})`
          : getUnitLabel(client.unit),
      meetingTimeLabel: formatMeetingTimeRange(
        client.meetingStartTime,
        getEffectiveMeetingEndTime(
          client.meetingEndTime,
          client.meetingExtendTime,
        ),
      ),
      meetingDurationLabel: formatMeetingDuration(
        client.meetingStartTime,
        getEffectiveMeetingEndTime(
          client.meetingEndTime,
          client.meetingExtendTime,
        ),
        client.hoursBooked,
      ),
      invoiceUploadedBy: client.invoiceUploadedBy || null,
      invoiceUploadedByName: getUserDisplayName(client.invoiceUploadedBy),
      remarks: client.remarks || "-",
      source: client.source || "meeting-revenue",
      visitorDetails: client.visitorDetails || null,
    })),
  }));

  //const flattenedRevenueData = tableData.flatMap((month) => month.revenue);
  const allRevenueData = tableData.flatMap((month) => month.revenue);
  const isSelectedRevenueKind = (item) =>
    revenueKind === "all" ||
    (revenueKind === "day-pass"
      ? item?.source === "day-pass"
      : item?.source !== "day-pass");
  const selectedRevenueData = allRevenueData.filter(isSelectedRevenueKind);
  const hasData = selectedRevenueData.length > 0;
  const isVerifiedFinanceRow = (item) =>
    item?.normalizedFinanceStatus === "verified";
  const isPaidRow = (item) => item?.normalizedStatus === "paid";
  const isCompletedDayPassRevenue = (item) =>
    isPaidRow(item) && isVerifiedFinanceRow(item);
  const isFinancePaidRow = (item) =>
    item?.normalizedFinanceStatus === "verified";
  const visibleRevenueData = showChart
    ? selectedRevenueData.filter((item) =>
        revenueKind === "day-pass"
          ? isCompletedDayPassRevenue(item)
          : isVerifiedFinanceRow(item),
      )
    : selectedRevenueData.filter(
        (item) => item?.source !== "day-pass" || isPaidRow(item),
      );
  const filteredVisibleRevenueData =
    !showChart && invoiceStatusFilter !== "all"
      ? visibleRevenueData.filter((item) => {
          if (invoiceStatusFilter === "paid" || invoiceStatusFilter === "unpaid") {
            return item.normalizedStatus === invoiceStatusFilter;
          }

          return (item.normalizedFinanceStatus || "pending") === invoiceStatusFilter;
        })
      : visibleRevenueData;
  const updateInvoice = useMutation({
    mutationFn: async () => {
      const formData = new FormData();
      formData.append("financeStatus", financeStatus);
      formData.append("documentType", documentType);
      if (invoiceFile) formData.append("client-invoice", invoiceFile);
      return axios.patch(
        `/api/sales/update-meeting-revenue/${editingRevenue.id}`,
        formData,
      );
    },
    onSuccess: async ({ data: updatedRevenue }) => {
      const updatedRevenueId = String(updatedRevenue?._id || editingRevenue?.id || "");

      queryClient.setQueryData(["meetings-revenue"], (currentData = []) =>
        currentData.map((monthData) => ({
          ...monthData,
          revenue: (monthData?.revenue || []).map((revenue) =>
            String(revenue?.id || revenue?._id || "") === updatedRevenueId
              ? {
                  ...revenue,
                  financeStatus:
                    updatedRevenue?.financeStatus || revenue.financeStatus,
                  documentType:
                    updatedRevenue?.documentType || revenue.documentType,
                  invoiceLink:
                    updatedRevenue?.invoice?.link || revenue.invoiceLink,
                  invoiceName:
                    updatedRevenue?.invoice?.name || revenue.invoiceName,
                  invoiceUploadedAt:
                    updatedRevenue?.invoiceUploadedAt ||
                    updatedRevenue?.invoice?.date ||
                    revenue.invoiceUploadedAt,
                  invoiceUploadedBy:
                    updatedRevenue?.invoiceUploadedBy ||
                    revenue.invoiceUploadedBy,
                }
              : revenue,
          ),
        })),
      );
      setEditingRevenue(null);
      setInvoiceFile(null);
      await queryClient.invalidateQueries({ queryKey: ["meetings-revenue"] });
    },
  });

  const openEditModal = (row) => {
    setEditingRevenue(row);
    setFinanceStatus(row.financeStatus || "Pending");
    setDocumentType(row.documentType || "");
   // setFinanceStatus(row.financeStatus || "Upload Invoice");
    setInvoiceFile(null);
  };
  const formatDateValue = (value) => {
    if (!value) return "-";
    const date = dayjs(value);
    return date.isValid() ? date.format("DD-MM-YYYY") : "-";
  };
  const formatNumberValue = (value) => {
    if (value === 0) return "0";
    if (value === null || value === undefined || value === "") return "-";
    const numericValue = Number(String(value).replace(/,/g, ""));
    return Number.isNaN(numericValue)
      ? String(value)
      : numericValue.toLocaleString("en-IN");
  };
  const editableInvoiceFile =
    invoiceFile ||
    (editingRevenue?.invoiceLink
      ? {
          name: editingRevenue?.invoiceName || "Uploaded Invoice",
          url: editingRevenue.invoiceLink,
        }
      : null);
  const clientLabel = editingRevenue?.clientName || editingRevenue?.client || "-";
  const meetingTypeLabel = editingRevenue?.meetingType || "-";
  const meetingRoomLabel = editingRevenue?.meetingRoomName || "-";
  const hoursBookedLabel =
    editingRevenue?.hoursBooked || editingRevenue?.unitsOrHours || "-";
  const isUpdateDisabled = updateInvoice.isPending || !documentType;

  const graphData = useMemo(() => {
    if (isMeetingsLoading) return [];

    const isDayPassDashboard = dashboardTitle.toLowerCase().includes("day pass");
    return selectedRevenueData
      .filter((item) => {
        if (!isVerifiedFinanceRow(item)) return false;
        if (
          (revenueKind === "day-pass" || isDayPassDashboard) &&
          !isPaidRow(item)
        ) {
          return false;
        }

        if (revenueKind !== "all") return true;

        if (isDayPassDashboard) {
          // DAY PASS REVENUES dashboard: same amount as the Investor
          // breakdown graph - day pass rows, finance-verified and paid.
          return isDayPassRevenue(item);
        }

        // MEETING ROOM REVENUES dashboard: Day Pass is a separate vertical,
        // so keep it out of this graph and its tooltip amount.
        return !isDayPassRevenue(item);
      })
      .map((item) => ({
        date: item.date,
        taxable: getNumericAmount(item.taxable),
        vertical: revenueKind === "day-pass" ? "Day Pass" : "Meeting",
      }));
  }, [selectedRevenueData, dashboardTitle, isMeetingsLoading, revenueKind]);
  const selectedFiscalYearRevenue = useMemo(
    () =>
      graphData.filter((item) => getFinancialYear(item.date) === selectedFY),
    [graphData, selectedFY],
  );
  const dashboardGraphData = useMemo(() => {
    if (!dashboardView) return graphData;

    const fiscalMonths = getFinancialYearMonths(selectedFY);
    const currentMonth = dayjs().startOf("month");
    const isActualMonthAvailable = (month) =>
      !currentMonth.isBefore(
        month.startOf("month").add(2, "month"),
        "month",
      );
    const actualByMonth = new Map();

    selectedFiscalYearRevenue.forEach((item) => {
      const date = dayjs(item.date);
      if (!date.isValid()) return;

      const monthKey = date.format("YYYY-MM");
      actualByMonth.set(
        monthKey,
        (actualByMonth.get(monthKey) || 0) + getNumericAmount(item.taxable),
      );
    });

    const latestActualIndex = fiscalMonths.reduce(
      (latestIndex, month, index) =>
        isActualMonthAvailable(month) ? index : latestIndex,
      -1,
    );

    if (latestActualIndex < 0) return [];

    const actualRevenueThroughLatestMonth = fiscalMonths
      .slice(0, latestActualIndex + 1)
      .reduce(
        (total, month) =>
          total + (actualByMonth.get(month.format("YYYY-MM")) || 0),
        0,
      );
    const projectedMonthlyAverage =
      actualRevenueThroughLatestMonth / (latestActualIndex + 1);

    return fiscalMonths.flatMap((month, index) => {
      const actualAmount = actualByMonth.get(month.format("YYYY-MM")) || 0;

      if (index <= latestActualIndex && actualAmount > 0) {
        return [
          {
            date: month.toISOString(),
            taxable: actualAmount,
            vertical: "Revenue Booked",
          },
        ];
      }

      if (index > latestActualIndex) {
        return [
          {
            date: month.toISOString(),
            taxable: projectedMonthlyAverage,
            vertical: "Balance KRA Target",
          },
        ];
      }

      return [];
    });
  }, [dashboardView, graphData, selectedFY, selectedFiscalYearRevenue]);
  const dashboardGraphSummary = useMemo(
    () =>
      dashboardGraphData.reduce(
        (summary, item) => {
          const amount = getNumericAmount(item.taxable);
          if (item.vertical === "Balance KRA Target") {
            summary.projected += amount;
          } else {
            summary.income += amount;
          }
          return summary;
        },
        { income: 0, projected: 0 },
      ),
    [dashboardGraphData],
  );
  const dashboardMonthlyClientCounts = useMemo(() => {
    if (!dashboardView) return [];

    const fiscalMonths = getFinancialYearMonths(selectedFY);
    const currentMonth = dayjs().startOf("month");
    const isActualMonthAvailable = (month) =>
      !currentMonth.isBefore(
        month.startOf("month").add(2, "month"),
        "month",
      );
    const actualCountsByMonth = new Map(
      fiscalMonths.map((month) => [month.format("YYYY-MM"), 0]),
    );

    consolidatedMeetingRevenue.forEach((item) => {
      const revenueDate = dayjs(item.date);
      if (!revenueDate.isValid()) return;

      const monthKey = revenueDate.format("YYYY-MM");
      if (!actualCountsByMonth.has(monthKey)) return;
      actualCountsByMonth.set(
        monthKey,
        (actualCountsByMonth.get(monthKey) || 0) + 1,
      );
    });

    const completedActualMonths = fiscalMonths.filter((month) =>
      isActualMonthAvailable(month),
    );
    const actualClientTotal = completedActualMonths.reduce(
      (total, month) =>
        total + (actualCountsByMonth.get(month.format("YYYY-MM")) || 0),
      0,
    );
    const projectedMonthlyClientCount = completedActualMonths.length
      ? Math.round(actualClientTotal / completedActualMonths.length)
      : 0;

    return fiscalMonths.map((month) =>
      isActualMonthAvailable(month)
        ? actualCountsByMonth.get(month.format("YYYY-MM")) || 0
        : projectedMonthlyClientCount,
    );
  }, [consolidatedMeetingRevenue, dashboardView, selectedFY]);
  const dashboardAxisScale = useMemo(() => {
    const highestValue = Math.max(
      0,
      ...dashboardGraphData.map((item) => getNumericAmount(item.taxable)),
    );
    if (highestValue <= 0) {
      return { max: 600000, step: 200000, tickAmount: 3 };
    }

    const rawStep = highestValue / 3;
    const magnitude = 10 ** Math.floor(Math.log10(rawStep));
    const normalizedStep = rawStep / magnitude;
    const niceFactor = [1, 2, 5, 10].find(
      (factor) => normalizedStep <= factor,
    );
    const step = (niceFactor || 10) * magnitude;
    const max = Math.max(step, Math.ceil(highestValue / step) * step);

    return { max, step, tickAmount: Math.round(max / step) };
  }, [dashboardGraphData]);
  const dashboardAmountScale = useMemo(() => {
    const highestValue = Math.max(
      0,
      ...dashboardGraphData.map((item) => getNumericAmount(item.taxable)),
    );

    if (highestValue >= 10000000) {
      return { divisor: 10000000, title: "Amount In Crores (INR)" };
    }
    if (highestValue >= 100000) {
      return { divisor: 100000, title: "Amount In Lakhs (INR)" };
    }
    if (highestValue >= 1000) {
      return { divisor: 1000, title: "Amount In Thousands (INR)" };
    }
    return { divisor: 1, title: "Amount (INR)" };
  }, [dashboardGraphData]);
  const maxMeetingAmount = useMemo(
    () =>
      selectedFiscalYearRevenue.reduce(
        (max, item) => Math.max(max, getNumericAmount(item.taxable)),
        0,
      ),
    [selectedFiscalYearRevenue],
  );
  const useLakhsScale = maxMeetingAmount >= 100000;
  const options = {
    dataLabels: {
      enabled: true,
      formatter: function (val) {
        return `${inrFormat(val)}`;
      },
      style: {
        fontSize: "10px",
        fontWeight: "bold",
        colors: ["#000"],
      },
      offsetY: -22,
    },
    yaxis: {
      min: 0,
      title: { text: useLakhsScale ? "Amount In Lakhs (INR)" : "Amount (INR)" },
      labels: {
        formatter: (val) =>
          useLakhsScale
            ? `${Number(val / 100000).toLocaleString("en-IN", {
                maximumFractionDigits: 1,
              })}`
            : `${Number(val).toLocaleString("en-IN", {
                maximumFractionDigits: 0,
              })}`,
      },
    },
    tooltip: {
      enabled: true,
      custom: ({ series, seriesIndex, dataPointIndex, w }) => {
        const label =
          w?.globals?.categoryLabels?.[dataPointIndex] ||
          w?.config?.xaxis?.categories?.[dataPointIndex] ||
          "";
        const seriesName = w?.globals?.seriesNames?.[seriesIndex] || "Meeting";
        const value = series?.[seriesIndex]?.[dataPointIndex] || 0;
        const color = w?.globals?.colors?.[seriesIndex] || "#2196F3";

        return `
          <div style="min-width: 160px; background: #ffffff; border-radius: 8px; overflow: hidden; box-shadow: 0 4px 14px rgba(15, 23, 42, 0.18); border: 1px solid #e5e7eb;">
            <div style="background: #eef2f6; color: #1f2937; font-size: 12px; padding: 8px 12px; border-bottom: 1px solid #dbe1e8;">
              ${label}
            </div>
            <div style="display: flex; align-items: center; gap: 8px; padding: 10px 12px; font-size: 12px; color: #111827;">
              <span style="width: 12px; height: 12px; border-radius: 999px; background: ${color}; display: inline-block;"></span>
              <span>${seriesName}:</span>
              <span style="font-weight: 700;">INR ${inrFormat(value)}</span>
            </div>
          </div>
        `;
      },
      y: {
        formatter: (val) => `INR ${inrFormat(val)}`,
      },
    },
    plotOptions: {
      bar: {
        columnWidth: "40%",
        borderRadius: 5,
        dataLabels: {
          position: "top",
        },
      },
    },
    colors: ["#2196F3"],
  };
  const dashboardOptions = {
    dataLabels: {
      enabled: true,
      formatter: function (val) {
        const scaledValue =
          Math.floor(
            (Number(val) / dashboardAmountScale.divisor) * 100,
          ) / 100;
        return scaledValue.toFixed(2).replace(".", ",");
      },
      style: {
        fontSize: "10px",
        fontWeight: "bold",
        colors: ["#1E3D73"],
      },
      offsetY: -22,
    },
    yaxis: {
      min: 0,
      max: dashboardAxisScale.max,
      tickAmount: dashboardAxisScale.tickAmount,
      forceNiceScale: false,
      title: {
        text: dashboardAmountScale.title,
        style: { color: "#1E3D73" },
      },
      labels: {
        style: { colors: "#1E3D73" },
        formatter: (val) =>
          Number(val / dashboardAmountScale.divisor).toLocaleString("en-IN", {
            maximumFractionDigits: 1,
          }),
      },
    },
    xaxis: {
      labels: {
        style: { colors: "#1E3D73" },
      },
    },
    tooltip: {
      enabled: true,
      custom: ({ series, seriesIndex, dataPointIndex, w }) => {
        const label =
          w?.globals?.categoryLabels?.[dataPointIndex] ||
          w?.config?.xaxis?.categories?.[dataPointIndex] ||
          "";
        const seriesName =
          w?.globals?.seriesNames?.[seriesIndex] || "Meeting Room";
        const value = series?.[seriesIndex]?.[dataPointIndex] || 0;
        const color = w?.globals?.colors?.[seriesIndex] || "#3cb37180";
        const revenueLabel =
          seriesName === "Balance KRA Target"
            ? "Projected Revenue"
            : "Booked Revenue";

        return `
          <div style="min-width: 160px; background: #ffffff; border-radius: 8px; overflow: hidden; box-shadow: 0 4px 14px rgba(15, 23, 42, 0.18); border: 1px solid #e5e7eb;">
            <div style="background: #eef2f6; color: #1f2937; font-size: 12px; padding: 8px 12px; border-bottom: 1px solid #dbe1e8;">
              ${label}
            </div>
            <div style="display: flex; align-items: center; gap: 8px; padding: 10px 12px; font-size: 12px; color: #111827;">
              <span style="width: 12px; height: 12px; border-radius: 999px; background: ${color}; display: inline-block;"></span>
              <span>${revenueLabel}:</span>
              <span style="font-weight: 700;">₹ ${inrFormat(value)}</span>
            </div>
            <div style="display: flex; align-items: center; gap: 8px; padding: 0 12px 10px; font-size: 12px; color: #111827;">
              <span aria-hidden="true">&#128101;</span>
              <span>${dashboardClientLabel}:</span>
              <span style="font-weight: 700;">${dashboardMonthlyClientCounts[dataPointIndex] || 0}</span>
            </div>
          </div>
        `;
      },
    },
    plotOptions: {
      bar: {
        columnWidth: "40%",
        borderRadius: 5,
        dataLabels: { position: "top" },
      },
    },
    legend: {
      labels: { colors: "#1E3D73" },
    },
    colors: ["#3cb37180", "#787878"],
  };

  return (
    <div className="flex flex-col gap-4">
      {isMeetingsLoading ? (
        <SalesDashboardPageSkeleton
          chartTitle={showChart ? (revenueKind === "day-pass" ? "ANNUAL MONTHLY DAY PASS REVENUES" : "ANNUAL MONTHLY MEETINGS REVENUES") : undefined}
          tableTitle={!graphOnly ? (revenueKind === "day-pass" ? "DAY PASS REVENUE" : "MEETING REVENUE") : undefined}
        />
      ) : isError ? (
        <div className="text-red-600 text-center py-8">
          Failed to fetch meeting revenue data. {error?.message || ""}
        </div>
      ) : !hasData ? (
        <div className="text-gray-500 text-center py-8">
          {revenueKind === "day-pass"
            ? "No day pass revenue data available."
            : "No meeting revenue data available."}
        </div>
      ) : (
        <>
          {!showChart && !graphOnly && (
            <InvoiceStatusChart
              permission={revenueKind === "day-pass"
                ? PERMISSIONS.FINANCE_BILLING_DAY_PASS_PAID_UNPAID_GRAPH.value
                : PERMISSIONS.FINANCE_BILLING_MEETING_PAID_UNPAID_GRAPH.value}
              records={revenueKind === "meetings"
                ? selectedRevenueData.map((item) => ({
                    ...item,
                    invoiceChartStatus: isFinancePaidRow(item) ? "paid" : "unpaid",
                  }))
                : selectedRevenueData}
              dateKey="date"
              amountKey="taxable"
              statusKey={revenueKind === "meetings" ? "invoiceChartStatus" : "normalizedStatus"}
            />
          )}
          {/* <FyBarGraph
            data={graphData}
            dateKey="date"
            valueKey="taxable"
            graphTitle="ANNUAL MONTHLY MEETINGS REVENUES"
            chartOptions={options}
            selectedFY={selectedFY}
            onSelectedFYChange={setSelectedFY}
          /> */}
           {showChart && (
            <FyBarGraph
              key={
                dashboardView
                  ? "meeting-room-dashboard-revenues"
                  : `${revenueKind}-revenues`
              }
              chartId={
                dashboardView
                  ? "meeting-room-dashboard-revenues"
                  : `${revenueKind}-revenues`
              }
              data={dashboardView ? dashboardGraphData : graphData}
              dateKey="date"
              valueKey="taxable"
              graphTitle={
                dashboardView ? (
                  <span className="inline-flex items-baseline gap-2 whitespace-nowrap leading-none text-[#1E3D73]">
                    <BiznestHeaderLogo />
                    <span className="inline-flex items-baseline leading-none">
                      {`${dashboardTitle} - ${selectedFY}`}
                    </span>
                  </span>
                ) : (
                  revenueKind === "day-pass"
                    ? "ANNUAL MONTHLY DAY PASS REVENUES"
                    : "ANNUAL MONTHLY MEETINGS REVENUES"
                )
              }
              chartOptions={dashboardView ? dashboardOptions : options}
              selectedFY={selectedFY}
              onSelectedFYChange={setSelectedFY}
              disableHoverCrosshair
              hideYearNavigation={dashboardView}
              totalHeaderChip={isSalesMixBagRevenue && !dashboardView}
              borderColor={dashboardView ? "#1E3D73" : isSalesMixBagRevenue ? "#e5ebf3" : undefined}
              bodyBorderColor={dashboardView ? "#9FB2CF" : isSalesMixBagRevenue ? "#e5ebf3" : undefined}
              headerStyle={isSalesMixBagRevenue && !dashboardView ? {
                boxSizing: "border-box",
                width: "calc(100% + 24px)",
                minHeight: "66px",
                marginLeft: "-12px",
                marginRight: "-12px",
                padding: "0 24px",
                border: 0,
                borderBottom: "1px solid #e5ebf3",
                borderRadius: 0,
                background: "#fff",
              } : undefined}
              bodyStyle={isSalesMixBagRevenue && !dashboardView ? { border: 0, borderTop: 0, borderRadius: 0 } : undefined}
              containerStyle={isSalesMixBagRevenue && !dashboardView ? {
                boxSizing: "border-box",
                padding: "12px",
                border: "1px solid #e5e7eb",
                borderRadius: "16px",
                background: "#fff",
                boxShadow: "0 3px 10px rgba(30, 61, 115, 0.09)",
              } : undefined}
              headerRightContent={
                dashboardView ? (
                  <div className="flex items-center justify-center gap-2 rounded-lg border border-[#aec6fb] bg-[#dbe4ff] px-3 py-2 text-body font-pmedium uppercase text-[#274784]">
                    <span>Projection:</span>
                    <span>
                      {inrFormat(
                        dashboardGraphSummary.income +
                          dashboardGraphSummary.projected,
                      )}
                    </span>
                  </div>
                ) : undefined
              }
            />
          )}

          {!graphOnly && <WidgetTable
            standardTableStyle={
              (isSalesMixBagRevenue && !dashboardView) || !showChart
            }
            searchAlignment={isSalesMixBagRevenue && !dashboardView ? "left" : undefined}
            exportButtonVariant={isSalesMixBagRevenue && !dashboardView ? "light" : undefined}
            rowHeight={isSalesMixBagRevenue && !dashboardView ? 46 : 50}
            titleDivider={isSalesMixBagRevenue && !dashboardView}
            titleClassName={isSalesMixBagRevenue && !dashboardView ? "!text-title" : ""}
            centerDateControls={isSalesMixBagRevenue && !dashboardView}
            tableContainerClassName={
              isSalesMixBagRevenue && !dashboardView
                ? "sales-mix-bag-revenue-table"
                : ""
            }
            singleLineHeader={!showChart}
            toolbarTabs={!showChart ? MEETING_INVOICE_FILTERS : []}
            activeToolbarTab={invoiceStatusFilter}
            onToolbarTabChange={setInvoiceStatusFilter}
            data={filteredVisibleRevenueData}
            trailingSummaryChips={
              !showChart
                ? [
                    {
                      title: "Admin Paid",
                      value: `INR ${inrFormat(adminPaidTaxable)}`,
                      variant: "green",
                    },
                  ]
                : []
            }
            headerActions={!showChart ? (
              <PrimaryButton
                title={revenueKind === "day-pass" ? "Manage Day Pass" : "Manage Meeting"}
                variant="toolbar"
                handleSubmit={() =>
                  navigate(
                    `/app/dashboard/finance-dashboard/mix-bag/manage-meetings/${revenueKind === "day-pass" ? "day-pass" : "external-clients"}`,
                  )
                }
              />
            ) : null}
              tableTitle={
              showChart
                ? revenueKind === "day-pass"
                  ? "Monthly Day Pass Revenue with Client Details"
                  : "Monthly Revenue with Client Details"
                : revenueKind === "day-pass"
                  ? "Day Pass Revenue Client Invoicing"
                  : "Meeting Revenue Client Invoicing"
            }
           // tableTitle={"Monthly Revenue with Client Details"}
            dateColumn={"date"}
            formatDate
            exportData
            preserveCurrentMonthRange={!showChart}
            onMonthChange={
              !showChart
                ? (_total, filteredData) => {
                    const monthAdminPaid = filteredData.reduce(
                      (sum, item) =>
                        isPaidRow(item)
                          ? sum + getNumericAmount(item.taxable)
                          : sum,
                      0,
                    );
                    setAdminPaidTaxable((current) =>
                      current === monthAdminPaid ? current : monthAdminPaid,
                    );
                  }
                : undefined
            }
            totalKey="taxable"
            titleAmountOverride=""
            titleAmountGreen={({ filteredData }) =>
              `INR ${inrFormat(
                filteredData.reduce((sum, item) => {
                 if (!(showChart ? isPaidRow(item) : isFinancePaidRow(item))) {
                    return sum;
                  }
                  return sum + getNumericAmount(item.taxable);
                }, 0),
              )}`
            }
            titleAmountRed={({ filteredData }) =>
              `INR ${inrFormat(
                filteredData.reduce((sum, item) => {
                  if (showChart) {
                    return isPaidRow(item)
                      ? sum
                      : sum + getNumericAmount(item.taxable);
                  }

                  return isFinancePaidRow(item)
                    ? sum
                    : sum + getNumericAmount(item.taxable);
                }, 0),
              )}`
            }
            titleAmountTotal={({ rangeTotal }) =>
              `INR ${inrFormat(rangeTotal)}`
            }
            greenTitle={showChart ? "Paid" : "Finance Paid"}
            redTitle={showChart ? "Unpaid" : "Finance Verification"}
            totalTitle="Total"
            summaryChipVariant="ticket"
            greenChipClassName="flex gap-1 justify-center items-center uppercase bg-[#e3f2fd] text-sm text-[#1565c0] font-pmedium px-3 py-1.5 rounded-lg border border-[#bbdefb]"
            columns={[
              { headerName: "Sr No", field: "srNo", width: 100 },
              // { headerName: "Particulars", field: "particulars", width: 200 },
              // { headerName: "Units / Hours", field: "unitsOrHours" },
              { headerName: "Client Name", field: "clientName" },
              ...(revenueKind === "meetings"
                ? []
                : [{ headerName: "Meeting Type", field: "meetingType" }]),
              {
                headerName: "Taxable (INR)",
                field: "taxable",
                valueFormatter: ({ value }) =>
                  typeof value === "number"
                    ? value.toLocaleString("en-IN")
                    : `${value ?? ""}`,
              },
              {
                headerName: "GST (INR)",
                field: "gst",
                valueFormatter: ({ value }) =>
                  typeof value === "number"
                    ? value.toLocaleString("en-IN")
                    : `${value ?? ""}`,
              },
              {
                headerName: "Total Amount (INR)",
                field: "totalAmount",
                valueFormatter: ({ value }) =>
                  typeof value === "number"
                    ? value.toLocaleString("en-IN")
                    : `${value ?? ""}`,
              },
              //{ headerName: "Date", field: "date" },
              { headerName: "Payment Date", field: "paymentDate" },
              { headerName: "Remarks", field: "remarks" },
              {
                 headerName: "Admin Status",
                field: "status",
                pinned: "right",
                cellRenderer: (params) => <StatusChip status={params.value} />,
              },
              ...(showChart
                ? [
                    {
                      headerName: "Finance Status",
                      field: "financeStatus",
                      pinned: "right",
                      cellRenderer: (params) => (
                        <StatusChip status={params.value} />
                      ),
                    },
                  ]
                : []),
               ...(!showChart
                ? [
                    {
                      headerName: "Admin Payment Proof",
                      field: "paymentProofLink",
                      pinned:"right",
                      cellRenderer: ({ value }) =>
                        value ? (
                          <a
                            className="text-primary underline"
                            href={value}
                            target="_blank"
                            rel="noreferrer"
                          >
                            View File
                          </a>
                        ) : (
                          "-"
                        ),
                    },
                    {
                      headerName: "Invoice Link",
                      field: "invoiceLink",
                      pinned:"right",
                      cellRenderer: ({ value, data }) => {
                        const link = value || data?.invoice?.link;
                        return link ? (
                          <a
                            className="text-primary underline"
                            href={link}
                            target="_blank"
                            rel="noreferrer"
                          >
                            View PDF
                          </a>
                        ) : (
                          "-"
                        );
                      },
                    },
                    {
                      headerName: "Invoice Uploaded On",
                      field: "invoiceUploadedAt",
                      //pinned:"right",
                      valueFormatter: ({ value }) =>
                        value ? humanDate(value) : "-",
                    },
                      {
                      headerName: "Finance Status",
                      field: "financeStatus",
                      pinned:"right",
                      cellRenderer: ({ value }) => (
                        <StatusChip status={value} />
                      ),
                    },
                  ]
                : []),
              {
                headerName: "Actions",
                field: "actions",
                pinned: "right",
                sortable: false,
                filter: false,
                cellRenderer: (params) => (
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      aria-label="View meeting revenue details"
                      className="p-2 rounded-full hover:bg-gray-200"
                      onClick={() => setSelectedRevenue(params.data)}
                      >
                        <MdOutlineRemoveRedEye size={20} />
                      </button>
                    {!showChart && params.data.id && (
                      <ThreeDotMenu
                        rowId={params.data.id}
                          disabled={
                          (params.data.financeStatus || "Pending") === "Pending"
                        }
                        menuItems={[
                          {
                            label: "Edit",
                            onClick: () => openEditModal(params.data),
                          },
                        ]}
                      />
                    )}
                  </div>
                ),
              },
            ]}
          />}
          <CommonManageModal
            title={selectedRevenue?.source === "day-pass" ? "Visitor Revenue Detail" :
              selectedRevenue?.meetingIds?.length ? "Meeting Credit Payment" : "Meeting Revenue Details"}
            open={Boolean(selectedRevenue)}
            onClose={() => setSelectedRevenue(null)}
            mode="view"
            headerIcon={MdReceiptLong}
            viewWidthClass={
              selectedRevenue?.meetingIds?.length
                ? "w-[min(94vw,1050px)]"
                : "w-[min(94vw,680px)]"
            }
            viewHeightClass="h-auto max-h-[90vh]"
          >
            {selectedRevenue && (selectedRevenue.source === "day-pass" ? (
              <DayPassRevenueDetails
                revenue={selectedRevenue}
                sectioned={location.pathname.includes("/billing/client-invoicing/day-pass-revenue-invoicing")}
              />
            ) : selectedRevenue.meetingIds?.length ? (
              <MeetingCreditPaymentDetails key={selectedRevenue.id} revenue={selectedRevenue} />
            ) : (
              <div className="flex w-full flex-col gap-4">
                <FormSection
                  title="Basic Information"
                  icon={MdInfoOutline}
                  fullWidth
                  bodyClassName="!block !p-4"
                >
                  <div className="flex flex-col gap-2">
                <DetalisFormatted
                  title="Title"
                  detail={selectedRevenue.meetingTitle || "N/A"}
                />
                <DetalisFormatted
                  title="Agenda"
                  detail={selectedRevenue.meetingAgenda || "N/A"}
                />
                <DetalisFormatted
                  title="Date"
                  detail={formatMeetingDateRange({
                    date: selectedRevenue.date,
                    startDate: selectedRevenue.meetingStartDate,
                    endDate: selectedRevenue.meetingEndDate,
                    bookingSlots: selectedRevenue.meetingBookingSlots,
                    startTime: selectedRevenue.meetingStartTime,
                    endTime: selectedRevenue.meetingEndTime,
                  })}
                />
                <MeetingTimeDetails
                  startTime={selectedRevenue.meetingStartTime}
                  endTime={selectedRevenue.meetingEndTime}
                  extendTime={selectedRevenue.meetingExtendTime}
                  duration={selectedRevenue.meetingDurationLabel || "N/A"}
                />
                <DetalisFormatted
                  title="Status"
                  detail={selectedRevenue.meetingStatus || "N/A"}
                />
                <DetalisFormatted
                  title="Type"
                  detail={selectedRevenue.meetingTypeRaw || "N/A"}
                />
                <DetalisFormatted
                  title="Company"
                  detail={selectedRevenue.meetingCompanyName || "N/A"}
                />
                <DetalisFormatted
                  title="Booked By"
                  detail={selectedRevenue.meetingBookedByName || "N/A"}
                />
                <DetalisFormatted
                  title="Receptionist"
                  detail={selectedRevenue.meetingReceptionistName || "N/A"}
                />
                <DetalisFormatted
                  title="Client"
                  detail={selectedRevenue.clientName || "N/A"}
                />
                <DetalisFormatted
                  title="Document Type"
                  detail={selectedRevenue.documentType || "N/A"}
                />
                  </div>
                </FormSection>
                <FormSection
                  title="Venue Details"
                  icon={MdMeetingRoom}
                  fullWidth
                  bodyClassName="!block !p-4"
                >
                  <div className="flex flex-col gap-2">
                <DetalisFormatted
                  title="Room"
                  detail={selectedRevenue.meetingRoomName || "N/A"}
                />
                <DetalisFormatted
                  title="Location"
                  detail={selectedRevenue.meetingLocationLabel || "N/A"}
                />
                <DetalisFormatted
                  title="Building"
                  detail={selectedRevenue.building || "N/A"}
                />
                <DetalisFormatted
                  title="Housekeeping Status"
                  detail={selectedRevenue.meetingHousekeepingStatus || "N/A"}
                />
                  </div>
                </FormSection>
                <FormSection
                  title="Payment Details"
                  icon={MdPayments}
                  fullWidth
                  bodyClassName="!block !p-4"
                >
                  <div className="flex flex-col gap-2">
                    <MeetingPaymentDetails
                      revenue={selectedRevenue}
                      showFinanceDetails={false}
                      showSectionHeadings={false}
                    />
                  </div>
                </FormSection>
                <FormSection
                  title="Finance Invoice Details"
                  icon={MdReceiptLong}
                  fullWidth
                  bodyClassName="!block !p-4"
                >
                  <div className="flex flex-col gap-2">
                    <MeetingPaymentDetails
                      revenue={selectedRevenue}
                      showPaymentDetails={false}
                      showSectionHeadings={false}
                    />
                  </div>
                </FormSection>
              </div>
            ))}
          </CommonManageModal>
          <CommonManageModal
            title={editingRevenue?.source === "day-pass" ? "Edit Visitor Invoice" : "Edit Meeting Invoice"}
            open={Boolean(editingRevenue)}
            onClose={() => setEditingRevenue(null)}
            mode="edit"
            headerIcon={MdReceiptLong}
            sectionIcon={MdReceiptLong}
            formSectionTitle="Invoice Information"
            formId="edit-meeting-invoice-form"
            submitLabel="Update Invoice"
            submitIcon={MdSave}
            submitDisabled={isUpdateDisabled}
            submitLoading={updateInvoice.isPending}
            onReset={() => openEditModal(editingRevenue)}
            editWidthClass="w-[min(94vw,700px)]"
            editMaxWidth={700}
            footerAlignWithContent
          >
            {editingRevenue && (
              <form
                id="edit-meeting-invoice-form"
                className="grid grid-cols-1 gap-4"
                onSubmit={(event) => {
                  event.preventDefault();
                  updateInvoice.mutate();
                }}
              >
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  {editingRevenue.source === "day-pass" ? (
                    <>
                      <TextField
                        select
                        size="small"
                        fullWidth
                        label="Document Type"
                        value={documentType}
                        onChange={(event) => setDocumentType(event.target.value)}
                        error={!documentType}
                        helperText={!documentType ? "Select a document type" : ""}
                      >
                        <MenuItem value="">Select Document Type</MenuItem>
                        <MenuItem value="Invoice">Invoice</MenuItem>
                        <MenuItem value="Credit Note">Credit Note</MenuItem>
                      </TextField>
                      <DayPassInvoiceFields revenue={editingRevenue} />

                      <div className="md:col-span-2 grid grid-cols-1 gap-4 md:grid-cols-2">
                        <TextField
                          size="small"
                          fullWidth
                          label="Date of Visit"
                          value={formatDateValue(editingRevenue.date)}
                          disabled
                        />

                        <TextField
                          size="small"
                          fullWidth
                          label="Invoice Upload Date"
                          value={formatDateValue(new Date())}
                          disabled
                        />
                      </div>

                      <div className="md:col-span-2 grid grid-cols-1 gap-4 md:grid-cols-2">
                        <UploadFileInput
                          value={editableInvoiceFile}
                          onChange={setInvoiceFile}
                          label="Upload File"
                          allowedExtensions={["pdf", "doc", "docx"]}
                          previewType="pdf"
                        />

                        <TextField
                          select
                          size="small"
                          fullWidth
                          label="Finance Status"
                          value={financeStatus}
                          onChange={(event) => setFinanceStatus(event.target.value)}
                        >
                          <MenuItem value="Upload Invoice">Upload Invoice</MenuItem>
                          <MenuItem value="Verified">Verified</MenuItem>
                        </TextField>
                      </div>
                    </>
                  ) : (
                    <>
                  <TextField
                    select
                    size="small"
                    fullWidth
                    label="Document Type"
                    value={documentType}
                    onChange={(event) => setDocumentType(event.target.value)}
                    error={!documentType}
                    helperText={!documentType ? "Select a document type" : ""}
                  >
                    <MenuItem value="">Select Document Type</MenuItem>
                    <MenuItem value="Invoice">Invoice</MenuItem>
                    <MenuItem value="Credit Note">Credit Note</MenuItem>
                  </TextField>
                  <TextField
                    select
                    size="small"
                    fullWidth
                    label="Select Client"
                    value={clientLabel}
                    disabled
                  >
                    <MenuItem value={clientLabel}>{clientLabel}</MenuItem>
                  </TextField>

                  <TextField
                    size="small"
                    fullWidth
                    label="Client Name"
                    value={clientLabel}
                    disabled
                  />

                  <TextField
                    size="small"
                    fullWidth
                    label="Meeting Type"
                    value={meetingTypeLabel}
                    disabled
                  />

                  <TextField
                    size="small"
                    fullWidth
                    label="Meeting Room"
                    value={meetingRoomLabel}
                    disabled
                  />

                  <TextField
                    size="small"
                    fullWidth
                    label="Unit"
                    value={getUnitLabel(editingRevenue.unit)}
                    disabled
                  />

                  <TextField
                    size="small"
                    fullWidth
                    label="Building"
                    value={editingRevenue.building || "-"}
                    disabled
                  />

                  <TextField
                    size="small"
                    fullWidth
                    label="No. of Hours"
                    value={hoursBookedLabel}
                    disabled
                  />

                  <TextField
                    size="small"
                    fullWidth
                    label="Cost Per Hour"
                    value={formatNumberValue(editingRevenue.costPerHour)}
                    disabled
                  />

                  <TextField
                    size="small"
                    fullWidth
                    label="Taxable"
                    value={formatNumberValue(editingRevenue.taxable)}
                    disabled
                  />

                  <TextField
                    size="small"
                    fullWidth
                    label="GST"
                    value={formatNumberValue(editingRevenue.gst)}
                    disabled
                  />

                  <TextField
                    size="small"
                    fullWidth
                    label="Total Amount"
                    value={formatNumberValue(editingRevenue.totalAmount)}
                    disabled
                  />

                  <TextField
                    size="small"
                    fullWidth
                    label="Meeting Date"
                    value={formatDateValue(editingRevenue.date)}
                    disabled
                  />

                  <TextField
                    size="small"
                    fullWidth
                    label="Payment Date"
                    value={formatDateValue(editingRevenue.paymentDate)}
                    disabled
                  />

                  <TextField
                    size="small"
                    fullWidth
                    label="Admin Status"
                    value={editingRevenue.status || "-"}
                    disabled
                  />

                  <div className="md:col-span-2 grid grid-cols-1 gap-4 md:grid-cols-2">
                    <TextField
                      size="small"
                      fullWidth
                      label="Invoice Upload Date"
                      value={formatDateValue(new Date())}
                      disabled
                    />

                    <TextField
                      select
                      size="small"
                      fullWidth
                      label="Finance Status"
                      value={financeStatus}
                      onChange={(event) => setFinanceStatus(event.target.value)}
                      >
                      <MenuItem value="Upload Invoice">Upload Invoice</MenuItem>
                      <MenuItem value="Verified">Verified</MenuItem>
                    </TextField>
                  </div>

                  <TextField
                    size="small"
                    fullWidth
                    label="Remarks"
                    value={editingRevenue.remarks || "-"}
                    disabled
                    multiline
                    minRows={2}
                    className="md:col-span-2"
                  />

                  <div className="md:col-span-2">
                    <UploadFileInput
                      value={editableInvoiceFile}
                      onChange={setInvoiceFile}
                      label="Upload File"
                      allowedExtensions={["pdf", "doc", "docx"]}
                      previewType="pdf"
                    />
                  </div>
                   </>
                  )}
                </div>

                {updateInvoice.isError && (
                  <p className="text-sm text-red-600">
                    {updateInvoice.error?.response?.data?.message ||
                      "Unable to update invoice."}
                  </p>
                )}

              </form>
            )}
          </CommonManageModal>
        </>
      )}
    </div>
  );
};

export default MeetingRevenue;
