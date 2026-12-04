import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Autocomplete, IconButton, TextField } from "@mui/material";
import { DatePicker } from "@mui/x-date-pickers";
import dayjs from "dayjs";
import { BsCup, BsCupHot } from "react-icons/bs";
import { IoEnterOutline, IoExitOutline } from "react-icons/io5";
import {
  MdChevronLeft,
  MdChevronRight,
  MdOutlineRemoveRedEye,
} from "react-icons/md";
import AgTable from "../../../../components/AgTable";
import DetalisFormatted from "../../../../components/DetalisFormatted";
import MuiModal from "../../../../components/MuiModal";
import useAxiosPrivate from "../../../../hooks/useAxiosPrivate";

const eventTypes = {
  "clock-in": { label: "IN", icon: <IoEnterOutline /> },
  "break-in": { label: "Start Break", icon: <BsCupHot /> },
  "break-out": { label: "End Break", icon: <BsCup /> },
  "clock-out": { label: "OUT", icon: <IoExitOutline /> },
};

const isSameDate = (firstDate, secondDate) =>
  firstDate.getFullYear() === secondDate.getFullYear() &&
  firstDate.getMonth() === secondDate.getMonth() &&
  firstDate.getDate() === secondDate.getDate();

const shiftDate = (date, days) => {
  const nextDate = new Date(date);
  nextDate.setDate(nextDate.getDate() + days);
  return nextDate;
};

const getFullName = (person) =>
  [person?.firstName, person?.middleName, person?.lastName]
    .filter(Boolean)
    .join(" ") ||
  person?.name ||
  person?.empId ||
  "-";

const getEventDedupeKey = (event) => {
  const time = new Date(event.time);
  time.setSeconds(0, 0);
  return [event.userId || "unknown-user", event.type, time.toISOString()].join(
    "|",
  );
};

const formatDuration = (totalMinutes) => {
  const safeMinutes = Math.max(0, Math.round(Number(totalMinutes) || 0));
  const hours = Math.floor(safeMinutes / 60);
  const minutes = safeMinutes % 60;
  return `${hours}h ${minutes}m`;
};

const formatTime = (value) => {
  if (!value) return "-";
  return new Date(value).toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
  });
};

const formatBreakTimes = (breaks, field) => {
  const times = (breaks || [])
    .filter((item) => item?.[field])
    .map((item) => formatTime(item[field]));

  return times.length ? times.join(", ") : "-";
};

const formatEntryType = (entryType) => {
  if (!entryType) return "-";
  return entryType
    .split("/")
    .map((item) => item.charAt(0).toUpperCase() + item.slice(1).toLowerCase())
    .join("/");
};

const sortTimelineEvents = (events, selectedEmployeeId) =>
  [...events].sort((a, b) => {
    const timeDifference = a.time - b.time;
    if (timeDifference) return timeDifference;

    if (selectedEmployeeId !== "all") {
      return a.sequence - b.sequence;
    }

    return a.rowOrder - b.rowOrder;
  });

const dateButtonSx = {
  border: "1px solid",
  borderColor: "#1e3d73",
  backgroundColor: "#1e3d73",
  borderRadius: 1,
  color: "common.white",
  height: 38,
  width: 38,
  "&:hover": {
    borderColor: "#16305d",
    backgroundColor: "#16305d",
  },
};

const datePickerWidth = 245;
const dateNavigatorWidth = datePickerWidth + 38 + 38 + 16;

const AttendanceLogsTimeline = () => {
  const axios = useAxiosPrivate();
  const [employeeId, setEmployeeId] = useState("all");
  const [selectedDate, setSelectedDate] = useState(() => new Date());
  const [selectedLog, setSelectedLog] = useState(null);

  const { data = [], isLoading } = useQuery({
    queryKey: ["attendance-logs"],
    queryFn: async () => (await axios.get("/api/attendance/logs")).data,
  });

  const { data: activeEmployees = [] } = useQuery({
    queryKey: ["employees"],
    queryFn: async () => {
      const response = await axios.get("/api/users/fetch-users");
      return (response.data || []).filter((employee) => employee.isActive);
    },
    staleTime: 5 * 60 * 1000,
  });

  const employees = useMemo(() => {
    const unique = new Map();
    activeEmployees.forEach((employee) => {
      if (employee?._id) {
        unique.set(employee._id, {
          id: employee._id,
          empId: employee.empId || employee.employeeID || employee.employmentID,
          name: getFullName(employee),
        });
      }
    });
    return [...unique.values()].sort((a, b) => a.name.localeCompare(b.name));
  }, [activeEmployees]);

  const employeeOptions = useMemo(
    () => [{ id: "all", name: "All employees" }, ...employees],
    [employees],
  );

  const selectedEmployee = useMemo(
    () =>
      employeeOptions.find((employee) => employee.id === employeeId) ||
      employeeOptions[0],
    [employeeId, employeeOptions],
  );

  const events = useMemo(() => {
    const dedupedEvents = new Map();
    let rowOrder = 0;

    data
      .filter(({ user }) => employeeId === "all" || user?._id === employeeId)
      .forEach((attendance) => {
        const breakMinutes =
          typeof attendance.breakDuration === "number"
            ? attendance.breakDuration
            : attendance.breaks?.reduce((total, item) => {
                if (!item.startBreak || !item.endBreak) return total;
                const diff =
                  new Date(item.endBreak) - new Date(item.startBreak);
                return total + Math.max(0, diff / (1000 * 60));
              }, 0) || 0;

        const totalMinutes =
          attendance.inTime && attendance.outTime
            ? Math.max(
                0,
                (new Date(attendance.outTime) - new Date(attendance.inTime)) /
                  (1000 * 60),
              )
            : null;

        const attendanceDetails = {
          clockIn: formatTime(attendance.inTime),
          clockOut: formatTime(attendance.outTime),
          startBreak: formatBreakTimes(attendance.breaks, "startBreak"),
          endBreak: formatBreakTimes(attendance.breaks, "endBreak"),
          workHours:
            totalMinutes === null
              ? "-"
              : formatDuration(totalMinutes - breakMinutes),
          breakHours: formatDuration(breakMinutes),
          entryType: formatEntryType(attendance.entryType),
          approver: attendance.approvedBy
            ? getFullName(attendance.approvedBy)
            : "-",
        };

        const rows = [];
        const add = (type, time, image, sequence) => {
          if (time) {
            rows.push({
              ...attendanceDetails,
              id: `${attendance._id}-${type}-${time}`,
              type,
              time: new Date(time),
              image: image?.url,
              sequence,
              userId: attendance.user?._id,
              employeeName: getFullName(attendance.user),
              rowOrder: rowOrder++,
            });
          }
        };
        add("clock-in", attendance.inTime, attendance.inImage, 1);
        attendance.breaks?.forEach((item) => {
          add("break-in", item.startBreak, item.startImage, 2);
          add("break-out", item.endBreak, item.endImage, 3);
        });
        add("clock-out", attendance.outTime, attendance.outImage, 4);
        rows
          .filter((event) => isSameDate(event.time, selectedDate))
          .forEach((event) => {
            const key = getEventDedupeKey(event);
            const existingEvent = dedupedEvents.get(key);

            if (!existingEvent || (!existingEvent.image && event.image)) {
              dedupedEvents.set(key, event);
            }
          });
      });

    return sortTimelineEvents([...dedupedEvents.values()], employeeId);
  }, [data, employeeId, selectedDate]);

  const tableData = useMemo(
    () =>
      events.map((event) => ({
        ...event,
        typeLabel: eventTypes[event.type]?.label || event.type,
        date: event.time.toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
          year: "numeric",
        }),
        timeLabel: event.time.toLocaleTimeString("en-US", {
          hour: "numeric",
          minute: "2-digit",
        }),
      })),
    [events],
  );

  const columns = useMemo(
    () => [
      {
        field: "icon",
        headerName: "",
        width: 52,
        maxWidth: 52,
        minWidth: 52,
        sortable: false,
        suppressCsvExport: true,
        cellStyle: {
          alignItems: "center",
          display: "flex",
          justifyContent: "center",
        },
        cellRenderer: ({ data }) => {
          const eventType = eventTypes[data?.type];

          return (
            <span className="flex items-center justify-center text-[1.35rem] leading-none text-gray-700">
              {eventType?.icon}
            </span>
          );
        },
      },
      {
        field: "typeLabel",
        headerName: "Type",
        flex: 1.1,
        minWidth: 160,
        cellStyle: {
          alignItems: "center",
          display: "flex",
        },
        cellRenderer: ({ value }) => (
          <span className="flex items-center text-sm leading-none text-gray-800">
            {value}
          </span>
        ),
      },
      {
        field: "employeeName",
        headerName: "Employee",
        flex: 1.2,
        minWidth: 180,
      },
      {
        field: "date",
        headerName: "Date",
        flex: 1,
        minWidth: 160,
      },
      {
        field: "timeLabel",
        headerName: "Time",
        flex: 1,
        minWidth: 140,
      },
      {
        field: "action",
        headerName: "Action",
        width: 96,
        maxWidth: 96,
        minWidth: 96,
        sortable: false,
        filter: false,
        suppressCsvExport: true,
        cellStyle: {
          alignItems: "center",
          display: "flex",
          justifyContent: "center",
        },
        cellRenderer: ({ data }) => (
          <div className="p-2 flex gap-2 items-center">
            <button
              type="button"
              className="text-subtitle cursor-pointer"
              aria-label="View log details"
              title="View log details"
              onClick={() => setSelectedLog(data)}
            >
              <MdOutlineRemoveRedEye />
            </button>
          </div>
        ),
      },
    ],
    [],
  );

  const employeeSelector = (
    <Autocomplete
      size="small"
      options={employeeOptions}
      value={selectedEmployee}
      sx={{
        width: dateNavigatorWidth,
        "& .MuiOutlinedInput-notchedOutline": { borderColor: "#1e3d73" },
        "& .MuiOutlinedInput-root:hover .MuiOutlinedInput-notchedOutline": {
          borderColor: "#1e3d73",
        },
        "& .MuiOutlinedInput-root.Mui-focused .MuiOutlinedInput-notchedOutline":
          {
            borderColor: "#1e3d73",
          },
        "& .MuiSvgIcon-root": { color: "#1e3d73" },
      }}
      onChange={(_, employee) => setEmployeeId(employee?.id || "all")}
      getOptionLabel={(employee) =>
        employee?.empId
          ? `${employee.name} (${employee.empId})`
          : employee?.name || ""
      }
      renderInput={(params) => (
        <TextField {...params} placeholder="Search employee" size="small" />
      )}
    />
  );

  const dateNavigator = (
    <div className="flex items-center gap-2">
      <IconButton
        size="small"
        onClick={() => setSelectedDate((date) => shiftDate(date, -1))}
        aria-label="Previous day"
        sx={dateButtonSx}
      >
        <MdChevronLeft />
      </IconButton>
      <DatePicker
        format="ddd, MMMM D, YYYY"
        size="small"
        value={dayjs(selectedDate)}
        onChange={(value) => {
          if (value?.isValid?.()) setSelectedDate(value.toDate());
        }}
        slotProps={{
          textField: {
            size: "small",
            sx: {
              width: datePickerWidth,
              "& .MuiOutlinedInput-root": {
                borderRadius: "6px",
                height: 38,
              },
              "& .MuiOutlinedInput-notchedOutline": {
                borderColor: "#1e3d73",
              },
              "& .MuiOutlinedInput-root:hover .MuiOutlinedInput-notchedOutline":
                {
                  borderColor: "#1e3d73",
                },
              "& .MuiOutlinedInput-root.Mui-focused .MuiOutlinedInput-notchedOutline":
                {
                  borderColor: "#1e3d73",
                },
              "& .MuiSvgIcon-root": { color: "#1e3d73" },
            },
          },
        }}
      />
      <IconButton
        size="small"
        onClick={() => setSelectedDate((date) => shiftDate(date, 1))}
        aria-label="Next day"
        sx={dateButtonSx}
      >
        <MdChevronRight />
      </IconButton>
    </div>
  );

  return (
    <div className="p-4">
      <div className="rounded-xl border border-borderGray bg-white p-5 shadow-sm">
        <AgTable
          loading={isLoading}
          data={isLoading ? [] : tableData}
          columns={columns}
          search
          showDateControls={false}
          exportData
          tableTitle="LOGS TIMELINE"
          titleCenterContent={employeeSelector}
          toolbarDateControls={dateNavigator}
          dropdownColumns={["typeLabel", "employeeName", "date", "timeLabel"]}
          tableHeight={440}
        />
      </div>

      {selectedLog && (
        <MuiModal
          open={Boolean(selectedLog)}
          onClose={() => setSelectedLog(null)}
          title="Attendance Log Details"
        >
          <div className="space-y-3 break-words">
            <DetalisFormatted
              title="Employee"
              detail={selectedLog.employeeName}
            />
            <DetalisFormatted title="Date" detail={selectedLog.date} />
            <DetalisFormatted title="Clock In" detail={selectedLog.clockIn} />
            <DetalisFormatted title="Clock Out" detail={selectedLog.clockOut} />
            <DetalisFormatted
              title="Start Break"
              detail={selectedLog.startBreak}
            />
            <DetalisFormatted title="End Break" detail={selectedLog.endBreak} />
            <DetalisFormatted
              title="Work Hours"
              detail={selectedLog.workHours}
            />
            <DetalisFormatted
              title="Break Hours"
              detail={selectedLog.breakHours}
            />
            <DetalisFormatted
              title="Entry Type"
              detail={selectedLog.entryType}
            />
            <DetalisFormatted title="Approver" detail={selectedLog.approver} />
            <DetalisFormatted
              title="Image"
              detail={
                selectedLog.image ? (
                  <img
                    src={selectedLog.image}
                    alt={`Attendance capture for ${selectedLog.employeeName}`}
                    className="max-h-[60vh] w-full rounded-xl object-contain"
                  />
                ) : (
                  "-"
                )
              }
            />
          </div>
        </MuiModal>
      )}
    </div>
  );
};

export default AttendanceLogsTimeline;
