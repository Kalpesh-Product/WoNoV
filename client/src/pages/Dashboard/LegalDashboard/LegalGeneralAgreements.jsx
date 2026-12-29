import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Controller, useForm } from "react-hook-form";
import { Add } from "@mui/icons-material";
import { TextField } from "@mui/material";
import { HiPencilSquare } from "react-icons/hi2";
import { MdClose, MdDeleteForever, MdOutlineRestore, MdSave } from "react-icons/md";
import { toast } from "sonner";
import AgTable from "../../../components/AgTable";
import PageFrame from "../../../components/Pages/PageFrame";
import CommonManageModal from "../../../components/Forms/CommonManageModal";
import ConfirmationModal from "../../../components/ConfirmationModal";
import useAxiosPrivate from "../../../hooks/useAxiosPrivate";
import { queryClient as appQueryClient } from "../../../main";
import useAuth from "../../../hooks/useAuth";

const TECH_DEPARTMENT_ID = "6798ba9de469e809084e2494";

const LegalGeneralAgreements = () => {
  const axios = useAxiosPrivate();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { auth } = useAuth();
  const [openModal, setOpenModal] = useState(false);
  const [editingAgreement, setEditingAgreement] = useState(null);
  const [agreementToDelete, setAgreementToDelete] = useState(null);
  const [confirmationAction, setConfirmationAction] = useState(null);
  const isTechDepartment = auth?.user?.departments?.some(
    (department) =>
      String(department?._id || department) === TECH_DEPARTMENT_ID ||
      ["tech", "tech department"].includes(
        department?.name?.trim().toLowerCase(),
      ),
  );
  const { control, handleSubmit, reset, formState: { errors } } = useForm({ mode: "onChange", defaultValues: { name: "" } });

  const { data: agreements = [], isLoading } = useQuery({
    queryKey: ["legal-general-agreements", Boolean(isTechDepartment)],
    queryFn: async () => {
      const response = await axios.get("/api/finance/general-agreements", {
        params: { includeDeleted: Boolean(isTechDepartment) },
      });
      return Array.isArray(response.data) ? response.data : [];
    },
  });

  const closeModal = () => {
    setOpenModal(false);
    setEditingAgreement(null);
    reset({ name: "" });
  };

  const refreshAgreements = () => {
    queryClient.invalidateQueries({ queryKey: ["legal-general-agreements"] });
    appQueryClient.invalidateQueries({ queryKey: ["legal-dashboard-agreements"] });
  };

  const { mutate: saveAgreement, isPending: isSaving } = useMutation({
    mutationFn: async ({ name }) => {
      if (editingAgreement) {
        const formData = new FormData();
        return axios.patch(`/api/finance/general-agreements/${editingAgreement.id}`, { name: name.trim() });
      }
      const formData = new FormData();
      return axios.post("/api/finance/general-agreements", { name: name.trim() });
    },
    onSuccess: () => {
      refreshAgreements();
      closeModal();
      toast.success(editingAgreement ? "Agreement updated successfully" : "Agreement added successfully");
    },
    onError: (error) => toast.error(error?.response?.data?.message || error.message || "Unable to save agreement"),
  });

  const { mutate: deleteAgreement, isPending: isDeleting } = useMutation({
    mutationFn: (agreement) => axios.delete(`/api/finance/general-agreements/${agreement.id}`),
    onSuccess: () => {
      refreshAgreements();
      setAgreementToDelete(null);
      toast.success("Agreement deleted successfully");
    },
    onError: (error) => toast.error(error?.response?.data?.message || "Unable to delete agreement"),
  });

  const { mutate: manageAgreement, isPending: isManaging } = useMutation({
    mutationFn: ({ id, action }) =>
      axios.patch(`/api/finance/general-agreements/${id}/action`, { action }),
    onSuccess: (response) => {
      refreshAgreements();
      setConfirmationAction(null);
      toast.success(response?.data?.message || "Agreement updated successfully");
    },
    onError: (error) =>
      toast.error(error?.response?.data?.message || "Unable to update agreement"),
  });

  const rows = useMemo(() => {
    return agreements.slice().sort((a, b) => (a?.name || "").localeCompare(b?.name || "")).map((agreement, index) => ({
        id: agreement._id,
        srNo: index + 1,
        name: agreement.name || "Untitled Agreement",
        documentCount: Array.isArray(agreement.documents) ? agreement.documents.length : 0,
        isDeleted: Boolean(agreement.isDeleted),
        deletedByName: agreement.deletedBy
          ? [agreement.deletedBy.firstName, agreement.deletedBy.lastName].filter(Boolean).join(" ") ||
            agreement.deletedBy.employeeName || agreement.deletedBy.name || agreement.deletedBy.email || "N/A"
          : "",
      }));
  }, [agreements]);

  const columns = [
    { field: "srNo", headerName: "Sr No", width: 100 },
    {
      field: "name", headerName: "Name", flex: 1,
      cellRenderer: ({ data, value }) => <button type="button" disabled={data.isDeleted} onClick={() => navigate(`/app/dashboard/legal-dashboard2/agreements/general-agreements/${encodeURIComponent(data.name)}`, { state: { id: data.id, name: data.name } })} className={data.isDeleted ? "text-gray-500 cursor-not-allowed" : "text-primary underline"}>{value}</button>,
    },
    { field: "documentCount", headerName: "No. of Documents", flex: 1 },
    ...(rows.some((item) => item.isDeleted) ? [{ field: "deletedByName", headerName: "Deleted By", flex: 1 }] : []),
    {
      field: "actions", headerName: "Actions", width: 150, sortable: false, filter: false,
      cellRenderer: ({ data }) => data.isDeleted ? <div className="flex h-full items-center justify-center gap-1">
        <button type="button" title="Restore agreement" disabled={isManaging} onClick={() => setConfirmationAction({ type: "restore", agreement: data })} className="flex h-8 w-8 items-center justify-center text-black hover:text-primary disabled:text-gray-400"><MdOutlineRestore size={24} /></button>
      </div> : <div className="flex h-full items-center justify-center gap-1">
        <button type="button" title="Edit agreement" onClick={() => { setEditingAgreement(data); reset({ name: data.name }); setOpenModal(true); }} className="flex h-8 w-8 items-center justify-center text-black hover:text-primary"><HiPencilSquare size={24} /></button>
        <button type="button" title={isTechDepartment ? "Permanently delete agreement" : "Delete agreement"} onClick={() => setAgreementToDelete(data)} className="flex h-8 w-8 items-center justify-center text-red-600 hover:text-red-700"><MdDeleteForever size={24} /></button>
      </div>,
    },
  ];

  return (
    <div className="p-4">
      <PageFrame className="!border-0 !p-0">
        <AgTable
          buttonTitle="Add General Agreement"
          buttonIcon={Add}
          handleClick={() => { setEditingAgreement(null); reset({ name: "" }); setOpenModal(true); }}
          columns={columns}
          data={rows}
          tableTitle="General Agreements"
          tableHeight={400}
          search
          exportData
          standardToolbarStyle
          compactToolbar
          rowHeight={46}
          titleDivider
          searchAlignment="left"
          exportButtonVariant="light"
          loading={isLoading}
        />
      </PageFrame>

      <CommonManageModal
        title={editingAgreement ? "Edit General Agreement" : "Add New General Agreement"}
        open={openModal}
        onClose={closeModal}
        mode="edit"
        headerIcon={MdSave}
        sectionIcon={MdSave}
        formSectionTitle="Agreement Details"
        formId="general-agreement-form"
        submitLabel={editingAgreement ? "Save Changes" : "Add Agreement"}
        submitIcon={editingAgreement ? MdSave : Add}
        submitLoading={isSaving}
        submitDisabled={isSaving}
        onReset={() => reset({ name: editingAgreement?.name || "" })}
      >
        <form id="general-agreement-form" onSubmit={handleSubmit((data) => saveAgreement(data))} className="shared-form space-y-4">
          <Controller name="name" control={control} rules={{ required: "Agreement name is required", validate: (value) => value.trim().length > 0 || "Agreement name is required" }} render={({ field }) => <TextField {...field} label="Agreement Name" fullWidth size="small" error={!!errors.name} helperText={errors.name?.message} />} />
        </form>
      </CommonManageModal>

      <ConfirmationModal
        open={Boolean(agreementToDelete)}
        title="Delete General Agreement"
        message="Are you sure you want to delete this agreement?"
        confirmText="Yes"
        cancelText="No"
        isLoading={isDeleting}
        confirmIcon={MdDeleteForever}
        cancelIcon={MdClose}
        onClose={() => setAgreementToDelete(null)}
        onConfirm={() => deleteAgreement(agreementToDelete)}
      />
      <ConfirmationModal
        open={Boolean(confirmationAction)}
        title="Restore General Agreement"
        message="Are you sure you want to restore this general agreement?"
        confirmText="Yes"
        cancelText="No"
        isLoading={isManaging}
        confirmIcon={MdOutlineRestore}
        cancelIcon={MdClose}
        onClose={() => setConfirmationAction(null)}
        onConfirm={() => manageAgreement({ id: confirmationAction?.agreement?.id, action: "restore" })}
      />
    </div>
  );
};

export default LegalGeneralAgreements;
