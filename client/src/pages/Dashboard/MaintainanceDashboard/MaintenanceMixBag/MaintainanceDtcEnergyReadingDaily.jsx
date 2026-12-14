import { useEffect, useMemo, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { FaChevronLeft, FaChevronRight, FaEye } from "react-icons/fa";
import { Chip, IconButton, MenuItem, TextField } from "@mui/material";
import { DatePicker } from "@mui/x-date-pickers";
import dayjs from "dayjs";
import { HiOutlinePencilSquare } from "react-icons/hi2";
import {
  MdAddCircleOutline,
  MdOutlineRemoveRedEye,
  MdOutlineSend,
} from "react-icons/md";
import AgTable from "../../../../components/AgTable";
import DetalisFormatted from "../../../../components/DetalisFormatted";
import ThreeDotMenu from "../../../../components/ThreeDotMenu";
import { Add } from "@mui/icons-material";
import CommonManageModal from "../../../../components/Forms/CommonManageModal";

import useAxiosPrivate from "../../../../hooks/useAxiosPrivate";
import useAuth from "../../../../hooks/useAuth";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";

const DTC_ENERGY_DAILY_API = "/api/maintenance";
const DTC_ENERGY_DAILY_GET_API = `${DTC_ENERGY_DAILY_API}/get-dtc-energy-daily`;
const DTC_ENERGY_DAILY_FORM_API = `${DTC_ENERGY_DAILY_GET_API}/form-data`;
const DTC_ENERGY_DAILY_ADD_API = `${DTC_ENERGY_DAILY_API}/add-dtc-energy-daily`;
const DTC_ENERGY_DAILY_EDIT_API = `${DTC_ENERGY_DAILY_API}/edit-dtc-energy-daily`;

const emptyFormValues = {
  meterNo: "",
  unitNo: "",
  previousReading: "",
  currentReading: "",
  date: dayjs().format("YYYY-MM-DD"),
  addedBy: "",
};

const formatDate = (value) => dayjs(value).format("DD-MM-YYYY");
const formatDateTime = (value) =>
  value ? dayjs(value).format("DD-MM-YYYY, hh:mm A") : "";
const formatWholeNumber = (value) => {
  if (value === null || value === undefined || value === "") return "";
  const numericValue = Number(value);
  return Number.isFinite(numericValue) ? String(Math.round(numericValue)) : "";
};
// const isPreviousDate = (value) => dayjs(value).isBefore(dayjs(), "day");


const modalFieldSx = {
  "& .MuiInputLabel-root": {
    fontSize: "0.8rem",
    color: "#7a8497",
    top: "-2px",
  },
  "& .MuiInputLabel-root.Mui-focused": {
    color: "#1f3f7a",
  },
  "& .MuiOutlinedInput-root": {
    borderRadius: "12px",
    backgroundColor: "#fafafa",
    minHeight: "48px",
    "& fieldset": {
      borderColor: "#d6dbe6",
    },
    "&:hover fieldset": {
      borderColor: "#9aa7bd",
    },
    "&.Mui-disabled": {
      backgroundColor: "#f8fafc",
    },
  },
  "& .MuiInputBase-input": {
    padding: "13px 14px",
    fontSize: "0.96rem",
  },
  "& .MuiInputBase-input.Mui-disabled": {
    WebkitTextFillColor: "#6b7280",
  },
};

const currentReadingFieldSx = {
  ...modalFieldSx,
  position: "relative",
  "& .MuiFormHelperText-root": {
    position: "absolute",
    left: 0,
    bottom: "-15px",
    margin: 0,
    lineHeight: 1,
    fontSize: "0.72rem",
    whiteSpace: "nowrap",
  },
};

const editFieldSx = {
  "& .MuiInputLabel-root": {
    fontSize: "0.88rem",
    color: "#8f8f8f",
    top: "0px",
    fontWeight: 400,
  },
  "& .MuiInputLabel-root.Mui-focused": {
    color: "#1f3f7a",
  },
  "& .MuiInputLabel-root.MuiInputLabel-shrink": {
    backgroundColor: "#fff",
    padding: "0 4px",
  },
  "& .MuiOutlinedInput-root": {
    borderRadius: "4px",
    backgroundColor: "#ffffff",
    minHeight: "40px",
    "& fieldset": {
      borderColor: "#cfcfcf",
    },
    "&:hover fieldset": {
      borderColor: "#b8b8b8",
    },
    "&.Mui-disabled": {
      backgroundColor: "#ffffff",
    },
  },
  "& .MuiInputBase-input": {
    padding: "10px 12px",
    fontSize: "0.95rem",
    color: "#4b4b4b",
  },
  "& .MuiInputBase-input.Mui-disabled": {
    WebkitTextFillColor: "#8e8e8e",
  },
};

const MaintainanceDtcEnergyReadingDaily = () => {
  const navigate = useNavigate();
  const axiosPrivate = useAxiosPrivate();
  const { auth } = useAuth();
  const [readings, setReadings] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filterDate, setFilterDate] = useState(
    dayjs().format("YYYY-MM-DD"),
  );
  const [modalOpen, setModalOpen] = useState(false);
  const [detailOpen, setDetailOpen] = useState(false);
  const [modalMode, setModalMode] = useState("add");
  const [selectedReading, setSelectedReading] = useState(null);
   const readingName = auth?.user
    ? `${auth.user.firstName || ""} ${auth.user.lastName || ""}`.trim()
    : "";
  const [readingDate, setReadingDate] = useState(dayjs().format("YYYY-MM-DD"));
  const [currentReadingErrors, setCurrentReadingErrors] = useState({});
    const [dailyReadings, setDailyReadings] = useState([]);
  const [saving, setSaving] = useState(false);

  const { control, handleSubmit, reset, watch } = useForm({
    defaultValues: emptyFormValues,
  });

  const editPreviousReading = watch("previousReading");
  const editCurrentReading = watch("currentReading");
  const editConsumption =
    editCurrentReading === "" || editCurrentReading === undefined
      ? 0
      : Number(editCurrentReading) - Number(editPreviousReading || 0);

  useEffect(() => {
    let active = true;
    setIsLoading(true);
    axiosPrivate
      .get(DTC_ENERGY_DAILY_GET_API, { params: { date: filterDate } })
      .then(({ data }) => active && setReadings(data.data || []))
      .catch((error) => toast.error(error.response?.data?.message || "Unable to load readings"))
      .finally(() => { if (active) setIsLoading(false); });
    return () => {
      active = false;
    };
  }, [axiosPrivate, filterDate]);

  const handlePreviousDate = () => {
    setFilterDate((prev) =>
      dayjs(prev).subtract(1, "day").format("YYYY-MM-DD"),
    );
  };

  const handleNextDate = () => {
    setFilterDate((prev) => dayjs(prev).add(1, "day").format("YYYY-MM-DD"));
  };

  const tableTitle = "Dempo Trade Centre Building - Energy Reading";

 const tableData = useMemo(
    () =>
      readings.map((row, index) => ({
        ...row,
        srNo: index + 1,
        dateDisplay: formatDateTime(row.date),
        editedAtDisplay: formatDateTime(row.editedAt),
        meterNoDisplay: row.meterNo,
      })),
    [readings],
  );

  const totalConsumption = useMemo(
    () =>
      readings.reduce(
        (sum, row) => sum + Number(row.consumption || 0),
        0,
      ),
    [readings],
  );

  const isAddReadingDisabled = readings.some((row) => Boolean(row.id));

  const openAddModal = async () => {
    if (isAddReadingDisabled) {
      toast.info("This date already has readings. Move to the next date to add a new entry.");
      return;
    }

    setModalMode("add");
    setSelectedReading(null);
    setReadingDate(filterDate);
    setCurrentReadingErrors({});
    try {
      const { data } = await axiosPrivate.get(
        DTC_ENERGY_DAILY_FORM_API,
        { params: { date: filterDate } },
      );
      setDailyReadings(
        (data.data || []).map((row) => ({
          ...row,
          currentReading: "",
          consumption: 0,
        })),
      );
      setModalOpen(true);
    } catch (error) {
      toast.error(error.response?.data?.message || "Unable to load DTC units");
    }
  };

  const handleMeterChange = (index, value) => {
    setDailyReadings((current) =>
      current.map((row, rowIndex) =>
        rowIndex === index ? { ...row, meterNo: value } : row,
      ),
    );
  };


  const handleDailyReadingChange = (index, value) => {
    setCurrentReadingErrors((prev) => {
      if (!prev[index]) return prev;

      const next = { ...prev };
      delete next[index];
      return next;
    });

    setDailyReadings((prev) =>
      prev.map((row, rowIndex) => {
        if (rowIndex !== index) return row;

        const previousReading = Number(row.previousReading) || 0;
        const currentReading = value === "" ? "" : Number(value);
        const consumption =
          currentReading === ""
            ? 0
            : row.hasPreviousReading
              ? currentReading - previousReading
              : 0;

        return {
          ...row,
          currentReading: value,
          consumption,
        };
      }),
    );
  };

  const handleAddDailyReadings = async () => {
    // Backdate restriction temporarily disabled.
    // if (isPreviousDate(readingDate)) {
    //   toast.error("Reading cannot be added for a previous date");
    //   return;
    // }
  const nextErrors = {};
    dailyReadings.forEach((row, index) => {
      if (!row.meterNo.trim() || row.currentReading === "") {
        nextErrors[index] = "Meter No. and current reading are required";
      } else if (Number(row.currentReading) < Number(row.previousReading)) {
        nextErrors[index] = "Must be at least the previous reading";
      }
    });

    setCurrentReadingErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      return;
    }

     try {
      setSaving(true);
      await axiosPrivate.post(DTC_ENERGY_DAILY_ADD_API, {
        date: readingDate,
        readings: dailyReadings.map(({ unitId, meterNo, currentReading }) => ({
          unitId,
          meterNo,
          currentReading: Number(currentReading),
        })),
      });
      setFilterDate(readingDate);
      setModalOpen(false);
      setCurrentReadingErrors({});
      toast.success("DTC energy readings added");
      const { data } = await axiosPrivate.get(DTC_ENERGY_DAILY_GET_API, {
        params: { date: readingDate },
      });
      setReadings(data.data || []);
    } catch (error) {
      toast.error(error.response?.data?.message || "Unable to add readings");
    } finally {
      setSaving(false);
    }
  };

  const openEditModal = (row) => {
    setModalMode("edit");
    setSelectedReading(row);
    reset({
      meterNo: row.meterNo,
      unitNo: row.unitNo,
      previousReading: row.previousReading,
      currentReading: row.currentReading,
      date: row.date,
      addedBy: row.addedBy,
      hasPreviousReading: row.hasPreviousReading,
    });
    setModalOpen(true);
  };

  const openViewModal = (row) => {
    setSelectedReading(row);
    setDetailOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
  };

  const closeDetailModal = () => {
    setDetailOpen(false);
  };

  const handleAddOrUpdate = async (formValues) => {
    try {
      setSaving(true);
      const { data } = await axiosPrivate.patch(
        `${DTC_ENERGY_DAILY_EDIT_API}/${selectedReading.id}`,
        { meterNo: formValues.meterNo, currentReading: Number(formValues.currentReading) },
      );
      setReadings((current) =>
        current.map((row) => (row.id === selectedReading.id ? data.data : row)),
      );
      closeModal();
      reset(emptyFormValues);
      toast.success("DTC energy reading updated");
    } catch (error) {
      toast.error(error.response?.data?.message || "Unable to update reading");
    } finally {
      setSaving(false);
    }
  };

  const columns = [
    { field: "srNo", headerName: "Sr. No", flex: 0.5, minWidth: 90 },
    { field: "unitNo", headerName: "Unit No", flex: 1, minWidth: 140 },
    { field: "meterNo", headerName: "Meter No", flex: 1, minWidth: 130 },
    {
      field: "previousReading",
      headerName: "Last Reading",
      flex: 1,
      minWidth: 160,
      valueFormatter: (params) => formatWholeNumber(params.value),
    },
    {
      field: "currentReading",
      headerName: "New Reading",
      flex: 1,
      minWidth: 160,
      valueFormatter: (params) => formatWholeNumber(params.value),
    },
    {
      field: "consumption",
      headerName: "Consumption (KWH)",
      flex: 1,
      minWidth: 170,
      valueFormatter: (params) => formatWholeNumber(params.value),
    },
    { field: "addedBy", headerName: "Added By", flex: 1, minWidth: 150 },
    { field: "dateDisplay", headerName: "Added At", flex: 1, minWidth: 180 },
    { field: "editedBy", headerName: "Modified By", flex: 1, minWidth: 150 },
    {
      field: "editedAtDisplay",
      headerName: "Modified At",
      flex: 1,
      minWidth: 180,
    },
    {
      field: "action",
      headerName: "Action",
      flex: 1,
      minWidth: 160,
      pinned: "right",
      cellRenderer: (params) => (
        params.data.id ? (
          <div className="flex items-center gap-1">
            <IconButton
              size="small"
              onClick={() => openViewModal(params.data)}
              aria-label="view-reading"
            >
              <FaEye />
            </IconButton>

            <ThreeDotMenu
              rowId={params.data.id}
              menuItems={[
                {
                  label: "Edit",
                  onClick: () => openEditModal(params.data),
                },
                {
                  label: "View Record",
                  // onClick: () => openViewModal(params.data),
                  onClick: () =>
                    {
                      sessionStorage.setItem(
                        "energyDailyReadingHistory:dtc-energy-daily-reading",
                        params.data.id,
                      );
                      navigate(
                        "/app/dashboard/maintenance-dashboard/mix-bag/dtc-energy-daily-reading/energy-daily-reading-history",
                        {
                          state: { readingId: params.data.id },
                        },
                      );
                    },
                },
              ]}
            />
          </div>
        ) : null
      ),
    },
  ];

  return (
    <div className="p-4">
      <div className="flex flex-col gap-5">
          <AgTable
            containerClassName="meeting-reports-table book-meetings-table"
            loading={isLoading}
            data={tableData}
            search={true}
            searchAlignment="left"
            columns={columns}
            tableTitle={tableTitle}
            titleDivider
            buttonTitle="Add Reading"
            buttonIcon={Add}
            handleClick={openAddModal}
            disabled={isAddReadingDisabled}
            titleRightContent={
              <div>
                <Chip
                  label={`TOTAL CONSUMPTION : ${formatWholeNumber(totalConsumption)}`}
                  sx={{
                    backgroundColor: "#dfe8ff",
                    color: "#1f3f7a",
                    border: "1px solid #b8cbff",
                    fontFamily: "Poppins-SemiBold, serif",
                    fontWeight: 600,
                    fontSize: "0.875rem",
                    textTransform: "uppercase",
                    height: "40px",
                    borderRadius: "10px",
                    px: 1.5,
                    "& .MuiChip-label": {
                      px: 1,
                      fontFamily: "Poppins-SemiBold, serif",
                    },
                  }}
                />
              </div>
            }
            exportData
            exportButtonVariant="light"
            hideFilter={false}
            showDateControls={false}
            toolbarDateControls={
              <div className="flex justify-center">
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={handlePreviousDate}
                    className="flex h-[38px] w-[38px] items-center justify-center rounded-md bg-[#1e3d73] text-white transition hover:bg-[#16305d]"
                  >
                    <FaChevronLeft size={14} />
                  </button>

                  <DatePicker
                    format="ddd, MMMM D, YYYY"
                    value={dayjs(filterDate)}
                    onChange={(value) => {
                      if (value?.isValid?.()) {
                        setFilterDate(value.format("YYYY-MM-DD"));
                      }
                    }}
                    slotProps={{
                      textField: {
                        size: "small",
                        sx: {
                          width: 245,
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
                          "& .MuiInputBase-input": {
                            color: "#111827",
                            fontSize: "0.875rem",
                            fontWeight: 500,
                          },
                          "& .MuiSvgIcon-root": {
                            color: "#1e3d73",
                          },
                        },
                      },
                    }}
                  />

                  <button
                    type="button"
                    onClick={handleNextDate}
                    className="flex h-[38px] w-[38px] items-center justify-center rounded-md bg-[#1e3d73] text-white transition hover:bg-[#16305d]"
                  >
                    <FaChevronRight size={14} />
                  </button>
                </div>
              </div>
            }
          />
      </div>

      {modalMode === "add" && (
        <CommonManageModal
          open={modalOpen}
          onClose={closeModal}
          title="ADD DTC ENERGY READING - DAILY"
          mode="edit"
          headerIcon={MdAddCircleOutline}
          sectionIcon={MdAddCircleOutline}
          formSectionTitle="Reading Information"
          formId="dtc-energy-daily-add-form"
          submitLabel="Add Reading"
          submitIcon={MdAddCircleOutline}
          submitDisabled={saving}
          submitLoading={saving}
          editWidthClass="w-[min(94vw,740px)]"
          editMaxWidth={740}
          onReset={() => {
            setCurrentReadingErrors({});
            setDailyReadings((current) =>
              current.map((row) => ({
                ...row,
                currentReading: "",
                consumption: 0,
              })),
            );
          }}
        >
          <form
            id="dtc-energy-daily-add-form"
            className="w-full space-y-4"
            onSubmit={(event) => {
              event.preventDefault();
              handleAddDailyReadings();
            }}
          >
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              <TextField
                label="Name"
                size="small"
                fullWidth
                disabled
                value={readingName}
                 // onChange={(e) => setReadingName(e.target.value)}
                sx={modalFieldSx}
              />

              <TextField
                label="Date"
                type="date"
                size="small"
                disabled
                fullWidth
                value={readingDate}
                onChange={(e) => setReadingDate(e.target.value)}
                InputLabelProps={{
                  shrink: true,
                }}
                sx={modalFieldSx}
              />
            </div>

            <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-[0_12px_30px_rgba(15,23,42,0.08)]">
              <table className="w-full table-fixed border-collapse">
                <colgroup>
                  <col className="w-[12%]" />
                  <col className="w-[22%]" />
                  <col className="w-[20%]" />
                  <col className="w-[23%]" />
                  <col className="w-[23%]" />
                </colgroup>

                <thead>
                  <tr className="bg-[#1f3f7a] text-white">
                    <th className="px-4 py-3 text-center text-[13px] font-medium tracking-wide">
                      Unit No.
                    </th>
                    <th className="px-4 py-3 text-center text-[13px] font-medium tracking-wide">
                      Meter No.
                    </th>
                    <th className="px-4 py-3 text-center text-[13px] font-medium tracking-wide">
                      Last Reading
                    </th>
                    <th className="px-4 py-3 text-center text-[13px] font-medium tracking-wide">
                      New Reading
                    </th>
                    <th className="px-4 py-3 text-center text-[13px] font-medium tracking-wide">
                      Consumption (KWH)
                    </th>
                  </tr>
                </thead>

                <tbody>
                  {dailyReadings.map((row, index) => (
                    <tr
                      key={row.unitNo}
                      className="border-b border-slate-200 last:border-b-0 even:bg-slate-50/50"
                    >
                      <td className="border-r border-slate-200 px-3 py-2.5 text-center">
                        <span className="text-sm font-medium text-slate-800">
                          {row.unitNo}
                        </span>
                      </td>

                      <td className="border-r border-slate-200 px-2 py-2">
                        <TextField
                          size="small"
                          fullWidth
                          value={row.meterNo}
                            placeholder="Enter meter no."
                          type="text"
                          onChange={(event) => handleMeterChange(index, event.target.value)}
                          inputProps={{ inputMode: "text" }}
                          sx={modalFieldSx}
                        />
                      </td>

                      <td className="border-r border-slate-200 px-2 py-2">
                        <TextField
                          size="small"
                          fullWidth
                          value={formatWholeNumber(row.previousReading)}
                          disabled
                          sx={modalFieldSx}
                        />
                      </td>

                      <td className="border-r border-slate-200 px-2 py-2">
                        <TextField
                          size="small"
                          fullWidth
                          type="number"
                          value={row.currentReading}
                          placeholder="Enter reading"
                          onChange={(e) =>
                            handleDailyReadingChange(index, e.target.value)
                          }
                          error={Boolean(currentReadingErrors[index])}
                          helperText={currentReadingErrors[index]}
                          inputProps={{
                            min: row.previousReading,
                          }}
                          sx={currentReadingFieldSx}
                        />
                      </td>

                      <td className="px-2 py-2">
                        <TextField
                          size="small"
                          fullWidth
                          value={formatWholeNumber(row.consumption)}
                          disabled
                          sx={modalFieldSx}
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

          </form>
        </CommonManageModal>
      )}

      {modalMode === "edit" && (
        <CommonManageModal
          open={modalOpen}
          onClose={closeModal}
          title="EDIT DTC ENERGY READING - DAILY"
          mode="edit"
          headerIcon={HiOutlinePencilSquare}
          sectionIcon={HiOutlinePencilSquare}
          formSectionTitle="Reading Information"
          formId="dtc-energy-daily-edit-form"
          submitLabel="Save Changes"
          submitIcon={MdOutlineSend}
          submitDisabled={saving}
          submitLoading={saving}
          editWidthClass="w-[min(94vw,820px)]"
          editMaxWidth={820}
          onReset={() => {
            if (!selectedReading) return;
            reset({
              meterNo: selectedReading.meterNo,
              unitNo: selectedReading.unitNo,
              previousReading: selectedReading.previousReading,
              currentReading: selectedReading.currentReading,
              date: selectedReading.date,
              addedBy: selectedReading.addedBy,
              hasPreviousReading: selectedReading.hasPreviousReading,
            });
          }}
        >
          <form
            id="dtc-energy-daily-edit-form"
            className="space-y-3.5"
            onSubmit={handleSubmit(handleAddOrUpdate)}
          >
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              <Controller
                name="addedBy"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label="Name"
                    fullWidth
                    size="small"
                    disabled
                    InputLabelProps={{ shrink: true }}
                    sx={editFieldSx}
                  />
                )}
              />

              <Controller
                name="date"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label="Date"
                   // type="date"
                    fullWidth
                    size="small"
                    disabled
                    value={field.value ? formatDateTime(field.value) : ""}
                    InputLabelProps={{ shrink: true }}
                    sx={editFieldSx}
                  />
                )}
              />
            </div>

            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              <Controller
                name="unitNo"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label="Unit No"
                    fullWidth
                    size="small"
                    disabled
                    InputLabelProps={{ shrink: true }}
                    sx={editFieldSx}
                  />
                )}
              />

              <Controller
                name="meterNo"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label="Meter No"
                    type="text"
                    fullWidth
                    size="small"
                    InputLabelProps={{ shrink: true }}
                   // inputProps={{ inputMode: "text" }}
                    sx={editFieldSx}
                  />
                )}
              />
            </div>

            <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
              <Controller
                name="previousReading"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    value={formatWholeNumber(field.value)}
                    label="Last Reading"
                    type="number"
                    fullWidth
                    size="small"
                    disabled
                    InputLabelProps={{ shrink: true }}
                    sx={editFieldSx}
                  />
                )}
              />

              <Controller
                name="currentReading"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label="New Reading"
                    type="number"
                    fullWidth
                    size="small"
                    InputLabelProps={{ shrink: true }}
                    sx={editFieldSx}
                  />
                )}
              />

              <TextField
                label="Consumption (KWH)"
                value={formatWholeNumber(editConsumption)}
                fullWidth
                size="small"
                disabled
                InputLabelProps={{ shrink: true }}
                sx={editFieldSx}
              />
            </div>

          </form>
        </CommonManageModal>
      )}

      <CommonManageModal
        open={detailOpen}
        onClose={closeDetailModal}
        title="VIEW READING DETAILS"
        mode="view"
        headerIcon={MdOutlineRemoveRedEye}
        sectionIcon={MdOutlineRemoveRedEye}
        viewSectionTitle="Reading Information"
        viewWidthClass="w-[min(94vw,620px)]"
        viewHeightClass="h-auto max-h-[90vh]"
      >
        {selectedReading && (
          <div className="flex flex-col gap-4">
              <DetalisFormatted title="Sr. No" detail={selectedReading.srNo ?? "-"} />
              <DetalisFormatted title="Unit No" detail={selectedReading.unitNo || "-"} />
              <DetalisFormatted title="Meter No" detail={selectedReading.meterNo || "-"} />
              <DetalisFormatted
                title="Last Reading"
                detail={formatWholeNumber(selectedReading.previousReading) || "-"}
              />
              <DetalisFormatted
                title="New Reading"
                detail={formatWholeNumber(selectedReading.currentReading) || "-"}
              />
              <DetalisFormatted
                title="Consumption (KWH)"
                detail={formatWholeNumber(selectedReading.consumption) || "-"}
              />
              <DetalisFormatted title="Added By" detail={selectedReading.addedBy || "-"} />
              <DetalisFormatted
                title="Added At"
                detail={selectedReading.date ? formatDateTime(selectedReading.date) : "-"}

              />
              <DetalisFormatted
                title="Modified By"
                detail={selectedReading.editedBy || "-"}
              />
              <DetalisFormatted
                title="Modified At"
                detail={selectedReading.editedAt ? formatDateTime(selectedReading.editedAt) : "-"}
              />
          </div>
        )}
      </CommonManageModal>
    </div>
  );
};

export default MaintainanceDtcEnergyReadingDaily;
