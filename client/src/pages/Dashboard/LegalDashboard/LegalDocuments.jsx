import { useMemo, useState } from "react";
import { useLocation } from "react-router-dom";
import { Add } from "@mui/icons-material";
import {
  CircularProgress,
  MenuItem,
  TextField,
} from "@mui/material";
import { Controller, useForm } from "react-hook-form";
import { useQuery } from "@tanstack/react-query";
import { HiPencilSquare } from "react-icons/hi2";
import {
  MdClose,
  MdDeleteForever,
  MdDescription,
  MdDownload,
  MdSave,
} from "react-icons/md";
import { LuEye, LuFileText } from "react-icons/lu";
import { toast } from "sonner";

import AgTable from "../../../components/AgTable";
import PageFrame from "../../../components/Pages/PageFrame";
import CommonManageModal from "../../../components/Forms/CommonManageModal";
import { FormSection } from "../../../components/Forms/FormLayout";
import DetalisFormatted from "../../../components/DetalisFormatted";
import ConfirmationModal from "../../../components/ConfirmationModal";
import UploadFileInput from "../../../components/UploadFileInput";

import useAxiosPrivate from "../../../hooks/useAxiosPrivate";
import useAuth from "../../../hooks/useAuth";

const BIZNEST_COMPANY_ID = "6799f0cd6a01edbe1bc3fcea";

// Format Edited Date
const formatEditedAt = (date = new Date()) => {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  const year = date.getFullYear();

  const time = date.toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    second: "2-digit",
    hour12: true,
  });

  return `${month}-${day}-${year}, ${time}`;
};

// Document Detail Row
const DocumentDetailRow = ({ label, value, children }) => (
  <DetalisFormatted
    title={label}
    detail={children || value || "N/A"}
  />
);

// Document Details
const DocumentDetails = ({ document }) => (
  <FormSection
    title="Document Details"
    icon={LuFileText}
    fullWidth
    bodyClassName="!block !p-3"
  >
    <div className="grid grid-cols-1 gap-4">
      <DocumentDetailRow label="Sr No" value={document?.srNo} />
      <DocumentDetailRow label="Title" value={document?.title} />
      <DocumentDetailRow label="Building" value={document?.building} />
      <DocumentDetailRow
        label="Unit"
        value={document?.unitName || document?.unit}
      />
      <DocumentDetailRow
        label="Company"
        value={document?.companyName}
      />
      <DocumentDetailRow
        label="Department"
        value={document?.departmentName}
      />
      <DocumentDetailRow
        label="Department Member"
        value={document?.departmentMember}
      />
      <DocumentDetailRow
        label="Document Type"
        value={document?.documentType}
      />
      <DocumentDetailRow
        label="Assign By"
        value={document?.assignedBy}
      />
      <DocumentDetailRow
        label="Edited At"
        value={document?.editedAt}
      />
      <DocumentDetailRow label="Document">
        {document?.documentUrl ? (
          <a
            href={document.documentUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary underline"
          >
            {document.document}
          </a>
        ) : (
          document?.document
        )}
      </DocumentDetailRow>
    </div>
  </FormSection>
);

const LegalDocuments = () => {
  const location = useLocation();
  const axios = useAxiosPrivate();
  const { auth } = useAuth();

  const [openModal, setOpenModal] = useState(false);
  const [editingDocument, setEditingDocument] = useState(null);
  const [documentToDelete, setDocumentToDelete] = useState(null);
  const [documentToView, setDocumentToView] = useState(null);

  // Fetch Legal Documents
  const {
    data: documents = [],
    refetch: refetchDocuments,
  } = useQuery({
    queryKey: ["legal-documents"],
    queryFn: async () =>
      (await axios.get("/api/finance/legal-documents")).data || [],
  });

  // Form Setup
  const {
    control,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors },
  } = useForm({
    mode: "onChange",
    defaultValues: {
      location: "",
      unit: "",
      company: "",
      department: "",
      person: "",
      documentTitle: "",
      documentType: "",
      document: null,
    },
  });

  const selectedCompany = watch("company");
  const selectedDepartment = watch("department");
  const selectedLocation = watch("location");

  // Fetch Employees
  const {
    data: employees = [],
    isLoading: isEmployeesLoading,
  } = useQuery({
    queryKey: ["legal-document-employees"],
    queryFn: async () =>
      (await axios.get("/api/users/fetch-users")).data || [],
  });

  // Fetch Client Companies
  const { data: clientCompanies = [] } = useQuery({
    queryKey: ["legal-document-companies"],
    queryFn: async () =>
      (await axios.get("/api/sales/co-working-clients")).data || [],
  });

  // Fetch Units
  const {
    data: unitsData = [],
    isLoading: isUnitsLoading,
  } = useQuery({
    queryKey: ["legal-document-units"],
    queryFn: async () =>
      (await axios.get("/api/company/fetch-units")).data || [],
  });

  // Fetch Client Members
  const {
    data: clientMembers = [],
    isLoading: isClientMembersLoading,
  } = useQuery({
    queryKey: ["legal-document-client-members", selectedCompany],
    queryFn: async () =>
      (
        await axios.get(
          `/api/sales/co-working-client-members?clientId=${selectedCompany}`
        )
      ).data || [],
    enabled: Boolean(
      selectedCompany && selectedCompany !== BIZNEST_COMPANY_ID
    ),
  });

  // Department List
  const departments = useMemo(() => {
    const departmentMap = new Map();

    employees.forEach((employee) =>
      (employee.departments || []).forEach((department) =>
        departmentMap.set(department._id, department)
      )
    );

    return Array.from(departmentMap.values());
  }, [employees]);

  // Department Employees
  const departmentEmployees = useMemo(
    () =>
      employees.filter((employee) =>
        (employee.departments || []).some(
          (department) => department._id === selectedDepartment
        )
      ),
    [employees, selectedDepartment]
  );

  // Filter Active Client Companies
  const filteredClientCompanies = useMemo(
    () =>
      clientCompanies.filter(
        (company) =>
          company?.isActive !== false && company?.clientName
      ),
    [clientCompanies]
  );

  // Close Modal
  const closeModal = () => {
    setOpenModal(false);
    setEditingDocument(null);

    reset({
      location: "",
      unit: "",
      company: "",
      department: "",
      person: "",
      documentTitle: "",
      documentType: "",
      document: null,
    });
  };

  // Table Rows
  const rows = useMemo(
    () =>
      documents.map((item, index) => ({
        ...item,
        srNo: index + 1,
      })),
    [documents]
  );

  // Current User Name
  const currentUserName =
    [
      auth?.user?.firstName,
      auth?.user?.lastName,
    ]
      .filter(Boolean)
      .join(" ") ||
    auth?.user?.name ||
    auth?.user?.email ||
    "Current User";

  // Get Document Details
  const getDocumentDetails = (data) => {
    const employee = employees.find(
      (item) => item._id === data?.person
    );

    const unit = unitsData.find(
      (item) => item._id === data?.unit
    );

    return {
      ...data,

      unitName:
        data?.unitName || unit?.unitNo || data?.unit || "",

      departmentName:
        data?.departmentName ||
        departments.find(
          (item) => item._id === data?.department
        )?.name ||
        data?.department ||
        "",

      departmentMember:
        data?.departmentMember ||
        data?.assignedTo ||
        employee?.employeeName ||
        [
          employee?.firstName,
          employee?.lastName,
        ]
          .filter(Boolean)
          .join(" ") ||
        employee?.name ||
        "",
    };
  };

  const openDocumentView = (data) => {
    setDocumentToView(getDocumentDetails(data));
  };

  const downloadDocument = async (document) => {
    try {
      const response = await axios.get(
        `/api/finance/legal-documents/${document._id || document.id}/download`,
        { responseType: "blob" },
      );
      const downloadUrl = URL.createObjectURL(response.data);
      const link = window.document.createElement("a");
      link.href = downloadUrl;
      const baseName = (document.document || "document").replace(/\.[^.]+$/, "");
      link.download = `${baseName}-with-details.zip`;
      window.document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(downloadUrl), 1000);
    } catch {
      toast.error("Unable to download document");
    }
  };

  // Add / Update Document
  const onSubmit = async ({
    location,
    unit,
    company,
    department,
    person,
    documentTitle,
    documentType,
    document,
  }) => {
    const file = Array.isArray(document)
      ? document[0]
      : document;

    const selectedUnit = unitsData.find(
      (item) => item._id === unit
    );

    const selectedCompanyName =
      company === BIZNEST_COMPANY_ID
        ? "BIZNest"
        : filteredClientCompanies.find(
            (item) => item._id === company
          )?.clientName || "";

    const selectedPerson =
      company === BIZNEST_COMPANY_ID
        ? departmentEmployees.find(
            (item) => item._id === person
          )
        : clientMembers.find(
            (item) => item._id === person
          );

    const selectedDepartmentName =
      departments.find(
        (item) => item._id === department
      )?.name || "";

    const formData = new FormData();

    const fields = {
      title: documentTitle.trim(),
      documentType: documentType.trim(),
      location,
      unit,

      unitName:
        selectedUnit?.unitNo ||
        editingDocument?.unitName ||
        "",

      building:
        selectedUnit?.building?.buildingName ||
        editingDocument?.building ||
        "",

      companyId: company,
      companyName: selectedCompanyName,
      department,
      departmentName: selectedDepartmentName,
      person,

      assignedTo:
        selectedPerson?.employeeName ||
        [
          selectedPerson?.firstName,
          selectedPerson?.lastName,
        ]
          .filter(Boolean)
          .join(" ") ||
        editingDocument?.assignedTo ||
        "",

      departmentMember:
        selectedPerson?.employeeName ||
        [
          selectedPerson?.firstName,
          selectedPerson?.lastName,
        ]
          .filter(Boolean)
          .join(" ") ||
        editingDocument?.departmentMember ||
        "",

      assignedBy:
        editingDocument?.assignedBy || currentUserName,

      editedAt: formatEditedAt(),
    };

    Object.entries(fields).forEach(([key, value]) => {
      formData.append(key, value || "");
    });

    if (file instanceof File) {
      formData.append("document", file);
    }

    try {
      if (editingDocument) {
        await axios.patch(
          `/api/finance/legal-documents/${
            editingDocument._id || editingDocument.id
          }`,
          formData
        );
      } else {
        await axios.post(
          "/api/finance/legal-documents",
          formData
        );
      }

      await refetchDocuments();

      toast.success(
        editingDocument
          ? "Document updated successfully"
          : "Document added successfully"
      );

      closeModal();
    } catch (error) {
      toast.error(
        error?.response?.data?.message ||
          "Unable to save document"
      );
    }
  };

  // Table Columns
  const columns = [
    {
      field: "srNo",
      headerName: "Sr No",
      width: 90,
    },
    {
      field: "document",
      headerName: "Document",
      flex: 1.3,
      cellRenderer: ({ data, value }) =>
        data.documentUrl ? (
          <button
            type="button"
            onClick={() => openDocumentView(data)}
            className="text-left text-primary underline"
          >
            {value}
          </button>
        ) : (
          <button
            type="button"
            onClick={() => openDocumentView(data)}
            className="text-left text-primary underline"
          >
            {value}
          </button>
        ),
    },
    {
      field: "title",
      headerName: "Title",
      flex: 1,
    },
    {
      field: "building",
      headerName: "Building",
      flex: 1,
    },
    {
      field: "companyName",
      headerName: "Company",
      flex: 1,
    },
    {
      field: "documentType",
      headerName: "Type",
      flex: 1,
    },
    {
      field: "assignedTo",
      headerName: "Assign To",
      flex: 1,
    },
    {
      field: "assignedBy",
      headerName: "Assign By",
      flex: 1,
    },
    {
      field: "actions",
      pinned: "right",
      headerName: "Action",
      width: 210,
      sortable: false,
      filter: false,
      cellRenderer: ({ data }) => (
        <div className="flex h-full items-center justify-center gap-1">
          <button
            type="button"
            title="View document details"
            onClick={() =>
              openDocumentView(data)
            }
            className="flex h-8 w-8 items-center justify-center text-[#68727d] hover:text-[#47515c]"
          >
            <LuEye size={22} />
          </button>

          <button
            type="button"
            title="Download document"
            onClick={() => downloadDocument(data)}
            className="flex h-8 w-8 items-center justify-center text-[#68727d] hover:text-[#47515c]"
          >
            <MdDownload size={21} />
          </button>

          <button
            type="button"
            title="Edit document"
            onClick={() => {
              setEditingDocument(data);

              reset({
                location: data.location || "",
                unit: data.unit || "",
                company: data.companyId || data.company || "",
                department: data.department || "",
                person: data.person || "",
                documentTitle: data.title,
                documentType: data.documentType,
                document: data.document
                  ? { name: data.document, url: data.documentUrl }
                  : null,
              });

              setOpenModal(true);
            }}
            className="flex h-8 w-8 items-center justify-center text-black hover:text-primary"
          >
            <HiPencilSquare size={23} />
          </button>

          <button
            type="button"
            title="Delete document"
            onClick={() => setDocumentToDelete(data)}
            className="flex h-8 w-8 items-center justify-center text-red-600 hover:text-red-700"
          >
            <MdDeleteForever size={23} />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="p-4">
      {/* Legal Documents Table */}
      <PageFrame className="!border-0 !p-0">
        <AgTable
          columns={columns}
          data={rows}
          tableTitle="Documents"
          buttonTitle={location.pathname.endsWith("/add") ? "Add Document" : undefined}
          buttonIcon={location.pathname.endsWith("/add") ? Add : undefined}
          handleClick={location.pathname.endsWith("/add") ? () => {
            setEditingDocument(null);
            reset({
              location: "",
              unit: "",
              company: "",
              department: "",
              person: "",
              documentTitle: "",
              documentType: "",
              document: null,
            });
            setOpenModal(true);
          } : undefined}
          search
          exportData
          standardToolbarStyle
          compactToolbar
          rowHeight={46}
          titleDivider
          searchAlignment="left"
          exportButtonVariant="light"
          containerClassName="meeting-reports-table book-meetings-table"
        />
      </PageFrame>

      {/* Add / Edit Document Modal */}
      <CommonManageModal
        title={
          editingDocument ? "Edit Document" : "Add Document"
        }
        open={openModal}
        onClose={closeModal}
        mode="edit"
        headerIcon={MdDescription}
        sectionIcon={MdDescription}
        formSectionTitle="Document Details"
        formId="legal-document-form"
        submitLabel={
          editingDocument ? "Save Changes" : "Add Document"
        }
        submitIcon={editingDocument ? MdSave : Add}
        onReset={() =>
          reset({
            location: editingDocument?.location || "",
            unit: editingDocument?.unit || "",
            company: editingDocument?.companyId || editingDocument?.company || "",
            department: editingDocument?.department || "",
            person: editingDocument?.person || "",
            documentTitle: editingDocument?.title || "",
            documentType:
              editingDocument?.documentType || "",
            document: editingDocument?.document
              ? {
                  name: editingDocument.document,
                  url: editingDocument.documentUrl,
                }
              : null,
          })
        }
      >
        <form
          id="legal-document-form"
          onSubmit={handleSubmit(onSubmit)}
          className="shared-form"
        >
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-6">
            {/* Location */}
            <Controller
              name="location"
              control={control}
              rules={{
                required: "Location is required",
              }}
              render={({ field }) => (
                <TextField
                  {...field}
                  select
                  label="Location"
                  fullWidth
                  size="small"
                  className="sm:col-span-3"
                  error={!!errors.location}
                  helperText={errors.location?.message}
                >
                  <MenuItem value="">
                    Select Location
                  </MenuItem>

                  {Array.from(
                    new Map(
                      unitsData
                        .map((item) => [
                          item.building?._id,
                          item.building,
                        ])
                        .filter(([id]) => id)
                    ).values()
                  ).map((building) => (
                    <MenuItem
                      key={building._id}
                      value={building._id}
                    >
                      {building.buildingName}
                    </MenuItem>
                  ))}
                </TextField>
              )}
            />

            {/* Unit */}
            <Controller
              name="unit"
              control={control}
              rules={{
                required: "Unit is required",
              }}
              render={({ field }) => (
                <TextField
                  {...field}
                  select
                  label="Select Unit"
                  fullWidth
                  size="small"
                  className="sm:col-span-3"
                  disabled={!selectedLocation}
                  error={!!errors.unit}
                  helperText={errors.unit?.message}
                >
                  <MenuItem value="">
                    Select Unit
                  </MenuItem>

                  {isUnitsLoading ? (
                    <MenuItem disabled>
                      <CircularProgress size={18} />
                    </MenuItem>
                  ) : (
                    unitsData
                      .filter(
                        (item) =>
                          item.building?._id === selectedLocation
                      )
                      .map((item) => (
                        <MenuItem
                          key={item._id}
                          value={item._id}
                        >
                          {item.unitNo}
                        </MenuItem>
                      ))
                  )}
                </TextField>
              )}
            />

            {/* Company */}
            <Controller
              name="company"
              control={control}
              rules={{
                required: "Company is required",
              }}
              render={({ field }) => (
                <TextField
                  {...field}
                  select
                  label="Select Company"
                  fullWidth
                  size="small"
                  className="sm:col-span-3"
                  onChange={(event) => {
                    field.onChange(event);
                    setValue("department", "");
                    setValue("person", "");
                  }}
                  error={!!errors.company}
                  helperText={errors.company?.message}
                >
                  <MenuItem value="">
                    Select Company
                  </MenuItem>

                  <MenuItem value={BIZNEST_COMPANY_ID}>
                    BIZNest
                  </MenuItem>

                  {filteredClientCompanies.map((company) => (
                    <MenuItem
                      key={company._id}
                      value={company._id}
                    >
                      {company.clientName}
                    </MenuItem>
                  ))}
                </TextField>
              )}
            />

            {/* Department */}
            <Controller
              name="department"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  select
                  label="Select Department"
                  fullWidth
                  size="small"
                  className="sm:col-span-3"
                  disabled={
                    selectedCompany !== BIZNEST_COMPANY_ID
                  }
                  error={!!errors.department}
                  helperText={errors.department?.message}
                >
                  <MenuItem value="">
                    Select Department
                  </MenuItem>

                  {departments.map((department) => (
                    <MenuItem
                      key={department._id}
                      value={department._id}
                    >
                      {department.name}
                    </MenuItem>
                  ))}
                </TextField>
              )}
            />

            {/* Person */}
            <Controller
              name="person"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  select
                  label="Select Person"
                  fullWidth
                  size="small"
                  className="sm:col-span-3"
                  disabled={
                    !selectedCompany ||
                    (selectedCompany === BIZNEST_COMPANY_ID &&
                      !selectedDepartment)
                  }
                  error={!!errors.person}
                  helperText={errors.person?.message}
                >
                  <MenuItem value="">
                    Select Person
                  </MenuItem>

                  {selectedCompany &&
                    selectedCompany !== BIZNEST_COMPANY_ID &&
                    (isClientMembersLoading ? (
                      <MenuItem disabled>
                        <CircularProgress size={18} />
                      </MenuItem>
                    ) : (
                      clientMembers.map((member) => (
                        <MenuItem
                          key={member._id}
                          value={member._id}
                        >
                          {member.employeeName}
                        </MenuItem>
                      ))
                    ))}

                  {selectedCompany === BIZNEST_COMPANY_ID &&
                    !isEmployeesLoading &&
                    departmentEmployees.map((employee) => (
                      <MenuItem
                        key={employee._id}
                        value={employee._id}
                      >
                        {employee.firstName} {employee.lastName}
                      </MenuItem>
                    ))}
                </TextField>
              )}
            />

            {/* Document Type */}
            <Controller
              name="documentType"
              control={control}
              rules={{
                required: "Document type is required",
              }}
              render={({ field }) => (
                <TextField
                  {...field}
                  select
                  label="Document Type"
                  fullWidth
                  size="small"
                  className="sm:col-span-3"
                  error={!!errors.documentType}
                  helperText={errors.documentType?.message}
                >
                  <MenuItem value="">
                    Select Document Type
                  </MenuItem>
                  <MenuItem value="Agreement">
                    Agreement
                  </MenuItem>
                  <MenuItem value="Policy">
                    Policy
                  </MenuItem>
                  <MenuItem value="Certificate">
                    Certificate
                  </MenuItem>
                  <MenuItem value="Other">
                    Other
                  </MenuItem>
                </TextField>
              )}
            />
          </div>

          {/* Document Title */}
          <Controller
            name="documentTitle"
            control={control}
            rules={{
              required: "Document title is required",
            }}
            render={({ field }) => (
              <TextField
                {...field}
                label="Document Title"
                fullWidth
                size="small"
                error={!!errors.documentTitle}
                helperText={errors.documentTitle?.message}
              />
            )}
          />

          {/* Document Upload */}
          <Controller
            name="document"
            control={control}
            rules={{
              required: editingDocument
                ? false
                : "Document file is required",
            }}
            render={({ field }) => (
              <UploadFileInput
                onChange={field.onChange}
                value={field.value}
                allowedExtensions={[
                  "pdf",
                  "doc",
                  "docx",
                  "xls",
                  "xlsx",
                ]}
                label="Document"
              />
            )}
          />
        </form>
      </CommonManageModal>

      {/* Delete Confirmation Modal */}
      <ConfirmationModal
        open={Boolean(documentToDelete)}
        title="Delete Document"
        message="Are you sure you want to delete this document?"
        confirmText="Yes"
        cancelText="No"
        confirmIcon={MdDeleteForever}
        cancelIcon={MdClose}
        onClose={() => setDocumentToDelete(null)}
        onConfirm={async () => {
          try {
            await axios.delete(
              `/api/finance/legal-documents/${
                documentToDelete._id || documentToDelete.id
              }`
            );

            await refetchDocuments();

            setDocumentToDelete(null);

            toast.success("Document deleted successfully");
          } catch (error) {
            toast.error(
              error?.response?.data?.message ||
                "Unable to delete document"
            );
          }
        }}
      />

      {/* View Document Details Modal */}
      <CommonManageModal
        open={Boolean(documentToView)}
        onClose={() => setDocumentToView(null)}
        mode="view"
        title="View Document Details"
        headerIcon={LuEye}
        sectionIcon={MdDescription}
        viewWidthClass="w-[min(94vw,650px)]"
        viewHeightClass="h-auto"
        viewContentClassName="ticket-view-modal-content !px-4 !pt-3 !pb-4"
      >
        <DocumentDetails document={documentToView} />
      </CommonManageModal>
    </div>
  );
};

export default LegalDocuments;
