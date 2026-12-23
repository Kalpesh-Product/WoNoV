import { useEffect, useMemo, useState } from "react";
import { useLocation, useParams } from "react-router-dom";
import AgTable from "../../../../components/AgTable";
import humanDate from "../../../../utils/humanDateForamt";
import CommonManageModal from "../../../../components/Forms/CommonManageModal";
import ConfirmationModal from "../../../../components/ConfirmationModal";
import { Controller, useForm } from "react-hook-form";
import { TextField } from "@mui/material";
import { Add } from "@mui/icons-material";
import UploadFileInput from "../../../../components/UploadFileInput";
import useAxiosPrivate from "../../../../hooks/useAxiosPrivate";
import { useMutation, useQuery } from "@tanstack/react-query";
import { queryClient } from "../../../../main";
import { toast } from "sonner";
import { HiPencilSquare } from "react-icons/hi2";
import { MdClose, MdDeleteForever, MdOutlineDescription, MdSave } from "react-icons/md";
import PageFrame from "../../../../components/Pages/PageFrame";
import { isAlphanumeric, noOnlyWhitespace } from "../../../../utils/validators";

const existingAgreementValue = (documentRow) => {
  if (!documentRow?.url) return null;
  const documentName = documentRow.document || "Agreement";
  return {
    name: documentName.toLowerCase().endsWith(".pdf") ? documentName : `${documentName}.pdf`,
    url: documentRow.url,
  };
};

const LandlordAgreementData = () => {
  const location = useLocation();
  const { name: routeName } = useParams();
  const axios = useAxiosPrivate();
  const name = decodeURIComponent(routeName || location.state?.name || "Unknown");
  const routeId = location.state?.id;
  const [openModal, setOpenModal] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [selectedDocument, setSelectedDocument] = useState(null);
  const [documentToDelete, setDocumentToDelete] = useState(null);

  const { data: landlordData = [], isLoading } = useQuery({
    queryKey: ["landlord-agreements"],
    queryFn: async () => {
      const response = await axios.get("/api/finance/get-landlord-agreements");
      return Array.isArray(response.data) ? response.data : [];
    },
  });

  const selectedLandlord = useMemo(() => {
    if (routeId) {
      const byId = landlordData.find((item) => item._id === routeId);
      if (byId) return byId;
    }

    return landlordData.find(
      (item) => (item?.name || "").trim().toLowerCase() === name.trim().toLowerCase()
    );
  }, [landlordData, name, routeId]);

  const files = Array.isArray(selectedLandlord?.documents) ? selectedLandlord.documents : [];

  const defaultValues = {
    landLordId: "",
    documentName: "",
    currentDocumentName: "",
    agreement: null,
  };

  const {
    handleSubmit,
    reset,
    control,
    setValue,
    formState: { errors },
  } = useForm({
    mode: "onChange",
    defaultValues,
  });

  const resetModal = () => {
    setOpenModal(false);
    setIsEditMode(false);
    setSelectedDocument(null);
    reset({ ...defaultValues, landLordId: selectedLandlord?._id || routeId || "" });
  };

  useEffect(() => {
    setValue("landLordId", selectedLandlord?._id || routeId || "");
  }, [routeId, selectedLandlord?._id, setValue]);

  const openAddModal = () => {
    setIsEditMode(false);
    setSelectedDocument(null);
    reset({ ...defaultValues, landLordId: selectedLandlord?._id || routeId || "" });
    setOpenModal(true);
  };

  const openEditModal = (documentRow) => {
    setIsEditMode(true);
    setSelectedDocument(documentRow);
    reset({
      landLordId: selectedLandlord?._id || routeId || "",
      documentName: documentRow.document,
      currentDocumentName: documentRow.document,
      agreement: existingAgreementValue(documentRow),
    });
    setOpenModal(true);
  };

  const resetForm = () => {
    reset(isEditMode && selectedDocument
      ? {
          landLordId: selectedLandlord?._id || routeId || "",
          documentName: selectedDocument.document,
          currentDocumentName: selectedDocument.document,
          agreement: existingAgreementValue(selectedDocument),
        }
      : { ...defaultValues, landLordId: selectedLandlord?._id || routeId || "" });
  };

  const { mutate, isPending } = useMutation({
    mutationFn: async (formData) => {
      if (isEditMode) {
        const response = await axios.patch("/api/finance/landlord-agreements/document", formData, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        return response.data;
      }

      const response = await axios.post("/api/finance/add-landlord-agreement", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      return response.data;
    },
    onSuccess: () => {
      toast.success(isEditMode ? "Agreement updated successfully" : "Agreement uploaded successfully");
      queryClient.invalidateQueries({ queryKey: ["landlord-agreements"] });
      resetModal();
    },
    onError: (err) => {
      console.error(isEditMode ? "Update failed:" : "Upload failed:", err);
      toast.error(err?.response?.data?.message || (isEditMode ? "Failed to update agreement" : "Failed to upload agreement"));
    },
  });

  const { mutate: deleteAgreement, isPending: isDeleting } = useMutation({
    mutationFn: async (documentRow) => {
      const response = await axios.delete("/api/finance/landlord-agreements/document", {
        data: {
          landLordId: selectedLandlord?._id || routeId,
          documentId: documentRow.id,
        },
      });
      return response.data;
    },
    onSuccess: () => {
      toast.success("Agreement deleted successfully");
      queryClient.invalidateQueries({ queryKey: ["landlord-agreements"] });
      setDocumentToDelete(null);
    },
    onError: (error) => {
      toast.error(error?.response?.data?.message || "Failed to delete agreement");
    },
  });

  const onSubmit = (data) => {
    const formData = new FormData();
    formData.append("landLordId", selectedLandlord?._id || routeId || "");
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
    createdAt: item?.createdAt ? humanDate(item.createdAt) : "N/A",
    updatedAt: item?.updatedAt ? humanDate(item.updatedAt) : "N/A",
    url: item?.url || "",
    id: item?._id || "",
  }));

  return (
    <div className="p-4">
      <PageFrame className="!border-0 !p-0">
        <AgTable
          columns={columns}
          data={tableData}
          tableTitle={`AGREEMENTS -  ${name.toUpperCase()}`}
          buttonTitle={"Add Agreement"}
          buttonIcon={Add}
          handleClick={openAddModal}
          hideFilter={false}
          exportData
          standardToolbarStyle
          compactToolbar
          rowHeight={46}
          titleDivider
          searchAlignment="left"
          exportButtonVariant="light"
          containerClassName="meeting-reports-table book-meetings-table"
          loading={isLoading}
          disabled={!selectedLandlord}
        />
      </PageFrame>

      <CommonManageModal
        title={isEditMode ? "Edit Agreement" : "Add Agreement"}
        open={openModal}
        onClose={resetModal}
        mode="edit"
        headerIcon={MdOutlineDescription}
        sectionIcon={MdOutlineDescription}
        formSectionTitle="Agreement Details"
        formId="landlord-agreement-document-form"
        submitLabel={isEditMode ? "Save Changes" : "Add Agreement"}
        submitIcon={isEditMode ? MdSave : Add}
        submitLoading={isPending}
        submitDisabled={isPending || !selectedLandlord}
        onReset={resetForm}
      >
          <form id="landlord-agreement-document-form" onSubmit={handleSubmit(onSubmit)} className="shared-form">
            <Controller
              name="documentName"
              control={control}
              rules={{
                required: "Document Name is Required",
                validate: {
                  isAlphanumeric,
                  noOnlyWhitespace,
                },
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
              rules={{ required: isEditMode ? false : "Agreement is Required" }}
              render={({ field }) => (
                <UploadFileInput
                  onChange={field.onChange}
                  value={field.value}
                  allowedExtensions={["pdf"]}
                  previewType="pdf"
                  label={isEditMode ? "Replace Agreement" : "Upload Agreement"}
                />
              )}
            />
            {isEditMode ? (
              <div className="flex flex-col gap-1 text-xs text-gray-500">
                {selectedDocument?.url ? (
                  <a href={selectedDocument.url} target="_blank" rel="noopener noreferrer" className="w-fit text-primary underline">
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

export default LandlordAgreementData;
