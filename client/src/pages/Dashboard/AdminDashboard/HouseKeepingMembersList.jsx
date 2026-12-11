import { useEffect, useState } from "react";
import AgTable from "../../../components/AgTable";
// import AssetModal from "./AssetModal";
import { useMutation, useQuery } from "@tanstack/react-query";
import useAxiosPrivate from "../../../hooks/useAxiosPrivate";
import MuiModal from "../../../components/MuiModal";
import CommonManageModal from "../../../components/Forms/CommonManageModal";
import ConfirmationModal from "../../../components/ConfirmationModal";
import { Controller, useForm } from "react-hook-form";
import { FormHelperText, MenuItem, TextField } from "@mui/material";
import AdminLoadingSkeleton from "./AdminLoadingSkeleton";
import { toast } from "sonner";
import DetalisFormatted from "../../../components/DetalisFormatted";
import { DateRange } from "@mui/icons-material";
import humanDate from "../../../utils/humanDateForamt";
import { queryClient } from "../../../main";
import {
  isAlphanumeric,
  isValidPhoneNumber,
  isValidPinCode,
  noOnlyWhitespace,
} from "../../../utils/validators";
import { DesktopDatePicker } from "@mui/x-date-pickers";
import CountryStateCitySelector from "../../../components/CountryStateCitySelector";
import dayjs from "dayjs";
import { HiPencilSquare } from "react-icons/hi2";
import { MdClose, MdDeleteForever, MdOutlineRestore, MdSave } from "react-icons/md";
import useAuth from "../../../hooks/useAuth";

const PRIVILEGED_DEPARTMENTS = new Set([
  "67b2cf85b9b6ed5cedeb9a2e",
  "6798ba9de469e809084e2494",
  "top management",
  "tech",
  "tech department",
  "air tech",
  "air tech department",
]);
const normalizeAccessValue = (value) =>
  String(value || "").trim().toLowerCase();
const canManageDeletedMembers = (user) => {
  const roles = (Array.isArray(user?.role) ? user.role : []).map((role) =>
    normalizeAccessValue(role?.roleTitle || role?._id || role),
  );
  const departments = (
    Array.isArray(user?.departments) ? user.departments : []
  ).map((department) =>
    normalizeAccessValue(
      department?.name ||
        department?.departmentName ||
        department?._id ||
        department,
    ),
  );

  return (
    roles.some(
      (role) =>
        role.includes("top management") ||
        role.includes("tech department") ||
        role.includes("air tech"),
    ) ||
    departments.some((department) => PRIVILEGED_DEPARTMENTS.has(department))
  );
};

const HouseKeepingMembersList = () => {
  const axios = useAxiosPrivate();
  const { auth } = useAuth();
  const canManageDeleted = canManageDeletedMembers(auth?.user);
  const [modalMode, setModalMode] = useState("add");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState([]);
  const [selectionRange, setSelectionRange] = useState({
    startDate: new Date(),
    endDate: new Date(),
    key: "selection",
  });

  const {
    control: editControl,
    handleSubmit: handleEditSubmit,
    reset: editReset,
    setValue: setEditValue,
    getValues,
    formState: { errors: editErrors },
  } = useForm({
    defaultValues: {
      firstName: "",
      middleName: "",
      lastName: "",
      gender: "",
      houseKeepingType: "",
      dateOfBirth: null,
      mobilePhone: "",
      email: "",
      address: "",
    },
    mode: "onChange",
  });

  useEffect(() => {
    console.log("user : ", selectedUser);
  }, [selectedUser]);

  useEffect(() => {
    if (selectedUser) {
      setEditValue("firstName", selectedUser?.firstName);
      setEditValue("middleName", selectedUser?.middleName);
      setEditValue("lastName", selectedUser?.lastName);
      setEditValue("gender", selectedUser?.gender);
      setEditValue("mobilePhone", selectedUser?.phoneNumber);
      setEditValue("address", selectedUser?.address);
      setEditValue("firstName", selectedUser?.firstName);
      setEditValue("houseKeepingType", selectedUser?.houseKeepingType);
      setEditValue("dateOfBirth", dayjs(selectedUser?.dateOfBirth));
    }
  }, [selectedUser]);

  const { data: houseKeepingData, isPending: isHouseKeepingPending } = useQuery(
    {
      queryKey: ["housekeeping-staff", "members-list", canManageDeleted],
      queryFn: async () => {
        try {
          const response = await axios.get(
            `/api/company/housekeeping-members${
              canManageDeleted ? "?includeDeleted=true" : ""
            }`,
          );
          return response.data.filter(
            (member) => member.isActive || (canManageDeleted && member.isDeleted),
          );
        } catch (error) {
          toast.error(error.message);
        }
      },
    }
  );

  const handleEditUser = (user) => {
    setModalMode("edit");
    setSelectedUser(user);
    setIsModalOpen(true);
  };

  const handleDeleteUser = (user) => {
    setModalMode("delete");
    setSelectedUser(user);
    setIsModalOpen(true);
  };

  const handleRestoreUser = (user) => {
    setModalMode("restore");
    setSelectedUser(user);
    setIsModalOpen(true);
  };

  const { mutate: editEmployee, isPending } = useMutation({
    mutationFn: async (formData) => {
      const response = await axios.patch(
        `/api/company/update-housekeeping-member/${selectedUser?._id}`,
        formData
      );
      return response.data;
    },
    onSuccess: (data) => {
      toast.success(data.message || "Employee onboarded successfully!");
      setIsModalOpen(false);
      queryClient.invalidateQueries({ queryKey: ["housekeeping-staff"] });
      editReset();
    },
    onError: (error) => {
      console.error("Submission failed:", error);
      toast.error("Something went wrong.");
    },
  });

  const { mutate: deleteHousekeepingMember, isPending: isDeletePending } =
    useMutation({
      mutationFn: async () => {
        const response = await axios.delete(
          `/api/company/soft-delete-housekeeping-member/${selectedUser?._id}`
        );
        return response.data;
      },
      onSuccess: (data) => {
        toast.success(data.message || "Member deleted successfully!");
        setIsModalOpen(false);
        setSelectedUser(null);
        queryClient.invalidateQueries({ queryKey: ["housekeeping-staff"] });
      },
      onError: (error) => {
        console.error("Delete failed:", error);
        toast.error(
          error?.response?.data?.message || "Failed to delete member."
        );
      },
    });

  const { mutate: restoreHousekeepingMember, isPending: isRestorePending } =
    useMutation({
      mutationFn: async (memberId) => {
        const response = await axios.patch(
          `/api/company/restore-housekeeping-member/${memberId}`,
        );
        return response.data;
      },
      onSuccess: (data) => {
        toast.success(data.message || "Member restored successfully!");
        setIsModalOpen(false);
        setSelectedUser(null);
        queryClient.invalidateQueries({ queryKey: ["housekeeping-staff"] });
      },
      onError: (error) => {
        toast.error(
          error?.response?.data?.message || "Failed to restore member.",
        );
      },
    });

  const memberColumns = [
    { field: "id", headerName: "Sr No", width: 100 },
    { field: "houseKeepingType", headerName: "Type" },
    { field: "firstName", headerName: "First Name", flex: 1 },
    { field: "middleName", headerName: "Middle Name", flex: 1 },
    { field: "lastName", headerName: "Last Name", flex: 1 },
    { field: "manager", headerName: "Manager Name", flex: 1 },
    {
      field: "action",
      headerName: "Action",
      cellRenderer: (params) => (
        <div className="flex h-full items-center gap-1">
          {params.data.isDeleted ? (
            <button
              type="button"
              title="Restore"
              aria-label="Restore housekeeping member"
              disabled={isRestorePending || isDeletePending}
              className="flex h-8 w-8 items-center justify-center text-black hover:text-primary disabled:text-gray-400"
              onClick={() => handleRestoreUser(params.data)}
            >
              <MdOutlineRestore size={24} />
            </button>
          ) : (
            <button
              type="button"
              title="Edit"
              aria-label="Edit housekeeping member"
              className="flex h-8 w-8 items-center justify-center text-black hover:text-primary"
              onClick={() => handleEditUser(params.data)}
            >
              <HiPencilSquare size={24} />
            </button>
          )}
          <button
            type="button"
            title={params.data.isDeleted ? "Permanently Delete" : "Delete"}
            aria-label={
              params.data.isDeleted
                ? "Permanently delete housekeeping member"
                : "Delete housekeeping member"
            }
            disabled={isDeletePending || isRestorePending}
            className="flex h-8 w-8 items-center justify-center text-red-600 hover:text-red-700 disabled:text-gray-400"
            onClick={() => handleDeleteUser(params.data)}
          >
            <MdDeleteForever size={24} />
          </button>
        </div>
      ),
    },
  ];

  const transformedData = houseKeepingData?.map((member, index) => ({
    ...member,
    id: index + 1,
    _id: member._id,
    firstName: member.name || member.firstName || "N/A",
    middleName: member.middleName || "N/A",
    lastName: member.lastName || "N/A",
    gender: member.gender || "N/A",
    type: member.type || "Third Party",
    manager:
      member.managerUser?.firstName && member.managerUser?.lastName
        ? `${member.managerUser.firstName} ${member.managerUser.lastName}`
        : "N/A",
  }));

  const handleAddUser = () => {
    setModalMode("add");
    setIsModalOpen(true);
  };

  const MemberModal = modalMode === "edit" ? CommonManageModal : MuiModal;
  const memberModalProps = modalMode === "edit"
    ? {
        open: isModalOpen,
        onClose: () => setIsModalOpen(false),
        title: "Edit Member",
        mode: "edit",
        headerIcon: HiPencilSquare,
        sectionIcon: HiPencilSquare,
        formSectionTitle: "Basic Information",
        formId: "edit-housekeeping-member-form",
        submitLabel: "Save Changes",
        submitIcon: MdSave,
        submitDisabled: isPending,
        onReset: editReset,
      }
    : {
        open: isModalOpen && !["delete", "restore"].includes(modalMode),
        onClose: () => setIsModalOpen(false),
        title: "Member Details",
      };

  return (
    <div className="px-2">
      <AgTable
        key={houseKeepingData?.length || 0}
        containerClassName="meeting-reports-table book-meetings-table"
        searchAlignment="left"
        titleDivider
        loading={isHouseKeepingPending}
        search
        tableTitle="Housekeeping Members List"
        data={transformedData || []}
        columns={memberColumns}
        getRowStyle={(params) =>
          params.data?.isDeleted
            ? { backgroundColor: "#f4f4f4", color: "#7a7a7a" }
            : undefined
        }
        handleClick={handleAddUser}
        exportData
        exportButtonVariant="light"
      />

      <MemberModal {...memberModalProps}>
        {modalMode === "view" && selectedUser && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <DetalisFormatted title="Name" detail={selectedUser.name} />
            <DetalisFormatted
              title="Member Status"
              gap={"w-full"}
              detail={selectedUser.isEmployeeActive ? "Active" : "InActive"}
            />
            <DetalisFormatted
              title="Unit Name"
              detail={selectedUser.unitName}
            />
            <DetalisFormatted
              title="Building Name"
              gap={"w-full"}
              detail={selectedUser.buildingName}
            />

            {/* DateRange picker view-only*/}
            <div className="md:col-span-2">
              <h3 className="text-subtitle font-pmedium text-gray-700 mb-1">
                Date Range
              </h3>
              <div className="border border-borderGray rounded-2xl overflow-hidden shadow-sm">
                <DateRange
                  ranges={[
                    {
                      startDate: new Date(selectedUser.startDate),
                      endDate: new Date(selectedUser.endDate),
                      key: "selection",
                    },
                  ]}
                  onChange={() => {
                    "";
                  }}
                  editableDateInputs={false}
                  showDateDisplay={false}
                  moveRangeOnFirstSelection={false}
                  disabledDay={() => true}
                />
              </div>
            </div>

            <div className="md:col-span-2 mt-2">
              <h3 className="text-subtitle font-pmedium text-gray-700 mb-3">
                Substitutes
              </h3>
              {selectedUser.substitutions?.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-1 lg:grid-cols-2 gap-8">
                  {selectedUser.substitutions.map((sub, index) => (
                    <div
                      key={sub.substitutionId}
                      className="flex flex-col gap-2 border border-borderGray rounded-2xl p-4"
                    >
                      <h4 className="text-subtitle font-pmedium text-primary mb-2">
                        Substitute {index + 1}
                      </h4>
                      <DetalisFormatted
                        title="First Name"
                        detail={sub.substituteFirstName}
                      />
                      <DetalisFormatted
                        title="Last Name"
                        detail={sub.substituteLastName}
                      />
                      <DetalisFormatted
                        title="From"
                        detail={humanDate(sub.fromDate)}
                      />
                      <DetalisFormatted
                        title="To"
                        detail={humanDate(sub.toDate)}
                      />
                      <DetalisFormatted
                        title="Is Active"
                        detail={sub.isActive ? "Yes" : "No"}
                      />
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-sm text-gray-500 italic">
                  No substitute assigned
                </div>
              )}
            </div>
          </div>
        )}
        {modalMode === "edit" && selectedUser && (
          <>
            <form
              id="edit-housekeeping-member-form"
              onSubmit={handleEditSubmit((data) => editEmployee(data))}
              className=""
            >
              <div className="grid grid-cols-1 sm:grid-cols-1 md:grid-cols-1 gap-4">
                <div>
                  {/* Section: Basic Information */}
                  <div className="grid grid-cols sm:grid-cols-1 md:grid-cols-1 gap-4 p-4 ">
                    <div className="grid grid-cols sm:grid-cols-1 md:grid-cols-3 gap-4  ">
                      <Controller
                        name="firstName"
                        control={editControl}
                        rules={{
                          required: "First Name is Required",
                          validate: {
                            noOnlyWhitespace,
                          },
                        }}
                        render={({ field }) => (
                          <TextField
                            {...field}
                            size="small"
                            label="First Name"
                            fullWidth
                            helperText={editErrors?.firstName?.message}
                            error={!!editErrors.firstName}
                          />
                        )}
                      />

                      <Controller
                        name="middleName"
                        control={editControl}
                        rules={{
                          validate: {
                            noOnlyWhitespace,
                          },
                        }}
                        render={({ field }) => (
                          <TextField
                            {...field}
                            size="small"
                            label="Middle Name"
                            fullWidth
                            helperText={editErrors?.middleName?.message}
                            error={!!editErrors.middleName}
                          />
                        )}
                      />
                      <Controller
                        name="lastName"
                        control={editControl}
                        rules={{
                          validate: {
                            noOnlyWhitespace,
                          },
                        }}
                        render={({ field }) => (
                          <TextField
                            {...field}
                            size="small"
                            label="Last Name"
                            fullWidth
                            helperText={editErrors?.lastName?.message}
                            error={!!editErrors.lastName}
                          />
                        )}
                      />
                    </div>
                    <div className="grid grid-cols sm:grid-cols-1 md:grid-cols-2 gap-4  ">
                      <Controller
                        name="gender"
                        control={editControl}
                        rules={{ required: "Gender is required" }}
                        render={({ field }) => (
                          <TextField
                            {...field}
                            size="small"
                            label="Gender"
                            select
                            fullWidth
                            helperText={editErrors?.gender?.message}
                            error={!!editErrors.gender}
                          >
                            <MenuItem value="" disabled>
                              Select a Gender
                            </MenuItem>
                            <MenuItem value="Male">Male</MenuItem>
                            <MenuItem value="Female">Female</MenuItem>
                          </TextField>
                        )}
                      />

                      <Controller
                        name="dateOfBirth"
                        control={editControl}
                        rules={{ required: "Date of Birth is required" }}
                        render={({ field }) => (
                          <DesktopDatePicker
                            format="DD-MM-YYYY"
                            slotProps={{ textField: { size: "small" } }}
                            label="Date of Birth"
                            {...field}
                            renderInput={(params) => (
                              <TextField fullWidth {...params} />
                            )}
                          />
                        )}
                      />
                    </div>
                    <Controller
                      name="mobilePhone"
                      control={editControl}
                      rules={{
                        validate: {
                          isValid: (value) =>
                            value === "" ||
                            isValidPhoneNumber(value) ||
                            "Enter a valid phone number",
                        },
                      }}
                      render={({ field }) => (
                        <TextField
                          {...field}
                          size="small"
                          label="Mobile Phone"
                          fullWidth
                          helperText={editErrors?.mobilePhone?.message}
                          error={!!editErrors.mobilePhone}
                        />
                      )}
                    />
                    <Controller
                      name="houseKeepingType"
                      control={editControl}
                      rules={{ required: "Type is required" }}
                      render={({ field }) => (
                        <TextField
                          {...field}
                          select
                          fullWidth
                          label="Member Type"
                          size="small"
                          error={!!editErrors.houseKeepingType}
                          helperText={editErrors?.houseKeepingType?.message}
                        >
                          <MenuItem value="" disabled>
                            Select a Member Type
                          </MenuItem>
                          <MenuItem value="Self">Self</MenuItem>
                          <MenuItem value="Third Party">Third Party</MenuItem>
                        </TextField>
                      )}
                    />
                  </div>
                </div>
              </div>

            </form>
          </>
        )}
      </MemberModal>
      <ConfirmationModal
        open={isModalOpen && modalMode === "delete" && Boolean(selectedUser)}
        onClose={() => setIsModalOpen(false)}
        onConfirm={() => deleteHousekeepingMember()}
        title={canManageDeleted ? "Permanently Delete Confirmation" : "Delete Confirmation"}
        viewSectionTitle={canManageDeleted ? "Permanently Delete Confirmation" : "Delete Confirmation"}
        message="Are you sure you want to delete this housekeeping member?"
        confirmText="Delete"
        cancelText="Cancel"
        isLoading={isDeletePending}
        confirmDisabled={!selectedUser?._id}
        confirmIcon={MdDeleteForever}
        cancelIcon={MdClose}
      />
      <ConfirmationModal
        open={isModalOpen && modalMode === "restore" && Boolean(selectedUser)}
        onClose={() => setIsModalOpen(false)}
        onConfirm={() => restoreHousekeepingMember(selectedUser?._id)}
        title="Restore Confirmation"
        viewSectionTitle="Restore Confirmation"
        message="Are you sure you want to restore this housekeeping member?"
        confirmText="Restore"
        cancelText="Cancel"
        isLoading={isRestorePending}
        confirmDisabled={!selectedUser?._id}
        confirmIcon={MdOutlineRestore}
        cancelIcon={MdClose}
      />
    </div>
  );
};

export default HouseKeepingMembersList;
