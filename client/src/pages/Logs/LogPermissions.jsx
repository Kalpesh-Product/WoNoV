import { useQuery } from "@tanstack/react-query";
import { useLocation, useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import {
  MdAdminPanelSettings,
  MdApps,
  MdBadge,
  MdCoffee,
  MdConfirmationNumber,
  MdHistory,
  MdInventory2,
  MdLocalPrintshop,
  MdLogin,
  MdMeetingRoom,
  MdPeople,
} from "react-icons/md";

import useAxiosPrivate from "../../hooks/useAxiosPrivate";
import { PERMISSIONS } from "../../constants/permissions";
import {
  getModuleDisplayName,
  groupPermissionsByModule,
} from "../../utils/permissionModules";

const moduleIcons = {
  auth: MdLogin,
  assets: MdInventory2,
  tickets: MdConfirmationNumber,
  visitors: MdPeople,
  printout: MdLocalPrintshop,
  meetings: MdMeetingRoom,
  admin: MdAdminPanelSettings,
  cafe: MdCoffee,
  profile: MdBadge,
};

const LogPermissions = () => {
  const axios = useAxiosPrivate();
  const navigate = useNavigate();
  const location = useLocation();
  const selectedEmployee = useSelector((state) => state.hr.selectedEmployee);
  const user = selectedEmployee || location.state?.user;

  const { data: accessProfile, isLoading } = useQuery({
    queryKey: ["userPermissions", user?._id],
    queryFn: async () => {
      const response = await axios.get(
        `/api/access/user-permissions/${user._id}`,
      );
      return response.data;
    },
    enabled: Boolean(user?._id),
  });

  if (!user?._id) {
    return (
      <div className="bg-white p-4">
        <div className="flex flex-col gap-3">
          <span className="text-content">No employee selected.</span>
          <button
            type="button"
            className="text-subtitle text-primary underline w-fit"
            onClick={() => navigate("/app/logs")}
          >
            Back to departments
          </button>
        </div>
      </div>
    );
  }

  const grantedPermissions = new Set(accessProfile?.permissions || []);
  const groupedPermissions = groupPermissionsByModule(PERMISSIONS);
  const accessibleModules = Object.entries(groupedPermissions).filter(
    ([, permissions]) =>
      permissions.some((permission) =>
        grantedPermissions.has(permission.action),
      ),
  );

  const hiddenCards = new Set(["AUTH", "SIDEBAR"]);

  const cards = [
    ["auth", []],
    ...accessibleModules.filter(([module]) => !hiddenCards.has(module)),
  ];

  return (
    <div className="p-4">
      <section className="overflow-hidden rounded-2xl border border-[#dce3ed] bg-white shadow-[0_4px_14px_rgba(15,23,42,0.08)]">
        <header className="flex items-center gap-4 border-b border-[#e1e7ef] bg-[#fafafb] px-5 py-4">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-[#0A2472] text-white shadow-sm">
            <MdHistory aria-hidden="true" size={23} />
          </span>
          <h2 className="text-title font-pmedium uppercase text-[#1e3d73]">Manage Logs</h2>
        </header>

        <div className="p-4 sm:p-5">
          {isLoading ? (
            <div className="text-content">Loading modules...</div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {cards.map(([module]) => {
                const moduleName = module.toLowerCase();
                const ModuleIcon = moduleIcons[moduleName] || MdApps;

                return (
                  <button
                    key={module}
                    type="button"
                    className="flex min-h-20 w-full items-center justify-between gap-4 rounded-[20px] border border-slate-100 border-l-[5px] border-l-[#0A2472] bg-white px-5 py-3 text-left shadow-[0_4px_16px_rgba(15,23,42,0.07)] transition-colors hover:bg-[#f8fbff] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A2472]"
                    onClick={() =>
                      navigate(moduleName, {
                        state: { module: moduleName, user },
                      })
                    }
                  >
                    <span className="min-w-0 break-words text-sm font-pmedium uppercase tracking-[0.12em] text-[#0A2472]">
                      {getModuleDisplayName(module)}
                    </span>
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#eff5ff] text-[#0A2472]">
                      <ModuleIcon aria-hidden="true" size={21} />
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

export default LogPermissions;
