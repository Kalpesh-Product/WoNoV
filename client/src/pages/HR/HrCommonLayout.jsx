import { useEffect } from "react";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { motion } from "motion/react";

const HrCommonLayout = () => {
  const location = useLocation();
  const navigate = useNavigate();

  // Define tabs with paths
  const tabs = [
    { label: "Attendance", path: "attendance" },
    { label: "Correction Requests", path: "attendance-correction-requests" },
    { label: "Leaves", path: "leaves" },
    { label: "Agreements", path: "agreements" },
    { label: "Company Handbook", path: "company-handbook" },
    { label: "Payslips", path: "payslips" },
  ];

  // Redirect to "attendance" if at "/app/HR"
  useEffect(() => {
    if (location.pathname === "/app/profile/HR") {
      navigate("/app/profile/HR/attendance", { replace: true });
    }
  }, [location, navigate]);

  return (
    <div className="flex min-h-0 flex-col gap-4 lg:h-[68vh] lg:flex-row">
      <nav aria-label="HR sections" className="w-full shrink-0 self-stretch rounded-2xl border border-[#dbe4f0] bg-white p-2 shadow-[0_3px_10px_rgba(30,61,115,0.09)] lg:w-[250px]">
        {tabs.map((tab) => (
          <NavLink
            key={tab.path}
            to={tab.path}
            end={tab.path !== "company-handbook"}
            className={({ isActive }) =>
              `relative block rounded-xl px-4 py-3 text-[16px] font-medium transition-colors ${isActive ? "text-white" : "text-[#1E3D73] hover:bg-[#f1f5fb]"}`
            }
          >
            {({ isActive }) => (
              <>
                {isActive && (
                  <motion.span
                    layoutId="profileHrActivePill"
                    transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
                    className="absolute inset-0 rounded-xl bg-[#1E3D73]"
                  />
                )}
                <span className="relative z-10">{tab.label}</span>
              </>
            )}
          </NavLink>
        ))}
      </nav>

      <div className="min-w-0 flex-1 overflow-y-auto rounded-2xl border border-[#dbe4f0] bg-white p-4 shadow-[0_3px_10px_rgba(30,61,115,0.09)]">
        <Outlet />
      </div>
    </div>
  );
};

export default HrCommonLayout;
