import React, { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { PERMISSIONS } from "../../constants/permissions";
import useAxiosPrivate from "../../hooks/useAxiosPrivate";
import useUserPermissions from "../../hooks/useUserPermissions";
import SummaryCards from "../../components/SummaryCards";
import {
  AccountBalanceOutlined,
  AdminPanelSettingsOutlined,
  AssessmentOutlined,
  AssignmentOutlined,
  BuildOutlined,
  ComputerOutlined,
  ConfirmationNumberOutlined,
  EngineeringOutlined,
  EventOutlined,
  GavelOutlined,
  GroupsOutlined,
  InsightsOutlined,
  Inventory2Outlined,
  LocalCafeOutlined,
  PeopleAltOutlined,
  PointOfSaleOutlined,
  PrintOutlined,
} from "@mui/icons-material";
//import useAuth from "../../hooks/useAuth";

const staticReportModules = [
   {
    title: "CAFE",
    subtitle: "Cafe Reports",
    route: "../reports-section/cafe",
    reportModule: "Cafe",
    reportType: "dashboard",
    permission: PERMISSIONS.REPORTS_CAFE.value,
  },
  {
    title: "LEGAL",
    subtitle: "Legal Reports",
    route: "../reports-section/legal",
    reportModule: "Legal",
    reportType: "dashboard",
    permission: PERMISSIONS.REPORTS_LEGAL.value,
  },
  {
    title: "TICKETS",
    subtitle: "Ticket Reports",
    route: "../reports-section/ticket",
    reportModule: "Ticket",
    reportType: "app",
    permission: PERMISSIONS.REPORTS_TICKETS.value,
  },
  {
    title: "MEETINGS",
    subtitle: "Meeting Reports",
    route: "../reports-section/meeting",
    reportModule: "Meeting",
    reportType: "app",
    permission: PERMISSIONS.REPORTS_MEETINGS.value,
  },
  {
    title: "VISITORS",
    subtitle: "Visitor Reports",
    route: "../reports-section/visitor",
    reportModule: "Visitor",
    reportType: "app",
    permission: PERMISSIONS.REPORTS_VISITORS.value,
  },
  {
    title: "ASSETS",
    subtitle: "Asset Reports",
    route: "../reports-section/asset",
    reportModule: "Asset",
    reportType: "app",
    permission: PERMISSIONS.REPORTS_ASSETS?.value,
  },
  {
    title: "TASKS",
    subtitle: "Task Reports",
    route: "../reports-section/task",
    reportModule: "Task",
    reportType: "app",
    permission: PERMISSIONS.REPORTS_TASKS?.value,
  },
  {
    title: "PERFORMANCE",
    subtitle: "Performance Reports",
    route: "../reports-section/performance",
    reportModule: "Performance",
    reportType: "app",
    permission: PERMISSIONS.REPORTS_PERFORMANCE?.value,
  },
  {
    title: "KRA/KPA",
    subtitle: "KRA/KPA Reports",
    route: "../reports-section/kra-kpa",
    permission: PERMISSIONS.REPORTS_PERFORMANCE?.value,
  },
  {
    title: "PRINTOUT",
    subtitle: "Printout Reports",
    route: "../reports-section/printout",
    reportModule: "Printout",
    reportType: "app",
    permission: PERMISSIONS.REPORTS_PRINTOUT?.value,
  },
];

const REPORT_MODULE_ICONS = {
  maintenance: BuildOutlined,
  it: ComputerOutlined,
  finance: AccountBalanceOutlined,
  tech: EngineeringOutlined,
  administration: AdminPanelSettingsOutlined,
  admin: AdminPanelSettingsOutlined,
  hr: PeopleAltOutlined,
  sales: PointOfSaleOutlined,
  cafe: LocalCafeOutlined,
  legal: GavelOutlined,
  tickets: ConfirmationNumberOutlined,
  ticket: ConfirmationNumberOutlined,
  meetings: EventOutlined,
  meeting: EventOutlined,
  visitors: GroupsOutlined,
  visitor: GroupsOutlined,
  assets: Inventory2Outlined,
  asset: Inventory2Outlined,
  tasks: AssignmentOutlined,
  task: AssignmentOutlined,
  performance: InsightsOutlined,
  printout: PrintOutlined,
};

const ReportsSection = () => {
  const navigate = useNavigate();
  const axios = useAxiosPrivate();
  const { permissions } = useUserPermissions();

  const { data: departments = [] } = useQuery({
    queryKey: ["report-departments"],
    queryFn: async () => {
      const response = await axios.get("/api/departments/get-departments");
      return Array.isArray(response?.data) ? response.data : [];
    },
  });

  const departmentCards = useMemo(() => {
    if (!Array.isArray(departments)) return [];

    return departments
      .filter((department) => department?.name && department?.isActive !== false)
       .filter(
        (department) =>
          !["cafe", "legal"].includes(
            String(department.name).trim().toLowerCase(),
          ),
      )
      .filter(
        (department, index, arr) =>
          arr.findIndex(
            (candidate) =>
              String(candidate?.name || "")
                .trim()
                .toLowerCase() ===
              String(department?.name || "")
                .trim()
                .toLowerCase(),
          ) === index,
      )
      .map((department) => {
        const departmentName = String(department.name).trim();
        const moduleKey = departmentName.toLowerCase();

        return {
          title: departmentName.toUpperCase(),
          subtitle: `${departmentName} Reports`,
          route: `../reports-section/${moduleKey}`,
          permission: `reports_${moduleKey.replace(/\s+/g, "_")}`,
          reportModule: departmentName,
          reportType: "dashboard",
        };
      });
  }, [departments]);
  // const { permissions } = useUserPermissions();
  // const { auth } = useAuth();
  // const userDepartments = useMemo(() => {
  //   if (!Array.isArray(auth?.user?.departments)) return [];

  //   return auth.user.departments
  //     .filter((dept) => dept?._id && dept?.name)
  //     .filter(
  //       (dept, index, arr) =>
  //         arr.findIndex((candidate) => candidate?._id === dept?._id) === index,
  //     );
  // }, [auth?.user?.departments]);

  // const departmentCards = userDepartments.map((department) => {
  //   const moduleKey = String(department.name).trim().toLowerCase();

  //   return {
  //     title: String(department.name).toUpperCase(),
  //     subtitle: `${department.name} Reports`,
  //     route: `../reports-section/${moduleKey}`,
  //     permission: null,
  //   };
  // });

  const allModules = [...departmentCards, ...staticReportModules];

  const visibleReportModules = allModules.filter(
    (module) => !module.permission || permissions.includes(module.permission),
  );

  const reportCountItems = visibleReportModules.map((module) => ({
    module: module.reportModule || module.title,
    reportType: module.reportType || "app",
  }));

  const { data: reportCounts = [], isLoading: isReportCountsLoading } =
    useQuery({
      queryKey: ["report-counts", reportCountItems],
      queryFn: async () => {
        const response = await axios.post("/api/reports/counts", {
          items: reportCountItems,
        });
        return Array.isArray(response?.data?.counts) ? response.data.counts : [];
      },
      enabled: reportCountItems.length > 0,
    });

  const reportCountByModule = useMemo(() => {
    const counts = {};

    reportCounts.forEach((entry) => {
      const moduleName = String(entry?.module || "")
        .trim()
        .toLowerCase();
      if (!moduleName) return;

      const reportType = String(entry?.reportType || "app")
        .trim()
        .toLowerCase();

      counts[`${moduleName}|${reportType}`] = Number(entry?.count) || 0;
    });

    return counts;
  }, [reportCounts]);

  const summaryCards = visibleReportModules.map((module) => {
    const moduleName = String(module.reportModule || module.title || "")
      .trim()
      .toLowerCase();
    const reportType = String(module.reportType || "app").toLowerCase();
    const reportCount = reportCountByModule[`${moduleName}|${reportType}`] ?? 0;

    return {
      id: `${module.title}-${module.route}`,
      label: module.title,
      value: isReportCountsLoading ? "…" : reportCount,
      subtitle: module.subtitle,
      color: "#0A2472",
      icon:
        REPORT_MODULE_ICONS[String(module.title).trim().toLowerCase()] ||
        AssessmentOutlined,
      iconBackground: "#EFF6FF",
      onClick: () => navigate(module.route),
    };
  });

  return (
    <div className="bg-white p-4 min-h-full">
      <div className="mb-6 flex items-center rounded-2xl border border-slate-200 bg-white px-5 py-4 shadow-[0_3px_10px_rgba(30,61,115,0.09)]">
        <h1 className="text-title text-primary font-pmedium uppercase">
          Reports
        </h1>
      </div>

      <SummaryCards cards={summaryCards} columns={4} />
    </div>
  );
};

export default ReportsSection;
