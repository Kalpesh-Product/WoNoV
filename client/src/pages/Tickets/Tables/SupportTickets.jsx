import { useEffect, useMemo, useState } from "react";
import YearWiseTable from "../../../components/Tables/YearWiseTable";
import { activeTicketDateRange } from "../../../utils/activeTicketDateRange";
import CommonManageModal from "../../../components/Forms/CommonManageModal";
import {
  Autocomplete,
  Checkbox,
  FormControlLabel,
  Chip,
  CircularProgress,
  MenuItem,
  TextField,
} from "@mui/material";
import { useMutation, useQuery } from "@tanstack/react-query";
import useAxiosPrivate from "../../../hooks/useAxiosPrivate";
import ThreeDotMenu from "../../../components/ThreeDotMenu";
import { MdOutlineRemoveRedEye } from "react-icons/md";
import { queryClient } from "../../../main";
import { toast } from "sonner";
import { Controller, useForm, useWatch } from "react-hook-form";
import PrimaryButton from "../../../components/PrimaryButton";
import { IoMdClose } from "react-icons/io";
import DetalisFormatted from "../../../components/DetalisFormatted";
import { FaTicketAlt } from "react-icons/fa";
import { LuCheck, LuSend, LuUserPlus } from "react-icons/lu";
import TicketAttachments from "../../../components/TicketAttachments";

import humanDate from "./../../../utils/humanDateForamt";
import { isAlphanumeric, noOnlyWhitespace } from "../../../utils/validators";
import { useTopDepartment } from "../../../hooks/useTopDepartment";
import humanTime from "../../../utils/humanTime";
import useAuth from "../../../hooks/useAuth";

const SupportTickets = ({
  title,
  departmentId,
  isItDepartment,
  isTechDepartment,
}) => {
  const { auth } = useAuth();
  const [openModal, setopenModal] = useState(false);
  const [esCalateModal, setEscalateModal] = useState(false);
  const [esCalatedTicket, setEscalatedTicket] = useState(null);
  const axios = useAxiosPrivate();
  const [selectedTicketId, setSelectedTicketId] = useState(null);
  const [openView, setOpenView] = useState(false);
  const [selectedTicket, setSelectedTicket] = useState(null);
  //const topManagementDepartment = "67b2cf85b9b6ed5cedeb9a2e";
  const { isTop } = useTopDepartment();

  const [closeModal, setCloseModal] = useState(false);
  const [closingTicketId, setClosingTicketId] = useState(null);
  const [departmentFilter, setDepartmentFilter] = useState("All");

  const {
    handleSubmit: handleCloseSubmit,
    reset: resetCloseForm,
    control: closeControl,
    formState: { errors: closeErrors },
  } = useForm({
    defaultValues: {
      closingRemark: "",
      closingCategories: [],
    },
  });

  // Fetch Supported Tickets
  const { data: supportedTickets = [], isLoading } = useQuery({
    queryKey: ["supported-tickets", departmentId],
    queryFn: async () => {
      try {
        const response = await axios.get(
          `/api/tickets/ticket-filter/support/${departmentId}`,
        );

        return response.data;
      } catch (error) {
        console.error(error);
      }
    },
    enabled: Boolean(departmentId),
    staleTime: 0,
    refetchOnMount: "always",
  });
  const initialDateRange = useMemo(
    () => activeTicketDateRange(supportedTickets, (ticket) => ticket.createdAt),
    [supportedTickets],
  );
  const handleOpenAssignModal = (ticketId) => {
    setSelectedTicketId(ticketId);
    setopenModal(true);
  };

  const handleViewTicket = (ticket) => {
    const raw = ticket || {};
    setSelectedTicket(ticket);
    setOpenView(true);
  };

  const handleCloseTicket = (ticketId) => {
    setClosingTicketId(ticketId);
    setCloseModal(true);
  };

  // Transform Tickets Data
  const transformTicketsData = (tickets) => {
    return !tickets.length
      ? []
      : tickets.map((ticket, index) => {
          // const assignedTo = ticket.ticket?.assignees[0]
          //   ? `${ticket.ticket?.assignees[0].firstName} ${ticket.ticket?.assignees[0].lastName}`
          //   : "";
          const assignmentDetails = Array.isArray(ticket.ticket?.assignedTo)
            ? ticket.ticket.assignedTo.map((assignment) => {
                const assignee = assignment?.assignee;
                const assigneeName =
                  assignee?.firstName && assignee?.lastName
                    ? `${assignee.firstName} ${assignee.lastName}`
                    : "Unknown";
                const assignedAtFormatted = assignment?.assignedAt
                  ? `${humanDate(assignment.assignedAt)}, ${humanTime(
                      assignment.assignedAt,
                    )}`
                  : "";
                return { assigneeName, assignedAtFormatted };
              })
            : [];

          const assignedToDisplay = assignmentDetails
            .map(({ assigneeName, assignedAtFormatted }) =>
              assignedAtFormatted
                ? `${assigneeName} (${assignedAtFormatted})`
                : assigneeName,
            )
            .join(", ");

          const latestAssignment = Array.isArray(ticket.ticket?.assignedTo)
            ? [...ticket.ticket.assignedTo]
                .filter((assignment) => assignment?.assignee)
                .sort(
                  (a, b) =>
                    new Date(b?.assignedAt || 0) - new Date(a?.assignedAt || 0),
                )[0]
            : null;

          const latestAssignee = latestAssignment?.assignee;
          const latestAssignedTo =
            latestAssignee?.firstName && latestAssignee?.lastName
              ? `${latestAssignee.firstName} ${latestAssignee.lastName}`
              : "N/A";

          const assignedAtDisplay = assignmentDetails
            .map(({ assignedAtFormatted }) => assignedAtFormatted)
            .filter(Boolean)
            .join(", ");

          const closedBy = ticket.ticket.closedBy
            ? `${ticket.ticket.closedBy.firstName} ${ticket.ticket.closedBy.lastName}`
            : "";
          const supportRequestedBy = `${ticket.user.firstName} ${ticket.user.lastName}`;
          const supportTicket = {
            ...ticket,
            id: ticket.ticket?._id,
            srno: index + 1,
            raisedBy:
              ticket.ticket?.raisedBy?.firstName &&
              ticket.ticket?.raisedBy?.lastName
                ? `${ticket.ticket?.raisedBy?.firstName} ${ticket.ticket?.raisedBy?.lastName}`
                : "Unknown",

            priority: ticket.priority,
            selectedDepartment:
              Array.isArray(ticket.ticket.raisedBy?.departments) &&
              ticket.ticket.raisedBy.departments.length > 0
                ? ticket.ticket.raisedBy.departments.map((dept) => dept.name)
                : ["N/A"],

            ticketTitle: ticket.ticket?.ticket || "No Title",
            reasonForSupport: ticket.reason || "No Reason",
            acceptedBy: `${ticket.ticket?.acceptedBy?.firstName ?? ""} ${
              ticket.ticket.acceptedBy?.lastName ?? ""
            }`,
            acceptedAt: ticket.ticket?.acceptedAt
              ? `${humanDate(ticket.ticket?.acceptedAt)}, ${humanTime(
                  ticket.ticket?.acceptedAt,
                )}`
              : "",
            assignedAt: ticket.ticket?.assignedAt
              ? `${humanDate(ticket.ticket?.assignedAt)}, ${humanTime(
                  ticket.ticket?.assignedAt,
                )}`
              : "",
            closedAt: ticket.ticket?.closedAt
              ? `${humanDate(ticket.ticket?.closedAt)}, ${humanTime(
                  ticket.ticket?.closedAt,
                )}`
              : "",

            closedBy,
            supportRequestedBy,
            supportRequestedAtRaw: ticket?.createdAt || null,
            supportRequestedAt: ticket?.createdAt
              ? `${humanDate(ticket?.createdAt)}, ${humanTime(
                  ticket?.createdAt,
                )}`
              : "",
            assignedTo: latestAssignedTo,
            assignedToDisplay,
            assignedToDetails: assignmentDetails,
            tickets:
              ticket.ticket?.assignees.length > 0
                ? "Assigned Ticket"
                : ticket.ticket?.acceptedBy
                  ? "Accepted Ticket"
                  : "N/A",
            raisedDate: `${humanDate(ticket?.createdAt)}, ${humanTime(
              ticket?.createdAt,
            )}`,
            status: ticket.ticket.status || "Pending",
            raisedToDepartment:
              ticket.ticket?.raisedToDepartment?.name || "N/A",
            image: ticket.ticket?.image?.url || null,
            attachments: ticket.ticket?.attachments || [],
          };

          return supportTicket;
        });
  };

  const rows = isLoading ? [] : transformTicketsData(supportedTickets);
  const departmentOptions = useMemo(
    () =>
      [...new Set(
        rows.flatMap((row) =>
          (Array.isArray(row.selectedDepartment)
            ? row.selectedDepartment
            : [row.selectedDepartment]
          ).filter((department) => department && department !== "N/A"),
        ),
      )].sort((first, second) => first.localeCompare(second)),
    [rows],
  );
  const filteredRows =
    departmentFilter === "All"
      ? rows
      : rows.filter((row) =>
          (Array.isArray(row.selectedDepartment)
            ? row.selectedDepartment
            : [row.selectedDepartment]
          ).includes(departmentFilter),
        );

  const roleTitle = auth?.user?.role?.[0]?.roleTitle || "";
  console.log("roletitle", roleTitle);
  const canManageAssignments = roleTitle.endsWith("Admin");
  const canViewActionMenu = roleTitle.endsWith("Admin") || isTop;

  console.log("canManageAssignments", canManageAssignments);

  const restrictedCloseRoles = [
    "IT Employee",
    "Admin Employee",
    "Tech Employee",
    "Administration Employee",
    "HR Employee",
    "Maintenance Employee",
    "Cafe Employee",
    "Finance Employee",
    "Marketing Employee",
  ];
  const canCloseTicket = !restrictedCloseRoles.includes(roleTitle);
  const closingCategoryOptions = isItDepartment
    ? [
        "Daily Task",
        "ISP/External Issue",
        "Client Support",
        "Client/User Side Issue",
        "IT Internal Issue",
        "Others Issue",
      ]
    : isTechDepartment
      ? ["Others Issue"]
      : [];

  const { mutate: acceptTicket, isPending: isAccepting } = useMutation({
    mutationKey: ["accept-ticket"],
    mutationFn: async (ticketId) => {
      const response = await axios.patch(
        `/api/tickets/accept-ticket/${ticketId}`,
      );

      return response.data;
    },
    onSuccess: (data) => {
      toast.success(data.message || "Ticket accepted successfully");
      queryClient.invalidateQueries({ queryKey: ["supported-tickets"] });
      queryClient.invalidateQueries({ queryKey: ["tickets-data"] });
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || "Failed to accept ticket");
    },
  });

  const { mutate: closeTicket, isPending: isClosingTicket } = useMutation({
    mutationKey: ["close-ticket"],
    mutationFn: async ({ ticketId, closingRemark, closingCategories }) => {
      const response = await axios.patch("/api/tickets/close-ticket", {
        ticketId,
        closingRemark,
        closingCategories,
      });
      return response.data;
    },
    onSuccess: (data) => {
      toast.success(data.message);
      resetCloseForm();
      setCloseModal(false);
      queryClient.invalidateQueries({ queryKey: ["supported-tickets"] });
      queryClient.invalidateQueries({ queryKey: ["tickets-data"] });
      queryClient.invalidateQueries({ queryKey: ["closed-tickets"] });
    },
    onError: (err) => {
      toast.error(err.response?.data?.message || "Failed to close ticket");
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
      queryClient.invalidateQueries({ queryKey: ["supported-tickets"] });
      queryClient.invalidateQueries({ queryKey: ["tickets-data"] });
      toast.success(data);
      setopenModal(false); // Close modal on success
      reset(); // Reset form after submission
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || "Something went wrong");
    },
  });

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
  const { data: departments = [], isPending: isDepartmentsPending } = useQuery({
    queryKey: ["departments"],
    queryFn: async () => {
      try {
        const response = await axios.get("/api/departments/get-departments");
        return response.data;
      } catch (error) {
        console.error("Error fetching data:", error);
      }
    },
  });

  const {
    handleSubmit: handleEscalateTicketSubmit,
    reset: resetEscalateForm,
    control: escalateFormControl,
    formState: { errors: escalateTicketErrors },
  } = useForm({
    defaultValues: {
      departmentIds: "",
      description: "",
    },
  });

  const { mutate: escalateTicket, isPending: isEscalatePending } = useMutation({
    mutationKey: ["escalate-ticket"],
    mutationFn: async (ticketDetails) => {
      const response = await axios.patch("/api/tickets/escalate-ticket", {
        ticketId: esCalatedTicket.id,
        description: ticketDetails.description,
        departmentIds: ticketDetails.departmentIds,
      });
      return response.data;
    },
    onSuccess: (data) => {
      setEscalateModal(false);
      resetEscalateForm();
      toast.success(data.message || "Ticket escalated successfully");
      queryClient.invalidateQueries({ queryKey: ["supported-tickets"] });
      queryClient.invalidateQueries({ queryKey: ["tickets-data"] });
    },
    onError: (error) => {
      toast.error(error.response.data.message || "Failed to escalate ticket");
    },
  });

  const onEscalate = (ticketDetails) => {
    if (!ticketDetails) return;
    escalateTicket({
      ticketId: esCalatedTicket.id,
      description: ticketDetails.description,
      departmentIds: ticketDetails.departmentIds,
    });
  };

  const handleEscalateTicket = (ticketDetails) => {
    setEscalateModal(true);
    setEscalatedTicket(ticketDetails);
  };

  const recievedTicketsColumns = [
    {
      field: "srno",
      headerName: "Sr No",
      valueGetter: (params) =>
        Number.isInteger(params.node?.rowIndex) ? params.node.rowIndex + 1 : "",
    },
    { field: "ticketTitle", headerName: "Ticket Title" },
    {
      field: "selectedDepartment",
      headerName: "From Department",
    },
    { field: "raisedBy", headerName: "Raised By" },
    {
      field: "reasonForSupport",
      headerName: "Reason For Support",
      width: 250,
    },
    { field: "assignedTo", headerName: "Assigned To" },
    // {
    //   field: "tickets",
    //   headerName: "Ticket Type",
    //   cellRenderer: (params) => {
    //     const statusColorMap = {
    //       "Assigned Ticket": { backgroundColor: "#ffbac2", color: "#ed0520" }, // Light orange bg, dark orange font
    //       "Accepted Ticket": { backgroundColor: "#90EE90", color: "#02730a" }, // Light green bg, dark green font
    //     };

    //     const { backgroundColor, color } = statusColorMap[params.value] || {
    //       backgroundColor: "gray",
    //       color: "white",
    //     };
    //     return (
    //       <div className="flex flex-col gap-1 p-4">
    //         <Chip
    //           label={params.value}
    //           style={{
    //             backgroundColor,
    //             color,
    //           }}
    //         />
    //         <span className="text-small text-borderGray text-center h-full">
    //           {params.data.acceptedBy}
    //         </span>
    //       </div>
    //     );
    //   },
    // },
    // { field: "assignedTo", headerName: "Assigned To", width: 250 },
    {
      field: "status",
      headerName: "Status",
      cellRenderer: (params) => {
        const statusColorMap = {
          Pending: { backgroundColor: "#FFECC5", color: "#CC8400" }, // Light orange bg, dark orange font
          "In Progress": { backgroundColor: "#ADD8E6", color: "#00008B" }, // Light blue bg, dark blue font
          Closed: { backgroundColor: "#90EE90", color: "#006400" }, // Light green bg, dark green font
          Open: { backgroundColor: "#E6E6FA", color: "#4B0082" }, // Light purple bg, dark purple font
          Completed: { backgroundColor: "#D3D3D3", color: "#696969" }, // Light gray bg, dark gray font
        };

        const { backgroundColor, color } = statusColorMap[params.value] || {
          backgroundColor: "gray",
          color: "white",
        };
        return (
          <div className="flex flex-col justify-center p-4">
            <Chip
              label={params.value}
              style={{
                backgroundColor,
                color,
              }}
            />
          </div>
        );
      },
    },

    {
      field: "actions",
      headerName: "Actions",
      pinned: "right",
      cellRenderer: (params) => {
        // const commonItems = [
        //   {
        //     label: "View",
        //     onClick: () => handleViewTicket(params.data),
        //   },
        // ];

        // const showOtherActions =
        //   !isTop || (isTop && departmentId === topManagementDepartment);
        // console.log("showOtherActions", showOtherActions);

        const conditionalItems = [
          {
            label: "Accept",
            onClick: () => acceptTicket(params.data.id),
          },
          ...(canManageAssignments
            ? [
                {
                  label: "Re-Assign",
                  onClick: () => handleOpenAssignModal(params.data.id),
                },
                {
                  label: "Escalate",
                  onClick: () => handleEscalateTicket(params.data),
                },
              ]
            : []),

          {
            label: "Close",
            onClick: () => handleCloseTicket(params.data.id),
          },
        ];
        return (
          <div className="flex items-center gap-2">
            <div
              role="button"
              onClick={() => handleViewTicket(params.data)}
              className="p-2 rounded-full hover:bg-borderGray cursor-pointer"
            >
              <MdOutlineRemoveRedEye />
            </div>
            {/* <ThreeDotMenu rowId={params.data.id} menuItems={conditionalItems} /> */}
            {canViewActionMenu ? (
              <ThreeDotMenu
                rowId={params.data.id}
                menuItems={conditionalItems}
              />
            ) : null}
          </div>
        );
      },
    },
  ];

  return (
    <>
        {!isClosingTicket ? (
          <YearWiseTable
            key={`${departmentId}-${initialDateRange.startDate.getTime()}`}
            containerClassName="meeting-reports-table book-meetings-table"
            tableTitle={title}
            loading={isLoading}
            dateColumn="supportRequestedAt"
            initialDateRange={initialDateRange}
            data={filteredRows}
            columns={recievedTicketsColumns}
            search
            searchAlignment="left"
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
            exportButtonVariant="light"
            exportData
          />
        ) : (
          <>
            <CircularProgress color="#1E3D73" />
          </>
        )}
      <CommonManageModal mode="edit" headerIcon={FaTicketAlt} sectionIcon={FaTicketAlt}
        open={openModal}
        onClose={() => setopenModal(false)}
        title="Assign Tickets"
        formSectionTitle="Assignees"
        formSectionActions={<FormControlLabel control={<Checkbox size="small" checked={allAssigneesSelected} indeterminate={selectedEmployeeCount > 0 && !allAssigneesSelected} onChange={handleSelectAllAssignees} />} label="Select All" />}
        onReset={() => reset({ selectedEmployees: {} })}
        formId="assign-ticket-form"
        submitLabel="Assign"
        submitIcon={LuUserPlus}
        footerAlignWithContent
      >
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
        open={esCalateModal}
        onClose={() => setEscalateModal(false)}
        title="Escalate Ticket"
        formSectionTitle="Escalation Details"
        onReset={resetEscalateForm}
        formId="escalate-ticket-form"
        submitLabel="Escalate Ticket"
        submitIcon={LuSend}
        submitDisabled={isEscalatePending}
        footerAlignWithContent
      >
        <div>
          <form
            id="escalate-ticket-form"
            onSubmit={handleEscalateTicketSubmit(onEscalate)}
            className="grid grid-cols-1 gap-4"
          >
            <Controller
              name="departmentIds"
              control={escalateFormControl}
              rules={{ required: "Department is required" }}
              render={({ field }) => (
                <Controller
                  name="departmentIds"
                  control={escalateFormControl}
                  rules={{ required: "Department is required" }}
                  render={({ field }) => (
                    <Autocomplete
                      multiple
                      options={departments}
                      getOptionLabel={(dept) => `${dept.name}`}
                      onChange={(_, newValue) =>
                        field.onChange(newValue.map((dept) => dept._id))
                      }
                      renderTags={(selected, getTagProps) =>
                        selected.map((dept, index) => (
                          <Chip
                            key={dept._id}
                            label={`${dept.name}`}
                            {...getTagProps({ index })}
                            deleteIcon={<IoMdClose />}
                          />
                        ))
                      }
                      renderInput={(params) => (
                        <TextField
                          {...params}
                          label="Select Departments"
                          size="small"
                          fullWidth
                          error={!!escalateTicketErrors.departmentIds}
                          helperText={
                            escalateTicketErrors.departmentIds?.message
                          }
                        />
                      )}
                    />
                  )}
                />
              )}
            />
            <Controller
              name="description"
              control={escalateFormControl}
              rules={{
                required: "Escalation description is required",
                validate: { noOnlyWhitespace, isAlphanumeric },
              }}
              render={({ field }) => (
                <TextField
                  {...field}
                  label={"Description"}
                  fullWidth
                  size="small"
                  multiline
                  rows={4}
                  error={!!escalateTicketErrors.description}
                  helperText={escalateTicketErrors.description?.message}
                />
              )}
            />
          </form>
        </div>
      </CommonManageModal>

      <CommonManageModal
        open={openView}
        onClose={() => setOpenView(false)}
        title="View Support Ticket"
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
              detail={selectedTicket?.ticket?.ticket || ""}
            />
            <DetalisFormatted
              title="Description"
              detail={selectedTicket?.ticket?.description || ""}
            />
            <DetalisFormatted
              title="From Department"
              detail={
                selectedTicket.selectedDepartment
                  .map((item) => item)
                  .join(", ") || ""
              }
            />
            <DetalisFormatted
              title="Raised By"
              detail={selectedTicket.raisedBy || "Unknown"}
            />
            <DetalisFormatted
              title="Raised At"
              detail={selectedTicket.raisedDate}
            />
            <DetalisFormatted
              title="Raised To Department"
              detail={selectedTicket.raisedToDepartment}
            />
            <DetalisFormatted
              title="Priority"
              detail={selectedTicket?.priority || ""}
            />
            <DetalisFormatted title="Status" detail={selectedTicket.status} />
            <TicketAttachments
              attachments={selectedTicket?.attachments}
              legacyImage={selectedTicket?.image}
            />
            <DetalisFormatted
              title="Accepted By"
              detail={selectedTicket?.acceptedBy || ""}
            />
            <DetalisFormatted
              title="Accepted At"
              detail={selectedTicket?.acceptedAt || ""}
            />
            {/* <DetalisFormatted
                  title="Assigned To"
                  detail={selectedTicket?.assignedTo || ""}
                /> */}
            {selectedTicket?.assignedToDetails?.length ? (
              <div className="text-content flex items-start w-full">
                <span className="w-[50%]">Assigned To</span>
                <span>:</span>
                <div className="text-content flex flex-col gap-2 items-start w-full justify-start pl-4">
                  {selectedTicket.assignedToDetails.map((assignment, index) => (
                    <div key={`${assignment.assigneeName}-${index}`}>
                      <div className="font-medium">
                        {assignment.assigneeName}
                      </div>
                      <div className="text-borderGray">
                        {assignment.assignedAtFormatted || "N/A"}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <DetalisFormatted
                title="Assigned At"
                detail={selectedTicket?.assignedAt || ""}
              />
            )}
            <DetalisFormatted
              title="Reason For Support"
              detail={selectedTicket?.reason || ""}
            />
            <DetalisFormatted
              title="Support requested By"
              detail={selectedTicket?.supportRequestedBy || ""}
            />
            <DetalisFormatted
              title="Support Requested At"
              detail={selectedTicket?.supportRequestedAt || ""}
            />

            <DetalisFormatted
              title="Closed By"
              detail={selectedTicket?.closedBy || ""}
            />
            <DetalisFormatted
              title="Closed At"
              detail={selectedTicket?.closedAt || ""}
            />
            {selectedTicket?.ticket?.closingRemark && (
              <DetalisFormatted
                title="Closing Remark"
                detail={selectedTicket.ticket.closingRemark}
              />
            )}
            {selectedTicket?.ticket?.closingCategories?.length > 0 && (
              <DetalisFormatted
                title="Categories"
                detail={selectedTicket.ticket.closingCategories.join(", ")}
              />
            )}
          </div>
        )}
      </CommonManageModal>

      <CommonManageModal mode="edit" headerIcon={FaTicketAlt} sectionIcon={FaTicketAlt}
        open={closeModal}
        // onClose={() => setCloseModal(false)}
        onClose={() => {
          resetCloseForm();
          setCloseModal(false);
        }}
        title="Close Ticket"
        formSectionTitle="Closing Details"
        onReset={resetCloseForm}
        formId="close-ticket-form"
        submitLabel="Close Ticket"
        submitIcon={LuCheck}
        submitDisabled={isClosingTicket}
        footerAlignWithContent
      >
        <form
          id="close-ticket-form"
          // onSubmit={handleCloseSubmit((data) =>
          //   closeTicket({
          //     ticketId: closingTicketId,
          //     closingRemark: data.closingRemark,
          //   }),
          // )}
          // className="grid grid-cols-1 gap-4"
          onSubmit={handleCloseSubmit((data) =>
            closeTicket({ ticketId: closingTicketId, ...data }),
          )}
          className="grid grid-cols-1 gap-5"
        >
          {closingCategoryOptions.length > 0 && (
            <Controller
              name="closingCategories"
              control={closeControl}
              render={({ field }) => (
                <div>
                  <div className="grid grid-cols-1 gap-x-6 gap-y-2 sm:grid-cols-2 lg:grid-cols-3">
                    {closingCategoryOptions.map((category) => (
                      <FormControlLabel
                        key={category}
                        control={
                          <Checkbox
                            checked={field.value.includes(category)}
                            onChange={(event) =>
                              field.onChange(
                                event.target.checked
                                  ? [...field.value, category]
                                  : field.value.filter(
                                      (item) => item !== category,
                                    ),
                              )
                            }
                          />
                        }
                        label={category}
                      />
                    ))}
                  </div>
                  {closeErrors.closingCategories && (
                    <p className="mt-1 text-xs text-red-600">
                      {closeErrors.closingCategories.message}
                    </p>
                  )}
                </div>
              )}
            />
          )}
          <Controller
            name="closingRemark"
            control={closeControl}
            rules={{ required: "Closing remark is required" }}
            render={({ field }) => (
              <TextField
                {...field}
                label="Closing Remark"
                fullWidth
                // size="small"
                multiline
                rows={4}
                error={!!closeErrors.closingRemark}
                helperText={closeErrors.closingRemark?.message}
              />
            )}
          />

        </form>
      </CommonManageModal>
    </>
  );
};

export default SupportTickets;
