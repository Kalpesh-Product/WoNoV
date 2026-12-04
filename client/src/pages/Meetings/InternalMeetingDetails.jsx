import dayjs from "dayjs";
import DetalisFormatted from "../../components/DetalisFormatted";
import MeetingTimeDetails from "../../components/MeetingTimeDetails";
import { formatMeetingDateRange } from "../../utils/formatMeetingDateRange";
import { FormSection } from "../../components/Forms/FormLayout";
import {
  MdOutlineBusinessCenter,
  MdOutlineEventNote,
  MdOutlineGroups,
  MdOutlinePayments,
} from "react-icons/md";

const detailRowsClass =
  "[&>div>span>span:first-child]:!w-[48%] [&>div>span>span:first-child]:shrink-0 [&>div>span>span:last-child]:!pl-5";

const getDisplayDuration = (meeting) => {
  if (meeting?.bookingSlots?.length) {
    const minutes = meeting.bookingSlots.reduce((total, slot) =>
      total + dayjs(slot.endTime).diff(dayjs(slot.startTime), "minute"), 0);
    return `${minutes}min`;
  }
  const startTime = meeting?.startTime;
  const endTime = dayjs(meeting?.extendTime).isAfter(meeting?.endTime) && meeting?.extendTime
    ? meeting.extendTime
    : meeting?.endTime;

  if (!startTime || !endTime) return meeting?.duration || "N/A";

  const durationInMinutes = dayjs(endTime).diff(dayjs(startTime), "minute");

  if (!Number.isFinite(durationInMinutes) || durationInMinutes < 0) {
    return meeting?.duration || "N/A";
  }

  return `${durationInMinutes}min`;
};

export default function InternalMeetingDetails({
  meeting: selectedMeeting,
  children,
}) {
  return (
    <div className="flex w-full flex-col gap-3">
      <FormSection
        title="Basic Information"
        icon={MdOutlineEventNote}
        bodyClassName={detailRowsClass}
        fullWidth
      >
        <DetalisFormatted
          title="Title"
          detail={selectedMeeting?.subject || "Title"}
        />
        <DetalisFormatted
          title="Agenda"
          detail={selectedMeeting.agenda || "N/A"}
        />
        <DetalisFormatted
          title="Date"
          detail={formatMeetingDateRange(selectedMeeting)}
        />
        <MeetingTimeDetails
          startTime={selectedMeeting.startTime}
          endTime={selectedMeeting.scheduledEndTime || selectedMeeting.endTime}
          extendTime={selectedMeeting.extendTime}
          duration={getDisplayDuration(selectedMeeting)}
          bookingSlots={selectedMeeting?.bookingSlots}
        />
        <DetalisFormatted
          title="Status"
          detail={selectedMeeting.displayMeetingStatus || "N/A"}
        />
        <DetalisFormatted
          title="Type"
          detail={selectedMeeting.meetingType || "N/A"}
        />
        <DetalisFormatted
          title="Company"
          detail={selectedMeeting.client || "N/A"}
        />
      </FormSection>

      <FormSection
        title="People Involved"
        icon={MdOutlineGroups}
        bodyClassName={detailRowsClass}
        fullWidth
      >
        <DetalisFormatted
          title="Participants"
          detail={
            selectedMeeting.participants?.length
              ? selectedMeeting.participants
                  .map((participant) =>
                    participant.firstName
                      ? `${participant.firstName} ${participant.lastName}`
                      : participant.employeeName || "N/A",
                  )
                  .join(", ")
              : "N/A"
          }
        />
        <DetalisFormatted
          title="Booked By"
          detail={selectedMeeting.bookedBy}
        />
        <DetalisFormatted
          title="Receptionist"
          detail={selectedMeeting.receptionist}
        />
        <DetalisFormatted
          title="Department"
          detail={selectedMeeting.department || "Unknown"}
        />
        <DetalisFormatted
          title="Company"
          detail={selectedMeeting.client || "Unknown"}
        />
      </FormSection>

      <FormSection
        title="Venue Details"
        icon={MdOutlineBusinessCenter}
        bodyClassName={detailRowsClass}
        fullWidth
      >
        <DetalisFormatted title="Room" detail={selectedMeeting.roomName} />
        <DetalisFormatted
          title="Location"
          detail={`${selectedMeeting.location?.unitNo} (${selectedMeeting.location?.unitName})`}
        />
        <DetalisFormatted
          title="Building"
          detail={selectedMeeting.location?.building?.buildingName}
        />
        <DetalisFormatted
          title="Housekeeping Status"
          detail={selectedMeeting.housekeepingStatus}
        />
      </FormSection>

      {children && (
        <FormSection
          title="Payment Details"
          icon={MdOutlinePayments}
          bodyClassName={detailRowsClass}
          fullWidth
        >
          {children}
        </FormSection>
      )}
    </div>
  );
}
