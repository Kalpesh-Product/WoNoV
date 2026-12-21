import React, { useEffect, useState } from "react";
import {
  Avatar,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Checkbox,
  Paper,
  Grid,
} from "@mui/material";
import { useLocation, useNavigate } from "react-router-dom";
import useAxiosPrivate from "../../hooks/useAxiosPrivate";
import { useQuery, useQueryClient, useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import Abrar from "../../assets/abrar.jpeg";
import PrimaryButton from "../../components/PrimaryButton";
import { toast } from "sonner";
import { setSelectedEmployeeMongoId } from "../../redux/slices/hrSlice";
import { useSelector } from "react-redux";
import {
  MdAccountBalance,
  MdAdminPanelSettings,
  MdApps,
  MdAssessment,
  MdAssignment,
  MdBuild,
  MdBusiness,
  MdComputer,
  MdConfirmationNumber,
  MdDescription,
  MdEmail,
  MdGroups,
  MdInventory2,
  MdLocalCafe,
  MdLocalPrintshop,
  MdLocationOn,
  MdLockOutline,
  MdMeetingRoom,
  MdMenu,
  MdPeople,
  MdPerson,
  MdPhone,
  MdShowChart,
  MdStorefront,
  MdTrendingUp,
  MdWeb,
} from "react-icons/md";

const moduleIcons = {
  ACCESS: MdLockOutline,
  ADMIN: MdAdminPanelSettings,
  ASSETS: MdInventory2,
  CAFE: MdLocalCafe,
  FINANCE: MdAccountBalance,
  FINANCE1: MdAccountBalance,
  FRONTEND: MdWeb,
  HR: MdGroups,
  INVESTOR: MdTrendingUp,
  IT: MdComputer,
  KRAKPA: MdAssessment,
  MAINTENANCE: MdBuild,
  MEETINGS: MdMeetingRoom,
  PERFORMANCE: MdShowChart,
  PRINTOUT: MdLocalPrintshop,
  PROFILE: MdPerson,
  REPORTS: MdDescription,
  SALES: MdStorefront,
  SALES1: MdStorefront,
  SIDEBAR: MdMenu,
  TASKS: MdAssignment,
  TICKETS: MdConfirmationNumber,
  VISITORS: MdPeople,
};

const AccessProfile = () => {
  const location = useLocation();
  const axios = useAxiosPrivate();
  const queryClient = useQueryClient();
  const [editing, setEditing] = useState(false);
  // const { user } = location.state || {};
  const navigate = useNavigate();

  const { register, setValue, handleSubmit, watch } = useForm({
    defaultValues: { permissions: [] },
  });

  const user = useSelector((state) => state.hr.selectedEmployee);
  const selectedUser = user || location.state?.user;
  const isActive = selectedUser?.status === "Active" || selectedUser?.status === true;
  const profileInfoRows = [
    { icon: MdEmail, label: "Email", value: selectedUser?.email },
    { icon: MdPhone, label: "Phone", value: selectedUser?.phone },
    { icon: MdBusiness, label: "Department", value: selectedUser?.department },
    { icon: MdLocationOn, label: "Work Location", value: selectedUser?.workLocation },
  ];

  const { data: permissionCatalogue = {}, isPending: isCataloguePending, isError: isCatalogueError } = useQuery({
    queryKey: ['permissionCatalogue'],
    queryFn: async () => (await axios.get('/api/access/permission-catalogue')).data,
  });

  const fetchUserPermissions = async () => {
    if (!user?._id) return null;
    const response = await axios.get(
      `/api/access/user-permissions/${user._id}`,
    );
    return response.data;
  };

  const {
    data: accessProfile,
    isPending,
    isError,
  } = useQuery({
    queryKey: ["userPermissions", user?._id],
    queryFn: fetchUserPermissions,
    enabled: !!user?._id,
  });

  const mutation = useMutation({
    mutationFn: async (data) => {
      console.log("data ", data);
      const response = await axios.post(
        `/api/access/modify-permissions/${user._id}`,
        {
          permissions: data.permissions,
        },
      );
      return response.data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({
        queryKey: ["userPermissions", user?._id],
      });
      toast.success(data.message || "UPDATED");
      setEditing(false);
      window.location.reload(); // ✅ refresh the page
    },

    onError: (error) => {
      toast.error(error.response.data.message);
    },
  });

  useEffect(() => {
    if (accessProfile?.permissions) {
      setValue("permissions", accessProfile.permissions);
    }
  }, [accessProfile, setValue]);

  const groupPermissionsByModule = (permissionsObj) => {
    const grouped = {};
    Object.entries(permissionsObj).forEach(
      ([key, { value, type, access, title }]) => {
        const [module] = key.split("_");

        if (!grouped[module]) grouped[module] = [];

        grouped[module].push({
          key,
          action: value,
          type,
          access: access,
          title: title,
          label: value
            .split("_")
            .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
            .join("_"),
        });
      },
    );
    return grouped;
  };

  const groupedPermissions = groupPermissionsByModule(permissionCatalogue);
  const userPermissionSet = new Set(accessProfile?.permissions || []);
  const formPermissions = new Set(watch("permissions") || []);

  const togglePermission = (permission) => {
    const current = new Set(watch("permissions") || []);
    if (current.has(permission)) {
      current.delete(permission);
    } else {
      current.add(permission);
    }
    setValue("permissions", Array.from(current));
  };

  if (isPending || isCataloguePending) {
    return (
      <div className="flex justify-center items-center h-screen">
        <p className="text-lg font-semibold">Loading user permissions...</p>
      </div>
    );
  }

  if (isError || isCatalogueError) {
    return (
      <div className="flex justify-center items-center h-screen">
        <p className="text-lg font-semibold text-red-500">
          Failed to load permissions.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-white p-4 flex flex-col gap-4">
      {/* User Details */}
      <section className="flex flex-col items-center gap-4 rounded-2xl border border-[#e3e9f1] bg-white px-5 py-4 shadow-[0_2px_8px_rgba(15,23,42,0.06)] xl:grid xl:grid-cols-[minmax(620px,1fr)_minmax(420px,0.9fr)] xl:items-center xl:gap-6">
        <div className="flex flex-col items-center text-center xl:self-stretch xl:border-r xl:border-borderGray xl:pr-6 xl:text-left xl:flex-row xl:gap-6">
          <div className="shrink-0 overflow-hidden rounded-full">
            <Avatar
              src={selectedUser?.profilePicture}
              style={{ backgroundColor: selectedUser?.avatarColor || "#1976d2", width: 160, height: 160, fontSize: "3.5rem" }}
            >
              {selectedUser?.name?.charAt(0)}
            </Avatar>
          </div>
          <div className="flex flex-col items-center xl:items-start">
            <h2 className="mt-2 break-words text-[22px] font-pbold leading-snug text-primary xl:mt-0">{selectedUser?.name}</h2>
            {selectedUser?.designation && <p className="break-words text-[16px] text-[#4b5b7a]">{Array.isArray(selectedUser.designation) ? selectedUser.designation.join(", ") : selectedUser.designation}</p>}
            <span className={`mt-1 inline-flex items-center rounded-full px-3 py-1 text-xs font-pmedium text-white ${isActive ? "bg-green-600" : "bg-gray-400"}`}>
              {isActive ? "Active" : "Inactive"}
            </span>
          </div>
        </div>

        <div className="flex w-full flex-col gap-3 border-t border-borderGray pt-3 xl:self-center xl:border-t-0 xl:pt-0">
          {profileInfoRows.map(({ icon: Icon, label, value }) => (
            <div key={label} className="flex min-w-0 items-center gap-2">
              <Icon size={16} className="shrink-0 text-primary" aria-hidden="true" />
              <span className="w-[150px] shrink-0 whitespace-nowrap text-[16px] text-gray-600">{label} :</span>
              <span className="min-w-0 break-words text-left text-[16px] text-gray-500">{value || "—"}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="overflow-hidden rounded-2xl border border-[#dce3ed] bg-white shadow-[0_4px_14px_rgba(15,23,42,0.08)]">
        <header className="flex items-center gap-4 border-b border-[#e1e7ef] bg-[#fafafb] px-5 py-4">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-[#0A2472] text-white shadow-sm">
            <MdLockOutline aria-hidden="true" size={23} />
          </span>
          <h2 className="text-title font-pmedium uppercase text-[#1e3d73]">Manage Access</h2>
        </header>
        <div className="grid gap-4 p-4 sm:grid-cols-2 sm:p-5 lg:grid-cols-3">
          {Object.entries(groupedPermissions).map(([module, permissions]) => {
            const ModuleIcon = moduleIcons[module] || MdApps;
            return (
              <button
                key={module}
                type="button"
                className="relative flex flex-col gap-2 rounded-lg border border-[#e3e9f1] bg-white p-4 pr-16 text-left shadow-[0_2px_8px_rgba(15,23,42,0.06)] hover:bg-[#f8fbff]"
                onClick={() =>
                  navigate(`${module}`, {
                    state: {
                      module,
                      permissions,
                      user: selectedUser,
                      currentPermissions: accessProfile?.permissions || [],
                    },
                  })
                }
              >
                <span className="text-subtitle font-pmedium">
                  {module === "KRAKPA"
                    ? "KRA & KPA"
                    : module.charAt(0).toUpperCase() + module.slice(1)}
                </span>
                <span className="text-content">{permissions.length} permissions</span>
                <span className="absolute right-4 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-lg bg-[#eeeeee] text-[#404040]">
                  <ModuleIcon aria-hidden="true" size={20} />
                </span>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
};

export default AccessProfile;
