import YearWiseTable from "../../../components/Tables/YearWiseTable";
import { activeTicketDateRange } from "../../../utils/activeTicketDateRange";
import {
  Autocomplete,
  Checkbox,
  FormControlLabel,
  Chip,
  MenuItem,
  TextField,
  Typography,
} from "@mui/material";
import useAxiosPrivate from "../../../hooks/useAxiosPrivate";
import { toast } from "sonner";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient } from "../../../main";
import CommonManageModal from "../../../components/Forms/CommonManageModal";
import TicketAttachments from "../../../components/TicketAttachments";
import { Controller, useForm } from "react-hook-form";
import PrimaryButton from "../../../components/PrimaryButton";
import { useEffect, useMemo, useState } from "react";
import ThreeDotMenu from "../../../components/ThreeDotMenu";
import { IoMdClose } from "react-icons/io";
import DetalisFormatted from "../../../components/DetalisFormatted";
import humanTime from "../../../utils/humanTime";
import humanDate from "./../../../utils/humanDateForamt";
import formatDateTime from "../../../utils/formatDateTime";
import { FaTicketAlt } from "react-icons/fa";
import { LuCheck, LuSend } from "react-icons/lu";
// import { isAlphanumeric, noOnlyWhitespace } from "../../../utils/validators";
import { noOnlyWhitespace } from "../../../utils/validators";
import { useTopDepartment } from "../../../hooks/useTopDepartment";
import StatusChip from "../../../components/StatusChip";
import useAuth from "../../../hooks/useAuth";
import { MdOutlineRemoveRedEye } from "react-icons/md";

const AcceptedTickets = ({
  title,
  departmentId,
  isItDepartment,
  isTechDepartment,
}) => {
  const axios = useAxiosPrivate();
  const { auth } = useAuth();
  const [openModal, setOpenModal] = useState(false);
  const [esCalateModal, setEscalateModal] = useState(false);
  const [esCalatedTicket, setEscalatedTicket] = useState(null);
  const [openView, setOpenView] = useState(false);
  const [selectedTicket, setSelectedTicket] = useState(null);
  const topManagementDepartments = [
    "67b2cf85b9b6ed5cedeb9a2e",
    "6798ba9de469e809084e2494",
  ];
  const { isTop } = useTopDepartment();

  const [selectedTicketId, setSelectedTicketId] = useState(null);
  const {
    handleSubmit: handleSupportTicketSubmit,
    reset: resetSupportTicketForm,
    control: supportTicketControl,
    formState: { errors: supportTicketsError },
  } = useForm({
    defaultValues: {
      reason: "",
    },
  });
  const {
    handleSubmit: handleEscalateTicketSubmit,
    reset: resetEscalateForm,
    control: escalateFormControl,
    formState: { errors: escalateTicketErrors },
  } = useForm({
    defaultValues: {
      departmentIds: "", // string, not array
      description: "",
    },
  });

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

  const handleViewTicket = (ticket) => {
    setSelectedTicket({
      ...ticket,
      selectedDepartment: Array.isArray(ticket.raisedToDepartment)
        ? ticket.raisedToDepartment
        : [ticket.raisedToDepartment],
    });
    setOpenView(true);
  };

  // const { data: departments = [], isPending: isDepartmentsPending } = useQuery({
  //   queryKey: ["departments"],
  //   queryFn: async () => {
  //     try {
  //       const response = await axios.get("/api/departments/get-departments");
  //       return response.data?.selectedDepartments;
  //     } catch (error) {
  //       console.error("Error fetching data:", error);
  //     }
  //   },
  // });

  const { data: departments = [], isPending: isDepartmentsPending } = useQuery({
    queryKey: ["departments"],
    queryFn: async () => {
      const response = await axios.get("/api/departments/get-departments");
      return response.data; // because it's already an array
    },
  });

  // Fetch Accepted Tickets
  const { data: acceptedTickets = [], isLoading } = useQuery({
    queryKey: ["accepted-tickets", departmentId],
    queryFn: async () => {
      try {
        const response = await axios.get(
          `/api/tickets/ticket-filter/accept/${departmentId}`,
        );
        const filtered = response.data;
        const hasAssigned = filtered.some(
          (ticket) => ticket.assignees?.length > 0,
        );
        return filtered;
      } catch (error) {
        console.error("Error fetching tickets:", error);
        throw new Error("Failed to fetch tickets");
      }
    },
    enabled: Boolean(departmentId),
    staleTime: 0,
    refetchOnMount: "always",
  });
  const departmentOptions = useMemo(
    () =>
      [...new Set(
        acceptedTickets.flatMap((ticket) =>
          (ticket.raisedBy?.departments || [])
            .map((department) => department?.name)
            .filter(Boolean),
        ),
      )].sort((first, second) => first.localeCompare(second)),
    [acceptedTickets],
  );
  const filteredAcceptedTickets = useMemo(
    () =>
      departmentFilter === "All"
        ? acceptedTickets
        : acceptedTickets.filter((ticket) =>
            ticket.raisedBy?.departments?.some(
              (department) => department?.name === departmentFilter,
            ),
          ),
    [acceptedTickets, departmentFilter],
  );
  const initialDateRange = useMemo(
    () => activeTicketDateRange(acceptedTickets, (ticket) => ticket.acceptedAt),
    [acceptedTickets],
  );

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

  const { mutate: closeTicket, isPending: isClosing } = useMutation({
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
      toast.success(data.message || "Ticket closed successfully");
      queryClient.invalidateQueries({ queryKey: ["accepted-tickets"] });
      queryClient.invalidateQueries({ queryKey: ["tickets-data"] });
      resetCloseForm();
      setCloseModal(false);
    },
    onError: (err) => {
      toast.error(err.response.data.message || "Failed to close ticket");
    },
  });

  const { mutate: getSupport, isPending: isGetSupportPending } = useMutation({
    mutationKey: ["get-support"],
    mutationFn: async (data) => {
      const response = await axios.post(`/api/tickets/support-ticket`, data);
      return response.data;
    },
    onSuccess: function (data) {
      toast.success(data.message || "Support ticket created successfully");
      queryClient.invalidateQueries({ queryKey: ["accepted-tickets"] });
      queryClient.invalidateQueries({ queryKey: ["tickets-data"] });
      resetSupportTicketForm();
      setOpenModal(false);
    },
    onError: function (error) {
      toast.error(
        error.response.data.message || "Failed to create support ticket",
      );
    },
  });
  const { mutate: escalateTicket, isPending: isEscalatePending } = useMutation({
    mutationKey: ["escalate-ticket"],
    mutationFn: async (ticketDetails) => {
      const response = await axios.patch("/api/tickets/escalate-ticket", {
        ticketId: esCalatedTicket.id,
        description: ticketDetails.description,
        departmentIds: [ticketDetails.departmentIds],
      });
      return response.data;
    },
    onSuccess: (data) => {
      setEscalateModal(false);
      resetEscalateForm();
      toast.success(data.message || "Ticket escalated successfully");
      queryClient.invalidateQueries({ queryKey: ["accepted-tickets"] });
      queryClient.invalidateQueries({ queryKey: ["tickets-data"] });
    },
    onError: (error) => {
      toast.error(error.response.data.message || "Failed to escalate ticket");
    },
  });

  const handleSupportTicket = (ticketId) => {
    setSelectedTicketId(ticketId);
    setOpenModal(true);
  };
  const handleCloseTicket = (ticketId) => {
    setClosingTicketId(ticketId);
    setCloseModal(true);
  };

  const handleEscalateTicket = (ticketDetails) => {
    setEscalateModal(true);
    setEscalatedTicket(ticketDetails);
  };
  const onSubmit = (data) => {
    if (!selectedTicketId) return;
    getSupport({ ticketId: selectedTicketId, reason: data.reason });
  };
  const onEscalate = (ticketDetails) => {
    if (!ticketDetails) return;
    escalateTicket({
      ticketId: esCalatedTicket.id,
      description: ticketDetails.description,
      departmentIds: ticketDetails.departmentIds,
    });
  };

  const recievedTicketsColumns = [
    {
      field: "srNo",
      headerName: "Sr No",
      width: 200,
      minWidth: 190,
      maxWidth: 220,
      valueGetter: (params) =>
        Number.isInteger(params.node?.rowIndex) ? params.node.rowIndex + 1 : "",
    },

    {
      field: "ticketTitle",
      headerName: "Ticket Title",
      flex: 1,
      minWidth: 220,
      wrapText: true,
    },
    {
      field: "raisedToDepartment",
      headerName: "From Department",
      flex: 1.2,
      minWidth: 210,
      wrapText: true,
    },
    {
      field: "raisedUser",
      headerName: "Raised By",
      flex: 1,
      minWidth: 180,
      wrapText: true,
    },
    {
      field: "acceptedBy",
      headerName: "Accepted By",
      flex: 1,
      minWidth: 180,
      wrapText: true,
    },
    {
      field: "status",
      headerName: "Status",
      width: 150,
      minWidth: 140,
      cellRenderer: (params) => {
        return <StatusChip status={params.value} />;
      },
    },
    {
      field: "actions",
      headerName: "Actions",
      pinned: "right",
      width: 130,
      minWidth: 130,
      maxWidth: 140,
      cellRenderer: (params) => {
        // const commonItems = [
        //   { label: "View", onClick: () => handleViewTicket(params.data) },
        // ];

        const showOtherActions =
          !isTop ||
          (isTop && topManagementDepartments.includes(String(departmentId)));

        const roleTitle = auth?.user?.role?.[0]?.roleTitle || "";
        const canManageAssignments = roleTitle.endsWith("Admin");

        const additionalItems = showOtherActions
          ? [
              {
                label: "Support",
                onClick: () => handleSupportTicket(params.data.id),
              },
              ...(canManageAssignments
                ? [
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
            ]
          : [];

        return (
          <div className="inline-flex w-max flex-nowrap items-center gap-1">
            <div
              role="button"
              onClick={() => handleViewTicket(params.data)}
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full hover:bg-borderGray cursor-pointer"
            >
              <MdOutlineRemoveRedEye />
            </div>
            <div className="flex h-9 w-9 shrink-0 items-center justify-center">
              <ThreeDotMenu
                rowId={params.data.id}
                menuItems={additionalItems}
                buttonSx={{ width: 36, height: 36, padding: 0 }}
              />
            </div>
          </div>
        );
      },
    },
  ];
  console.log("rows : ", [
    ...acceptedTickets.map((ticket, index) => ({
      ...ticket,
      srNo: index + 1,
      id: ticket._id,
      raisedUser: `${ticket.raisedBy?.firstName || ""} ${
        ticket.raisedBy?.lastName || ""
      }`,

      description: ticket.description,
      raisedByDepartment:
        ticket.raisedBy?.departments?.map((dept) => dept.name) || "N/A",
      raisedToDepartment: ticket.raisedToDepartment?.name,
      ticketTitle: ticket?.ticket || "No Title",
      status: ticket.status || "Pending",
      acceptedBy: ticket?.acceptedBy
        ? `${ticket.acceptedBy.firstName} ${ticket.acceptedBy.lastName}`
        : `${
            ticket.assignees.map(
              (item) => `${item.firstName} ${item.lastName}`,
            )[0]
          }`,
      // assignees: `${ticket.assignees.map((item) => item.firstName)[0]}`,
      ...(() => {
        const { assignedToDisplay, assignmentDetails } = formatAssignments(
          ticket.assignedTo,
        );
        return {
          assignees: assignedToDisplay,
          assignedToDetails: assignmentDetails,
        };
      })(),
      acceptedAt: ticket.acceptedAt ? humanTime(ticket.acceptedAt) : "-",
      priority: ticket.priority,
      image: ticket.image ? ticket.image.url : null,
      attachments: ticket.attachments || [],
    })),
  ]);

  return (
    <>
        <YearWiseTable
          key={`${departmentId}-${initialDateRange.startDate.getTime()}`}
          containerClassName="meeting-reports-table book-meetings-table"
          tableTitle={title}
          loading={isLoading}
          dateColumn="acceptedAt"
          initialDateRange={initialDateRange}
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
          data={[
            ...filteredAcceptedTickets.map((ticket, index) => ({
              ...ticket,
              srNo: index + 1,
              id: ticket._id,
              raisedUser: `${ticket.raisedBy?.firstName || ""} ${
                ticket.raisedBy?.lastName || ""
              }`,

              description: ticket.description,
              raisedByDepartment:
                ticket.raisedBy?.departments?.map((dept) => dept.name) || "N/A",
              raisedToDepartment: ticket.raisedBy?.departments?.map(
                (item) => item.name || "N/A",
              ),
              ticketTitle: ticket?.ticket || "No Title",
              status: ticket.status || "Pending",
              acceptedBy: ticket?.acceptedBy
                ? `${ticket.acceptedBy.firstName} ${ticket.acceptedBy.lastName}`
                : `${
                    ticket.assignees.map(
                      (item) => `${item.firstName} ${item.lastName}`,
                    )[0]
                  }`,
              // assignees: `${
              //   ticket.assignees.map((item) => item.firstName)[0]
              // }`,
              ...(() => {
                const { assignedToDisplay, assignmentDetails } =
                  formatAssignments(ticket.assignedTo);
                return {
                  assignees: assignedToDisplay,
                  assignedToDetails: assignmentDetails,
                };
              })(),
              acceptedAt: ticket.acceptedAt ? ticket.acceptedAt : "-",
              priority: ticket.priority,
              image: ticket.image ? ticket.image.url : null,
              attachments: ticket.attachments || [],
            })),
          ]}
          columns={recievedTicketsColumns}
        />

      <CommonManageModal mode="edit" headerIcon={FaTicketAlt} sectionIcon={FaTicketAlt}
        open={openModal}
        onClose={() => setOpenModal(false)}
        title={"Support Ticket"}
        formSectionTitle="Support Reason"
        onReset={resetSupportTicketForm}
        formId="support-ticket-reason-form"
        submitLabel={isGetSupportPending ? "Submitting..." : "Submit"}
        submitIcon={LuSend}
        submitDisabled={isGetSupportPending}
        footerAlignWithContent
      >
        <form
          id="support-ticket-reason-form"
          onSubmit={handleSupportTicketSubmit(onSubmit)}
          className="flex flex-col gap-4"
        >
          <Controller
            name="reason"
            control={supportTicketControl}
            rules={{
              required: "Reason is required",
              // validate: { noOnlyWhitespace, isAlphanumeric },
              validate: { noOnlyWhitespace },
            }}
            render={({ field }) => (
              <TextField
                {...field}
                label={"Reason"}
                multiline
                rows={5}
                error={!!supportTicketsError.reason}
                helperText={supportTicketsError.reason?.message}
              />
            )}
          />
        </form>
      </CommonManageModal>

      <CommonManageModal mode="edit" headerIcon={FaTicketAlt} sectionIcon={FaTicketAlt}
        open={esCalateModal}
        onClose={() => setEscalateModal(false)}
        title={"Escalate Ticket"}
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
                <TextField
                  {...field}
                  select
                  fullWidth
                  size="small"
                  label="Select Department"
                  value={field.value || ""} // safeguard
                >
                  <MenuItem value="" disabled>
                    Select a Department
                  </MenuItem>

                  {departments.map((item) => (
                    <MenuItem key={item._id} value={item._id}>
                      {item.name}
                    </MenuItem>
                  ))}
                </TextField>
              )}
            />

            <Controller
              name="description"
              control={escalateFormControl}
              rules={{ required: "Escalation description is required" }}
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
        title="View Accepted Ticket"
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
              detail={selectedTicket.description || "N/A"}
            />
            <DetalisFormatted
              title="From Department"
              // detail={
              //   Array.isArray(selectedTicket.selectedDepartment)
              //     ? selectedTicket.selectedDepartment.join(", ")
              //     : selectedTicket.selectedDepartment
              // }
              detail={selectedTicket?.raisedByDepartment}
            />
            <DetalisFormatted
              title="Raised By"
              detail={selectedTicket.raisedUser}
            />
            <DetalisFormatted
              title="Raised At"
              // detail={humanDate(selectedTicket.createdAt)}
              detail={formatDateTime(selectedTicket.createdAt)}
            />
            <DetalisFormatted
              title="Raised To Department"
              detail={selectedTicket.raisedToDepartment || "N/A"}
            />

            <DetalisFormatted
              title="Accepted By"
              detail={selectedTicket?.acceptedBy}
            />
            <DetalisFormatted
              title="Accepted At"
              // detail={selectedTicket?.acceptedAt}
              detail={formatDateTime(selectedTicket?.acceptedAt)}
            />

            {selectedTicket?.assignedToDetails?.length ? (
              <div className="text-content flex items-start w-full">
                <span className="w-[50%]">Assigned At</span>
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
                detail={selectedTicket?.assignees || ""}
              />
            )}
            <DetalisFormatted
              title="Priority"
              detail={selectedTicket?.priority}
            />
            <DetalisFormatted title="Status" detail={selectedTicket.status} />
            <TicketAttachments
              attachments={selectedTicket?.attachments}
              legacyImage={selectedTicket?.image}
            />
            {/* <DetalisFormatted title="Assigned to" detail={selectedTicket?.assignees} /> */}
          </div>
        )}
      </CommonManageModal>

      {/* <CommonManageModal mode="edit" headerIcon={FaTicketAlt} sectionIcon={FaTicketAlt}
        open={closeModal}
        onClose={() => setCloseModal(false)}
        title={"Close Ticket"}
      >
        <form
          onSubmit={handleCloseSubmit((data) =>
            closeTicket({
              ticketId: closingTicketId,
              closingRemark: data.closingRemark,
            }),
          )}
          className="grid grid-cols-1 gap-4"
        >
          <Controller
            name="closingRemark"
            control={closeControl}
            rules={{ required: "Closing remark is required" }}
            render={({ field }) => (
              <TextField
                {...field}
                label={"Closing Remark"}
                fullWidth
                multiline
                rows={4}
                size="small"
                error={!!closeErrors.closingRemark}
                helperText={closeErrors.closingRemark?.message}
              />
            )}
          />

          <PrimaryButton
            title={"Close Ticket"}
            isLoading={isClosing}
            disabled={isClosing}
            type="submit"
          />
        </form>
      </CommonManageModal> */}
      <CommonManageModal mode="edit" headerIcon={FaTicketAlt} sectionIcon={FaTicketAlt}
        open={closeModal}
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
        submitDisabled={isClosing}
        footerAlignWithContent
      >
        <form
          id="close-ticket-form"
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
            rules={{
              required: "Closing remark is required",
            }}
            render={({ field }) => (
              <TextField
                {...field}
                label="Closing Remark"
                fullWidth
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

export default AcceptedTickets;
