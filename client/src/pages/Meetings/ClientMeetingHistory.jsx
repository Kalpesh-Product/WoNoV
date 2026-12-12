import { useCallback, useMemo, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import dayjs from "dayjs";
import ViewMeetingButton from "./ViewMeetingButton";
import DetalisFormatted from "../../components/DetalisFormatted";
import MuiModal from "../../components/MuiModal";
import { inrFormat } from "../../utils/currencyFormat";
import { getMeetingDepartmentLabel } from "../../utils/meetingDepartment";
import InternalMeetingDetails from "./InternalMeetingDetails";
import YearWiseTable from "../../components/Tables/YearWiseTable";
import { toUtcDayBoundary } from "../../utils/dateRange";
import PageFrame from "../../components/Pages/PageFrame";
import useAxiosPrivate from "../../hooks/useAxiosPrivate";
import { getMeetingDisplayStatus } from "../../utils/meetingStatus";
import MeetingStatusChip from "./MeetingStatusChip";
import MeetingPaymentModal from "./MeetingPaymentModal";
import { IoMdClose } from "react-icons/io";
import { IoArrowBackCircle } from "react-icons/io5";
import { MdOutlineEventNote } from "react-icons/md";
import { FaCcAmazonPay } from "react-icons/fa";

const formatDate = (date) => dayjs(date).format("DD MMM YYYY");

const MEETING_STATUS_TABS = [
  { label: "All", value: "all" },
  { label: "Upcoming", value: "upcoming" },
  { label: "Ongoing", value: "ongoing" },
  { label: "Completed", value: "completed" },
  { label: "Cancel", value: "cancel" },
];

export default function ClientMeetingHistory({
  clientId,
  startDate: initialStartDate,
  endDate: initialEndDate,
  onBack,
}) {
  const axios = useAxiosPrivate();
  const queryClient = useQueryClient();
  const [paymentBatch, setPaymentBatch] = useState(null);
  const [viewMeeting, setViewMeeting] = useState(null);
  const [selection, setSelection] = useState(null);
  const [activeStatusTab, setActiveStatusTab] = useState("all");
  const startDate = selection
    ? toUtcDayBoundary(selection.startDate)
    : initialStartDate;
  const endDate = selection
    ? toUtcDayBoundary(selection.endDate, true)
    : initialEndDate;
  const hasDateRange = Boolean(
    startDate &&
    endDate &&
    dayjs(startDate).isValid() &&
    dayjs(endDate).isAfter(startDate),
  );
  const { data, isPending, isError } = useQuery({
    queryKey: [
      "meetings",
      "client-credit-history",
      clientId,
      startDate,
      endDate,
    ],
    queryFn: async () => {
      const response = await axios.get("/api/meetings/get-meetings", {
        params: {
          type: "internal",
          clientId,
          startDate,
          endDate,
          includeInternalInvoiceDate: true,
        },
      });
      return response.data;
    },
    enabled: hasDateRange,
  });

  const rows = useMemo(
    () =>
      (data ?? []).map((meeting, index) => {
        const dates = meeting.bookingSlots?.length
          ? meeting.bookingSlots.map((slot) => slot.startTime)
          : [meeting.date];
        const datesInRange = dates.filter(
          (date) =>
            date &&
            dayjs(date).isValid() &&
            !dayjs(date).isBefore(startDate) &&
            dayjs(date).isBefore(endDate),
        );
        const canPay =
          meeting.meetingType === "Internal" &&
          meeting.creditsExceeded &&
          meeting.paymentOutstanding &&
          meeting.meetingStatus !== "Cancelled";

        return {
          ...meeting,
          srNo: index + 1,
          creditsPaid:
            meeting.paymentStatus === "Paid"
              ? (meeting.overageCredits ?? 0)
              : 0,
          department: getMeetingDepartmentLabel(meeting),
          bookedBy:
            [meeting.bookedBy?.firstName, meeting.bookedBy?.lastName]
              .filter(Boolean)
              .join(" ") ||
            meeting.clientBookedBy?.employeeName ||
            "Unknown",
          displayMeetingStatus: getMeetingDisplayStatus(meeting),
          meetingDates: datesInRange.map(formatDate).join(", "),
          canPay,
          creditUsage: `${meeting.creditsUsed ?? 0} used, ${meeting.overageCredits ?? 0} exceeded`,
        };
      }),
    [data, startDate, endDate],
  );

  const columns = useMemo(
    () => [
      { field: "srNo", headerName: "Sr No", width: 90 },
      { field: "meetingDates", headerName: "Date", minWidth: 150 },
      { field: "bookedBy", headerName: "Booked By", minWidth: 190 },
      { field: "roomName", headerName: "Room", minWidth: 150 },
      { field: "creditUsage", headerName: "Credit Usage", minWidth: 195 },
      { field: "creditsPaid", headerName: "Credits Paid", minWidth: 140 },
      {
        field: "displayMeetingStatus",
        headerName: "Status",
        minWidth: 130,
        cellRenderer: MeetingStatusChip,
      },
      {
        field: "action",
        headerName: "Action",
        pinned: "right",
        minWidth: 140,
        cellStyle: { display: "flex", alignItems: "center" },
        cellRenderer: ({ data: meeting }) => (
          <ViewMeetingButton onClick={() => setViewMeeting(meeting)} />
        ),
      },
    ],
    [],
  );

  const statusFilteredRows = useMemo(() => {
    if (activeStatusTab === "all") return rows;

    const selectedStatus =
      activeStatusTab === "cancel" ? "cancelled" : activeStatusTab;

    return rows.filter(
      (meeting) =>
        String(meeting.displayMeetingStatus || meeting.meetingStatus || "")
          .trim()
          .toLowerCase() === selectedStatus,
    );
  }, [activeStatusTab, rows]);

  const handleDateFilterChange = useCallback(
    ({ isDateFilterActive, selectedRange }) => {
      if (
        !isDateFilterActive ||
        !selectedRange?.startDate ||
        !selectedRange?.endDate
      ) {
        return;
      }

      setSelection((current) => {
        const currentStart = current?.startDate
          ? new Date(current.startDate).getTime()
          : null;
        const currentEnd = current?.endDate
          ? new Date(current.endDate).getTime()
          : null;
        const nextStart = new Date(selectedRange.startDate).getTime();
        const nextEnd = new Date(selectedRange.endDate).getTime();

        return currentStart === nextStart && currentEnd === nextEnd
          ? current
          : selectedRange;
      });
    },
    [],
  );

  const paymentDetails = useMemo(() => {
    if (!viewMeeting) return null;
    const revenue = viewMeeting.paymentRevenue;
    const toFiniteNumber = (value) => {
      if (value === null || value === undefined || value === "") return null;
      const number = Number(value);
      return Number.isFinite(number) ? number : null;
    };
    const isPaid =
      viewMeeting.paymentStatus === true ||
      String(viewMeeting.paymentStatus ?? "").trim().toLowerCase() === "paid" ||
      Boolean(revenue);
    const overageFromEntries = (viewMeeting.creditOverages ?? []).reduce(
      (total, entry) => total + Number(entry.credits || 0),
      0,
    );
    const uncoveredCredits =
      toFiniteNumber(viewMeeting.overageCredits) ?? overageFromEntries;
    const revenueAmount = toFiniteNumber(revenue?.totalAmount);
    const meetingAmount = toFiniteNumber(viewMeeting.paymentAmount);
    const paymentBaseAmount = toFiniteNumber(viewMeeting.paymentBaseAmount);
    const paymentGstAmount = toFiniteNumber(viewMeeting.paymentGstAmount);
    const discountAmount = toFiniteNumber(viewMeeting.discountAmount) ?? 0;
    const calculatedAmount =
      paymentBaseAmount !== null || paymentGstAmount !== null
        ? Math.max((paymentBaseAmount ?? 0) - discountAmount, 0) +
          (paymentGstAmount ?? 0)
        : null;
    const proof = viewMeeting.paymentProof || revenue?.proof;
    const paymentProof =
      typeof proof === "string" ? proof : proof?.link || proof?.url || null;
    const paymentRequired = Boolean(
      viewMeeting.creditsExceeded ||
        viewMeeting.toPay ||
        uncoveredCredits > 0 ||
        revenue ||
        paymentBaseAmount !== null ||
        paymentGstAmount !== null ||
        meetingAmount !== null,
    );

    return {
      uncoveredCredits,
      paymentStatus: paymentRequired
        ? isPaid
          ? "Paid"
          : "Unpaid"
        : "Not Required",
      paymentMode:
        viewMeeting.paymentMode || revenue?.paymentMode || "N/A",
      totalAmount: revenueAmount ?? meetingAmount ?? calculatedAmount ?? 0,
      paymentProof,
    };
  }, [viewMeeting]);

  const outstanding = rows.filter((meeting) => meeting.canPay);
  const openPayment = () => {
    const sumCurrency = (field) =>
      outstanding.reduce(
        (sum, meeting) => sum + Math.round(Number(meeting[field] ?? 0) * 100),
        0,
      ) / 100;
    setPaymentBatch({
      clientId,
      startDate,
      endDate,
      meetingIds: outstanding.map((meeting) => meeting._id),
      dateLabel: `${formatDate(startDate)} to ${formatDate(dayjs(endDate).subtract(1, "millisecond"))}`,
      meeting: {
        meetingType: "Internal",
        paymentBaseAmount: sumCurrency("paymentBaseAmount"),
        paymentGstAmount: sumCurrency("paymentGstAmount"),
        overageCredits: outstanding
          .reduce((sum, meeting) => sum + meeting.overageCredits, 0)
          .toFixed(2),
      },
    });
  };

  const refreshCreditHistory = () => {
    queryClient.invalidateQueries({ queryKey: ["meetings"] });
    queryClient.invalidateQueries({
      queryKey: ["co-working-clients", "client-credit"],
    });
  };

  return (
    <PageFrame className="!border-0 !p-0">
      {isError || !hasDateRange ? (
        <p className="p-4 text-red-600">Unable to fetch meeting history.</p>
      ) : (
        <div>
          <YearWiseTable
            tableTitle="Meeting History"
            titleRightContent={
              <button
                type="button"
                onClick={onBack}
                aria-label="Back to client credits"
                title="Back"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#0A2472] bg-[#0A2472] text-white shadow-sm transition-colors hover:bg-[#081d5b]"
              >
                <IoArrowBackCircle size={25} aria-hidden="true" />
              </button>
            }
            containerClassName="meeting-reports-table book-meetings-table"
            data={statusFilteredRows}
            columns={columns}
            dateColumn="meetingDates"
            initialDateRange={{
              startDate: dayjs(startDate).toDate(),
              endDate: dayjs(endDate).subtract(1, "millisecond").toDate(),
              key: "selection",
            }}
            onDateFilterChange={handleDateFilterChange}
            loading={isPending}
            search
            toolbarTabs={MEETING_STATUS_TABS}
            activeToolbarTab={activeStatusTab}
            onToolbarTabChange={setActiveStatusTab}
            toolbarActions={
              <button
                type="button"
                disabled={!outstanding.length}
                onClick={openPayment}
                aria-label="Pay outstanding meeting credits"
                title={outstanding.length ? "Pay outstanding meeting credits" : "No outstanding payment"}
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#0A2472] bg-[#0A2472] text-white shadow-sm transition-colors hover:bg-[#081d5b] disabled:cursor-not-allowed disabled:border-slate-300 disabled:bg-slate-300 disabled:text-slate-500 disabled:shadow-none"
              >
                <FaCcAmazonPay size={23} aria-hidden="true" />
              </button>
            }
            showMeetingUtilityActions
            exportAllColumns
            taskExportDateTimeFormatting
            tableHeight={480}
            rowHeight={46}
          />
        </div>
      )}

      <MuiModal
        open={Boolean(viewMeeting)}
        onClose={() => setViewMeeting(null)}
        hideHeader
        widthClass="w-[min(94vw,650px)]"
        contentClassName="overflow-hidden p-0"
      >
        {viewMeeting && (
          <div className="border-t-4 border-[#1E3D73]">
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
                onClick={() => setViewMeeting(null)}
                className="ml-auto rounded-md p-1 text-[#7b8794] transition-colors duration-150 hover:bg-[#fee2e2] hover:text-[#dc2626]"
              >
                <IoMdClose size={19} />
              </button>
            </header>
            <div
              className="overflow-y-auto p-4"
              style={{ maxHeight: "calc(90vh - 76px)" }}
            >
              <InternalMeetingDetails meeting={viewMeeting}>
                <DetalisFormatted
                  title="Uncovered Credits"
                  detail={String(paymentDetails.uncoveredCredits)}
                />
                <DetalisFormatted
                  title="Payment Status"
                  detail={paymentDetails.paymentStatus}
                />
                <DetalisFormatted
                  title="Payment Mode"
                  detail={paymentDetails.paymentMode}
                />
                <DetalisFormatted
                  title="Total Amount"
                  detail={`INR ${inrFormat(paymentDetails.totalAmount)}`}
                />
                <DetalisFormatted
                  title="Payment Proof"
                  detail={
                    paymentDetails.paymentProof ? (
                      <a
                        href={paymentDetails.paymentProof}
                        target="_blank"
                        rel="noreferrer"
                        className="text-primary underline"
                      >
                        View File
                      </a>
                    ) : (
                      "N/A"
                    )
                  }
                />
              </InternalMeetingDetails>
            </div>
          </div>
        )}
      </MuiModal>

      {paymentBatch && (
        <MeetingPaymentModal
          meeting={paymentBatch.meeting}
          batch={paymentBatch}
          onClose={() => setPaymentBatch(null)}
          onSaved={refreshCreditHistory}
        />
      )}
    </PageFrame>
  );
}
