import { useMemo, useState } from "react";
import { useLocation, useParams } from "react-router-dom";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Controller, useForm } from "react-hook-form";
import { TextField } from "@mui/material";
import { Add } from "@mui/icons-material";
import { HiPencilSquare } from "react-icons/hi2";
import {
  MdClose,
  MdDeleteForever,
  MdOutlineDescription,
  MdSave,
} from "react-icons/md";
import { toast } from "sonner";

import AgTable from "../../../components/AgTable";
import PageFrame from "../../../components/Pages/PageFrame";
import CommonManageModal from "../../../components/Forms/CommonManageModal";
import ConfirmationModal from "../../../components/ConfirmationModal";
import UploadFileInput from "../../../components/UploadFileInput";

import useAxiosPrivate from "../../../hooks/useAxiosPrivate";
import { queryClient } from "../../../main";
import humanDate from "../../../utils/humanDateForamt";

const LegalGeneralAgreementData = () => {
  const axios = useAxiosPrivate();
  const location = useLocation();
  const routeParams = useParams();

  const routeName = routeParams.name || routeParams["*"];

  const name = decodeURIComponent(
    routeName || location.state?.name || "Unknown"
  );

  const [openModal, setOpenModal] = useState(false);
  const [editingDocument, setEditingDocument] = useState(null);
  const [documentToDelete, setDocumentToDelete] = useState(null);

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    mode: "onChange",
    defaultValues: {
      documentName: "",
      agreement: null,
    },
  });

  // Fetch General Agreements
  const {
    data: agreements = [],
    isLoading,
    refetch,
  } = useQuery({
    queryKey: ["legal-general-agreements"],
    queryFn: async () => {
      const response = await axios.get(
        "/api/finance/general-agreements"
      );

      return Array.isArray(response.data) ? response.data : [];
    },
  });

  // Selected General Agreement
  const selectedGeneralAgreement = useMemo(
    () =>
      agreements.find(
        (item) =>
          item._id === location.state?.id ||
          (item?.name || "").trim().toLowerCase() ===
            name.trim().toLowerCase()
      ),
    [agreements, location.state?.id, name]
  );

  const documents = selectedGeneralAgreement?.documents || [];

  // Close Modal
  const closeModal = () => {
    setOpenModal(false);
    setEditingDocument(null);

    reset({
      documentName: "",
      agreement: null,
    });
  };

  // Open Add Modal
  const openAddModal = () => {
    setEditingDocument(null);

    reset({
      documentName: "",
      agreement: null,
    });

    setOpenModal(true);
  };

  // Open Edit Modal
  const openEditModal = (document) => {
    setEditingDocument(document);

    reset({
      documentName: document.name || name,
      agreement: document.url
        ? {
            name: document.name || "Current Agreement",
            url: document.url,
          }
        : null,
    });

    setOpenModal(true);
  };

  // Add / Update Agreement Document
  const {
    mutate: saveDocument,
    isPending: isSaving,
  } = useMutation({
    mutationFn: async ({
      documentName,
      agreement,
      targetDocument,
    }) => {
      const formData = new FormData();

      if (targetDocument) {
        formData.append(
          "generalAgreementId",
          selectedGeneralAgreement?._id || location.state?.id || ""
        );

        formData.append("documentId", targetDocument._id);
        formData.append("documentName", documentName.trim());

        if (agreement instanceof File) {
          formData.append("agreement", agreement);
        }

        return axios.patch(
          "/api/finance/general-agreements/document",
          formData
        );
      }

      if (!(agreement instanceof File)) {
        throw new Error("Agreement file is required");
      }

      formData.append(
        "generalAgreementId",
        selectedGeneralAgreement?._id || location.state?.id || ""
      );

      formData.append("documentName", documentName.trim());
      formData.append("agreement", agreement);

      return axios.post(
        "/api/finance/general-agreements/document",
        formData
      );
    },

    onSuccess: async (_response, variables) => {
      await queryClient.invalidateQueries({
        queryKey: ["legal-general-agreements"],
      });

      await refetch();

      closeModal();

      toast.success(
        variables.targetDocument
          ? "Agreement updated successfully"
          : "Agreement uploaded successfully"
      );
    },

    onError: (error) => {
      toast.error(
        error?.response?.data?.message ||
          error.message ||
          "Unable to save agreement"
      );
    },
  });

  // Delete Agreement Document
  const {
    mutate: deleteDocument,
    isPending: isDeleting,
  } = useMutation({
    mutationFn: (document) =>
      axios.delete(
        "/api/finance/general-agreements/document",
        {
          data: {
            generalAgreementId:
              selectedGeneralAgreement?._id ||
              location.state?.id ||
              "",
            documentId: document._id,
          },
        }
      ),

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["legal-general-agreements"],
      });

      setDocumentToDelete(null);

      toast.success("Agreement deleted successfully");
    },

    onError: (error) => {
      toast.error(
        error?.response?.data?.message ||
          "Unable to delete agreement"
      );
    },
  });

  // Table Columns
  const columns = [
    {
      field: "srNo",
      headerName: "Sr No",
      width: 100,
    },
    {
      field: "document",
      headerName: "Document",
      flex: 1,
      cellRenderer: ({ data, value }) =>
        data.url ? (
          <a
            href={data.url}
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary underline"
          >
            {value}
          </a>
        ) : (
          value
        ),
    },
    {
      field: "createdAt",
      headerName: "Uploaded Date",
      flex: 1,
    },
    {
      field: "updatedAt",
      headerName: "Last Modified",
      flex: 1,
    },
    {
      field: "actions",
      headerName: "Actions",
      width: 120,
      sortable: false,
      filter: false,
      cellRenderer: ({ data }) => (
        <div className="flex h-full items-center justify-center gap-1">
          <button
            type="button"
            title="Edit agreement"
            onClick={() => openEditModal(data)}
            className="flex h-8 w-8 items-center justify-center text-black hover:text-primary"
          >
            <HiPencilSquare size={24} />
          </button>

          <button
            type="button"
            title="Delete agreement"
            disabled={isDeleting}
            onClick={() => setDocumentToDelete(data)}
            className="flex h-8 w-8 items-center justify-center text-red-600 hover:text-red-700"
          >
            <MdDeleteForever size={24} />
          </button>
        </div>
      ),
    },
  ];

  // Table Data
  const tableData = documents.map((item, index) => ({
    ...item,
    srNo: index + 1,
    document: item.name || "Untitled Document",
    createdAt: item.createdAt
      ? humanDate(item.createdAt)
      : "N/A",
    updatedAt: item.updatedAt
      ? humanDate(item.updatedAt)
      : "N/A",
  }));

  return (
    <div className="p-4">
      <PageFrame className="!border-0 !p-0">
        <AgTable
          columns={columns}
          data={tableData}
          tableTitle={`AGREEMENTS - ${name.toUpperCase()}`}
          buttonTitle="Add Agreement"
          buttonIcon={Add}
          handleClick={openAddModal}
          exportData
          standardToolbarStyle
          compactToolbar
          rowHeight={46}
          titleDivider
          searchAlignment="left"
          exportButtonVariant="light"
          loading={isLoading}
          containerClassName="meeting-reports-table book-meetings-table"
        />
      </PageFrame>

      {/* Add / Edit Agreement Modal */}
      <CommonManageModal
        title={
          editingDocument ? "Edit Agreement" : "Add Agreement"
        }
        open={openModal}
        onClose={closeModal}
        mode="edit"
        headerIcon={MdOutlineDescription}
        sectionIcon={MdOutlineDescription}
        formSectionTitle="Agreement Details"
        formId="general-agreement-document-form"
        submitLabel={
          editingDocument ? "Save Changes" : "Add Agreement"
        }
        submitIcon={editingDocument ? MdSave : Add}
        submitLoading={isSaving}
        submitDisabled={isSaving}
        onReset={() =>
          reset({
            documentName: editingDocument?.name || "",
            agreement: null,
          })
        }
      >
        <form
          id="general-agreement-document-form"
          onSubmit={handleSubmit((data) =>
            saveDocument({
              ...data,
              targetDocument: editingDocument,
            })
          )}
          className="shared-form"
        >
          <Controller
            name="documentName"
            control={control}
            rules={{
              required: "Document Name is required",
            }}
            render={({ field }) => (
              <TextField
                {...field}
                label="Document Name"
                fullWidth
                size="small"
                error={!!errors.documentName}
                helperText={errors.documentName?.message}
              />
            )}
          />

          <Controller
            name="agreement"
            control={control}
            rules={{
              required: editingDocument
                ? false
                : "Agreement is required",
            }}
            render={({ field }) => (
              <UploadFileInput
                onChange={field.onChange}
                value={field.value}
                allowedExtensions={["pdf"]}
                previewType="pdf"
                label={
                  editingDocument
                    ? "Replace Agreement"
                    : "Upload Agreement"
                }
              />
            )}
          />
        </form>
      </CommonManageModal>

      {/* Delete Confirmation Modal */}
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
        onConfirm={() => deleteDocument(documentToDelete)}
      />
    </div>
  );
};

export default LegalGeneralAgreementData;