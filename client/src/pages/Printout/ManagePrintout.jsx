import { useEffect, useMemo, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import {
  CircularProgress,
  IconButton,
  MenuItem,
  Popover,
  TextField,
} from "@mui/material";
import {
  DatePicker,
  LocalizationProvider,
  TimePicker,
} from "@mui/x-date-pickers";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import dayjs from "dayjs";
import { toast } from "sonner";
import {
  MdCalendarToday,
  MdClose,
  MdDeleteForever,
  MdOutlineRestore,
  MdOutlineRemoveRedEye,
} from "react-icons/md";
import YearWiseTable from "../../components/Tables/YearWiseTable";
import ConfirmationModal from "../../components/ConfirmationModal";
import DetalisFormatted from "../../components/DetalisFormatted";
import CommonManageModal from "../../components/Forms/CommonManageModal";
import ThreeDotMenu from "../../components/ThreeDotMenu";
import useAuth from "../../hooks/useAuth";
import useAxiosPrivate from "../../hooks/useAxiosPrivate";
import { DateRangePicker } from "react-date-range";
import "react-date-range/dist/styles.css";
import "react-date-range/dist/theme/default.css";

const BIZNEST_COMPANY_ID = "6799f0cd6a01edbe1bc3fcea";
const TECH_DEPARTMENT_ID = "6798ba9de469e809084e2494";

const getId = (value) => (typeof value === "object" ? value?._id : value) || "";
const getIdString = (value) => {
  const id = getId(value);
  return id ? String(id) : "";
};

const resolveOptionId = (value, options, getLabel) => {
  if (!value || !Array.isArray(options)) return "";
  const rawId = getId(value);
  const rawLabel =
    typeof value === "object"
      ? getLabel(value)
      : String(value).trim();
  const normalizedLabel = String(rawLabel || "").trim().toLowerCase();
  const match = options.find((option) => {
    const optionId = getIdString(option);
    const optionLabel = String(getLabel(option) || "").trim().toLowerCase();
    return (
      (rawId && optionId === String(rawId)) ||
      (normalizedLabel && optionLabel === normalizedLabel)
    );
  });
  return match ? getIdString(match) : "";
};

const joinName = (...parts) => parts.filter(Boolean).join(" ");

const getUserName = (user) =>
  user?.employeeName ||
  joinName(user?.firstName, user?.lastName) ||
  user?.name ||
  user?.email ||
  "—";

const getCompanyName = (company) =>
  company?.clientName || company?.companyName || company?.name || "—";

const getLocationName = (location, unit) =>
  location?.buildingName || unit?.building?.buildingName || "—";
const getUnitName = (unit) => unit?.unitNo || unit?.unitName || "—";
const getDepartmentName = (department) => department?.name || "—";

const getBuildingCode = (buildingName) => {
  const normalized = String(buildingName || "").trim().toLowerCase();
  if (
    normalized === "st" ||
    normalized.includes("sunteck") ||
    normalized.includes("kanaka")
  ) {
    return "ST";
  }
  if (
    normalized === "dtc" ||
    normalized.includes("dtc") ||
    normalized.includes("dempo") ||
    (normalized.includes("trade") && normalized.includes("centre"))
  ) {
    return "DTC";
  }
  return "";
};

const getBuildingCodeForRecord = (record) => {
  const unitRecord = record?.unit || record;
  const buildingCandidates = [
    record?.location?.buildingName,
    record?.location?.name,
    record?.building?.buildingName,
    record?.building?.name,
    record?.buildingName,
    unitRecord?.building?.buildingName,
    unitRecord?.building?.name,
    unitRecord?.buildingName,
    unitRecord?.location?.buildingName,
    unitRecord?.location?.name,
    getLocationName(record?.location, unitRecord),
  ];
  return getBuildingCode(buildingCandidates.find((value) => value) || "");
};

const PERMANENT_DELETE_DEPARTMENTS = new Set([
  "top management",
  "tech department",
]);

const isPermanentDeleteDepartment = (department) =>
  getId(department) === TECH_DEPARTMENT_ID ||
  PERMANENT_DELETE_DEPARTMENTS.has(department?.name?.trim().toLowerCase());

const formatDateTime = (value) =>
  value && dayjs(value).isValid()
    ? dayjs(value).format("DD-MM-YYYY , hh:mm A")
    : "—";

const getTableValue = (value) => {
  const normalizedValue = String(value ?? "").trim();
  return ["-", "—", "–", "â€”", "Ã¢â‚¬â€"].includes(normalizedValue)
    ? ""
    : value;
};

const getEmployeeDepartments = (employee) =>
  Array.isArray(employee?.departments) ? employee.departments : [];

const buildDefaultValues = () => ({
  takenBy: "",
  dateOfPrintout: dayjs(),
  timeOfPrintout: dayjs(),
  location: "",
  unit: "",
  client: "",
  requestedBy: "",
  department: "",
  printoutCount: "",
  remarks: "",
});

const ManagePrintout = () => {
  const axios = useAxiosPrivate();
  const { auth } = useAuth();
  const queryClient = useQueryClient();
  const companyId = auth?.user?.company?._id || BIZNEST_COMPANY_ID;

  const canPermanentlyDelete = (auth?.user?.departments || []).some(
    isPermanentDeleteDepartment,
  );

  const [selectedPrintout, setSelectedPrintout] = useState(null);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [confirmationAction, setConfirmationAction] = useState(null);
  const [activeUnitTab, setActiveUnitTab] = useState("all");
  const [dateRange, setDateRange] = useState([
    {
      startDate: dayjs().startOf("month").toDate(),
      endDate: dayjs().endOf("month").toDate(),
      key: "selection",
    },
  ]);
  const [anchorEl, setAnchorEl] = useState(null);
  const openCalendar = Boolean(anchorEl);

  const {
    control,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors },
  } = useForm({
    mode: "onChange",
    defaultValues: buildDefaultValues(),
  });

  const selectedClient = watch("client");
  const selectedDepartment = watch("department");
  const selectedRequestedBy = watch("requestedBy");
  const selectedLocation = watch("location");
  const isBiznestClient = String(selectedClient || "") === String(companyId || "");

  const { data: printouts = [], isLoading: isPrintoutsLoading } = useQuery({
    queryKey: ["printouts", canPermanentlyDelete],
    queryFn: async () => {
      const response = await axios.get("/api/printout", {
        params: { includeDeleted: canPermanentlyDelete },
      });
      return response.data?.printouts || [];
    },
  });

  const { data: employees = [], isLoading: isEmployeesLoading } = useQuery({
    queryKey: ["employees"],
    queryFn: async () => {
      const response = await axios.get("/api/users/fetch-users");
      return response.data;
    },
  });

  const { data: clientCompanies = [], isLoading: isClientsLoading } = useQuery({
    queryKey: ["clientCompanies"],
    queryFn: async () => {
      const response = await axios.get("/api/sales/co-working-clients");
      return response.data;
    },
  });

  const { data: unitsData = [], isPending: isUnitsPending } = useQuery({
    queryKey: ["unitsData"],
    queryFn: async () => {
      const response = await axios.get("/api/company/fetch-units");
      return response.data;
    },
  });

  const { data: clientMembers = [], isLoading: isClientMembersLoading } =
    useQuery({
      queryKey: ["clientMembers", selectedClient],
      queryFn: async () => {
        const response = await axios.get(
          `/api/sales/co-working-client-members?clientId=${selectedClient}`,
        );
        return response.data;
      },
      enabled: Boolean(selectedClient && !isBiznestClient),
    });

  const uniqueDepartments = useMemo(() => {
    const departmentMap = new Map();
    employees.forEach((employee) => {
      getEmployeeDepartments(employee).forEach((department) => {
        departmentMap.set(department._id, department);
      });
    });
    return Array.from(departmentMap.values());
  }, [employees]);

  const departmentEmployees = useMemo(
    () =>
      employees.filter((employee) =>
        getEmployeeDepartments(employee).some(
          (department) =>
            getIdString(department) === String(selectedDepartment || ""),
        ),
      ),
    [employees, selectedDepartment],
  );

  useEffect(() => {
    if (!isEditModalOpen || !selectedPrintout || !uniqueDepartments.length) {
      return;
    }
    const departmentId = resolveOptionId(
      selectedPrintout.department,
      uniqueDepartments,
      (department) => department?.name,
    );
    if (departmentId && String(selectedDepartment || "") !== departmentId) {
      setValue("department", departmentId);
    }
  }, [
    isEditModalOpen,
    selectedPrintout,
    uniqueDepartments,
    selectedDepartment,
    setValue,
  ]);

  useEffect(() => {
    if (!isEditModalOpen || !selectedPrintout) return;
    const options = isBiznestClient ? departmentEmployees : clientMembers;
    if (!options.length) return;
    const personId = resolveOptionId(
      selectedPrintout.requestedBy,
      options,
      (person) => getUserName(person),
    );
    if (personId && String(selectedRequestedBy || "") !== personId) {
      setValue("requestedBy", personId);
    }
  }, [
    isEditModalOpen,
    selectedPrintout,
    isBiznestClient,
    departmentEmployees,
    clientMembers,
    selectedRequestedBy,
    setValue,
  ]);

  const filteredClientCompanies = useMemo(() => {
    const seenNames = new Set();

    return clientCompanies.filter((client) => {
      if (client?.isActive === false) return false;

      const normalizedName = (client?.clientName || "").trim().toLowerCase();
      if (!normalizedName || ["biznest", "biz nest"].includes(normalizedName)) {
        return false;
      }

      if (seenNames.has(normalizedName)) return false;
      seenNames.add(normalizedName);
      return true;
    });
  }, [clientCompanies]);

  const getUnitTabLabel = (printout) => {
    const unitRecord = printout?.unit || printout;
    const building = getBuildingCodeForRecord(printout);
    const unit = getUnitName(unitRecord).replace(
      new RegExp(`^${building}\\s+`, "i"),
      "",
    );
    return [building, unit]
      .filter((value) => value && value !== "â€”")
      .join(" ")
      .trim() || "Unassigned";
  };

  const unitTabs = useMemo(() => {
    const labels = Array.from(
      new Set([
        ...unitsData.map(getUnitTabLabel),
        ...printouts.map(getUnitTabLabel),
      ].filter(Boolean)),
    ).sort((a, b) =>
      a.localeCompare(b, undefined, { numeric: true, sensitivity: "base" }),
    );
    return [
      { label: "All", value: "all" },
      { label: "Dempo Trade Centre", value: "building:DTC" },
      { label: "Sunteck Kanaka", value: "building:ST" },
      ...labels.map((label) => ({ label, value: label })),
    ];
  }, [printouts, unitsData]);

  const filteredPrintouts = useMemo(() => {
    const startDate = dateRange[0]?.startDate
      ? dayjs(dateRange[0].startDate).startOf("day")
      : null;
    const endDate = dateRange[0]?.endDate
      ? dayjs(dateRange[0].endDate).endOf("day")
      : null;

    return printouts.filter((printout) => {
      const takenAt = dayjs(printout.takenAt);
      if (!takenAt.isValid()) return false;
      if (startDate && takenAt.isBefore(startDate)) return false;
      if (endDate && takenAt.isAfter(endDate)) return false;
      const isBuildingTab = activeUnitTab.startsWith("building:");
      const matchesActiveTab = isBuildingTab
        ? getBuildingCodeForRecord(printout) === activeUnitTab.slice(9)
        : getUnitTabLabel(printout) === activeUnitTab;
      if (activeUnitTab !== "all" && !matchesActiveTab) {
        return false;
      }
      return true;
    });
  }, [activeUnitTab, dateRange, printouts]);

  const totalQuantity = useMemo(
    () => filteredPrintouts.reduce((sum, printout) => sum + Number(printout.printoutCount || 0), 0),
    [filteredPrintouts],
  );

  const tableRows = useMemo(
    () =>
      filteredPrintouts.map((printout, index) => ({
        rawPrintout: printout,
        srNo: index + 1,
        takenBy: getTableValue(getUserName(printout.takenBy)),
        takenAt: getTableValue(formatDateTime(printout.takenAt)),
        location: getTableValue(
          getLocationName(printout.location, printout.unit),
        ),
        unit: getTableValue(getUnitName(printout.unit)),
        client: getTableValue(getCompanyName(printout.client)),
        requestedBy: getTableValue(getUserName(printout.requestedBy)),
        department: getTableValue(getDepartmentName(printout.department)),
        printoutCount: printout.printoutCount,
        remarks: getTableValue(printout?.remark),
      })),
    [filteredPrintouts],
  );

  const { mutate: deletePrintout, isPending: isDeletingPrintout } = useMutation(
    {
      mutationKey: ["deletePrintout"],
      mutationFn: async (printoutId) => {
        const response = await axios.delete(`/api/printout/${printoutId}`);
        return response.data;
      },
      onSuccess: (data) => {
        toast.success(data?.message || "Printout deleted successfully");
        setConfirmationAction(null);
        queryClient.invalidateQueries({ queryKey: ["printouts"] });
      },
      onError: (error) => {
        toast.error(
          error?.response?.data?.message ||
            "An error occurred while deleting printout",
        );
      },
    },
  );

  const { mutate: restorePrintout, isPending: isRestoringPrintout } =
    useMutation({
      mutationKey: ["restorePrintout"],
      mutationFn: async (printoutId) => {
        const response = await axios.patch(
          `/api/printout/${printoutId}/restore`,
        );
        return response.data;
      },
      onSuccess: (data) => {
        toast.success(data?.message || "Printout restored successfully");
        setConfirmationAction(null);
        queryClient.invalidateQueries({ queryKey: ["printouts"] });
      },
      onError: (error) => {
        toast.error(
          error?.response?.data?.message ||
            "An error occurred while restoring printout",
        );
      },
    });

  const { mutate: updatePrintout, isPending: isUpdatingPrintout } = useMutation(
    {
      mutationKey: ["updatePrintout"],
      mutationFn: async (formData) => {
        const payload = {
          takenAt: dayjs(formData.dateOfPrintout)
            .hour(dayjs(formData.timeOfPrintout).hour())
            .minute(dayjs(formData.timeOfPrintout).minute())
            .second(0)
            .millisecond(0)
            .toISOString(),
          location: formData.location,
          unit: formData.unit,
          client: formData.client,
          requestedBy: formData.requestedBy,
          department: isBiznestClient ? formData.department || null : null,
          printoutCount: Number(formData.printoutCount),
          remark: formData.remarks?.trim() || "",
        };

        const response = await axios.patch(
          `/api/printout/${selectedPrintout._id}`,
          payload,
        );
        return response.data;
      },
      onSuccess: (data) => {
        toast.success(data?.message || "Printout updated successfully");
        queryClient.invalidateQueries({ queryKey: ["printouts"] });
        setIsEditModalOpen(false);
        setSelectedPrintout(null);
        reset(buildDefaultValues());
      },
      onError: (error) => {
        toast.error(
          error?.response?.data?.message ||
            "An error occurred while updating printout",
        );
      },
    },
  );

  const openViewModal = (printout) => {
    setSelectedPrintout(printout.rawPrintout);
    setIsViewModalOpen(true);
  };

  const openEditModal = (printout) => {
    const rawPrintout = printout.rawPrintout;
    setSelectedPrintout(rawPrintout);
    const takenAt = dayjs(rawPrintout.takenAt);

    reset({
      takenBy: getIdString(rawPrintout.takenBy),
      dateOfPrintout: takenAt.isValid() ? takenAt : dayjs(),
      timeOfPrintout: takenAt.isValid() ? takenAt : dayjs(),
      location:
        getIdString(rawPrintout.location) || getIdString(rawPrintout.unit?.building),
      unit: getIdString(rawPrintout.unit),
      client: getIdString(rawPrintout.client),
      requestedBy: getIdString(rawPrintout.requestedBy),
      department: getIdString(rawPrintout.department),
      printoutCount: rawPrintout.printoutCount || "",
      remarks: rawPrintout.remark || "",
    });
    setIsEditModalOpen(true);
  };

  const closeViewModal = () => {
    setIsViewModalOpen(false);
    setSelectedPrintout(null);
  };

  const closeEditModal = () => {
    setIsEditModalOpen(false);
    setSelectedPrintout(null);
    reset(buildDefaultValues());
  };

  const handleClientChange = (field, value) => {
    field.onChange(value);
    setValue("department", "");
    setValue("requestedBy", "");
  };

  const handleDepartmentChange = (field, value) => {
    field.onChange(value);
    setValue("requestedBy", "");
  };

  const handleOpenCalendar = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleCloseCalendar = () => {
    setAnchorEl(null);
  };

  const handleDeletePrintout = (row) => {
    setConfirmationAction({
      type:
        row.rawPrintout.isDeleted || canPermanentlyDelete
          ? "permanent-delete"
          : "delete",
      row,
    });
  };

  const handleRestorePrintout = (row) => {
    setConfirmationAction({ type: "restore", row });
  };

  const confirmPrintoutAction = () => {
    const printoutId = confirmationAction?.row?.rawPrintout?._id;
    if (!printoutId) return;

    if (confirmationAction.type === "restore") {
      restorePrintout(printoutId);
      return;
    }

    deletePrintout(printoutId);
  };

  const confirmationContent = {
    delete: {
      title: "Delete Printout",
      message: "Are you sure you want to delete this printout entry?",
      confirmText: "Delete",
      confirmIcon: MdDeleteForever,
    },
    "permanent-delete": {
      title: "Permanently Delete Printout Item",
      message:
        "Are you sure you want to permanently delete this printout entry?",
      confirmText: "Delete",
      confirmIcon: MdDeleteForever,
    },
    restore: {
      title: "Restore Printout",
      message: "Are you sure you want to restore this printout entry?",
      confirmText: "Restore",
      confirmIcon: MdOutlineRestore,
    },
  }[confirmationAction?.type];

  const shouldShowDeletedBy =
    canPermanentlyDelete && selectedPrintout?.isDeleted;

  const columns = [
    { field: "srNo", headerName: "Sr. No.", width: 110 },
    { field: "takenBy", headerName: "Taken By", flex: 1 },
    { field: "takenAt", headerName: "Taken At", flex: 1 },
    { field: "location", headerName: "Building", flex: 1 },
    { field: "unit", headerName: "Unit", flex: 1 },
    { field: "client", headerName: "Company", flex: 1 },
    { field: "requestedBy", headerName: "Person", flex: 1 },
    { field: "department", headerName: "Department", flex: 1 },
    { field: "printoutCount", headerName: "Quantity", flex: 1 },
    { field: "remarks", headerName: "Remarks", flex: 1 },
    {
      field: "actions",
      headerName: "Action",
      pinned: "right",
      cellRenderer: ({ data }) => (
        <div className="flex items-center gap-1 h-full">
          {data.rawPrintout.isDeleted ? (
            <>
              <IconButton
                size="small"
                aria-label="View printout details"
                onClick={() => openViewModal(data)}
                className="!text-[#5f6368] hover:!bg-[#f5f5f5]"
              >
                <MdOutlineRemoveRedEye size={20} />
              </IconButton>
              <button
                type="button"
                aria-label="Restore printout"
                title="Restore printout"
                disabled={isDeletingPrintout || isRestoringPrintout}
                onClick={() => handleRestorePrintout(data)}
                className="p-1 h-7 w-7 flex items-center justify-center rounded-full text-black hover:bg-gray-200 disabled:text-gray-400 disabled:cursor-not-allowed"
              >
                <MdOutlineRestore size={22} className="shrink-0" />
              </button>
              <button
                type="button"
                aria-label="Permanently delete printout"
                title="Permanently delete printout"
                disabled={isDeletingPrintout || isRestoringPrintout}
                onClick={() => handleDeletePrintout(data)}
                className="p-1 h-7 w-7 flex items-center justify-center rounded-full text-red-600 hover:bg-red-50 disabled:text-gray-400 disabled:cursor-not-allowed"
              >
                <MdDeleteForever size={22} />
              </button>
            </>
          ) : (
            <>
              <IconButton
                size="small"
                aria-label="View printout details"
                onClick={() => openViewModal(data)}
                className="!text-[#5f6368] hover:!bg-[#f5f5f5]"
              >
                <MdOutlineRemoveRedEye size={20} />
              </IconButton>
              <button
                type="button"
                aria-label="Delete printout"
                title={
                  !canPermanentlyDelete &&
                  isPermanentDeleteDepartment(data.rawPrintout.department)
                    ? "Only Top Management or Tech Department users can delete this printout"
                    : "Delete printout"
                }
                disabled={
                  isDeletingPrintout ||
                  (!canPermanentlyDelete &&
                    isPermanentDeleteDepartment(data.rawPrintout.department))
                }
                onClick={() => handleDeletePrintout(data)}
                className="p-1 h-7 w-7 flex items-center justify-center rounded-full text-red-600 hover:bg-red-50 disabled:text-gray-400 disabled:cursor-not-allowed disabled:hover:bg-transparent"
              >
                <MdDeleteForever size={22} />
              </button>
              <ThreeDotMenu
                rowId={data.rawPrintout._id}
                menuItems={[
                  { label: "Edit", onClick: () => openEditModal(data) },
                ]}
              />
            </>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="min-w-0 w-full max-w-full p-4">
          <YearWiseTable
            containerClassName="meeting-reports-table book-meetings-table"
            tableTitle="Manage Printout"
            titleRightContent={
              <span className="inline-flex min-w-[150px] items-center justify-center rounded-lg border border-blue-200 bg-blue-100 px-4 py-2 text-base font-pmedium uppercase text-blue-800">
                Total Quantity : {totalQuantity}
              </span>
            }
            toolbarDateControls={<>
              <div className="flex items-center gap-2">
                <div className="whitespace-nowrap px-6 py-1 rounded-md border-primary border-[1px]">
                  <span className="text-gray-600 text-content font-pregular">
                    {dayjs(dateRange[0]?.startDate).format("DD MMM YYYY")}
                  </span>
                </div>
                <div className="whitespace-nowrap px-6 py-1 rounded-md border-primary border-[1px]">
                  <span className="text-gray-600 text-content font-pregular">
                    {dayjs(dateRange[0]?.endDate).format("DD MMM YYYY")}
                  </span>
                </div>
                <div
                  className="p-2 rounded-md bg-primary text-white cursor-pointer hover:bg-[#1E3D55]"
                  onClick={handleOpenCalendar}
                >
                  <MdCalendarToday size={19} />
                </div>
              </div>

          <Popover
            open={openCalendar}
            anchorEl={anchorEl}
            onClose={handleCloseCalendar}
            anchorOrigin={{
              vertical: "bottom",
              horizontal: "left",
            }}
          >
            <DateRangePicker
              ranges={dateRange}
              onChange={(item) => setDateRange([item.selection])}
              moveRangeOnFirstSelection={false}
            />
          </Popover>
            </>}
            initialDateRange={dateRange[0]}
            data={tableRows}
            columns={columns}
            search
            toolbarTabs={unitTabs}
            activeToolbarTab={activeUnitTab}
            onToolbarTabChange={setActiveUnitTab}
            showMeetingUtilityActions
            exportAllColumns
            taskExportDateTimeFormatting
            loading={isPrintoutsLoading}
            tableHeight={500}
            getRowStyle={({ data }) =>
              data?.rawPrintout?.isDeleted
                ? {
                    backgroundColor: "#eef1f5",
                    color: "#6b7280",
                    opacity: 0.82,
                  }
                : undefined
            }
            //hideFilter
            //hideTitle
            paginationPageSize={10}
            rowHeight={46}
          />

      <CommonManageModal
        open={isViewModalOpen}
        onClose={closeViewModal}
        title="Printout Details"
        mode="view"
        viewSectionTitle="Printout Details"
        viewHeightClass="h-auto max-h-[86vh]"
      >
        <div className="flex flex-col gap-3">
          <DetalisFormatted
            title="Taken By"
            detail={getUserName(selectedPrintout?.takenBy)}
          />
          {shouldShowDeletedBy ? (
            <DetalisFormatted
              title="Deleted By"
              detail={getUserName(selectedPrintout?.deletedBy)}
            />
          ) : null}
          <DetalisFormatted
            title="Taken At"
            detail={formatDateTime(selectedPrintout?.takenAt)}
          />
          <DetalisFormatted
            title="Building"
            detail={getLocationName(
              selectedPrintout?.location,
              selectedPrintout?.unit,
            )}
          />
          <DetalisFormatted
            title="Unit"
            detail={getUnitName(selectedPrintout?.unit)}
          />
          <DetalisFormatted
            title="Company"
            detail={getCompanyName(selectedPrintout?.client)}
          />
          <DetalisFormatted
            title="Person"
            detail={getUserName(selectedPrintout?.requestedBy)}
          />
          <DetalisFormatted
            title="Department"
            detail={getDepartmentName(selectedPrintout?.department)}
          />
          <DetalisFormatted
            title="Quantity"
            detail={selectedPrintout?.printoutCount}
          />
          <DetalisFormatted title="Remarks" detail={selectedPrintout?.remark} />
        </div>
      </CommonManageModal>

      <CommonManageModal
        open={isEditModalOpen}
        onClose={closeEditModal}
        title="Edit Printout"
        mode="edit"
        formId="edit-printout-form"
        formSectionTitle="Printout Details"
        onReset={closeEditModal}
        submitLabel="Save"
        submitDisabled={isUpdatingPrintout}
      >
        <form id="edit-printout-form" onSubmit={handleSubmit(updatePrintout)}>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <TextField
              size="small"
              label="Taken By"
              value={getUserName(selectedPrintout?.takenBy)}
              fullWidth
              disabled
            />

            <Controller
              name="location"
              control={control}
              rules={{ required: "Location is required" }}
              render={({ field }) => (
                <TextField
                  {...field}
                  select
                  size="small"
                  label="Location"
                  error={!!errors.location}
                  helperText={errors.location?.message}
                  fullWidth
                  onChange={(event) => {
                    field.onChange(event);
                    setValue("unit", "");
                  }}
                >
                  <MenuItem value="">Select Location</MenuItem>
                  {auth?.user?.company?.workLocations?.length ? (
                    auth.user.company.workLocations.map((location) => (
                      <MenuItem key={location._id} value={location._id}>
                        {location.buildingName}
                      </MenuItem>
                    ))
                  ) : (
                    <MenuItem disabled>No Locations Available</MenuItem>
                  )}
                </TextField>
              )}
            />

            <Controller
              name="unit"
              control={control}
              rules={{ required: "Unit is required" }}
              render={({ field }) => (
                <TextField
                  {...field}
                  select
                  size="small"
                  label="Select Unit"
                  disabled={!selectedLocation}
                  error={!!errors.unit}
                  helperText={errors.unit?.message}
                  fullWidth
                >
                  <MenuItem value="">Select Unit</MenuItem>
                  {isUnitsPending ? (
                    <MenuItem disabled>
                      <CircularProgress size={20} />
                    </MenuItem>
                  ) : (
                    unitsData
                      .filter(
                        (unit) => unit?.building?._id === selectedLocation,
                      )
                      .map((unit) => (
                        <MenuItem key={unit._id} value={unit._id}>
                          {getUnitName(unit)}
                        </MenuItem>
                      ))
                  )}
                </TextField>
              )}
            />

            <Controller
              name="client"
              control={control}
              rules={{ required: "Company is required" }}
              render={({ field }) => (
                <TextField
                  {...field}
                  select
                  size="small"
                  label="Select Company"
                  error={!!errors.client}
                  helperText={errors.client?.message}
                  fullWidth
                  onChange={(event) =>
                    handleClientChange(field, event.target.value)
                  }
                >
                  <MenuItem value="">Select Company</MenuItem>
                  <MenuItem value={companyId}>BIZNest</MenuItem>
                  {isClientsLoading ? (
                    <MenuItem disabled>
                      <CircularProgress size={20} />
                    </MenuItem>
                  ) : (
                    filteredClientCompanies.map((client) => (
                      <MenuItem key={client._id} value={client._id}>
                        {client.clientName}
                      </MenuItem>
                    ))
                  )}
                </TextField>
              )}
            />

            <Controller
              name="department"
              control={control}
              rules={{
                validate: (value) =>
                  !isBiznestClient || value ? true : "Department is required",
              }}
              render={({ field }) => (
                <TextField
                  {...field}
                  select
                  size="small"
                  label="Select Department"
                  disabled={!isBiznestClient}
                  error={!!errors.department}
                  helperText={errors.department?.message}
                  fullWidth
                  onChange={(event) =>
                    handleDepartmentChange(field, event.target.value)
                  }
                >
                  <MenuItem value="">Select Department</MenuItem>
                  {uniqueDepartments.map((department) => (
                    <MenuItem key={department._id} value={getIdString(department)}>
                      {department.name}
                    </MenuItem>
                  ))}
                </TextField>
              )}
            />

            <Controller
              name="requestedBy"
              control={control}
              rules={{ required: "Person is required" }}
              render={({ field }) => (
                <TextField
                  {...field}
                  select
                  size="small"
                  label="Select Person"
                  disabled={
                    !selectedClient || (isBiznestClient && !selectedDepartment)
                  }
                  error={!!errors.requestedBy}
                  helperText={errors.requestedBy?.message}
                  fullWidth
                >
                  <MenuItem value="">Select Person</MenuItem>
                  {isBiznestClient && isEmployeesLoading ? (
                    <MenuItem disabled>
                      <CircularProgress size={20} />
                    </MenuItem>
                  ) : null}
                  {isBiznestClient
                    ? departmentEmployees.map((employee) => (
                        <MenuItem key={employee._id} value={getIdString(employee)}>
                          {getUserName(employee)}
                        </MenuItem>
                      ))
                    : null}
                  {!isBiznestClient && isClientMembersLoading ? (
                    <MenuItem disabled>
                      <CircularProgress size={20} />
                    </MenuItem>
                  ) : null}
                  {!isBiznestClient
                    ? clientMembers.map((member) => (
                        <MenuItem key={member._id} value={getIdString(member)}>
                          {member.employeeName}
                        </MenuItem>
                      ))
                    : null}
                </TextField>
              )}
            />

            <Controller
              name="printoutCount"
              control={control}
              rules={{
                required: "Quantity is required",
                min: { value: 1, message: "Quantity must be at least 1" },
                validate: (value) =>
                  Number.isInteger(Number(value)) ||
                  "Quantity must be a whole number",
              }}
              render={({ field }) => (
                <TextField
                  {...field}
                  size="small"
                  type="number"
                  label="Quantity"
                  inputProps={{ min: 1, step: 1 }}
                  error={!!errors.printoutCount}
                  helperText={errors.printoutCount?.message}
                  fullWidth
                />
              )}
            />

            <LocalizationProvider dateAdapter={AdapterDayjs}>
              <Controller
                name="dateOfPrintout"
                control={control}
                rules={{ required: "Date is required" }}
                render={({ field }) => (
                  <DatePicker
                    {...field}
                    label="Date"
                    format="DD-MM-YYYY"
                    slotProps={{
                      textField: {
                        size: "small",
                        fullWidth: true,
                        error: !!errors.dateOfPrintout,
                        helperText: errors.dateOfPrintout?.message,
                      },
                    }}
                  />
                )}
              />
            </LocalizationProvider>

            <LocalizationProvider dateAdapter={AdapterDayjs}>
              <Controller
                name="timeOfPrintout"
                control={control}
                rules={{ required: "Time is required" }}
                render={({ field }) => (
                  <TimePicker
                    {...field}
                    label="Time"
                    slotProps={{
                      textField: {
                        size: "small",
                        fullWidth: true,
                        error: !!errors.timeOfPrintout,
                        helperText: errors.timeOfPrintout?.message,
                      },
                    }}
                  />
                )}
              />
            </LocalizationProvider>

            {/* <div className="md:col-span-2"> */}
            <Controller
              name="remarks"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  size="small"
                  label="Comment / Remark"
                  fullWidth
                  multiline
                  //minRows={3}
                />
              )}
            />
          </div>
          {/* </div> */}

        </form>
      </CommonManageModal>

      <ConfirmationModal
        open={Boolean(confirmationAction)}
        title={confirmationContent?.title}
        message={confirmationContent?.message}
        viewSectionTitle={
          confirmationAction?.type === "restore"
            ? "Restore Confirmation"
            : confirmationAction?.type === "permanent-delete"
              ? "Permanently Delete Confirmation"
              : "Delete Confirmation"
        }
        confirmText={confirmationContent?.confirmText}
        confirmIcon={confirmationContent?.confirmIcon}
        cancelIcon={MdClose}
        cancelText="No"
        isLoading={isDeletingPrintout || isRestoringPrintout}
        onClose={() => setConfirmationAction(null)}
        onConfirm={confirmPrintoutAction}
      />
    </div>
  );
};

export default ManagePrintout;
