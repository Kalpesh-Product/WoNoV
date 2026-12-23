import { useId, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";

import MuiAccordion from "../../components/MuiAccordion";
import {
  MdAccountBalance,
  MdAdminPanelSettings,
  MdBuild,
  MdBusiness,
  MdComputer,
  MdGavel,
  MdGroups,
  MdKeyboardArrowDown,
  MdLocalCafe,
  MdPeople,
  MdTrendingUp,
} from "react-icons/md";
import useAuth from "../../hooks/useAuth";
import useAxiosPrivate from "../../hooks/useAxiosPrivate";
import {
  setSelectedEmployee,
  setSelectedEmployeeMongoId,
} from "../../redux/slices/hrSlice";
import isEmployeeRoleUser from "../../utils/employeeRole";

const departmentIcons = {
  administration: MdAdminPanelSettings,
  cafe: MdLocalCafe,
  finance: MdAccountBalance,
  hr: MdGroups,
  it: MdComputer,
  legal: MdGavel,
  maintenance: MdBuild,
  "people and culture": MdPeople,
  sales: MdTrendingUp,
};

const LogAccess = () => {
  const [departmentsOpen, setDepartmentsOpen] = useState(false);
  const departmentsContentId = useId();
  const axios = useAxiosPrivate();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { auth } = useAuth();

  const { data: departments = [], isLoading } = useQuery({
    queryKey: ["access-departments"],
    queryFn: async () => {
      const response = await axios.get("/api/access/department-wise-employees");
      return response.data?.data || [];
    },
  });

  const currentUserIsEmployee = isEmployeeRoleUser(auth?.user);
  const visibleDepartments = currentUserIsEmployee
    ? departments
        .map((department) => ({
          ...department,
          employees: (department.employees || []).filter(
            (employee) => String(employee?._id) === String(auth?.user?._id),
          ),
        }))
        .filter((department) => department.employees.length > 0)
    : departments;

  const handleEmployeeClick = (employee) => {
    const userData = {
      _id: employee?._id,
      name: `${employee?.firstName || ""} ${employee?.lastName || ""}`.trim(),
      designation: employee?.role?.map((item) => item.roleTitle),
      email: employee?.email || "",
      workLocation: employee?.workLocation || "",
      profilePicture: employee?.profilePicture?.url || "",
      status: employee?.isActive ? "Active" : "Inactive",
    };

    dispatch(setSelectedEmployee(userData));
    dispatch(setSelectedEmployeeMongoId(employee?._id || null));
    navigate("permissions", { state: { user: userData } });
  };

  return (
    <div className="p-4">
      <section className="logs-departments-card overflow-hidden rounded-2xl border border-[#e3e9f1] bg-white shadow-[0_2px_8px_rgba(15,23,42,0.06)]">
        <h2>
          <button
            type="button"
            aria-expanded={departmentsOpen}
            aria-controls={departmentsContentId}
            onClick={() => setDepartmentsOpen((open) => !open)}
            className={`flex w-full items-center gap-3 px-5 py-4 text-left hover:bg-[#f8fbff] ${departmentsOpen ? "border-b border-[#e5ebf3]" : ""}`}
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#1E3D73] text-white shadow-[0_3px_8px_rgba(30,61,115,0.2)]">
              <MdBusiness size={20} aria-hidden="true" />
            </span>
            <span className="font-pmedium text-[20px] uppercase text-[#1E3D73]">Departments</span>
            <MdKeyboardArrowDown
              size={24}
              aria-hidden="true"
              className={`ml-auto text-[#1E3D73] transition-transform duration-200 ${departmentsOpen ? "rotate-180" : ""}`}
            />
          </button>
        </h2>
        {departmentsOpen && (
          <div id={departmentsContentId} className="p-5">
            {isLoading ? (
              <div className="text-content">Loading departments...</div>
            ) : (
              <MuiAccordion
                data={visibleDepartments}
                titleKey="name"
                itemsKey="employees"
                itemClick={handleEmployeeClick}
                disabledKey="isActive"
                showEmployeeArrowGate={false}
                hideHeading
                itemClassName="logs-employee-card"
                renderSectionIcon={(department) => {
                  const Icon = departmentIcons[department.name?.trim().toLowerCase()] || MdBusiness;
                  return <Icon size={20} />;
                }}
              />
            )}
          </div>
        )}
      </section>
    </div>
  );
};

export default LogAccess;
