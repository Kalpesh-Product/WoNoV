import { useMemo, useState } from "react";
import { TextField } from "@mui/material";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Navigate, useNavigate, useParams } from "react-router-dom";
import { toast } from "sonner";
import { FaPlus, FaTicketAlt } from "react-icons/fa";
import { HiPencilSquare } from "react-icons/hi2";
import { MdClose, MdDeleteForever } from "react-icons/md";
import { IoMdClose } from "react-icons/io";
import { LuRotateCcw, LuSave, LuSend } from "react-icons/lu";
import AgTable from "../../components/AgTable";
import MuiModal from "../../components/MuiModal";
import ConfirmationModal from "../../components/ConfirmationModal";
import PrimaryButton from "../../components/PrimaryButton";
import { FormSection } from "../../components/Forms/FormLayout";
import useAxiosPrivate from "../../hooks/useAxiosPrivate";
import useAuth from "../../hooks/useAuth";

const DepartmentTicketSettings = () => {
  const axios = useAxiosPrivate();
  const { auth } = useAuth();
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const { departmentName, departmentId: legacyDepartmentId } = useParams();
  const [modal, setModal] = useState(null);
  const [title, setTitle] = useState("");

  const { data: departments = [], isLoading } = useQuery({
    queryKey: ["department-ticket-settings"],
    queryFn: async () => {
      const { data } = await axios.get(
        "/api/company/get-company-data?field=selectedDepartments"
      );
      return data?.selectedDepartments || [];
    },
  });

  const roleTitles = useMemo(
    () => auth?.user?.role?.map((role) => role?.roleTitle || "") || [],
    [auth?.user?.role]
  );

  const isTopManagementUser = useMemo(
    () =>
      roleTitles.some((roleTitle) =>
        ["Master Admin", "Super Admin", "Top Management"].includes(roleTitle)
      ) ||
      auth?.user?.departments?.some(
        (department) =>
          department?.name?.trim().toLowerCase() === "top management"
      ),
    [auth?.user?.departments, roleTitles]
  );

  const userDepartmentIds = useMemo(
    () =>
      new Set(
        (auth?.user?.departments || [])
          .map((department) => department?._id?.toString())
          .filter(Boolean)
      ),
    [auth?.user?.departments]
  );

  const accessibleDepartments = useMemo(() => {
    if (isTopManagementUser) return departments;

    return departments.filter((item) =>
      userDepartmentIds.has(item.department?._id?.toString())
    );
  }, [departments, isTopManagementUser, userDepartmentIds]);

  const selectedDepartment = useMemo(
    () => accessibleDepartments.find((item) =>
      departmentName
        ? item.department?.name === departmentName || item.department?._id === departmentName
        : legacyDepartmentId && item.department?._id === legacyDepartmentId
    ),
    [accessibleDepartments, departmentName, legacyDepartmentId]
  );
  const departmentId = selectedDepartment?.department?._id;

  const mutation = useMutation({
    mutationFn: async ({ method, issueId, issueTitle }) => {
      const url = `/api/tickets/department-ticket-issues/${departmentId}${
        issueId ? `/${issueId}` : ""
      }`;
      const { data } = await axios({
        method,
        url,
        data: method === "delete" ? undefined : { title: issueTitle },
      });
      return data;
    },
    onSuccess: (data) => {
      toast.success(data.message);
      queryClient.invalidateQueries({ queryKey: ["department-ticket-settings"] });
      setModal(null);
      setTitle("");
    },
    onError: (error) =>
      toast.error(error.response?.data?.message || "Unable to save ticket issue"),
  });

  const openForm = (mode, issue) => {
    setTitle(issue?.title || "");
    setModal({ mode, issue });
  };

  const departmentColumns = [
    { headerName: "Sr No", field: "srNo", flex: 1 },
    {
      headerName: "Department",
      field: "department",
      flex: 1,
      cellRenderer: ({ data, value }) => (
        <button
          className="text-primary font-pregular hover:underline"
          onClick={() => navigate(`/app/tickets/ticket-settings/${encodeURIComponent(value)}`)}
        >
          {value}
        </button>
      ),
    },
    { headerName: "Ticket Issue Count", field: "issueCount", width: 200 },
  ];

  const issueColumns = [
    { headerName: "Sr No", field: "srNo",flex: 1 },
    { headerName: "Ticket Issue", field: "title", flex: 1 },
    {
      headerName: "Actions",
      field: "actions",
      pinned: "right",
      cellRenderer: ({ data }) => (
        <div className="flex items-center gap-3 h-full">
          <button
            type="button"
            title="Edit Ticket Issue"
            aria-label={`Edit ${data.title}`}
            disabled={mutation.isPending}
            onClick={() => openForm("edit", data)}
            className="p-1 h-7 w-7 flex items-center justify-center disabled:cursor-not-allowed"
          >
            <HiPencilSquare size={22} className="shrink-0" color={mutation.isPending ? "#9ca3af" : "#111827"} />
          </button>
          <button
            type="button"
            title="Delete Ticket Issue"
            aria-label={`Delete ${data.title}`}
            disabled={mutation.isPending}
            onClick={() => setModal({ mode: "delete", issue: data })}
            className="p-1 h-7 w-7 flex items-center justify-center disabled:cursor-not-allowed"
          >
            <MdDeleteForever size={22} className="shrink-0" color={mutation.isPending ? "gray" : "red"} />
          </button>
        </div>
      ),
    },
  ];

  if (selectedDepartment && (legacyDepartmentId || departmentName === departmentId)) {
    return (
      <Navigate
        to={`/app/tickets/ticket-settings/${encodeURIComponent(selectedDepartment.department.name)}`}
        replace
      />
    );
  }

  const departmentRows = accessibleDepartments.map((item, index) => ({
    id: item.department?._id,
    srNo: index + 1,
    department: item.department?.name,
    issueCount: item.ticketIssues?.length || 0,
  }));
  const issueRows = (selectedDepartment?.ticketIssues || []).map((issue, index) => ({
    id: issue._id,
    srNo: index + 1,
    title: issue.title,
  }));
  const totalIssues = selectedDepartment
    ? issueRows.length
    : departmentRows.reduce((total, department) => total + department.issueCount, 0);

  return (
    <div className={`flex flex-col p-4 ${
      selectedDepartment ? "h-[calc(80vh-4px)] min-h-[360px]" : "gap-4"
    }`}>
      <AgTable
        containerClassName="meeting-reports-table book-meetings-table"
        loading={isLoading}
        key={departmentId || "departments"}
        data={selectedDepartment ? issueRows : departmentRows}
        columns={selectedDepartment ? issueColumns : departmentColumns}
        tableTitle={selectedDepartment
          ? `${selectedDepartment.department.name} Ticket Issues`
          : "Department Wise Tickets Issues"}
        titleDivider
        showTableControls
        search
        searchAlignment="left"
        exportButtonVariant="light"
        titleRightContent={(
          <div className="flex gap-1 justify-center items-center uppercase bg-[#dbe4ff] text-sm text-[#274784] font-pmedium px-3 py-1.5 rounded-lg border border-[#aec6fb]">
            <span>Total Issues :</span>
            <span>{totalIssues}</span>
          </div>
        )}
        headerActions={selectedDepartment ? (
          <PrimaryButton
            title="Add Ticket Issues"
            icon={FaPlus}
            handleSubmit={() => openForm("add")}
          />
        ) : undefined}
        exportData
        fillAvailableHeight={Boolean(selectedDepartment)}
      />

      <MuiModal
        open={modal?.mode === "add" || modal?.mode === "edit"}
        onClose={() => setModal(null)}
        hideHeader
        widthClass="w-[min(94vw,600px)]"
        maxHeightClass="max-h-[85vh]"
        contentClassName="flex min-h-0 flex-auto flex-col overflow-hidden p-0"
      >
        <div className="flex min-h-0 flex-auto flex-col border-t-4 border-[#1E3D73]">
          <header className="flex shrink-0 items-center gap-3 border-b-2 border-[#c4c9d1] bg-white px-5 py-4">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#1E3D73] text-white shadow-md">
              <FaTicketAlt size={20} aria-hidden="true" />
            </div>
            <h2 className="text-xl font-pmedium uppercase leading-snug text-[#1E3D73]">
              {modal?.mode === "edit" ? "Edit Ticket Issue" : "Add Ticket Issue"}
            </h2>
            <button
              type="button"
              aria-label="Close"
              onClick={() => setModal(null)}
              className="ml-auto rounded-md p-1 text-[#7b8794] transition-colors hover:bg-[#fee2e2] hover:text-[#dc2626]"
            >
              <IoMdClose size={21} />
            </button>
          </header>

          <div className="min-h-0 flex-auto overflow-y-auto p-5">
            <form
              id="ticket-issue-form"
              onSubmit={(event) => {
                event.preventDefault();
                mutation.mutate({
                  method: modal.mode === "edit" ? "patch" : "post",
                  issueId: modal.issue?.id,
                  issueTitle: title.trim(),
                });
              }}
            >
              <FormSection
                title="Ticket Issue Details"
                icon={FaTicketAlt}
                fullWidth
                bodyClassName="!block !p-4"
              >
                <TextField
                  autoFocus
                  required
                  size="small"
                  fullWidth
                  label="Ticket Issue"
                  InputLabelProps={{ sx: { "& .MuiFormLabel-asterisk": { display: "none" } } }}
                  value={title}
                  onChange={(event) => setTitle(event.target.value)}
                />
              </FormSection>
            </form>
          </div>

          <footer
            className="shared-form-actions shrink-0"
            style={{ padding: "12px 20px" }}
          >
            <button
              type="button"
              onClick={() =>
                setTitle(modal?.mode === "edit" ? modal.issue?.title || "" : "")
              }
              disabled={mutation.isPending}
              className="shared-form-action-button shared-form-reset-button disabled:cursor-not-allowed disabled:opacity-50"
            >
              <LuRotateCcw aria-hidden="true" />
              Reset
            </button>
            <div className="shared-form-primary-actions">
              <PrimaryButton
                type="submit"
                form="ticket-issue-form"
                title={modal?.mode === "edit" ? "Save Changes" : "Submit"}
                icon={modal?.mode === "edit" ? LuSave : LuSend}
                disabled={mutation.isPending}
                isLoading={mutation.isPending}
              />
            </div>
          </footer>
        </div>
      </MuiModal>

      <ConfirmationModal
        open={modal?.mode === "delete"}
        title="Delete Ticket Issue"
        viewSectionTitle="Delete Confirmation"
        message="Are you sure you want to permanently delete this ticket issue?"
        confirmText="Delete"
        cancelText="No"
        confirmIcon={MdDeleteForever}
        cancelIcon={MdClose}
        onClose={() => setModal(null)}
        isLoading={mutation.isPending}
        onConfirm={() => mutation.mutate({ method: "delete", issueId: modal.issue.id })}
      />
    </div>
  );
};

export default DepartmentTicketSettings;
