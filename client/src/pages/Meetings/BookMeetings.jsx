import React, { useEffect, useMemo, useState } from "react";
import {
  Autocomplete,
  Chip,
  CircularProgress,
  InputAdornment,
  LinearProgress,
  MenuItem,
  TextField,
} from "@mui/material";
import PrimaryButton from "../../components/PrimaryButton";
import { Controller, useForm, useWatch } from "react-hook-form";
import { useLocation, useNavigate } from "react-router-dom";
import useAxiosPrivate from "../../hooks/useAxiosPrivate";
import { useMutation, useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import AgTable from "../../components/AgTable";
import useAuth from "../../hooks/useAuth";
import {
  MdDeleteForever,
  MdArrowForward,
  MdCalendarMonth,
  MdEventSeat,
  MdLocationOn,
  MdMeetingRoom,
  MdOutlineBusinessCenter,
  MdOutlineEventNote,
  MdOutlineGroups,
  MdOutlineRemoveRedEye,
} from "react-icons/md";
import MuiModal from "../../components/MuiModal";
import ConfirmationModal from "../../components/ConfirmationModal";
import { queryClient } from "../../main";
import CustomRating from "../../components/CustomRating";
import DetalisFormatted from "../../components/DetalisFormatted";
import MeetingTimeDetails from "../../components/MeetingTimeDetails";
import { formatMeetingDateRange } from "../../utils/formatMeetingDateRange";
import humanDate from "../../utils/humanDateForamt";
import YearWiseTable from "../../components/Tables/YearWiseTable";
import { isAlphanumeric, noOnlyWhitespace } from "../../utils/validators";
import ThreeDotMenu from "../../components/ThreeDotMenu";
import { DatePicker, TimePicker } from "@mui/x-date-pickers";
import dayjs from "dayjs";
import { IoMdClose } from "react-icons/io";
import { LuRotateCcw, LuSend } from "react-icons/lu";
import StatusChip from "../../components/StatusChip";
import { getMeetingDisplayStatus } from "../../utils/meetingStatus";
import PageFrame from "../../components/Pages/PageFrame";
import { FormLayout, FormSection } from "../../components/Forms/FormLayout";

const meetingDetailRowsClass =
  "space-y-3 px-3 py-3 [&>div>span>span:first-child]:!w-[48%] [&>div>span>span:first-child]:shrink-0 [&>div>span>span:last-child]:!pl-5";

const MEETING_STATUS_TABS = [
  { label: "All", value: "all" },
  { label: "Upcoming", value: "upcoming" },
  { label: "Ongoing", value: "ongoing" },
  { label: "Completed", value: "completed" },
  { label: "Cancel", value: "cancel" },
];

const bookingSelectSx = {
  "& .booking-field-icon, & .MuiSelect-icon": {
    color: "#64748b",
    transition: "color 150ms ease",
  },
  "& .MuiOutlinedInput-root": {
    minHeight: 42,
    borderRadius: "10px",
    backgroundColor: "#fff",
    boxShadow: "0 1px 3px rgba(15, 23, 42, 0.06)",
    "& fieldset": { borderColor: "#cbd5e1" },
    "&:hover fieldset": { borderColor: "#0A2472" },
    "&.Mui-focused fieldset": { borderColor: "#0A2472" },
  },
  "& .MuiInputLabel-root.Mui-focused": { color: "#0A2472" },
  "& .MuiOutlinedInput-root.Mui-focused .booking-field-icon, & .MuiOutlinedInput-root.Mui-focused .MuiSelect-icon": {
    color: "#0A2472",
  },
  "&.booking-select-active .MuiInputLabel-root, &.booking-select-active .booking-field-icon, &.booking-select-active .MuiSelect-icon": {
    color: "#0A2472",
  },
};

const BookMeetings = ({
  bookingBasePath = "/app/meetings/book-meeting",
}) => {
  // ------------------------------Initializations ------------------------------------//
  const navigate = useNavigate();
  const locationState = useLocation();
  const axios = useAxiosPrivate();
  const { auth } = useAuth();
  const [selectedUnitId, setSelectedUnitId] = useState("");
  const [selectedMeeting, setSelectedMeeting] = useState(null);
  const [openModal, setOpenModal] = useState(false);
  const [modalMode, setModalMode] = useState("");
  const [meetingToDelete, setMeetingToDelete] = useState(null);
  const [activeStatusTab, setActiveStatusTab] = useState("all");
  const locations = auth.user.company.workLocations;
  const isEmployee = auth.user.company.companyName === "BizNest";
  const company = "6799f0cd6a01edbe1bc3fcea";
  const isBizNest = company === "6799f0cd6a01edbe1bc3fcea";
  const [shouldFetchParticipants, setShouldFetchParticipants] = useState(false);

  // ------------------------------Initializations ------------------------------------//

  // ------------------------------Form Control ------------------------------------//
  const {
    control,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm({
    defaultValues: {
      location: "",
      meetingRoom: "",
    },
  });

  const {
    handleSubmit: reviewForm,
    control: reviewControl,
    formState: { errors: reviewErrors },
    reset: resetReviewForm,
  } = useForm({
    mode: "onChange",
    defaultValues: {
      review: "",
      rating: 0,
    },
  });

  const {
    handleSubmit: handleEditSubmit,
    control: editControl,
    formState: { errors: editingErrors },
    reset: resetEditForm,
  } = useForm({
    mode: "onChange",
    defaultValues: {
      startDate: null,
      endDate: null,
      startTime: null,
      endTime: null,
      participants: [],
    },
  });

  const watchFields = watch();
  const selectedUnit = useWatch({ control, name: "location" });
  // ------------------------------Form Control ------------------------------------//

  // ------------------------------ API Integrations ------------------------------------//
  // Fetch all Meeting Rooms

  const [detailsModal, setDetailsModal] = useState(false);

  const handleViewDetails = (meeting) => {
    setSelectedMeeting(meeting);
    setDetailsModal(true);
    setModalMode("view");
  };

  const handleMeetingDetails = (meeting) => {
    setSelectedMeeting(meeting);
    setOpenModal(true);
    setModalMode("edit");
  };

  const {
    data: allMeetingRooms = [],
    isLoading: meetingRoomsLoading,
    error: meetingRoomsError,
  } = useQuery({
    queryKey: ["meetingRooms"],
    queryFn: async () => {
      const response = await axios.get("/api/meetings/get-rooms");
      return response.data;
    },
  });

  // Filter meeting rooms based on selected location
  const filteredMeetingRooms = selectedUnitId
    ? allMeetingRooms.filter(
      (room) =>
        room.location?.building?._id === selectedUnitId && room.isActive
    )
    : [];

  const groupedRooms = filteredMeetingRooms.reduce((acc, room) => {
    const seatCount = room.seats;
    if (!acc[seatCount]) acc[seatCount] = [];
    acc[seatCount].push(room);
    return acc;
  }, {});

  const { data: employees = [], isLoading: isEmployeesLoading } = useQuery({
    queryKey: ["participants", company],
    queryFn: async () => {
      if (company === "6799f0cd6a01edbe1bc3fcea") {
        const response = await axios.get("/api/users/fetch-users");
        return response.data
          .filter((user) => user._id !== auth.user?._id)
          .filter((u) => u.isActive === true);
      } else {
        const response = await axios.get("/api/sales/co-working-clients");
        const activeClients = response.data.filter((item) => item.isActive);
        const flattened = activeClients.flatMap((client) =>
          client.members.map((member) => ({
            ...member,
            clientName: client.clientName,
          }))
        );
        // Flatten members and inject clientName for context
        return flattened.filter((item) => {
          return item.client?._id === company;
        });
      }
    },
    enabled: shouldFetchParticipants && !!company,
  });

  useEffect(() => {
    setValue("meetingRoom", ""); // Reset meeting room selection
  }, [selectedUnit, setValue]);

  const { data: myMeetings = [], isPending: isMyMeetingsPending } = useQuery({
    queryKey: ["myMeetings"],
    queryFn: async () => {
      try {
        const response = await axios.get("/api/meetings/my-meetings");
        return response.data;
      } catch (error) {
        toast.error(error || "Failed to load your bookings");
      }
    },
  });

  const updateMutation = useMutation({
    mutationFn: async (payload) => {
      const response = await axios.patch(
        "/api/meetings/update-meeting-details",
        payload
      );
      return response.data;
    },
    onSuccess: () => {
      toast.success("Meeting updated");
      queryClient.invalidateQueries(["myMeetings"]);
      setOpenModal(false);
      resetEditForm();
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || "Update failed");
    },
  });

  const { mutate: addReview, isPending: isAddReviewPending } = useMutation({
    mutationKey: ["addReview"],
    mutationFn: async (review) => {
      const response = await axios.post("/api/meetings/create-review", review);
      return response.data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["myMeetings"] });
      toast.success(data.message || "REVIEW added");
    },
    onError: (error) => {
      toast.error(error.message || "Failed to add review");
    },
  });

  const { mutate: deleteMeeting, isPending: isDeletingMeeting } = useMutation({
    mutationFn: async (meetingId) => {
      const response = await axios.delete(
        `/api/meetings/my-meetings/${meetingId}`,
      );
      return response.data;
    },
    onSuccess: (data) => {
      toast.success(data.message);
      setMeetingToDelete(null);
      queryClient.invalidateQueries({ queryKey: ["myMeetings"] });
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || "Unable to delete meeting");
    },
  });

  const submitReview = (data) => {
    addReview({
      meetingId: selectedMeeting.meetingId,
      review: data.review,
      rate: data.rating,
      reviewerEmail: auth.user?.email,
      reviewerName: `${auth.user?.firstName} ${auth.user?.lastName}`,
    });
    setOpenModal(false);
  };

  const handleAddReview = (data) => {
    setSelectedMeeting(data);
    setOpenModal(true);
    setModalMode("review");
  };

  const onEditSubmit = (data) => {
    const payload = {
      meetingId: selectedMeeting.meetingId,
      startDate: data.startTime,
      endDate: data.endTime,
      startTime: data.startTime,
      endTime: data.endTime,
      participants: data.participants,
    };
    updateMutation.mutate(payload);
  };

  const buildings = locations.map((location) => ({
    _id: location._id,
    buildingName: location.buildingName,
  }));

  const myMeetingsColumn = [
    { field: "id", headerName: "Sr No" },
    {
      field: "subject",
      headerName: "Title",
      flex: 2,
      minWidth: 300,
    },
    //{ field: "agenda", headerName: "Agenda", flex: 1 },
    { field: "date", headerName: "Date" },
    { field: "roomName", headerName: "Room Name" },
    { field: "buildingName", headerName: "Building Name" },
    {
      field: "locationDisplay",
      headerName: "Location",
    },
    {
      field: "status",
      headerName: "Status",
      cellRenderer: (params) => (
        <StatusChip status={params?.data?.status || "N/A"} />
      ),
    },
    {
      field: "actions",
      headerName: "Actions",
      pinned: "right",
      width: 120,
      lockPinned: true,
      headerClass: "book-meetings-actions-header",
      cellClass: "book-meetings-actions-cell",
      cellRenderer: (params) => {
        const rawReview = params.data?.reviews;

        const meetingReviews = Array.isArray(rawReview)
          ? rawReview
          : rawReview
            ? [rawReview]
            : [];
        const userName = `${auth.user?.firstName} ${auth.user?.lastName}`;
        const canAddReview =
          meetingReviews.length === 0 &&
          userName === params.data.bookedBy &&
          params.data.status === "Completed";

        return (
          <div className="grid h-full w-full grid-cols-[24px_24px] items-center justify-center gap-2">
            <span
              className="flex h-6 w-6 cursor-pointer items-center justify-center text-subtitle"
              onClick={() => handleViewDetails(params.data)}
            >
              <MdOutlineRemoveRedEye />
            </span>
            {params.data.status === "Upcoming" ? (
              <button
                type="button"
                aria-label="Permanently delete meeting"
                title="Delete meeting"
                disabled={isDeletingMeeting}
                onClick={() => setMeetingToDelete(params.data)}
                className="flex h-6 w-6 items-center justify-center text-red-600 disabled:cursor-not-allowed disabled:text-gray-400"
              >
                <MdDeleteForever size={20} />
              </button>
            ) : canAddReview ? (
              <span className="flex h-6 w-6 items-center justify-center">
                <ThreeDotMenu
                  rowId={params.data.meetingId}
                  menuItems={[
                    {
                      label: "Add Review",
                      onClick: () => handleAddReview(params.data),
                    },
                  ]}
                />
              </span>
            ) : (
              <span className="h-6 w-6" aria-hidden="true" />
            )}
          </div>
        );
      },
    },
  ];

  const myMeetingRows = useMemo(() => {
    const sortedMeetings = [...myMeetings]
      .sort((a, b) => new Date(b.date) - new Date(a.date))
      .map((meeting) => ({
        ...meeting,
        meetingId: meeting._id,
        bookedBy: meeting.bookedBy,
        agenda: meeting.agenda,
        date: meeting.date,
        roomName: meeting.roomName,
        buildingName: meeting.location?.building?.buildingName,
        status: getMeetingDisplayStatus(meeting),
        review: meeting.reviews?.review,
        reply: meeting.reviews?.reply?.text,
        locationDisplay: meeting.location
          ? `${meeting.location?.unitName} - ${meeting.location.unitNo}`
          : "-",
      }));

    const selectedStatus =
      activeStatusTab === "cancel" ? "cancelled" : activeStatusTab;
    const filteredMeetings =
      activeStatusTab === "all"
        ? sortedMeetings
        : sortedMeetings.filter(
            (meeting) => meeting.status?.trim().toLowerCase() === selectedStatus,
          );

    return filteredMeetings.map((meeting, index) => ({
      ...meeting,
      id: index + 1,
    }));
  }, [activeStatusTab, myMeetings]);
  // ------------------------------ API Integrations ------------------------------------//

  // ------------------------------ Form Handling ------------------------------------//
  const onSubmit = (data) => {
    const selectedLocation = allMeetingRooms.find(
      (location) => location.location?.building?._id === data.location
    );
    const selectedRoom = allMeetingRooms.find(
      (room) => room._id === data.meetingRoom
    );

    const selectedLocationName =
      selectedLocation.location?.building?.buildingName;
    const selectedRoomName = selectedRoom.name;
    const selectedLocationId = selectedLocation.location?.building?._id;
    const selectedRoomId = selectedRoom._id;
    navigate(
      `${bookingBasePath}/schedule-meeting?location=${selectedLocationName}&meetingRoom=${selectedRoomName}`,
      {
        state: {
          meetingRoomId: selectedRoomId,
          perHourCredit: selectedRoom?.perHourCredit,
          perHourPrice: selectedRoom?.perHourPrice,
          seats: selectedRoom?.seats,
          repeatMeetingClient: locationState.state?.repeatMeetingClient,
        },
      }
    );
  };
  // ------------------------------ Form Handling ------------------------------------//

  return (
    <div className="p-4">
      <PageFrame className="flex flex-col gap-4">
      <section className="rounded-2xl border border-slate-200 bg-white px-5 py-6 text-center shadow-[0_2px_10px_rgba(15,23,42,0.06)] sm:px-8">
        <div className="mx-auto mb-2 flex h-11 w-11 items-center justify-center rounded-xl bg-[#0A2472] text-white shadow-md shadow-[#0A2472]/20">
          <MdCalendarMonth size={23} aria-hidden="true" />
        </div>
        <h2 className="font-pregular text-title text-primary">
          Book A Meeting
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Choose a location and room to schedule your meeting.
        </p>
        <form
          onSubmit={handleSubmit(onSubmit)}
          className="mx-auto mt-5 flex max-w-5xl flex-col items-center"
        >
          <div className="grid w-full grid-cols-1 gap-4 md:grid-cols-2">
            {/* Location Dropdown */}
            <Controller
              name="location"
              control={control}
              rules={{ required: "Please select a Location" }}
              render={({ field }) => {
                return (
                  <TextField
                    {...field}
                    label="Select Location"
                    fullWidth
                    select
                    size="small"
                    className={field.value ? "booking-select-active" : ""}
                    sx={bookingSelectSx}
                    error={!!errors.location}
                    helperText={errors.location?.message}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <MdLocationOn className="booking-field-icon" size={18} />
                        </InputAdornment>
                      ),
                    }}
                    onChange={(e) => {
                      const locationId = e.target.value;
                      field.onChange(e.target.value);

                      const selectedLocation = buildings.find(
                        (building) => building?._id === locationId
                      );
                      setSelectedUnitId(selectedLocation?._id || "");
                    }}
                  >
                    <MenuItem value="" disabled>
                      {" "}
                      Select Location
                    </MenuItem>
                    {buildings.map((building) => (
                      <MenuItem key={building?._id} value={building?._id}>
                        {building?.buildingName}
                      </MenuItem>
                    ))}
                  </TextField>
                );
              }}
            />
            <Controller
              name="meetingRoom"
              control={control}
              rules={{ required: "Select a Meeting Room" }}
              render={({ field }) => (
                <TextField
                  {...field}
                  label="Select Meeting Room"
                  fullWidth
                  size="small"
                  select
                  className={field.value ? "booking-select-active" : ""}
                  sx={bookingSelectSx}
                  disabled={!watchFields.location}
                  error={!!errors.meetingRoom}
                  helperText={errors.meetingRoom?.message}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <MdMeetingRoom className="booking-field-icon" size={18} />
                      </InputAdornment>
                    ),
                  }}
                >
                  <MenuItem value="" disabled>
                    Select Room
                  </MenuItem>

                  {[...filteredMeetingRooms]
                    .sort((a, b) => a.seats - b.seats)
                    .map((room) => (
                      <MenuItem key={room._id} value={room._id}>
                        <div className="flex  items-center gap-2 w-80">
                          <div className="flex text-content gap-1 items-center  rounded-full ">
                            <span>{String(room.seats).padStart(2, "0")}</span>
                            Seater
                          </div>
                          <div>
                            <span>{room.location?.unitNo}</span>
                          </div>
                          -
                          <div className="flex items-center w-fit justify-between">
                            <span className="uppercase">{room.name}</span>
                          </div>
                          {/* <div>
                            <div
                              className={` w-2 h-2 rounded-full  ${room.status === "Available"
                                ? "bg-green-400"
                                : "bg-red-600"
                                }`}></div>
                          </div> */}
                        </div>
                      </MenuItem>
                    ))}
                </TextField>
              )}
            />
          </div>
          <PrimaryButton
            title="Next"
            type="submit"
            icon={MdArrowForward}
            iconPosition="end"
            externalStyles="mt-5 w-40 !bg-primary"
          />
        </form>
      </section>

      <div>
          <div>
            <YearWiseTable
              tableTitle={"My Meetings"}
              dateColumn={"date"}
              loading={isMyMeetingsPending}
              // data={[
              //   ...myMeetings.map((meeting, index) => ({
              //     ...meeting,
              //     id: index + 1,
              //     meetingId: meeting._id,
              //     bookedBy: meeting.bookedBy,
              //     agenda: meeting.agenda,
              //     date: meeting.date,
              //     roomName: meeting.roomName,
              //     reviews: meeting.reviews,
              //     location: meeting.location
              //       ? `${meeting.location?.unitName} - ${meeting.location.unitNo}`
              //       : "N/A",
              //   })),
              // ]}
              data={myMeetingRows}
              columns={myMeetingsColumn}
              search
              toolbarTabs={MEETING_STATUS_TABS}
              activeToolbarTab={activeStatusTab}
              onToolbarTabChange={setActiveStatusTab}
              showMeetingUtilityActions
              exportAllColumns
              taskExportDateTimeFormatting
              containerClassName="meeting-table-card meeting-reports-table book-meetings-table"
              rowHeight={46}
            />
          </div>
      </div>
      </PageFrame>

      {modalMode === "edit" && (
        <MuiModal
          title="Update Meeting"
          open={openModal}
          onClose={() => setOpenModal(false)}
        >
          <form
            onSubmit={handleEditSubmit(onEditSubmit)}
            className="grid grid-cols-2 gap-4"
          >
            <Controller
              name="startDate"
              control={control}
              render={({ field }) => (
                <DatePicker
                  {...field}
                  label={"Select Start Date"}
                  format="DD-MM-YYYY"
                  slotProps={{ textField: { size: "small" } }}
                  value={field.value ? dayjs(field.value) : null}
                  onChange={(date) => {
                    field.onChange(date ? date.toISOString() : null);
                  }}
                />
              )}
            />
            <Controller
              name="endDate"
              control={control}
              render={({ field }) => (
                <DatePicker
                  {...field}
                  label={"Select End Date"}
                  format="DD-MM-YYYY"
                  slotProps={{ textField: { size: "small" } }}
                  value={field.value ? dayjs(field.value) : null}
                  onChange={(date) => {
                    field.onChange(date ? date.toISOString() : null);
                  }}
                />
              )}
            />

            <Controller
              name="startTime"
              control={editControl}
              rules={{
                required: "Start time is required",
              }}
              render={({ field }) => (
                <TimePicker
                  {...field}
                  label="Select Start Time"
                  slotProps={{
                    textField: {
                      size: "small",
                      error: !!editingErrors.startTime,
                      helperText: editingErrors.startTime?.message,
                    },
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
                  label="Select End Time"
                  slotProps={{
                    textField: {
                      size: "small",
                      error: !!editingErrors.endTime,
                      helperText: editingErrors?.endTime?.message,
                    },
                  }}
                />
              )}
            />

            <Controller
              name="participants"
              control={control}
              render={({ field }) => (
                <Autocomplete
                  multiple
                  options={employees}
                  getOptionLabel={(user) =>
                    isBizNest
                      ? `${user.firstName ?? ""} ${user.lastName ?? ""}`
                      : `${user.employeeName ?? ""} (${user.clientName ?? ""})`
                  }
                  onFocus={() => setShouldFetchParticipants(true)}
                  onChange={(_, newValue) =>
                    field.onChange(newValue.map((user) => user._id))
                  }
                  renderTags={(selected, getTagProps) =>
                    selected.map((user, index) => (
                      <Chip
                        key={user._id}
                        label={
                          isBizNest
                            ? `${user.firstName ?? ""} ${user.lastName ?? ""}`
                            : `${user.employeeName ?? ""} (${user.clientName ?? ""
                            })`
                        }
                        {...getTagProps({ index })}
                        deleteIcon={<IoMdClose />}
                      />
                    ))
                  }
                  renderInput={(params) => (
                    <TextField
                      {...params}
                      label="Select Participants"
                      size="small"
                      fullWidth
                    />
                  )}
                />
              )}
            />

            <PrimaryButton
              title="Update Meeting"
              type="submit"
              isLoading={updateMutation.isLoading}
              externalStyles={"col-span-2"}
            />
          </form>
        </MuiModal>
      )}
      <ConfirmationModal
        open={Boolean(meetingToDelete)}
        onClose={() => setMeetingToDelete(null)}
        onConfirm={() => deleteMeeting(meetingToDelete?.meetingId)}
        title="Delete Meeting"
        message="Are you sure you want to delete this meeting?"
        isLoading={isDeletingMeeting}
      />
      {modalMode === "review" && (
        <MuiModal
          open={openModal}
          onClose={() => setOpenModal(false)}
          hideHeader
          widthClass="w-[min(94vw,780px)]"
        >
          <div className="relative [&_.shared-form-page]:!p-0 [&_.shared-form-frame]:!rounded-none [&_.shared-form-frame]:!border-0 [&_.shared-form-frame]:!p-0">
            <div
              aria-hidden="true"
              className="absolute -left-4 -right-4 -top-4 h-1 bg-[#1E3D73]"
            />
            <button
              type="button"
              aria-label="Close add review form"
              onClick={() => setOpenModal(false)}
              className="absolute right-0 top-2 z-30 rounded-md p-1 text-[#7b8794] transition-colors duration-150 hover:bg-[#fee2e2] hover:text-[#dc2626]"
            >
              <IoMdClose size={19} />
            </button>
            <FormLayout
              title="Add Review"
              icon={MdOutlineEventNote}
              onSubmit={reviewForm(submitReview)}
              actions={
                <div className="shared-form-actions">
                  <button
                    type="button"
                    className="shared-form-action-button shared-form-reset-button"
                    onClick={() => resetReviewForm({ review: "", rating: 0 })}
                  >
                    <LuRotateCcw aria-hidden="true" />
                    <span>Reset</span>
                  </button>
                  <div className="shared-form-primary-actions">
                    <PrimaryButton
                      title="Submit"
                      type="submit"
                      icon={LuSend}
                      isLoading={isAddReviewPending}
                      disabled={isAddReviewPending}
                    />
                  </div>
                </div>
              }
            >
              <FormSection
                title="Review Details"
                icon={MdOutlineEventNote}
                fullWidth
              >
                <div className="flex flex-col gap-2">
                  <span className="text-content">
                    How was your meeting room experience?
                  </span>
                  <div className="flex items-center gap-4">
                    <Controller
                      name="rating"
                      control={reviewControl}
                      rules={{ required: "Rating is required" }}
                      render={({ field }) => <CustomRating {...field} />}
                    />
                    {reviewErrors.rating && (
                      <span className="text-small text-red-600">
                        {reviewErrors.rating.message}
                      </span>
                    )}
                  </div>
                </div>
                <Controller
                  name="review"
                  control={reviewControl}
                  rules={{
                    required: "Review is required",
                    validate: {
                      noOnlyWhitespace,
                      isAlphanumeric,
                    },
                  }}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      label="Review"
                      size="small"
                      fullWidth
                      multiline
                      rows={4}
                      error={!!reviewErrors.review}
                      helperText={reviewErrors.review?.message}
                    />
                  )}
                />
              </FormSection>
            </FormLayout>
          </div>
        </MuiModal>
      )}
      {modalMode === "view" && (
        <MuiModal
          open={detailsModal}
          onClose={() => setDetailsModal(false)}
          hideHeader
          widthClass="w-[min(94vw,650px)]"
          contentClassName="flex min-h-0 flex-auto flex-col overflow-hidden p-0"
        >
          {selectedMeeting ? (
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
              <div className="grid min-h-0 w-full flex-auto auto-rows-max grid-cols-1 content-start gap-3 overflow-y-auto p-4">
              <section className="overflow-hidden rounded-xl border border-[#cbd3dd] bg-white shadow-sm">
                <div className="flex items-center gap-2 border-b border-[#cbd3dd] bg-[#e8ebef] px-4 py-3">
                  <MdOutlineEventNote
                    aria-hidden="true"
                    className="text-[#1E3D73]"
                    size={20}
                  />
                  <h3 className="text-[1.125rem] font-pmedium leading-7 text-black">
                    Basic Information
                  </h3>
                </div>
                <div className={meetingDetailRowsClass}>
                  <DetalisFormatted
                    title="Title"
                    detail={selectedMeeting?.subject || "N/A"}
                  />
                  <DetalisFormatted
                    title="Agenda"
                    detail={selectedMeeting?.agenda || "N/A"}
                  />
                  <DetalisFormatted
                    title="Type"
                    detail={selectedMeeting?.meetingType || "N/A"}
                  />
                  <DetalisFormatted
                    title="Date"
                    detail={formatMeetingDateRange(selectedMeeting)}
                  />
                  <MeetingTimeDetails
                    startTime={selectedMeeting?.startTime}
                    endTime={selectedMeeting?.endTime}
                    extendTime={selectedMeeting?.extendTime}
                    duration={selectedMeeting?.duration || "N/A"}
                  />
                  <DetalisFormatted
                    title="Status"
                    detail={getMeetingDisplayStatus(selectedMeeting)}
                  />
                  <DetalisFormatted
                    title="Company"
                    detail={selectedMeeting?.client || "N/A"}
                  />
                </div>
              </section>

              <section className="overflow-hidden rounded-xl border border-[#cbd3dd] bg-white shadow-sm">
                <div className="flex items-center gap-2 border-b border-[#cbd3dd] bg-[#e8ebef] px-4 py-3">
                  <MdOutlineGroups
                    aria-hidden="true"
                    className="text-[#1E3D73]"
                    size={20}
                  />
                  <h3 className="text-[1.125rem] font-pmedium leading-7 text-black">
                    People Involved
                  </h3>
                </div>
                <div className={meetingDetailRowsClass}>
                  <DetalisFormatted
                    title="Booked By"
                    detail={selectedMeeting?.bookedBy || "N/A"}
                  />
                  <DetalisFormatted
                    title="Participants"
                    detail={
                      selectedMeeting?.participants?.length
                        ? selectedMeeting.participants
                            .map((participant) =>
                              participant?.firstName
                                ? [participant.firstName, participant.lastName]
                                    .filter(Boolean)
                                    .join(" ")
                                : participant?.employeeName ||
                                  participant?.name ||
                                  participant?.email ||
                                  "N/A",
                            )
                            .join(", ")
                        : "N/A"
                    }
                  />
                  <DetalisFormatted
                    title="Receptionist"
                    detail={selectedMeeting?.receptionist || "N/A"}
                  />
                </div>
              </section>

              <section className="overflow-hidden rounded-xl border border-[#cbd3dd] bg-white shadow-sm">
                <div className="flex items-center gap-2 border-b border-[#cbd3dd] bg-[#e8ebef] px-4 py-3">
                  <MdOutlineBusinessCenter
                    aria-hidden="true"
                    className="text-[#1E3D73]"
                    size={20}
                  />
                  <h3 className="text-[1.125rem] font-pmedium leading-7 text-black">
                    Venue Details
                  </h3>
                </div>
                <div className={meetingDetailRowsClass}>
                  <DetalisFormatted
                    title="Room"
                    detail={selectedMeeting?.roomName || "N/A"}
                  />
                  <DetalisFormatted
                    title="Location"
                    detail={
                      selectedMeeting?.location
                        ? `${selectedMeeting.location?.unitNo || "N/A"} (${selectedMeeting.location?.unitName || "N/A"})`
                        : "N/A"
                    }
                  />
                  <DetalisFormatted
                    title="Building"
                    detail={
                      selectedMeeting?.location?.building?.buildingName ||
                      selectedMeeting?.buildingName ||
                      "N/A"
                    }
                  />
                  <DetalisFormatted
                    title="Housekeeping Status"
                    detail={selectedMeeting?.housekeepingStatus || "N/A"}
                  />
                </div>
              </section>

              <section className="overflow-hidden rounded-xl border border-[#cbd3dd] bg-white shadow-sm">
                <div className="flex items-center gap-2 border-b border-[#cbd3dd] bg-[#e8ebef] px-4 py-3">
                  <MdOutlineEventNote
                    aria-hidden="true"
                    className="text-[#1E3D73]"
                    size={20}
                  />
                  <h3 className="text-[1.125rem] font-pmedium leading-7 text-black">
                    Feedback
                  </h3>
                </div>
                <div className={meetingDetailRowsClass}>
                  <DetalisFormatted
                    title="Review"
                    detail={selectedMeeting?.review || "N/A"}
                  />
                  <DetalisFormatted
                    title="Reply"
                    detail={selectedMeeting?.reply || "N/A"}
                  />
                </div>
              </section>
              </div>
            </div>
          ) : (
            <CircularProgress />
          )}
        </MuiModal>
      )}
    </div>
  );
};

export default BookMeetings;
