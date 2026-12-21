import React, { useState } from "react";
import { Avatar } from "@mui/material";
import PermissionsTable from "../../components/PermissionsTable";
import useAuth from "../../hooks/useAuth";
import { toast } from "sonner";
import PageFrame from "../../components/Pages/PageFrame";
import "../../components/Forms/FormLayout.css";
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
  MdEmail,
  MdEvent,
  MdGavel,
  MdGroups,
  MdHandshake,
  MdKeyboardArrowDown,
  MdLocalCafe,
  MdLocationOn,
  MdLockOutline,
  MdMeetingRoom,
  MdPeople,
  MdPerson,
  MdPhone,
  MdOutlineSecurity,
  MdSettings,
  MdTrendingUp,
  MdWeb,
} from "react-icons/md";

const permissionCardIcons = {
  finance: MdAccountBalance,
  sales: MdTrendingUp,
  hr: MdPeople,
  frontend: MdWeb,
  admin: MdAdminPanelSettings,
  maintenance: MdBuild,
  it: MdComputer,
  cafe: MdLocalCafe,
  legal: MdGavel,
  tickets: MdConfirmationNumber,
  meetings: MdMeetingRoom,
  tasks: MdAssignment,
  performance: MdAssessment,
  visitors: MdGroups,
  calendar: MdEvent,
  access: MdLockOutline,
  profile: MdPerson,
};

const AccessGrant = () => {
  const [selectedDepartment, setSelectedDepartment] = useState(null);
  const [expandedGroups, setExpandedGroups] = useState({ departments: false, apps: false, general: false });
  const { auth } = useAuth();

  const user = {
    name: `${auth?.user?.firstName} ${auth?.user?.lastName}`,
    email: auth?.user?.email,
    designation: auth?.user?.designation,
    status: true,
    avatarColor: "#1976d2",
    workLocation:
      auth?.user?.company?.workLocations?.[0]?.buildingName ??
      "Unknown Location",
  };
  const infoRows = [
    { icon: MdEmail, label: "Email", value: user.email },
    { icon: MdPhone, label: "Phone", value: auth?.user?.phone },
    { icon: MdBusiness, label: "Department", value: auth?.user?.departments?.map((department) => department?.name).filter(Boolean).join(", ") },
    { icon: MdLocationOn, label: "Work Location", value: user.workLocation },
  ];

  const departments = [
    {
      departmentId: "finance",
      departmentName: "Finance",
      modules: [
        {
          name: "Budgets",
          submodules: [
            {
              submoduleName: "Manage Budgets",
              grantedActions: ["View", "Edit"],
            },
            {
              submoduleName: "View Expenses",
              grantedActions: ["View"],
            },
          ],
        },
      ],
    },
    {
      departmentId: "sales",
      departmentName: "Sales",
      modules: [
        {
          name: "Budgets",
          submodules: [
            {
              submoduleName: "Manage Budgets",
              grantedActions: ["View", "Edit"],
            },
            {
              submoduleName: "View Expenses",
              grantedActions: ["View"],
            },
          ],
        },
      ],
    },
    {
      departmentId: "hr",
      departmentName: "HR",
      modules: [
        {
          name: "Attendance",
          submodules: [
            {
              submoduleName: "Clock In / Clock Out",
              grantedActions: ["View", "Edit"],
            },
            {
              submoduleName: "My Timeclock",
              grantedActions: ["View"],
            },
            {
              submoduleName: "Correction Request",
              grantedActions: ["View"],
            },
            {
              submoduleName: "Approve Timeclock",
              grantedActions: ["View", "Edit"],
            },
          ],
        },
        {
          name: "Payroll",
          submodules: [
            {
              submoduleName: "Salary Processing",
              grantedActions: ["View"],
            },
            {
              submoduleName: "Generate Payslip",
              grantedActions: ["View"],
            },
          ],
        },
      ],
    },

    {
      departmentId: "frontend",
      departmentName: "Frontend",
      modules: [
        {
          name: "UI",
          submodules: [
            {
              submoduleName: "UI Updates",
              grantedActions: ["View", "Edit"],
            },
            {
              submoduleName: "Frontend Testing",
              grantedActions: ["View"],
            },
          ],
        },
      ],
    },
    {
      departmentId: "admin",
      departmentName: "Admin",
      modules: [
        {
          name: "UI",
          submodules: [
            {
              submoduleName: "UI Updates",
              grantedActions: ["View", "Edit"],
            },
            {
              submoduleName: "Frontend Testing",
              grantedActions: ["View"],
            },
          ],
        },
      ],
    },
    {
      departmentId: "maintenance",
      departmentName: "Maintenance",
      modules: [
        {
          name: "UI",
          submodules: [
            {
              submoduleName: "UI Updates",
              grantedActions: ["View", "Edit"],
            },
            {
              submoduleName: "Frontend Testing",
              grantedActions: ["View"],
            },
          ],
        },
      ],
    },
    {
      departmentId: "it",
      departmentName: "IT",
      modules: [
        {
          name: "UI",
          submodules: [
            {
              submoduleName: "UI Updates",
              grantedActions: ["View", "Edit"],
            },
            {
              submoduleName: "Frontend Testing",
              grantedActions: ["View"],
            },
          ],
        },
      ],
    },
    {
      departmentId: "cafe",
      departmentName: "Cafe",
      modules: [
        {
          name: "UI",
          submodules: [
            {
              submoduleName: "UI Updates",
              grantedActions: ["View", "Edit"],
            },
            {
              submoduleName: "Frontend Testing",
              grantedActions: ["View"],
            },
          ],
        },
      ],
    },
     {
      departmentId: "legal",
      departmentName: "Legal",
      modules: [
        {
          name: "UI",
          submodules: [
            {
              submoduleName: "UI Updates",
              grantedActions: ["View", "Edit"],
            },
            {
              submoduleName: "Frontend Testing",
              grantedActions: ["View"],
            },
          ],
        },
      ],
    },
  ];
  const appsSection = [
    {
      departmentId: "tickets",
      departmentName: "Tickets",
      modules: [
        {
          name: "UI",
          submodules: [
            {
              submoduleName: "UI Updates",
              grantedActions: ["View", "Edit"],
            },
            {
              submoduleName: "Frontend Testing",
              grantedActions: ["View"],
            },
          ],
        },
      ],
    },
    {
      departmentId: "meetings",
      departmentName: "Meetings",
      modules: [
        {
          name: "UI",
          submodules: [
            {
              submoduleName: "UI Updates",
              grantedActions: ["View", "Edit"],
            },
            {
              submoduleName: "Frontend Testing",
              grantedActions: ["View"],
            },
          ],
        },
      ],
    },
    {
      departmentId: "tasks",
      departmentName: "Tasks",
      modules: [
        {
          name: "UI",
          submodules: [
            {
              submoduleName: "UI Updates",
              grantedActions: ["View", "Edit"],
            },
            {
              submoduleName: "Frontend Testing",
              grantedActions: ["View"],
            },
          ],
        },
      ],
    },
    {
      departmentId: "performance",
      departmentName: "Performance",
      modules: [
        {
          name: "UI",
          submodules: [
            {
              submoduleName: "UI Updates",
              grantedActions: ["View", "Edit"],
            },
            {
              submoduleName: "Frontend Testing",
              grantedActions: ["View"],
            },
          ],
        },
      ],
    },
    {
      departmentId: "visitors",
      departmentName: "Visitors",
      modules: [
        {
          name: "UI",
          submodules: [
            {
              submoduleName: "UI Updates",
              grantedActions: ["View", "Edit"],
            },
            {
              submoduleName: "Frontend Testing",
              grantedActions: ["View"],
            },
          ],
        },
      ],
    },
  ];
  const generalSection = [
    {
      departmentId: "calendar",
      departmentName: "Calendar",
      modules: [
        {
          name: "UI",
          submodules: [
            {
              submoduleName: "UI Updates",
              grantedActions: ["View", "Edit"],
            },
            {
              submoduleName: "Frontend Testing",
              grantedActions: ["View"],
            },
          ],
        },
      ],
    },
    {
      departmentId: "access",
      departmentName: "Access",
      modules: [
        {
          name: "UI",
          submodules: [
            {
              submoduleName: "UI Updates",
              grantedActions: ["View", "Edit"],
            },
            {
              submoduleName: "Frontend Testing",
              grantedActions: ["View"],
            },
          ],
        },
      ],
    },
    {
      departmentId: "profile",
      departmentName: "Profile",
      modules: [
        {
          name: "UI",
          submodules: [
            {
              submoduleName: "UI Updates",
              grantedActions: ["View", "Edit"],
            },
            {
              submoduleName: "Frontend Testing",
              grantedActions: ["View"],
            },
          ],
        },
      ],
    },
  ];

  const handlePermissionUpdate = (updatedPermissions) => {
    //asdasd
  };

  const handleSavePermissions = () => {
    toast.success("Permissions saved successfully");
    // You can also trigger your API call here
  };

  return (
    <div className="shared-form-page !p-0">
      <PageFrame className="shared-form-frame">
        <div className="shared-form-shell">
          <header className="shared-form-hero">
            <div className="shared-form-hero-icon" aria-hidden="true"><MdOutlineSecurity /></div>
            <h1>My Permissions</h1>
          </header>
        {/* User Info */}
        <section className="flex flex-col items-center gap-4 rounded-2xl border border-[#e3e9f1] bg-white px-5 py-4 shadow-[0_2px_8px_rgba(15,23,42,0.06)] xl:grid xl:grid-cols-[minmax(620px,1fr)_minmax(420px,0.9fr)] xl:items-center xl:gap-6">
          <div className="flex flex-col items-center text-center xl:self-stretch xl:border-r xl:border-borderGray xl:pr-6 xl:text-left xl:flex-row xl:gap-6">
            <div className="shrink-0 rounded-full overflow-hidden">
              <Avatar
                src={auth?.user?.profilePicture?.url}
                style={{ backgroundColor: user.avatarColor, width: 160, height: 160, fontSize: "3.5rem" }}
              >
                {user.name?.charAt(0)}
              </Avatar>
            </div>
            <div className="flex flex-col items-center xl:items-start">
              <h2 className="mt-2 break-words text-[22px] font-pbold leading-snug text-primary xl:mt-0">{user.name}</h2>
              {user.designation && <p className="break-words text-[16px] text-[#4b5b7a]">{user.designation}</p>}
              <span className={`mt-1 inline-flex items-center rounded-full px-3 py-1 text-xs font-pmedium text-white ${user.status ? "bg-green-600" : "bg-gray-400"}`}>
                {user.status ? "Active" : "Inactive"}
              </span>
            </div>
          </div>

          <div className="flex w-full flex-col gap-3 border-t border-borderGray pt-3 xl:self-center xl:border-t-0 xl:pt-0">
            {infoRows.map(({ icon: Icon, label, value }) => (
              <div key={label} className="flex min-w-0 items-center gap-2">
                <Icon size={16} className="shrink-0 text-primary" aria-hidden="true" />
                <span className="w-[150px] shrink-0 whitespace-nowrap text-[16px] text-gray-600">{label} :</span>
                <span className="min-w-0 break-words text-left text-[16px] text-gray-500">{value || "—"}</span>
              </div>
            ))}
          </div>
        </section>
        {/* Department Cards */}
        <section className="mt-3 overflow-hidden rounded-2xl border border-[#dce3ed] bg-white shadow-[0_4px_14px_rgba(15,23,42,0.08)]">
          <header className="flex items-center gap-4 border-b border-[#e1e7ef] bg-[#fafafb] px-5 py-4">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-[#0A2472] text-white shadow-sm">
              <MdHandshake aria-hidden="true" size={23} />
            </span>
            <h2 className="text-title font-pmedium uppercase text-[#1e3d73]">Grant Access To</h2>
          </header>
          <div className="flex flex-col gap-5 p-4 sm:p-5">
          {[
            { id: "departments", title: "Department Modules", items: departments, icon: MdBusiness },
            { id: "apps", title: "Apps", items: appsSection, icon: MdApps },
            { id: "general", title: "General", items: generalSection, icon: MdSettings },
          ].map(({ id, title, items, icon: SectionIcon }) => (
            <section key={id} className="overflow-hidden rounded-2xl border border-[#dce3ed] bg-white shadow-[0_3px_10px_rgba(15,23,42,0.06)]">
              <div className="flex items-center justify-between gap-3 border-b border-[#e5e7eb] px-5 py-3 sm:px-6">
                <h3 className="text-xl font-pmedium uppercase text-[#172b4d]">{title}</h3>
                <button
                  type="button"
                  aria-label={`${expandedGroups[id] ? "Hide" : "Show"} ${title}`}
                  aria-expanded={expandedGroups[id]}
                  aria-controls={`permission-cards-${id}`}
                  onClick={() => setExpandedGroups((current) => ({ ...current, [id]: !current[id] }))}
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md text-slate-500 hover:bg-slate-100"
                >
                  <MdKeyboardArrowDown aria-hidden="true" size={24} className={`transition-transform ${expandedGroups[id] ? "rotate-180" : ""}`} />
                </button>
              </div>
              <div id={`permission-cards-${id}`} className={expandedGroups[id] ? "grid gap-4 p-4 sm:grid-cols-2 sm:p-5 lg:grid-cols-3" : "hidden"}>
                {items.map((department) => {
                  const CardIcon = permissionCardIcons[department.departmentId] || SectionIcon;

                  return (
                    <div
                      key={department.departmentId}
                      className="flex min-h-20 items-center justify-between gap-4 rounded-[20px] border border-slate-100 border-l-[5px] border-l-[#0A2472] bg-white px-5 py-3 shadow-[0_4px_16px_rgba(15,23,42,0.07)]"
                    >
                      <div className="min-w-0">
                        <h4 className="break-words text-sm font-pmedium uppercase tracking-[0.12em] text-[#0A2472]">{department.departmentName}</h4>
                      </div>
                      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#eff5ff] text-[#0A2472]">
                        <CardIcon aria-hidden="true" size={21} />
                      </span>
                    </div>
                  );
                })}
              </div>
            </section>
          ))}

          {/* Permissions Table */}
          {selectedDepartment && (
            <div className="mt-6">
              <h3 className="text-lg font-semibold">
                {selectedDepartment.departmentName} Permissions
              </h3>
              <PermissionsTable
                key={selectedDepartment.departmentId}
                modules={selectedDepartment.modules}
                onPermissionChange={handlePermissionUpdate}
              />
            </div>
          )}
          </div>
        </section>
      </div>
      </PageFrame>
    </div>
  );
};

export default AccessGrant;
