import { useMemo, useState } from "react";
import YearWiseTable from "../../../components/Tables/YearWiseTable";
import dayjs from "dayjs";
import { MenuItem, TextField } from "@mui/material";
import useAxiosPrivate from "../../../hooks/useAxiosPrivate";
import { useQuery } from "@tanstack/react-query";
import CommonManageModal from "../../../components/Forms/CommonManageModal";
import { FaTicketAlt } from "react-icons/fa";
import { MdOutlineRemoveRedEye } from "react-icons/md";
import DetalisFormatted from "../../../components/DetalisFormatted";
import humanTime from "../../../utils/humanTime";
import humanDate from "../../../utils/humanDateForamt";
import StatusChip from "../../../components/StatusChip";
import formatDateTime from "../../../utils/formatDateTime";
import TicketAttachments from "../../../components/TicketAttachments";

const ClosedTickets = ({
  title,
  departmentId,
  isItDepartment,
  isTechDepartment,
}) => {
  const axios = useAxiosPrivate();
  const [openModal, setOpenModal] = useState(false);
  const [viewTicketDetails, setViewTicketDetails] = useState({});
  const [departmentFilter, setDepartmentFilter] = useState("All");
  const initialDateRange = useMemo(
    () => ({
      startDate: dayjs().startOf("month").toDate(),
      endDate: dayjs().endOf("month").toDate(),
      key: "selection",
    }),
    [],
  );

  const { data, isLoading } = useQuery({
    queryKey: ["closed-tickets", departmentId],
    queryFn: async () => {
      const response = await axios.get(
        `/api/tickets/ticket-filter/close/${departmentId}`,
      );
      return response.data || [];
    },
    initialData: [],
    enabled: Boolean(departmentId),
    staleTime: 0,
    refetchOnMount: "always",
  });

  const handleViewTicketDetails = (ticket) => {
    setViewTicketDetails(ticket);
    setOpenModal(true);
  };

  const formatEscalation = (escalations = []) => {
    if (!Array.isArray(escalations) || !escalations.length) {
      return { escalatedTo: "", escalatedStatus: "", escalatedAt: "" };
    }

    const latest = escalations[escalations.length - 1];
    return {
      escalatedTo: latest?.raisedToDepartment?.name || "",
      escalatedStatus: latest?.status || "",
      escalatedAt: formatDateTime(latest?.createdAt) || "",
    };
  };

  const formatAssignments = (assignments = []) => {
    const assignmentDetails = Array.isArray(assignments)
      ? assignments.map((assignment) => {
          const assignee = assignment?.assignee;
          const assigneeName =
            assignee?.firstName && assignee?.lastName
              ? `${assignee.firstName} ${assignee.lastName}`
              : "Unknown";
          const assignedAtFormatted = formatDateTime(assignment?.assignedAt);

          return { assigneeName, assignedAtFormatted };
        })
      : [];

    const assignedToDisplay = assignmentDetails
      .map(({ assigneeName, assignedAtFormatted }) =>
        assignedAtFormatted && assignedAtFormatted !== "N/A"
          ? `${assigneeName} (${assignedAtFormatted})`
          : assigneeName,
      )
      .join(", ");

    return { assignedToDisplay, assignmentDetails };
  };

  const transformTicketsData = (tickets) => {
    return !tickets.length
      ? []
      : tickets.map((ticket) => ({
          ...ticket,
          sourceTicket: ticket,
          id: ticket._id,
          raisedBy: ticket.raisedBy?.firstName || "Unknown",

          fromDepartment: ticket.raisedBy?.departments?.map(
            (item) => item.name || "N/A",
          ),
          raisedToDepartment: ticket?.raisedToDepartment?.name || "N/A",
          ticketTitle: ticket?.ticket || "No Title",
          status: ticket.status || "Pending",
          description: ticket.description || "-",
          acceptedBy: ticket?.acceptedBy
            ? `${ticket.acceptedBy.firstName} ${ticket.acceptedBy.lastName}`
            : "",
          acceptedAt: ticket.acceptedAt ? humanTime(ticket.acceptedAt) : "-",
          ...(() => {
            const { assignedToDisplay, assignmentDetails } = formatAssignments(
              ticket.assignedTo,
            );
            return {
              assignees: assignedToDisplay || "N/A",
              assignedToDetails: assignmentDetails,
            };
          })(),
          //   assignees:
          //     ticket.assignees.length > 0
          //       ? `${ticket.assignees.map(
          //           (item) => `${item.firstName} ${item.lastName}`
          //         )}`
          //       : "N/A",
          assignedAt: ticket.assignedAt || null,
          ...(() => {
            const { assignedToDisplay, assignmentDetails } = formatAssignments(
              ticket.assignedTo,
            );
            return {
              assignees: assignedToDisplay || "N/A",
              assignedToDetails: assignmentDetails,
            };
          })(),
          closedAt: ticket.closedAt ? formatDateTime(ticket.closedAt) : "-",
          closedAtRaw: ticket.closedAt || null,
          closedBy: ticket?.closedBy
            ? `${ticket.closedBy.firstName} ${ticket.closedBy.lastName}`
            : "None",
          priority: ticket.priority,
          image: ticket.image ? ticket.image.url : null,
          attachments: ticket.attachments || [],
          ...formatEscalation(ticket.escalatedTo),
        }));
  };

  const rows = isLoading ? [] : transformTicketsData(data);
  const departmentOptions = [...new Set(rows.flatMap((row) => row.fromDepartment || []))]
    .filter(Boolean)
    .sort((first, second) => first.localeCompare(second));
  const filteredRows = departmentFilter === "All"
    ? rows
    : rows.filter((row) => (row.fromDepartment || []).includes(departmentFilter));

  const recievedTicketsColumns = [
    {
      field: "srNo",
      headerName: "Sr No",
      valueGetter: (params) =>
        Number.isInteger(params.node?.rowIndex) ? params.node.rowIndex + 1 : "",
    },
    { field: "ticketTitle", headerName: "Ticket Title", width: 250 },
    { field: "fromDepartment", headerName: "From Department" },
    { field: "raisedBy", headerName: "Raised By" },
    { field: "raisedToDepartment", headerName: "Raised To Department" },
    { field: "acceptedBy", headerName: "Accepted By" },
    {
      field: "status",
      headerName: "Status",
      pinned: "right",
      cellRenderer: (params) => {
        return <StatusChip status={params.value} />;
      },
    },
    { field: "closedBy", headerName: "Closed By",pinned: "right", },
    { field: "closedAt", headerName: "Closed At" ,pinned: "right",},
    {
      field: "actions",
      headerName: "Actions",
      pinned: "right",
      cellRenderer: (params) => (
        <div className="p-2 mb-2 flex gap-2">
          <span
            className="text-subtitle cursor-pointer"
            onClick={() => handleViewTicketDetails(params.data)}
          >
            <MdOutlineRemoveRedEye />
          </span>
        </div>
      ),
    },
  ];

  return (
    <>
          <YearWiseTable
            containerClassName="meeting-reports-table book-meetings-table"
            loading={isLoading}
            tableTitle={title}
            data={filteredRows}
            columns={recievedTicketsColumns}
            dateColumn="closedAtRaw"
            initialDateRange={initialDateRange}
            tableHeight={400}
            showEmptyTable
            search
            searchAlignment="left"
            exportAllColumns
            toolbarActions={
              <TextField
                select
                size="small"
                label="Select Filter"
                value={departmentFilter}
                onChange={(event) => setDepartmentFilter(event.target.value)}
                sx={{ minWidth: 180, backgroundColor: "#fff" }}
              >
                <MenuItem value="All">All</MenuItem>
                {departmentOptions.map((department) => (
                  <MenuItem key={department} value={department}>{department}</MenuItem>
                ))}
              </TextField>
            }
            exportData
            exportButtonVariant="light"
          />

      {/* Ticket Details Modal */}
      <CommonManageModal
        open={openModal && viewTicketDetails}
        onClose={() => setOpenModal(false)}
        title="View Close Ticket"
        mode="view"
        headerIcon={FaTicketAlt}
        sectionIcon={FaTicketAlt}
        viewSectionTitle="Ticket Information"
        viewWidthClass="w-[min(94vw,800px)]"
        viewHeightClass="h-auto"
        viewContentClassName="ticket-view-modal-content"
      >
        <div className="grid grid-cols-1 md:grid-cols-1 lg:grid-cols-1 gap-4">
          <DetalisFormatted
            title="Ticket Title"
            detail={viewTicketDetails?.ticketTitle}
          />
          <DetalisFormatted
            title="Description"
            detail={viewTicketDetails?.description}
          />
          <DetalisFormatted
            title="From Department"
            detail={viewTicketDetails?.fromDepartment}
          />
          <DetalisFormatted
            title="Raised By"
            detail={viewTicketDetails?.raisedBy}
          />
          <DetalisFormatted
            title="Raised At"
            detail={formatDateTime(viewTicketDetails.createdAt)}
          />

          <DetalisFormatted
            title="Raised To Department"
            detail={viewTicketDetails.raisedToDepartment || "N/A"}
          />
          <DetalisFormatted
            title="Priority"
            detail={viewTicketDetails?.priority}
          />
          <DetalisFormatted title="Status" detail={viewTicketDetails?.status} />
          <DetalisFormatted
            title="Accepted By"
            detail={viewTicketDetails?.acceptedBy}
          />
          <DetalisFormatted
            title="Accepted At"
            detail={formatDateTime(viewTicketDetails.sourceTicket?.acceptedAt)}
          />

          {viewTicketDetails?.assignedToDetails?.length ? (
            <div className="text-content flex items-start w-full">
              <span className="w-[50%]">Assignees</span>
              <span>:</span>
              <div className="text-content flex flex-col gap-2 items-start w-full justify-start pl-4">
                {viewTicketDetails.assignedToDetails.map(
                  (assignment, index) => (
                    <div key={`${assignment.assigneeName}-${index}`}>
                      <div className="font-medium">
                        {assignment.assigneeName}
                      </div>
                      <div className="text-borderGray">
                        {assignment.assignedAtFormatted || "N/A"}
                      </div>
                    </div>
                  ),
                )}
              </div>
            </div>
          ) : (
            <DetalisFormatted
              title="Assignees"
              detail={viewTicketDetails?.assignees}
            />
          )}
          <DetalisFormatted
            title="Escalated To"
            detail={viewTicketDetails?.escalatedTo || ""}
          />
          <DetalisFormatted
            title="Escalation Status"
            detail={viewTicketDetails?.escalatedStatus || ""}
          />
          <DetalisFormatted
            title="Escalated At"
            detail={viewTicketDetails?.escalatedAt || ""}
          />
          {viewTicketDetails?.sourceTicket?.escalatedTo?.at(-1)?.description && (
            <DetalisFormatted
              title="Reason for Escalation"
              detail={viewTicketDetails.sourceTicket.escalatedTo.at(-1).description}
            />
          )}
          {viewTicketDetails?.sourceTicket?.resolvedDate && (
            <DetalisFormatted
              title="Resolved Date"
              detail={formatDateTime(viewTicketDetails.sourceTicket.resolvedDate)}
            />
          )}
          <DetalisFormatted
            title="Closed By"
            detail={viewTicketDetails?.closedBy}
          />
          <DetalisFormatted
            title="Closed At"
            detail={formatDateTime(viewTicketDetails.closedAtRaw)}
          />
          <DetalisFormatted
            title="Closing Remark"
            detail={viewTicketDetails?.closingRemark}
          />
          {viewTicketDetails?.sourceTicket?.reject?.rejectedBy && (
            <DetalisFormatted
              title="Rejected By"
              detail={[
                viewTicketDetails.sourceTicket.reject.rejectedBy.firstName,
                viewTicketDetails.sourceTicket.reject.rejectedBy.lastName,
              ].filter(Boolean).join(" ")}
            />
          )}
          {viewTicketDetails?.sourceTicket?.reject?.rejectedAt && (
            <DetalisFormatted
              title="Rejected At"
              detail={formatDateTime(viewTicketDetails.sourceTicket.reject.rejectedAt)}
            />
          )}
          {viewTicketDetails?.sourceTicket?.reject?.reason && (
            <DetalisFormatted
              title="Reason"
              detail={viewTicketDetails.sourceTicket.reject.reason}
            />
          )}
           {(isItDepartment || isTechDepartment) &&
            Array.isArray(viewTicketDetails?.closingCategories) &&
            viewTicketDetails.closingCategories.length > 0 && (
            <DetalisFormatted
              title="Categories"
              detail={Array.isArray(viewTicketDetails?.closingCategories)
                ? viewTicketDetails.closingCategories.join(", ")
                : ""}
            />
          )}
          <TicketAttachments
            attachments={viewTicketDetails?.attachments}
            legacyImage={viewTicketDetails?.image}
          />
        </div>
      </CommonManageModal>
    </>
  );
};

export default ClosedTickets;
