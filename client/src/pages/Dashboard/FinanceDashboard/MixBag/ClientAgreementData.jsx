import { useMemo, useState } from "react";
import { useLocation, useParams } from "react-router-dom";
import AgTable from "../../../../components/AgTable";
import humanDate from "../../../../utils/humanDateForamt";
import PageFrame from "../../../../components/Pages/PageFrame";
import CommonManageModal from "../../../../components/Forms/CommonManageModal";
import ConfirmationModal from "../../../../components/ConfirmationModal";
import { Controller, useForm } from "react-hook-form";
import { TextField } from "@mui/material";
import FinanceLoadingSkeleton from "../FinanceLoadingSkeleton";
import { Add } from "@mui/icons-material";
import UploadFileInput from "../../../../components/UploadFileInput";
import { HiPencilSquare } from "react-icons/hi2";
import { MdClose, MdDeleteForever, MdOutlineDescription, MdSave } from "react-icons/md";
import useAxiosPrivate from "../../../../hooks/useAxiosPrivate";
import { useMutation, useQuery } from "@tanstack/react-query";
import { queryClient } from "../../../../main";
import { toast } from "sonner";
import { isAlphanumeric, noOnlyWhitespace } from "../../../../utils/validators";

const existingAgreementValue = (documentRow) => {
  if (!documentRow?.url) return null;
  const extension = documentRow.url.split(/[?#]/)[0].match(/\.(pdf|docx?|jpe?g|png|webp)$/i)?.[1];
  const documentName = documentRow.document || "Agreement";
  return {
    name: extension && !documentName.toLowerCase().endsWith(`.${extension.toLowerCase()}`)
      ? `${documentName}.${extension}`
      : documentName,
    url: documentRow.url,
  };
};

const ClientAgreementData = () => {
  const location = useLocation();
  const { name: routeName } = useParams();
  const axios = useAxiosPrivate();
  const [openModal, setOpenModal] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [selectedDocument, setSelectedDocument] = useState(null);
  const [documentToDelete, setDocumentToDelete] = useState(null);
  const clientName = decodeURIComponent(routeName || location.state?.name || "Unknown");

  const { data: clientsData = [], isLoading } = useQuery({
    queryKey: ["finance-client-agreements"],
    queryFn: async () => {
      const response = await axios.get("/api/finance/client-agreements");
      return Array.isArray(response.data) ? response.data : [];
    },
  });

  const selectedClient = useMemo(
    () => clientsData.find((item) => (item?.clientName || "").trim().toLowerCase() === clientName.trim().toLowerCase()),
    [clientsData, clientName]
  );

  const files = Array.isArray(selectedClient?.documents) ? selectedClient.documents : [];

  const defaultValues = {
    documentName: "",
    currentDocumentName: "",
    agreement: null,
  };

  const {
    handleSubmit,
    reset,
    control,
    formState: { errors },
  } = useForm({
    mode: "onChange",
    defaultValues,
  });

  const resetModal = () => {
    setOpenModal(false);
    setIsEditMode(false);
    setSelectedDocument(null);
    reset(defaultValues);
  };

  const openAddModal = () => {
    setIsEditMode(false);
    setSelectedDocument(null);
    reset(defaultValues);
    setOpenModal(true);
  };

  const openEditModal = (documentRow) => {
    setIsEditMode(true);
    setSelectedDocument(documentRow);
    reset({
      documentName: documentRow.document,
      currentDocumentName: documentRow.document,
      agreement: existingAgreementValue(documentRow),
    });
    setOpenModal(true);
  };

  const resetForm = () => {
    reset(isEditMode && selectedDocument
      ? {
          documentName: selectedDocument.document,
          currentDocumentName: selectedDocument.document,
          agreement: existingAgreementValue(selectedDocument),
        }
      : defaultValues);
  };

  const { mutate, isPending } = useMutation({
    mutationFn: async (formData) => {
      if (isEditMode) {
        const response = await axios.patch("/api/finance/client-agreements/agreement", formData, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        return response.data;
      }

      const response = await axios.post("/api/finance/client-agreements/agreement", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      return response.data;
    },
    onSuccess: () => {
      toast.success(isEditMode ? "Agreement updated successfully" : "Agreement uploaded successfully");
      queryClient.invalidateQueries({ queryKey: ["finance-client-agreements"] });
      resetModal();
    },
    onError: (error) => {
      toast.error(error?.response?.data?.message || (isEditMode ? "Failed to update agreement" : "Failed to upload agreement"));
    },
  });

  const { mutate: deleteAgreement, isPending: isDeleting } = useMutation({
    mutationFn: async (documentRow) => {
      const response = await axios.delete("/api/finance/client-agreements/agreement", {
        data: {
          clientId: selectedClient?._id || location.state?.id,
          documentName: documentRow.document,
          documentUrl: documentRow.url,
        },
      });
      return response.data;
    },
    onSuccess: () => {
      toast.success("Agreement deleted successfully");
      queryClient.invalidateQueries({ queryKey: ["finance-client-agreements"] });
      setDocumentToDelete(null);
    },
    onError: (error) => {
      toast.error(error?.response?.data?.message || "Failed to delete agreement");
    },
  });

  const onSubmit = (data) => {
    const formData = new FormData();
    formData.append("clientId", selectedClient?._id || location.state?.id || "");
    formData.append("documentName", data.documentName.trim());

    if (isEditMode) {
      formData.append("currentDocumentName", data.currentDocumentName || selectedDocument?.document || "");
      if (data.agreement instanceof File) {
        formData.append("agreement", data.agreement);
      }
    } else {
      formData.append("agreement", data.agreement);
    }
    mutate(formData);
  };

  const columns = [
    { field: "srNo", headerName: "Sr No", width: 100 },
    {
      field: "document",
      headerName: "Document",
      flex: 1,
      cellRenderer: (params) => (
        <span
          role="button"
          onClick={() => window.open(params.data.url, "_blank")}
          className="underline text-primary cursor-pointer"
        >
          {params.value}
        </span>
      ),
    },
    { field: "fileType", headerName: "File Type", flex: 1 },
    { field: "createdAt", headerName: "Uploaded Date", flex: 1 },
    { field: "updatedAt", headerName: "Last Modified", flex: 1 },
    {
      field: "actions",
      headerName: "Actions",
      width: 120,
      headerClass: "book-meetings-actions-header",
      cellClass: "book-meetings-actions-cell",
      sortable: false,
      filter: false,
      cellRenderer: ({ data }) => (
        <div className="flex h-full items-center justify-center gap-1">
          <button
            type="button"
            title="Edit agreement"
            aria-label="Edit agreement"
            onClick={() => openEditModal(data)}
            className="flex h-8 w-8 items-center justify-center text-black hover:text-primary"
          >
            <HiPencilSquare size={24} />
          </button>
          <button
            type="button"
            title="Delete agreement"
            aria-label="Delete agreement"
            disabled={isDeleting}
            onClick={() => setDocumentToDelete(data)}
            className="flex h-8 w-8 items-center justify-center text-red-600 hover:text-red-700 disabled:cursor-not-allowed disabled:text-gray-400"
          >
            <MdDeleteForever size={24} />
          </button>
        </div>
      ),
    },
  ];

  const tableData = files.map((item, index) => ({
    srNo: index + 1,
    document: item?.name || "Untitled Document",
    fileType: item?.fileType?.split("/")?.[1]?.toUpperCase() || "FILE",
    createdAt: item?.createdAt ? humanDate(item.createdAt) : "N/A",
    updatedAt: item?.updatedAt ? humanDate(item.updatedAt) : "N/A",
    url: item?.url || "",
  }));

  return (
    <div className="p-4">
      <PageFrame className="!border-0 !p-0">
        {isLoading ? (
          <FinanceLoadingSkeleton variant="table" />
        ) : (
          <AgTable
            columns={columns}
            data={tableData}
            tableTitle={`AGREEMENTS -  ${clientName.toUpperCase()}`}
            hideFilter={false}
            exportData
            buttonTitle="Add New Agreement"
            buttonIcon={Add}
            handleClick={openAddModal}
            disabled={!selectedClient}
            standardToolbarStyle
            compactToolbar
            rowHeight={46}
            titleDivider
            searchAlignment="left"
            exportButtonVariant="light"
            containerClassName="meeting-reports-table book-meetings-table"
          />
        )}
      </PageFrame>

      <CommonManageModal
        title={isEditMode ? "Edit Agreement" : "Add New Agreement"}
        open={openModal}
        onClose={resetModal}
        mode="edit"
        headerIcon={MdOutlineDescription}
        sectionIcon={MdOutlineDescription}
        formSectionTitle="Agreement Details"
        formId="client-agreement-document-form"
        submitLabel={isEditMode ? "Save Changes" : "Add Agreement"}
        submitIcon={isEditMode ? MdSave : Add}
        submitLoading={isPending}
        submitDisabled={isPending || !selectedClient}
        onReset={resetForm}
      >
        <form id="client-agreement-document-form" onSubmit={handleSubmit(onSubmit)} className="shared-form">
          <Controller
            name="documentName"
            control={control}
            rules={{
              required: "Document name is required",
              validate: { isAlphanumeric, noOnlyWhitespace },
            }}
            render={({ field }) => (
              <TextField
                {...field}
                label="Document Name"
                fullWidth
                size="small"
                error={!!errors.documentName}
                helperText={errors?.documentName?.message}
              />
            )}
          />
          <Controller
            name="agreement"
            control={control}
            rules={{ required: isEditMode ? false : "Agreement file is required" }}
            render={({ field }) => (
              <UploadFileInput
                onChange={field.onChange}
                value={field.value}
                allowedExtensions={["pdf", "doc", "docx", "jpg", "jpeg", "png", "webp"]}
                previewType="auto"
                label={isEditMode ? "Replace Agreement" : "Upload Agreement"}
              />
            )}
          />
          {errors?.agreement?.message ? <p className="text-sm text-red-500">{errors.agreement.message}</p> : null}
          {isEditMode ? (
            <div className="flex flex-col gap-1 text-xs text-gray-500">
              {selectedDocument?.url ? (
                <a
                  href={selectedDocument.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-fit text-primary underline"
                >
                  Open current agreement
                </a>
              ) : null}
              <p>Uploaded Date remains unchanged. Replacing the file updates Last Modified automatically.</p>
            </div>
          ) : null}
        </form>
      </CommonManageModal>

      <ConfirmationModal
        open={Boolean(documentToDelete)}
        title="Delete Agreement"
        message="Are you sure you want to delete this agreement?"
        confirmText="Yes"
        cancelText="No"
        confirmIcon={MdDeleteForever}
        cancelIcon={MdClose}
        isLoading={isDeleting}
        onClose={() => setDocumentToDelete(null)}
        onConfirm={() => documentToDelete && deleteAgreement(documentToDelete)}
      />
    </div>
  );
};

export default ClientAgreementData;
