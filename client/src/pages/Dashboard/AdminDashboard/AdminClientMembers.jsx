import React, { useEffect, useMemo, useState } from "react";
import { Outlet } from "react-router-dom";
import AgTable from "../../../components/AgTable";
import { useDispatch, useSelector } from "react-redux";
import CommonManageModal from "../../../components/Forms/CommonManageModal";
import { Controller, useForm } from "react-hook-form";
import { Chip, MenuItem, TextField } from "@mui/material";
import { DatePicker } from "@mui/x-date-pickers";
import dayjs from "dayjs";
import { toast } from "sonner";
import useAxiosPrivate from "../../../hooks/useAxiosPrivate";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import StatusChip from "../../../components/StatusChip";
import useAuth from "../../../hooks/useAuth";
import { setSelectedClient } from "../../../redux/slices/clientSlice";
import { useParams } from "react-router-dom";
import {
  MdDeleteForever,
  MdOutlineRestore,
  MdClose,
} from "react-icons/md";
import { FaRegCheckCircle, FaRegTimesCircle } from "react-icons/fa";
import { HiPencilSquare } from "react-icons/hi2";
import { MdSave } from "react-icons/md";
import ConfirmationModal from "../../../components/ConfirmationModal";

const BIOMETRIC_OPTIONS = ["Pending", "Approved", "Revoke"];
const getMemberId = (member) => member?._id || member?.id || member?.employeeName;
const normalizeClientKey = (value) =>
  String(value || "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");
const normalizeBiometricStatus = (status) =>
  String(status || "Pending").toLowerCase() === "approved"
    ? "Approved"
     : String(status || "Pending").toLowerCase() === "revoke"
      ? "Revoke"
      : "Pending";
const normalizeValue = (value) => String(value || "").trim().toLowerCase();
const PRIVILEGED_DEPARTMENTS = new Set([
  "67b2cf85b9b6ed5cedeb9a2e",
  "6798ba9de469e809084e2494",
  "top management",
  "tech",
  "tech department",
  "air tech",
  "air tech department",
]);
const getCurrentMemberId = (member) => member?._id || member?.id || member?.employeeName;
const getRoleTitles = (user) =>
  (Array.isArray(user?.role) ? user.role : [])
    .map((role) => normalizeValue(role?.roleTitle || role?._id || role))
    .filter(Boolean);
const getDepartmentNames = (user) =>
  (Array.isArray(user?.departments) ? user.departments : [])
    .map((department) =>
      normalizeValue(
        department?.name ||
          department?.departmentName ||
          department?._id ||
          department,
      ),
    )
    .filter(Boolean);
const canViewDeletedMembers = (user) => {
  const roleTitles = getRoleTitles(user);
  const departmentNames = getDepartmentNames(user);

  return (
    roleTitles.some(
      (roleTitle) =>
        roleTitle.includes("top management") ||
        roleTitle.includes("tech department") ||
        roleTitle.includes("air tech"),
    ) ||
    departmentNames.some((departmentName) =>
      PRIVILEGED_DEPARTMENTS.has(departmentName),
    )
  );
};

const AdminClientMembers = () => {
  const axios = useAxiosPrivate();
  const queryClient = useQueryClient();
  const dispatch = useDispatch();
  const { auth } = useAuth();
  const { clientName } = useParams();
  const selectedClient = useSelector((state) => state.client.selectedClient);
  const [members, setMembers] = useState(selectedClient?.members || []);
  const [openEditModal, setOpenEditModal] = useState(false);
  const [selectedMemberId, setSelectedMemberId] = useState(null);
  const [memberToDelete, setMemberToDelete] = useState(null);
  const [memberToRestore, setMemberToRestore] = useState(null);
  const [memberFilter, setMemberFilter] = useState("all");
  const canViewDisabledMembers = useMemo(
    () => canViewDeletedMembers(auth?.user),
    [auth?.user],
  );

  const { data: freshClientData } = useQuery({
    queryKey: [
      "selectedCoWorkingClient",
      clientName,
      selectedClient?._id,
      selectedClient?.clientName,
    ],
    enabled: Boolean(clientName || selectedClient?._id || selectedClient?.clientName),
    queryFn: async () => {
      const response = await axios.get("/api/sales/co-working-clients");
      const clients = Array.isArray(response.data)
        ? response.data
        : Array.isArray(response.data?.data)
          ? response.data.data
          : [];
      const routeClientKey = normalizeClientKey(decodeURIComponent(clientName || ""));
      const selectedClientKey = normalizeClientKey(selectedClient?._id || selectedClient?.clientName);
      return clients.find(
        (client) =>
          normalizeClientKey(client?._id) === routeClientKey ||
          normalizeClientKey(client?.clientName) === routeClientKey ||
          normalizeClientKey(client?._id) === selectedClientKey ||
          normalizeClientKey(client?.clientName) === selectedClientKey,
      );
    },
  });

  const resolvedClient = useMemo(() => {
    if (freshClientData) return freshClientData;

    const routeClientKey = normalizeClientKey(decodeURIComponent(clientName || ""));
    const selectedClientKey = normalizeClientKey(selectedClient?._id || selectedClient?.clientName);

    if (
      selectedClient &&
      (normalizeClientKey(selectedClient?._id) === routeClientKey ||
        normalizeClientKey(selectedClient?.clientName) === routeClientKey ||
        normalizeClientKey(selectedClient?._id) === selectedClientKey ||
        normalizeClientKey(selectedClient?.clientName) === selectedClientKey)
    ) {
      return selectedClient;
    }

    return null;
  }, [clientName, freshClientData, selectedClient]);

  const { data: clientMembersData } = useQuery({
    queryKey: ["selectedCoWorkingClientMembers", resolvedClient?._id, resolvedClient?.clientName],
    enabled: Boolean(resolvedClient?._id),
    queryFn: async () => {
      const response = await axios.get(
        `/api/sales/co-working-client-members?clientId=${resolvedClient._id}`,
      );
      return Array.isArray(response.data)
        ? response.data
        : Array.isArray(response.data?.data)
          ? response.data.data
          : [];
    },
  });

  useEffect(() => {
    const nextMembers = Array.isArray(clientMembersData) && clientMembersData.length > 0
      ? clientMembersData
      : Array.isArray(resolvedClient?.members)
        ? resolvedClient.members
        : [];

    setMembers(nextMembers);

    if (resolvedClient) {
      dispatch(setSelectedClient(resolvedClient));
    }
  }, [clientMembersData, dispatch, resolvedClient]);

  const visibleMembers = useMemo(
    () =>
      canViewDisabledMembers
        ? members
        : members.filter((member) => !member?.isDeleted),
    [canViewDisabledMembers, members],
  );

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    mode: "onChange",
    defaultValues: {
      employeeName: "",
      gender: "",
      email: "",
      phone: "",
      dob: null,
      biometricStatus: "Pending",
    },
  });

  const handleEditMember = (member) => {
    setSelectedMemberId(getMemberId(member));
    reset({
      employeeName: member.employeeName || "",
      gender: member.gender || "",
      email: member.email || "",
      phone: member.mobileNo || member.phone || "",
      dob: member.dob && dayjs(member.dob).isValid() ? dayjs(member.dob) : null,
      biometricStatus: normalizeBiometricStatus(member.biometricStatus),
    });
    setOpenEditModal(true);
  };

  const resetSelectedMemberForm = () => {
    const member = members.find((item) => getMemberId(item) === selectedMemberId);
    if (member) handleEditMember(member);
  };

  const { mutate: updateMember, isPending: isSubmitting } = useMutation({
    mutationFn: async ({ memberId, payload }) => {
      const response = await axios.patch(
        `/api/sales/co-working-member/${memberId}`,
        payload,
      );
      return response.data;
    },
    onSuccess: (response, variables) => {
      const updatedMember = response?.data;
      const updatedMembers = members.map((member) => {
        const currentMemberId = getMemberId(member);

        if (currentMemberId !== variables.memberId) {
          return member;
        }

        return {
          ...member,
          ...(updatedMember || {}),
          biometricStatus: variables.payload.biometricStatus,
        };
      });

      setMembers(updatedMembers);

      dispatch(
        setSelectedClient({
          ...selectedClient,
          members: updatedMembers,
        }),
      );
      queryClient.setQueryData(
        [
          "selectedCoWorkingClientMembers",
          resolvedClient?._id,
          resolvedClient?.clientName,
        ],
        updatedMembers,
      );
      queryClient.invalidateQueries({ queryKey: ["clientsData"] });
      queryClient.invalidateQueries({ queryKey: ["co-working-clients"] });
      queryClient.invalidateQueries({ queryKey: ["biometricAccessClientsData"] });
      queryClient.invalidateQueries({ queryKey: ["biometricAccessClient"] });
      queryClient.invalidateQueries({ queryKey: ["selectedCoWorkingClient"] });

      toast.success(response?.message || "Member details updated successfully");
      setOpenEditModal(false);
      setSelectedMemberId(null);
    },
    onError: (error) => {
      toast.error(
        error?.response?.data?.message ||
        error?.message ||
        "Failed to update member",
      );
    },
  });

  const { mutate: updateMemberStatus, isPending: isStatusPending } = useMutation({
    mutationFn: async ({ memberId, isActive }) => {
      const response = await axios.patch(
        `/api/sales/co-working-member/${memberId}/status`,
        { isActive },
      );
      return response.data;
    },
    onSuccess: (response, variables) => {
      const updatedMembers = members.map((member) => {
        const currentMemberId = getMemberId(member);

        if (currentMemberId !== variables.memberId) {
          return member;
        }

        return {
          ...member,
          isActive: variables.isActive,
          status: variables.isActive ? "Active" : "Inactive",
          biometricStatus: normalizeBiometricStatus(
            response?.data?.biometricStatus,
          ),
        };
      });

      setMembers(updatedMembers);

      dispatch(
        setSelectedClient({
          ...selectedClient,
          members: updatedMembers,
        }),
      );
      queryClient.setQueryData(
        [
          "selectedCoWorkingClientMembers",
          resolvedClient?._id,
          resolvedClient?.clientName,
        ],
        updatedMembers,
      );
      queryClient.invalidateQueries({ queryKey: ["clientsData"] });
      queryClient.invalidateQueries({ queryKey: ["co-working-clients"] });
      queryClient.invalidateQueries({ queryKey: ["biometricAccessClientsData"] });
      queryClient.invalidateQueries({ queryKey: ["biometricAccessClient"] });
      queryClient.invalidateQueries({ queryKey: ["selectedCoWorkingClient"] });

      toast.success(response?.message || "Member status updated successfully");
    },
    onError: (error) => {
      toast.error(
        error?.response?.data?.message ||
        error?.message ||
        "Failed to update member status",
      );
    },
  });

  const { mutate: restoreMember, isPending: isRestorePending } = useMutation({
    mutationFn: async (memberId) => {
      const response = await axios.patch(
        `/api/sales/co-working-member/${memberId}/restore`,
      );
      return response.data;
    },
    onSuccess: (response, memberId) => {
      const updatedMembers = members.map((member) =>
        getCurrentMemberId(member) === memberId
          ? { ...member, ...response?.data }
          : member,
      );

      setMembers(updatedMembers);
      dispatch(
        setSelectedClient({
          ...selectedClient,
          members: updatedMembers,
        }),
      );
      queryClient.setQueryData(
        [
          "selectedCoWorkingClientMembers",
          resolvedClient?._id,
          resolvedClient?.clientName,
        ],
        updatedMembers,
      );
      queryClient.invalidateQueries({ queryKey: ["clientsData"] });
      queryClient.invalidateQueries({ queryKey: ["co-working-clients"] });
      queryClient.invalidateQueries({ queryKey: ["selectedCoWorkingClient"] });
      queryClient.invalidateQueries({
        queryKey: ["selectedCoWorkingClientMembers"],
      });
      setMemberToRestore(null);
      toast.success(response?.message || "Member restored successfully");
    },
    onError: (error) => {
      toast.error(
        error?.response?.data?.message ||
          error?.message ||
          "Failed to restore member",
      );
    },
  });

  const { mutate: deleteMember, isPending: isDeletePending } = useMutation({
    mutationFn: async (memberId) => {
      const response = await axios.delete(`/api/sales/co-working-member/${memberId}`);
      return response.data;
    },
    onSuccess: (response, memberId) => {
      const updatedMembers = members.filter(
        (member) => getCurrentMemberId(member) !== memberId,
      );

      setMembers(updatedMembers);
      dispatch(
        setSelectedClient({
          ...selectedClient,
          members: updatedMembers,
        }),
      );
      queryClient.setQueryData(
        ["selectedCoWorkingClient", clientName, selectedClient?._id, selectedClient?.clientName],
        (current) =>
          current
            ? {
                ...current,
                members: updatedMembers,
                memberCount: canViewDisabledMembers
                  ? updatedMembers.length
                  : updatedMembers.length,
              }
            : current,
      );
      queryClient.setQueryData(
        ["selectedCoWorkingClientMembers", resolvedClient?._id, resolvedClient?.clientName],
        updatedMembers,
      );
      queryClient.invalidateQueries({ queryKey: ["clientsData"] });
      queryClient.invalidateQueries({ queryKey: ["co-working-clients"] });
      queryClient.invalidateQueries({ queryKey: ["biometricAccessClientsData"] });
      queryClient.invalidateQueries({ queryKey: ["biometricAccessClient"] });
      queryClient.invalidateQueries({ queryKey: ["selectedCoWorkingClient"] });
      setMemberToDelete(null);
      toast.success(response?.message || "Member deleted successfully");
    },
    onError: (error) => {
      toast.error(
        error?.response?.data?.message ||
        error?.message ||
        "Failed to delete member",
      );
    },
  });

  const handleUpdateMember = (data) => {
    const selectedMember = members.find(
      (member) => getMemberId(member) === selectedMemberId,
    );

    if (!selectedMember || !selectedMemberId) {
      toast.error("Unable to find selected member");
      return;
    }

    const payload = {
      name: data.employeeName?.trim(),
      gender: data.gender,
      designation: selectedMember.designation,
      email: data.email?.trim() || selectedMember.email,
      phone:
        data.phone?.trim() || selectedMember.mobileNo || selectedMember.phone,
      bloodGroup: selectedMember.bloodGroup,
      dob: data.dob
        ? dayjs(data.dob).format("YYYY-MM-DD")
        : selectedMember.dob
          ? dayjs(selectedMember.dob).format("YYYY-MM-DD")
          : undefined,
      emergencyName: selectedMember.emergencyName,
      emergencyNo: selectedMember.emergencyNo,
      biometricStatus: data.biometricStatus,
      dateOfJoining: selectedMember.dateOfJoining
        ? dayjs(selectedMember.dateOfJoining).format("YYYY-MM-DD")
        : undefined,
    };

    updateMember({ memberId: selectedMemberId, payload });
  };

  const handleToggleMemberStatus = (member) => {
    const memberId = getMemberId(member);

    if (!memberId) {
      toast.error("Unable to find selected member");
      return;
    }

    const currentStatus =
      typeof member?.isActive === "boolean"
        ? member.isActive
        : member?.status === "Active";

    updateMemberStatus({ memberId, isActive: !currentStatus });
  };

  const memberData = useMemo(
    () =>
      visibleMembers.map((item, index) => ({
        ...item,
        srNo: index + 1,
        email: item.email || "-",
        phone: item.mobileNo || item.phone || "-",
        status:
          item?.isDeleted
            ? false
            : typeof item?.isActive === "boolean"
            ? item.isActive
            : item?.status === "Active",
        biometricStatus: normalizeBiometricStatus(item.biometricStatus),
        isDeleted: Boolean(item?.isDeleted),
      })),
    [visibleMembers],
  );

  const memberStats = useMemo(() => {
    const total = memberData.length;
    const active = memberData.filter(
      (member) => !member.isDeleted && member.status,
    ).length;
    const inactive = memberData.filter(
      (member) => !member.isDeleted && !member.status,
    ).length;
    const disabled = memberData.filter((member) => member.isDeleted).length;

    return { total, active, inactive, disabled };
  }, [memberData]);

  const filteredMemberData = useMemo(
    () => memberData
      .filter((member) => {
        if (memberFilter === "all") return true;
        if (memberFilter === "active") return !member.isDeleted && member.status;
        if (memberFilter === "inactive") return !member.isDeleted && !member.status;
        return member.biometricStatus?.toLowerCase() === memberFilter;
      })
      .map((member, index) => ({ ...member, srNo: index + 1 })),
    [memberData, memberFilter],
  );

  const viewEmployeeColumns = [
    { field: "srNo", headerName: "SR No" },
    {
      field: "employeeName",
      headerName: "Member Name",
      cellRenderer: (params) => <span>{params.value}</span>,
    },
    { field: "email", headerName: "Email", flex: 1 },
    { field: "phone", headerName: "Phone No", flex: 1 },
    {
      field: "biometricStatus",
      headerName: "Biometric Status",
      sort: "desc",
      flex: 1,
      cellRenderer: (params) => {
        const status = params.value || "Pending";
        const statusColorMap = {
          Pending: { backgroundColor: "#FFECC5", color: "#CC8400" },
          Approved: { backgroundColor: "#D4F8D4", color: "#0A7A0A" },
          Revoke: { backgroundColor: "#FDE2E1", color: "#B42318" },
        };

        const { backgroundColor, color } = statusColorMap[status];

        return (
          <Chip
            label={status}
            style={{
              backgroundColor,
              color,
            }}
          />
        );
      },
    },
    {
      field: "status",
      headerName: "Status",
      sort: "desc",
      cellRenderer: (params) => {
        const status = params.data?.isDeleted
          ? "Disabled"
          : params.value
            ? "Active"
            : "Inactive";
        const statusColorMap = {
          Inactive: { backgroundColor: "#FFECC5", color: "#CC8400" },
          Active: { backgroundColor: "#90EE90", color: "#006400" },
          Disabled: { backgroundColor: "#D3D3D3", color: "#666666" },
        };

        const { backgroundColor, color } = statusColorMap[status] || statusColorMap.Disabled;

        return (
          <Chip
            label={status}
            style={{
              backgroundColor,
              color,
            }}
          />
        );
      },
    },
    {
      field: "actions",
      headerName: "Actions",
      minWidth: 150,
      cellRenderer: (params) => (
        <div className="flex h-full items-center gap-1">
          {params.data?.isDeleted ? (
            <button
              type="button"
              title="Restore"
              aria-label="Restore member"
              disabled={isRestorePending || isDeletePending}
              className="flex h-8 w-8 items-center justify-center text-black hover:text-primary disabled:text-gray-400"
              onClick={() => setMemberToRestore(params.data)}
            >
              <MdOutlineRestore size={24} />
            </button>
          ) : (
            <>
              <button
                type="button"
                title={params.data.status ? "Mark As Inactive" : "Mark As Active"}
                aria-label={
                  params.data.status ? "Mark member as inactive" : "Mark member as active"
                }
                disabled={isStatusPending}
                className={`flex h-8 w-8 items-center justify-center disabled:text-gray-400 ${
                  params.data.status
                    ? "text-green-600 hover:text-green-700"
                    : "text-red-600 hover:text-red-700"
                }`}
                onClick={() => handleToggleMemberStatus(params.data)}
              >
                {params.data.status ? (
                  <FaRegCheckCircle size={24} />
                ) : (
                  <FaRegTimesCircle size={24} />
                )}
              </button>
              <button
                type="button"
                title="Edit"
                aria-label="Edit member"
                className="flex h-8 w-8 items-center justify-center text-black hover:text-primary"
                onClick={() => handleEditMember(params.data)}
              >
                <HiPencilSquare size={24} />
              </button>
            </>
          )}
          <button
            type="button"
            title={params.data?.isDeleted ? "Permanently Delete" : "Delete"}
            aria-label={
              params.data?.isDeleted ? "Permanently delete member" : "Delete member"
            }
            disabled={isDeletePending || isRestorePending}
            className="flex h-8 w-8 items-center justify-center text-red-600 hover:text-red-700 disabled:text-gray-400"
            onClick={() => setMemberToDelete(params.data)}
          >
            <MdDeleteForever size={24} />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="flex flex-col gap-4">
          <AgTable
            containerClassName="meeting-reports-table book-meetings-table"
            searchAlignment="left"
            titleDivider
            exportButtonVariant="light"
            search={true}
            searchColumn="Email"
            tableTitle={`${selectedClient?.clientName} - Member Details`}
            data={filteredMemberData}
            columns={viewEmployeeColumns}
            toolbarActions={(
              <TextField
                select
                size="small"
                label="Select Filter"
                value={memberFilter}
                onChange={(event) => setMemberFilter(event.target.value)}
                className="table-toolbar-filter-select shrink-0"
                sx={{ width: 190, backgroundColor: "#fff" }}
              >
                <MenuItem value="all">All</MenuItem>
                <MenuItem value="active">Active</MenuItem>
                <MenuItem value="inactive">Inactive</MenuItem>
                <MenuItem value="pending">Pending</MenuItem>
                <MenuItem value="revoke">Revoke</MenuItem>
                <MenuItem value="approved">Approved</MenuItem>
              </TextField>
            )}
            getRowStyle={(params) =>
              params.data?.isDeleted
                ? { backgroundColor: "#f4f4f4", color: "#7a7a7a" }
                : undefined
            }
            titleRightContent={
              <div className="flex items-center gap-2 flex-wrap">
                <StatusChip status="Total" count={memberStats.total} variant="count" />
                <StatusChip status="Active" count={memberStats.active} variant="count" />
                <StatusChip status="Inactive" count={memberStats.inactive} variant="count" />
                {canViewDisabledMembers ? (
                  <StatusChip status="Disabled" count={memberStats.disabled} variant="count" />
                ) : null}
              </div>
            }
            exportData
          />
      <div>
        <Outlet />
      </div>

      <CommonManageModal
        open={openEditModal}
        onClose={() => {
          setOpenEditModal(false);
          setSelectedMemberId(null);
        }}
        title="Edit Member"
        mode="edit"
        headerIcon={HiPencilSquare}
        sectionIcon={HiPencilSquare}
        formSectionTitle="Member Information"
        formId="admin-client-member-edit-form"
        submitLabel="Save Changes"
        submitIcon={MdSave}
        submitDisabled={isSubmitting}
        onReset={resetSelectedMemberForm}
      >
        <form
          id="admin-client-member-edit-form"
          onSubmit={handleSubmit(handleUpdateMember)}
          className="grid grid-cols-1 gap-4 md:grid-cols-2"
        >
          <TextField
            label="Company Name"
            value={selectedClient?.clientName || ""}
            size="small"
            fullWidth
            disabled
          />
          <Controller
            name="employeeName"
            control={control}
            rules={{ required: "Member Name is required" }}
            render={({ field }) => (
              <TextField
                {...field}
                label="Member Name"
                size="small"
                fullWidth
                error={!!errors?.employeeName}
                helperText={errors?.employeeName?.message}
              />
            )}
          />
          <Controller
            name="gender"
            control={control}
            rules={{ required: "Gender is required" }}
            render={({ field }) => (
              <TextField
                {...field}
                select
                label="Gender"
                size="small"
                fullWidth
                error={!!errors?.gender}
                helperText={errors?.gender?.message}
              >
                <MenuItem value="" disabled>
                  Select Gender
                </MenuItem>
                <MenuItem value="Male">Male</MenuItem>
                <MenuItem value="Female">Female</MenuItem>
              </TextField>
            )}
          />

          <Controller
            name="email"
            control={control}
            render={({ field }) => (
              <TextField {...field} label="Email" size="small" fullWidth />
            )}
          />

          <Controller
            name="phone"
            control={control}
            render={({ field }) => (
              <TextField {...field} label="Phone" size="small" fullWidth />
            )}
          />

          <Controller
            name="dob"
            control={control}
            render={({ field: { value, onChange, ...restField } }) => (
              <DatePicker
                {...restField}
                value={value && dayjs(value).isValid() ? dayjs(value) : null}
                onChange={(newValue) => onChange(newValue || null)}
                label="Date of Birth"
                format="DD-MM-YYYY"
                error={!!errors.dob}
                helperText={errors.dob?.message}
                fullWidth
                slotProps={{ textField: { size: "small" } }}
              />
            )}
          />

          <Controller
            name="biometricStatus"
            control={control}
            rules={{ required: "Biometric status is required" }}
            render={({ field }) => (
              <TextField
                {...field}
                select
                className="md:col-span-2"
                label="Biometric Status"
                size="small"
                fullWidth
                error={!!errors?.biometricStatus}
                helperText={errors?.biometricStatus?.message}
              >
                {BIOMETRIC_OPTIONS.map((option) => (
                  <MenuItem key={option} value={option}>
                    {option}
                  </MenuItem>
                ))}
              </TextField>
            )}
          />

        </form>
      </CommonManageModal>

      <ConfirmationModal
        open={Boolean(memberToDelete)}
        title={
          canViewDisabledMembers
            ? "Permanently Delete Member"
            : "Delete Member"
        }
        message={
          canViewDisabledMembers
            ? "Are you sure you want to permanently delete this member?"
            : "Are you sure you want to delete this member?"
        }
        confirmText="Yes"
        cancelText="No"
        isLoading={isDeletePending}
        confirmIcon={MdDeleteForever}
        cancelIcon={MdClose}
        onClose={() => setMemberToDelete(null)}
        onConfirm={() => deleteMember(getMemberId(memberToDelete))}
      />
      <ConfirmationModal
        open={Boolean(memberToRestore)}
        title="Restore Member"
        message="Are you sure you want to restore this member?"
        confirmText="Restore"
        cancelText="No"
        isLoading={isRestorePending}
        confirmIcon={MdOutlineRestore}
        cancelIcon={MdClose}
        onClose={() => setMemberToRestore(null)}
        onConfirm={() => restoreMember(getMemberId(memberToRestore))}
      />
    </div>
  );
};

export default AdminClientMembers;
