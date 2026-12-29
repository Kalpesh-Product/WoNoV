import React, { useEffect, useRef, useState } from "react";
import AgTable from "../../components/AgTable";
import PrimaryButton from "../../components/PrimaryButton";
import {
  Box,
  Chip,
  CircularProgress,
  FormHelperText,
  IconButton,
  InputAdornment,
} from "@mui/material";
import { toast } from "sonner";
import { useQuery, useMutation } from "@tanstack/react-query";

import { TextField, MenuItem } from "@mui/material";
import useAxiosPrivate from "../../hooks/useAxiosPrivate";
import { Controller, useForm } from "react-hook-form";
import { LuArrowRight, LuImageUp } from "react-icons/lu";
import { MdClose, MdDeleteForever, MdOutlineRemoveRedEye } from "react-icons/md";
import { FaTicketAlt } from "react-icons/fa";
import { MdBusiness, MdOutlineCategory } from "react-icons/md";
import MuiModal from "../../components/MuiModal";
import ConfirmationModal from "../../components/ConfirmationModal";
import { queryClient } from "../../main";
import CommonManageModal from "../../components/Forms/CommonManageModal";
import DetalisFormatted from "../../components/DetalisFormatted";
import humanTime from "../../utils/humanTime";
import YearWiseTable from "../../components/Tables/YearWiseTable";
import humanDate from "../../utils/humanDateForamt";
import { isAlphanumeric, noOnlyWhitespace } from "../../utils/validators";
import formatDateTime from "../../utils/formatDateTime";
import TicketAttachments from "../../components/TicketAttachments";
import PageFrame from "../../components/Pages/PageFrame";

const MY_TICKET_FILTERS = [
  { label: "All", value: "all" },
  { label: "Open", value: "open" },
  { label: "In-Progress", value: "in-progress" },
  { label: "Closed", value: "closed" },
  { label: "Rejected", value: "rejected" },
  { label: "Accepted Tickets", value: "accepted" },
  { label: "Assigned Tickets", value: "assigned" },
  { label: "Escalated Tickets", value: "escalated" },
];

const ticketFieldSx = {
  "& .MuiSelect-select": {
    textAlign: "left",
  },
  "& .MuiOutlinedInput-root": {
    minHeight: 42,
    borderRadius: "10px",
    backgroundColor: "#fff",
    boxShadow: "0 1px 3px rgba(15, 23, 42, 0.06)",
    "& fieldset": { borderColor: "#cbd5e1" },
    "&:hover fieldset": { borderColor: "#0A2472" },
    "&.Mui-focused fieldset": { borderColor: "#0A2472" },
  },
  "& .MuiInputLabel-root.Mui-focused": { color: "#0A2472" },
  "& .ticket-field-icon, & .MuiSelect-icon": {
    color: "#64748b",
    transition: "color 150ms ease",
  },
  "& .MuiOutlinedInput-root.Mui-focused .ticket-field-icon, & .MuiOutlinedInput-root.Mui-focused .MuiSelect-icon": {
    color: "#0A2472",
  },
};

const RaiseTicket = () => {
  const [selectedDepartment, setSelectedDepartment] = useState(null);
  const [preview, setPreview] = useState(null);
  const [ticketIssues, setTicketIssues] = useState([]); // State for ticket issues
  const [openModal, setOpenModal] = useState(false);
  const [viewTicketDetails, setViewTicketDetails] = useState({});
  const [viewDetails, setViewDetails] = useState();
  const [ticketToDelete, setTicketToDelete] = useState(null);
  const [ticketFilter, setTicketFilter] = useState("all");
  const axios = useAxiosPrivate();
  const imageRef = useRef();

  // Fetch departments and ticket issues in the same useEffect

  const fetchDepartments = async () => {
    try {
      const response = await axios.get(
        "/api/company/get-company-data?field=selectedDepartments",
      );
      return response.data?.selectedDepartments;
    } catch (error) {
      console.error("Error fetching data:", error);
    }
  };

  const { data: fetchedDepartments = [], isPending: departmentLoading } =
    useQuery({
      queryKey: ["fetchedDepartments"],
      queryFn: fetchDepartments,
    });

  const hasPeopleAndCultureDepartment = fetchedDepartments.some((dept) =>
    (dept?.department?.name || "")
      .toLowerCase()
      .replace(/&/g, "and")
      .replace(/\s+/g, " ")
      .trim() === "people and culture",
  );

  const {
    handleSubmit,
    reset,
    control,
    watch,
    formState: { errors },
  } = useForm({
    defaultValues: {
      department: "",
      ticketTitle: "",
      newIssue: "",
      message: "",
      attachments: [],
    },
    mode: "onSubmit",
  });

  const watchFields = watch();

  const { mutate: raiseTicket, isPending: pendingRaise } = useMutation({
    mutationFn: async (data) => {
      const formData = new FormData();

      formData.append("departmentId", data.department);
      formData.append("title", data.ticketTitle);
      formData.append("description", data.message);
      if (data.newIssue) {
        formData.append("newIssue", data.newIssue);
      }

      data.attachments?.forEach((file) => formData.append("issues", file));

      const response = await axios.post("/api/tickets/raise-ticket", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      return response.data;
    },
    onSuccess: function (data) {
      toast.success(data.message);
      queryClient.invalidateQueries({ queryKey: ["my-tickets"] });
      if (imageRef.current) imageRef.current.value = "";
      if (preview?.url) URL.revokeObjectURL(preview.url);
      setPreview(null);
      reset();
    },
    onError: function (data) {
      toast.error(data.response?.data?.message || "Something went wrong");
    },
  });

  const onSubmit = (data) => {
    raiseTicket(data);
  };

  const { data: tickets, isPending: ticketsLoading } = useQuery({
    queryKey: ["my-tickets"],
    queryFn: async function () {
      const response = await axios.get("/api/tickets/my-tickets");
      return response.data;
    },
  });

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

  const formatEscalation = (escalations = []) => {
    if (!Array.isArray(escalations) || !escalations.length) {
      return { escalatedTo: "", escalatedStatus: "", escalatedAt: "" };
    }

    const latest = escalations[escalations.length - 1];
    return {
      escalatedTo: latest?.raisedToDepartment?.name || "",
      escalatedStatus: latest?.status || "",
      escalatedAt: latest?.createdAt ? formatDateTime(latest.createdAt) : "",
      reasonForEscalated: latest?.description || "",
    };
  };

  const handleDepartmentSelect = (deptId) => {
    setSelectedDepartment(deptId);

    // Find the selected department and get its ticketIssues
    const selectedDept = fetchedDepartments.find(
      (dept) => dept?.department?._id === deptId,
    );

    setTicketIssues(selectedDept?.ticketIssues || []);
  };

  const getOtherTicketId = () => {
    // Find the "Other" issue from the selected department
    const otherTicket = ticketIssues.find((issue) => issue.title === "Other");
    return otherTicket ? otherTicket._id : null;
  };

  const handleViewTicketDetails = (ticket) => {
    setViewTicketDetails(ticket);
    setViewDetails(true);
  };

  const handleTicketFilterChange = (filter) => setTicketFilter(filter);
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

  const { mutate: deleteTicket, isPending: isDeletingTicket } = useMutation({
    mutationFn: async (ticketId) => {
      const response = await axios.delete(`/api/tickets/${ticketId}`);
      return response.data;
    },
    onSuccess: (data) => {
      toast.success(data.message);
      setTicketToDelete(null);
      queryClient.invalidateQueries({ queryKey: ["my-tickets"] });
      queryClient.invalidateQueries({ queryKey: ["tickets"] });
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || "Unable to delete ticket");
    },
  });

  const recievedTicketsColumns = [
    { field: "srNo", headerName: "Sr No", sort: "desc", minWidth: 90 },
    { field: "ticket", headerName: "Ticket Title", minWidth: 180, flex: 1.4 },
    { field: "fromDepartment", headerName: "From Department", minWidth: 160, flex: 1 },
    { field: "raisedBy", headerName: "Raised By", minWidth: 150, flex: 1 },
    {
      field: "raisedAt",
      headerName: "Raised At",
      minWidth: 190,
      flex: 1,
      valueFormatter: (params) => formatDateTime(params.value),
    },
    { field: "raisedToDepartment", headerName: "Raised To Department", minWidth: 175, flex: 1 },
    { field: "acceptedBy", headerName: "Accepted By", minWidth: 150, flex: 1 },
    {
      field: "status",
      headerName: "Status",
      pinned: "right",
      minWidth: 130,
      flex: 1,
      cellRenderer: (params) => {
        const statusColorMap = {
          Pending: { backgroundColor: "#FFECC5", color: "#CC8400" },
          "in-progress": { backgroundColor: "#ADD8E6", color: "#00008B" },
          "In Progress": { backgroundColor: "#ADD8E6", color: "#00008B" },
          Closed: { backgroundColor: "#cce7fc", color: "#259bf5" },
          Open: { backgroundColor: "#E6E6FA", color: "#4B0082" },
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
    { field: "priority", headerName: "Priority", hide: true },
    { field: "description", headerName: "Description", hide: true },
    { field: "company", headerName: "Company", hide: true },
    { field: "assignedTo", headerName: "Assigned To", hide: true },
    { field: "assigneesExport", headerName: "Assignees", hide: true },
    { field: "assignedAtDate", headerName: "Assign At", hide: true },
    { field: "acceptedAt", headerName: "Accepted At", hide: true },
    { field: "escalatedTo", headerName: "Escalated To", hide: true },
    { field: "escalatedStatus", headerName: "Escalated Status", hide: true },
    { field: "reasonForEscalated", headerName: "Reason for Escalated", hide: true },
    { field: "escalatedAt", headerName: "Escalated At", hide: true },
    { field: "closedBy", headerName: "Closed By", hide: true },
    { field: "closedAt", headerName: "Closed At", hide: true },
    { field: "closingRemark", headerName: "Closing Remark", hide: true },
    { field: "closingCategoriesExport", headerName: "Categories", hide: true },
    { field: "attachmentsExport", headerName: "Attachments", hide: true },
    { field: "rejectedBy", headerName: "Rejected By", hide: true },
    { field: "rejectedAt", headerName: "Rejected At", hide: true },
    { field: "reason", headerName: "Rejection Reason", hide: true },
    {
      field: "actions",
      headerName: "Actions",
      pinned: "right",
      width: 120,
      minWidth: 120,
      cellRenderer: (params) => (
        <div className="flex h-full items-center gap-2 pl-2 pr-4">
          <IconButton
            type="button"
            size="small"
            aria-label="View ticket details"
            title="View ticket details"
            onClick={() => handleViewTicketDetails(params.data)}
            className="!text-primary"
          >
            <MdOutlineRemoveRedEye size={20} />
          </IconButton>
          {params.data.status === "Open" ? (
            <IconButton
              size="small"
              aria-label="Permanently delete ticket"
              title="Delete ticket"
              disabled={isDeletingTicket}
              onClick={() => setTicketToDelete(params.data)}
              className="!text-red-600 disabled:!text-gray-400"
            >
              <MdDeleteForever size={20} />
            </IconButton>
          ) : null}
        </div>
      ),
    },
  ];

  return (
    <div className="bg-white p-4">
      <PageFrame className="flex flex-col gap-4 !border-0 !p-0">
      <section className="rounded-2xl border border-[#e3e9f1] bg-white px-5 py-6 text-center shadow-[0_6px_20px_rgba(15,23,42,0.06)] sm:px-8">
        <header className="flex flex-col items-center text-center">
          <div className="mx-auto mb-2 flex h-11 w-11 items-center justify-center rounded-xl bg-[#0A2472] text-white shadow-md shadow-[#0A2472]/20">
            <FaTicketAlt size={21} aria-hidden="true" />
          </div>
          <h2 className="font-pregular text-title text-primary">
            Raise A Ticket
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Raise a ticket for any issue, service request, or assistance.
          </p>
        </header>
        <div>
          <form
            onSubmit={handleSubmit(onSubmit)}
            className="mx-auto mt-5 flex max-w-5xl flex-col items-center"
          >
            <div className="grid w-full grid-cols-1 gap-4 md:grid-cols-2">
              {/* First div */}
              <div className="flex flex-col gap-4">
                <div className="">
                  <Controller
                    name="department"
                    control={control}
                    rules={{ required: "Department is required" }}
                    render={({ field }) => (
                      <>
                        <TextField
                          fullWidth
                          {...field}
                          select
                          label={"Department"}
                        sx={ticketFieldSx}
                        InputProps={{
                          startAdornment: (
                            <InputAdornment position="start">
                              <MdBusiness className="ticket-field-icon" size={18} />
                            </InputAdornment>
                          ),
                        }}
                          error={!!errors.department}
                          helperText={errors.department?.message}
                          size="small"
                          onChange={(e) => {
                            field.onChange(e.target.value);
                            handleDepartmentSelect(e.target.value);
                          }}
                        >
                          <MenuItem value="" disabled>
                            Select Department
                          </MenuItem>
                          {departmentLoading ? (
                            <CircularProgress color="black" />
                          ) : (
                            // fetchedDepartments?.map((dept) => (
                            //   <MenuItem value={dept.department._id}>
                            //     {dept.department.name}
                            //   </MenuItem>
                            // ))
                            fetchedDepartments
                              ?.filter(
                                (dept) =>
                                  //dept?.department?.name !== "Sales" &&
                                  // dept?.department?.name !== "HR" &&
                                  dept?.department?.name !== "Tik Department" &&
                                  //dept?.department?.name !== "Finance" &&
                                  // dept.department.name !== "IT" &&
                                  //dept?.department?.name !== "Maintenance" &&
                                  dept?.department?.name !== "Top Management" &&
                                  dept?.department?.name !== "Test Dept 1" &&
                                  dept?.department?.name !== "Cafe" &&
                                  dept?.department?.name !== "Marketing" &&
                                  dept?.department?.name !== "Expansion" &&
                                  dept?.department?.name !== "Compliance" &&
                                  dept?.department?.name !== "People and Culture",
                                  //dept?.department?.name !== "Legal",
                                  true,
                              )
                              .sort((a, b) =>
                                (a?.department?.name || "").localeCompare(
                                  b?.department?.name || "",
                                  undefined,
                                  { sensitivity: "base" },
                                ),
                              )
                              .map((dept) => (
                                <MenuItem
                                  key={dept?.department?._id}
                                  value={dept?.department?._id}
                                >
                                  {dept?.department?.name}
                                </MenuItem>
                              ))
                          )}
                          {/* <MenuItem value="Sales">
                            Sales
                          </MenuItem> */}
                          {/* <MenuItem value="HR" disabled>
                            HR
                          </MenuItem> */}
                          {/* <MenuItem value="Finance" disabled>
                            Finance
                          </MenuItem> */}
                          {/* <MenuItem value="IT" disabled>
                            IT
                          </MenuItem> */}
                          {/* <MenuItem value="Maintainance" disabled>
                            Maintainance
                          </MenuItem> */}
                          <MenuItem value="Top Management" disabled>
                            Top Management
                          </MenuItem>
                          <MenuItem value="Cafe" disabled>
                            Cafe
                          </MenuItem>
                          <MenuItem value="Marketing" disabled>
                            Marketing
                          </MenuItem>
                          <MenuItem value="Expansion" disabled>
                            Expansion
                          </MenuItem>
                          <MenuItem value="Compliance" disabled>
                            Compliance
                          </MenuItem>
                          <MenuItem value="People and Culture" disabled>
                              People & Culture
                          </MenuItem>
                          {/* <MenuItem value="Legal" disabled>
                            Legal
                          </MenuItem> */}
                        </TextField>
                      </>
                    )}
                  />
                </div>
                {/* div  */}
                <div>
                  <Controller
                    name="ticketTitle"
                    control={control}
                    rules={{ required: "Please select an Issue" }}
                    render={({ field }) => (
                      <>
                        <TextField
                          fullWidth
                          {...field}
                          size="small"
                          select
                          label="Issue"
                          sx={ticketFieldSx}
                          InputProps={{
                            startAdornment: (
                              <InputAdornment position="start">
                                <MdOutlineCategory className="ticket-field-icon" size={18} />
                              </InputAdornment>
                            ),
                          }}
                          helperText={errors.ticketTitle?.message}
                          error={!!errors.ticketTitle}
                          disabled={!watchFields.department}
                        >
                          <MenuItem value="">Select Ticket Title</MenuItem>
                          {ticketIssues.length > 0 ? (
                            ticketIssues
                              .filter((issue) => issue.title !== "Other")
                              .map((issue) => (
                                <MenuItem key={issue._id} value={issue.title}>
                                  {issue.title}
                                </MenuItem>
                              ))
                          ) : (
                            <MenuItem disabled>No Issues Available</MenuItem>
                          )}
                        </TextField>
                      </>
                    )}
                  />
                </div>
                {/* {watchFields.ticketTitle === getOtherTicketId() && (
                <Controller
                  name="newIssue"
                  control={control}
                  rules={{
                    validate: (value) =>
                      watchFields.ticketTitle === getOtherTicketId()
                        ? value.trim().length > 0 || "Please specify the reason"
                        : true,
                  }}
                  render={({ field }) => (
                    <>
                      <TextField
                        {...field}
                        label="Please specify the reason"
                        className="col-span-2"
                        multiline
                        rows={3}
                        error={!!errors.newIssue}
                        helperText={errors.newIssue?.message}
                        fullWidth
                      />
                    </>
                  )}
                />
              )} */}
                <div>
                  <Controller
                    name="attachments"
                    control={control}
                    render={({ field: { onChange, value } }) => (
                      <Box className="flex flex-col gap-2">
                        <input
                          ref={imageRef}
                          type="file"
                          accept=".jpg,.jpeg,.png,.webp,.pdf,.doc,.docx,.xls,.xlsx,.csv"
                          multiple
                          hidden
                          id="ticket-attachment-upload"
                          onChange={(e) => {
                            const selectedFiles = Array.from(
                              e.target.files || [],
                            );
                            const existingFiles = Array.isArray(value)
                              ? value
                              : [];
                            const availableSlots = 5 - existingFiles.length;
                            const validFiles = selectedFiles
                              .slice(0, Math.max(availableSlots, 0))
                              .filter((file) => {
                                if (file.size > 5 * 1024 * 1024) {
                                  toast.error(
                                    `${file.name} exceeds the 5 MB limit`,
                                  );
                                  return false;
                                }
                                return true;
                              });

                            if (selectedFiles.length > availableSlots) {
                              toast.error(
                                "You can attach a maximum of 5 files",
                              );
                            }

                            onChange([...existingFiles, ...validFiles]);
                            e.target.value = "";
                          }}
                        />

                        <TextField
                          size="small"
                          variant="outlined"
                          fullWidth
                          label="Upload Files"
                          sx={ticketFieldSx}
                          value={
                            value?.length
                              ? `${value.length} file(s) selected`
                              : ""
                          }
                          placeholder="Choose up to 5 files"
                          InputProps={{
                            readOnly: true,
                            endAdornment: (
                              <IconButton
                                color="primary"
                                component="label"
                                htmlFor="ticket-attachment-upload"
                                disabled={value?.length >= 5}
                              >
                                <LuImageUp />
                              </IconButton>
                            ),
                          }}
                        />

                        <FormHelperText>
                          Maximum 5 files, 5 MB each. Images, PDF, Word, Excel,
                          and CSV.
                        </FormHelperText>
                        <div className="flex flex-wrap gap-2">
                          {value?.map((file, index) => (
                            <Chip
                              key={`${file.name}-${file.lastModified}-${index}`}
                              label={
                                file.name.length > 28
                                  ? `${file.name.slice(0, 20)}...${file.name.includes(".") ? file.name.slice(file.name.lastIndexOf(".")) : ""}`
                                  : file.name
                              }
                              title={file.name}
                              size="small"
                              variant="outlined"
                              color="primary"
                              sx={{ maxWidth: "100%" }}
                              onClick={() => {
                                const isPdf =
                                  file.type === "application/pdf" ||
                                  /\.pdf$/i.test(file.name);
                                if (!file.type.startsWith("image/") && !isPdf) {
                                  const url = URL.createObjectURL(file);
                                  const link = document.createElement("a");
                                  link.href = url;
                                  link.download = file.name;
                                  document.body.appendChild(link);
                                  link.click();
                                  link.remove();
                                  setTimeout(
                                    () => URL.revokeObjectURL(url),
                                    60000,
                                  );
                                  return;
                                }
                                if (preview?.url)
                                  URL.revokeObjectURL(preview.url);
                                setPreview({
                                  name: file.name,
                                  url: URL.createObjectURL(file),
                                  isPdf,
                                });
                                setOpenModal(true);
                              }}
                              onDelete={() =>
                                onChange(
                                  value.filter(
                                    (_, fileIndex) => fileIndex !== index,
                                  ),
                                )
                              }
                            />
                          ))}
                        </div>
                        <MuiModal
                          open={openModal && !!preview}
                          onClose={() => setOpenModal(false)}
                          title={preview?.name || "Preview File"}
                        >
                          {preview?.isPdf ? (
                            <iframe
                              src={preview.url}
                              title={preview.name}
                              className="h-[70vh] w-full rounded"
                            />
                          ) : (
                            <img
                              src={preview?.url}
                              alt={preview?.name || "Attachment preview"}
                              className="max-h-[70vh] max-w-full rounded"
                            />
                          )}
                        </MuiModal>
                      </Box>
                    )}
                  />
                </div>
              </div>
              {/* Second Div */}
              <div>
                <Controller
                  name="message"
                  control={control}
                  rules={{
                    required: "Please specify your message",
                    validate: { noOnlyWhitespace },
                  }}
                  render={({ field }) => (
                    <>
                      <TextField
                        {...field}
                        size="small"
                        label="Message"
                        error={!!errors.message}
                        helperText={errors.message?.message}
                        fullWidth
                        multiline
                        rows={6}
                        sx={ticketFieldSx}
                      />
                    </>
                  )}
                />
              </div>
            </div>

            <div className="flex items-center justify-center">
              <PrimaryButton
                disabled={pendingRaise}
                isLoading={pendingRaise}
                title="Submit"
                icon={LuArrowRight}
                iconPosition="end"
                type={"submit"}
                externalStyles="mt-5 w-40 !bg-primary"
              />
            </div>
          </form>
        </div>
      </section>
      <YearWiseTable
            containerClassName="meeting-reports-table book-meetings-table"
            tableTitle="My Tickets"
            titleDivider
          toolbarTabs={MY_TICKET_FILTERS}
          activeToolbarTab={ticketFilter}
          onToolbarTabChange={handleTicketFilterChange}
            loading={ticketsLoading}
            dateColumn="raisedAt"
            preserveCurrentMonthRange
            showEmptyTable
            search
            searchAlignment="left"
            exportData
            exportButtonVariant="light"
            dropdownColumns={["status", "priority"]}
            data={tickets?.filter(matchesTicketFilter).map((ticket, index) => {
              const assignmentDetails = formatAssignments(ticket.assignedTo).assignmentDetails;
              const rejectedBy = ticket?.reject?.rejectedBy;
              const attachmentUrls = [
                ...(ticket?.attachments || []).map((attachment) => attachment?.url),
                ticket?.image?.url,
              ].filter(Boolean);
              return {
                sourceTicket: ticket,
                ticket: ticket?.ticket || "",
                raisedBy: `${ticket?.raisedBy?.firstName || ""} ${ticket?.raisedBy?.lastName || ""}`.trim() || "Unknown",
                fromDepartment:
                  ticket?.raisedBy?.departments
                    ?.map((department) => department?.name)
                    .filter(Boolean)
                    .join(", ") || "N/A",
                raisedTo: ticket?.raisedToDepartment?.name || "Unknown",
                raisedToDepartment: ticket?.raisedToDepartment?.name || "Unknown",
                id: ticket?._id,
                company: ticket?.company?.companyName || "",
                description: ticket?.description,
                ticketTitle: ticket?.ticket,
                status: ticket?.status,
                closingRemark: ticket?.closingRemark,
                closingCategories: ticket?.closingCategories,
                isItDepartment: ["it", "tech"].includes(
                  ticket?.raisedToDepartment?.name?.trim().toLowerCase(),
                ),
                acceptedBy: ticket?.acceptedBy
                  ? `${ticket.acceptedBy.firstName} ${ticket.acceptedBy.lastName}`
                  : "None",
                closedBy: ticket?.closedBy
                  ? `${ticket.closedBy.firstName} ${ticket.closedBy.lastName}`
                  : "None",
                acceptedAt: ticket?.acceptedAt ? ticket.acceptedAt : "N/A",
                acceptedAtExport: ticket?.acceptedAt ? formatDateTime(ticket.acceptedAt) : "",
                closedAt: ticket?.closedAt ? ticket.closedAt : "N/A",
                assignedAtDate: assignmentDetails.at(-1)?.assignedAtFormatted || "",
                assigneesExport: assignmentDetails.map((assignment) => assignment.assigneeName).join(", "),
                priority: ticket?.priority,
                ...(() => {
                  const { assignedToDisplay, assignmentDetails } =
                    formatAssignments(ticket.assignedTo);
                  return {
                    assignedTo: assignedToDisplay,
                    assignedToDetails: assignmentDetails,
                  };
                })(),
                image: ticket.image ? ticket.image.url : null,
                attachments: ticket.attachments || [],
                attachmentsExport: [...new Set(attachmentUrls)].join("; "),
                raisedAt: ticket.createdAt,
                closedAtExport: ticket?.closedAt ? formatDateTime(ticket.closedAt) : "",
                closingCategoriesExport: Array.isArray(ticket?.closingCategories)
                  ? ticket.closingCategories.join(", ")
                  : "",
                rejectedBy: rejectedBy
                  ? `${rejectedBy.firstName || ""} ${rejectedBy.lastName || ""}`.trim()
                  : "",
                rejectedAt: ticket?.reject?.rejectedAt
                  ? formatDateTime(ticket.reject.rejectedAt)
                  : "",
                reason: ticket?.reject?.reason || "",
                ...formatEscalation(ticket.escalatedTo),
              };
            })}
            columns={recievedTicketsColumns}
            paginationPageSize={10}
          />
      </PageFrame>
      <CommonManageModal
        open={viewDetails && viewTicketDetails}
        onClose={() => setViewDetails(false)}
        title="Ticket Details"
        mode="view"
        headerIcon={FaTicketAlt}
        sectionIcon={FaTicketAlt}
        viewSectionTitle="Ticket Information"
        viewContentClassName="ticket-view-modal-content"
        viewWidthClass="w-[min(94vw,800px)]"
        viewHeightClass="h-auto max-h-[86vh]"
      >
        <div className="grid grid-cols-1 gap-4">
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
            detail={viewTicketDetails?.fromDepartment || "N/A"}
          />
          <DetalisFormatted
            title="Raised By"
            detail={viewTicketDetails?.raisedBy}
          />
          <DetalisFormatted
            title="Raised To Department"
            detail={viewTicketDetails?.raisedTo}
          />
          <DetalisFormatted
            title="Raised At"
            detail={formatDateTime(viewTicketDetails?.raisedAt)}
          />

          <DetalisFormatted
            title="Priority"
            detail={viewTicketDetails?.priority}
          />
          <DetalisFormatted
            title="Accepted By"
            detail={viewTicketDetails?.acceptedBy}
          />

          <DetalisFormatted
            title="Accepted At"
            detail={formatDateTime(viewTicketDetails?.acceptedAt)}
          />
          <DetalisFormatted
            title="Assigned To"
            detail={viewTicketDetails?.assignedTo || ""}
          />

          {(viewTicketDetails?.escalatedTo ||
            viewTicketDetails?.escalatedAt) && (
            <>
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
              {viewTicketDetails?.reasonForEscalated && (
                <DetalisFormatted
                  title="Reason for Escalation"
                  detail={viewTicketDetails.reasonForEscalated}
                />
              )}
            </>
          )}
          <DetalisFormatted
            title="Closed By"
            detail={viewTicketDetails?.closedBy}
          />
          <DetalisFormatted
            title="Closed At"
            detail={formatDateTime(viewTicketDetails?.closedAt)}
          />
          <DetalisFormatted title="Status" detail={viewTicketDetails?.status} />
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
              ]
                .filter(Boolean)
                .join(" ")}
            />
          )}
          {viewTicketDetails?.sourceTicket?.reject?.rejectedAt && (
            <DetalisFormatted
              title="Rejected At"
              detail={formatDateTime(
                viewTicketDetails.sourceTicket.reject.rejectedAt,
              )}
            />
          )}
          {viewTicketDetails?.sourceTicket?.reject?.reason && (
            <DetalisFormatted
              title="Reason"
              detail={viewTicketDetails.sourceTicket.reject.reason}
            />
          )}
          {viewTicketDetails?.isItDepartment &&
            Array.isArray(viewTicketDetails?.closingCategories) &&
            viewTicketDetails.closingCategories.length > 0 && (
              <DetalisFormatted
                title="Categories"
                detail={
                  Array.isArray(viewTicketDetails?.closingCategories)
                    ? viewTicketDetails.closingCategories.join(", ")
                    : ""
                }
              />
            )}
          <TicketAttachments
            attachments={viewTicketDetails.attachments}
            legacyImage={viewTicketDetails.image}
          />
        </div>
      </CommonManageModal>
      <ConfirmationModal
        open={Boolean(ticketToDelete)}
        onClose={() => setTicketToDelete(null)}
        onConfirm={() => deleteTicket(ticketToDelete?.id)}
        title="Delete Ticket"
        viewSectionTitle="Delete Confirmation"
        message="Are you sure you want to permanently delete this ticket?"
        confirmText="Delete"
        cancelText="No"
        confirmIcon={MdDeleteForever}
        cancelIcon={MdClose}
        isLoading={isDeletingTicket}
      />
    </div>
  );
};

export default RaiseTicket;
