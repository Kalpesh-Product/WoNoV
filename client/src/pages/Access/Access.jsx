import { useId, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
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

import hierarchy from "../../assets/hierarchy-new.png";
import MuiAccordion from "../../components/MuiAccordion";
import useAxiosPrivate from "../../hooks/useAxiosPrivate";
import {
  setSelectedEmployee,
  setSelectedEmployeeMongoId,
} from "../../redux/slices/hrSlice";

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

const Access = ({ showDepartmentAccordion = true, containerClassName = "p-4" }) => {
  const [departmentsOpen, setDepartmentsOpen] = useState(false);
  const departmentsContentId = useId();
  const axios = useAxiosPrivate();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const { data: departments = [], isLoading } = useQuery({
    queryKey: ["access-departments"],
    queryFn: async () => {
      const response = await axios.get("/api/access/department-wise-employees");
      return response.data?.data || [];
    },
  });

  const handleEmployeeClick = (emp) => {
    const employeeDepartments = emp?.departments
      ?.map((item) => item?.name)
      .filter(Boolean)
      .join(", ");
    const userData = {
      _id: emp?._id,
      name: `${emp?.firstName || ""} ${emp?.lastName || ""}`.trim(),
      designation: emp?.role?.map((item) => item.roleTitle),
      email: emp?.email || "",
      phone: emp?.phone || "",
      department: employeeDepartments || departments.find((department) =>
        department.employees?.some((employee) => employee._id === emp?._id),
      )?.name || "",
      workLocation: emp?.workLocation || "",
      profilePicture: emp?.profilePicture?.url || "",
      status: emp?.isActive ? "Active" : "Inactive",
    };
    dispatch(setSelectedEmployee(userData));
    dispatch(setSelectedEmployeeMongoId(emp?._id || null));
    navigate("permissions", { state: { user: userData } });
  };

  return (
    <div className={`flex flex-col gap-4 ${containerClassName}`}>
      <section className="rounded-2xl border border-[#e3e9f1] bg-white p-4 shadow-[0_2px_8px_rgba(15,23,42,0.06)]">
        <div className="h-[35rem] overflow-hidden">
          <img
            src={hierarchy}
            alt="Organization hierarchy"
            className="h-full w-full object-contain"
          />
        </div>
      </section>

      {showDepartmentAccordion && (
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
                  data={departments}
                  titleKey="name"
                  itemsKey="employees"
                  itemClick={handleEmployeeClick}
                  disabledKey="isActive"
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
      )}
    </div>
  );
};

export default Access;
