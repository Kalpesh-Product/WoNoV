import React, { useState } from "react";
import TicketSummaryPanel from "../../components/TicketSummaryPanel";
import TabLayout from "../../components/Tabs/TabLayout";
import RecievedTickets from "./Tables/RecievedTickets";
import AcceptedTickets from "./Tables/AcceptedTickets";
import SupportTickets from "./Tables/SupportTickets";
import EscalatedTickets from "./Tables/EscalatedTickets";
import ClosedTickets from "./Tables/ClosedTickets";
import AssignedTickets from "./Tables/AssignedTickets";
import RejectedTickets from "./Tables/RejectedTickets";
import { useQuery } from "@tanstack/react-query";
import useAuth from "../../hooks/useAuth";
import useAxiosPrivate from "../../hooks/useAxiosPrivate";
import { useSelector } from "react-redux";
import { PERMISSIONS } from "../../constants/permissions";
import ConfirmationNumberOutlined from "@mui/icons-material/ConfirmationNumberOutlined";
import Autorenew from "@mui/icons-material/Autorenew";
import CheckCircleOutline from "@mui/icons-material/CheckCircleOutline";
import CancelOutlined from "@mui/icons-material/CancelOutlined";
import LayersOutlined from "@mui/icons-material/LayersOutlined";
import ArrowCircleUpOutlined from "@mui/icons-material/ArrowCircleUpOutlined";
import { BsPersonLinesFill } from "react-icons/bs";

const ManageTickets = () => {
  const axios = useAxiosPrivate();
  const { auth } = useAuth();
  const [activeTab, setActiveTab] = useState(0);

  const userPermissions = auth?.user?.permissions?.permissions || [];
  const selectedDepartment = useSelector(
    (state) => state.performance.selectedDepartment,
  );

  const ticketLabel =
    auth.user.designation === "Founder & CEO" ||
    auth.user.designation === "Co-Founder & COO"
      ? "Department"
      : "Personal";

  const isAdmin = auth.user?.role?.some((item) =>
    item.roleTitle?.trim().endsWith("Admin"),
  );

  const canViewEscalatedTickets = userPermissions.includes(
    PERMISSIONS.TICKETS_ESCALATED_TICKETS.value,
  );
  const canViewSupportTickets = userPermissions.includes(
    PERMISSIONS.TICKETS_SUPPORT_TICKETS.value,
  );

  const { data: companyDepartments = [] } = useQuery({
    queryKey: ["ticket-company-departments"],
    queryFn: async () => {
      const response = await axios.get(
        "/api/company/get-company-data?field=selectedDepartments",
      );
      return response.data?.selectedDepartments || [];
    },
  });
  const selectedDepartmentDetails = companyDepartments.find(
    (item) => String(item?.department?._id) === String(selectedDepartment),
  )?.department;
  const isItTicketDepartment =
    selectedDepartmentDetails?.name?.trim().toLowerCase() === "it";
  const isTechTicketDepartment =
    selectedDepartmentDetails?.name?.trim().toLowerCase() === "tech";

  const { data: ticketsData = [], isLoading } = useQuery({
    queryKey: ["tickets-data", selectedDepartment],
    queryFn: async () => {
      const response = await axios.get(
        `/api/tickets/department-tickets/${selectedDepartment}`,
      );
      return response.data;
    },
    enabled: Boolean(selectedDepartment),
    staleTime: 0,
    refetchOnMount: "always",
  });

  const { data: supportTicketsData = [], isLoading: isSupportLoading } =
    useQuery({
      queryKey: ["supported-tickets", selectedDepartment],
      queryFn: async () => {
        const response = await axios.get(
          `/api/tickets/ticket-filter/support/${selectedDepartment}`,
        );
        return response.data;
      },
      enabled: Boolean(selectedDepartment),
      staleTime: 0,
      refetchOnMount: "always",
    });

  const ticketsFilteredData = {
    openTickets: ticketsData.filter((item) => item.status === "Open").length,
    totalTickets: ticketsData.length,
    closedTickets: ticketsData.filter((item) => item.status === "Closed")
      .length,
    pendingTickets: ticketsData.filter((item) => item.status === "Pending")
      .length,
    acceptedTickets: ticketsData
      .filter((item) => item.acceptedBy?._id === auth.user?._id)
      .filter((item) => item.status === "In Progress").length,
    inProgressTickets: ticketsData.filter(
      (item) => item.status === "In Progress" || item.status === "Escalated",
    ).length,
    assignedTickets: ticketsData
      .filter((item) => item.assignees?.length > 0)
      .filter((item) => item.status === "In Progress")
      .filter((item) => {
        if (isAdmin) return true;

        return item.assignees.some(
          (assignee) => assignee?._id === auth.user?._id,
        );
      }).length,
    escalatedTickets: ticketsData.filter((item) => item.status === "Escalated")
      .length,
    rejectedTickets: ticketsData.filter((item) => item.status === "Rejected")
      .length,
    supportTickets: supportTicketsData.length,
  };

  const summaryPanels = [
    <TicketSummaryPanel
      key="department"
      title="Department Received Tickets"
      total={ticketsFilteredData.totalTickets}
      icon={ConfirmationNumberOutlined}
      loading={isLoading || isSupportLoading}
      cards={[
        { label: "Open", value: ticketsFilteredData.openTickets, icon: ConfirmationNumberOutlined, color: "#ef472f", background: "#FFFFFF" },
        { label: "In-Progress", value: ticketsFilteredData.inProgressTickets, icon: Autorenew, color: "#f4a900", background: "#FFFFFF" },
        { label: "Closed", value: ticketsFilteredData.closedTickets, icon: CheckCircleOutline, color: "#24b45c", background: "#FFFFFF" },
        { label: "Rejected", value: ticketsFilteredData.rejectedTickets, icon: CancelOutlined, color: "#f26450", background: "#FFFFFF" },
      ]}
    />,
    <TicketSummaryPanel
      key="personal"
      title="Personal Pending Tickets"
      total={String(ticketsFilteredData.acceptedTickets).padStart(2, "0")}
      icon={BsPersonLinesFill}
      loading={isLoading || isSupportLoading}
      cards={[
        { label: "Accepted Tickets", value: ticketsFilteredData.acceptedTickets, icon: CheckCircleOutline, color: "#0755a2", background: "#FFFFFF" },
        { label: "Assigned Tickets", value: ticketsFilteredData.assignedTickets, icon: LayersOutlined, color: "#0755a2", background: "#FFFFFF" },
        canViewEscalatedTickets
          ? { label: "Escalated Tickets", value: ticketsFilteredData.escalatedTickets, icon: ArrowCircleUpOutlined, color: "#0755a2", background: "#FFFFFF" }
          : canViewSupportTickets
            ? { label: "Support Tickets", value: ticketsFilteredData.supportTickets, icon: ConfirmationNumberOutlined, color: "#0755a2", background: "#FFFFFF" }
            : null,
      ].filter(Boolean)}
    />,
  ];

  // Build dynamic tab list
  const tabItems = [
    {
      label: "Received Tickets",
      subLabel: "Department",
      permission: PERMISSIONS.TICKETS_RECIEVED_TICKETS.value,
      component: (
        <RecievedTickets
          departmentId={selectedDepartment}
          title="Department Ticket Received"
        />
      ),
    },
    {
      label: "Accepted Tickets",
      subLabel: ticketLabel,
      permission: PERMISSIONS.TICKETS_ACCEPTED_TICKETS.value,
      component: (
        <AcceptedTickets
          departmentId={selectedDepartment}
          isItDepartment={isItTicketDepartment}
          isTechDepartment={isTechTicketDepartment}
          title="Accepted Tickets"
        />
      ),
    },
    {
      label: "Assigned Tickets",
      subLabel: ticketLabel,
      permission: PERMISSIONS.TICKETS_ASSIGNED_TICKETS.value,
      component: (
        <AssignedTickets
          departmentId={selectedDepartment}
          isItDepartment={isItTicketDepartment}
          isTechDepartment={isTechTicketDepartment}
          title="Assigned Tickets"
        />
      ),
    },
    {
      label: "Support Tickets",
      subLabel: ticketLabel,
      permission: PERMISSIONS.TICKETS_SUPPORT_TICKETS.value,
      component: (
        <SupportTickets
          departmentId={selectedDepartment}
          isItDepartment={isItTicketDepartment}
          isTechDepartment={isTechTicketDepartment}
          title="Support Tickets"
        />
      ),
    },
    {
      label: "Escalated Tickets",
      subLabel: ticketLabel,
      permission: PERMISSIONS.TICKETS_ESCALATED_TICKETS.value,
      component: (
        <EscalatedTickets
          departmentId={selectedDepartment}
          isItDepartment={isItTicketDepartment}
          isTechDepartment={isTechTicketDepartment}
          title="Escalated Tickets"
        />
      ),
    },
    {
      label: "Closed Tickets",
      subLabel: ticketLabel,
      permission: PERMISSIONS.TICKETS_CLOSED_TICKETS.value,
      component: (
        <ClosedTickets
          departmentId={selectedDepartment}
          isItDepartment={isItTicketDepartment}
          isTechDepartment={isTechTicketDepartment}
          title="Closed Tickets"
        />
      ),
    },
    {
      label: "Rejected Tickets",
      subLabel: ticketLabel,
      permission: PERMISSIONS.TICKETS_REJECTED_TICKETS.value,
      component: (
        <RejectedTickets
          departmentId={selectedDepartment}
          title="Rejected Tickets"
        />
      ),
    },
  ];
  const visibleTabs = tabItems.filter((tab) => {
    // If there's no permission required, show it to all
    if (!tab.permission) return true;
    // Otherwise check if user has that permission
    return userPermissions.includes(tab.permission);
  });

  return (
    <div>
      {/* Widgets */}
      <div className="grid grid-cols-1 gap-4 p-4 xl:grid-cols-2">
        {summaryPanels}
      </div>

      {/* Tabs */}
      {/* Tabs or Fallback */}
      <div className="p-4">
        {visibleTabs.length > 0 ? (
          <TabLayout
            tabs={visibleTabs.map((tab, index) => ({
              label: tab.label,
              path: String(index),
            }))}
            activeTabIndex={activeTab}
            onTabChange={setActiveTab}
            tabVariant="tickets"
            tabRadius={16}
            containerClassName="p-0"
            contentClassName="py-4 bg-white"
          >
            {visibleTabs[activeTab]?.component}
          </TabLayout>
        ) : (
          <div className="py-8 text-center text-gray-500 bg-white rounded-md shadow-sm">
            You do not have permission to view any ticket tabs.
          </div>
        )}
      </div>
    </div>
  );
};

export default ManageTickets;

