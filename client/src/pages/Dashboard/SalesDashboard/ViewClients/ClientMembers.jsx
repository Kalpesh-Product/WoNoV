import React, { useEffect, useMemo, useState } from "react";
import { Outlet, useParams } from "react-router-dom";
import AgTable from "../../../../components/AgTable";
import { Chip, MenuItem, TextField } from "@mui/material";
import { useDispatch, useSelector } from "react-redux";
import humanDate from "../../../../utils/humanDateForamt";
import ThreeDotMenu from "../../../../components/ThreeDotMenu";
import CommonManageModal from "../../../../components/Forms/CommonManageModal";
import { Controller, useForm } from "react-hook-form";
import { DatePicker } from "@mui/x-date-pickers";
import dayjs from "dayjs";
import { toast } from "sonner";
import useAxiosPrivate from "../../../../hooks/useAxiosPrivate";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import useAuth from "../../../../hooks/useAuth";
import StatusChip from "../../../../components/StatusChip";
import { setSelectedClient } from "../../../../redux/slices/clientSlice";

const normalizeValue = (value) => String(value || "").trim().toLowerCase();
const normalizeClientKey = (value) =>
  String(value || "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");
const getCurrentMemberId = (member) => member?._id || member?.id || member?.employeeName;
const getNextMembersAfterDelete = (members = [], memberId, preserveDeleted) =>
  preserveDeleted
    ? members.map((member) =>
        getCurrentMemberId(member) === memberId
          ? {
              ...member,
              isDeleted: true,
              isActive: false,
              status: false,
              biometricStatus: "Revoke",
            }
          : member,
      )
    : members.filter((member) => getCurrentMemberId(member) !== memberId);

const getMemberId = (member) => member?._id || member?.id || member?.employeeName;
const getRoleTitles = (user) =>
  (Array.isArray(user?.role) ? user.role : [])
    .map((role) => normalizeValue(role?.roleTitle || role))
    .filter(Boolean);
const getDepartmentNames = (user) =>
  (Array.isArray(user?.departments) ? user.departments : [])
    .map((department) => normalizeValue(department?.name || department?.departmentName || department))
    .filter(Boolean);
const canViewDeletedMembers = (user) => {
  const roleTitles = getRoleTitles(user);
  const departmentNames = getDepartmentNames(user);

  if (roleTitles.some((role) => ["master admin", "super admin"].includes(role))) {
    return true;
  }

  return (
    roleTitles.some((roleTitle) =>
      roleTitle.includes("air tech department") || roleTitle.includes("air tech"),
    ) ||
    departmentNames.some((departmentName) =>
      departmentName.includes("air tech department") ||
      departmentName.includes("air tech"),
    )
  );
};

const ClientMembers = () => {
  const axios = useAxiosPrivate();
  const queryClient = useQueryClient();
  const dispatch = useDispatch();
  const { auth } = useAuth();
  const { clientName } = useParams();
  const selectedClient = useSelector((state) => state.client.selectedClient);
  const [members, setMembers] = useState([]);
  const [openEditModal, setOpenEditModal] = useState(false);
  const [selectedMemberId, setSelectedMemberId] = useState(null);
  const canViewDisabledMembers = useMemo(
    () => canViewDeletedMembers(auth?.user),
    [auth?.user],
  );

  const routeClientKey = normalizeClientKey(decodeURIComponent(clientName || ""));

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
      return clients.find(
        (client) =>
          normalizeClientKey(client?._id) === routeClientKey ||
          normalizeClientKey(client?.clientName) === routeClientKey ||
          normalizeClientKey(client?._id) ===
            normalizeClientKey(selectedClient?._id || selectedClient?.clientName) ||
          normalizeClientKey(client?.clientName) ===
            normalizeClientKey(selectedClient?._id || selectedClient?.clientName),
      );
    },
  });

  const resolvedClient = useMemo(() => {
    if (freshClientData) return freshClientData;

    const selectedClientKey = normalizeClientKey(
      selectedClient?._id || selectedClient?.clientName,
    );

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
  }, [freshClientData, routeClientKey, selectedClient]);

  const { data: clientMembersData } = useQuery({
    queryKey: ["salesClientMembers", resolvedClient?._id, resolvedClient?.clientName],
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
      email: "",
      phone: "",
      dob: null,
      isActive: true,
    },
  });

  const handleEditMember = (member) => {
    setSelectedMemberId(member._id || member.id || member.employeeName);
    reset({
      employeeName: member.employeeName || "",
      email: member.email || "",
      phone: member.mobileNo || member.phone || "",
      dob: member.rawDob && dayjs(member.rawDob).isValid() ? dayjs(member.rawDob) : null,
      isActive:
        typeof member?.isActive === "boolean"
          ? member.isActive
          : member?.status === "Active",
    });
    setOpenEditModal(true);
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
      let updatedMembers = [];

      setMembers((prev) => {
        updatedMembers = prev.map((member) => {
          const currentMemberId = member._id || member.id || member.employeeName;

          if (currentMemberId !== variables.memberId) {
            return member;
          }

          return updatedMember ? { ...member, ...updatedMember } : member;
        });

        return updatedMembers;
      });

      dispatch(
        setSelectedClient({
          ...selectedClient,
          members: updatedMembers,
        }),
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

  const { mutate: updateMemberStatus } = useMutation({
    mutationFn: async ({ memberId, isActive }) => {
      const response = await axios.patch(
        `/api/sales/co-working-member/${memberId}/status`,
        { isActive },
      );
      return response.data;
    },
    onSuccess: (response, variables) => {
      let updatedMembers = [];

      setMembers((prev) => {
        updatedMembers = prev.map((member) => {
          const currentMemberId = member._id || member.id || member.employeeName;

          if (currentMemberId !== variables.memberId) {
            return member;
          }

          return {
            ...member,
            isActive: variables.isActive,
            status: variables.isActive ? "Active" : "Inactive",
            biometricStatus: response?.data?.biometricStatus || member.biometricStatus,
          };
        });

        return updatedMembers;
      });

      dispatch(
        setSelectedClient({
          ...selectedClient,
          members: updatedMembers,
        }),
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

  const { mutate: deleteMember, isPending: isDeletePending } = useMutation({
    mutationFn: async (memberId) => {
      const response = await axios.delete(`/api/sales/co-working-member/${memberId}`);
      return response.data;
    },
    onSuccess: (response, memberId) => {
      const updatedMembers = getNextMembersAfterDelete(
        members,
        memberId,
        canViewDisabledMembers,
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
              }
            : current,
      );
      queryClient.setQueryData(
        ["salesClientMembers", resolvedClient?._id, resolvedClient?.clientName],
        updatedMembers,
      );
      queryClient.invalidateQueries({ queryKey: ["clientsData"] });
      queryClient.invalidateQueries({ queryKey: ["co-working-clients"] });
      queryClient.invalidateQueries({ queryKey: ["biometricAccessClientsData"] });
      queryClient.invalidateQueries({ queryKey: ["biometricAccessClient"] });
      queryClient.invalidateQueries({ queryKey: ["selectedCoWorkingClient"] });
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
    const selectedMember = members.find((member) => {
      const currentMemberId = member._id || member.id || member.employeeName;
      return currentMemberId === selectedMemberId;
    });

    if (!selectedMember || !selectedMemberId) {
      toast.error("Unable to find selected member");
      return;
    }

    const payload = {
      name: data.employeeName?.trim(),
      designation: selectedMember.designation,
      email: data.email?.trim() || selectedMember.email,
      phone: data.phone?.trim() || selectedMember.mobileNo || selectedMember.phone,
      bloodGroup: selectedMember.bloodGroup,
      dob: data.dob
        ? dayjs(data.dob).format("YYYY-MM-DD")
        : selectedMember.dob
          ? dayjs(selectedMember.dob).format("YYYY-MM-DD")
          : undefined,
      emergencyName: selectedMember.emergencyName,
      emergencyNo: selectedMember.emergencyNo,
      biometricStatus: selectedMember.biometricStatus,
      dateOfJoining: selectedMember.dateOfJoining
        ? dayjs(selectedMember.dateOfJoining).format("YYYY-MM-DD")
        : undefined,
      isActive: data.isActive,
    };

    updateMember({ memberId: selectedMemberId, payload });
  };

  const handleToggleMemberStatus = (member) => {
    const memberId = member._id || member.id || member.employeeName;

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
        srno: index + 1,
        employeeName: item.employeeName,
        dob: humanDate(item.dob),
        rawDob: item.dob,
        mobileNo: item.mobileNo || 0,
        email: item.email || "N/A",
        status:
          item?.isDeleted
            ? false
            : typeof item?.isActive === "boolean"
            ? item.isActive
            : item?.status === "Active",
        isDeleted: Boolean(item?.isDeleted),
      })),
    [visibleMembers],
  );

  const memberStats = useMemo(() => {
    const activeCount = memberData.filter(
      (member) => !member.isDeleted && member.status,
    ).length;
    const inactiveCount = memberData.filter(
      (member) => !member.isDeleted && !member.status,
    ).length;
    const disabledCount = memberData.filter((member) => member.isDeleted).length;

    return { activeCount, inactiveCount, disabledCount, total: memberData.length };
  }, [memberData]);

  const viewEmployeeColumns = [
    { field: "srno", headerName: "SR No" },
    {
      field: "employeeName",
      headerName: "Member Name",
      cellRenderer: (params) => <span>{params.value}</span>,
    },
    { field: "dob", headerName: "DOB" },
    { field: "mobileNo", headerName: "Mobile No." },
    { field: "email", headerName: "Email", flex: 1 },
    {
      field: "status",
      headerName: "Status",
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
      width: 150,
      minWidth: 150,
      pinned: "right",
      sortable: false,
      filter: false,
      cellRenderer: (params) => (
        <ThreeDotMenu
          rowId={params.data.srno}
          menuItems={[
            {
              label: "Edit",
              onClick: () => handleEditMember(params.data),
              disabled: params.data?.isDeleted,
            },
            {
              label: params.data.status ? "Mark As Inactive" : "Mark As Active",
              onClick: () => handleToggleMemberStatus(params.data),
              disabled: params.data?.isDeleted,
            },
            {
              label: "Delete",
              onClick: () => deleteMember(getMemberId(params.data)),
              disabled: params.data?.isDeleted || isDeletePending,
            },
          ]}
        />
      ),
    },
  ];

  return (
    <div>
      <div className="w-full">
        <>
          <AgTable
            containerClassName="visitor-team-members-table coworking-client-members-table"
            key={selectedClient?._id}
            search={true}
            searchColumn="Email"
            searchAlignment="left"
            titleDivider
            tableTitle={`${selectedClient?.clientName || "Client"} Members`}
            data={memberData}
            columns={viewEmployeeColumns}
            getRowStyle={(params) =>
              params.data?.isDeleted
                ? { backgroundColor: "#f4f4f4", color: "#7a7a7a" }
                : undefined
            }
            titleRightContent={
              <div className="flex items-center gap-2 flex-wrap">
                <StatusChip status="Total" count={memberStats.total} variant="count" />
                <StatusChip status="Active" count={memberStats.activeCount} variant="count" />
                <StatusChip status="Inactive" count={memberStats.inactiveCount} variant="count" />
                {canViewDisabledMembers ? (
                  <StatusChip status="Disabled" count={memberStats.disabledCount} variant="count" />
                ) : null}
              </div>
            }
            exportData
            exportButtonExternalStyles="!border-slate-200 !bg-white !text-[#0A2472] hover:!bg-slate-50"
            rowHeight={46}
          />
        </>
      </div>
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
        formId="edit-member-form"
        submitLabel="Submit"
        submitDisabled={isSubmitting}
        onReset={() => reset()}
        formSectionTitle="Member Details"
      >
        <form
          id="edit-member-form"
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
            name="isActive"
            control={control}
            render={({ field }) => (
              <TextField
                {...field}
                select
                label="Status"
                size="small"
                fullWidth
                value={field.value ? "active" : "inactive"}
                onChange={(event) =>
                  field.onChange(event.target.value === "active")
                }
              >
                <MenuItem value="active">Active</MenuItem>
                <MenuItem value="inactive">Inactive</MenuItem>
              </TextField>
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

        </form>
      </CommonManageModal>
    </div>
  );
};

export default ClientMembers;
