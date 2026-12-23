import React, { useState } from "react";
import { Chip, MenuItem, TextField } from "@mui/material";
import useAxiosPrivate from "../../hooks/useAxiosPrivate";
import { useQuery } from "@tanstack/react-query";
import { MdOutlineRemoveRedEye } from "react-icons/md";
import { FaTicketAlt } from "react-icons/fa";
import DetalisFormatted from "../../components/DetalisFormatted";
import CommonManageModal from "../../components/Forms/CommonManageModal";
import TicketAttachments from "../../components/TicketAttachments";
import YearWiseTable from "../../components/Tables/YearWiseTable";
import humanTime from "../../utils/humanTime";
import formatDateTime from "../../utils/formatDateTime";

const TICKET_FILTERS = [
  { label: "All", value: "all" },
  { label: "Open", value: "open" },
  { label: "In-Progress", value: "in-progress" },
  { label: "Closed", value: "closed" },
  { label: "Rejected", value: "rejected" },
  { label: "Accepted Tickets", value: "accepted" },
  { label: "Assigned Tickets", value: "assigned" },
  { label: "Escalated Tickets", value: "escalated" },
];

const TicketsHistory = ({ pageTitle }) => {
  const axios = useAxiosPrivate();
  const [openModal, setOpenModal] = useState(false);
  const [viewTicketDetails, setViewTicketDetails] = useState(null);
  const [ticketFilter, setTicketFilter] = useState("all");
  const { data: tickets, isPending: ticketsLoading } = useQuery({
    queryKey: ["my-tickets"],
    queryFn: async function () {
      const response = await axios.get("/api/tickets/my-tickets");
      return response.data;
    },
  });
  const handleViewTicketDetails = (ticket) => {
    setViewTicketDetails(ticket);
    setOpenModal(true);
  };
  const matchesTicketFilter = (ticket) => {
    switch (ticketFilter) {
      case "open": return ticket.status === "Open";
      case "in-progress": return ticket.status === "In Progress";
      case "closed": return ticket.status === "Closed";
      case "rejected": return ticket.status === "Rejected";
      case "accepted": return Boolean(ticket.acceptedBy);
      case "assigned": return Boolean(ticket.assignedTo?.length || ticket.assignees?.length);
      case "escalated": return ticket.status === "Escalated";
      default: return true;
    }
  };
  const recievedTicketsColumns = [
    {
      field: "srNo",
      headerName: "Sr No",
      width: 90,
      sortable: false,
      valueGetter: (params) =>
        Number.isInteger(params.node?.rowIndex) ? params.node.rowIndex + 1 : "",
    },
    { field: "raisedBy", headerName: "Raised By", width: 150 },
    { field: "raisedTo", headerName: "To Department", width: 150 },
    { field: "ticketTitle", headerName: "Ticket Title", width: 250 },
    { field: "description", headerName: "Description", width: 300 },
    { field: "date", headerName: "Date" },

    {
      field: "priority",
      headerName: "Priority",
      width: 130,
      cellRenderer: (params) => {
        const statusColorMap = {
          High: { backgroundColor: "#FFC5C5", color: "#8B0000" },
          Medium: { backgroundColor: "#FFECC5", color: "#CC8400" },
          Low: { backgroundColor: "#ADD8E6", color: "#00008B" },
        };

        const { backgroundColor, color } = statusColorMap[params.value] || {
          backgroundColor: "gray",
          color: "white",
        };

        return (
          <Chip
            label={params.value}
            style={{
              backgroundColor,
              color,
            }}
          />
        );
      },
    },
    {
      field: "status",
      headerName: "Status",
      width: 140,
      pinned: "right",
      lockPinned: true,
      cellRenderer: (params) => {
        const statusColorMap = {
          Pending: { backgroundColor: "#FFECC5", color: "#CC8400" },
          "in-progress": { backgroundColor: "#ADD8E6", color: "#00008B" },
          resolved: { backgroundColor: "#90EE90", color: "#006400" },
          open: { backgroundColor: "#E6E6FA", color: "#4B0082" },
          completed: { backgroundColor: "#D3D3D3", color: "#696969" },
        };

        const { backgroundColor, color } = statusColorMap[params.value] || {
          backgroundColor: "gray",
          color: "white",
        };

        return (
          <Chip
            label={params.value}
            style={{
              backgroundColor,
              color,
            }}
          />
        );
      },
    },
    {
      field: "actions",
      headerName: "Actions",
      width: 100,
      pinned: "right",
      lockPinned: true,
      cellRenderer: (params) => (
        <button
          type="button"
          aria-label="View ticket details"
          className="p-2 text-subtitle cursor-pointer"
          onClick={() => handleViewTicketDetails(params.data)}
        >
          <MdOutlineRemoveRedEye />
        </button>
      ),
    },
  ];
  return (
    <>
      <YearWiseTable
              containerClassName="meeting-reports-table book-meetings-table"
              tableTitle="My Ticket History"
              titleDivider
              loading={ticketsLoading}
              dateColumn={"date"}
              key={tickets?.length}
              search
              searchAlignment="left"
              toolbarActions={
                <TextField
                  select
                  size="small"
                  label="Select Filter"
                  value={ticketFilter}
                  onChange={(event) => setTicketFilter(event.target.value)}
                  sx={{ minWidth: 205, backgroundColor: "#fff" }}
                >
                  {TICKET_FILTERS.map((filter) => (
                    <MenuItem key={filter.value} value={filter.value}>
                      {filter.label}
                    </MenuItem>
                  ))}
                </TextField>
              }
              exportData
              exportButtonVariant="light"
              data={tickets?.filter(matchesTicketFilter).map((ticket, index) => ({
                sourceTicket: ticket,
                srNo: index + 1,
                raisedBy: ticket.raisedBy.firstName,
                raisedTo: ticket.raisedToDepartment.name,
                description: ticket.description,
                ticketTitle: ticket.ticket,
                status: ticket.status,
                priority: ticket.priority,
                date: ticket.createdAt,
                 acceptedBy: ticket?.acceptedBy
                  ? `${ticket.acceptedBy.firstName} ${ticket.acceptedBy.lastName}`
                  : "None",
                closedBy: ticket?.closedBy
                  ? `${ticket.closedBy.firstName} ${ticket.closedBy.lastName}`
                  : "None",
                acceptedAt: ticket?.acceptedAt ,
                closedAt: ticket.closedAt ? ticket.closedAt : "None",
                image: ticket.image ? ticket.image.url : null,
                raisedAt: ticket.createdAt,
              }))}
              columns={recievedTicketsColumns}
              paginationPageSize={10}
            />

      <CommonManageModal
        open={openModal && Boolean(viewTicketDetails)}
        onClose={() => setOpenModal(false)}
        title="Ticket Details"
        mode="view"
        headerIcon={FaTicketAlt}
        sectionIcon={FaTicketAlt}
        viewSectionTitle="Ticket Information"
        viewWidthClass="w-[min(94vw,680px)]"
        viewHeightClass="h-auto"
        viewContentClassName="ticket-view-modal-content"
      >
        {viewTicketDetails && <div className="grid grid-cols-1 gap-4">
          <DetalisFormatted
            title="Raised By"
            detail={viewTicketDetails?.raisedBy || "Unknown"}
          />
          <DetalisFormatted
            title="Raised To"
            detail={viewTicketDetails?.raisedTo || "N/A"}
          />
          <DetalisFormatted
            title="Raised At"
            detail={formatDateTime(viewTicketDetails?.raisedAt)}
          />
          <DetalisFormatted
            title="Ticket Title"
            detail={viewTicketDetails?.ticketTitle || "N/A"}
          />
          <DetalisFormatted
            title="Description"
            detail={viewTicketDetails?.description || "N/A"}
          />
          <DetalisFormatted title="Status" detail={viewTicketDetails?.status} />
          <DetalisFormatted
            title="Priority"
            detail={viewTicketDetails?.priority}
          />
             <DetalisFormatted
            title="Accepted by"
            detail={viewTicketDetails?.acceptedBy || "Unknown"}
          />
          <DetalisFormatted
            title="Accepted at"
            detail={viewTicketDetails.acceptedAt ? humanTime(viewTicketDetails.acceptedAt) : "N/A"}
          />
          <DetalisFormatted
            title="Closed by"
            detail={viewTicketDetails?.closedBy || "Unknown"}
          />
          {viewTicketDetails?.sourceTicket?.closedAt && (
            <DetalisFormatted
              title="Closed at"
              detail={humanTime(viewTicketDetails.sourceTicket.closedAt)}
            />
          )}
          {viewTicketDetails?.sourceTicket?.closingRemark && (
            <DetalisFormatted
              title="Closing Remark"
              detail={viewTicketDetails.sourceTicket.closingRemark}
            />
          )}
          {viewTicketDetails?.sourceTicket?.closingCategories?.length > 0 && (
            <DetalisFormatted
              title="Categories"
              detail={viewTicketDetails.sourceTicket.closingCategories.join(", ")}
            />
          )}
          <TicketAttachments
            attachments={viewTicketDetails.sourceTicket?.attachments}
            legacyImage={viewTicketDetails.image}
          />
        </div>}
      </CommonManageModal>
    </>
  );
};

export default TicketsHistory;
