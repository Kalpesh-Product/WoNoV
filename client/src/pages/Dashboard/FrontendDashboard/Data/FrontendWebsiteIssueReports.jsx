import { useState } from "react";
import AgTable from "../../../../components/AgTable";
import PrimaryButton from "../../../../components/PrimaryButton";
import SummaryCards from "../../../../components/SummaryCards";
import {
  AssignmentOutlined,
  CancelOutlined,
  PauseCircleOutlined,
  PersonOutline,
  ReportProblemOutlined,
} from "@mui/icons-material";
import { FaRegFolderOpen } from "react-icons/fa6";

const ISSUE_TABS = [
  { label: "All", value: "all" },
  { label: "Open", value: "open" },
  { label: "Assigned", value: "assigned" },
  { label: "Unassigned", value: "unassigned" },
  { label: "Paused", value: "paused" },
  { label: "Closed", value: "closed" },
  { label: "High", value: "high" },
  { label: "Medium", value: "medium" },
  { label: "Low", value: "low" },
];

const FrontendWebsiteIssueReports = () => {
  const [activeTab, setActiveTab] = useState("all");

  const websiteIssueReportsColumn = [
    { field: "id", headerName: "Sr No", width: 100 },
    { field: "dueBy", headerName: "Due By" },
    { field: "clientName", headerName: "Client Name" },
    { field: "issue", headerName: "Issue" },
    { field: "department", headerName: "Department" },
    { field: "status", headerName: "Status" },
    {
      field: "priority",
      headerName: "Priority",
      cellRenderer: (params) => {
        const priority = params.value.toLowerCase();
        let colorClass = "";
        if (priority === "low") {
          colorClass = "bg-green-500";
        } else if (priority === "medium") {
          colorClass = "bg-yellow-500";
        } else if (priority === "high") {
          colorClass = "bg-red-500";
        }
        return (
          <div className="flex items-center">
            <span className={`w-2 h-2 rounded-full ${colorClass} mr-2`}></span>
            <span>{params.value}</span>
          </div>
        );
      },
    },
    {
      field: "action",
      headerName: "Action",
      pinned: "right",
      cellRenderer: (params) => (
        <div className="p-2">
          <PrimaryButton
            title="View Details"
            handleSubmit={() => ("View Details clicked for id", params.data.id)}
          />
        </div>
      ),
    },
  ];

  const rows = [
    {
      id: 1,
      dueBy: "07-02-2025",
      clientName: "Dane John",
      issue: "Website is down",
      department: "IT",
      status: "Open",
      priority: "Low",
    },
    {
      id: 2,
      dueBy: "08-02-2025",
      clientName: "Alice Smith",
      issue: "Links are not working",
      department: "HR",
      status: "Open",
      priority: "Medium",
    },
    {
      id: 3,
      dueBy: "09-02-2025",
      clientName: "Bob Brown",
      issue: "Domain is expired",
      department: "Administration",
      status: "Assigned",
      priority: "High",
    },
    {
      id: 4,
      dueBy: "10-02-2025",
      clientName: "Charlie Davis",
      issue: "Website is down",
      department: "Sales",
      status: "Closed",
      priority: "Low",
    },
    {
      id: 5,
      dueBy: "11-02-2025",
      clientName: "Eve Foster",
      issue: "Domain is expired",
      department: "Finance",
      status: "Open",
      priority: "High",
    },
    {
      id: 6,
      dueBy: "12-02-2025",
      clientName: "Frank Green",
      issue: "Website is down",
      department: "IT",
      status: "Paused",
      priority: "Medium",
    },
    {
      id: 7,
      dueBy: "13-02-2025",
      clientName: "Grace Hill",
      issue: "Links are not working",
      department: "Sales",
      status: "Open",
      priority: "Low",
    },
    {
      id: 8,
      dueBy: "14-02-2025",
      clientName: "Henry Ivy",
      issue: "Domain is expired",
      department: "IT",
      status: "Open",
      priority: "High",
    },
    {
      id: 9,
      dueBy: "15-02-2025",
      clientName: "Irene Jacobs",
      issue: "Website is down",
      department: "Administration",
      status: "Closed",
      priority: "Medium",
    },
    {
      id: 10,
      dueBy: "16-02-2025",
      clientName: "Jack King",
      issue: "Website is down",
      department: "HR",
      status: "Assigned",
      priority: "Low",
    },
    {
      id: 11,
      dueBy: "17-02-2025",
      clientName: "Karen Lewis",
      issue: "Links are not working",
      department: "Finance",
      status: "Open",
      priority: "High",
    },
    {
      id: 12,
      dueBy: "18-02-2025",
      clientName: "Leo Martin",
      issue: "Domain is expired",
      department: "Administration",
      status: "Closed",
      priority: "Medium",
    },
    {
      id: 13,
      dueBy: "19-02-2025",
      clientName: "Mona Nash",
      issue: "Domain is expired",
      department: "Sales",
      status: "Unassigned",
      priority: "Low",
    },
  ];

  const normalize = (value) => String(value || "").trim().toLowerCase();

  const countByStatus = (status) =>
    rows.filter((row) => normalize(row.status) === status).length;

  const issueSummaryCards = [
    {
      id: "total-issues",
      label: "Total Issue",
      value: rows.length,
      subtitle: "All Website Issues",
      color: "#1E3D73",
      icon: ReportProblemOutlined,
      iconBackground: "#E8EEF9",
    },
    {
      id: "open-issues",
      label: "Open",
      value: countByStatus("open"),
      subtitle: "Open Issues",
      color: "#1E3D73",
      icon: FaRegFolderOpen,
      iconBackground: "#E8EEF9",
    },
    {
      id: "assigned-issues",
      label: "Assigned",
      value: countByStatus("assigned"),
      subtitle: "Assigned Issues",
      color: "#1E3D73",
      icon: AssignmentOutlined,
      iconBackground: "#E8EEF9",
    },
    {
      id: "unassigned-issues",
      label: "Unassigned",
      value: countByStatus("unassigned"),
      subtitle: "Unassigned Issues",
      color: "#1E3D73",
      icon: PersonOutline,
      iconBackground: "#E8EEF9",
    },
    {
      id: "paused-issues",
      label: "Paused",
      value: countByStatus("paused"),
      subtitle: "Paused Issues",
      color: "#1E3D73",
      icon: PauseCircleOutlined,
      iconBackground: "#E8EEF9",
    },
    {
      id: "closed-issues",
      label: "Closed",
      value: countByStatus("closed"),
      subtitle: "Closed Issues",
      color: "#1E3D73",
      icon: CancelOutlined,
      iconBackground: "#E8EEF9",
    },
  ];

  const filteredRows =
    activeTab === "all"
      ? rows
      : rows.filter(
          (row) =>
            normalize(row.status) === activeTab ||
            normalize(row.priority) === activeTab,
        );

  return (
    <div className="flex min-w-0 w-full max-w-full flex-col gap-8">
      <SummaryCards cards={issueSummaryCards} columns={6} />
      <AgTable
        containerClassName="meeting-reports-table book-meetings-table [&_.table-toolbar-filter-select]:!bg-transparent [&_.table-toolbar-filter-select_.MuiOutlinedInput-root]:!rounded-xl [&_.table-toolbar-filter-select_.MuiOutlinedInput-root]:!bg-white"
        search
        searchAlignment="left"
        searchColumn="clientName"
        tableTitle="Website Issue Reports"
        titleDivider
        data={filteredRows}
        columns={websiteIssueReportsColumn}
        exportData
        exportButtonVariant="light"
        hideFilter={false}
        toolbarTabs={ISSUE_TABS}
        activeToolbarTab={activeTab}
        onToolbarTabChange={setActiveTab}
      />
    </div>
  );
};

export default FrontendWebsiteIssueReports;
