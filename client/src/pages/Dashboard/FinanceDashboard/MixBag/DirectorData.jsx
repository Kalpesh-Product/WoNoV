import { useLocation, useParams } from "react-router-dom";
import AgTable from "../../../../components/AgTable";
import PageFrame from "../../../../components/Pages/PageFrame";
import CommonManageModal from "../../../../components/Forms/CommonManageModal";
import ConfirmationModal from "../../../../components/ConfirmationModal";
import { useState, useMemo } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm, Controller } from "react-hook-form";
import { TextField } from "@mui/material";
import { Add } from "@mui/icons-material";
import useAxiosPrivate from "../../../../hooks/useAxiosPrivate";
import UploadFileInput from "../../../../components/UploadFileInput";
import { toast } from "sonner";
import humanDate from "../../../../utils/humanDateForamt";
import { HiPencilSquare } from "react-icons/hi2";
import { MdClose, MdDeleteForever, MdOutlineDescription, MdSave } from "react-icons/md";
import { isAlphanumeric, noOnlyWhitespace } from "../../../../utils/validators";

const existingDocumentValue = (documentRow) => {
  if (!documentRow?.documentLink) return null;
  const extension = documentRow.documentLink.split(/[?#]/)[0].match(/\.(pdf|jpe?g|png)$/i)?.[1];
  const name = documentRow.label || "Document";
  return {
    name: extension && !name.toLowerCase().endsWith(`.${extension.toLowerCase()}`)
      ? `${name}.${extension}`
      : name,
    url: documentRow.documentLink,
  };
};

const DirectorData = () => {
  const location = useLocation();
  const { name: routeName } = useParams();
  const axios = useAxiosPrivate();
  const queryClient = useQueryClient();
  const [openModal, setOpenModal] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [selectedDocument, setSelectedDocument] = useState(null);
  const [documentToDelete, setDocumentToDelete] = useState(null);

  const nameFromState = location?.state?.name;
  const name = nameFromState || routeName || "N/A";
  const isCompany = name === "Company";

  const emptyFormValues = {
    type: isCompany ? "companyKyc" : "directorKyc",
    nameOfDirector: name,
    documentName: "",
    currentDocumentName: "",
    kyc: null,
  };

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    mode: "onChange",
    defaultValues: emptyFormValues,
  });

  const resetModal = () => {
    setOpenModal(false);
    setIsEditMode(false);
    setSelectedDocument(null);
    reset(emptyFormValues);
  };

  const { data: kycDetails = {}, isLoading } = useQuery({
    queryKey: ["directorsCompany"],
    queryFn: async () => {
      const response = await axios.get("/api/company/get-kyc");
      return response.data.data;
    },
  });

  const files = useMemo(() => {
    if (!kycDetails) return [];

    if (isCompany) return kycDetails.companyKyc || [];

    const match = kycDetails.directorKyc?.find((d) => d.nameOfDirector === name);
    return match?.documents || [];
  }, [kycDetails, name, isCompany]);

  const openAddModal = () => {
    setIsEditMode(false);
    setSelectedDocument(null);
    reset(emptyFormValues);
    setOpenModal(true);
  };

  const openEditModal = (documentRow) => {
    setIsEditMode(true);
    setSelectedDocument(documentRow);
    reset({
      ...emptyFormValues,
      documentName: documentRow.label,
      currentDocumentName: documentRow.label,
      kyc: existingDocumentValue(documentRow),
    });
    setOpenModal(true);
  };

  const resetForm = () => {
    reset(isEditMode && selectedDocument
      ? {
          ...emptyFormValues,
          documentName: selectedDocument.label,
          currentDocumentName: selectedDocument.label,
          kyc: existingDocumentValue(selectedDocument),
        }
      : emptyFormValues);
  };

  const fileRows = files.map((file, index) => ({
    srno: index + 1,
    label: file?.name?.trim() || "Unnamed Document",
    documentLink: file?.documentLink?.trim() || null,
    documentId: file?.documentId || "",
    uploadedDate: file?.createdDate || null,
    lastModified: file?.updatedDate || null,
  }));

  const { mutate: saveKycDocument, isPending: isSaving } = useMutation({
    mutationFn: async (formData) => {
      if (isEditMode) {
        const res = await axios.patch("/api/company/update-kyc-document", formData, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        return res.data;
      }

      const res = await axios.post("/api/company/add-kyc-document", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      return res.data;
    },
    onSuccess: () => {
      toast.success(isEditMode ? "Document updated successfully" : "Document uploaded successfully");
      queryClient.invalidateQueries({ queryKey: ["directorsCompany"] });
      resetModal();
    },
    onError: (error) => {
      toast.error(error?.response?.data?.message || (isEditMode ? "Update failed. Try again." : "Upload failed. Try again."));
    },
  });

  const { mutate: deleteKycDocument, isPending: isDeleting } = useMutation({
    mutationFn: async (documentRow) => {
      const response = await axios.delete("/api/company/kyc-document", {
        data: {
          type: isCompany ? "companyKyc" : "directorKyc",
          nameOfDirector: isCompany ? undefined : name,
          documentName: documentRow.label,
          documentLink: documentRow.documentLink,
        },
      });
      return response.data;
    },
    onSuccess: () => {
      toast.success("Document deleted successfully");
      queryClient.invalidateQueries({ queryKey: ["directorsCompany"] });
      setDocumentToDelete(null);
    },
    onError: (error) => {
      toast.error(error?.response?.data?.message || "Failed to delete document");
    },
  });

  const onSubmit = (formValues) => {
    const { nameOfDirector, type, kyc, documentName, currentDocumentName } = formValues;
    if (!isEditMode && !(kyc instanceof File)) return toast.error("Please upload a document");

    const formData = new FormData();
    formData.append("type", type);
    if (kyc instanceof File) {
      formData.append("kyc", kyc);
    }
    if (!isCompany) {
      formData.append("nameOfDirector", nameOfDirector);
    }
    formData.append("referenceId", routeName || "");
    formData.append("documentName", documentName.trim());

    if (isEditMode) {
      formData.append("currentDocumentName", currentDocumentName || selectedDocument?.label || "");
    }

    saveKycDocument(formData);
  };

  const columns = [
    { field: "srno", headerName: "Sr No", width: 100 },
    {
      field: "label",
      headerName: "Document",
      flex: 1,
      cellRenderer: (params) =>
        params.value ? (
          <a
            href={params.data?.documentLink}
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary underline cursor-pointer"
          >
            {params.value}
          </a>
        ) : (
          <span className="text-gray-400 italic">No Link</span>
        ),
    },
    {
      field: "uploadedDate",
      headerName: "Uploaded Date",
      flex: 1,
      cellRenderer: (params) => humanDate(params.value),
    },
    {
      field: "lastModified",
      headerName: "Last Modified",
      flex: 1,
      cellRenderer: (params) => humanDate(params.value),
    },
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
            title="Edit document"
            aria-label="Edit document"
            onClick={() => openEditModal(data)}
            className="flex h-8 w-8 items-center justify-center text-black hover:text-primary"
          >
            <HiPencilSquare size={24} />
          </button>
          <button
            type="button"
            title="Delete document"
            aria-label="Delete document"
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

  return (
    <div className="p-4 space-y-4">
      <PageFrame className="!border-0 !p-0">
        <AgTable
          columns={columns}
          data={fileRows}
          tableTitle={`KYC Documents of ${name}`}
          buttonTitle={"Add Document"}
          buttonIcon={Add}
          tableHeight={300}
          hideFilter={false}
          search
          exportData
          loading={isLoading}
          handleClick={openAddModal}
          standardToolbarStyle
          compactToolbar
          rowHeight={46}
          titleDivider
          searchAlignment="left"
          exportButtonVariant="light"
          containerClassName="meeting-reports-table book-meetings-table"
        />
      </PageFrame>

      <CommonManageModal
        open={openModal}
        onClose={resetModal}
        title={isEditMode ? "Edit Document" : "Add Document"}
        mode="edit"
        headerIcon={MdOutlineDescription}
        sectionIcon={MdOutlineDescription}
        formSectionTitle="Document Details"
        formId="director-kyc-document-form"
        submitLabel={isEditMode ? "Save Changes" : "Submit"}
        submitIcon={isEditMode ? MdSave : Add}
        submitLoading={isSaving}
        submitDisabled={isSaving}
        onReset={resetForm}
      >
        <form
          id="director-kyc-document-form"
          onSubmit={handleSubmit(onSubmit)}
          className="grid grid-cols-1 gap-4 sm:grid-cols-2"
        >
            {!isCompany && (
              <Controller
                name="nameOfDirector"
                control={control}
                rules={{ required: "Director Name is required" }}
                render={({ field }) => (
                  <TextField
                    size="small"
                    disabled
                    {...field}
                    fullWidth
                    label={"Director Name"}
                    error={!!errors.nameOfDirector}
                    helperText={errors.nameOfDirector?.message}
                  />
                )}
              />
            )}
            <Controller
              name="type"
              control={control}
              render={({ field }) => <TextField {...field} label={"Type"} fullWidth size="small" disabled />}
            />
            <Controller
              name="documentName"
              control={control}
              rules={{
                required: "Document Name is required",
                validate: {
                  isAlphanumeric,
                  noOnlyWhitespace,
                },
              }}
              render={({ field }) => (
                <TextField
                  {...field}
                  label={"Document Name"}
                  fullWidth
                  size="small"
                  error={!!errors.documentName}
                  helperText={errors?.documentName?.message}
                />
              )}
            />
            <div className={isCompany ? "sm:col-span-2" : ""}>
              <Controller
                name="kyc"
                control={control}
                rules={{ required: isEditMode ? false : "Document is required" }}
                render={({ field }) => (
                  <UploadFileInput
                    onChange={field.onChange}
                    value={field.value}
                    allowedExtensions={["jpg", "jpeg", "png", "pdf"]}
                    label={isEditMode ? "Replace Document" : "Upload Document"}
                  />
                )}
              />
            </div>
            {isEditMode ? (
              <div className="flex flex-col gap-1 text-xs text-gray-500 sm:col-span-2">
                {selectedDocument?.documentLink ? (
                  <a href={selectedDocument.documentLink} target="_blank" rel="noopener noreferrer" className="w-fit text-primary underline">
                    Open current document
                  </a>
                ) : null}
                <p>Uploaded Date will stay the same. Replacing the file updates Last Modified automatically.</p>
              </div>
            ) : null}
        </form>
      </CommonManageModal>

      <ConfirmationModal
        open={Boolean(documentToDelete)}
        title="Delete Document"
        message="Are you sure you want to delete this document?"
        confirmText="Yes"
        cancelText="No"
        confirmIcon={MdDeleteForever}
        cancelIcon={MdClose}
        isLoading={isDeleting}
        onClose={() => setDocumentToDelete(null)}
        onConfirm={() => documentToDelete && deleteKycDocument(documentToDelete)}
      />
    </div>
  );
};

export default DirectorData;
