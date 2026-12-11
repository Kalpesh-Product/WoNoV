import React, { useState, useEffect, useMemo } from "react";
import { IoMdClose } from "react-icons/io";
import {
  MdOutlineEventNote,
  MdOutlineMeetingRoom,
  MdOutlineRemoveRedEye,
} from "react-icons/md";
import PrimaryButton from "../../components/PrimaryButton";
import {
  Card,
  CardContent,
  CardMedia,
  CircularProgress,
  Skeleton,
  FormControl,
  InputAdornment,
  InputLabel,
  MenuItem,
  Select,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
} from "@mui/material";
import { FiMonitor, FiSun, FiWifi } from "react-icons/fi";
import { MdChevronLeft, MdChevronRight } from "react-icons/md";
import {
  Add,
  EditOutlined,
  GridView,
  GroupsOutlined,
  Search,
  ViewList,
} from "@mui/icons-material";
import MuiModal from "../../components/MuiModal";
import { Controller, useForm } from "react-hook-form";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import useAxiosPrivate from "../../hooks/useAxiosPrivate";
import { toast } from "sonner";
import useAuth from "../../hooks/useAuth";
import { isAlphanumeric, noOnlyWhitespace } from "../../utils/validators";
import UploadMultipleFilesInput from "../../components/UploadMultipleFilesInput";
import WidgetSection from "../../components/WidgetSection";
import { FormLayout, FormSection } from "../../components/Forms/FormLayout";
import { LuRotateCcw, LuSave, LuSend } from "react-icons/lu";

const calculateGstBreakdown = (price) => {
  if (price === "" || price === null || price === undefined) {
    return { gstAmount: "", totalWithGst: "" };
  }

  const basePrice = Number(price);
  if (!Number.isFinite(basePrice)) {
    return { gstAmount: "", totalWithGst: "" };
  }

  const gstAmount = Number((basePrice * 0.18).toFixed(2));
  const totalWithGst = Number((basePrice + gstAmount).toFixed(2));

  return { gstAmount, totalWithGst };
};

const getExistingRoomImages = (room) => {
  if (Array.isArray(room?.images) && room.images.length > 0) {
    return room.images;
  }
  return room?.image?.url ? [room.image] : [];
};

const ROOM_IMAGE_PLACEHOLDER = "https://via.placeholder.com/350";

const RoomImageCarousel = ({ room, compact = false, onView }) => {
  const images = getExistingRoomImages(room).filter((image) => image?.url);
  const [activeImage, setActiveImage] = useState(0);

  useEffect(() => {
    if (activeImage >= images.length) setActiveImage(0);
  }, [activeImage, images.length]);

  const showPreviousImage = () => {
    setActiveImage((current) =>
      current === 0 ? images.length - 1 : current - 1,
    );
  };

  const showNextImage = () => {
    setActiveImage((current) => (current + 1) % images.length);
  };

  return (
    <div className={`group relative w-full ${compact ? "shrink-0 md:w-56" : ""}`}>
      <CardMedia
        component="img"
        sx={{ height: "270px", width: "100%" }}
        image={images[activeImage]?.url || ROOM_IMAGE_PLACEHOLDER}
        alt={`${room.name} - image ${activeImage + 1}`}
        className="object-cover"
      />

      {onView && (
        <button
          type="button"
          onClick={onView}
          className="absolute right-3 top-3 rounded-full bg-white/90 p-2 text-primary opacity-100 shadow-sm transition hover:bg-white md:opacity-0 md:group-hover:opacity-100"
          title="View Room"
          aria-label={`View ${room.name} details`}
        >
          <MdOutlineRemoveRedEye size={18} />
        </button>
      )}

      {images.length > 1 && (
        <>
          <button
            type="button"
            onClick={showPreviousImage}
            aria-label={`Show previous image for ${room.name}`}
            className="absolute left-0 top-1/2 flex h-10 w-8 -translate-y-1/2 items-center justify-center text-3xl text-black transition hover:scale-110"
          >
            <MdChevronLeft />
          </button>
          <button
            type="button"
            onClick={showNextImage}
            aria-label={`Show next image for ${room.name}`}
            className="absolute right-0 top-1/2 flex h-10 w-8 -translate-y-1/2 items-center justify-center text-3xl text-black transition hover:scale-110"
          >
            <MdChevronRight />
          </button>
          <span className="absolute bottom-3 right-3 rounded-full bg-slate-900/70 px-2.5 py-1 text-xs font-semibold text-white">
            {activeImage + 1}/{images.length}
          </span>
        </>
      )}
    </div>
  );
};

const MeetingSettings = () => {
  const axios = useAxiosPrivate();
  const { auth } = useAuth();
  const queryClient = useQueryClient(); // React Query client to refetch rooms
  const [openModal, setOpenModal] = useState(false);
  const [openViewModal, setOpenViewModal] = useState(false);
  const [viewRoom, setViewRoom] = useState(null);
  const [roomSearch, setRoomSearch] = useState("");
  const [roomStatusFilter, setRoomStatusFilter] = useState("all");
  const [roomView, setRoomView] = useState("grid");
  const isTechDepartment = auth?.user?.departments?.some(
    (dept) => dept?.name?.trim().toLowerCase() === "tech",
  );
  const {
    control,
    reset,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm({
    mode: "onChange",
    defaultValues: {
      roomName: "",
      seats: 0,
      perHourCredit: "",
      description: "",
      location: "",
      unit: "",
      isActive: "true",
      roomImages: [],
      perHourPrice: "",
      perHourGstPrice: "",
    },
  });
  const watchLocation = watch("location"); // 👈 Add this
  const perHourPrice = watch("perHourPrice");
  const gstBreakdown = calculateGstBreakdown(perHourPrice);

  const [openEditModal, setOpenEditModal] = useState(false);
  const [selectedRoom, setSelectedRoom] = useState(null);
  const {
    control: editControl,
    handleSubmit: handleEditSubmit,
    reset: resetEditForm,
    watch: editWatch,
    formState: { errors: editErrors },
  } = useForm({
    mode: "onChange",
    defaultValues: {
      roomName: "",
      seats: 0,
      perHourCredit: "",
      description: "",
      location: selectedRoom?.location?.building?._id,
      unit: "",
      isActive: "true",
      roomImages: [],
      perHourPrice: "",
      perHourGstPrice: "",
    },
  });
  const editLocation = editWatch("location");
  const editPerHourPrice = editWatch("perHourPrice");
  const editGstBreakdown = calculateGstBreakdown(editPerHourPrice);

  const handleOpenViewModal = (room) => {
    setViewRoom(room);
    setOpenViewModal(true);
  };

  const handleCloseViewModal = () => {
    setOpenViewModal(false);
    setViewRoom(null);
  };

  useEffect(() => {
    if (selectedRoom) {
      resetEditForm({
        roomName: selectedRoom.name ?? "",
        seats: selectedRoom.seats ?? "",
        perHourCredit: selectedRoom.perHourCredit ?? "",
        description: selectedRoom.description ?? "",
        location: selectedRoom.location?.building?._id ?? "",
        unit: selectedRoom.location?._id ?? "",
        isActive: String(selectedRoom.isActive ?? true),
        roomImages: getExistingRoomImages(selectedRoom),
        perHourPrice: selectedRoom.perHourPrice ?? "",
        perHourGstPrice: selectedRoom.perHourGstPrice ?? "",
      });
    }
  }, [selectedRoom, resetEditForm]);

  const handleOpenEditModal = (room) => {
    setSelectedRoom(room);
    resetEditForm({
      roomName: room.name,
      seats: room.seats,
      perHourCredit: room.perHourCredit ?? "",
      description: room.description,
      location: room.location,
      unit: room.location?._id ?? "",
      roomImages: getExistingRoomImages(room),
      isActive: String(room.isActive ?? true),
      perHourPrice: room.perHourPrice ?? "",
      perHourGstPrice: room.perHourGstPrice ?? "",
    });
    setOpenEditModal(true);
  };

  const handleCloseEditModal = () => {
    setOpenEditModal(false);
    setSelectedRoom(null);
    resetEditForm();
  };

  const handleResetEditForm = () => {
    if (!selectedRoom) {
      resetEditForm();
      return;
    }

    resetEditForm({
      roomName: selectedRoom.name ?? "",
      seats: selectedRoom.seats ?? 0,
      perHourCredit: selectedRoom.perHourCredit ?? "",
      description: selectedRoom.description ?? "",
      location: selectedRoom.location?.building?._id ?? "",
      unit: selectedRoom.location?._id ?? "",
      isActive: String(selectedRoom.isActive ?? true),
      roomImages: getExistingRoomImages(selectedRoom),
      perHourPrice: selectedRoom.perHourPrice ?? "",
      perHourGstPrice: selectedRoom.perHourGstPrice ?? "",
    });
  };

  const editRoomMutation = useMutation({
    mutationFn: async ({ id, formData }) => {
      const response = await axios.patch(
        `/api/meetings/update-room/${id}`,
        formData,
        {
          headers: { "Content-Type": "multipart/form-data" },
        },
      );
      return response.data;
    },
    onSuccess: () => {
      toast.success("Room updated successfully!");
      queryClient.invalidateQueries({ queryKey: ["meetingRooms"] });
      handleCloseEditModal();
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || "Failed to update room.");
    },
  });

  const onEditSubmit = async (data) => {
    const { totalWithGst } = calculateGstBreakdown(data.perHourPrice);
    const formData = new FormData();
    formData.append("name", data.roomName);
    formData.append("seats", data.seats);
    formData.append("perHourCredit", data.perHourCredit);
    formData.append("description", data.description);
    formData.append("location", data.unit);
    formData.append("perHourPrice", data.perHourPrice);
    formData.append("perHourGstPrice", totalWithGst);
    formData.append("isActive", data.isActive === "true");
    const roomImages = Array.isArray(data.roomImages) ? data.roomImages : [];
    const retainedRoomImages = roomImages.filter(
      (image) => !(image instanceof File),
    );
    formData.append("retainedRoomImages", JSON.stringify(retainedRoomImages));
    roomImages
      .filter((image) => image instanceof File)
      .forEach((image) => formData.append("rooms", image));

    editRoomMutation.mutate({ id: selectedRoom._id, formData });
  };

  // Fetch Meeting Rooms from API
  const { data: meetingRooms = [], isPending: isMeetingRoomsLoading } =
    useQuery({
      queryKey: ["meetingRooms"],
      queryFn: async () => {
        try {
          const response = await axios.get("/api/meetings/get-rooms");
          return response.data;
        } catch (error) {
          throw new Error(error.response.data.message);
        }
      },
    });

  const { data: unitsData = [], isPending: isUnitsPending } = useQuery({
    queryKey: ["unitsData"],
    queryFn: async () => {
      try {
        const response = await axios.get("/api/company/fetch-units");
        return response.data;
      } catch (error) {
        console.error("Error fetching clients data:", error);
      }
    },
  });

  const visibleMeetingRooms = useMemo(() => {
    const search = roomSearch.trim().toLowerCase();
    return meetingRooms.filter((room) => {
        const matchesSearch = !search || [
          room.name,
          room.location?.building?.buildingName,
          room.location?.unitNo,
          room.location?.unitName,
        ].some((value) => value?.toString().toLowerCase().includes(search));
        const matchesStatus =
          roomStatusFilter === "all" ||
          (roomStatusFilter === "active" ? room.isActive : !room.isActive);
        return matchesSearch && matchesStatus;
      });
  }, [meetingRooms, roomSearch, roomStatusFilter]);

  // Mutation for creating a room
  const createRoomMutation = useMutation({
    mutationFn: async (formData) => {
      return axios.post("/api/meetings/create-room", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
    },
    onSuccess: () => {
      toast.success("Room added successfully!");
      queryClient.invalidateQueries(["meetingRooms"]); // Refresh the room list
      handleCloseModal();
      reset(); // Reset form fields
    },
  });

  // Handle form submission
  // Handle form submission
  const onSubmit = async (data) => {
    const { totalWithGst } = calculateGstBreakdown(data.perHourPrice);
    const formData = new FormData();
    formData.append("name", data.roomName);
    formData.append("seats", data.seats);
    formData.append("perHourCredit", data.perHourCredit);
    formData.append("description", data.description);
    formData.append("location", data.unit); // ✅ Use unit as location like Edit form
    formData.append("perHourPrice", data.perHourPrice);
    formData.append("perHourGstPrice", totalWithGst);
    formData.append("isActive", data.isActive === "true");
    (data.roomImages || []).forEach((image) => formData.append("rooms", image));

    createRoomMutation.mutate(formData);
  };

  const handleOpenModal = () => {
    setOpenModal(true);
  };

  const handleCloseModal = () => {
    setOpenModal(false);
    reset();
  };

  return (
    <div className="p-4 flex flex-col gap-4 font-pregular text-primary">
      <WidgetSection
        layout={1}
        border
        autoHeight
        titleClassName="!w-auto !text-left"
        headerContentClassName="!flex-row !items-center !gap-4"
        title={
          <span className="flex items-center gap-3 text-left">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-blue-100 text-primary">
              <GroupsOutlined sx={{ fontSize: 28 }} />
            </span>
            <span className="flex flex-col gap-0.5">
              <span className="text-[1.5rem] font-pmedium leading-[3rem] text-primary">
                Meeting Rooms
              </span>
            </span>
          </span>
        }
        headerRightContent={
          <PrimaryButton
            title="Add New Room"
            icon={Add}
            handleSubmit={handleOpenModal}
            fontSize="text-content leading-5 font-pregular"
            padding="px-5 py-2.5"
            className="!min-h-[42px] !rounded-[10px] !bg-primary"
          />
        }
      >
        <div className="flex flex-col gap-4">
          <div className="flex w-full flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
            <TextField
              value={roomSearch}
              onChange={(event) => setRoomSearch(event.target.value)}
              placeholder="Search Meeting Rooms"
              size="small"
              className="mr-auto min-w-[220px] flex-none"
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Search sx={{ color: "#334e75" }} />
                  </InputAdornment>
                ),
              }}
              sx={{
                width: 280,
                maxWidth: "100%",
                "& .MuiOutlinedInput-root": {
                  minHeight: 40,
                  borderRadius: "12px",
                  bgcolor: "#fff",
                  boxShadow: "0 1px 3px rgba(15, 23, 42, 0.08)",
                  fontFamily: "Poppins-Regular, sans-serif",
                  "& fieldset": { borderColor: "#e2e8f0" },
                  "&:hover fieldset": { borderColor: "#cbd5e1" },
                  "&.Mui-focused fieldset": { borderColor: "#0A2472" },
                },
                "& .MuiInputBase-input": { fontFamily: "Poppins-Regular, sans-serif" },
              }}
            />
            <div className="flex items-center gap-3">
            <FormControl size="small" sx={{ minWidth: 132 }}>
              <Select
                value={roomStatusFilter}
                onChange={(event) => setRoomStatusFilter(event.target.value)}
                renderValue={() => (
                  <span className="flex items-center gap-2 font-pregular text-primary">
                    {roomStatusFilter === "all"
                      ? "All Rooms"
                      : roomStatusFilter === "active"
                        ? "Active"
                        : "Inactive"}
                  </span>
                )}
                sx={{
                  borderRadius: "12px",
                  bgcolor: "#fff",
                  height: 40,
                  boxShadow: "0 1px 3px rgba(15, 23, 42, 0.08)",
                  fontFamily: "Poppins-Regular, sans-serif",
                  color: "#1E3D73",
                  "& .MuiOutlinedInput-notchedOutline": { borderColor: "#e2e8f0" },
                  "&:hover .MuiOutlinedInput-notchedOutline": { borderColor: "#cbd5e1" },
                  "&.Mui-focused .MuiOutlinedInput-notchedOutline": { borderColor: "#0A2472" },
                }}
              >
                <MenuItem className="font-pregular text-primary" value="all">All rooms</MenuItem>
                <MenuItem className="font-pregular text-primary" value="active">Active</MenuItem>
                <MenuItem className="font-pregular text-primary" value="inactive">Inactive</MenuItem>
              </Select>
            </FormControl>
            <ToggleButtonGroup
              exclusive
              size="small"
              value={roomView}
              onChange={(_, value) => value && setRoomView(value)}
              aria-label="Room view"
              sx={{
                ml: 0,
                "& .MuiToggleButton-root": {
                  width: 42,
                  height: 40,
                  borderColor: "#dbe3ef",
                  color: "#1E3D73",
                  borderRadius: "10px !important",
                  mx: 0.35,
                },
                "& .Mui-selected": {
                  bgcolor: "#e8f1ff !important",
                  color: "#1E3D73 !important",
                  borderColor: "#93baff",
                },
              }}
            >
              <ToggleButton value="grid" aria-label="Grid view">
                <GridView fontSize="small" />
              </ToggleButton>
              <ToggleButton value="list" aria-label="List view">
                <ViewList fontSize="small" />
              </ToggleButton>
            </ToggleButtonGroup>
            </div>
          </div>

          <div
            className={`grid gap-4 ${
              roomView === "grid"
                ? "grid-cols-1 sm:grid-cols-2 xl:grid-cols-4"
                : "grid-cols-1"
            }`}
          >
            {isMeetingRoomsLoading ? (
              Array.from({ length: 4 }).map((_, index) => (
                <Card
                  key={`room-skeleton-${index}`}
                  className="overflow-hidden !rounded-[14px] border border-slate-200"
                >
                  <Skeleton variant="rectangular" height={270} />
                  <CardContent className="!p-4">
                    <div className="mb-3 flex justify-between">
                      <Skeleton width="45%" />
                      <Skeleton width={70} />
                    </div>
                    <Skeleton width="35%" />
                    <Skeleton className="mt-3" width="65%" />
                    <Skeleton className="mt-4" variant="rounded" height={36} />
                  </CardContent>
                </Card>
              ))
            ) : visibleMeetingRooms.length ? (
              visibleMeetingRooms.map((room) => (
                <Card
                  key={room._id}
                  className={`overflow-hidden !rounded-[14px] border border-slate-200 bg-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg ${roomView === "list" ? "flex flex-col md:flex-row" : ""}`}
                >
                  <RoomImageCarousel
                    room={room}
                    compact={roomView === "list"}
                    onView={() => handleOpenViewModal(room)}
                  />
                  <CardContent className="flex min-w-0 flex-1 flex-col !p-3">
                    <div className="mb-2 flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <h3 className="truncate text-content font-pmedium text-primary">
                          {room.name}
                        </h3>
                      </div>
                      <div className="flex shrink-0 items-center gap-1.5">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${
                            room.isActive
                            ? "bg-green-100 text-green-800 font-pmedium"
                              : "bg-red-100 text-red-700 font-pmedium"
                          }`}
                        >
                          <span className={`h-1.5 w-1.5 rounded-full ${room.isActive ? "bg-green-700" : "bg-red-600"}`} />
                          {room.isActive ? "Active" : "Inactive"}
                        </span>
                      </div>
                    </div>
                    <div className="mb-2 flex items-center gap-4 text-primary">
                      <FiWifi title="Wi-Fi" />
                      <FiSun title="Air conditioning" />
                      <FiMonitor title="Display" />
                    </div>
                    <div className="mb-3 flex items-center gap-2 text-content font-pregular text-primary">
                      <span className="flex h-6 w-6 items-center justify-center rounded-md bg-blue-100 text-primary">
                        <GroupsOutlined sx={{ fontSize: 16 }} />
                      </span>
                      Fits {room.seats} people
                    </div>
                    {isTechDepartment && (
                      <PrimaryButton
                        title="Edit Room"
                        icon={EditOutlined}
                        handleSubmit={() => handleOpenEditModal(room)}
                        fontSize="text-content leading-5 font-pregular"
                        padding="px-4 py-2"
                        className="mt-auto w-full !rounded-lg !bg-primary"
                      />
                    )}
                  </CardContent>
                </Card>
              ))
            ) : (
                <div className="col-span-full rounded-xl border border-dashed border-slate-300 bg-slate-50 px-4 py-12 text-center text-content font-pregular text-primary">
                No meeting rooms match your search or filter.
              </div>
            )}
          </div>
        </div>
      </WidgetSection>
      {/* Modal for Adding New Room */}
      <MuiModal
        open={openModal}
        onClose={handleCloseModal}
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
            aria-label="Close add meeting room form"
            onClick={handleCloseModal}
            className="absolute right-0 top-2 z-30 rounded-md p-1 text-[#7b8794] transition-colors duration-150 hover:bg-[#fee2e2] hover:text-[#dc2626]"
          >
            <IoMdClose size={19} />
          </button>
          <FormLayout
            title="Add a Meeting Room"
            icon={MdOutlineMeetingRoom}
            onSubmit={handleSubmit(onSubmit)}
            actions={
              <div className="shared-form-actions">
                <button
                  type="button"
                  className="shared-form-action-button shared-form-reset-button"
                  onClick={() => reset()}
                >
                  <LuRotateCcw aria-hidden="true" />
                  <span>Reset</span>
                </button>
                <div className="shared-form-primary-actions">
                  <PrimaryButton
                    title="Submit"
                    type="submit"
                    icon={LuSend}
                    disabled={createRoomMutation.isPending}
                    isLoading={createRoomMutation.isPending}
                  />
                </div>
              </div>
            }
          >
            <FormSection
              title="Room Details"
              icon={MdOutlineMeetingRoom}
              fullWidth
            >
              <div className="flex flex-col gap-4">
              <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                <Controller
                  name="roomName"
                  control={control}
                  rules={{
                    required: "Room Name is required",
                    validate: { noOnlyWhitespace, isAlphanumeric },
                  }}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      label="Room Name"
                      variant="outlined"
                      size="small"
                      fullWidth
                      error={!!errors.roomName}
                      helperText={errors.roomName?.message}
                    />
                  )}
                />
                <Controller
                  name="location"
                  control={control}
                  rules={{ required: "Location is required" }}
                  render={({ field }) => (
                    <FormControl
                      size="small"
                      fullWidth
                      error={!!errors.location}
                    >
                      <InputLabel>Location</InputLabel>
                      <Select {...field} label="Location">
                        <MenuItem value="">Select Location</MenuItem>
                        {auth.user.company.workLocations.length > 0 ? (
                          auth.user.company.workLocations.map((loc) => (
                            <MenuItem key={loc._id} value={loc._id}>
                              {loc.buildingName}
                            </MenuItem>
                          ))
                        ) : (
                          <MenuItem disabled>No Locations Available</MenuItem>
                        )}
                      </Select>
                    </FormControl>
                  )}
                />
                <Controller
                  name="unit"
                  control={control}
                  rules={{ required: "Unit is required" }}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      select
                      size="small"
                      label="Select Unit"
                      fullWidth
                      error={!!errors.unit}
                      helperText={errors.unit?.message}
                    >
                      <MenuItem value="" disabled>
                        Select Unit
                      </MenuItem>
                      {isUnitsPending ? (
                        <MenuItem disabled>
                          <CircularProgress size={20} />
                        </MenuItem>
                      ) : (
                        unitsData
                          .filter(
                            (item) => item.building?._id === watchLocation,
                          )
                          .map((item) => (
                            <MenuItem key={item._id} value={item._id}>
                              {item.unitNo}
                            </MenuItem>
                          ))
                      )}
                    </TextField>
                  )}
                />
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                <Controller
                  name="seats"
                  control={control}
                  rules={{ required: "Seats are required" }}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      label="Seats"
                      variant="outlined"
                      type="number"
                      size="small"
                      fullWidth
                      error={!!errors.seats}
                      helperText={errors.seats?.message}
                    />
                  )}
                />
                <Controller
                  name="perHourCredit"
                  control={control}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      label="Per Hour Credit"
                      variant="outlined"
                      type="number"
                      size="small"
                      fullWidth
                    />
                  )}
                />
                <Controller
                  name="isActive"
                  control={control}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      select
                      fullWidth
                      size="small"
                      label="Status"
                    >
                      <MenuItem value="true">Active</MenuItem>
                      <MenuItem value="false">Inactive</MenuItem>
                    </TextField>
                  )}
                />
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                <Controller
                  name="perHourPrice"
                  control={control}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      label="Price"
                      variant="outlined"
                      type="number"
                      size="small"
                      fullWidth
                    />
                  )}
                />
                <TextField
                  select
                  label="GST (%)"
                  variant="outlined"
                  size="small"
                  fullWidth
                  disabled
                  value={18}
                  helperText={`GST: INR ${gstBreakdown.gstAmount === "" ? 0 : gstBreakdown.gstAmount}`}
                  FormHelperTextProps={{
                    sx: {
                      color: "#16a34a",
                      fontWeight: 500,
                      marginLeft: 0,
                      "&.Mui-disabled": { color: "#16a34a" },
                    },
                  }}
                >
                  <MenuItem value={18}>18%</MenuItem>
                </TextField>
                <TextField
                  label="Total Amount"
                  variant="outlined"
                  type="number"
                  size="small"
                  fullWidth
                  disabled
                  value={gstBreakdown.totalWithGst}
                />
              </div>

              <Controller
                name="description"
                control={control}
                rules={{
                  required: "Description is required",
                  validate: { noOnlyWhitespace, isAlphanumeric },
                }}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label="Description"
                    multiline
                    rows={5}
                    variant="outlined"
                    error={!!errors.description}
                    helperText={errors.description?.message}
                    fullWidth
                  />
                )}
              />

              <Controller
                name="roomImages"
                control={control}
                defaultValue={[]}
                render={({ field }) => (
                  <UploadMultipleFilesInput
                    value={field.value || []}
                    onChange={field.onChange}
                    label="Upload Images"
                    allowedExtensions={["jpg", "jpeg", "png", "webp"]}
                    previewType="image"
                    maxFiles={5}
                    maxSizeMb={5}
                    helperText="Maximum 5 files, 5 MB each. JPG, JPEG, PNG, and WEBP images."
                    showPreviews={false}
                    showClearAll={false}
                    showMaxInLabel={false}
                    id="new-meeting-room-images"
                  />
                )}
              />
              </div>
            </FormSection>
          </FormLayout>
        </div>
      </MuiModal>

      <MuiModal
        open={openEditModal}
        onClose={handleCloseEditModal}
        hideHeader
        widthClass="w-[min(94vw,800px)]"
      >
        <div className="relative [&_.shared-form-page]:!p-0 [&_.shared-form-frame]:!rounded-none [&_.shared-form-frame]:!border-0 [&_.shared-form-frame]:!p-0">
          <div
            aria-hidden="true"
            className="absolute -left-4 -right-4 -top-4 h-1 bg-[#1E3D73]"
          />
          <button
            type="button"
            aria-label="Close edit meeting room form"
            onClick={handleCloseEditModal}
            className="absolute right-0 top-2 z-30 rounded-md p-1 text-[#7b8794] transition-colors duration-150 hover:bg-[#fee2e2] hover:text-[#dc2626]"
          >
            <IoMdClose size={19} />
          </button>
          <FormLayout
            title="Edit Meeting Room"
            icon={MdOutlineMeetingRoom}
            onSubmit={handleEditSubmit(onEditSubmit)}
            actions={
              <div className="shared-form-actions">
                <button
                  type="button"
                  className="shared-form-action-button shared-form-reset-button"
                  onClick={handleResetEditForm}
                >
                  <LuRotateCcw aria-hidden="true" />
                  <span>Reset</span>
                </button>
                <div className="shared-form-primary-actions">
                  <PrimaryButton
                    title="Save Changes"
                    type="submit"
                    icon={LuSave}
                    disabled={editRoomMutation.isPending}
                    isLoading={editRoomMutation.isPending}
                  />
                </div>
              </div>
            }
          >
            <FormSection
              title="Room Details"
              icon={MdOutlineMeetingRoom}
              fullWidth
            >
              <div className="flex flex-col gap-4">
              <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                <Controller
                  name="roomName"
                  control={editControl}
                  rules={{
                    required: "Room Name is required",
                    validate: {
                      noOnlyWhitespace,
                      isAlphanumeric,
                    },
                  }}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      label="Room Name"
                      variant="outlined"
                      size="small"
                      fullWidth
                      error={!!editErrors?.roomName}
                      helperText={editErrors?.roomName?.message}
                    />
                  )}
                />
                <Controller
                  name="location"
                  control={editControl}
                  render={({ field }) => (
                    <FormControl size="small" fullWidth>
                      <InputLabel>Location</InputLabel>
                      <Select {...field} label="Location">
                        <MenuItem value="">Select Location</MenuItem>
                        {auth.user.company.workLocations.length > 0 ? (
                          auth.user.company.workLocations.map((loc) => (
                            <MenuItem key={loc._id} value={loc._id}>
                              {loc.buildingName}
                            </MenuItem>
                          ))
                        ) : (
                          <MenuItem disabled>No Locations Available</MenuItem>
                        )}
                      </Select>
                    </FormControl>
                  )}
                />
                <Controller
                  name="unit"
                  control={editControl}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      select
                      size="small"
                      label="Select Unit"
                      placeholder="ST 701 A"
                    >
                      <MenuItem value="" disabled>
                        Select Unit
                      </MenuItem>
                      {isUnitsPending ? (
                        <MenuItem disabled>
                          <CircularProgress size={20} />
                        </MenuItem>
                      ) : (
                        unitsData
                          .filter((item) => item.building?._id === editLocation)
                          .map((item) => (
                            <MenuItem key={item._id} value={item._id}>
                              {item.unitNo}
                            </MenuItem>
                          ))
                      )}
                    </TextField>
                  )}
                />
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                <Controller
                  name="seats"
                  control={editControl}
                  rules={{ required: "Seats are required" }}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      label="Seats"
                      variant="outlined"
                      size="small"
                      type="number"
                      fullWidth
                    />
                  )}
                />
                <Controller
                  name="perHourCredit"
                  control={editControl}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      label="Per Hour Credit"
                      variant="outlined"
                      size="small"
                      type="number"
                      fullWidth
                    />
                  )}
                />
                <Controller
                  name="isActive"
                  control={editControl}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      select
                      fullWidth
                      size="small"
                      label="Status"
                      error={!!editErrors?.isActive}
                      helperText={editErrors?.isActive?.message}
                    >
                      <MenuItem value="" disabled>
                        Select a status
                      </MenuItem>
                      <MenuItem value="true">Active</MenuItem>
                      <MenuItem value="false">Inactive</MenuItem>
                    </TextField>
                  )}
                />
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                <Controller
                  name="perHourPrice"
                  control={editControl}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      label="Price"
                      variant="outlined"
                      size="small"
                      type="number"
                      fullWidth
                    />
                  )}
                />
                <TextField
                  select
                  label="GST (%)"
                  variant="outlined"
                  size="small"
                  fullWidth
                  disabled
                  value={18}
                  helperText={`GST: INR ${
                    editGstBreakdown.gstAmount === ""
                      ? 0
                      : editGstBreakdown.gstAmount
                  }`}
                  FormHelperTextProps={{
                    sx: {
                      color: "#16a34a",
                      fontWeight: 500,
                      marginLeft: 0,
                      "&.Mui-disabled": { color: "#16a34a" },
                    },
                  }}
                >
                  <MenuItem value={18}>18%</MenuItem>
                </TextField>
                <TextField
                  label="Total Amount"
                  variant="outlined"
                  size="small"
                  type="number"
                  fullWidth
                  disabled
                  value={editGstBreakdown.totalWithGst}
                />
              </div>

              <Controller
                name="description"
                control={editControl}
                rules={{
                  validate: {
                    noOnlyWhitespace,
                  },
                }}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label="Description"
                    multiline
                    rows={5}
                    variant="outlined"
                    fullWidth
                    error={!!editErrors?.description}
                    helperText={editErrors?.description?.message}
                  />
                )}
              />

              <Controller
                name="roomImages"
                control={editControl}
                defaultValue={[]}
                render={({ field }) => (
                  <UploadMultipleFilesInput
                    value={field.value || []}
                    onChange={field.onChange}
                    label="Upload Images"
                    allowedExtensions={["jpg", "jpeg", "png", "webp"]}
                    previewType="image"
                    maxFiles={5}
                    maxSizeMb={5}
                    helperText="Maximum 5 files, 5 MB each. JPG, JPEG, PNG, and WEBP images."
                    showPreviews={false}
                    showClearAll={false}
                    showMaxInLabel={false}
                    id="meeting-room-images"
                  />
                )}
              />
              </div>
            </FormSection>
          </FormLayout>
        </div>
      </MuiModal>

      <MuiModal
        open={openViewModal}
        onClose={handleCloseViewModal}
        hideHeader
        widthClass="w-[min(94vw,650px)]"
        contentClassName="flex min-h-0 flex-auto flex-col overflow-hidden p-0"
      >
        {viewRoom && (
          <div className="flex min-h-0 flex-auto flex-col border-t-4 border-[#1E3D73]">
            <header className="flex shrink-0 items-center gap-3 border-b-2 border-[#c4c9d1] bg-white px-4 py-4">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#1E3D73] text-white shadow-md">
                <MdOutlineEventNote aria-hidden="true" size={20} />
              </div>
              <h2 className="text-[1.5rem] font-pmedium uppercase leading-[1.5] text-[#1E3D73]">
                Meeting Room Details
              </h2>
              <button
                type="button"
                aria-label="Close meeting room details"
                onClick={handleCloseViewModal}
                className="ml-auto rounded-md p-1 text-[#7b8794] transition-colors duration-150 hover:bg-[#fee2e2] hover:text-[#dc2626]"
              >
                <IoMdClose size={19} />
              </button>
            </header>
            <div className="grid min-h-0 w-full flex-auto auto-rows-max grid-cols-1 content-start gap-3 overflow-y-auto p-4">
              <FormSection
                title="Basic Information"
                icon={MdOutlineEventNote}
                fullWidth
              >
                <div className="flex w-full flex-col gap-5">
            {[
              ["Room Name", viewRoom.name],
              [
                "Location",
                viewRoom.location?.building?.buildingName ||
                  auth?.user?.company?.workLocations?.find(
                    (loc) =>
                      loc._id ===
                      (viewRoom.location?.building?._id ||
                        viewRoom.location?.building),
                  )?.buildingName,
              ],
              [
                "Unit",
                viewRoom.location?.unitNo ||
                  unitsData.find((unit) => unit._id === viewRoom.location?._id)
                    ?.unitNo,
              ],
              ["Seats", viewRoom.seats],
              ["Per Hour Credit", viewRoom.perHourCredit],
              ["Status", viewRoom.isActive ? "Active" : "Inactive"],
              ["Price", viewRoom.perHourPrice],
              ["GST (%)", "18%"],
              [
                "Total Amount",
                calculateGstBreakdown(viewRoom.perHourPrice).totalWithGst,
              ],
              ["Description", viewRoom.description],
            ].map(([label, value]) => (
              <div
                key={label}
                className="grid grid-cols-[220px_12px_1fr] items-start gap-4 text-content"
              >
                <span>{label}</span>
                <span>:</span>
                <span className="break-words">
                  {value !== null && value !== undefined && value !== ""
                    ? value
                    : "N/A"}
                </span>
              </div>
            ))}

            <div className="grid grid-cols-[220px_12px_1fr] items-start gap-4 text-content">
              <span>Room Images</span>
              <span>:</span>

              <div className="flex flex-wrap gap-3">
                {getExistingRoomImages(viewRoom).filter((image) => image?.url)
                  .length > 0 ? (
                  getExistingRoomImages(viewRoom)
                    .filter((image) => image?.url)
                    .map((image, index) => (
                      <img
                        key={image._id || image.url || index}
                        src={image.url}
                        alt={`${viewRoom.name} - ${index + 1}`}
                        className="h-24 w-28 rounded-md border object-cover"
                      />
                    ))
                ) : (
                  <span>N/A</span>
                )}
              </div>
            </div>
                </div>
              </FormSection>
            </div>
          </div>
        )}
      </MuiModal>
    </div>
  );
};

export default MeetingSettings;
