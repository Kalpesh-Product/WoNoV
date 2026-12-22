import React, { useMemo, useState } from "react";
import dayjs from "dayjs";
import YearWiseTable from "../../../components/Tables/YearWiseTable";
import { Checkbox, Chip, CircularProgress, FormControlLabel, MenuItem, TextField } from "@mui/material";
import CommonManageModal from "../../../components/Forms/CommonManageModal";
import useAxiosPrivate from "../../../hooks/useAxiosPrivate";
import { toast } from "sonner";
import PrimaryButton from "../../../components/PrimaryButton";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient } from "../../../main";
import ThreeDotMenu from "../../../components/ThreeDotMenu";
import { Controller, useForm, useWatch } from "react-hook-form";
import useAuth from "../../../hooks/useAuth";
import { MdOutlineRemoveRedEye } from "react-icons/md";
import { FaTicketAlt } from "react-icons/fa";
import { LuSend, LuUserPlus } from "react-icons/lu";
import DetalisFormatted from "../../../components/DetalisFormatted";
import TicketAttachments from "../../../components/TicketAttachments";
import humanDate from "../../../utils/humanDateForamt";
import { useTopDepartment } from "../../../hooks/useTopDepartment";
import StatusChip from "../../../components/StatusChip";
import formatDateTime from "../../../utils/formatDateTime";

const RecievedTickets = ({ title, departmentId }) => {
  const [open, setOpen] = useState(false);
  const { auth } = useAuth();
  const axios = useAxiosPrivate();
  const [selectedTicketId, setSelectedTicketId] = useState(null);
  const [rejectModalOpen, setRejectModalOpen] = useState(false);
  const [rejectionReason, setRejectionReason] = useState("");
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [openView, setOpenView] = useState();
  const [departmentFilter, setDepartmentFilter] = useState("All");
  const topManagementDepartment = "67b2cf85b9b6ed5cedeb9a2e";
  const { isTop } = useTopDepartment();

  const handleRejectClick = (ticket) => {
    setSelectedTicket(ticket);
    setRejectModalOpen(true);
  };

  const handleViewTicket = (ticket) => {
    setSelectedTicket(ticket);
    setOpenView(true);
  };

  const handleCloseTicketView = () => {
    setOpenView(false);
  };

  const { data: tickets = [], isLoading } = useQuery({
    queryKey: ["tickets", departmentId],
    queryFn: async () => {
      try {
        const response = await axios.get(
          `/api/tickets/get-tickets/${departmentId}`,
        );

        return response.data;
      } catch (error) {
        throw new Error(error.response.data.message);
      }
    },
    enabled: Boolean(departmentId),
    staleTime: 0,
    refetchOnMount: "always",
  });

  const { mutate: acceptMutate } = useMutation({
    mutationKey: ["accept-ticket"],
    mutationFn: async (ticket) => {
      const response = await axios.patch(
        `/api/tickets/accept-ticket/${ticket.id}`,
      );

      return response.data.message;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["tickets"] });
      queryClient.invalidateQueries({ queryKey: ["tickets-data"] });
      toast.success(data);
    },
    onError: (error) => {
      toast.error(error.response.data.message);
    },
  });
  const { mutate: rejectMutate, isPending: rejectPending } = useMutation({
    mutationKey: ["reject-ticket"],
    mutationFn: async (ticket) => {
      const response = await axios.patch(
        `/api/tickets/reject-ticket/${ticket.id}`,
        { reason: ticket.specifiedReason },
      );

      return response.data.message;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["tickets"] });
      queryClient.invalidateQueries({ queryKey: ["tickets-data"] });
      queryClient.invalidateQueries({ queryKey: ["rejected-tickets"] });
      queryClient.invalidateQueries({ queryKey: ["all-tickets"] });

      toast.success(data);
    },
    onError: (error) => {
      toast.error(error.response.data.message);
    },
  });

  const { mutate: assignMutate } = useMutation({
    mutationKey: ["assign-ticket"],
    mutationFn: async (data) => {
      const response = await axios.patch(
        `/api/tickets/assign-ticket/${data.ticketId}`,
        {
          assignees: data.assignedEmployees,
        },
      );

      return response.data.message;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["tickets"] });
      queryClient.invalidateQueries({ queryKey: ["tickets-data"] });
      queryClient.invalidateQueries({ queryKey: ["all-tickets"] });
      toast.success(data);
      handleClose(); // Close modal on success
      reset(); // Reset form after submission
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || "Something went wrong");
    },
  });

  const fetchSubOrdinates = async () => {
    try {
      const response = await axios.get(
        `/api/users/assignees?deptId=${departmentId}`,
      );

      return response.data;
    } catch (error) {
      toast.error(error.message || "Failed to fetch users");
    }
  };

  const { data: subOrdinates = [], isPending: isSubOrdinates } = useQuery({
    queryKey: ["sub-ordinates", departmentId],
    queryFn: fetchSubOrdinates,
    enabled: Boolean(departmentId),
  });

  const { control, handleSubmit, reset } = useForm({
    defaultValues: {
      selectedEmployees: {},
    },
  });
  const selectedEmployees = useWatch({ control, name: "selectedEmployees" }) || {};
  const selectedEmployeeCount = Object.values(selectedEmployees).filter(Boolean).length;
  const allAssigneesSelected =
    subOrdinates.length > 0 && selectedEmployeeCount === subOrdinates.length;
  const handleSelectAllAssignees = (event) => {
    reset({
      selectedEmployees: Object.fromEntries(
        subOrdinates.map((employee) => [employee.id, event.target.checked]),
      ),
    });
  };

  const onSubmit = (formData) => {
    const assignedEmployeeIds = Object.keys(formData.selectedEmployees).filter(
      (id) => formData.selectedEmployees[id],
    ); // ✅ Keep only selected IDs

    if (assignedEmployeeIds.length === 0) {
      toast.error("Please select at least one employee.");
      return;
    }

    assignMutate({
      ticketId: selectedTicketId,
      assignedEmployees: assignedEmployeeIds,
    }); // ✅ Send array of IDs
  };

  const transformTicketsData = (tickets) => {
    if (!tickets.length) {
      return [];
    }
    return tickets.map((ticket, index) => ({
      srNo: index + 1,
      id: ticket._id,
      raisedBy: ticket.raisedBy?.firstName || "Unknown",
      description: ticket.description,
      fromDepartment:
        ticket.raisedBy?.departments?.map((dept) => dept.name).filter(Boolean).join(", ") || "N/A",
      ticketTitle: ticket?.ticket || "No Title",
      raisedToDepartment: ticket.raisedToDepartment?.name || "N/A",
      status: ticket.status || "Pending",
      raisedDate: ticket.createdAt,
      priority: ticket.priority || "Low",
      image: ticket.image?.url,
      attachments: ticket.attachments || [],
    }));
  };

  const handleRejectSubmit = () => {
    if (!rejectionReason.trim()) {
      toast.error("Please specify a rejection reason.");
      return;
    }

    rejectMutate(
      {
        id: selectedTicket.id,
        specifiedReason: rejectionReason,
      },
      {
        onSuccess: () => {
          setRejectModalOpen(false);
          setRejectionReason("");
          setSelectedTicket(null);
        },
      },
    );
  };

  // Example usage
  const rows = isLoading ? [] : transformTicketsData(tickets);
  const openTicketDateRange = useMemo(() => {
    const today = dayjs();
    const earliestOpenDate = tickets.reduce((earliest, ticket) => {
      const raisedDate = dayjs(ticket.createdAt);
      return raisedDate.isValid() && (!earliest || raisedDate.isBefore(earliest))
        ? raisedDate
        : earliest;
    }, null);

    return {
      startDate: (earliestOpenDate || today).startOf("month").toDate(),
      endDate: today.endOf("month").toDate(),
      key: "selection",
    };
  }, [tickets]);
  const departmentOptions = useMemo(
    () =>
      [...new Set(
        tickets.flatMap((ticket) =>
          (ticket.raisedBy?.departments || [])
            .map((department) => department?.name)
            .filter(Boolean),
        ),
      )].sort((first, second) => first.localeCompare(second)),
    [tickets],
  );
  const filteredRows =
    departmentFilter === "All"
      ? rows
      : rows.filter((row) =>
          row.fromDepartment.split(", ").includes(departmentFilter),
        );

  const handleOpenAssignModal = (ticketId) => {
    setSelectedTicketId(ticketId);
    setOpen(true);
  };

  const handleClose = () => {
    setOpen(false);
    setSelectedTicketId(null);
  };

  const recievedTicketsColumns = [
    {
      field: "srNo",
      headerName: "Sr No",
      width: 100,
      minWidth: 90,
      maxWidth: 120,
      valueGetter: (params) =>
        Number.isInteger(params.node?.rowIndex) ? params.node.rowIndex + 1 : "",
    },
    { field: "ticketTitle", headerName: "Ticket Title", flex: 1, minWidth: 220, wrapText: true },
    { field: "fromDepartment", headerName: "From Department", flex: 1.2, minWidth: 210, wrapText: true },
    { field: "raisedBy", headerName: "Raised By", flex: 1, minWidth: 180, wrapText: true },
    {
      field: "status",
      headerName: "Status",
      width: 150,
      minWidth: 140,
      cellRenderer: (params) => {
        return (
          <>
            <StatusChip status={params.value} />
          </>
        );
      },
    },
    {
      field: "actions",
      headerName: "Actions",
      pinned: "right",
      // width: 120,
      // minWidth: 120,
      // maxWidth: 140,
      cellRenderer: (params) => (
        <div className="flex items-center gap-2">
          <div
            role="button"
            onClick={() => handleViewTicket(params.data)}
            className="p-2 rounded-full hover:bg-borderGray cursor-pointer"
          >
            <MdOutlineRemoveRedEye />
          </div>

          <ThreeDotMenu
            rowId={params.data.id}
            menuItems={[
              // Conditionally add "Accept"
              ...(auth.user.role.length > 0 &&
                // Case 1: If user is in Top Management & ticket is for Top Management
                ((auth.user.role[0].roleTitle === "Top Management" &&
                  params.data.raisedToDepartment === "Top Management") ||
                  // Case 2: If user is not Top Management
                  auth.user.role[0].roleTitle !== "Top Management")
                ? [
                  {
                    label: "Accept",
                    onClick: () => acceptMutate(params.data),
                    isLoading: isLoading,
                  },
                ]
                : []),

              // {
              //   label: "Accept",
              //   onClick: () => acceptMutate(params.data),
              //   isLoading: isLoading,
              // },
              // Conditionally add "Assign"
              ...(auth.user.role.length > 0 &&
                (auth.user.role[0].roleTitle === "Master Admin" ||
                  auth.user.role[0].roleTitle === "Super Admin" ||
                  auth.user.role[0].roleTitle.endsWith("Admin"))
                ? [
                  {
                    label: "Assign",
                    onClick: () => handleOpenAssignModal(params.data.id),
                  },
                  {
                    label: "Reject",
                    onClick: () => handleRejectClick(params.data), // ✅ open modal
                  },
                ]
                : []),
            ]}
          />
        </div>
      ),
    },
  ];

  return (
    <>
          <YearWiseTable
            key={openTicketDateRange.startDate.getTime()}
            containerClassName="meeting-reports-table book-meetings-table"
            tableTitle={title}
            loading={isLoading}
            dateColumn="raisedDate"
            initialDateRange={openTicketDateRange}
            data={filteredRows}
            tableHeight={350}
            columns={recievedTicketsColumns}
            search
            searchAlignment="left"
            exportData
            exportButtonVariant="light"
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
                  <MenuItem key={department} value={department}>
                    {department}
                  </MenuItem>
                ))}
              </TextField>
            }
            exportAllColumns
          />
      <CommonManageModal
        open={openView}
        onClose={handleCloseTicketView}
        title={"View Ticket"}
        mode="view"
        headerIcon={FaTicketAlt}
        sectionIcon={FaTicketAlt}
        viewSectionTitle="Ticket Information"
        viewWidthClass="w-[min(94vw,800px)]"
        viewHeightClass="h-auto"
        viewContentClassName="ticket-view-modal-content"
      >
        {selectedTicket && (
          <div className="grid grid-cols-1 lg:grid-cols-1 gap-4">
            <DetalisFormatted
              title="Ticket Title"
              detail={selectedTicket.ticketTitle}
            />
            <DetalisFormatted
              title="Description"
              detail={selectedTicket.description}
            />
            <DetalisFormatted
              title="From Department"
              detail={selectedTicket.fromDepartment || "N/A"}
            />
            <DetalisFormatted
              title="Raised By"
              detail={`${selectedTicket.raisedBy}`}
            />
            <DetalisFormatted
              title="Raised At"
              detail={formatDateTime(selectedTicket.raisedDate)}
            />
            <DetalisFormatted
              title="Raised To Department"
              detail={selectedTicket.raisedToDepartment || "N/A"}
            />
            <DetalisFormatted
              title="Priority"
              detail={selectedTicket.priority}
            />
            <DetalisFormatted title="Status" detail={selectedTicket.status} />

            <TicketAttachments
              attachments={selectedTicket?.attachments}
              legacyImage={selectedTicket?.image}
            />
          </div>
        )}
      </CommonManageModal>

      <CommonManageModal mode="edit" headerIcon={FaTicketAlt} sectionIcon={FaTicketAlt} open={open} onClose={handleClose} title="Assign Tickets" formSectionTitle="Assignees" formSectionActions={<FormControlLabel control={<Checkbox size="small" checked={allAssigneesSelected} indeterminate={selectedEmployeeCount > 0 && !allAssigneesSelected} onChange={handleSelectAllAssignees} />} label="Select All" />} onReset={() => reset({ selectedEmployees: {} })} formId="assign-ticket-form" submitLabel="Assign" submitIcon={LuUserPlus} footerAlignWithContent>
        <form id="assign-ticket-form" onSubmit={handleSubmit(onSubmit)}>
          <ul>
            {!isSubOrdinates ? (
              subOrdinates.map((employee) => (
                <div key={employee.id} className="flex flex-row gap-6">
                  <Controller
                    name={`selectedEmployees.${employee.id}`}
                    control={control}
                    render={({ field }) => (
                      <input
                        type="checkbox"
                        {...field}
                        checked={!!field.value}
                      />
                    )}
                  />
                  <li>{employee.name}</li>
                </div>
              ))
            ) : (
              <CircularProgress color="#1E3D73" />
            )}
          </ul>

        </form>
      </CommonManageModal>

      <CommonManageModal mode="edit" headerIcon={FaTicketAlt} sectionIcon={FaTicketAlt}
        open={rejectModalOpen}
        setOpen={setRejectModalOpen}
        title="Reject Ticket"
        formSectionTitle="Rejection Reason"
        onClose={() => setRejectModalOpen(false)}
        onReset={() => setRejectionReason("")}
        formId="reject-ticket-form"
        submitLabel="Submit Rejection"
        submitIcon={LuSend}
        submitDisabled={!rejectionReason.trim() || rejectPending}
        submitButtonClassName={rejectionReason.trim() ? "!bg-[#FF7F7F] hover:!bg-[#f56f6f]" : ""}
        footerAlignWithContent
      >
        <form
          id="reject-ticket-form"
          onSubmit={(event) => {
            event.preventDefault();
            handleRejectSubmit();
          }}
          className="flex flex-col gap-4"
        >
          <TextField
            placeholder="Please mention the reason for rejection..."
            value={rejectionReason}
            onChange={(e) => setRejectionReason(e.target.value)}
            multiline
            minRows={4}
            fullWidth
          />
        </form>
      </CommonManageModal>
    </>
  );
};

export default RecievedTickets;
