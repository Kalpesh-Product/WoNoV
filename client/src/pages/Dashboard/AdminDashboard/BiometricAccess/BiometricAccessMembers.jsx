import { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useLocation, useParams } from "react-router-dom";
import { Controller, useForm } from "react-hook-form";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Chip, MenuItem, Skeleton, TextField } from "@mui/material";
import { DatePicker } from "@mui/x-date-pickers";
import dayjs from "dayjs";
import { toast } from "sonner";
import { HiOutlinePencilSquare } from "react-icons/hi2";
import { MdOutlineSend } from "react-icons/md";
import AgTable from "../../../../components/AgTable";
import MuiModal from "../../../../components/MuiModal";
import CommonManageModal from "../../../../components/Forms/CommonManageModal";
import PageFrame from "../../../../components/Pages/PageFrame";
import PrimaryButton from "../../../../components/PrimaryButton";
import ThreeDotMenu from "../../../../components/ThreeDotMenu";
import useAxiosPrivate from "../../../../hooks/useAxiosPrivate";
import { setSelectedClient } from "../../../../redux/slices/clientSlice";
import StatusChip from "../../../../components/StatusChip";
import useAuth from "../../../../hooks/useAuth";

const normalizeValue = (value) => String(value || "").trim().toLowerCase();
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

const BiometricAccessMembers = () => {
    const axios = useAxiosPrivate();
    const queryClient = useQueryClient();
    const dispatch = useDispatch();
    const { auth } = useAuth();
    const location = useLocation();
    const { clientName } = useParams();
    const selectedClient = useSelector((state) => state.client.selectedClient);
    const [members, setMembers] = useState([]);
    const [openEditModal, setOpenEditModal] = useState(false);
    const [selectedMemberId, setSelectedMemberId] = useState(null);
    const [selectedMemberFilter, setSelectedMemberFilter] = useState("all");
    const canViewDisabledMembers = useMemo(
        () => canViewDeletedMembers(auth?.user),
        [auth?.user],
    );

    const isItDashboard = location.pathname.includes("/IT-dashboard/");
    const canEditAllFields = !isItDashboard;
    const decodedClientName = decodeURIComponent(clientName || "");
    const routeClientKey = normalizeClientKey(decodedClientName);

    const isSameClient = (client) => {
        if (!client) return false;

        const clientIdKey = normalizeClientKey(client?._id);
        const clientNameKey = normalizeClientKey(client?.clientName);

        return (
            Boolean(routeClientKey) &&
            (clientIdKey === routeClientKey || clientNameKey === routeClientKey)
        );
    };

    const { reset, control, handleSubmit, formState: { errors } } = useForm({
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

    const isClientQueryEnabled = Boolean(
        decodedClientName || selectedClient?._id || selectedClient?.clientName,
    );
    const { data: clientData, isPending: isClientPending } = useQuery({
        queryKey: ["biometricAccessClient", decodedClientName, selectedClient?._id],
        enabled: isClientQueryEnabled,
        queryFn: async () => {
            const response = await axios.get("/api/sales/co-working-clients");
            const clients = Array.isArray(response.data)
                ? response.data
                : Array.isArray(response.data?.data)
                    ? response.data.data
                    : [];
            return clients.find(
                (item) =>
                    normalizeClientKey(item?._id) === routeClientKey ||
                    normalizeClientKey(item?.clientName) === routeClientKey,
            );
        },
    });

    const resolvedClient = useMemo(() => {
        if (clientData) {
            return clientData;
        }

        if (isSameClient(selectedClient)) {
            return selectedClient;
        }

        return null;
    }, [clientData, selectedClient, routeClientKey]);

    const isMembersQueryEnabled = Boolean(resolvedClient?._id);
    const { data: clientMembersData, isPending: isMembersPending } = useQuery({
        queryKey: ["biometricAccessClientMembers", resolvedClient?._id, resolvedClient?.clientName],
        enabled: isMembersQueryEnabled,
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

    const { mutate: updateMember, isPending: isSubmitting } = useMutation({
        mutationFn: async ({ memberId, payload }) => {
            const response = await axios.patch(`/api/sales/co-working-member/${memberId}`, payload);
            return response.data;
        },
        onSuccess: (response, variables) => {
            let updatedMembers = [];

            setMembers((prev) => {
                updatedMembers = prev.map((member) =>
                    getMemberId(member) === variables.memberId
                       ? {
                            ...member,
                            isDeleted: Boolean(member?.isDeleted),
                            isActive: member?.isDeleted ? false : variables.isActive,
                            status: member?.isDeleted
                                ? false
                                : variables.isActive
                                    ? "Active"
                                    : "Inactive",
                            biometricStatus: normalizeBiometricStatus(
                                response?.data?.biometricStatus,
                            ),
                        }
                        : member,
                );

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
            toast.error(error?.response?.data?.message || error?.message || "Failed to update member");
        },
    });

    const { mutate: updateMemberStatus } = useMutation({
        mutationFn: async ({ memberId, isActive }) => {
            const response = await axios.patch(`/api/sales/co-working-member/${memberId}/status`, { isActive });
            return response.data;
        },
        onSuccess: (response, variables) => {
            let updatedMembers = [];

            setMembers((prev) => {
                updatedMembers = prev.map((member) =>
                    getMemberId(member) === variables.memberId
                        ? {
                            ...member,
                            isActive: variables.isActive,
                            status: variables.isActive ? "Active" : "Inactive",
                            biometricStatus: normalizeBiometricStatus(
                                response?.data?.biometricStatus,
                            ),
                        }
                        : member,
                );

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
                error?.response?.data?.message || error?.message || "Failed to update member status",
            );
        },
    });

    const handleUpdateMember = (data) => {
        const selectedMember = members.find((member) => getMemberId(member) === selectedMemberId);

        if (!selectedMember || !selectedMemberId) {
            toast.error("Unable to find selected member");
            return;
        }

        if (selectedMember?.isDeleted) {
            toast.error("Deleted member cannot be edited");
            return;
        }

        const payload = {
            name: canEditAllFields ? data.employeeName?.trim() : selectedMember.employeeName,
            gender: canEditAllFields ? data.gender : selectedMember.gender,
            designation: selectedMember.designation,
            email: canEditAllFields ? data.email?.trim() || selectedMember.email : selectedMember.email,
            phone: canEditAllFields
                ? data.phone?.trim() || selectedMember.mobileNo || selectedMember.phone
                : selectedMember.mobileNo || selectedMember.phone,
            bloodGroup: selectedMember.bloodGroup,
            dob: canEditAllFields
                ? data.dob
                    ? dayjs(data.dob).format("YYYY-MM-DD")
                    : selectedMember.dob
                        ? dayjs(selectedMember.dob).format("YYYY-MM-DD")
                        : undefined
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
            typeof member?.isActive === "boolean" ? member.isActive : member?.status === "Active";

        if (member?.isDeleted) {
            toast.error("Deleted member status cannot be changed");
            return;
        }

        updateMemberStatus({ memberId, isActive: !currentStatus });
    };

    const memberData = useMemo(
        () =>
            visibleMembers.map((item, index) => ({
                ...item,
                srNo: index + 1,
                clientName: selectedClient?.clientName || "",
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
        const active = memberData.filter((member) => !member.isDeleted && member.status).length;
        const inactive = memberData.filter((member) => !member.isDeleted && !member.status).length;
        const disabled = memberData.filter((member) => member.isDeleted).length;

        return { total, active, inactive, disabled };
    }, [memberData]);

    const filteredMemberData = useMemo(() => {
        if (selectedMemberFilter === "all") return memberData;

        if (selectedMemberFilter === "active") {
            return memberData.filter((member) => !member.isDeleted && member.status);
        }

        if (selectedMemberFilter === "inactive") {
            return memberData.filter((member) => !member.isDeleted && !member.status);
        }

        if (selectedMemberFilter === "disabled") {
            return memberData.filter((member) => member.isDeleted);
        }

        return memberData.filter(
            (member) =>
                normalizeBiometricStatus(member.biometricStatus).toLowerCase() ===
                selectedMemberFilter,
        );
    }, [memberData, selectedMemberFilter]);

    const isMembersLoading =
        (isClientQueryEnabled && isClientPending) ||
        (isMembersQueryEnabled && isMembersPending);

    const columns = [
        {
            field: "srNo",
            headerName: "Sr No",
            width: 100,
            sortable: false,
            valueGetter: (params) => (params.node?.rowIndex ?? -1) + 1,
        },
        { field: "clientName", headerName: "Company Name", flex: 1,hide:true },
        { field: "employeeName", headerName: "Member Name", flex: 1 },
        {field:"gender", headerName: "Gender",hide:true},
        { field: "email", headerName: "Email", flex: 1 },
        {field: "dob", headerName: "DOB",hide:true, cellRenderer: (params) => params.value ? dayjs(params.value).format("DD-MM-YYYY") : "-"},
        { field: "phone", headerName: "Phone No", flex: 1 },
        {
            field: "biometricStatus",
            headerName: "Biometric Status",
            flex: 1,
            cellRenderer: (params) => {
                const status = params.value || "Pending";
                const palette = {
                    Pending: { backgroundColor: "#FFECC5", color: "#CC8400" },
                    Approved: { backgroundColor: "#D4F8D4", color: "#0A7A0A" },
                    Revoke: { backgroundColor: "#FDE2E1", color: "#B42318" },
                };
                const { backgroundColor, color } = palette[status] || palette.Pending;
                return <Chip label={status} style={{ backgroundColor, color }} />;
            },
        },
        {
            field: "status",
            headerName: "Status",
            cellRenderer: (params) => {
                const status = params.data?.isDeleted
                    ? "Disabled"
                    : params.value
                        ? "Active"
                        : "Inactive";
                const palette = {
                    Inactive: { backgroundColor: "#FFECC5", color: "#CC8400" },
                    Active: { backgroundColor: "#90EE90", color: "#006400" },
                    Disabled: { backgroundColor: "#D3D3D3", color: "#666666" },
                };
                const { backgroundColor, color } = palette[status] || palette.Disabled;
                return <Chip label={status} style={{ backgroundColor, color }} />;
            },
        },
        {
            field: "actions",
            headerName: "Actions",
            cellRenderer: (params) => {
                const menuItems = [{
                    label: "Edit",
                    onClick: () => handleEditMember(params.data),
                    disabled: params.data?.isDeleted,
                }];

                if (canEditAllFields) {
                    menuItems.push({
                        label: params.data.status ? "Mark As Inactive" : "Mark As Active",
                        onClick: () => handleToggleMemberStatus(params.data),
                        disabled: params.data?.isDeleted,
                    });
                }

                return <ThreeDotMenu rowId={params.data.srNo} menuItems={menuItems} />;
            },
        },
    ];

    const biometricMembersTable = (
        <AgTable
            containerClassName={
                isItDashboard ? "meeting-reports-table book-meetings-table" : ""
            }
            searchAlignment={isItDashboard ? "left" : "right"}
            titleDivider={isItDashboard}
            exportButtonVariant={isItDashboard ? "light" : "primary"}
            titleFontSize={isItDashboard ? "1.125rem" : undefined}
            search
            searchColumn="Email"
            tableTitle={`${decodedClientName || selectedClient?.clientName || "Client"} - Biometric Access Members`}
            data={filteredMemberData}
            columns={columns}
            loading={isMembersLoading}
            toolbarActions={
                isItDashboard ? (
                    <TextField
                        select
                        size="small"
                        label="Select Filter"
                        value={selectedMemberFilter}
                        onChange={(event) => setSelectedMemberFilter(event.target.value)}
                        className="table-toolbar-filter-select shrink-0"
                        sx={{ width: 190, backgroundColor: "#fff" }}
                    >
                        <MenuItem value="all">All</MenuItem>
                        <MenuItem value="active">Active</MenuItem>
                        <MenuItem value="inactive">Inactive</MenuItem>
                        {canViewDisabledMembers ? (
                            <MenuItem value="disabled">Disabled</MenuItem>
                        ) : null}
                        <MenuItem value="pending">Pending</MenuItem>
                        <MenuItem value="revoke">Revoke</MenuItem>
                        <MenuItem value="approved">Approved</MenuItem>
                    </TextField>
                ) : undefined
            }
            getRowStyle={(params) =>
                params.data?.isDeleted
                    ? { backgroundColor: "#f4f4f4", color: "#7a7a7a" }
                    : undefined
            }
            titleRightContent={
                isMembersLoading ? (
                    <div className="flex items-center gap-2 flex-wrap" aria-busy="true">
                        <Skeleton variant="rounded" width={96} height={38} />
                        <Skeleton variant="rounded" width={96} height={38} />
                        <Skeleton variant="rounded" width={104} height={38} />
                        {canViewDisabledMembers ? (
                            <Skeleton variant="rounded" width={110} height={38} />
                        ) : null}
                    </div>
                ) : (
                    <div className="ml-auto flex items-center justify-end gap-2 flex-wrap">
                        <StatusChip status="Total" count={memberStats.total} variant="count" />
                        <StatusChip status="Active" count={memberStats.active} variant="count" />
                        <StatusChip status="Inactive" count={memberStats.inactive} variant="count" />
                        {canViewDisabledMembers ? (
                            <StatusChip status="Disabled" count={memberStats.disabled} variant="count" />
                        ) : null}
                    </div>
                )
            }
            exportData
        />
    );

    const closeEditModal = () => {
        setOpenEditModal(false);
        setSelectedMemberId(null);
    };

    const resetEditMemberForm = () => {
        const selectedMember = members.find(
            (member) => getMemberId(member) === selectedMemberId,
        );

        if (!selectedMember) return;

        reset({
            employeeName: selectedMember.employeeName || "",
            gender: selectedMember.gender || "",
            email: selectedMember.email || "",
            phone: selectedMember.mobileNo || selectedMember.phone || "",
            dob:
                selectedMember.dob && dayjs(selectedMember.dob).isValid()
                    ? dayjs(selectedMember.dob)
                    : null,
            biometricStatus: normalizeBiometricStatus(
                selectedMember.biometricStatus,
            ),
        });
    };

    const editMemberFormId = "it-biometric-member-edit-form";
    const EditMemberModal = isItDashboard ? CommonManageModal : MuiModal;
    const editMemberModalProps = isItDashboard
        ? {
            open: openEditModal,
            onClose: closeEditModal,
            title: "Edit Member",
            mode: "edit",
            headerIcon: HiOutlinePencilSquare,
            formSectionTitle: "Member Information",
            formId: editMemberFormId,
            submitLabel: "Submit",
            submitIcon: MdOutlineSend,
            submitLoading: isSubmitting,
            submitDisabled: isSubmitting,
            onReset: resetEditMemberForm,
            editWidthClass: "w-[min(94vw,760px)]",
            editMaxWidth: 760,
        }
        : {
            open: openEditModal,
            onClose: closeEditModal,
            title: "Edit Member",
        };

    return (
        <div className="p-4">
            <div className="w-full">
                {isItDashboard ? (
                    biometricMembersTable
                ) : (
                    <PageFrame>{biometricMembersTable}</PageFrame>
                )}
            </div>

            <EditMemberModal {...editMemberModalProps}>
                <form
                    id={isItDashboard ? editMemberFormId : undefined}
                    onSubmit={handleSubmit(handleUpdateMember)}
                    className={`grid grid-cols-1 gap-4 ${
                        isItDashboard ? "sm:grid-cols-2" : ""
                    }`}
                >
                    <TextField label="Company Name" value={decodedClientName || ""} size="small" fullWidth disabled />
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
                                disabled={!canEditAllFields}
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
                                disabled={!canEditAllFields}
                                error={!!errors?.gender}
                                helperText={errors?.gender?.message}
                            >
                                <MenuItem value="" disabled>Select Gender</MenuItem>
                                <MenuItem value="Male">Male</MenuItem>
                                <MenuItem value="Female">Female</MenuItem>
                            </TextField>
                        )}
                    />
                    <Controller
                        name="email"
                        control={control}
                        render={({ field }) => <TextField {...field} label="Email" size="small" fullWidth disabled={!canEditAllFields} />}
                    />
                    <Controller
                        name="phone"
                        control={control}
                        render={({ field }) => <TextField {...field} label="Phone" size="small" fullWidth disabled={!canEditAllFields} />}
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
                                disabled={!canEditAllFields}
                                slotProps={{ textField: { size: "small" } }}
                            />
                        )}
                    />
                    <div className={isItDashboard ? "sm:col-span-2" : ""}>
                        <Controller
                            name="biometricStatus"
                            control={control}
                            rules={{ required: "Biometric status is required" }}
                            render={({ field }) => (
                                <TextField
                                    {...field}
                                    select
                                    label="Biometric Status"
                                    size="small"
                                    fullWidth
                                    error={!!errors?.biometricStatus}
                                    helperText={errors?.biometricStatus?.message}
                                >
                                    {BIOMETRIC_OPTIONS.map((option) => (
                                        <MenuItem key={option} value={option}>{option}</MenuItem>
                                    ))}
                                </TextField>
                            )}
                        />
                    </div>

                    {!isItDashboard && (
                        <PrimaryButton
                            title="Submit"
                            type="submit"
                            isLoading={isSubmitting}
                        />
                    )}
                </form>
            </EditMemberModal>
        </div>
    );
};

export default BiometricAccessMembers;
