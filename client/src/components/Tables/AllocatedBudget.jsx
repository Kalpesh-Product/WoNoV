import AttachmentFilesInput from "../AttachmentFilesInput";
import React, {
  useState,
  useMemo,
  useEffect,
  useRef,
  useCallback,
} from "react";
import dayjs from "dayjs";
import { getCurrentMonthDateRange } from "../../utils/tableFilters";
import {
  Tabs,
  Tab,
  Chip,
  IconButton,
  Popover,
  Menu,
  MenuItem,
  TextField,
  FormControl,
  Select,
} from "@mui/material";
import { DateRangePicker } from "react-date-range";
import { Add, FileDownloadOutlined } from "@mui/icons-material";
import { addDays, isWithinInterval } from "date-fns";
import {
  formatBudgetAmount as inrFormat,
  normalizeBudgetAmount,
  sumBudgetAmounts,
} from "../../utils/budgetAmounts";
import getUserName from "../../utils/getUserName";
import PrimaryButton from "../PrimaryButton";
import AgTable from "../AgTable";
import TableLoadingSkeleton from "./TableLoadingSkeleton";
//import { parseAmount } from "../../utils/parseAmount";
import WidgetSection from "../WidgetSection";
import MuiModal from "../MuiModal";
import CommonManageModal from "../Forms/CommonManageModal";
import DetalisFormatted from "../DetalisFormatted";
import PaidAmountHistory from "../PaidAmountHistory";
import ConfirmationModal from "../ConfirmationModal";
import { Controller, useFieldArray, useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
//import UploadFileInput from "../UploadFileInput";
import { useMutation, useQuery } from "@tanstack/react-query";
import { queryClient } from "../../main";
import useAxiosPrivate from "../../hooks/useAxiosPrivate";
import usePageDepartment from "../../hooks/usePageDepartment";
import useAuth from "../../hooks/useAuth";
import "react-date-range/dist/styles.css";
import "react-date-range/dist/theme/default.css";
//import { MdCalendarToday, MdNavigateNext } from "react-icons/md";
import {
  MdCalendarToday,
  MdDeleteForever,
  MdNavigateNext,
  MdOutlineRemoveRedEye,
  MdOutlineRestore,
} from "react-icons/md";
import { HiOutlineDotsHorizontal } from "react-icons/hi";
import { MdAttachFile, MdEdit, MdSave } from "react-icons/md";
import { RxCross2 } from "react-icons/rx";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { DatePicker, LocalizationProvider } from "@mui/x-date-pickers";

const TECH_DEPARTMENT_ID = "6798ba9de469e809084e2494";
const PERMANENT_DELETE_DEPARTMENTS = new Set([
  "top management",
  "tech department",
]);

const isPermanentDeleteDepartment = (department) =>
  String(department?._id || department) === TECH_DEPARTMENT_ID ||
  PERMANENT_DELETE_DEPARTMENTS.has(department?.name?.trim().toLowerCase());

const canManageBudgetDeletes = (user) =>
  (user?.role || []).some((role) => {
    const roleTitle = String(role?.roleTitle || role)
      .trim()
      .toLowerCase();

    return (
      !roleTitle.includes("employee") &&
      ["manager", "admin", "top management"].some((title) =>
        roleTitle.includes(title),
      )
    );
  });

const getBudgetCreatedAt = (row = {}) => {
  const explicitDate = row.createdAt || row._createdAt;
  if (explicitDate) {
    const timestamp = new Date(explicitDate).getTime();
    if (Number.isFinite(timestamp)) return timestamp;
  }

  // Mongo ObjectIds encode their creation time in the first four bytes.
  const id = String(row._id || row.id || "");
  if (/^[a-f\d]{24}$/i.test(id)) {
    return Number.parseInt(id.slice(0, 8), 16) * 1000;
  }

  return 0;
};

const getBudgetInvoiceFiles = (budget) => {
  if (!budget) return [];
  const files = budget.invoices?.length
    ? budget.invoices
    : budget.invoiceLinks?.length
      ? budget.invoiceLinks.map((link) => ({
          link,
          name: link === budget.invoice?.link ? budget.invoice.name : "",
        }))
      : budget.invoice?.link || budget.invoiceLink
        ? [
            {
              ...budget.invoice,
              link: budget.invoice?.link || budget.invoiceLink,
            },
          ]
        : [];

  return files
    .filter((file) => file?.link)
    .map((file, index) => ({
      ...file,
      name: file.name || `Invoice ${index + 1}`,
    }));
};

const AllocatedBudget = ({
  financialData,
  isLoading,
  variant,
  hideTitle,
  noInvoice = true,
  noFilter = false,
  annaualExpense = false,
  showInvoice = false,
  newTitle,
  enableActionMenu = false,
  filterApprovedAndPendingOnly = false,
  exportData = false,
  searchAlignment,
  exportButtonVariant,
  tableCardHeader = false,
  standardTableStyle = false,
  centerToolbarDates = false,
  tableContainerClassName = "",
  onRequestBudget,
  onDateRangeChange,
  sortRowsByCreatedAt = true,
  sortRowsAscending = false,
  tableFilterOptions = [],
}) => {
  const axios = useAxiosPrivate();
  const resolvedSearchAlignment =
    searchAlignment || (standardTableStyle ? "left" : "right");
  const resolvedExportButtonVariant =
    exportButtonVariant || (standardTableStyle ? "light" : "primary");
  const { auth } = useAuth();
  const canPermanentlyDelete = (auth?.user?.departments || []).some(
    isPermanentDeleteDepartment,
  );
  const canDeleteBudgets = canManageBudgetDeletes(auth?.user);
  const agGridRef = useRef(null);
  const [selectedTab, setSelectedTab] = useState(0);
  const [selectedTableFilter, setSelectedTableFilter] = useState("All");
  const [uploadModalOpen, setUploadModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [viewBudget, setViewBudget] = useState(null);
  const [selectedRow, setSelectedRow] = useState([]);
  const isSelectedBudgetApproved =
    String(selectedRow?.status || "")
      .trim()
      .toLowerCase() === "approved";
  const [invoiceFiles, setInvoiceFiles] = useState([]);
  const viewInvoiceFiles = useMemo(() => {
    if (!viewBudget) return [];
    const files = viewBudget.invoices?.length
      ? viewBudget.invoices
      : viewBudget.invoiceLinks?.length
        ? viewBudget.invoiceLinks.map((link) => ({
            link,
            name:
              link === viewBudget.invoice?.link ? viewBudget.invoice.name : "",
          }))
        : viewBudget.invoice?.link || viewBudget.invoiceLink
          ? [
              {
                ...viewBudget.invoice,
                link: viewBudget.invoice?.link || viewBudget.invoiceLink,
              },
            ]
          : [];
    return files
      .filter((file) => file.link)
      .map((file, index) => ({
        ...file,
        name: file.name || `Invoice ${index + 1}`,
      }));
  }, [viewBudget]);
  const [actionAnchorEl, setActionAnchorEl] = useState(null);
  const [actionRow, setActionRow] = useState(null);
  const [confirmationAction, setConfirmationAction] = useState(null);
  const [anchorEl, setAnchorEl] = useState(null);
  const openCalendar = Boolean(anchorEl);
  const handleOpenCalendar = useCallback((event) => {
    setAnchorEl(event.currentTarget);
  }, []);
  const handleCloseCalendar = useCallback(() => setAnchorEl(null), []);

  const { control, handleSubmit, reset } = useForm({
    defaultValues: {
      invoiceImage: [],
    },
  });

  const {
    control: editControl,
    handleSubmit: handleEditSubmit,
    reset: resetEdit,
  } = useForm({
    defaultValues: {
      expanseName: "",
      expanseType: "",
      paymentType: "",
      vendor: "",
      building: "",
      unit: "",
      projectedAmount: "",
      dueDate: "",
      actualAmount: "",
      gstRate: "",
      invoiceAmount: "",
      addOns: [],
      invoiceImage: [],
    },
  });

  const department = usePageDepartment();
  const editVendorDepartmentId =
    selectedRow?.departmentId || department?._id || "";
  const { data: editVendors = [], isLoading: editVendorsLoading } = useQuery({
    queryKey: ["budgetVendors", editVendorDepartmentId],
    enabled: Boolean(editModalOpen && editVendorDepartmentId),
    queryFn: async () => {
      const response = await axios.get(
        `/api/vendors/get-vendors/${editVendorDepartmentId}`,
      );
      return Array.isArray(response.data)
        ? response.data.filter(
            (vendor) =>
              vendor?.status === "Active" || vendor?._id === selectedRow?.vendorId,
          )
        : [];
    },
  });
  // Previous Tech-only exception retained for reference:
  // const isTechDepartment =
  //   String(department?._id || department) === TECH_DEPARTMENT_ID ||
  //   String(department?.name || "").trim().toLowerCase().includes("tech");
  const { data: units = [] } = useQuery({
    queryKey: ["units"],
    queryFn: async () => {
      const response = await axios.get("/api/company/fetch-units");
      return response.data;
    },
  });
  const selectedEditBuilding = useWatch({
    control: editControl,
    name: "building",
  });
  const editActualAmount = Number(useWatch({ control: editControl, name: "actualAmount" }) || 0);
  const editGstRate = Number(useWatch({ control: editControl, name: "gstRate" }) || 0);
  const editGstAmount = (editActualAmount * editGstRate) / 100;
  const editAddOns = useWatch({ control: editControl, name: "addOns" }) || [];
  const editInvoiceAmount = (
    editActualAmount +
    (editActualAmount * editGstRate) / 100 +
    editAddOns.reduce((sum, item) => sum + (Number(item?.amount) || 0), 0)
  ).toFixed(2);
  const { fields: editAddOnFields, append: appendEditAddOn, remove: removeEditAddOn } =
    useFieldArray({ control: editControl, name: "addOns" });
  const editBuildings = useMemo(
    () =>
      Array.from(
        new Map(
          units
            .filter((unit) => unit?.building?._id)
            .map((unit) => [unit.building._id, unit.building.buildingName]),
        ),
      ),
    [units],
  );
  // const onUpload = (data, row) => {
  //   const file = data.invoiceImage;
  //   if (!file || !row?.id) {
  //     toast.error("Missing file or selected row.");
  //     return;
  //   }
  //   const formData = new FormData();
  //   formData.append("invoice", file);
  //   formData.append("rowId", row.id);
  //   formData.append("departmentName", department?.name || "");
  //   uploadInvoiceMutation(formData);
  // };

  const onUpload = (data, row) => {
    const invoiceImages = Array.isArray(data.invoiceImage)
      ? data.invoiceImage
      : [];
    if (!row?.id) {
      toast.error("Missing selected row.");
      return;
    }
    const formData = new FormData();
    invoiceImages
      .filter((file) => file instanceof File)
      .forEach((file) => formData.append("invoice", file));
    formData.append(
      "retainedInvoices",
      JSON.stringify(
        invoiceImages
          .filter((file) => !(file instanceof File))
          .map(({ id, link, name, date }) => ({ id, link, name, date })),
      ),
    );
    formData.append("rowId", row.id);
    formData.append("departmentName", department?.name || "");
    uploadInvoiceMutation(formData);
  };

  const { mutate: uploadInvoiceMutation, isPending: isUploadPending } =
    useMutation({
      mutationFn: async (formData) => {
        const rowId = formData.get("rowId");
        formData.delete("rowId");
        const response = await axios.patch(
          `/api/budget/upload-budget-invoice/${rowId}`,
          formData,
          {
            headers: { "Content-Type": "multipart/form-data" },
          },
        );
        return response.data;
      },
      onSuccess: () => {
        reset();
        setUploadModalOpen(false);
        setEditModalOpen(false);
        queryClient.invalidateQueries({ queryKey: ["financeBudget"] });
        queryClient.invalidateQueries({ queryKey: ["departmentBudget"] });
      },
      onError: (error) => {
        toast.error("Failed to upload invoice.");
        console.error(error);
      },
    });

  const { mutate: updateBudgetMutation, isPending: isUpdatePending } =
    useMutation({
      mutationFn: async ({ budgetId, payload }) => {
        const response = await axios.patch(
          `/api/budget/update-budget/${budgetId}`,
          payload,
        );
        return response.data;
      },
      onSuccess: (data, { invoiceImage, row, syncInvoices }) => {
        toast.success(data.message || "Budget updated successfully");
        if (syncInvoices) {
          onUpload({ invoiceImage }, row);
        } else {
          setEditModalOpen(false);
          resetEdit();
        }
        setActionAnchorEl(null);
        setActionRow(null);
        queryClient.invalidateQueries({ queryKey: ["financeBudget"] });
        queryClient.invalidateQueries({ queryKey: ["departmentBudget"] });
      },
      onError: (error) => {
        toast.error(
          error?.response?.data?.message || "Failed to update budget",
        );
      },
    });

  const { mutate: deleteBudgetMutation, isPending: isDeletePending } =
    useMutation({
      mutationFn: async (budgetId) =>
        (await axios.delete(`/api/budget/${budgetId}`)).data,
      onSuccess: (data) => {
        toast.success(data.message || "Budget deleted successfully");
        setConfirmationAction(null);
        queryClient.invalidateQueries({ queryKey: ["financeBudget"] });
        queryClient.invalidateQueries({ queryKey: ["departmentBudget"] });
        queryClient.invalidateQueries({ queryKey: ["allBudgets"] });
        queryClient.invalidateQueries({ queryKey: ["pendingApprovalsBudget"] });
      },
      onError: (error) => {
        toast.error(
          error?.response?.data?.message || "Failed to delete budget",
        );
      },
    });

  const { mutate: restoreBudgetMutation, isPending: isRestorePending } =
    useMutation({
      mutationFn: async (budgetId) =>
        (await axios.patch(`/api/budget/${budgetId}/restore`)).data,
      onSuccess: (data) => {
        toast.success(data.message || "Budget restored successfully");
        setConfirmationAction(null);
        queryClient.invalidateQueries({ queryKey: ["financeBudget"] });
        queryClient.invalidateQueries({ queryKey: ["departmentBudget"] });
        queryClient.invalidateQueries({ queryKey: ["allBudgets"] });
        queryClient.invalidateQueries({ queryKey: ["pendingApprovalsBudget"] });
      },
      onError: (error) => {
        toast.error(
          error?.response?.data?.message || "Failed to restore budget",
        );
      },
    });

  const confirmBudgetAction = () => {
    if (!confirmationAction?.row?.id) return;
    if (confirmationAction.type === "restore") {
      restoreBudgetMutation(confirmationAction.row.id);
      return;
    }
    deleteBudgetMutation(confirmationAction.row.id);
  };

  const confirmationContent = {
    delete: {
      title: "Delete Budget",
      message: "Are you sure you want to delete this budget?",
    },
    "permanent-delete": {
      title: "Permanently Delete Budget",
      message: "Are you sure you want to permanently delete this budget?",
    },
    restore: {
      title: "Restore Budget",
      message: "Are you sure you want to restore this budget?",
    },
  }[confirmationAction?.type];

  const handleOpenActionMenu = useCallback((event, row) => {
    event.preventDefault();
    event.stopPropagation();
    setActionAnchorEl(event.currentTarget);
    setActionRow(row);
  }, []);

  const handleCloseActionMenu = useCallback(() => {
    setActionAnchorEl(null);
    setActionRow(null);
  }, []);

  const handleOpenEditModal = (row) => {
    resetEdit({
      expanseName: row.expanseName || "",
      expanseType: row.expanseType || "",
      paymentType: row.paymentType || "",
      vendor: row.vendorId || "",
      building: row.buildingId || "",
      unit: row.unitId || "",
      projectedAmount: row.projectedAmountRaw ?? row.projectedAmount ?? "",
      dueDate: row.dueDateRaw || row.dueDate || "",
      actualAmount: row.actualAmountRaw ?? "",
      gstRate: row.gstRate ?? "",
      invoiceAmount: row.invoiceAmount ?? "",
      addOns: Array.isArray(row.addOns) ? row.addOns : [],
      invoiceImage: getBudgetInvoiceFiles(row),
    });
    setSelectedRow(row);
    setEditModalOpen(true);
  };

  const onEditSubmit = (data) => {
    if (!selectedRow?.id) return;
    updateBudgetMutation({
      budgetId: selectedRow.id,
      invoiceImage: data.invoiceImage,
      row: selectedRow,
      syncInvoices: isSelectedBudgetApproved,
      payload: {
        expanseName: data.expanseName,
        expanseType: data.expanseType,
        ...(data.paymentType ? { paymentType: data.paymentType } : {}),
        vendor: data.vendor,
        unit: data.unit,
        dueDate: data.dueDate,
        gstRate: data.gstRate,
        addOns: data.addOns,
        ...(isSelectedBudgetApproved
          ? { actualAmount: data.actualAmount }
          : {}),
      },
    });
  };

  const allTypes = useMemo(() => {
    const types = new Set();
    financialData?.forEach((item) => {
      item.tableData?.rows?.forEach((row) => {
        types.add(row.expanseType || "Unknown");
      });
    });
    return ["All", ...Array.from(types)];
  }, [financialData]);

  const expenseTypes = useMemo(
    () => [
      ...new Set(
        (financialData || [])
          .flatMap((item) =>
            (item.tableData?.rows || []).map((row) => row.expanseType),
          )
          .filter((type) => type?.trim()),
      ),
    ],
    [financialData],
  );

  const [dateRange, setDateRange] = useState(() => [
    getCurrentMonthDateRange(),
  ]);
  const hasInitializedDateRangeRef = useRef(false);

  useEffect(() => {
    if (dateRange[0]) onDateRangeChange?.(dateRange[0]);
  }, [dateRange, onDateRangeChange]);

  useEffect(() => {
    if (hasInitializedDateRangeRef.current || !financialData?.length) return;

    const currentMonthStart = dayjs().startOf("month").toDate();
    const currentMonthEnd = dayjs().endOf("month").toDate();

    const currentMonthHasData = financialData.some((item) => {
      const date = new Date(item.month);
      return date >= currentMonthStart && date <= currentMonthEnd;
    });

    if (currentMonthHasData) {
      hasInitializedDateRangeRef.current = true;
      setDateRange([
        {
          startDate: currentMonthStart,
          endDate: currentMonthEnd,
          key: "selection",
        },
      ]);
    } else {
      const sortedMonths = [...financialData]
        .map((item) => new Date(item.month))
        .filter((d) => !isNaN(d))
        .sort((a, b) => b - a);
      if (sortedMonths.length > 0) {
        const latest = sortedMonths[0];
        hasInitializedDateRangeRef.current = true;
        setDateRange([
          {
            startDate: dayjs(latest).startOf("month").toDate(),
            endDate: dayjs(latest).endOf("month").toDate(),
            key: "selection",
          },
        ]);
      }
    }
  }, [financialData]);

  const validDateSet = useMemo(() => {
    const set = new Set();
    financialData?.forEach((fd) => {
      const date = dayjs(fd.month);
      if (date.isValid()) {
        set.add(date.format("YYYY-MM-DD"));
      }
    });
    return set;
  }, [financialData]);

  const filteredRows = useMemo(() => {
    if (!dateRange.length) return [];
    const { startDate, endDate } = dateRange[0];
    return (
      financialData
        .filter((fd) => {
          const date = new Date(fd.month);
          return isWithinInterval(date, { start: startDate, end: endDate });
        })
        //.flatMap((fd) => fd.tableData?.rows || []);
        .flatMap((fd) => fd.tableData?.rows || [])
        .sort((first, second) => {
          if (!sortRowsByCreatedAt) return 0;

          const createdAtDifference = sortRowsAscending
            ? getBudgetCreatedAt(first) - getBudgetCreatedAt(second)
            : getBudgetCreatedAt(second) - getBudgetCreatedAt(first);
          if (createdAtDifference !== 0) return createdAtDifference;

          // Break same-second ObjectId timestamp ties by the ObjectId itself.
          return sortRowsAscending
            ? String(first._id || first.id || "").localeCompare(
                String(second._id || second.id || ""),
              )
            : String(second._id || second.id || "").localeCompare(
                String(first._id || first.id || ""),
              );
        })
        .filter((row) => {
          const normalizedStatus = String(row?.status || "")
            .trim()
            .toLowerCase();
          const normalizedFilter = String(selectedTableFilter || "All")
            .trim()
            .toLowerCase();

          if (normalizedFilter === "approved") return normalizedStatus === "approved";
          if (normalizedFilter === "pending") return normalizedStatus === "pending";
          if (normalizedFilter === "projected") {
            return normalizeBudgetAmount(row?.projectedAmountRaw ?? row?.projectedAmount) > 0;
          }
          if (normalizedFilter === "actual") {
            return normalizeBudgetAmount(row?.actualAmountRaw ?? row?.actualAmount) > 0;
          }

          if (!filterApprovedAndPendingOnly) return true;

          return (
            normalizedStatus === "approved" || normalizedStatus === "pending"
          );
        })
        .map((row, index) => ({
          ...row,
          ...(sortRowsByCreatedAt && {
            createdAt: row.createdAt || new Date(getBudgetCreatedAt(row)),
          }),
          srNo: index + 1,
        }))
    );
  }, [
    financialData,
    dateRange,
    filterApprovedAndPendingOnly,
    sortRowsByCreatedAt,
    sortRowsAscending,
    selectedTableFilter,
  ]);

  const tableColumns = useMemo(() => {
    const sample = financialData?.[0]?.tableData?.columns || [];
    // const base = [...sample];
    const base = sample.map((column) => {
      if (column.field === "actualAmount") {
        return {
          ...column,
          valueFormatter: (params) =>
            inrFormat(params.data?.actualAmountRaw ?? params.value),
        };
      }
      if (column.field === "gstRate") {
        return {
          ...column,
          valueFormatter: (params) =>
            params.value === 0 || params.value ? `${params.value}%` : "-",
        };
      }
      if (column.field === "invoiceAmount") {
        return {
          ...column,
          valueFormatter: (params) =>
            params.value == null ? "-" : inrFormat(params.value),
        };
      }
      if (column.field === "addOnsSummary") {
        return {
          ...column,
          valueFormatter: (params) => params.value || "-",
        };
      }
      if (column.field === "invoiceStatus") {
        return {
          ...column,
          cellRenderer: (params) => {
            // if (params.data?.invoiceAttached && params.data?.invoiceLink) {
            //   return (
            //     <a
            //       href={params.data.invoiceLink}
            //       target="_blank"
            //       rel="noreferrer"
            //       className="font-medium text-primary underline"
            //     >
            //       Uploaded
            //     </a>
            //   );
            const links = params.data?.invoiceLinks?.length
              ? params.data.invoiceLinks
              : params.data?.invoiceLink
                ? [params.data.invoiceLink]
                : [];
            if (params.data?.invoiceAttached && links.length) {
              return (
                <span className="inline-flex items-center gap-2">
                  <a
                    href={links[0]}
                    target="_blank"
                    rel="noreferrer"
                    className="font-medium text-primary underline"
                  >
                    Uploaded
                  </a>
                  {links.length > 1 && (
                    <button
                      type="button"
                      className="font-medium text-primary underline"
                      aria-label={`View all ${links.length} invoice files`}
                      onClick={() =>
                        setInvoiceFiles(
                          links.map((link, index) => ({
                            link,
                            name:
                              params.data.invoices?.find(
                                (file) => file.link === link,
                              )?.name || `Invoice ${index + 1}`,
                          })),
                        )
                      }
                    >
                      +{links.length - 1} more
                    </button>
                  )}
                </span>
              );
            }

            return <span className="text-content">Not Uploaded</span>;
          },
        };
      }
      if (column.field !== "status") return column;

      return {
        ...column,
        cellRenderer: (params) => {
          const status = String(params.value || "Unknown");
          const normalizedStatus = status.trim().toLowerCase();

          const statusColorMap = {
            approved: { backgroundColor: "#DCFCE7", color: "#166534" },
            rejected: { backgroundColor: "#FEE2E2", color: "#991B1B" },
            pending: { backgroundColor: "#FEF3C7", color: "#92400E" },
          };

          const { backgroundColor, color } = statusColorMap[
            normalizedStatus
          ] || {
            backgroundColor: "#E5E7EB",
            color: "#374151",
          };

          return (
            <Chip
              label={status}
              size="small"
              style={{ backgroundColor, color, fontWeight: 500 }}
            />
          );
        },
      };
    });
    if (!noInvoice) {
      base.push({
        field: "actions",
        headerName: "Actions",
        pinned: "right",
        cellRenderer: (params) => {
          if (enableActionMenu) {
            return (
              <div className="p-2 flex gap-2 items-center">
                <button
                  type="button"
                  className="text-subtitle cursor-pointer"
                  aria-label="View budget details"
                  title="View budget details"
                  onClick={() => setViewBudget(params.data)}
                >
                  <MdOutlineRemoveRedEye />
                </button>
                {params.data.isDeleted && canDeleteBudgets ? (
                  <button
                    type="button"
                    aria-label="Restore budget"
                    title="Restore budget"
                    disabled={isDeletePending || isRestorePending}
                    onClick={() =>
                      setConfirmationAction({
                        type: "restore",
                        row: params.data,
                      })
                    }
                    className="p-1 h-7 w-7 flex items-center justify-center rounded-full text-black hover:bg-gray-200 disabled:text-gray-400 disabled:cursor-not-allowed"
                  >
                    <MdOutlineRestore size={22} />
                  </button>
                ) : null}
                {params.data.status === "Pending" && canDeleteBudgets && (
                  <button
                    type="button"
                    aria-label="Delete budget"
                    title={
                      params.data.isDeleted
                        ? "Permanently delete budget"
                        : "Delete budget"
                    }
                    disabled={isDeletePending || isRestorePending}
                    onClick={() =>
                      setConfirmationAction({
                        type:
                          params.data.isDeleted || canPermanentlyDelete
                            ? "permanent-delete"
                            : "delete",
                        row: params.data,
                      })
                    }
                    className="p-1 h-7 w-7 flex items-center justify-center rounded-full text-red-600 hover:bg-red-50 disabled:text-gray-400 disabled:cursor-not-allowed disabled:hover:bg-transparent"
                  >
                    <MdDeleteForever size={22} />
                  </button>
                )}
                {!params.data.isDeleted && (
                  // Previous disable logic retained for reference:
                  // disabled={
                  //   !isTechDepartment &&
                  //   (params.data.invoiceAttached === true ||
                  //     params.data.invoiceAttached === "true")
                  // }
                  <IconButton
                    disabled={false}
                    onClick={(event) =>
                      handleOpenActionMenu(event, params.data)
                    }
                  >
                    <HiOutlineDotsHorizontal />
                  </IconButton>
                )}
              </div>
            );
          }
          const invoiceAttached =
            params.data.invoiceAttached === true ||
            params.data.invoiceAttached === "true";
          const status = params.data.status;
          const isApproved = status === "Approved";
          const isRejected = status === "Rejected";
          return (
            <div className="p-2">
              {isApproved && !invoiceAttached ? (
                <PrimaryButton
                  title="Upload Invoice"
                  externalStyles="p-2"
                  handleSubmit={() => {
                    setSelectedRow(params.data);
                    setUploadModalOpen(true);
                  }}
                />
              ) : (
                <span className="text-content">
                  {invoiceAttached
                    ? "Invoice Uploaded"
                    : isRejected
                      ? "Rejected"
                      : ""}
                </span>
              )}
            </div>
          );
        },
      });
    }
    if (sortRowsByCreatedAt) {
      base.unshift({
        field: "id",
        hide: true,
        sort: sortRowsAscending ? "asc" : "desc",
        sortIndex: 1,
        suppressCsvExport: true,
        suppressExcelExport: true,
      });
      base.unshift({
        field: "createdAt",
        hide: true,
        sort: sortRowsAscending ? "asc" : "desc",
        sortIndex: 0,
        suppressCsvExport: true,
        suppressExcelExport: true,
      });
    }
    return base;
  }, [
    canPermanentlyDelete,
    canDeleteBudgets,
    enableActionMenu,
    financialData,
    handleOpenActionMenu,
    isDeletePending,
    isRestorePending,
    sortRowsByCreatedAt,
    sortRowsAscending,
    // isTechDepartment,
    noInvoice,
  ]);

  console.log("filtered ata : ", filteredRows);

  const disabledRows = useMemo(
    () => filteredRows.filter((row) => row.isDeleted),
    [filteredRows],
  );

  const totalActualAmount = useMemo(() => {
    return sumBudgetAmounts(filteredRows, "actualAmount");
  }, [filteredRows]);

  const totalProjectedAmount = useMemo(() => {
    return sumBudgetAmounts(filteredRows, "projectedAmount");
  }, [filteredRows]);

  const disabledActualAmount = useMemo(
    () => sumBudgetAmounts(disabledRows, "actualAmount"),
    [disabledRows],
  );
  const disabledProjectedAmount = useMemo(
    () => sumBudgetAmounts(disabledRows, "projectedAmount"),
    [disabledRows],
  );

  const handleExportPass = useCallback(() => {
    if (!agGridRef.current) return;

    agGridRef.current.api.exportDataAsCsv({
      fileName: `${newTitle || "budget-details"}.csv`,
      columnKeys: tableColumns
        .map((column) => column.field)
        .filter((field) => field && field !== "actions"),
      processCellCallback: (params) => {
        const field = params?.column?.getColDef?.()?.field || "";
        const value = params?.value;

        if (value === null || value === undefined) return "";

        const normalizedField = field.toLowerCase();
        const shouldPreserveAsText =
          normalizedField.includes("date") ||
          normalizedField.includes("time") ||
          /(at)$/i.test(field);

        const stringValue = String(value);

        if (!shouldPreserveAsText) return stringValue;

        return stringValue.startsWith("'") ? stringValue : `'${stringValue}`;
      },
    });
  }, [newTitle, tableColumns]);

  const getBudgetRowStyle = useCallback(
    ({ data }) =>
      data?.isDeleted
        ? {
            backgroundColor: "#eef1f5",
            color: "#6b7280",
            opacity: 0.82,
          }
        : undefined,
    [],
  );

  const dateControls = useMemo(
    () => (
      <>
        <div className="flex justify-center items-center gap-2 xl:col-start-2">
          {dateRange.length > 0 && dateRange[0] && (
            <div className="flex flex-wrap items-center gap-2">
              {/* Date information here */}

              <div className="flex flex-wrap items-center gap-2">
                <div className="whitespace-nowrap px-6 py-1 rounded-md border-primary border-[1px]">
                  <span className="text-gray-600 text-content font-pregular">
                    {dateRange.length > 0 &&
                      dateRange[0] &&
                      dayjs(dateRange[0].startDate).format("DD MMM YYYY")}
                  </span>{" "}
                </div>

                <div className="whitespace-nowrap px-6 py-1 rounded-md border-primary border-[1px]">
                  <span className="text-gray-600 text-content font-pregular">
                    {dateRange.length > 0 &&
                      dateRange[0] &&
                      dayjs(dateRange[0].endDate).format("DD MMM YYYY")}
                  </span>
                </div>
              </div>
              <div
                className="p-2 rounded-md bg-primary text-white cursor-pointer hover:bg-[#1E3D55]"
                onClick={handleOpenCalendar}
              >
                <MdCalendarToday size={19} />
              </div>
            </div>
          )}
        </div>
        <Popover
          open={openCalendar}
          anchorEl={anchorEl}
          onClose={handleCloseCalendar}
          anchorOrigin={{ vertical: "bottom", horizontal: "left" }}
        >
          {dateRange.length > 0 && (
            <DateRangePicker
              onChange={(item) => setDateRange([item.selection])}
              moveRangeOnFirstSelection={false}
              ranges={dateRange}
              direction="vertical"
              dayContentRenderer={(date) => {
                const dateStr = dayjs(date).format("YYYY-MM-DD");
                const hasData = validDateSet.has(dateStr);
                return (
                  <div className="overflow-hidden">
                    <div
                      style={{
                        backgroundColor: hasData ? "white" : "transparent",
                        borderBottom: hasData ? "4px solid #1E3D73" : "",
                        borderTopLeftRadius: "5px",
                        borderTopRightRadius: "5px",
                        height: "25px",
                        width: "25px",
                        fontWeight: hasData ? "bold" : "normal",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      {date.getDate()}
                    </div>
                  </div>
                );
              }}
            />
          )}
        </Popover>
      </>
    ),
    [
      anchorEl,
      dateRange,
      handleCloseCalendar,
      handleOpenCalendar,
      openCalendar,
      validDateSet,
    ],
  );

  const toolbarButtons = useMemo(
    () => (
      <>
        {tableFilterOptions.length > 0 && (
          <TextField
            select
            size="small"
            label="Select Filter"
            value={selectedTableFilter}
            onChange={(event) => setSelectedTableFilter(event.target.value)}
            className="table-toolbar-filter-select shrink-0"
            sx={{ width: 190, backgroundColor: "#fff" }}
          >
            {tableFilterOptions.map((option) => (
              <MenuItem key={option} value={option}>
                {option}
              </MenuItem>
            ))}
          </TextField>
        )}
        {onRequestBudget && (
          <PrimaryButton
            title="Request Budget"
            handleSubmit={onRequestBudget}
            icon={Add}
            iconColor="#fff"
            iconSize={20}
          />
        )}
      </>
    ),
    [onRequestBudget, selectedTableFilter, tableFilterOptions],
  );

  const exportControls = useMemo(
    () => exportData ? (
      <IconButton
        aria-label="Export table"
        title="Export"
        onClick={handleExportPass}
        sx={{
          width: 36,
          height: 36,
          border: `1px solid ${resolvedExportButtonVariant === "light" ? "#dfe6ef" : "#0A2472"}`,
          borderRadius: "12px",
          bgcolor: resolvedExportButtonVariant === "light" ? "#fff" : "#0A2472",
          color: resolvedExportButtonVariant === "light" ? "#0A2472" : "#fff",
          boxShadow: "0 1px 3px rgba(15, 23, 42, 0.12)",
          "&:hover": {
            bgcolor: resolvedExportButtonVariant === "light" ? "#f5f8ff" : "#081d5b",
          },
        }}
      >
        <FileDownloadOutlined />
      </IconButton>
    ) : undefined,
    [exportData, resolvedExportButtonVariant, handleExportPass],
  );

  const sectionTitle =
    annaualExpense
      ? "Annual Expenses"
      : newTitle === "BIZ Nest EXPENSE DETAILS" && dateRange[0]?.startDate
        ? `${newTitle} - ${dayjs(dateRange[0].startDate).format("MMMM - YYYY").toUpperCase()}`
        : newTitle || "BIZ Nest DEPARTMENT WISE EXPENSE DETAILS";
  const hasFourSummaryChips = canPermanentlyDelete && disabledRows.length > 0;
  const summaryChipSpacing = hasFourSummaryChips
    ? "whitespace-nowrap text-[clamp(12px,0.75vw,13px)] px-2 py-1.5"
    : "text-sm px-3 py-1.5";
  const budgetSummaryTotalChipClass = `flex gap-1 justify-center items-center uppercase bg-[#e5e7eb] text-[#4b5563] font-pmedium rounded-lg border border-[#cbd5e1] ${summaryChipSpacing}`;
  const budgetSummaryActualChipClass = `flex gap-1 justify-center items-center uppercase bg-[#d8f0df] text-[#16784d] font-pmedium rounded-lg border border-[#a9ddba] ${summaryChipSpacing}`;

  const headerSummary = (
    <div className="flex min-w-0 max-w-full flex-wrap items-center justify-end gap-2">
      <span className="text-body text-slate-800 font-pmedium">
        <div className={budgetSummaryTotalChipClass}>
          <div>Projected :</div>
          <div>INR {inrFormat(totalProjectedAmount)}</div>
        </div>
      </span>
      <span className="text-body text-green-800 font-pmedium">
        <div className={budgetSummaryActualChipClass}>
          <div>Actual :</div>
          <div>INR {inrFormat(totalActualAmount)}</div>
        </div>
      </span>
      {hasFourSummaryChips && (
        <>
          <span className="text-body text-slate-800 font-pmedium">
            <div className={budgetSummaryTotalChipClass}>
              <div>Disabled Projected :</div>
              <div>INR {inrFormat(disabledProjectedAmount)}</div>
            </div>
          </span>
          <span className="text-body text-slate-800 font-pmedium">
            <div className={budgetSummaryTotalChipClass}>
              <div>Disabled Actual :</div>
              <div>INR {inrFormat(disabledActualAmount)}</div>
            </div>
          </span>
        </>
      )}
    </div>
  );

  const budgetTable = (
    <div className="flex flex-col gap-4 rounded-md">
      <AgTable
        containerClassName={[
          standardTableStyle
            ? "meeting-reports-table book-meetings-table"
            : "",
          tableContainerClassName,
        ]
          .filter(Boolean)
          .join(" ")}
        useMeetingTableCard={!standardTableStyle}
        standardToolbarStyle={standardTableStyle}
        compactToolbar={standardTableStyle}
        tableTitle={tableCardHeader ? sectionTitle : undefined}
        titleRightContent={tableCardHeader ? headerSummary : undefined}
        titleDivider={tableCardHeader || standardTableStyle}
        titleFontSize={tableCardHeader && hasFourSummaryChips ? "clamp(17px, 1.1vw, 20px)" : undefined}
        toolbarDateControls={dateControls}
        centerToolbarDates={centerToolbarDates}
        toolbarActions={toolbarButtons}
        exportAction={exportControls}
        exportButtonVariant={resolvedExportButtonVariant}
        showDateControls={false}
        search
        searchAlignment={resolvedSearchAlignment}
        rowHeight={standardTableStyle ? 46 : 50}
        data={filteredRows}
        columns={tableColumns}
        tableRef={agGridRef}
        tableHeight={350}
        getRowStyle={getBudgetRowStyle}
      />
    </div>
  );

  if (isLoading) {
    if (annaualExpense) {
      const expenseColumns = tableColumns.length
        ? tableColumns
        : [
            { field: "srNo", width: 100 },
            { field: "expanseName", flex: 1 },
            { field: "expanseType", flex: 1 },
            { field: "projectedAmount", flex: 1 },
            { field: "actualAmount", flex: 1 },
            { field: "dueDate", flex: 1 },
            { field: "status", flex: 1 },
          ];

      return (
        <WidgetSection title="Annual Expenses" border>
          <div className="w-full min-w-0 space-y-4" aria-busy="true">
            <div className="grid min-w-0 grid-cols-1 items-center gap-3 md:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)]">
              <div className="h-10 w-full max-w-64 animate-pulse rounded-md bg-gray-100" />
              <div className="flex items-center justify-center gap-2">
                <div className="h-9 w-28 animate-pulse rounded-md bg-gray-100" />
                <div className="h-9 w-28 animate-pulse rounded-md bg-gray-100" />
                <div className="h-9 w-9 animate-pulse rounded-md bg-gray-100" />
              </div>
              <div className="h-9 w-20 animate-pulse rounded-md bg-gray-100 md:justify-self-end" />
            </div>
            <div className="min-w-0 overflow-hidden rounded-md">
              <AgTable
                data={[]}
                columns={expenseColumns}
                loading
                showTableControls={false}
                hideTitle
                searchAlignment={resolvedSearchAlignment}
                tableHeight={350}
              />
            </div>
          </div>
        </WidgetSection>
      );
    }

    return (
      <div className="w-full min-w-0 overflow-hidden rounded-lg border border-gray-200" aria-busy="true">
        <TableLoadingSkeleton columns={tableColumns.length ? tableColumns : Array.from({ length: 7 }, (_, index) => ({ field: `loading-${index}`, flex: 1 }))} />
      </div>
    );
  }

  return (
    <>
      {tableCardHeader ? budgetTable : <WidgetSection
        title={sectionTitle}
        // TitleAmount={`INR ${inrFormat(totalActualAmount)}`}
        TitleAmountGreen={`INR ${inrFormat(totalActualAmount)}`}
        greenTitle="Actual"
        TitleAmountTotal={`INR ${inrFormat(totalProjectedAmount)}`}
        totalTitle="Projected"
        additionalSummaryChips={
          canPermanentlyDelete && disabledRows.length > 0
            ? [
                {
                  title: "Disabled Projected",
                  value: `INR ${inrFormat(disabledProjectedAmount)}`,
                  style: {
                    backgroundColor: "#B0C4DE",
                    borderColor: "#B0C4DE",
                    color: "#1f2937",
                  },
                },
                {
                  title: "Disabled Actual",
                  value: `INR ${inrFormat(disabledActualAmount)}`,
                  style: {
                    backgroundColor: "#7FFFD4",
                    borderColor: "#7FFFD4",
                    color: "#1f2937",
                  },
                },
              ]
            : []
        }
        summaryChipVariant="budget"
        className={standardTableStyle ? "standard-widget-table" : ""}
        flushBody={standardTableStyle}
        titleClassName={standardTableStyle ? "!text-title" : ""}
        border
      >
        {budgetTable}
      </WidgetSection>}

      {viewBudget && (
        <CommonManageModal
          open={Boolean(viewBudget)}
          onClose={() => setViewBudget(null)}
          title="Request Budget Details"
          mode="view"
          headerIcon={MdOutlineRemoveRedEye}
          viewSectionTitle="Budget Request Details"
          viewWidthClass="w-[min(95vw,768px)]"
        >
          <div className="space-y-3 break-words">
            <DetalisFormatted
              title="Expense Name"
              detail={viewBudget.expanseName || "-"}
            />
            <DetalisFormatted
              title="Requested By"
              detail={getUserName(viewBudget.requestedBy)}
            />
            <DetalisFormatted
              title="Expense Type"
              detail={viewBudget.expanseType || "-"}
            />
            <DetalisFormatted
              title="Payment Type"
              detail={viewBudget.paymentType || "-"}
            />
            <DetalisFormatted
              title="Projected Amount"
              detail={`INR ${inrFormat(normalizeBudgetAmount(viewBudget.projectedAmountRaw ?? viewBudget.projectedAmount))}`}
            />
            <DetalisFormatted
              title="Actual Amount"
              detail={`INR ${inrFormat(normalizeBudgetAmount(viewBudget.actualAmountRaw ?? viewBudget.actualAmount))}`}
            />
            <DetalisFormatted
              title="GST Rate"
              detail={viewBudget.gstRate === 0 || viewBudget.gstRate ? `${viewBudget.gstRate}%` : "-"}
            />
            <DetalisFormatted
              title="Invoice Amount"
              detail={viewBudget.invoiceAmount == null ? "-" : `INR ${inrFormat(viewBudget.invoiceAmount)}`}
            />
            <DetalisFormatted
              title="Add-ons"
              detail={viewBudget.addOns?.length
                ? viewBudget.addOns.map((addon) => `${addon.name}: INR ${inrFormat(addon.amount)}`).join(", ")
                : "-"}
            />
            <DetalisFormatted
              title="Paid Amount"
              detail={`INR ${inrFormat(viewBudget.financeAmountRaw || 0)}`}
            />
            <DetalisFormatted
              title="Paid Amount History"
              detail={
                <PaidAmountHistory
                  history={viewBudget.financeAmountHistory}
                  currentAmount={viewBudget.financeAmountRaw}
                  currentDate={viewBudget.financeAmountDate}
                />
              }
            />
            <DetalisFormatted
              title="Remaining Amount"
              detail={`INR ${inrFormat(viewBudget.remainingAmountRaw ?? (normalizeBudgetAmount(viewBudget.actualAmountRaw ?? viewBudget.actualAmount) - Number(viewBudget.financeAmountRaw || 0)))}`}
            />
            <DetalisFormatted
              title="Unit"
              detail={viewBudget.unitName || "-"}
            />
            <DetalisFormatted title="Unit No" detail={viewBudget.unit || "-"} />
            <DetalisFormatted
              title="Building"
              detail={viewBudget.building || "-"}
            />
            <DetalisFormatted
              title="Due Date"
              detail={
                viewBudget.dueDateRaw && dayjs(viewBudget.dueDateRaw).isValid()
                  ? new Date(viewBudget.dueDateRaw).toLocaleDateString(
                      "en-IN",
                      {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                      },
                    )
                  : viewBudget.dueDate || "-"
              }
            />
            <DetalisFormatted
              title="Invoice Name"
              detail={`${viewInvoiceFiles.length} ${viewInvoiceFiles.length === 1 ? "file" : "files"} uploaded`}
            />
            <DetalisFormatted
              title="Invoice Date"
              detail={
                viewBudget.invoiceDate &&
                dayjs(viewBudget.invoiceDate).isValid()
                  ? new Date(viewBudget.invoiceDate).toLocaleDateString(
                      "en-IN",
                      {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                      },
                    )
                  : "-"
              }
            />
            <DetalisFormatted
              title="Approval Status"
              detail={viewBudget.status || "-"}
            />
            <DetalisFormatted
              title="Invoice Status"
              detail={
                viewBudget.invoiceAttached === true ||
                viewBudget.invoiceAttached === "true" ||
                viewInvoiceFiles.length > 0
                  ? "Uploaded"
                  : "Not Uploaded"
              }
            />
            <DetalisFormatted
              title="Invoice File"
              detailClassName="!flex !flex-row !flex-wrap !items-center !whitespace-normal"
              detail={
                viewInvoiceFiles.length ? (
                  <span className="flex w-full min-w-0 flex-row flex-wrap items-center gap-2">
                    {viewInvoiceFiles.map((file, index) => (
                      <Chip
                        key={file.id || `${file.link}-${index}`}
                        component="a"
                        href={file.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        clickable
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
                      />
                    ))}
                  </span>
                ) : (
                  "-"
                )
              }
            />
            {viewBudget.isDeleted ? (
              <DetalisFormatted
                title="Deleted By"
                detail={getUserName(viewBudget.deletedBy)}
              />
            ) : null}
          </div>
        </CommonManageModal>
      )}

      <MuiModal
        open={uploadModalOpen}
        onClose={() => setUploadModalOpen(false)}
        title="Upload Invoice"
      >
        <form
          onSubmit={handleSubmit((data) => onUpload(data, selectedRow))}
          className="space-y-4"
        >
          <Controller
            name="invoiceImage"
            control={control}
            // render={({ field }) => (
            //   <UploadFileInput
            //     value={field.value}
            //     onChange={field.onChange}
            //     allowedExtensions={["pdf"]}
            //     previewType="pdf"
            //   />
            // )}
            render={({ field }) => (
              <AttachmentFilesInput {...field} id="budget-invoice-upload" />
            )}
          />
          <div className="text-right">
            <PrimaryButton
              title="Submit"
              type="submit"
              isLoading={isUploadPending}
              disabled={isUploadPending}
            />
          </div>
        </form>
      </MuiModal>
      <Menu
        anchorEl={actionAnchorEl}
        open={Boolean(actionAnchorEl)}
        onClose={handleCloseActionMenu}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
        transformOrigin={{ vertical: "top", horizontal: "right" }}
        slotProps={{
          paper: {
            sx: {
              mt: 0.8,
              minWidth: 120,
              borderRadius: "8px",
              overflow: "hidden",
              boxShadow: "0 8px 18px rgba(15, 23, 42, 0.18)",
            },
          },
          list: { sx: { p: 0 } },
        }}
      >
        {/* (For edit & upload invoice button) */}
        <MenuItem
          sx={{
            justifyContent: "flex-start",
            fontWeight: 500,
            color: "#1E3D73",
            py: 1.1,
            // borderBottom:
            //   actionRow?.status === "Approved" ? "1px solid #D1D5DB" : "none",
          }}
          onClick={() => {
            if (actionRow) {
              handleOpenEditModal(actionRow);
            }
            handleCloseActionMenu();
          }}
        >
          Edit
        </MenuItem>

        {/* For Only Edit Button  */}
        {/* {actionRow?.status !== "Approved" && (
    <MenuItem
      sx={{
        justifyContent: "flex-start",
        fontWeight: 500,
        color: "#1E3D73",
        py: 1.1,
      }}
      onClick={() => {
        if (actionRow) {
          handleOpenEditModal(actionRow);
        }
        handleCloseActionMenu();
      }}
    >
      Edit
    </MenuItem>
  )} */}

        {/* For  Only Upload Invoice Button */}
        {/* {actionRow?.status === "Approved" && (
    <MenuItem
      sx={{
        justifyContent: "flex-start", // 👉 left side
        fontWeight: 500,
        color: "#1E3D73",
        py: 1.1,
      }}
      onClick={() => {
        setSelectedRow(actionRow);
        setUploadModalOpen(true);
        handleCloseActionMenu();
      }}
    >
      Upload Invoice
    </MenuItem>
  )} */}
      </Menu>
      <CommonManageModal
        open={editModalOpen}
        onClose={() => setEditModalOpen(false)}
        title="Edit Request Budget"
        onReset={() => selectedRow && handleOpenEditModal(selectedRow)}
        formId="edit-request-budget-form"
        mode="edit"
        headerIcon={MdEdit}
        sectionIcon={MdEdit}
        formSectionTitle="Budget Information"
        submitLabel="Save Changes"
        submitIcon={MdSave}
        submitDisabled={isUpdatePending || isUploadPending}
        submitLoading={isUpdatePending || isUploadPending}
      >
        <form id="edit-request-budget-form" onSubmit={handleEditSubmit(onEditSubmit)} className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <Controller
            name="expanseName"
            control={editControl}
            render={({ field }) => (
              <TextField
                {...field}
                label="Expense Name"
                fullWidth
                size="small"
              />
              // <TextField {...field} label="Expense Name" fullWidth size="small" disabled />
            )}
          />

          <Controller
            name="expanseType"
            control={editControl}
            render={({ field }) => (
              <FormControl fullWidth>
                <Select {...field} size="small" displayEmpty>
                  <MenuItem value="" disabled>
                    Select Expense Type
                  </MenuItem>
                  {expenseTypes.map((type) => (
                    <MenuItem key={type} value={type}>
                      {type}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            )}
          />

          {/* Payment Type field is retained for future use but hidden from the edit form. */}
          {/*
            <Controller
              name="paymentType"
              control={editControl}
              render={({ field }) => (
                <FormControl fullWidth>
                  <Select {...field} size="small" displayEmpty>
                    <MenuItem value="" disabled>
                      Select Payment Type
                    </MenuItem>
                    <MenuItem value="One Time">One Time</MenuItem>
                    <MenuItem value="Recurring">Recurring</MenuItem>
                  </Select>
                </FormControl>
              )}
            />
          */}

          <Controller
            name="building"
            control={editControl}
            render={({ field }) => (
              <FormControl fullWidth>
                {/* <Select {...field} size="small" displayEmpty disabled>
                  <MenuItem value={field.value || ""}>
                    {field.value || "Select Building"}
                  </MenuItem> */}
                <Select {...field} size="small" displayEmpty>
                  <MenuItem value="" disabled>
                    Select Building
                  </MenuItem>
                  {editBuildings.map(([id, name]) => (
                    <MenuItem key={id} value={id}>
                      {name}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            )}
          />

          <Controller
            name="unit"
            control={editControl}
            render={({ field }) => (
              <FormControl fullWidth>
                {/* <Select {...field} size="small" displayEmpty disabled>
                  <MenuItem value={field.value || ""}>
                    {field.value || "Select Unit"}
                  </MenuItem> */}
                <Select {...field} size="small" displayEmpty>
                  <MenuItem value="" disabled>
                    Select Unit
                  </MenuItem>
                  {units
                    .filter(
                      (unit) => unit?.building?._id === selectedEditBuilding,
                    )
                    .map((unit) => (
                      <MenuItem key={unit._id} value={unit._id}>
                        {unit.unitNo}
                      </MenuItem>
                    ))}
                </Select>
              </FormControl>
            )}
          />

          <Controller
            name="vendor"
            control={editControl}
            render={({ field, fieldState }) => (
              <FormControl fullWidth error={!!fieldState.error}>
                <Select
                  {...field}
                  size="small"
                  displayEmpty
                  disabled={editVendorsLoading}
                >
                  <MenuItem value="">
                    {editVendorsLoading ? "Loading Vendors..." : "No Vendor (Optional)"}
                  </MenuItem>
                  {editVendors.map((vendor) => (
                    <MenuItem key={vendor._id} value={vendor._id}>
                      {vendor.companyName || vendor.name}
                    </MenuItem>
                  ))}
                </Select>
                {fieldState.error && (
                  <p className="mt-1 text-xs text-red-600">
                    {fieldState.error.message}
                  </p>
                )}
              </FormControl>
            )}
          />

          <Controller
            name="dueDate"
            control={editControl}
            render={({ field }) => (
              <LocalizationProvider dateAdapter={AdapterDayjs}>
                <DatePicker
                  label="Due Date"
                  format="DD-MM-YYYY"
                  value={field.value ? dayjs(field.value) : null}
                  onChange={(date) =>
                    field.onChange(date ? date.toISOString() : null)
                  }
                  slotProps={{
                    textField: {
                      fullWidth: true,
                      size: "small",
                    },
                  }}
                />
              </LocalizationProvider>
            )}
          />

          <Controller
            name="projectedAmount"
            control={editControl}
            render={({ field }) => (
              <TextField
                {...field}
                label="Projected Amount"
                fullWidth
                size="small"
                className={isSelectedBudgetApproved ? undefined : "md:col-span-2"}
                disabled
              />
            )}
          />

          {isSelectedBudgetApproved && (
            <>
          <Controller
            name="actualAmount"
            control={editControl}
            rules={isSelectedBudgetApproved ? {
              required: "Actual amount is required",
              pattern: {
                value: /^[0-9]+(\.[0-9]{1,2})?$/,
                message: "Enter a valid amount",
              },
            } : undefined}
            render={({ field, fieldState }) => (
              <TextField
                {...field}
                label="Actual Amount"
                fullWidth
                size="small"
                disabled={!isSelectedBudgetApproved}
                error={!!fieldState.error}
                helperText={fieldState.error?.message}
              />
            )}
          />

          <Controller
            name="gstRate"
            control={editControl}
            render={({ field }) => (
              <FormControl fullWidth size="small">
                <TextField
                  {...field}
                  type="number"
                  label="Select GST (%)"
                  size="small"
                  inputProps={{ min: 0, step: "0.01" }}
                />
                {editGstRate > 0 && (
                  <div className="mt-1 text-xs font-medium text-green-600">
                    GST: INR {inrFormat(editGstAmount)}
                  </div>
                )}
              </FormControl>
            )}
          />

          <Controller
            name="invoiceAmount"
            control={editControl}
            render={({ field }) => (
              <TextField {...field} value={editInvoiceAmount} label="Invoice Amount" fullWidth size="small" disabled />
            )}
          />

          {editAddOnFields.length > 0 && (
            <div className="col-span-full space-y-3">
              {editAddOnFields.map((item, index) => (
                <div key={item.id} className="grid grid-cols-[1fr_1fr_auto] gap-3 items-center">
                  <Controller name={`addOns.${index}.name`} control={editControl} render={({ field }) => <TextField {...field} label={`Add-on ${index + 1}`} fullWidth size="small" />} />
                  <Controller name={`addOns.${index}.amount`} control={editControl} render={({ field }) => <TextField {...field} label="Amount" type="number" inputProps={{ min: 0, step: "0.01" }} fullWidth size="small" />} />
                  <IconButton type="button" aria-label="Remove add-on" onClick={() => removeEditAddOn(index)} sx={{ color: "#dc2626" }}><RxCross2 /></IconButton>
                </div>
              ))}
            </div>
          )}

          <div className={`${editAddOnFields.length ? "col-span-full -mt-2" : "md:col-start-2 -mt-3"} flex justify-end`}>
            <button
              type="button"
              className="text-sm font-medium text-[#1E3D73] hover:text-[#142b52]"
              onClick={() => appendEditAddOn({ name: "", amount: "" })}
            >
              + Add add-on
            </button>
          </div>
            </>
          )}

          {isSelectedBudgetApproved && (
            <div className="col-span-full">
              <Controller
                name="invoiceImage"
                control={editControl}
                // render={({ field }) => (
                //   <UploadFileInput
                //     value={field.value}
                //     onChange={field.onChange}
                //     allowedExtensions={["pdf"]}
                //     previewType="pdf"
                //   />
                // )}
                render={({ field }) => (
                  <AttachmentFilesInput {...field} id="edit-budget-invoice-upload" />
                )}
              />
            </div>
          )}
        </form>
      </CommonManageModal>
      <CommonManageModal
        open={invoiceFiles.length > 0}
        onClose={() => setInvoiceFiles([])}
        title="Invoice Files"
        mode="view"
        headerIcon={MdAttachFile}
        viewSectionTitle="Attached Documents"
        viewWidthClass="w-[min(94vw,768px)]"
        viewHeightClass="h-auto max-h-[86vh]"
      >
        <div className="flex w-full flex-wrap gap-2">
          {invoiceFiles.map((file, index) => (
            <Chip
              key={`${file.link}-${index}`}
              component="a"
              href={file.link}
              target="_blank"
              rel="noreferrer"
              clickable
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
            />
          ))}
        </div>
      </CommonManageModal>
      <ConfirmationModal
        open={Boolean(confirmationAction)}
        onClose={() => setConfirmationAction(null)}
        onConfirm={confirmBudgetAction}
        title={confirmationContent?.title}
        message={confirmationContent?.message}
        confirmText={
          confirmationAction?.type === "restore" ? "Restore" : "Delete"
        }
        confirmIcon={
          confirmationAction?.type === "restore"
            ? MdOutlineRestore
            : MdDeleteForever
        }
        isLoading={isDeletePending || isRestorePending}
      />
    </>
  );
};

export default AllocatedBudget;
