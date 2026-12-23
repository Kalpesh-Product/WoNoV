import AttendanceCorrectionTimeRow from "../../components/AttendanceCorrectionTimeRow";
import useAxiosPrivate from "../../hooks/useAxiosPrivate";
import { useMutation, useQuery } from "@tanstack/react-query";
import useAuth from "../../hooks/useAuth";
import { TextField } from "@mui/material";
import { Add } from "@mui/icons-material";
import humanTime from "../../utils/humanTime";
import dayjs from "dayjs";
import { formatDuration } from "../../utils/dateFormat";
import { useState } from "react";
import {
  DatePicker,
  LocalizationProvider,
  TimePicker,
} from "@mui/x-date-pickers";
import { Controller, useForm } from "react-hook-form";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import CommonManageModal from "../../components/Forms/CommonManageModal";
import { MdOutlineAccessTime } from "react-icons/md";
import { queryClient } from "../../main";
import { toast } from "sonner";
import YearWiseTable from "../../components/Tables/YearWiseTable";
import { isAlphanumeric, noOnlyWhitespace } from "../../utils/validators";

const HrCommonAttendance = () => {
  const { auth } = useAuth();
  const axios = useAxiosPrivate();
  const [openModal, setOpenModal] = useState(false);
  const getTodayIsoString = () => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return today.toISOString();
  };

  const {
    control,
    reset,
    handleSubmit,
    getValues,
    formState: { errors },
  } = useForm({
    defaultValues: {
      targetedDay: getTodayIsoString(),
      inTime: null,
      outTime: null,
      startBreak: null,
      endBreak: null,
      reason: "",
    },
  });

  const attendanceColumns = [
    {
      field: "srNo",
      headerName: "Sr No",
      width: 90,
      sortable: false,
      valueGetter: (params) => params.data?.srNo ?? "",
    },
    {
      field: "date",
      headerName: "Date",
      width: 200,
      cellRenderer: (params) => params.value,
    },
    { field: "inTime", headerName: "In Time" },
    { field: "outTime", headerName: "Out Time" },
    { field: "workHours", headerName: "Work Hours" },
    { field: "breakHours", headerName: "Break Hours" },
    { field: "totalHours", headerName: "Total Hours", width: 160, pinned: "right", lockPinned: true },
  ];

  const fetchAttendance = async () => {
    if (!auth?.user?.empId) throw new Error("User not found");
    const response = await axios.get(
      `/api/attendance/get-attendance/${auth.user.empId}`
    );
    const data = response.data;
    return Array.isArray(data) ? data : data?.attendance ?? [];
  };

  const { data: attendance = [], isLoading } = useQuery({
    queryKey: ["attendance"],
    queryFn: fetchAttendance,
    enabled: !!auth?.user?.empId, // only run if empId exists
  });

  const { mutate: correctionPost, isPending: correctionPending } = useMutation({
    mutationFn: async (data) => {
      const payload = {
        ...data,
        empId: auth?.user?.empId || "",
      };
      const response = await axios.post(
        "/api/attendance/correct-attendance",
        payload
      );
      return response.data;
    },
    onSuccess: (data) => {
      setOpenModal(false);
      toast.success(data.message);
      queryClient.invalidateQueries({ queryKey: ["attendance"] });
      reset();
    },
    onError: (error) => {
      toast.error(
        error?.response?.data?.message || "Error submitting correction"
      );
    },
  });

  const onSubmit = (data) => {
    if (!auth?.user?.empId) return toast.error("User not found");

    correctionPost(data);
  };

  const resetCorrectionForm = () => {
    reset({
      targetedDay: getTodayIsoString(),
      inTime: null,
      outTime: null,
      startBreak: null,
      endBreak: null,
      reason: "",
    });
  };

  return (
    <div className="flex flex-col gap-8">
      <div>
        <YearWiseTable
            containerClassName="meeting-reports-table book-meetings-table profile-hr-attendance-table"
            useMeetingTableCard={false}
            gridHeight={480}
            loading={isLoading}
            compactToolbar
            tableTitle="Attendance Table"
            titleDivider
            searchAlignment="left"
            clientPagination
            paginationPageSize={25}
            exportData
            exportButtonVariant="light"
            dateColumn={"date"}
            columns={attendanceColumns}
            buttonTitle={"Correction Request"}
            buttonIcon={Add}
            handleSubmit={() => {
              resetCorrectionForm();
              setOpenModal(true);
            }}
            data={attendance.map((record, index) => ({
                    id: index + 1,
                    date: record?.inTime ? record?.inTime : "N/A",
                    inTime: record?.inTime ? humanTime(record.inTime) : "N/A",
                    outTime: record?.outTime
                      ? humanTime(record.outTime)
                      : "N/A",
                    workHours:
                      record?.inTime && record?.outTime
                        ? formatDuration(record.inTime, record.outTime)
                        : "N/A",
                    breakHours: record?.breakDuration?.toFixed(2) ?? "N/A",
                    totalHours:
                      record?.inTime && record?.outTime
                        ? formatDuration(record.inTime, record.outTime)
                        : "N/A",
                  }))}
          />
      </div>

      <CommonManageModal
        title="Correction Request"
        open={openModal}
        onClose={() => setOpenModal(false)}
        onReset={resetCorrectionForm}
        mode="edit"
        formId="attendance-correction-form"
        formSectionTitle="Correction Details"
        headerIcon={MdOutlineAccessTime}
        sectionIcon={MdOutlineAccessTime}
        showCancelButton
        centerFooterActions
        submitLabel="Submit"
        submitDisabled={correctionPending}
        submitLoading={correctionPending}
      >
        <form id="attendance-correction-form" onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
          <Controller
            name="targetedDay"
            control={control}
            render={({ field }) => (
              <LocalizationProvider dateAdapter={AdapterDayjs}>
                <DatePicker
                  {...field}
                  label={"Select Date"}
                  format="DD-MM-YYYY"
                  slotProps={{ textField: { size: "small", fullWidth: true } }}
                  value={field.value ? dayjs(field.value) : null}
                  onChange={(date) => {
                    field.onChange(date ? date.toISOString() : null);
                  }}
                />
              </LocalizationProvider>
            )}
          />

          <AttendanceCorrectionTimeRow control={control} attendance={attendance} type="inTime">
            <LocalizationProvider dateAdapter={AdapterDayjs}>
              <Controller
                name="inTime"
                control={control}
                render={({ field }) => (
                  <TimePicker
                    {...field}
                    timeSteps={{ minutes: 1 }}
                    minutesStep={1}
                    label={"Corrected In Time"}
                    slotProps={{ textField: { size: "small", fullWidth: true } }}
                    value={field.value ? dayjs(field.value) : null}
                    onChange={(time) => {
                      field.onChange(time ? time.toISOString() : null);
                    }}
                  />
                )}
              />
            </LocalizationProvider>
          </AttendanceCorrectionTimeRow>

          <AttendanceCorrectionTimeRow control={control} attendance={attendance} type="outTime">
            <LocalizationProvider dateAdapter={AdapterDayjs}>
              <Controller
                name="outTime"
                control={control}
                render={({ field }) => (
                  <TimePicker
                    {...field}
                    timeSteps={{ minutes: 1 }}
                    minutesStep={1}
                    label={"Corrected Out Time"}
                    slotProps={{ textField: { size: "small", fullWidth: true } }}
                    value={field.value ? dayjs(field.value) : null}
                    onChange={(time) => {
                      field.onChange(time ? time.toISOString() : null);
                    }}
                  />
                )}
              />
            </LocalizationProvider>
          </AttendanceCorrectionTimeRow>
          <AttendanceCorrectionTimeRow control={control} attendance={attendance} type="startBreak">
            <LocalizationProvider dateAdapter={AdapterDayjs}>
              <Controller
                name="startBreak"
                control={control}
                deps={["endBreak"]}
                rules={{
                  validate: (value) =>
                    (!value && !getValues("endBreak")) ||
                    (!!value && !!getValues("endBreak")) ||
                    "Enter both corrected break start and end times",
                }}
                render={({ field }) => (
                  <TimePicker
                    {...field}
                    timeSteps={{ minutes: 1 }}
                    minutesStep={1}
                    label="Corrected Break Start"
                    value={field.value ? dayjs(field.value) : null}
                    onChange={(time) => field.onChange(time ? time.toISOString() : null)}
                    slotProps={{
                      textField: {
                        size: "small",
                        fullWidth: true,
                        error: !!errors.startBreak,
                        helperText: errors.startBreak?.message,
                      },
                    }}
                  />
                )}
              />
            </LocalizationProvider>
          </AttendanceCorrectionTimeRow>
          <AttendanceCorrectionTimeRow control={control} attendance={attendance} type="endBreak">
            <LocalizationProvider dateAdapter={AdapterDayjs}>
              <Controller
                name="endBreak"
                control={control}
                deps={["startBreak"]}
                rules={{
                  validate: (value) =>
                    (!value && !getValues("startBreak")) ||
                    (!!value && !!getValues("startBreak")) ||
                    "Enter both corrected break start and end times",
                }}
                render={({ field }) => (
                  <TimePicker
                    {...field}
                    timeSteps={{ minutes: 1 }}
                    minutesStep={1}
                    label="Corrected Break End"
                    value={field.value ? dayjs(field.value) : null}
                    onChange={(time) => field.onChange(time ? time.toISOString() : null)}
                    slotProps={{
                      textField: {
                        size: "small",
                        fullWidth: true,
                        error: !!errors.endBreak,
                        helperText: errors.endBreak?.message,
                      },
                    }}
                  />
                )}
              />
            </LocalizationProvider>
          </AttendanceCorrectionTimeRow>
          <Controller
            name="reason"
            control={control}
            rules={{
              required: "Please specify your reason",
              validate: { noOnlyWhitespace, isAlphanumeric },
            }}
            render={({ field }) => (
              <>
                <TextField
                  {...field}
                  size="small"
                  label="Reason"
                  fullWidth
                  multiline
                  rows={3} // ← Change this number to increase/decrease height
                  error={!!errors?.reason}
                  helperText={errors?.reason?.message}
                />
              </>
            )}
          />

          {/* {Object.keys(errors).length > 0 && (
            <pre className="text-red-500">
              {JSON.stringify(errors, null, 2)}
            </pre>
          )} */}
        </form>
      </CommonManageModal>
    </div>
  );
};

export default HrCommonAttendance;
