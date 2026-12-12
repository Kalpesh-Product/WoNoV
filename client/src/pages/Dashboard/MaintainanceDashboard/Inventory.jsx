import { useEffect, useMemo, useState } from "react";
import PrimaryButton from "../../../components/PrimaryButton";
import { useMutation, useQuery } from "@tanstack/react-query";
import useAxiosPrivate from "../../../hooks/useAxiosPrivate";
import MuiModal from "../../../components/MuiModal";
import { Controller, useForm, useWatch } from "react-hook-form";
import {
  Box,
  FormControl,
  FormHelperText,
  InputLabel,
  MenuItem,
  Select,
  TextField,
} from "@mui/material";
import {
  Add,
  CategoryOutlined,
  CancelOutlined,
  Inventory2Outlined,
  RadioButtonCheckedOutlined,
} from "@mui/icons-material";
import { toast } from "sonner";
import DetalisFormatted from "../../../components/DetalisFormatted";
import PageFrame from "../../../components/Pages/PageFrame";
import YearWiseTable from "../../../components/Tables/YearWiseTable";
import CommonManageModal from "../../../components/Forms/CommonManageModal";
import { FormSection } from "../../../components/Forms/FormLayout";
import SummaryCards from "../../../components/SummaryCards";
import usePageDepartment from "../../../hooks/usePageDepartment";
import { queryClient } from "../../../main";
import { inrFormat } from "../../../utils/currencyFormat";
import AgTable from "../../../components/AgTable";
import TableDateFilter from "../../../components/TableDateFilter";
import { filterTableRows } from "../../../utils/tableFilters";
import StatusChip from "../../../components/StatusChip";
import { PERMISSIONS } from "../../../constants/permissions";
import { isAlphanumeric, noOnlyWhitespace } from "../../../utils/validators";
import ThreeDotMenu from "../../../components/ThreeDotMenu";
import formatDateTime from "../../../utils/formatDateTime";
import useAuth from "../../../hooks/useAuth";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import ConfirmationModal from "../../../components/ConfirmationModal";
import {
  MdClose,
  MdDeleteForever,
  MdAddBox,
  MdInventory2,
  MdOutlineCategory,
  MdOutlineRemoveRedEye,
  MdOutlineRestore,
  MdSave,
} from "react-icons/md";
import AdminLoadingSkeleton from "../AdminDashboard/AdminLoadingSkeleton";
import {
  DEFAULT_PAGE_SIZE,
  PAGE_SIZE_OPTIONS,
} from "../../../constants/pagination";

const canManageDeletedCategories = (auth) =>
  (auth?.user?.departments || []).some(
    (department) =>
      ["67b2cf85b9b6ed5cedeb9a2e", "6798ba9de469e809084e2494"].includes(
        String(department?._id || department),
      ) ||
      ["top management", "tech department"].includes(
        department?.name?.trim().toLowerCase(),
      ),
  );

const normalizeUnitNo = (value) =>
  String(value || "")
    .trim()
    .toUpperCase()
    .replace(/^ST\s*/i, "")
    .replace(/\s+/g, " ");

const normalizeBuildingName = (value) =>
  String(value || "")
    .trim()
    .toLowerCase()
    .replace(/\bunits?\b/g, "")
    .replace(/\btrade centre\b/g, "trade center")
    .replace(/\s+/g, " ")
    .trim();
const isMongoObjectId = (value) => /^[a-f\d]{24}$/i.test(String(value || ""));
function getUnitAssignedDisplayValue(inventory) {
  if (!inventory) return 0;

  // Use the allocation recorded on this row. A unit-consumption row stores
  // zero, so its closing balance changes without appearing as a new assign.
  if (
    inventory.assignedUnits !== undefined &&
    inventory.assignedUnits !== null
  ) {
    return Number(inventory.assignedUnits) || 0;
  }

  const hasConsumption = Array.isArray(inventory.consumptions)
    ? inventory.consumptions.length > 0
    : false;

  if (hasConsumption) return 0;

  const currentRemaining = Number(
    inventory.newRemainingUnitValue ??
      inventory.remainingNewPurchaseInventoryUnits ??
      inventory.remainingUnits ??
      inventory.closingInventoryUnits ??
      0,
  );
  const previousRemaining = Number(
    inventory.lastRemainingUnitValue ??
      inventory.remainingOpeningInventoryUnits ??
      0,
  );

  const assignedValue = currentRemaining - previousRemaining;
  return assignedValue > 0 ? assignedValue : currentRemaining || 0;
}

function getInventoryConsumedValue(inventory) {
  return Number(
    inventory?.consumedValue ??
      inventory?.newConsumedUnitValue ??
      inventory?.totalConsumed ??
      inventory?.consumedNewPurchaseInventoryUnits ??
      0,
  );
}

function getInventoryAddedValue(inventory) {
  if (getInventoryConsumedValue(inventory) > 0) return 0;

  return Number(
    inventory?.addedValue ?? inventory?.newPurchaseUnits ?? 0,
  );
}

function getUnitInventorySummaryValues(rows = []) {
  const summaryRows = Array.isArray(rows) ? rows : [];

  return summaryRows.reduce(
    (acc, row) => {
      acc.assigned += Number(getUnitAssignedDisplayValue(row) || 0);
      acc.consumed += Number(
        row?.newConsumedUnitValue ??
          row?.consumedNewPurchaseInventoryUnits ??
          row?.totalConsumed ??
          0,
      );
      acc.remaining += Number(
        row?.newRemainingUnitValue ??
          row?.remainingNewPurchaseInventoryUnits ??
          row?.closingInventoryUnits ??
          0,
      );
      return acc;
    },
    { assigned: 0, consumed: 0, remaining: 0 },
  );
}

// const Inventory = ({ forcedBuildingTab = null }) => {
const Inventory = ({ forcedBuildingTab = null, overallBuildingTab = null }) => {
  const { auth } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  //const { unitNo: unitNoParam } = useParams();
  const { unitNo: unitNoParam } = useParams();
  const userPermissions = useMemo(
    () => auth?.user?.permissions?.permissions || [],
    [auth?.user?.permissions?.permissions],
  );
  const canManageDeleted = canManageDeletedCategories(auth);
  //const userPermissions = auth?.user?.permissions?.permissions || [];
  const department = usePageDepartment();

  const axios = useAxiosPrivate();
  const [modalMode, setModalMode] = useState("add");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
  const [categoryModalMode, setCategoryModalMode] = useState("add");
  const [isAddItemModalOpen, setIsAddItemModalOpen] = useState(false);
  const [itemModalMode, setItemModalMode] = useState("add");
  const [selectedAsset, setSelectedAsset] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [categoryAction, setCategoryAction] = useState(null);
  const [categoryStatusFilter, setCategoryStatusFilter] = useState("all");
  const [selectedItem, setSelectedItem] = useState(null);
  const [itemAction, setItemAction] = useState(null);
  const [itemStatusFilter, setItemStatusFilter] = useState("all");
  const [overallBuildingFilter, setOverallBuildingFilter] = useState("all");
  const [selectedUnit, setSelectedUnit] = useState(null);
  const [selectedBuildingTab, setSelectedBuildingTab] = useState(
    forcedBuildingTab || "sunteck",
  );
  const [unitDateRanges, setUnitDateRanges] = useState({ sunteck: null, dempo: null });
  const unitDateRange = unitDateRanges[selectedBuildingTab] || null;

  const isAdminInventoryPath = location.pathname.includes(
    "/app/dashboard/admin-dashboard/inventory",
  );

  const isItInventoryPath = location.pathname.includes(
    "/app/dashboard/IT-dashboard/inventory",
  );

  const isCafeInventoryPath = location.pathname.includes(
    "/app/dashboard/cafe-dashboard/inventory",
  );

  const inventoryTabPermissions = useMemo(() => {
    if (isAdminInventoryPath) {
      return {
        sunteck: PERMISSIONS.ADMIN_INVENTORY_SUNTECK_UNITS_TABS.value,
        dempo: PERMISSIONS.ADMIN_INVENTORY_DEMPO_TRADE_CENTRE_UNITS_TABS.value,
      };
    }

    if (isItInventoryPath) {
      return {
        sunteck: PERMISSIONS.IT_INVENTORY_SUNTECK_UNITS_TABS.value,
        dempo: PERMISSIONS.IT_INVENTORY_DEMPO_TRADE_CENTRE_UNITS_TABS.value,
      };
    }

    if (isCafeInventoryPath) {
      return {
        sunteck: PERMISSIONS.CAFE_INVENTORY_SUNTECK_UNITS_TABS.value,
        dempo: PERMISSIONS.CAFE_INVENTORY_DEMPO_TRADE_CENTRE_UNITS_TABS.value,
      };
    }

    return {
      sunteck: PERMISSIONS.MAINTENANCE_INVENTORY_SUNTECK_UNITS_TABS.value,
      dempo:
        PERMISSIONS.MAINTENANCE_INVENTORY_DEMPO_TRADE_CENTRE_UNITS_TABS.value,
    };
  }, [isAdminInventoryPath, isCafeInventoryPath, isItInventoryPath]);

  const canViewSunteckUnits = userPermissions.includes(
    inventoryTabPermissions.sunteck,
  );

  const canViewDempoUnits = userPermissions.includes(
    inventoryTabPermissions.dempo,
  );

  const blockedUnitsByTab = useMemo(
    () => ({
      sunteck: [],
      dempo: ["605 A", "603 A"],
    }),
    [],
  );

  useEffect(() => {
    if (forcedBuildingTab) {
      setSelectedBuildingTab(forcedBuildingTab);
      setSelectedUnit(null);
    }
  }, [forcedBuildingTab]);

  const tabOptions = useMemo(
    () => [
      {
        key: "sunteck",
        label: "Sunteck Kanaka Units",
        buildingName: "Sunteck Kanaka",
        buildingAliases: ["sunteck kanaka", "sunteck"],
        isAllowed: canViewSunteckUnits,
      },
      {
        key: "dempo",
        label: "Dempo Trade Center",
        buildingName: "Dempo Trade Center",
        buildingAliases: ["dempo trade center", "dempo trade centre", "dempo"],
        isAllowed: canViewDempoUnits,
      },
    ],
    [canViewDempoUnits, canViewSunteckUnits],
  );

  useEffect(() => {
    const firstAllowedTab = tabOptions.find((tab) => tab.isAllowed);
    if (!firstAllowedTab) return;

    if (
      !tabOptions.some(
        (tab) => tab.key === selectedBuildingTab && tab.isAllowed,
      )
    ) {
      setSelectedBuildingTab(firstAllowedTab.key);
      setSelectedUnit(null);
    }
  }, [selectedBuildingTab, tabOptions]);

  const {
    handleSubmit,
    control,
    formState: { errors },
    reset: resetAddInventory,
    setValue: setAddValue,
  } = useForm({
    mode: "onChange",
    defaultValues: {
      itemName: "",
      department: "",
      openingInventoryUnits: 0,
      openingPerUnitPrice: 0,
      openingInventoryValue: 0,
      newPurchaseUnits: "",
      newPurchasePerUnitPrice: "",
      newPurchaseInventoryValue: "",
      category: "",
      addedByName: "",
      date: "",
      buildingName: "",
      unitNo: "",
    },
  });

  const {
    handleSubmit: handleCategorySubmit,
    control: categoryControl,
    formState: { errors: categoryErrors },
    reset: resetCategoryForm,
  } = useForm({
    mode: "onChange",
    defaultValues: {
      categoryName: "",
    },
  });

  const {
    handleSubmit: handleCategoryEditSubmit,
    control: categoryEditControl,
    formState: { errors: categoryEditErrors },
    reset: resetCategoryEditForm,
  } = useForm({
    mode: "onChange",
    defaultValues: {
      categoryName: "",
      status: "true",
    },
  });

  const {
    handleSubmit: handleAddItemSubmit,
    control: addItemControl,
    formState: { errors: addItemErrors },
    reset: resetAddItemForm,
  } = useForm({
    mode: "onChange",
    defaultValues: {
      category: "",
      itemName: "",
    },
  });

  const {
    handleSubmit: handleItemEditSubmit,
    control: itemEditControl,
    formState: { errors: itemEditErrors },
    reset: resetItemEditForm,
    getValues: getItemEditValues,
  } = useForm({
    mode: "onChange",
    defaultValues: {
      category: "",
      itemName: "",
      status: "true",
    },
  });

  const {
    handleSubmit: handleUpdate,
    control: updateControl,
    formState: { errors: updateErrors },
    setValue,
    reset: resetUpdateInventory,
  } = useForm({
    mode: "onChange",
    defaultValues: {
      addedByName: "",
      date: "",
      buildingName: "",
      unitNo: "",
      itemName: "",
      department: "",
      openingInventoryUnits: "",
      openingPerUnitPrice: "",
      openingInventoryValue: "",
      lastConsumedUnitValue: "",
      lastRemainingUnitValue: 0,
      newPurchaseUnits: "",
      newPurchasePerUnitPrice: "",
      newPurchaseInventoryValue: "",
      newConsumedUnitValue: "",
      newRemainingUnitValue: 0,
      closingInventoryUnits: 0,
      category: "",
    },
  });

  const currentUserName =
    `${auth?.user?.firstName || ""} ${auth?.user?.lastName || ""}`.trim() ||
    auth?.user?.name ||
    auth?.user?.email ||
    "N/A";

  const currentDate = useMemo(() => new Date().toISOString().split("T")[0], []);

  const defaultBuildingName = useMemo(() => {
    const workLocations = auth?.user?.company?.workLocations;
    if (Array.isArray(workLocations) && workLocations.length > 0) {
      const firstLocation = workLocations[0];

      if (typeof firstLocation === "string") {
        return firstLocation;
      }

      if (typeof firstLocation === "object" && firstLocation?.buildingName) {
        return firstLocation.buildingName;
      }
    }

    return auth?.user?.buildingName || "N/A";
  }, [auth?.user?.buildingName, auth?.user?.company?.workLocations]);

  const defaultUnitNo = useMemo(() => {
    return auth?.user?.workLocation || auth?.user?.unitNo || "N/A";
  }, [auth?.user?.unitNo, auth?.user?.workLocation]);

  const selectedTabBuildingName = useMemo(() => {
    if (selectedBuildingTab === "sunteck") return "Sunteck Kanaka";
    if (selectedBuildingTab === "dempo") return "Dempo Trade Center";
    return "";
  }, [selectedBuildingTab]);

  const scopedOverallBuildingName = useMemo(() => {
    if (overallBuildingTab === "sunteck") return "Sunteck Kanaka";
    if (overallBuildingTab === "dempo") return "Dempo Trade Center";
    return "";
  }, [overallBuildingTab]);

  const selectedTabConfig = useMemo(
    () => tabOptions.find((tab) => tab.key === selectedBuildingTab),
    [selectedBuildingTab, tabOptions],
  );

  const inventoryRootView = useMemo(() => {
    const pathname = location.pathname.toLowerCase();

    const isCategoryPath = pathname.endsWith("/category");
    const isItemPath = pathname.endsWith("/item");
    const isNestedSunteckUnitPath =
      /\/overall-st-inventory\/sunteck-kanaka-units(?:\/|$)/i.test(pathname);
    const isNestedDempoUnitPath =
      /\/overall-dtc-inventory\/dempo-trade-center(?:\/|$)/i.test(pathname);
    const isStandaloneUnitPath =
      /\/sunteck-kanaka-units(?:\/|$)/i.test(pathname) ||
      /\/dempo-trade-center(?:\/|$)/i.test(pathname);

    if (!unitNoParam && isCategoryPath) return "category";
    if (!unitNoParam && isItemPath) return "item";

    // Unit routes must stay in the building view even though they live under
    // /overall-st-inventory or /overall-dtc-inventory.
    if (
      isNestedSunteckUnitPath ||
      isNestedDempoUnitPath ||
      isStandaloneUnitPath
    ) {
      return "building";
    }

    if (/\/overall(?:-st|-dtc)?-inventory(?:\/|$)/i.test(pathname)) {
      return "overall";
    }

    return "building";
  }, [location.pathname, unitNoParam]);

  useEffect(() => {
    if (inventoryRootView !== "building") {
      setSelectedUnit(null);
    }
  }, [inventoryRootView]);

  useEffect(() => {
    //setValue("itemName", selectedAsset?.itemName);
    setValue(
      "itemName",
      modalMode === "inventoryEdit"
        ? selectedAsset?.itemId || selectedAsset?.itemName?._id || ""
        : selectedAsset?.itemName,
    );
    setValue("department", selectedAsset?.department);
    setValue("openingInventoryUnits", selectedAsset?.openingInventoryUnits);
    setValue("openingPerUnitPrice", selectedAsset?.openingPerUnitPrice);
    setValue("openingInventoryValue", selectedAsset?.openingInventoryValue);
    setValue("lastConsumed", selectedAsset?.lastConsumed ?? "");
    setValue(
      "remainingOpeningInventoryUnits",
      inventoryRootView === "overall"
        ? (selectedAsset?.remainingOpeningInventoryUnits ?? 0)
        : getUnitAssignedDisplayValue(selectedAsset),
    );
    setValue("newPurchaseUnits", selectedAsset?.newPurchaseUnits);
    setValue("newPurchasePerUnitPrice", selectedAsset?.newPurchasePerUnitPrice);
    setValue(
      "newPurchaseInventoryValue",
      selectedAsset?.newPurchaseInventoryValue,
    );
    setValue(
      "newConsumedUnitValue",
      // selectedAsset?.consumedNewPurchaseInventoryUnits ?? "",
    );
    setValue(
      "remainingNewPurchaseInventoryUnits",
      selectedAsset?.newRemainingUnitValue ??
        selectedAsset?.remainingNewPurchaseInventoryUnits ??
        selectedAsset?.remainingUnits ??
        selectedAsset?.closingInventoryUnits ??
        0,
      //selectedAsset?.remainingNewPurchaseInventoryUnits ?? 0,
    );
    setValue(
      "closingInventoryUnits",
      selectedAsset?.closingInventoryUnits ?? 0,
    );
    setValue("addedByName", selectedAsset?.addedByName || currentUserName);
    setValue(
      "date",
      selectedAsset?.dateRaw
        ? new Date(selectedAsset.dateRaw).toISOString().split("T")[0]
        : currentDate,
    );
    setValue(
      "buildingName",
      selectedAsset?.buildingName ||
        selectedAsset?.unit?.building?.buildingName ||
        selectedAsset?.unit?.buildingName ||
        selectedUnit?.building?.buildingName ||
        selectedUnit?.buildingName ||
        selectedTabConfig?.buildingName ||
        defaultBuildingName,
    );
    setValue(
      "unitNo",
      inventoryRootView === "overall"
        ? selectedAsset?.unitId ||
            selectedAsset?.unit?._id ||
            selectedUnit?._id ||
            ""
        : selectedAsset?.unit?.unitNo ||
            selectedAsset?.unitNo ||
            selectedUnit?.unitNo ||
            selectedTabConfig?.unitNo ||
            defaultUnitNo ||
            "",
    );
    setValue("categoryName", selectedAsset?.categoryName || "");
    setValue("categoryId", selectedAsset?.categoryId || null);
    setValue(
      "category",
      selectedAsset?.category?._id ||
        selectedAsset?.categoryId ||
        selectedAsset?.category ||
        "",
    );
  }, [
    currentDate,
    currentUserName,
    defaultBuildingName,
    defaultUnitNo,
    inventoryRootView,
    modalMode,
    selectedAsset,
    selectedAsset?.unit?.building?.buildingName,
    selectedAsset?.unit?.buildingName,
    selectedTabConfig?.buildingName,
    selectedTabConfig?.unitNo,
    selectedUnit?.building?.buildingName,
    selectedUnit?.buildingName,
    selectedUnit?.unitNo,
    selectedUnit?._id,
    setValue,
  ]);

  const openingUnits = useWatch({ control, name: "openingInventoryUnits" });
  const openingUnitPrice = useWatch({ control, name: "openingPerUnitPrice" });
  const selectedItemForAdd = useWatch({ control, name: "itemName" });
  const newPurchaseUnits = useWatch({ control, name: "newPurchaseUnits" });
  const newPurchaseUnitPrice = useWatch({
    control,
    name: "newPurchasePerUnitPrice",
  });
  const selectedCategoryForAdd = useWatch({ control, name: "category" });
  const selectedBuildingForAdd = useWatch({ control, name: "buildingName" });

  const updateOpeningUnits = useWatch({
    control: updateControl,
    name: "openingInventoryUnits",
  });
  const updateOpeningUnitPrice = useWatch({
    control: updateControl,
    name: "openingPerUnitPrice",
  });
  const updateNewPurchaseUnits = useWatch({
    control: updateControl,
    name: "newPurchaseUnits",
  });
  const updateNewPurchaseUnitPrice = useWatch({
    control: updateControl,
    name: "newPurchasePerUnitPrice",
  });
  const updateLastConsumedUnits = useWatch({
    control: updateControl,
    name: "lastConsumedUnitValue",
  });
  const updateNewConsumedUnits = useWatch({
    control: updateControl,
    name: "newConsumedUnitValue",
  });
  const updateAssignedUnitNo = useWatch({
    control: updateControl,
    name: "unitNo",
  });
  const selectedCategoryForUpdate = useWatch({
    control: updateControl,
    name: "category",
  });
  const updateRemainingNewPurchaseUnits = useWatch({
    control: updateControl,
    name: "remainingNewPurchaseInventoryUnits",
  });

  useEffect(() => {
    const units = Number(openingUnits) || 0;
    const price = Number(openingUnitPrice) || 0;
    setAddValue("openingInventoryValue", units * price, {
      shouldDirty: true,
      shouldValidate: true,
    });
  }, [openingUnits, openingUnitPrice, setAddValue]);

  useEffect(() => {
    const units = Number(newPurchaseUnits) || 0;
    const price = Number(newPurchaseUnitPrice) || 0;
    setAddValue("newPurchaseInventoryValue", units * price, {
      shouldDirty: true,
      shouldValidate: true,
    });
  }, [newPurchaseUnits, newPurchaseUnitPrice, setAddValue]);

  useEffect(() => {
    const units = Number(updateOpeningUnits) || 0;
    const price = Number(updateOpeningUnitPrice) || 0;
    setValue("openingInventoryValue", units * price, {
      shouldDirty: true,
      shouldValidate: true,
    });
  }, [setValue, updateOpeningUnitPrice, updateOpeningUnits]);

  useEffect(() => {
    const units = Number(updateNewPurchaseUnits) || 0;
    const price = Number(updateNewPurchaseUnitPrice) || 0;
    setValue("newPurchaseInventoryValue", units * price, {
      shouldDirty: true,
      shouldValidate: true,
    });
  }, [setValue, updateNewPurchaseUnitPrice, updateNewPurchaseUnits]);

  useEffect(() => {
    const openingUnitsVal = Number(updateOpeningUnits) || 0;
    const lastConsumedUnits = Number(updateLastConsumedUnits) || 0;
    const computedLastRemainingUnits = openingUnitsVal - lastConsumedUnits;

    setValue(
      "lastRemainingUnitValue",
      computedLastRemainingUnits >= 0 ? computedLastRemainingUnits : 0,
      {
        shouldDirty: true,
        shouldValidate: true,
      },
    );
  }, [setValue, updateLastConsumedUnits, updateOpeningUnits]);

  useEffect(() => {
    const newConsumedUnits = Number(updateNewConsumedUnits) || 0;
    const baseRemainingNewPurchaseUnits = Number(
      // selectedAsset?.remainingNewPurchaseInventoryUnits,
      selectedAsset?.newRemainingUnitValue ??
        selectedAsset?.remainingNewPurchaseInventoryUnits ??
        selectedAsset?.remainingUnits ??
        selectedAsset?.closingInventoryUnits,
    );
    const remainingNewPurchaseUnits = Number(updateRemainingNewPurchaseUnits);
    const safeBaseRemaining = Number.isFinite(baseRemainingNewPurchaseUnits)
      ? baseRemainingNewPurchaseUnits
      : Number.isFinite(remainingNewPurchaseUnits)
        ? remainingNewPurchaseUnits
        : 0;

    const computedNewRemainingUnits = safeBaseRemaining - newConsumedUnits;

    setValue(
      "remainingNewPurchaseInventoryUnits",
      computedNewRemainingUnits >= 0 ? computedNewRemainingUnits : 0,
      {
        shouldDirty: true,
        shouldValidate: true,
      },
    );
  }, [
    setValue,
    updateNewConsumedUnits,
    updateRemainingNewPurchaseUnits,
    selectedAsset,
  ]);

  const { data: inventoryData, isPending: isInventoryLoading } = useQuery({
    queryKey: ["maintainance-inventory", department?._id, "include-deleted"],
    enabled: Boolean(department?._id),
    queryFn: async () => {
      const response = await axios.get(
        `/api/inventory/get-inventories?department=${department._id}&includeDeleted=true`,
      );

      return response.data.data.map((item) => {
        const safeDate =
          item.date ||
          item.createdAt ||
          item.updatedAt ||
          new Date().toISOString();

        // Fix: Check if addedBy has actual name properties
        const hasAddedByName =
          item.addedBy &&
          (item.addedBy.firstName ||
            item.addedBy.lastName ||
            item.addedBy.name ||
            item.addedBy.email);

        return {
          ...item,
          itemName: item?.itemName?.name || item?.itemName || "N/A",
          itemId: item?.itemName?._id || null,
          departmentId:
            item?.department?._id ||
            (typeof item?.department === "string" ? item.department : null) ||
            item?.departmentId ||
            null,
          departmentName:
            item?.department?.name ||
            item?.department?.departmentName ||
            item?.departmentName ||
            (typeof item?.department === "string" ? item.department : "") ||
            "",
          unitId:
            item?.unit?._id ||
            (typeof item?.unit === "string" ? item.unit : null),
          unitNo: item?.unit?.unitNo || item?.unitNo || "",
          unitName: item?.unit?.unitName || "",
          buildingName:
            item?.unit?.buildingName ||
            item?.buildingName ||
            item?.unit?.building?.buildingName ||
            "",
          date: safeDate,
          dateRaw: safeDate,
          categoryId: item.category?._id || null,
          // Fix: Handle both string and object category
          categoryName:
            item.Category ||
            (typeof item.category === "string"
              ? item.category
              : item.category?.categoryName) ||
            "N/A",
          lastConsumedUnitValue:
            item?.lastConsumedUnitValue ??
            item?.consumedOpenInventoryUnits ??
            item?.lastConsumed ??
            0,
          lastRemainingUnitValue:
            item?.lastRemainingUnitValue ??
            item?.remainingInventoryUnits ??
            item?.remainingOpeningInventoryUnits ??
            0,
          newConsumedUnitValue:
            item?.newConsumedUnitValue ??
            item?.consumedNewPurchaseInventoryUnits ??
            item?.totalConsumed ??
            0,
          newRemainingUnitValue:
            item?.newRemainingUnitValue ??
            item?.remainingNewPurchaseInventoryUnits ??
            item?.remainingUnits ??
            item?.closingInventoryUnits ??
            0,
          // Fix: Properly check for addedBy name
          addedByName: hasAddedByName
            ? [
                item.addedBy.firstName,
                item.addedBy.middleName,
                item.addedBy.lastName,
              ]
                .filter(Boolean)
                .join(" ") ||
              item.addedBy.name ||
              item.addedBy.email ||
              "N/A"
            : "N/A",
          addedOn: item.createdAt || item.date || item.updatedAt || null,
        };
      });
    },
  });

  const isItemMasterRecord = (item) => {
    const openingUnits = Number(item?.openingInventoryUnits || 0);
    const openingPrice = Number(item?.openingPerUnitPrice || 0);
    const openingValue = Number(item?.openingInventoryValue || 0);
    const newUnits = Number(item?.newPurchaseUnits || 0);
    const newUnitPrice = Number(item?.newPurchasePerUnitPrice || 0);
    const newValue = Number(item?.newPurchaseInventoryValue || 0);
    const closingUnits = Number(item?.closingInventoryUnits || 0);

    return (
      openingUnits === 0 &&
      openingPrice === 0 &&
      openingValue === 0 &&
      newUnits === 0 &&
      newUnitPrice === 0 &&
      newValue === 0 &&
      closingUnits === 0
    );
  };

  const inventoryTableData = useMemo(() => {
    if (!Array.isArray(inventoryData)) return [];
    if (!overallBuildingTab) return inventoryData;

    const scopedBuildingName =
      overallBuildingTab === "sunteck"
        ? "Sunteck Kanaka"
        : "Dempo Trade Center";
    const scopedBuildingKey = normalizeBuildingName(scopedBuildingName);

    return inventoryData.filter(
      (item) =>
        normalizeBuildingName(
          item?.buildingName ||
            item?.unit?.buildingName ||
            item?.unit?.building?.buildingName ||
            "",
        ) === scopedBuildingKey,
    );
  }, [inventoryData, overallBuildingTab]);
  //   return inventoryData;
  // }, [inventoryData]);

  const { data: inventoryCategories = [], isPending: categoriesPending } =
    useQuery({
      queryKey: ["inventory-categories", department?._id, canManageDeleted],
      queryFn: async () => {
        if (!department?._id) {
          return [];
        }
        const response = await axios.get(
          `/api/category/get-category?departmentId=${department._id}&appliesTo=inventory&includeDeleted=${canManageDeleted}`,
        );
        return response.data;
      },
    });

  useEffect(() => {
    if (
      !["edit", "assign", "inventoryEdit"].includes(modalMode) ||
      !selectedAsset ||
      !inventoryCategories.length
    ) {
      // if (modalMode !== "edit" || !selectedAsset || !inventoryCategories.length) {
      return;
    }

    const selectedCategoryId =
      selectedAsset?.category?._id ||
      selectedAsset?.categoryId ||
      (typeof selectedAsset?.category === "string"
        ? selectedAsset.category
        : "");

    const selectedCategoryName =
      selectedAsset?.categoryName ||
      selectedAsset?.category?.categoryName ||
      (typeof selectedAsset?.category === "string"
        ? selectedAsset.category
        : "");

    const matchedCategory = inventoryCategories.find((category) => {
      const categoryId = String(category?._id || "");
      const categoryName = String(category?.categoryName || "");

      return (
        categoryId === String(selectedCategoryId || "") ||
        categoryName.toLowerCase() ===
          String(selectedCategoryName).toLowerCase()
      );
    });

    if (matchedCategory?._id) {
      setValue("category", matchedCategory._id);
    }
  }, [inventoryCategories, modalMode, selectedAsset, setValue]);

  const { data: unitsData = [], isPending: unitsPending } = useQuery({
    queryKey: ["inventory-units-list"],
    queryFn: async () => {
      const response = await axios.get("/api/company/fetch-simple-units");
      return Array.isArray(response.data) ? response.data : [];
    },
  });

  const { data: inventoryItems = [], isPending: itemsPending } = useQuery({
    queryKey: [
      "inventory-items",
      department?._id,
      (modalMode === "inventoryEdit"
        ? selectedCategoryForUpdate
        : selectedCategoryForAdd) || "",
      canManageDeleted,
    ],
    enabled: Boolean(department?._id),
    queryFn: async () => {
      const searchParams = new URLSearchParams();
      if (department?._id) {
        searchParams.set("department", department._id);
      }
      const activeCategory =
        modalMode === "inventoryEdit"
          ? selectedCategoryForUpdate
          : selectedCategoryForAdd;
      // Older inventory rows can expose the category name (for example,
      // "Stationery") while their populated category id is loading. Never
      // send that display value to the items API, which only accepts ObjectIds.
      if (activeCategory && isMongoObjectId(activeCategory)) {
        searchParams.set("category", activeCategory);
      }
      searchParams.set("includeDeleted", canManageDeleted);

      const query = searchParams.toString();
      const response = await axios.get(`/api/items${query ? `?${query}` : ""}`);
      return Array.isArray(response.data?.data)
        ? response.data.data
        : Array.isArray(response.data)
          ? response.data
          : [];
    },
  });

  const itemOptions = useMemo(() => {
    if (!Array.isArray(inventoryItems)) return [];
    const uniqueById = new Map();

    inventoryItems
      .filter((item) =>
        selectedCategoryForAdd
          ? String(item?.category?._id) === String(selectedCategoryForAdd)
          : true,
      )
      .filter((item) => item?.isActive && !item?.isDeleted)
      .forEach((item) => {
        const itemId = item?._id;
        const itemName = item?.name?.trim();

        if (!itemId || !itemName || uniqueById.has(itemId)) {
          return;
        }

        uniqueById.set(itemId, {
          id: itemId,
          name: itemName,
        });
      });

    return Array.from(uniqueById.values());
  }, [inventoryItems, selectedCategoryForAdd]);
  const updateItemOptions = useMemo(
    () =>
      (inventoryItems || [])
        .filter((item) => item?.isActive && !item?.isDeleted)
        .map((item) => ({ id: item._id, name: item.name })),
    [inventoryItems],
  );

  useEffect(() => {
    if (modalMode !== "inventoryEdit" || !selectedAsset) return;

    const selectedItemId =
      selectedAsset?.itemId || selectedAsset?.itemName?._id;
    const selectedItemName = String(
      selectedAsset?.itemName?.name || selectedAsset?.itemName || "",
    )
      .trim()
      .toLowerCase();
    const matchedItem = (inventoryItems || []).find(
      (item) =>
        (selectedItemId && String(item?._id) === String(selectedItemId)) ||
        (selectedItemName &&
          String(item?.name || "")
            .trim()
            .toLowerCase() === selectedItemName),
    );

    if (matchedItem?._id) {
      setValue("itemName", matchedItem._id, { shouldValidate: true });
    }
  }, [inventoryItems, modalMode, selectedAsset, setValue]);

  useEffect(() => {
    setAddValue("itemName", "");
  }, [selectedCategoryForAdd, setAddValue]);

  // useEffect(() => {
  //   const fetchOpeningData = async () => {
  //     if (!selectedItemForAdd || !selectedCategoryForAdd || !department?._id)
  //       return;

  //     try {
  //       const res = await axios.get(
  //         `/api/inventory/get-inventories?department=${department._id}`,
  //       );

  //       const data = res.data || [];

  //       const matched = data
  //         .filter(
  //           (item) =>
  //             String(item?.itemName?._id) === String(selectedItemForAdd) &&
  //             String(item?.category?._id) === String(selectedCategoryForAdd),
  //         )
  //         .sort(
  //           (a, b) =>
  //             new Date(b.createdAt || b.date) - new Date(a.createdAt || a.date),
  //         )[0];

  //       if (matched) {
  //         const units = Number(matched.closingInventoryUnits || 0);
  //         const price = Number(matched.newPurchasePerUnitPrice || 0);

  //         setAddValue("openingInventoryUnits", units, {
  //           shouldValidate: true,
  //         });

  //         setAddValue("openingPerUnitPrice", price, {
  //           shouldValidate: true,
  //         });

  //         setAddValue("openingInventoryValue", units * price, {
  //           shouldValidate: true,
  //         });
  //       } else {
  //         setAddValue("openingInventoryUnits", 0);
  //         setAddValue("openingPerUnitPrice", 0);
  //         setAddValue("openingInventoryValue", 0);
  //       }
  //     } catch (err) {
  //       console.error(err);
  //     }
  //   };

  //   fetchOpeningData();
  // }, [
  //   selectedItemForAdd,
  //   selectedCategoryForAdd,
  //   department?._id,
  //   axios,
  //   setAddValue,
  // ]);

  useEffect(() => {
    if (!selectedItemForAdd || !selectedCategoryForAdd) {
      setAddValue("openingInventoryUnits", 0);
      setAddValue("openingPerUnitPrice", 0);
      setAddValue("openingInventoryValue", 0);
      return;
    }

    const activeBuildingName =
      selectedBuildingForAdd ||
      selectedUnit?.building?.buildingName ||
      selectedUnit?.buildingName ||
      selectedTabConfig?.buildingName ||
      defaultBuildingName;
    const activeBuildingKey = normalizeBuildingName(activeBuildingName);

    const selectedItemOption = itemOptions.find(
      (item) => String(item.id) === String(selectedItemForAdd),
    );
    const selectedCategoryOption = inventoryCategories.find(
      (category) => String(category._id) === String(selectedCategoryForAdd),
    );

    const selectedItemName = selectedItemOption?.name?.trim().toLowerCase();
    const selectedCategoryName = selectedCategoryOption?.categoryName
      ?.trim()
      .toLowerCase();

    const matched = [...(inventoryData || [])]
      .filter((item) => {
        const itemBuildingName = normalizeBuildingName(
          item?.buildingName ||
            item?.unit?.buildingName ||
            item?.unit?.building?.buildingName ||
            "",
        );
        const itemId = String(item?.itemName?._id || item?.itemId || "");
        const categoryId = String(
          item?.category?._id || item?.categoryId || "",
        );
        const itemName = String(item?.itemName || "")
          .trim()
          .toLowerCase();
        const categoryName = String(
          item?.categoryName || item?.category || item?.Category || "",
        )
          .trim()
          .toLowerCase();

        const isItemMatched =
          itemId === String(selectedItemForAdd) ||
          (selectedItemName && itemName === selectedItemName);
        const isCategoryMatched =
          categoryId === String(selectedCategoryForAdd) ||
          (selectedCategoryName && categoryName === selectedCategoryName);
        const isBuildingMatched =
          activeBuildingKey &&
          itemBuildingName &&
          itemBuildingName === activeBuildingKey;

        return isItemMatched && isCategoryMatched && isBuildingMatched;
      })
      .sort(
        (a, b) =>
          new Date(b.createdAt || b.date || b.updatedAt || 0) -
          new Date(a.createdAt || a.date || a.updatedAt || 0),
      )[0];

    if (matched) {
      const units = Number(matched.newPurchaseUnits || 0);
      const price = Number(matched.newPurchasePerUnitPrice || 0);
      const inventoryValue = Number(matched.newPurchaseInventoryValue);

      setAddValue("openingInventoryUnits", units, {
        shouldValidate: true,
      });

      setAddValue("openingPerUnitPrice", price, {
        shouldValidate: true,
      });

      setAddValue(
        "openingInventoryValue",
        Number.isFinite(inventoryValue) ? inventoryValue : units * price,
        {
          shouldValidate: true,
        },
      );
      return;
    }

    setAddValue("openingInventoryUnits", 0);
    setAddValue("openingPerUnitPrice", 0);
    setAddValue("openingInventoryValue", 0);
  }, [
    selectedItemForAdd,
    selectedCategoryForAdd,
    inventoryData,
    itemOptions,
    inventoryCategories,
    selectedBuildingForAdd,
    selectedTabConfig?.buildingName,
    selectedUnit?.building?.buildingName,
    selectedUnit?.buildingName,
    defaultBuildingName,
    setAddValue,
    inventoryRootView,
  ]);
  useEffect(() => {
    const activeBuildingName =
      selectedUnit?.building?.buildingName ||
      selectedUnit?.buildingName ||
      selectedTabConfig?.buildingName ||
      defaultBuildingName;
    const activeUnitNo = selectedUnit?.unitNo || "";

    setAddValue("addedByName", currentUserName);
    setAddValue("date", currentDate);
    setAddValue("buildingName", activeBuildingName);
    setAddValue("unitNo", activeUnitNo);
  }, [
    currentDate,
    currentUserName,
    defaultBuildingName,
    defaultUnitNo,
    selectedTabConfig?.buildingName,
    selectedUnit,
    setAddValue,
  ]);

  const { mutate: addAsset, isPending: isAddingAsset } = useMutation({
    mutationFn: async (formData) => {
      const response = await axios.post(
        "/api/inventory/add-inventory-item",
        formData,
        {
          headers: {
            "Content-Type": "application/json",
          },
        },
      );
      return response.data;
    },
    onSuccess: () => {
      toast.success("Inventory added successfully!");
      queryClient.invalidateQueries({
        queryKey: ["maintainance-inventory", department?._id],
      });
      setIsModalOpen(false);
      setIsAddItemModalOpen(false);
      resetAddInventory();
      resetAddItemForm();
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || "Failed to add inventory.");
      console.error(error);
    },
  });

  const { mutate: createCategory, isPending: isCreatingCategory } = useMutation(
    {
      mutationFn: async (data) => {
        const response = await axios.post("/api/category/create-category", {
          assetCategoryName: data.categoryName,
          departmentId: department._id,
          appliesTo: "inventory",
        });
        return response.data;
      },
      onSuccess: (data) => {
        toast.success(data.message || "Category added successfully!");
        queryClient.invalidateQueries({
          queryKey: ["inventory-categories", department?._id],
        });
        setIsCategoryModalOpen(false);
        resetCategoryForm();
      },
      onError: (error) => {
        toast.error(
          error?.response?.data?.message || "Failed to add category.",
        );
        console.error(error);
      },
    },
  );

  const { mutate: updateCategory, isPending: isUpdatingCategory } = useMutation(
    {
      mutationFn: async (data) => {
        const response = await axios.patch(
          "/api/category/update-category",
          data,
        );
        return response.data;
      },
      onSuccess: (data) => {
        toast.success(data?.message || "Category updated successfully!");
        queryClient.invalidateQueries({
          queryKey: ["inventory-categories", department?._id],
        });
        queryClient.invalidateQueries({
          queryKey: ["inventory-items", department?._id],
        });
        setIsCategoryModalOpen(false);
        setSelectedCategory(null);
      },
      onError: (error) => {
        toast.error(
          error?.response?.data?.message || "Failed to update category.",
        );
        console.error(error);
      },
    },
  );

  const { mutate: deleteCategory, isPending: isDeletingCategory } = useMutation({
    mutationFn: async (categoryId) =>
      (await axios.delete(`/api/assets/category/${categoryId}`)).data,
    onSuccess: (data) => {
      toast.success(data?.message || "Category deleted successfully!");
      queryClient.invalidateQueries({
        queryKey: ["inventory-categories", department?._id],
      });
      setCategoryAction(null);
    },
    onError: (error) => {
      toast.error(error?.response?.data?.message || "Failed to delete category.");
    },
  });

  const { mutate: restoreCategory, isPending: isRestoringCategory } = useMutation({
    mutationFn: async (categoryId) =>
      (await axios.patch(`/api/assets/category/${categoryId}/restore`)).data,
    onSuccess: (data) => {
      toast.success(data?.message || "Category restored successfully!");
      queryClient.invalidateQueries({
        queryKey: ["inventory-categories", department?._id],
      });
      setCategoryAction(null);
    },
    onError: (error) => {
      toast.error(error?.response?.data?.message || "Failed to restore category.");
    },
  });

  const { mutate: createItem, isPending: isCreatingItem } = useMutation({
    mutationFn: async (data) => {
      const response = await axios.post("/api/items", data, {
        headers: { "Content-Type": "application/json" },
      });
      return response.data;
    },
    onSuccess: () => {
      toast.success("Item added successfully!");
      queryClient.invalidateQueries({
        queryKey: ["inventory-items", department?._id],
      });
      setIsAddItemModalOpen(false);
      resetAddItemForm();
    },
    onError: (error) => {
      toast.error(error?.response?.data?.message || "Failed to add item.");
      console.error(error);
    },
  });

  const { mutate: updateItem, isPending: isUpdatingItem } = useMutation({
    mutationFn: async (data) => {
      const response = await axios.patch(
        `/api/items/${selectedItem?._id}`,
        data,
        {
          headers: { "Content-Type": "application/json" },
        },
      );
      return response.data;
    },
    onSuccess: () => {
      // for item
      toast.success("Item updated successfully!");
      queryClient.setQueriesData(
        { queryKey: ["inventory-items", department?._id] },
        (oldData) => {
          if (!Array.isArray(oldData) || !selectedItem?._id) return oldData;

          return oldData.map((item) =>
            String(item?._id) === String(selectedItem._id)
              ? {
                  ...item,
                  name: getItemEditValues("itemName")?.trim() || item.name,
                  category:
                    inventoryCategories.find(
                      (cat) =>
                        String(cat?._id) ===
                        String(getItemEditValues("category")),
                    ) || item.category,
                  isActive: getItemEditValues("status") === "true",
                }
              : item,
          );
        },
      );
      setIsAddItemModalOpen(false);
      setSelectedItem(null);
    },
    onError: (error) => {
      toast.error(error?.response?.data?.message || "Failed to update item.");
      console.error(error);
    },
  });

  const { mutate: deleteItem, isPending: isDeletingItem } = useMutation({
    mutationFn: async (itemId) =>
      (await axios.delete(`/api/items/${itemId}`)).data,
    onSuccess: (data) => {
      toast.success(data?.message || "Item deleted successfully!");
      queryClient.invalidateQueries({
        queryKey: ["inventory-items", department?._id],
      });
      setItemAction(null);
    },
    onError: (error) => {
      toast.error(error?.response?.data?.message || "Failed to delete item.");
    },
  });

  const { mutate: restoreItem, isPending: isRestoringItem } = useMutation({
    mutationFn: async (itemId) =>
      (await axios.patch(`/api/items/${itemId}/restore`)).data,
    onSuccess: (data) => {
      toast.success(data?.message || "Item restored successfully!");
      queryClient.invalidateQueries({
        queryKey: ["inventory-items", department?._id],
      });
      setItemAction(null);
    },
    onError: (error) => {
      toast.error(error?.response?.data?.message || "Failed to restore item.");
    },
  });

  const { mutate: updateAsset, isPending: isUpdatingAsset } = useMutation({
    mutationFn: async (formData) => {
      const consumedUnits = Number(
        formData?.newConsumedUnitValue ??
          formData?.consumedNewPurchaseInventoryUnits ??
          0,
      );

      const payload =
        modalMode === "inventoryEdit"
          ? {
              category: formData.category,
              itemName: formData.itemName,
              buildingName: formData.buildingName?.trim() || "",
              openingInventoryUnits: Number(formData.openingInventoryUnits),
              openingPerUnitPrice: Number(formData.openingPerUnitPrice),
              newPurchaseUnits: Number(formData.newPurchaseUnits),
              newPurchasePerUnitPrice: Number(formData.newPurchasePerUnitPrice),
            }
          : inventoryRootView === "overall"
            ? {
                unit: formData.unit,
                buildingName: formData.buildingName,
                ...(consumedUnits > 0
                  ? {
                      consumptions: [
                        {
                          quantity: consumedUnits,
                          source: "newPurchase",
                        },
                      ],
                    }
                  : {}),
              }
            : {
                consumptions: [
                  {
                    quantity: Number(formData.newConsumedUnitValue) || 0,
                    source: "newPurchase",
                  },
                ],
              };

      const response = await axios.patch(
        // `/api/inventory/update-inventory/${selectedAsset?._id}`,
        modalMode === "inventoryEdit"
          ? `/api/inventory/edit-inventory/${selectedAsset?._id}`
          : `/api/inventory/update-inventory/${selectedAsset?._id}`,
        payload,
        {
          headers: {
            "Content-Type": "application/json",
          },
        },
      );
      return response.data;
    },
    onSuccess: () => {
      toast.success("Inventory updated successfully!");
      queryClient.invalidateQueries({
        queryKey: ["maintainance-inventory", department?._id],
      });
      setIsModalOpen(false);
      resetUpdateInventory();
    },
    onError: (error) => {
      toast.error(error.response.data.message || "Failed to update inventory.");
      console.error(error);
    },
  });

  const handleDetailsClick = (asset) => {
    setSelectedAsset(asset);
    setModalMode("view");
    setIsModalOpen(true);
  };

  const handleAddAsset = () => {
    const defaultAddBuildingName =
      inventoryRootView === "overall"
        ? scopedOverallBuildingName
        : selectedUnit?.building?.buildingName ||
          selectedUnit?.buildingName ||
          selectedTabConfig?.buildingName ||
          defaultBuildingName;

    setModalMode("add");
    setSelectedAsset(null);
    resetAddInventory({
      itemName: "",
      department: "",
      openingInventoryUnits: 0,
      openingPerUnitPrice: 0,
      openingInventoryValue: 0,
      newPurchaseUnits: "",
      newPurchasePerUnitPrice: "",
      newPurchaseInventoryValue: "",
      category: "",
      addedByName: currentUserName,
      date: currentDate,
      buildingName: defaultAddBuildingName,
      unitNo: selectedUnit?.unitNo || defaultUnitNo,
    });
    setAddValue("addedByName", currentUserName);
    setAddValue("date", currentDate);
    setAddValue("buildingName", defaultAddBuildingName);
    setAddValue("unitNo", selectedUnit?.unitNo || defaultUnitNo);
    setIsModalOpen(true);
  };

  const handleEditInventory = (asset) => {
    setSelectedAsset(asset);
    setModalMode("inventoryEdit");
    resetUpdateInventory({
      addedByName: asset?.addedByName || currentUserName,
      date: asset?.dateRaw
        ? new Date(asset.dateRaw).toISOString().split("T")[0]
        : currentDate,
      buildingName: asset?.buildingName || "",
      category: asset?.category?._id || asset?.categoryId || "",
      itemName: asset?.itemId || asset?.itemName?._id || "",
      openingInventoryUnits: asset?.openingInventoryUnits ?? 0,
      openingPerUnitPrice: asset?.openingPerUnitPrice ?? 0,
      openingInventoryValue: asset?.openingInventoryValue ?? 0,
      newPurchaseUnits: asset?.newPurchaseUnits ?? 0,
      newPurchasePerUnitPrice: asset?.newPurchasePerUnitPrice ?? 0,
      newPurchaseInventoryValue: asset?.newPurchaseInventoryValue ?? 0,
    });
    setIsModalOpen(true);
  };

  const handleOpenCategoryModal = () => {
    setCategoryModalMode("add");
    setSelectedCategory(null);
    resetCategoryForm({ categoryName: "" });
    setIsCategoryModalOpen(true);
  };

  const handleOpenAddItemModal = () => {
    setItemModalMode("add");
    setSelectedItem(null);
    resetAddItemForm({ category: "", itemName: "" });
    setIsAddItemModalOpen(true);
  };

  const handleCategoryDetailsClick = (category) => {
    setSelectedCategory(category);
    setCategoryModalMode("view");
    setIsCategoryModalOpen(true);
  };

  const handleCategoryEditOpen = (category) => {
    setSelectedCategory(category);
    setCategoryModalMode("edit");
    resetCategoryEditForm({
      categoryName: category?.categoryName || "",
      status: String(category?.isActive ?? true),
    });
    setIsCategoryModalOpen(true);
  };

  const handleItemDetailsClick = (item) => {
    setSelectedItem(item);
    setItemModalMode("view");
    setIsAddItemModalOpen(true);
  };

  const handleItemEditOpen = (item) => {
    setSelectedItem(item);
    setItemModalMode("edit");
    resetItemEditForm({
      itemName: item?.name || "",
      category: item?.category?._id || "",
      status: String(item?.isActive ?? true),
    });
    setIsAddItemModalOpen(true);
  };

  const handleFormSubmit = (data) => {
    if (!department?._id) {
      toast.error("Department not found. Please refresh and try again.");
      return;
    }
    if (inventoryRootView !== "overall" && !selectedUnit?._id) {
      toast.error("Unit not found. Please reselect the unit and try again.");
      return;
    }

    const submittedBuildingName =
      data.buildingName ||
      selectedBuildingForAdd ||
      selectedUnit?.building?.buildingName ||
      selectedUnit?.buildingName ||
      selectedTabConfig?.buildingName ||
      defaultBuildingName ||
      "";

    const selectedItemOption = itemOptions.find(
      (item) => String(item.id) === String(data.itemName),
    );
    const selectedCategoryOption = inventoryCategories.find(
      (category) => String(category._id) === String(data.category),
    );

    const selectedItemName = selectedItemOption?.name?.trim().toLowerCase();
    const selectedCategoryName = selectedCategoryOption?.categoryName
      ?.trim()
      .toLowerCase();
    const activeBuildingKey = normalizeBuildingName(submittedBuildingName);

    const matchedInventory = [...(inventoryData || [])]
      .filter((item) => {
        const itemBuildingName = normalizeBuildingName(
          item?.buildingName ||
            item?.unit?.buildingName ||
            item?.unit?.building?.buildingName ||
            "",
        );
        const itemId = String(item?.itemName?._id || item?.itemId || "");
        const categoryId = String(
          item?.category?._id || item?.categoryId || "",
        );
        const itemName = String(item?.itemName || "")
          .trim()
          .toLowerCase();
        const categoryName = String(
          item?.categoryName || item?.category || item?.Category || "",
        )
          .trim()
          .toLowerCase();

        const isItemMatched =
          itemId === String(data.itemName) ||
          (selectedItemName && itemName === selectedItemName);
        const isCategoryMatched =
          categoryId === String(data.category) ||
          (selectedCategoryName && categoryName === selectedCategoryName);
        const isBuildingMatched =
          activeBuildingKey &&
          itemBuildingName &&
          itemBuildingName === activeBuildingKey;

        return isItemMatched && isCategoryMatched && isBuildingMatched;
      })
      .sort(
        (a, b) =>
          new Date(b.createdAt || b.date || b.updatedAt || 0) -
          new Date(a.createdAt || a.date || a.updatedAt || 0),
      )[0];

    const resolvedOpeningUnits = matchedInventory
      ? Number(matchedInventory.newPurchaseUnits || 0)
      : 0;
    const resolvedOpeningPerUnitPrice = matchedInventory
      ? Number(matchedInventory.newPurchasePerUnitPrice || 0)
      : 0;
    const resolvedOpeningInventoryValue = matchedInventory
      ? Number(matchedInventory.newPurchaseInventoryValue || 0)
      : 0;

    addAsset({
      itemName: data.itemName,
      department: department._id,
      openingInventoryUnits: resolvedOpeningUnits,
      openingPerUnitPrice: resolvedOpeningPerUnitPrice,
      openingInventoryValue: resolvedOpeningInventoryValue,
      newPurchaseUnits: Number(data.newPurchaseUnits),
      newPurchasePerUnitPrice: Number(data.newPurchasePerUnitPrice),
      newPurchaseInventoryValue: Number(data.newPurchaseInventoryValue),
      consumedOpenInventoryUnits: 0,
      consumedNewPurchaseInventoryUnits: 0,
      closingInventoryUnits:
        resolvedOpeningUnits + Number(data.newPurchaseUnits),
      category: data.category,
      unit: selectedUnit?._id || null,
      date: data.date,
      buildingName: submittedBuildingName,
    });
  };

  const handleCategoryFormSubmit = (data) => {
    createCategory(data);
  };
  const handleCategoryEditFormSubmit = (data) => {
    if (!selectedCategory?._id) return;
    updateCategory({
      assetCategoryId: selectedCategory._id,
      categoryName: data.categoryName,
      status: data.status === "true",
    });
  };

  const handleAddItemFormSubmit = (data) => {
    if (!department?._id) {
      toast.error("Department not found. Please refresh and try again.");
      return;
    }

    createItem({
      name: data.itemName,
      department: department._id,
      category: data.category,
    });
  };

  const handleItemEditFormSubmit = (data) => {
    if (!selectedItem?._id) return;
    updateItem({
      name: data.itemName,
      //category: data.category,
      isActive: data.status === "true",
    });
  };

  const handleUpdateSubmit = (data) => {
    if (modalMode === "inventoryEdit") {
      updateAsset(data);
      return;
    }

    if (inventoryRootView === "overall") {
      const matchedUnit = selectedBuildingUnits.find(
        (unit) => String(unit?._id) === String(data.unitNo),
      );

      if (!matchedUnit?._id) {
        toast.error("Please select a valid unit to assign.");
        return;
      }

      updateAsset({
        ...data,
        unit: matchedUnit._id,
        buildingName:
          matchedUnit?.building?.buildingName ||
          matchedUnit?.buildingName ||
          selectedTabConfig?.buildingName ||
          defaultBuildingName ||
          "",
      });
      return;
    }

    const availableUnits = Number(
      selectedAsset?.newRemainingUnitValue ??
        selectedAsset?.remainingNewPurchaseInventoryUnits ??
        selectedAsset?.remainingUnits ??
        selectedAsset?.closingInventoryUnits ??
        0,
    );
    const requestedConsumption = Number(data.newConsumedUnitValue);

    if (!Number.isFinite(requestedConsumption) || requestedConsumption <= 0) {
      toast.error("Consumed units must be greater than 0.");
      return;
    }

    if (requestedConsumption > availableUnits) {
      toast.error(`Only ${availableUnits} unit(s) are available to consume.`);
      return;
    }

    updateAsset({
      ...data,
      openingInventoryUnits: Number(data.openingInventoryUnits) || 0,
      openingPerUnitPrice: Number(data.openingPerUnitPrice) || 0,
      openingInventoryValue: Number(data.openingInventoryValue) || 0,
      consumedOpenInventoryUnits: Number(data.lastConsumedUnitValue) || 0,
      remainingInventoryUnits: Number(data.lastRemainingUnitValue) || 0,
      newPurchaseUnits: Number(data.newPurchaseUnits) || 0,
      newPurchasePerUnitPrice: Number(data.newPurchasePerUnitPrice) || 0,
      newPurchaseInventoryValue: Number(data.newPurchaseInventoryValue) || 0,
      consumedNewPurchaseInventoryUnits: Number(data.newConsumedUnitValue) || 0,
      closingInventoryUnits: Number(data.newRemainingUnitValue) || 0,
    });
  };

  const unitInventoryColumns = [
    {
      field: "id",
      headerName: "Sr No",
      width: 75,
      valueGetter: (params) => params.node.rowIndex + 1,
    },
    {
      field: "itemName",
      headerName: "Item Name",
      width: 150,
      cellRenderer: (params) => params.value || "-",
    },
    {
      field: "categoryName",
      headerName: "Category",
      width: 150,
      cellRenderer: (params) => params.value,
    },
    {
      field: "addedByName",
      headerName: "Added By",
      width: 150,
      cellRenderer: (params) => params.value || "-",
    },
    {
      field: "departmentName",
      headerName: "Department",
      hide: true,
      suppressCsvExport: true,
      suppressExcelExport: true,
    },
    {
      field: "buildingName",
      headerName: "Building",
      width: 145,
      hide: true,
      suppressCsvExport: true,
      suppressExcelExport: true,
    },
    {
      field: "unitNo",
      headerName: "Unit",
      hide: true,
      suppressCsvExport: true,
      suppressExcelExport: true,
    },
    {
      field: "lastRemainingUnitValue",
      headerName: "New Assigned Unit",
      width: 190,
      hide: inventoryRootView === "overall",
      valueGetter: (params) => getUnitAssignedDisplayValue(params.data),
      cellRenderer: (params) => inrFormat(params.value),
    },
    {
      field: "newConsumedUnitValue",
      headerName: "New Consumed Unit",
      width: 195,
      hide: inventoryRootView === "overall",
    },
    {
      field: "newRemainingUnitValue",
      headerName: "New Remaining Units",
      width: 205,
      hide: inventoryRootView === "overall",
    },
    // {
    //   field: "consumedOpenInventoryUnits",
    //   headerName: "Consumed Unit Value",
    //   cellRenderer: (params) => inrFormat(params.value),
    // },
    // {
    //   field: "remainingInventoryUnits",
    //   headerName: "Remaining Unit Value",
    //   cellRenderer: (params) => inrFormat(params.value),
    // },
    {
      field: "closingUnits",
      headerName: "Closing Units",
      width: 140,
      valueGetter: (params) =>
        params.data.newRemainingUnitValue ??
        params.data.remainingNewPurchaseInventoryUnits ??
        params.data.closingInventoryUnits ??
        0,
      cellRenderer: (params) => {
        return inrFormat(params.value);
      },
    },
    {
      field: "dateRaw",
      headerName: "Date",
      width: 170,
      exportFormat: "datetime-comma",
      cellRenderer: (params) => {
        return formatDateTime(params.value);
      },
    },
    {
      field: "actions",
      headerName: "Actions",
      pinned: "right",
      width: 130,
      minWidth: 130,
      maxWidth: 130,
      headerClass: "book-meetings-actions-header",
      cellClass: "book-meetings-actions-cell",
      cellRenderer: (params) => (
        <div className="flex h-full items-center justify-center gap-2">
          <button
            type="button"
            title="View Details"
            aria-label="View inventory details"
            className="p-1 text-gray-600 hover:text-primary"
            onClick={() => handleDetailsClick(params.data)}
          >
            <MdOutlineRemoveRedEye size={20} />
          </button>
          <ThreeDotMenu
            rowId={params.data._id}
            menuItems={[
              {
                label: inventoryRootView === "overall" ? "Assign" : "Edit",
                onClick: () => {
                  setSelectedAsset(params.data);
                  setModalMode("edit");
                  setIsModalOpen(true);
                },
              },
              {
                label: "View Records",
                onClick: () => {
                  const currentPath = location.pathname.endsWith("/")
                    ? location.pathname.slice(0, -1)
                    : location.pathname;
                  const recordPath = `${currentPath}/${encodeURIComponent(
                    params.data.itemName,
                  )}`;
                  navigate(recordPath, {
                    state: {
                      inventoryCategory: params.data.categoryName || "",
                      buildingName: params.data.buildingName || "",
                    },
                  });
                },
              },
            ]}
          />
        </div>
      ),
    },
  ];

  const overallInventoryColumns = [
    {
      field: "id",
      headerName: "Sr No",
      width: 100,
      valueGetter: (params) => params.node.rowIndex + 1,
    },
    {
      field: "buildingName",
      headerName: "Building",
      cellRenderer: (params) => params.value || "-",
    },
    {
      field: "categoryName",
      headerName: "Category",
      width: 160,
      cellRenderer: (params) => params.value,
    },
    {
      field: "itemName",
      headerName: "Item Name",
      width: 160,
      cellRenderer: (params) => <span>{params.value || "-"}</span>,
    },
    {
      field: "addedByName",
      headerName: "Added By",
      width: 150,
    },
    {
      field: "openingInventoryUnits",
      headerName: "Opening Unit",
      width: 130,
      cellRenderer: (params) => inrFormat(params.value),
    },
    {
      field: "newPurchaseUnits",
      headerName: "New Purchases Unit",
      width: 195,
      cellRenderer: (params) => inrFormat(params.value),
    },
    {
      field: "addedValue",
      headerName: "Added Value",
      width: 145,
      valueGetter: (params) => getInventoryAddedValue(params.data),
      cellRenderer: (params) => {
        const value = Number(params.value || 0);

        return value > 0 ? (
          <span style={{ color: "#00c16c" }}>
            Added + {inrFormat(value)}
          </span>
        ) : (
          <span style={{ color: "#00c16c" }}>0</span>
        );
      },
    },
    {
      field: "consumedValue",
      headerName: "Consumed Value",
      width: 165,
      valueGetter: (params) => getInventoryConsumedValue(params.data),
      cellRenderer: (params) => {
        const value = Number(params.value || 0);

        return value > 0 ? (
          <span className="text-red-600">
            Assign + {inrFormat(value)}
          </span>
        ) : (
          <span className="text-red-600">0</span>
        );
      },
    },
    {
      field: "remainingStock",
      headerName: "Remaining Stock",
      width: 170,
      valueGetter: (params) =>
        params.data.newRemainingUnitValue ??
        params.data.remainingNewPurchaseInventoryUnits ??
        params.data.remainingOpeningInventoryUnits ??
        0,
      cellRenderer: (params) => inrFormat(params.value),
    },
    {
      field: "dateRaw",
      headerName: "Date",
      width: 170,
      exportFormat: "datetime-comma",
      cellRenderer: (params) => formatDateTime(params.value),
    },
    {
      field: "departmentName",
      headerName: "Department",
      hide: true,
    },
    {
      field: "openingPerUnitPrice",
      headerName: "Opening Per Unit Price",
      hide: true,
      cellRenderer: (params) => inrFormat(params.value),
    },
    {
      field: "openingInventoryValue",
      headerName: "Opening Value (INR)",
      hide: true,
      cellRenderer: (params) => inrFormat(params.value),
    },
    {
      field: "newPurchasePerUnitPrice",
      headerName: "New Purchase Per Unit Price",
      hide: true,
      cellRenderer: (params) => inrFormat(params.value),
    },
    {
      field: "newPurchaseInventoryValue",
      headerName: "New Purchase Value (INR)",
      hide: true,
      cellRenderer: (params) => inrFormat(params.value),
    },
    {
      field: "closingUnits",
      headerName: "Closing Units",
      hide: true,
      valueGetter: (params) =>
        params.data.newRemainingUnitValue ??
        params.data.remainingNewPurchaseInventoryUnits ??
        params.data.closingInventoryUnits ??
        0,
      cellRenderer: (params) => inrFormat(params.value),
    },
    {
      field: "actions",
      headerName: "Actions",
      pinned: "right",
      width: 160,
      minWidth: 160,
      maxWidth: 160,
      cellRenderer: (params) => (
        <div className="flex h-full w-full items-center justify-center gap-1 whitespace-nowrap">
          <button
            type="button"
            title="View Details"
            aria-label="View inventory details"
            className="p-1 text-gray-600 hover:text-primary"
            onClick={() => handleDetailsClick(params.data)}
          >
            <MdOutlineRemoveRedEye size={20} />
          </button>
          <ThreeDotMenu
            rowId={params.data._id}
            menuItems={[
              ...(!overallBuildingTab
                ? [
                    {
                      label: "Edit",
                      onClick: () => handleEditInventory(params.data),
                    },
                  ]
                : []),
              {
                label: "Assign",
                onClick: () => {
                  const recordBuildingName = normalizeBuildingName(
                    params.data?.buildingName || "",
                  );
                  const matchingBuildingTab = tabOptions.find((tab) =>
                    tab.buildingAliases.some((alias) =>
                      recordBuildingName.includes(
                        normalizeBuildingName(alias),
                      ),
                    ),
                  );

                  if (matchingBuildingTab) {
                    setSelectedBuildingTab(matchingBuildingTab.key);
                  }
                  setSelectedAsset(params.data);
                  setModalMode("assign");
                  setIsModalOpen(true);
                },
              },
              {
                label: "View Records",
                onClick: () => {
                  const currentPath = location.pathname.endsWith("/")
                    ? location.pathname.slice(0, -1)
                    : location.pathname;
                  const recordPath = `${currentPath}/${encodeURIComponent(
                    params.data.itemName,
                  )}`;
                  navigate(recordPath, {
                    state: {
                      inventoryCategory: params.data.categoryName || "",
                      buildingName: params.data.buildingName || "",
                    },
                  });
                },
              },
            ]}
          />
        </div>
      ),
    },
  ];

  const selectedBuildingUnits = useMemo(() => {
    if (!selectedTabConfig?.buildingName || !Array.isArray(unitsData))
      return [];

    const aliases =
      selectedTabConfig.buildingAliases?.map((alias) => alias.toLowerCase()) ||
      [];
    const blockedUnits = blockedUnitsByTab[selectedBuildingTab] || [];

    return unitsData.filter((unit) => {
      const unitBuildingName = (
        unit?.buildingName ||
        unit?.building?.buildingName ||
        unit?.building ||
        ""
      )
        .toString()
        .toLowerCase();

      const matchesBuilding =
        aliases.length === 0
          ? unitBuildingName.includes(
              selectedTabConfig.buildingName.toLowerCase(),
            )
          : aliases.some((alias) => unitBuildingName.includes(alias));

      if (!matchesBuilding) return false;

      const unitNo = String(unit?.unitNo || "").trim();
      return !blockedUnits.includes(unitNo);
    });
  }, [
    blockedUnitsByTab,
    selectedBuildingTab,
    selectedTabConfig?.buildingAliases,
    selectedTabConfig?.buildingName,
    unitsData,
  ]);

  // Filter inventory entries before grouping them into unit totals.
  const unitRangeInventoryData = useMemo(
    () => filterTableRows(inventoryTableData || [], { dateRange: unitDateRange, dateField: "date" }),
    [inventoryTableData, unitDateRange],
  );

  const unitListingRows = useMemo(() => {
    return selectedBuildingUnits.map((unit, index) => {
      const normalizedBuildingName = String(
        unit?.buildingName ||
          unit?.building?.buildingName ||
          unit?.building ||
          "",
      ).toLowerCase();
      const buildingAliases =
        selectedTabConfig?.buildingAliases?.map((alias) =>
          alias.toLowerCase(),
        ) || [];

      const matchingInventories = unitRangeInventoryData.filter((inv) => {
        const matchesUnit =
          normalizeUnitNo(inv?.unitNo) === normalizeUnitNo(unit?.unitNo);

        if (!matchesUnit) return false;

        const invBuildingName = String(
          inv?.buildingName ||
            inv?.unit?.buildingName ||
            inv?.unit?.building?.buildingName ||
            "",
        ).toLowerCase();
        const matchesByAlias = buildingAliases.some((alias) =>
          invBuildingName.includes(alias),
        );

        return (
          !invBuildingName ||
          matchesByAlias ||
          invBuildingName.includes(normalizedBuildingName)
        );
      });

      const latestByBuildingItemCategory = new Map();

      matchingInventories.forEach((item) => {
        const itemKey =
          String(item?.itemId || item?.itemName || "")
            .trim()
            .toLowerCase() || "unknown-item";
        const categoryKey =
          String(item?.categoryId || item?.categoryName || item?.category || "")
            .trim()
            .toLowerCase() || "unknown-category";
        const buildingKey =
          normalizeBuildingName(
            item?.buildingName ||
              item?.unit?.buildingName ||
              item?.unit?.building?.buildingName ||
              "",
          ) || "unknown-building";
        const compositeKey = `${buildingKey}__${itemKey}__${categoryKey}`;

        const existing = latestByBuildingItemCategory.get(compositeKey);
        const itemDate = new Date(
          item?.createdAt ||
            item?.dateRaw ||
            item?.date ||
            item?.updatedAt ||
            0,
        );
        const existingDate = existing
          ? new Date(
              existing?.createdAt ||
                existing?.dateRaw ||
                existing?.date ||
                existing?.updatedAt ||
                0,
            )
          : null;

        if (!existing || itemDate > existingDate) {
          latestByBuildingItemCategory.set(compositeKey, item);
        }
      });

      const dedupedInventories = Array.from(
        latestByBuildingItemCategory.values(),
      ).sort(
        (a, b) =>
          new Date(b?.createdAt || b?.dateRaw || b?.date || b?.updatedAt || 0) -
          new Date(a?.createdAt || a?.dateRaw || a?.date || a?.updatedAt || 0),
      );

      const linkedInventory = dedupedInventories[0] || null;
      const unitSummary = getUnitInventorySummaryValues(dedupedInventories);

      return {
        id: unit?._id || `${selectedBuildingTab}-${index}`,
        srNo: index + 1,
        unitNo: unit?.unitNo || "-",
        category: linkedInventory?.categoryName || "-",
        itemName: linkedInventory?.itemName || "-",
        newAssignedUnitTotal: unitSummary.assigned,
        newConsumedUnitTotal: unitSummary.consumed,
        newRemainingUnitTotal: unitSummary.remaining,
        rawUnit: unit,
      };
    });
  }, [
    unitRangeInventoryData,
    selectedBuildingTab,
    selectedBuildingUnits,
    selectedTabConfig?.buildingAliases,
  ]);

  useEffect(() => {
    if (!forcedBuildingTab) return;

    if (!unitNoParam) {
      setSelectedUnit(null);
      return;
    }

    const decodedUnitNo = decodeURIComponent(unitNoParam);
    const matchedUnit = unitListingRows.find(
      (row) =>
        String(row?.rawUnit?.unitNo || "").trim() === decodedUnitNo.trim(),
    );

    setSelectedUnit(matchedUnit?.rawUnit || null);
  }, [forcedBuildingTab, unitListingRows, unitNoParam]);

  const unitColumns = [
    { field: "srNo", headerName: "Sr. No", width: 110, flex: 2 },
    {
      field: "unitNo",
      headerName: "Unit No",
      minWidth: 210,
      flex: 2,
      cellRenderer: (params) => (
        <span
          role="button"
          onClick={() => handleUnitOpen(params.data.rawUnit)}
          className="text-primary cursor-pointer underline"
        >
          {params.value}
        </span>
      ),
    },
    {
      field: "newAssignedUnitTotal",
      headerName: "New Assigned Unit",
      minWidth: 180,
      flex: 1,
      cellRenderer: (params) =>
        Number(params.value || 0).toLocaleString("en-IN"),
    },
    {
      field: "newConsumedUnitTotal",
      headerName: "New Consumed Unit",
      minWidth: 180,
      flex: 1,
      cellRenderer: (params) =>
        Number(params.value || 0).toLocaleString("en-IN"),
    },
    {
      field: "newRemainingUnitTotal",
      headerName: "New Remaining Unit",
      minWidth: 180,
      flex: 1,
      cellRenderer: (params) =>
        Number(params.value || 0).toLocaleString("en-IN"),
    },
  ];

  // const selectedUnitInventoryRows = useMemo(() => {
  //   if (!selectedUnit) return inventoryTableData;

  //   return (inventoryTableData || []).filter((item) => {
  //     const matchesUnit =
  //       normalizeUnitNo(item?.unitNo) === normalizeUnitNo(selectedUnit?.unitNo);

  //     return matchesUnit;
  //   });
  // }, [inventoryTableData, selectedUnit]);

  const selectedUnitInventoryRows = useMemo(() => {
    const unitFilteredRows = selectedUnit
      ? (inventoryTableData || []).filter(
          (item) =>
            normalizeUnitNo(item?.unitNo) ===
            normalizeUnitNo(selectedUnit?.unitNo),
        )
      : inventoryTableData || [];

    const latestByBuildingItemCategory = new Map();

    unitFilteredRows.forEach((item) => {
      const itemKey =
        String(item?.itemId || item?.itemName || "")
          .trim()
          .toLowerCase() || "unknown-item";
      const categoryKey =
        String(item?.categoryId || item?.categoryName || item?.category || "")
          .trim()
          .toLowerCase() || "unknown-category";
      const buildingKey =
        normalizeBuildingName(
          item?.buildingName ||
            item?.unit?.buildingName ||
            item?.unit?.building?.buildingName ||
            "",
        ) || "unknown-building";
      const compositeKey = `${buildingKey}__${itemKey}__${categoryKey}`;

      const existing = latestByBuildingItemCategory.get(compositeKey);
      const itemDate = new Date(
        item?.createdAt || item?.dateRaw || item?.date || item?.updatedAt || 0,
      );
      const existingDate = existing
        ? new Date(
            existing?.createdAt ||
              existing?.dateRaw ||
              existing?.date ||
              existing?.updatedAt ||
              0,
          )
        : null;

      if (!existing || itemDate > existingDate) {
        latestByBuildingItemCategory.set(compositeKey, item);
      }
    });

    return Array.from(latestByBuildingItemCategory.values()).sort(
      (a, b) =>
        new Date(b?.createdAt || b?.dateRaw || b?.date || b?.updatedAt || 0) -
        new Date(a?.createdAt || a?.dateRaw || a?.date || a?.updatedAt || 0),
    );
  }, [inventoryTableData, selectedUnit]);

  const selectedUnitInventorySummaryCards = useMemo(() => {
    const summary = getUnitInventorySummaryValues(selectedUnitInventoryRows);

    return [
      {
        key: "assigned",
        label: "New Assigned Unit",
        value: summary.assigned,
      },
      {
        key: "consumed",
        label: "New Consumed Unit",
        value: summary.consumed,
      },
      {
        key: "remaining",
        label: "New Remaining Unit",
        value: summary.remaining,
      },
    ];
  }, [selectedUnitInventoryRows]);

  const overallInventoryRows = useMemo(() => {
    // Assigned records belong to a unit and must not replace the overall
    // record when the table keeps only the newest row for an item/category.
    // Otherwise assigning 15 from a closing balance of 115 makes the overall
    // table display the unit's 15 instead of the source balance of 100.
    const overallRows = (inventoryTableData || []).filter(
      (item) => !String(item?.unitNo || "").trim(),
    );
    const latestByBuildingItemCategory = new Map();

    overallRows.forEach((item) => {
      const itemKey =
        String(item?.itemId || item?.itemName || "")
          .trim()
          .toLowerCase() || "unknown-item";
      const categoryKey =
        String(item?.categoryId || item?.categoryName || item?.category || "")
          .trim()
          .toLowerCase() || "unknown-category";
      const buildingKey =
        normalizeBuildingName(item?.buildingName || "") || "unknown-building";
      const compositeKey = `${buildingKey}__${itemKey}__${categoryKey}`;
      const existing = latestByBuildingItemCategory.get(compositeKey);
      const itemDate = new Date(
        item?.createdAt || item?.dateRaw || item?.date || item?.updatedAt || 0,
      );
      const existingDate = existing
        ? new Date(
            existing?.createdAt ||
              existing?.dateRaw ||
              existing?.date ||
              existing?.updatedAt ||
              0,
          )
        : null;

      if (!existing || itemDate > existingDate) {
        latestByBuildingItemCategory.set(compositeKey, item);
      }
    });

    return Array.from(latestByBuildingItemCategory.values()).sort(
      (a, b) =>
        new Date(b?.createdAt || b?.dateRaw || b?.date || b?.updatedAt || 0) -
        new Date(a?.createdAt || a?.dateRaw || a?.date || a?.updatedAt || 0),
    );
  }, [inventoryTableData]);
  const filteredOverallInventoryRows = overallBuildingFilter === "all"
    ? overallInventoryRows
    : overallInventoryRows.filter((item) => {
        const buildingName = normalizeBuildingName(
          item?.buildingName ||
            item?.unit?.buildingName ||
            item?.unit?.building?.buildingName ||
            "",
        );
        const targetBuilding = normalizeBuildingName(
          overallBuildingFilter === "sunteck"
            ? "Sunteck Kanaka"
            : "Dempo Trade Center",
        );
        return buildingName === targetBuilding;
      });

  useEffect(() => {
    if (inventoryRootView !== "overall") return;

    const matchedUnit = selectedBuildingUnits.find(
      (unit) => String(unit?._id) === String(updateAssignedUnitNo),
    );

    if (!matchedUnit) return;

    setValue(
      "buildingName",
      matchedUnit?.building?.buildingName ||
        matchedUnit?.buildingName ||
        selectedTabConfig?.buildingName ||
        defaultBuildingName ||
        "",
      {
        shouldDirty: true,
        shouldValidate: true,
      },
    );
  }, [
    defaultBuildingName,
    inventoryRootView,
    selectedBuildingUnits,
    selectedTabConfig?.buildingName,
    setValue,
    updateAssignedUnitNo,
  ]);

  const projectShortName =
    selectedBuildingTab === "dempo"
      ? "Dempo Trade Center"
      : "Sunteck Kanaka Units";
  const selectedUnitHeadingName = selectedUnit?.unitNo || "Unit";
  const dynamicCategoryTitle = `List of Category - ${projectShortName} - ${selectedUnitHeadingName}`;
  const dynamicItemTitle = `List of Item - ${projectShortName} - ${selectedUnitHeadingName}`;
  const dynamicInventoryTitle = `List of Assigned Inventory - ${projectShortName} - ${selectedUnitHeadingName}`;
  const unitWiseHeading = `Unit Wise Assign Inventory - ${selectedTabConfig?.label || ""}`;

  const handleTabChange = (value) => {
    if (forcedBuildingTab || value === selectedBuildingTab) return;
    setSelectedBuildingTab(value);
    setSelectedUnit(null);
  };

  const handleUnitOpen = (unit) => {
    if (forcedBuildingTab && unit?.unitNo) {
      navigate(`${location.pathname}/${encodeURIComponent(unit.unitNo)}`);
      return;
    }
    setSelectedUnit(unit);
  };

  const categoryColumns = [
    {
      field: "srNo",
      headerName: "Sr. No",
      flex: 0.5,
      minWidth: 80,
      cellRenderer: (params) =>
        Number.isInteger(params?.node?.rowIndex)
          ? params.node.rowIndex + 1
          : params.value,
    },
    {
      field: "categoryName",
      headerName: "Category Name",
      flex: 2,
      minWidth: 200,
    },
    {
      field: "status",
      headerName: "Status",
      flex: 1,
      minWidth: 120,
      cellRenderer: (params) => <StatusChip status={params.value} />,
    },
    {
      field: "action",
      headerName: "Action",
      flex: 0.8,
      pinned: "right",
      minWidth: 100,
      cellRenderer: (params) => (
        <div className="flex items-center gap-1">
          <button
            type="button"
            aria-label="View category"
            title="View category"
            onClick={() => handleCategoryDetailsClick(params.data)}
            className="h-8 w-8 flex items-center justify-center text-[#1E3D73] hover:text-[#0A2472]"
          >
            <MdOutlineRemoveRedEye size={21} />
          </button>
          {params.data.isDeleted && (
            <button
              type="button"
              aria-label="Restore category"
              title="Restore category"
              disabled={isDeletingCategory || isRestoringCategory}
              onClick={() =>
                setCategoryAction({ type: "restore", row: params.data })
              }
              className="p-1 h-7 w-7 flex items-center justify-center rounded-full text-black hover:bg-gray-200 disabled:text-gray-400 disabled:cursor-not-allowed"
            >
              <MdOutlineRestore size={22} />
            </button>
          )}
          {params.data.isActive && (
            <button
              type="button"
              aria-label="Delete category"
              title="Delete category"
              disabled={isDeletingCategory || isRestoringCategory}
              onClick={() =>
                setCategoryAction({ type: "delete", row: params.data })
              }
              className="p-1 h-7 w-7 flex items-center justify-center rounded-full text-red-600 hover:bg-red-50 disabled:text-gray-400 disabled:cursor-not-allowed disabled:hover:bg-transparent"
            >
              <MdDeleteForever size={22} />
            </button>
          )}
          {!params.data.isDeleted && (
            <ThreeDotMenu
              rowId={params.data._id}
              menuItems={[
                {
                  label: "Edit",
                  onClick: () => handleCategoryEditOpen(params.data),
                },
              ]}
            />
          )}
        </div>
      ),
    },
  ];

  const categoryRows = (inventoryCategories || []).map((category, index) => ({
    ...category,
    srNo: index + 1,
    categoryName: category?.categoryName || "-",
    status: category?.isDeleted
      ? "Deleted"
      : category?.isActive
        ? "Active"
        : "Inactive",
    itemName:
      (category?.subCategories || [])
        .map((item) => item?.subCategoryName)
        .filter(Boolean)
        .join(", ") || "-",
  }));
  const filteredCategoryRows = categoryStatusFilter === "all"
    ? categoryRows
    : categoryRows.filter((row) => row.status.toLowerCase() === categoryStatusFilter);
  const categorySummaryCards = [
    {
      label: "Total Category",
      value: categoryRows.length,
      subtitle: "All Inventory Categories",
      color: "#1E3D73",
      icon: CategoryOutlined,
      iconBackground: "#EAF1FF",
    },
    {
      label: "Active Category",
      value: categoryRows.filter((row) => row.status === "Active").length,
      subtitle: "Currently Active",
      color: "#1E3D73",
      icon: RadioButtonCheckedOutlined,
      iconBackground: "#EAF1FF",
    },
    {
      label: "Inactive Category",
      value: categoryRows.filter((row) => row.status === "Inactive").length,
      subtitle: "Currently Inactive",
      color: "#1E3D73",
      icon: CancelOutlined,
      iconBackground: "#EAF1FF",
    },
  ];

  const itemColumns = [
    {
      field: "srNo",
      headerName: "Sr. No",
      width: 110,
      cellRenderer: (params) =>
        Number.isInteger(params?.node?.rowIndex)
          ? params.node.rowIndex + 1
          : params.value,
    },
    {
      field: "itemName",
      headerName: "Item Name",
      flex: 1,
    },
    { field: "categoryName", headerName: "Category", flex: 1 },
    {
      field: "status",
      headerName: "Status",
      width: 150,
      cellRenderer: (params) => <StatusChip status={params.value} />,
    },
    {
      field: "action",
      headerName: "Action",
      pinned: "right",
      width: 176,
      cellRenderer: (params) => (
        <div className="flex w-full items-center justify-center gap-1 whitespace-nowrap">
          <button
            type="button"
            aria-label="View item"
            title="View item"
            onClick={() => handleItemDetailsClick(params.data)}
            className="h-8 w-8 flex items-center justify-center text-[#1E3D73] hover:text-[#0A2472]"
          >
            <MdOutlineRemoveRedEye size={21} />
          </button>
          {params.data.isDeleted && (
            <button
              type="button"
              aria-label="Restore item"
              title="Restore item"
              disabled={isDeletingItem || isRestoringItem}
              onClick={() =>
                setItemAction({ type: "restore", row: params.data })
              }
              className="p-1 h-7 w-7 flex items-center justify-center rounded-full text-black hover:bg-gray-200 disabled:text-gray-400 disabled:cursor-not-allowed"
            >
              <MdOutlineRestore size={22} />
            </button>
          )}
          {params.data.isActive && (
            <button
              type="button"
              aria-label="Delete item"
              title="Delete item"
              disabled={isDeletingItem || isRestoringItem}
              onClick={() => {
                const category = inventoryCategories.find(
                  (item) =>
                    String(item?._id) === String(params.data.category?._id),
                );
                const isCategoryActive =
                  category?.isActive ?? params.data.category?.isActive;
                const isCategoryDeleted =
                  category?.isDeleted ?? params.data.category?.isDeleted;

                if (!isCategoryActive || isCategoryDeleted) {
                  toast.error(
                    "Please activate this item's category before deleting the item",
                  );
                  return;
                }
                setItemAction({ type: "delete", row: params.data });
              }}
              className="p-1 h-7 w-7 flex items-center justify-center rounded-full text-red-600 hover:bg-red-50 disabled:text-gray-400 disabled:cursor-not-allowed disabled:hover:bg-transparent"
            >
              <MdDeleteForever size={22} />
            </button>
          )}
          {!params.data.isDeleted && (
            <ThreeDotMenu
              rowId={params.data._id}
              menuItems={[
                {
                  label: "Edit",
                  onClick: () => handleItemEditOpen(params.data),
                },
              ]}
            />
          )}
        </div>
      ),
    },
  ];

  const itemRows = (inventoryItems || []).map((item, index) => ({
    ...item,
    srNo: index + 1,
    itemName: item?.name || "-",
    categoryName: item?.category?.categoryName || item?.category?.name || "-",
    status: item?.isDeleted
      ? "Deleted"
      : item?.isActive
        ? "Active"
        : "Inactive",
  }));
  const filteredItemRows = itemStatusFilter === "all"
    ? itemRows
    : itemRows.filter((row) => row.status.toLowerCase() === itemStatusFilter);
  const itemSummaryCards = [
    {
      label: "Total Item",
      value: itemRows.length,
      subtitle: "All Inventory Items",
      color: "#1E3D73",
      icon: Inventory2Outlined,
      iconBackground: "#EAF1FF",
    },
    {
      label: "Active Item",
      value: itemRows.filter((row) => row.status === "Active").length,
      subtitle: "Currently Active",
      color: "#1E3D73",
      icon: RadioButtonCheckedOutlined,
      iconBackground: "#EAF1FF",
    },
    {
      label: "Inactive Item",
      value: itemRows.filter((row) => row.status === "Inactive").length,
      subtitle: "Currently Inactive",
      color: "#1E3D73",
      icon: CancelOutlined,
      iconBackground: "#EAF1FF",
    },
  ];
  const overallInventorySummaryCards = [
    {
      label: "Total Category",
      value: categoryRows.length,
      subtitle: "Inventory Categories",
      color: "#1E3D73",
      icon: CategoryOutlined,
      iconBackground: "#EAF1FF",
    },
    {
      label: "Total Item",
      value: itemRows.length,
      subtitle: "Inventory Items",
      color: "#1E3D73",
      icon: Inventory2Outlined,
      iconBackground: "#EAF1FF",
    },
  ];

  return (
    <div className="p-0">
      {inventoryRootView === "overall" && (
        <div className="flex flex-col gap-8">
          <SummaryCards cards={overallInventorySummaryCards} columns={2} />
          <YearWiseTable
            containerClassName="meeting-reports-table book-meetings-table"
            compactToolbar
            searchAlignment="left"
            titleDivider
            loading={isInventoryLoading}
            //  key={isInventoryLoading ? 0 : selectedUnitInventoryRows?.length}
            key={isInventoryLoading ? 0 : overallInventoryRows?.length}
            search={true}
            // tableTitle="Overall Inventory"
            tableTitle={
              overallBuildingTab === "sunteck"
                ? "Overall ST Inventory"
                : overallBuildingTab === "dempo"
                  ? "Overall DTC Inventory"
                  : "Overall Inventory"
            }
            hideTitle={true}
            toolbarActions={
              <TextField
                select
                size="small"
                label="Select Filter"
                value={overallBuildingFilter}
                onChange={(event) => setOverallBuildingFilter(event.target.value)}
                className="table-toolbar-filter-select shrink-0"
                sx={{ width: 165, minWidth: 165, maxWidth: 165, backgroundColor: "#fff" }}
              >
                <MenuItem value="all">All</MenuItem>
                <MenuItem value="sunteck">Sunteck</MenuItem>
                <MenuItem value="dempo">Dempo</MenuItem>
              </TextField>
            }
            buttonTitle={"Add Inventory"}
            buttonIcon={Add}
            //  data={selectedUnitInventoryRows || []}
            data={filteredOverallInventoryRows}
            tableHeight={450}
            dateColumn={"date"}
            filterOnlyAfterDateChange
            columns={overallInventoryColumns}
            handleSubmit={handleAddAsset}
            exportData
            exportButtonVariant="light"
            exportAllColumns={true}
            taskExportDateTimeFormatting
            clientPagination
            pageSizeOptions={PAGE_SIZE_OPTIONS}
            paginationPageSize={DEFAULT_PAGE_SIZE}
          />
        </div>
      )}
      {inventoryRootView === "category" && (
        <div className="flex flex-col gap-8">
          <SummaryCards cards={categorySummaryCards} columns={3} />
          <AgTable
            containerClassName="meeting-reports-table book-meetings-table"
            searchAlignment="left"
            titleDivider
            loading={isInventoryLoading}
            data={filteredCategoryRows}
            columns={categoryColumns}
            search={true}
            tableTitle="Inventory Category"
            buttonTitle={"Add Category"}
            buttonIcon={Add}
            handleClick={handleOpenCategoryModal}
            tableHeight={450}
            exportData
            exportButtonVariant="light"
            toolbarActions={
              <TextField
                select
                size="small"
                label="Select Filter"
                value={categoryStatusFilter}
                onChange={(event) => setCategoryStatusFilter(event.target.value)}
                className="table-toolbar-filter-select shrink-0"
                sx={{ width: 170, backgroundColor: "#fff" }}
              >
                <MenuItem value="all">All</MenuItem>
                <MenuItem value="active">Active</MenuItem>
                <MenuItem value="inactive">Inactive</MenuItem>
              </TextField>
            }
            getRowStyle={({ data }) =>
              data?.isDeleted
                ? {
                    backgroundColor: "#eef1f5",
                    color: "#6b7280",
                    opacity: 0.82,
                  }
                : undefined
            }
          />
        </div>
      )}
      {inventoryRootView === "item" && (
        <div className="flex flex-col gap-8">
          <SummaryCards cards={itemSummaryCards} columns={3} />
          <AgTable
            containerClassName="meeting-reports-table book-meetings-table"
            searchAlignment="left"
            titleDivider
            loading={isInventoryLoading}
            data={filteredItemRows}
            columns={itemColumns}
            search={true}
            tableTitle="Inventory Item"
            buttonTitle={"Add Item"}
            buttonIcon={Add}
            handleClick={handleOpenAddItemModal}
            tableHeight={450}
            exportData
            exportButtonVariant="light"
            toolbarActions={
              <TextField
                select
                size="small"
                label="Select Filter"
                value={itemStatusFilter}
                onChange={(event) => setItemStatusFilter(event.target.value)}
                className="table-toolbar-filter-select shrink-0"
                sx={{ width: 170, backgroundColor: "#fff" }}
              >
                <MenuItem value="all">All</MenuItem>
                <MenuItem value="active">Active</MenuItem>
                <MenuItem value="inactive">Inactive</MenuItem>
              </TextField>
            }
            clientPagination
            pageSizeOptions={PAGE_SIZE_OPTIONS}
            paginationPageSize={DEFAULT_PAGE_SIZE}
            getRowStyle={({ data }) =>
              data?.isDeleted
                ? {
                    backgroundColor: "#eef1f5",
                    color: "#6b7280",
                    opacity: 0.82,
                  }
                : undefined
            }
          />
        </div>
      )}
      {inventoryRootView === "building" && (
        <>
          {!selectedUnit ? (
            <>
              {!forcedBuildingTab && (
                <Box
                  sx={{
                    border: "1px solid #d1d5db",
                    borderRadius: "8px",
                    overflow: "hidden",
                    mb: 3,
                    display: "flex",
                  }}
                >
                  {tabOptions
                    .filter((tab) => tab.isAllowed)
                    .map((tab, index, arr) => {
                      const isActive = selectedBuildingTab === tab.key;
                      return (
                        <button
                          key={tab.key}
                          type="button"
                          disabled={isActive}
                          onClick={() => handleTabChange(tab.key)}
                          className={`py-3 px-4 text-center font-normal text-[16px] transition-colors ${
                            arr.length === 1 ? "w-full" : "flex-1"
                          } ${
                            isActive
                              ? "bg-primary text-white cursor-default"
                              : "bg-white text-primary"
                          } ${index !== arr.length - 1 ? "border-r border-borderGray" : ""}`}
                        >
                          {tab.label}
                        </button>
                      );
                    })}
                </Box>
              )}
              <AgTable
                containerClassName="meeting-reports-table book-meetings-table"
                searchAlignment="left"
                titleDivider
                loading={isInventoryLoading}
                data={unitListingRows}
                showDateControls={false}
                toolbarDateControls={
                  <TableDateFilter
                    fields={[{ field: "date", label: "Inventory date" }]}
                    field="date"
                    range={unitDateRange}
                    onChange={(range) => setUnitDateRanges((current) => ({
                      ...current,
                      [selectedBuildingTab]: range,
                    }))}
                  />
                }
                columns={unitColumns}
                search={true}
                hideTitle={false}
                tableTitle={unitWiseHeading}
                tableHeight={440}
                exportData
                exportButtonVariant="light"
              />
            </>
          ) : (
            <>
              <YearWiseTable
                  containerClassName="meeting-reports-table book-meetings-table assigned-inventory-table -mt-6"
                  searchAlignment="left"
                  titleDivider
                  loading={isInventoryLoading}
                  key={
                    isInventoryLoading ? 0 : selectedUnitInventoryRows?.length
                  }
                  search={true}
                  tableTitle={dynamicInventoryTitle}
                  hideTitle={true}
                  data={selectedUnitInventoryRows || []}
                  tableHeight={450}
                  dateColumn={"date"}
                  columns={unitInventoryColumns}
                getRowStyle={({ data }) =>
                    data?.isDeleted
                      ? {
                          backgroundColor: "#eef1f5",
                          color: "#6b7280",
                          opacity: 0.82,
                        }
                      : undefined
                  }
                  titleRightContent={
                    <div className="flex shrink-0 flex-nowrap items-center gap-2">
                      {selectedUnitInventorySummaryCards.map((card) => (
                        <StatusChip
                          key={card.key}
                          status="Total"
                          count={Number(card.value || 0)}
                          variant="count"
                          label={`${card.label.toUpperCase()} : ${Number(
                            card.value || 0,
                          ).toLocaleString("en-IN")}`}
                        />
                      ))}
                    </div>
                  }
                  exportData
                  exportButtonVariant="light"
                  exportAllColumns={false}
                  taskExportDateTimeFormatting
                  clientPagination
                  pageSizeOptions={PAGE_SIZE_OPTIONS}
                  paginationPageSize={DEFAULT_PAGE_SIZE}
                />
            </>
          )}
        </>
      )}
      {/* </PageFrame> */}

      <CommonManageModal
        open={isCategoryModalOpen}
        onClose={() => {
          setIsCategoryModalOpen(false);
          setCategoryModalMode("add");
        }}
        mode={categoryModalMode === "view" ? "view" : "edit"}
        formId={categoryModalMode === "add" ? "inventory-category-add-form" : "inventory-category-edit-form"}
        formSectionTitle="Category Information"
        viewSectionTitle="Category Information"
        headerIcon={MdOutlineRemoveRedEye}
        sectionIcon={MdOutlineRemoveRedEye}
        submitLabel={categoryModalMode === "add" ? "Create" : "Save Changes"}
        submitIcon={categoryModalMode === "edit" ? MdSave : undefined}
        submitDisabled={isCreatingCategory || isUpdatingCategory}
        onReset={categoryModalMode === "add" ? () => resetCategoryForm({ categoryName: "" }) : () => resetCategoryEditForm({ categoryName: selectedCategory?.categoryName || "", status: String(selectedCategory?.isActive ?? true) })}
        viewHeightClass="h-auto max-h-[86vh]"
        viewContentClassName="!p-3"
        title={
          categoryModalMode === "add"
            ? "Add Inventory Category"
            : categoryModalMode === "edit"
              ? "Edit Inventory Category"
              : "View Inventory Category"
        }
      >
        {categoryModalMode === "add" && (
          <form
            id="inventory-category-add-form"
            onSubmit={handleCategorySubmit(handleCategoryFormSubmit)}
            className="grid grid-cols-1 gap-4"
          >
            <Controller
              name="categoryName"
              control={categoryControl}
              rules={{
                required: "Category name is required",
              }}
              render={({ field }) => (
                <TextField
                  {...field}
                  label="Category Name"
                  size="small"
                  fullWidth
                  error={!!categoryErrors.categoryName}
                  helperText={categoryErrors.categoryName?.message}
                />
              )}
            />
          </form>
        )}
        {categoryModalMode === "view" && selectedCategory && (
          <div className="grid gap-3">
              <DetalisFormatted
                title="Category Name"
                detail={selectedCategory?.categoryName || "N/A"}
              />
              <DetalisFormatted
                title="Status"
                detail={selectedCategory?.isActive ? "Active" : "Inactive"}
              />
              {selectedCategory?.isDeleted && (
                <DetalisFormatted
                  title="Deleted By"
                  detail={
                    `${selectedCategory?.deletedBy?.firstName || ""} ${selectedCategory?.deletedBy?.lastName || ""}`.trim() ||
                    "N/A"
                  }
                />
              )}
          </div>
        )}
        {categoryModalMode === "edit" && (
          <form
            id="inventory-category-edit-form"
            onSubmit={handleCategoryEditSubmit(handleCategoryEditFormSubmit)}
            className="grid grid-cols-1 gap-4 sm:grid-cols-2"
          >
            <Controller
              name="categoryName"
              control={categoryEditControl}
              rules={{ required: "Category name is required" }}
              render={({ field }) => (
                <TextField
                  {...field}
                  label="Category Name"
                  size="small"
                  fullWidth
                  error={!!categoryEditErrors.categoryName}
                  helperText={categoryEditErrors.categoryName?.message}
                />
              )}
            />
            <Controller
              name="status"
              control={categoryEditControl}
              render={({ field }) => (
                <TextField
                  {...field}
                  select
                  label="Status"
                  size="small"
                  fullWidth
                >
                  <MenuItem value="true">Active</MenuItem>
                  <MenuItem value="false">Inactive</MenuItem>
                </TextField>
              )}
            />

          </form>
        )}
      </CommonManageModal>

      <CommonManageModal
        open={isAddItemModalOpen}
        onClose={() => {
          setIsAddItemModalOpen(false);
          setItemModalMode("add");
        }}
        mode={itemModalMode === "view" ? "view" : "edit"}
        formId={itemModalMode === "add" ? "inventory-item-add-form" : "inventory-item-edit-form"}
        formSectionTitle="Item Information"
        viewSectionTitle="Item Information"
        headerIcon={MdOutlineCategory}
        sectionIcon={MdOutlineCategory}
        submitLabel={itemModalMode === "add" ? "Add Item" : "Save Changes"}
        submitIcon={itemModalMode === "add" ? MdAddBox : MdSave}
        submitDisabled={isCreatingItem || isUpdatingItem}
        submitLoading={isCreatingItem || isUpdatingItem}
        onReset={itemModalMode === "add" ? () => resetAddItemForm({ category: "", itemName: "" }) : () => resetItemEditForm({ itemName: selectedItem?.name || "", category: selectedItem?.category?._id || "", status: String(selectedItem?.isActive ?? true) })}
        viewHeightClass="h-auto max-h-[86vh]"
        viewContentClassName="!p-3"
        title={
          itemModalMode === "add"
            ? "Add item"
            : itemModalMode === "edit"
              ? "Edit Inventory Item"
              : "View Inventory Item"
        }
      >
        {/* <form
          onSubmit={handleAddItemSubmit(handleAddItemFormSubmit)}
          className="grid grid-cols-1 gap-4"
        >
          <Controller
            name="category"
            control={addItemControl}
            rules={{ required: "Category required" }}
            render={({ field }) => (
              <TextField
                {...field}
                label="Category"
                size="small"
                fullWidth
                select
                error={!!addItemErrors.category}
                helperText={addItemErrors.category?.message}
              >
                <MenuItem value="">Select category</MenuItem>
                {inventoryCategories
                  .filter((category) => category.isActive)
                  .map((category) => (
                    <MenuItem key={category._id} value={category._id}>
                      {category.categoryName}
                    </MenuItem>
                  ))}
              </TextField>
            )}
          />
          <Controller
            name="itemName"
            control={addItemControl}
            rules={{
              required: "Item name is required",
              validate: {
                isAlphanumeric,
                noOnlyWhitespace,
              },
            }}
            render={({ field }) => (
              <TextField
                {...field}
                label="Item Name"
                fullWidth
                size="small"
                error={!!addItemErrors.itemName}
                helperText={addItemErrors.itemName?.message}
              />
            )}
          />
          <PrimaryButton
            title={isCreatingItem ? "Adding..." : "Add Item"}
            className="w-full"
            type="submit"
            disabled={isCreatingItem}
          />
        </form> */}
        {itemModalMode === "add" && (
          <form
            id="inventory-item-add-form"
            onSubmit={handleAddItemSubmit(handleAddItemFormSubmit)}
            className="grid grid-cols-1 gap-4 sm:grid-cols-2"
          >
            <Controller
              name="category"
              control={addItemControl}
              rules={{ required: "Category required" }}
              render={({ field }) => (
                <TextField
                  {...field}
                  label="Category"
                  size="small"
                  fullWidth
                  select
                  error={!!addItemErrors.category}
                  helperText={addItemErrors.category?.message}
                >
                  <MenuItem value="">Select category</MenuItem>
                  {categoriesPending ? (
                    <AdminLoadingSkeleton variant="option" />
                  ) : (
                    inventoryCategories
                      .filter((category) => category.isActive)
                      .map((category) => (
                        <MenuItem key={category._id} value={category._id}>
                          {category.categoryName}
                        </MenuItem>
                      ))
                  )}
                </TextField>
              )}
            />
            <Controller
              name="itemName"
              control={addItemControl}
              rules={{
                required: "Item name is required",
                // validate: {
                //   isAlphanumeric,
                //   noOnlyWhitespace,
                // },
              }}
              render={({ field }) => (
                <TextField
                  {...field}
                  label="Item Name"
                  fullWidth
                  size="small"
                  error={!!addItemErrors.itemName}
                  helperText={addItemErrors.itemName?.message}
                />
              )}
            />
          </form>
        )}
        {itemModalMode === "view" && selectedItem && (
          <div className="grid gap-3">
            <div className="grid grid-cols-1 gap-3">
              <DetalisFormatted
                title="Category"
                detail={
                  selectedItem?.category?.categoryName ||
                  selectedItem?.category?.name ||
                  "N/A"
                }
              />
              <DetalisFormatted
                title="Item Name"
                detail={selectedItem?.name || "N/A"}
              />
              <DetalisFormatted
                title="Status"
                detail={selectedItem?.isActive ? "Active" : "Inactive"}
              />
              {selectedItem?.isDeleted && (
                <DetalisFormatted
                  title="Deleted By"
                  detail={
                    `${selectedItem?.deletedBy?.firstName || ""} ${selectedItem?.deletedBy?.lastName || ""}`.trim() ||
                    "N/A"
                  }
                />
              )}
            </div>
            {/* <div>
              <div className="font-semibold mb-2">Action</div>
              <PrimaryButton
                title="Edit"
                handleSubmit={() => handleItemEditOpen(selectedItem)}
              />
            </div> */}
          </div>
        )}
        {itemModalMode === "edit" && (
          <form
            id="inventory-item-edit-form"
            onSubmit={handleItemEditSubmit(handleItemEditFormSubmit)}
            className="grid grid-cols-1 gap-4 sm:grid-cols-2"
          >
            <Controller
              name="category"
              control={itemEditControl}
              rules={{ required: "Category required" }}
              render={({ field }) => (
                <TextField
                  {...field}
                  label="Category"
                  size="small"
                  fullWidth
                  select
                  disabled
                  error={!!itemEditErrors.category}
                  helperText={itemEditErrors.category?.message}
                >
                  <MenuItem value="">Select category</MenuItem>
                  {categoriesPending ? (
                    <AdminLoadingSkeleton variant="option" />
                  ) : (
                    inventoryCategories.map((category) => (
                      <MenuItem key={category._id} value={category._id}>
                        {category.categoryName}
                      </MenuItem>
                    ))
                  )}
                </TextField>
              )}
            />
            <Controller
              name="itemName"
              control={itemEditControl}
              rules={{
                required: "Item name is required",
                validate: { isAlphanumeric, noOnlyWhitespace },
              }}
              render={({ field }) => (
                <TextField
                  {...field}
                  label="Item Name"
                  fullWidth
                  size="small"
                  error={!!itemEditErrors.itemName}
                  helperText={itemEditErrors.itemName?.message}
                />
              )}
            />
            <Controller
              name="status"
              control={itemEditControl}
              render={({ field }) => (
                <TextField
                  {...field}
                  select
                  label="Status"
                  size="small"
                  fullWidth
                  className="sm:col-span-2"
                >
                  <MenuItem value="true">Active</MenuItem>
                  <MenuItem value="false">Inactive</MenuItem>
                </TextField>
              )}
            />
          </form>
        )}
      </CommonManageModal>

      <CommonManageModal
        open={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        mode={modalMode === "view" ? "view" : "edit"}
        formId={modalMode === "add" ? "inventory-add-form" : modalMode === "inventoryEdit" ? "inventory-edit-form" : "inventory-assign-form"}
        formSectionTitle={modalMode === "add" || modalMode === "inventoryEdit" ? "Inventory Information" : "Assign Inventory"}
        headerIcon={modalMode === "add" ? MdInventory2 : modalMode === "view" ? MdOutlineRemoveRedEye : MdOutlineCategory}
        sectionIcon={modalMode === "add" ? MdInventory2 : modalMode === "view" ? MdOutlineRemoveRedEye : MdOutlineCategory}
        submitLabel={modalMode === "add" ? "Add Inventory" : modalMode === "inventoryEdit" ? "Save Changes" : inventoryRootView === "overall" ? "Assign" : "Update Inventory"}
        submitIcon={modalMode === "add" ? MdInventory2 : MdSave}
        submitDisabled={modalMode === "add" ? isAddingAsset : isUpdatingAsset}
        submitLoading={modalMode === "add" ? isAddingAsset : isUpdatingAsset}
        onReset={() => modalMode === "add" ? resetAddInventory() : resetUpdateInventory()}
        viewHeightClass="h-auto max-h-[88vh]"
        viewWidthClass="w-[min(94vw,680px)]"
        editWidthClass="w-[min(94vw,820px)]"
        editMaxWidth={820}
        viewContentClassName="!p-3"
        title={
          modalMode === "view"
            ? "View Details"
            : modalMode === "add"
              ? "Add Inventory"
              : modalMode === "inventoryEdit"
                ? "Edit Inventory"
                : inventoryRootView === "overall"
                  ? "Assign Inventory"
                  : `Edit Inventory - ${
                      selectedAsset?.unit?.unitNo ||
                      selectedAsset?.unitNo ||
                      "Unit"
                    }`
        }
      >
        {["add", "inventoryEdit"].includes(modalMode) && (
          <div>
            <form
              id={modalMode === "add" ? "inventory-add-form" : "inventory-edit-form"}
              onSubmit={
                modalMode === "inventoryEdit"
                  ? handleUpdate(handleUpdateSubmit)
                  : handleSubmit(handleFormSubmit)
              }
              className="flex flex-col gap-4"
            >
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <Controller
                  name="addedByName"
                  control={
                    modalMode === "inventoryEdit" ? updateControl : control
                  }
                  render={({ field }) => (
                    <TextField
                      {...field}
                      label="Name"
                      fullWidth
                      size="small"
                      disabled
                    />
                  )}
                />
                <Controller
                  name="date"
                  control={
                    modalMode === "inventoryEdit" ? updateControl : control
                  }
                  render={({ field }) => (
                    <TextField
                      {...field}
                      type="date"
                      label="Date"
                      fullWidth
                      size="small"
                      InputLabelProps={{ shrink: true }}
                      disabled
                    />
                  )}
                />
                <Controller
                  name="buildingName"
                  control={
                    modalMode === "inventoryEdit" ? updateControl : control
                  }
                  rules={{ required: "Building name is required" }}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      label="Building Name"
                      select
                      fullWidth
                      size="small"
                      className="md:col-span-2"
                      error={
                        !!(
                          modalMode === "inventoryEdit" ? updateErrors : errors
                        ).buildingName
                      }
                      helperText={
                        (modalMode === "inventoryEdit" ? updateErrors : errors)
                          .buildingName?.message
                      }
                      disabled={
                        modalMode === "add" &&
                        inventoryRootView === "overall" &&
                        Boolean(overallBuildingTab)
                      }
                    >
                      {!(
                        inventoryRootView === "overall" && overallBuildingTab
                      ) && (
                        <MenuItem value="" disabled>
                          Select building
                        </MenuItem>
                      )}
                      {tabOptions
                        .filter((tab) => tab.isAllowed)
                        .map((tab) => (
                          <MenuItem key={tab.key} value={tab.buildingName}>
                            {tab.buildingName}
                          </MenuItem>
                        ))}
                    </TextField>
                  )}
                />
                {/* <Controller
                  name="unitNo"
                  control={modalMode === "inventoryEdit" ? updateControl : control}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      label="Unit No"
                      fullWidth
                      size="small"
                      disabled={modalMode === "add"}
                    />
                  )}
                /> */}
                <Controller
                  name="category"
                  control={
                    modalMode === "inventoryEdit" ? updateControl : control
                  }
                  rules={{ required: "Category required" }}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      onChange={(event) => {
                        field.onChange(event);
                        if (modalMode === "inventoryEdit") {
                          setValue("itemName", "");
                        }
                      }}
                      label="Category"
                      size="small"
                      fullWidth
                      select
                      error={
                        !!(
                          modalMode === "inventoryEdit" ? updateErrors : errors
                        ).category
                      }
                      helperText={
                        (modalMode === "inventoryEdit" ? updateErrors : errors)
                          .category?.message
                      }
                    >
                      <MenuItem value="">Select category</MenuItem>
                      {categoriesPending ? (
                        <AdminLoadingSkeleton variant="option" />
                      ) : (
                        inventoryCategories
                          .filter((category) => category.isActive)
                          .map((category) => (
                            <MenuItem key={category._id} value={category._id}>
                              {category.categoryName}
                            </MenuItem>
                          ))
                      )}
                    </TextField>
                  )}
                />
                <Controller
                  name="itemName"
                  control={
                    modalMode === "inventoryEdit" ? updateControl : control
                  }
                  rules={{
                    required: "Item name is required",
                  }}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      label="Item Name"
                      size="small"
                      fullWidth
                      select
                      error={
                        !!(
                          modalMode === "inventoryEdit" ? updateErrors : errors
                        ).itemName
                      }
                      helperText={
                        (modalMode === "inventoryEdit" ? updateErrors : errors)
                          .itemName?.message
                      }
                    >
                      <MenuItem value="">Select item</MenuItem>
                      {itemsPending ? (
                        <AdminLoadingSkeleton variant="option" />
                      ) : (
                        (modalMode === "inventoryEdit"
                          ? updateItemOptions
                          : itemOptions
                        ).map((item) => (
                          <MenuItem key={item.id} value={item.id}>
                            {item.name}
                          </MenuItem>
                        ))
                      )}
                    </TextField>
                  )}
                />
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                <Controller
                  name="openingInventoryUnits"
                  control={
                    modalMode === "inventoryEdit" ? updateControl : control
                  }
                  rules={{
                    required: "Opening units required",
                    min: {
                      value: 0,
                      message: "Opening units cannot be negative",
                    },
                  }}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      label="Opening Units"
                      type="number"
                      size="small"
                      fullWidth
                      disabled={modalMode === "add"}
                      error={!!updateErrors.openingInventoryUnits}
                      helperText={updateErrors.openingInventoryUnits?.message}
                    />
                  )}
                />

                <Controller
                  name="openingPerUnitPrice"
                  control={
                    modalMode === "inventoryEdit" ? updateControl : control
                  }
                  rules={{
                    required: "Opening per unit price required",
                    min: { value: 0, message: "Price cannot be negative" },
                  }}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      label="Opening Per Unit Price"
                      type="number"
                      size="small"
                      fullWidth
                      disabled={modalMode === "add"}
                      error={!!updateErrors.openingPerUnitPrice}
                      helperText={updateErrors.openingPerUnitPrice?.message}
                    />
                  )}
                />

                <Controller
                  name="openingInventoryValue"
                  control={
                    modalMode === "inventoryEdit" ? updateControl : control
                  }
                  render={({ field }) => (
                    <TextField
                      {...field}
                      label="Opening Value"
                      type="number"
                      size="small"
                      fullWidth
                      disabled
                    />
                  )}
                />
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                <Controller
                  name="newPurchaseUnits"
                  control={
                    modalMode === "inventoryEdit" ? updateControl : control
                  }
                  rules={{
                    required: "New purchase units required",
                    min: {
                      value: 0,
                      message: "New purchase units cannot be negative",
                    },
                  }}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      label="New Purchase Units"
                      type="number"
                      size="small"
                      fullWidth
                      error={
                        !!(
                          modalMode === "inventoryEdit" ? updateErrors : errors
                        ).newPurchaseUnits
                      }
                      helperText={
                        (modalMode === "inventoryEdit" ? updateErrors : errors)
                          .newPurchaseUnits?.message
                      }
                    />
                  )}
                />

                <Controller
                  name="newPurchasePerUnitPrice"
                  control={
                    modalMode === "inventoryEdit" ? updateControl : control
                  }
                  rules={{
                    required: "New per unit price required",
                    min: { value: 0, message: "Price cannot be negative" },
                  }}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      label="New Purchase Per Unit Price"
                      type="number"
                      size="small"
                      fullWidth
                      error={
                        !!(
                          modalMode === "inventoryEdit" ? updateErrors : errors
                        ).newPurchasePerUnitPrice
                      }
                      helperText={
                        (modalMode === "inventoryEdit" ? updateErrors : errors)
                          .newPurchasePerUnitPrice?.message
                      }
                    />
                  )}
                />

                <Controller
                  name="newPurchaseInventoryValue"
                  control={
                    modalMode === "inventoryEdit" ? updateControl : control
                  }
                  render={({ field }) => (
                    <TextField
                      {...field}
                      label="New Purchase Value"
                      type="number"
                      size="small"
                      fullWidth
                      disabled
                    />
                  )}
                />
              </div>

            </form>
          </div>
        )}

        {modalMode === "view" &&
          selectedAsset &&
          (inventoryRootView === "overall" ? (
            <div className="grid gap-4">
              <FormSection title="Item Information" icon={MdInventory2} fullWidth bodyClassName="!block !p-4">
                <div className="space-y-3">
                  <DetalisFormatted
                    title="Item Name"
                    detail={selectedAsset.itemName || "N/A"}
                  />
                  <DetalisFormatted
                    title="Department"
                    detail={
                      selectedAsset.department?.name ||
                      selectedAsset.departmentName ||
                      selectedAsset.department ||
                      "N/A"
                    }
                  />
                  <DetalisFormatted
                    title="Building Name"
                    detail={selectedAsset.buildingName || "N/A"}
                  />
                  <DetalisFormatted
                    title="Category"
                    detail={selectedAsset.categoryName || "N/A"}
                  />
                  <DetalisFormatted
                    title="Date"
                    detail={formatDateTime(selectedAsset.dateRaw)}
                  />
                </div>
              </FormSection>

              <FormSection title="Inventory Units" icon={MdOutlineCategory} fullWidth bodyClassName="!block !p-4">
                <div className="space-y-3">
                  <DetalisFormatted
                    title="Opening Units"
                    detail={
                      selectedAsset.openingInventoryUnits !== null &&
                      selectedAsset.openingInventoryUnits !== undefined
                        ? selectedAsset.openingInventoryUnits
                        : "NA"
                    }
                  />
                  <DetalisFormatted
                    title="Opening Per Unit Price"
                    detail={
                      selectedAsset.openingPerUnitPrice != null
                        ? `INR ${inrFormat(selectedAsset.openingPerUnitPrice)}`
                        : "N/A"
                    }
                  />
                  <DetalisFormatted
                    title="New Purchase Units"
                    detail={
                      selectedAsset.newPurchaseUnits !== null &&
                      selectedAsset.newPurchaseUnits !== undefined
                        ? selectedAsset.newPurchaseUnits
                        : "NA"
                    }
                  />
                  <DetalisFormatted
                    title="New Purchase Per Unit Price"
                    detail={
                      selectedAsset.newPurchasePerUnitPrice != null
                        ? `INR ${inrFormat(selectedAsset.newPurchasePerUnitPrice)}`
                        : "N/A"
                    }
                  />
                  <DetalisFormatted
                    title="Closing Units"
                    detail={
                      selectedAsset.newRemainingUnitValue ??
                      selectedAsset.remainingNewPurchaseInventoryUnits ??
                      selectedAsset.closingInventoryUnits ??
                      "0"
                    }
                  />
                </div>
              </FormSection>

              <FormSection title="Inventory Value" icon={MdInventory2} fullWidth bodyClassName="!block !p-4">
                <div className="space-y-3">
                  <DetalisFormatted
                    title="Opening Value"
                    detail={`INR ${
                      inrFormat(selectedAsset.openingInventoryValue) ?? "N/A"
                    }`}
                  />
                  <DetalisFormatted
                    title="New Purchase Value"
                    detail={`INR ${
                      inrFormat(selectedAsset.newPurchaseInventoryValue) ??
                      "N/A"
                    }`}
                  />
                </div>
              </FormSection>

              <FormSection title="Consumption & Added Value" icon={MdOutlineCategory} fullWidth bodyClassName="!block !p-4">
                <div className="space-y-3">
                  <DetalisFormatted
                    title="Consumed Value"
                    detail={inrFormat(
                      getInventoryConsumedValue(selectedAsset),
                    )}
                  />
                  <DetalisFormatted
                    title="Added Value"
                    detail={inrFormat(getInventoryAddedValue(selectedAsset))}
                  />
                </div>
              </FormSection>

              <FormSection title="Inventory Added By" icon={MdInventory2} fullWidth bodyClassName="!block !p-4">
                <div className="space-y-3">
                  <DetalisFormatted
                    title="Name"
                    detail={selectedAsset.addedByName || "N/A"}
                  />
                </div>
              </FormSection>
            </div>
          ) : (
            <div className="grid gap-4">
              <FormSection title="Item Information" icon={MdInventory2} fullWidth bodyClassName="!block !p-4">
                {selectedAsset.image && (
                  <div className="mb-4 flex justify-center">
                    <img src={selectedAsset.image} alt="Asset" className="max-h-40 rounded-md object-contain" />
                  </div>
                )}
                <div className="space-y-3">
                  <DetalisFormatted title="Item Name" detail={selectedAsset.itemName || "N/A"} />
                  <DetalisFormatted title="Department" detail={selectedAsset.department?.name || selectedAsset.department || "N/A"} />
                  <DetalisFormatted title="Date" detail={formatDateTime(selectedAsset.dateRaw)} />
                  <DetalisFormatted title="Category" detail={selectedAsset.categoryName || "N/A"} />
                  <DetalisFormatted title="Building" detail={selectedAsset.buildingName || "N/A"} />
                  <DetalisFormatted title="Unit" detail={selectedAsset.unit?.unitNo || selectedAsset.unitNo || "N/A"} />
                </div>
              </FormSection>

              <FormSection title="Inventory Units" icon={MdOutlineCategory} fullWidth bodyClassName="!block !p-4">
                <div className="space-y-3">
                  <DetalisFormatted title="New Assigned Unit" detail={getUnitAssignedDisplayValue(selectedAsset)} />
                  <DetalisFormatted title="New Consumed Units" detail={selectedAsset.totalConsumed ?? selectedAsset.consumedNewPurchaseInventoryUnits ?? "0"} />
                  <DetalisFormatted title="New Remaining Units" detail={selectedAsset.newRemainingUnitValue ?? selectedAsset.remainingNewPurchaseInventoryUnits ?? selectedAsset.closingInventoryUnits ?? "0"} />
                  <DetalisFormatted title="Closing Units" detail={selectedAsset.newRemainingUnitValue ?? selectedAsset.remainingNewPurchaseInventoryUnits ?? selectedAsset.closingInventoryUnits ?? "0"} />
                </div>
              </FormSection>

              <FormSection title="Inventory Added By" icon={MdInventory2} fullWidth bodyClassName="!block !p-4">
                <DetalisFormatted title="Name" detail={selectedAsset.addedByName || "N/A"} />
              </FormSection>
            </div>
          ))}

        {["edit", "assign"].includes(modalMode) && (
          <div>
            <form
              id="inventory-assign-form"
              onSubmit={handleUpdate(handleUpdateSubmit)}
              className="flex flex-col gap-4"
            >
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <Controller
                  name="addedByName"
                  control={updateControl}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      label="Name"
                      fullWidth
                      size="small"
                      disabled
                    />
                  )}
                />
                <Controller
                  name="date"
                  control={updateControl}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      type="date"
                      label="Date"
                      fullWidth
                      size="small"
                      InputLabelProps={{ shrink: true }}
                      disabled
                    />
                  )}
                />
                <Controller
                  name="buildingName"
                  control={updateControl}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      label="Building Name"
                      fullWidth
                      size="small"
                      disabled
                    />
                  )}
                />
                <Controller
                  name="unitNo"
                  control={updateControl}
                  rules={
                    inventoryRootView === "overall"
                      ? { required: "Unit No is required" }
                      : undefined
                  }
                  render={({ field }) =>
                    inventoryRootView === "overall" ? (
                      <FormControl
                        fullWidth
                        size="small"
                        error={!!updateErrors.unitNo}
                      >
                        <InputLabel id="assign-unit-no-label">
                          Assign Unit No
                        </InputLabel>
                        <Select
                          {...field}
                          labelId="assign-unit-no-label"
                          label="Assign Unit No"
                          value={field.value ?? ""}
                          onChange={(event) =>
                            field.onChange(event.target.value)
                          }
                        >
                          <MenuItem value="">Select unit</MenuItem>
                          {unitsPending ? (
                            <AdminLoadingSkeleton variant="option" />
                          ) : (
                            selectedBuildingUnits.map((unit) => (
                              <MenuItem key={unit?._id} value={unit?._id}>
                                {unit?.unitNo}
                              </MenuItem>
                            ))
                          )}
                        </Select>
                        <FormHelperText>
                          {updateErrors.unitNo?.message}
                        </FormHelperText>
                      </FormControl>
                    ) : (
                      <TextField
                        {...field}
                        value={field.value ?? ""}
                        label="Unit No"
                        fullWidth
                        size="small"
                        disabled
                      />
                    )
                  }
                />
                <Controller
                  name="category"
                  control={updateControl}
                  rules={{ required: "Category required" }}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      label="Category"
                      size="small"
                      fullWidth
                      select
                      disabled
                      error={!!updateErrors.category}
                      helperText={updateErrors.category?.message}
                    >
                      <MenuItem value="">Select category</MenuItem>
                      {categoriesPending ? (
                        <AdminLoadingSkeleton variant="option" />
                      ) : (
                        inventoryCategories
                          .filter((category) => category.isActive)
                          .map((category) => (
                            <MenuItem key={category._id} value={category._id}>
                              {category.categoryName}
                            </MenuItem>
                          ))
                      )}
                    </TextField>
                  )}
                />
                <Controller
                  name="itemName"
                  control={updateControl}
                  rules={{
                    required: "Item name is required",
                    // validate: {
                    //   isAlphanumeric,
                    //   noOnlyWhitespace,
                    // },
                  }}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      label="Item Name"
                      fullWidth
                      size="small"
                      disabled
                      error={!!updateErrors.itemName}
                      helperText={updateErrors.itemName?.message}
                    />
                  )}
                />
              </div>

              {inventoryRootView === "overall" && (
                <>
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                    <Controller
                      name="openingInventoryUnits"
                      control={updateControl}
                      rules={{ required: "Opening units required" }}
                      render={({ field }) => (
                        <TextField
                          {...field}
                          label="Opening Units"
                          type="number"
                          size="small"
                          fullWidth
                          disabled
                          // error={!!updateErrors.openingInventoryUnits}
                          // helperText={updateErrors.openingInventoryUnits?.message}
                        />
                      )}
                    />

                    <Controller
                      name="openingPerUnitPrice"
                      control={updateControl}
                      // rules={{ required: "Per unit price required" }}
                      render={({ field }) => (
                        <TextField
                          {...field}
                          label="Opening Per Unit Price"
                          type="number"
                          size="small"
                          fullWidth
                          disabled
                          // error={!!updateErrors.openingPerUnitPrice}
                          // helperText={updateErrors.openingPerUnitPrice?.message}
                        />
                      )}
                    />

                    <Controller
                      name="openingInventoryValue"
                      control={updateControl}
                      rules={{ required: "Opening value required" }}
                      render={({ field }) => (
                        <TextField
                          {...field}
                          label="Opening Value"
                          type="number"
                          size="small"
                          fullWidth
                          disabled
                        />
                      )}
                    />
                  </div>

                  <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                    <Controller
                      name="newPurchaseUnits"
                      control={updateControl}
                      // rules={{ required: "New purchase units required" }}
                      render={({ field }) => (
                        <TextField
                          {...field}
                          label="New Purchase Units"
                          type="number"
                          size="small"
                          fullWidth
                          disabled
                          // error={!!updateErrors.newPurchaseUnits}
                          // helperText={updateErrors.newPurchaseUnits?.message}
                        />
                      )}
                    />

                    <Controller
                      name="newPurchasePerUnitPrice"
                      control={updateControl}
                      // rules={{ required: "New per unit price required" }}
                      render={({ field }) => (
                        <TextField
                          {...field}
                          label="New Purchase Per Unit Price"
                          type="number"
                          size="small"
                          fullWidth
                          disabled
                          // error={!!updateErrors.newPurchasePerUnitPrice}
                          // helperText={updateErrors.newPurchasePerUnitPrice?.message}
                        />
                      )}
                    />

                    <Controller
                      name="newPurchaseInventoryValue"
                      control={updateControl}
                      render={({ field }) => (
                        <TextField
                          {...field}
                          label="New Purchase Value"
                          type="number"
                          size="small"
                          fullWidth
                          disabled
                        />
                      )}
                    />
                  </div>
                </>
              )}

              {inventoryRootView !== "overall" && (
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <Controller
                    name="remainingOpeningInventoryUnits"
                    control={updateControl}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        label="New Assigned Unit"
                        type="number"
                        size="small"
                        fullWidth
                        disabled
                        className="md:col-span-2"
                      />
                    )}
                  />
                </div>
              )}

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <Controller
                  name="remainingNewPurchaseInventoryUnits"
                  control={updateControl}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      label="New Remaining Units"
                      type="number"
                      size="small"
                      fullWidth
                      disabled
                    />
                  )}
                />
                <Controller
                  name="newConsumedUnitValue"
                  control={updateControl}
                  rules={{
                    required: "New consumed unit value is required",
                    min: {
                      value: 1,
                      message: "Consumed units must be greater than 0",
                    },
                    validate: (value) => {
                      const availableUnits = Number(
                        selectedAsset?.newRemainingUnitValue ??
                          selectedAsset?.remainingNewPurchaseInventoryUnits ??
                          selectedAsset?.remainingUnits ??
                          selectedAsset?.closingInventoryUnits ??
                          0,
                      );

                      return (
                        Number(value) <= availableUnits ||
                        `Only ${availableUnits} unit(s) are available`
                      );
                    },
                  }}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      label={
                        inventoryRootView === "overall"
                          ? "Assigned Unit Value"
                          : "New Consumed Units"
                      }
                      type="number"
                      inputProps={{ min: 1 }}
                      size="small"
                      fullWidth
                      error={!!updateErrors.newConsumedUnitValue}
                      helperText={updateErrors.newConsumedUnitValue?.message}
                    />
                  )}
                />
              </div>

            </form>
          </div>
        )}
      </CommonManageModal>
      <ConfirmationModal
        open={Boolean(categoryAction)}
        onClose={() => setCategoryAction(null)}
        onConfirm={() =>
          categoryAction?.type === "restore"
            ? restoreCategory(categoryAction?.row?._id)
            : deleteCategory(categoryAction?.row?._id)
        }
        title={categoryAction?.type === "restore" ? "Restore Category" : "Delete Category"}
        message={
          categoryAction?.type === "restore"
            ? "Are you sure you want to restore this category?"
            : canManageDeleted
              ? "Are you sure you want to permanently delete this category?"
              : "Are you sure you want to delete this category?"
        }
        confirmText={categoryAction?.type === "restore" ? "Restore" : "Delete"}
        confirmIcon={categoryAction?.type === "restore" ? MdOutlineRestore : MdDeleteForever}
        cancelIcon={MdClose}
        isLoading={isDeletingCategory || isRestoringCategory}
      />
      <ConfirmationModal
        open={Boolean(itemAction)}
        onClose={() => setItemAction(null)}
        onConfirm={() =>
          itemAction?.type === "restore"
            ? restoreItem(itemAction?.row?._id)
            : deleteItem(itemAction?.row?._id)
        }
        title={itemAction?.type === "restore" ? "Restore Item" : "Delete Item"}
        message={
          itemAction?.type === "restore"
            ? "Are you sure you want to restore this item?"
            : canManageDeleted
              ? "Are you sure you want to permanently delete this item?"
              : "Are you sure you want to delete this item?"
        }
        confirmText={itemAction?.type === "restore" ? "Restore" : "Delete"}
        confirmIcon={itemAction?.type === "restore" ? MdOutlineRestore : MdDeleteForever}
        cancelIcon={MdClose}
        isLoading={isDeletingItem || isRestoringItem}
      />
    </div>
  );
};

export default Inventory;
