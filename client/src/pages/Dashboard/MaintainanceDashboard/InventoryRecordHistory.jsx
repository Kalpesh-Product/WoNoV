import { useCallback, useEffect, useMemo, useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useLocation, useParams } from "react-router-dom";
import useAxiosPrivate from "../../../hooks/useAxiosPrivate";
import usePageDepartment from "../../../hooks/usePageDepartment";
import AgTable from "../../../components/AgTable";
import CommonManageModal from "../../../components/Forms/CommonManageModal";
import { FormSection } from "../../../components/Forms/FormLayout";
import DetalisFormatted from "../../../components/DetalisFormatted";
import ConfirmationModal from "../../../components/ConfirmationModal";
import { inrFormat } from "../../../utils/currencyFormat";
import formatDateTime from "../../../utils/formatDateTime";
import { queryClient } from "../../../main";
import { toast } from "sonner";
import {
  MdClose,
  MdDeleteForever,
  MdInventory2,
  MdOutlineCategory,
  MdOutlineRemoveRedEye,
  MdOutlineRestore,
} from "react-icons/md";
import {
  DEFAULT_PAGE_SIZE,
  PAGE_SIZE_OPTIONS,
} from "../../../constants/pagination";
import { filterTableRows } from "../../../utils/tableFilters";

const normalizeUnitNo = (value) =>
  String(value || "")
    .trim()
    .toUpperCase()
    .replace(/^ST\s*/i, "")
    .replace(/\s+/g, " ");

const normalizeText = (value) =>
  String(value || "")
    .trim()
    .toLowerCase();

const toTime = (value) => new Date(value || 0).getTime() || 0;

const getHistoryConsumedValue = (inventory) =>
  Number(
    inventory?.consumedValue ??
      inventory?.newConsumedUnitValue ??
      inventory?.totalConsumed ??
      inventory?.consumedNewPurchaseInventoryUnits ??
      0,
  );

const getHistoryAddedValue = (inventory) =>
  getHistoryConsumedValue(inventory) > 0
    ? 0
    : Number(inventory?.addedValue ?? inventory?.newPurchaseUnits ?? 0);

const buildOverallHistoryKey = (item) =>
  [
    // normalizeText(
    //   item?.buildingName ||
    //     item?.unit?.buildingName ||
    //     item?.unit?.building?.buildingName ||
    //     "",
    // ),
    normalizeText(item?.categoryName),
    normalizeText(item?.itemName),
    normalizeText(item?.addedByName),
    String(item?.openingInventoryUnits ?? ""),
    String(item?.openingPerUnitPrice ?? ""),
    String(item?.openingInventoryValue ?? ""),
    String(item?.newPurchaseUnits ?? ""),
    String(item?.newPurchasePerUnitPrice ?? ""),
    String(item?.newPurchaseInventoryValue ?? ""),
  ].join("|");

const InventoryRecordHistory = () => {
  const { unitNo, inventoryItemName } = useParams();
  const location = useLocation();
  const axios = useAxiosPrivate();
  const department = usePageDepartment();
  const [selectedAsset, setSelectedAsset] = useState(null);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [inventoryAction, setInventoryAction] = useState(null);
  const [historySearch, setHistorySearch] = useState("");
  const [historyPagination, setHistoryPagination] = useState({
    page: 1,
    limit: DEFAULT_PAGE_SIZE,
  });

  const decodedUnitNo = useMemo(
    () => (unitNo ? decodeURIComponent(unitNo) : ""),
    [unitNo],
  );
  // const decodedCategoryName = useMemo(
  //     () => (inventoryCategory ? decodeURIComponent(inventoryCategory) : ""),
  //     [inventoryCategory],
  // );
  const decodedItemName = useMemo(
    () => (inventoryItemName ? decodeURIComponent(inventoryItemName) : ""),
    [inventoryItemName],
  );

  const selectedCategoryFromState = useMemo(
    () => normalizeText(location.state?.inventoryCategory),
    [location.state?.inventoryCategory],
  );
  const selectedBuildingFromState = useMemo(
    () => normalizeText(location.state?.buildingName || ""),
    [location.state?.buildingName],
  );
  const isUnitInventoryHistoryRoute = useMemo(
    () =>
      /\/overall-st-inventory\/sunteck-kanaka-units\//i.test(location.pathname) ||
      /\/overall-dtc-inventory\/dempo-trade-center\//i.test(location.pathname),
    [location.pathname],
  );
  const isOverallInventoryHistoryRoute = useMemo(
    () =>
      !isUnitInventoryHistoryRoute &&
      /\/overall(?:-st|-dtc)?-inventory\//i.test(location.pathname),
    [isUnitInventoryHistoryRoute, location.pathname],
  );
  const historyTitlePrefix = useMemo(() => {
    if (isUnitInventoryHistoryRoute) {
      return "Assigned Inventory Item History";
    }

    if (location.pathname.includes("/overall-st-inventory/")) {
      return "Overall ST Inventory Item History";
    }

    if (location.pathname.includes("/overall-dtc-inventory/")) {
      return "Overall DTC Inventory Item History";
    }

    if (location.pathname.includes("/overall-inventory/")) {
      return "Overall Inventory Item History";
    }

    return "Assigned Inventory Item History";
  }, [isUnitInventoryHistoryRoute, location.pathname]);

  const getUnitAssignedDisplayValue = useCallback(
    (inventory) => {
      if (!inventory || isOverallInventoryHistoryRoute) return 0;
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
    },
    [isOverallInventoryHistoryRoute],
  );

  const { data: inventoryData = [], isPending: isInventoryLoading } = useQuery({
    queryKey: ["inventory-record-history", department?._id, "include-deleted"],
    enabled: Boolean(department?._id),
    queryFn: async () => {
      const response = await axios.get(
        `/api/inventory/get-inventories?department=${department._id}&includeDeleted=true`,
      );

      return (response.data.data || []).map((item) => {
        const safeDate =
          item.date ||
          item.createdAt ||
          item.updatedAt ||
          new Date().toISOString();
        const hasAddedByName =
          item.addedBy &&
          (item.addedBy.firstName ||
            item.addedBy.lastName ||
            item.addedBy.name ||
            item.addedBy.email);

        return {
          ...item,
          itemName: item?.itemName?.name || item?.itemName || "N/A",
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
          buildingName:
            item?.buildingName ||
            item?.unit?.buildingName ||
            item?.unit?.building?.buildingName ||
            "",
          unitNo: item?.unit?.unitNo || item?.unitNo || "",
          categoryName:
            item.Category ||
            (typeof item.category === "string"
              ? item.category
              : item.category?.categoryName) ||
            "N/A",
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
            item?.closingInventoryUnits ??
            0,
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
          deletedByName: item?.deletedBy
            ? [item.deletedBy.firstName, item.deletedBy.lastName]
                .filter(Boolean)
                .join(" ") || "N/A"
            : "N/A",

          rawDateTime: safeDate,
          inventoryStamp: formatDateTime(safeDate),
        };
      });
    },
  });

  const { mutate: deleteInventory, isPending: isDeletingInventory } =
    useMutation({
      mutationFn: async (inventoryId) =>
        (await axios.delete(`/api/inventory/${inventoryId}`)).data,
      onSuccess: (data) => {
        toast.success(data.message);
        queryClient.invalidateQueries({
          queryKey: ["inventory-record-history"],
        });
        queryClient.invalidateQueries({
          queryKey: ["maintainance-inventory"],
        });
        setInventoryAction(null);
        setIsViewModalOpen(false);
      },
      onError: (error) =>
        toast.error(
          error?.response?.data?.message || "Failed to delete inventory",
        ),
    });

  const { mutate: restoreInventory, isPending: isRestoringInventory } =
    useMutation({
      mutationFn: async (inventoryId) =>
        (await axios.patch(`/api/inventory/${inventoryId}/restore`)).data,
      onSuccess: (data) => {
        toast.success(data.message);
        queryClient.invalidateQueries({
          queryKey: ["inventory-record-history"],
        });
        queryClient.invalidateQueries({
          queryKey: ["maintainance-inventory"],
        });
        setInventoryAction(null);
        setIsViewModalOpen(false);
      },
      onError: (error) =>
        toast.error(
          error?.response?.data?.message || "Failed to restore inventory",
        ),
    });

  const historyRows = useMemo(() => {
    const unitKey = normalizeUnitNo(decodedUnitNo);
    const itemKey = normalizeText(decodedItemName);

    const matchingItemRows = inventoryData.filter((item) => {
      const matchesCategory =
        !selectedCategoryFromState ||
        normalizeText(item?.categoryName) === selectedCategoryFromState;
      const matchesItem = normalizeText(item?.itemName) === itemKey;
        return matchesCategory && matchesItem;
    });

    const filtered = matchingItemRows.filter((item) => {
      const matchesBuilding =
        !selectedBuildingFromState ||
        normalizeText(
          item?.buildingName ||
            item?.unit?.buildingName ||
            item?.unit?.building?.buildingName ||
            "",
        ) === selectedBuildingFromState;

      if (isOverallInventoryHistoryRoute) return matchesBuilding;

      return normalizeUnitNo(item?.unitNo) === unitKey;
    });

    if (isOverallInventoryHistoryRoute) {
      const sourceRows = filtered.filter((item) => !String(item?.unitNo || "").trim());
 const assignedRows = matchingItemRows.filter((item) =>
        String(item?.unitNo || "").trim(),
      );
      const usedAssignedIds = new Set();

      const mergedRows = sourceRows.map((sourceRow) => {
        const sourceKey = buildOverallHistoryKey(sourceRow);
        const sourceTime = toTime(sourceRow?.createdAt || sourceRow?.rawDateTime || sourceRow?.date || sourceRow?.updatedAt);

        let matchedAssignedRow = null;
        let matchedAssignedIndex = -1;

        for (let index = 0; index < assignedRows.length; index += 1) {
          if (usedAssignedIds.has(index)) continue;

          const candidate = assignedRows[index];
          if (buildOverallHistoryKey(candidate) !== sourceKey) continue;

           const consumedUnits = Number(sourceRow?.totalConsumed || 0);
          const assignedUnits = Number(candidate?.assignedUnits || 0);
          if (consumedUnits <= 0 || assignedUnits !== consumedUnits) continue;

          const candidateTime = toTime(
            candidate?.createdAt ||
              candidate?.rawDateTime ||
              candidate?.date ||
              candidate?.updatedAt,
          );
          if (Math.abs(candidateTime - sourceTime) > 60 * 1000) continue;

          if (!matchedAssignedRow || Math.abs(candidateTime - sourceTime) < Math.abs(toTime(matchedAssignedRow?.createdAt || matchedAssignedRow?.rawDateTime || matchedAssignedRow?.date || matchedAssignedRow?.updatedAt) - sourceTime)) {
            matchedAssignedRow = candidate;
            matchedAssignedIndex = index;
          }
        }

        if (matchedAssignedIndex >= 0) {
          usedAssignedIds.add(matchedAssignedIndex);
        }

        return {
          ...sourceRow,
          unitNo: matchedAssignedRow?.unitNo || sourceRow?.unitNo || "",
        };
      });

      return mergedRows
        .sort(
          (a, b) =>
            new Date(
              b?.createdAt || b?.rawDateTime || b?.date || b?.updatedAt || 0,
            ) -
            new Date(
              a?.createdAt || a?.rawDateTime || a?.date || a?.updatedAt || 0,
            ),
        )
        .map((item, index) => ({
          ...item,
          srNo: index + 1,
        }));
    }

    return filtered
      .sort(
        (a, b) =>
          new Date(
            b?.createdAt || b?.rawDateTime || b?.date || b?.updatedAt || 0,
          ) -
          new Date(
            a?.createdAt || a?.rawDateTime || a?.date || a?.updatedAt || 0,
          ),
      )
      .map((item, index) => ({
        ...item,
        srNo: index + 1,
      }));
  }, [
    decodedItemName,
    decodedUnitNo,
    isOverallInventoryHistoryRoute,
    inventoryData,
    selectedCategoryFromState,
    selectedBuildingFromState,
  ]);

  const columns = useMemo(() => {
    const handleAssetClick = (params) => {
      setSelectedAsset(params.data);
      setIsViewModalOpen(true);
    };

    return [
      { field: "srNo", headerName: "Sr No", width: 75 },
      ...(isOverallInventoryHistoryRoute
        ? [
            {
              field: "buildingName",
              headerName: "Building",
              width: 145,
              cellRenderer: (params) => params.value || "N/A",
            },
            {
              field: "categoryName",
              headerName: "Category",
              width: 150,
            },
            {
              field: "itemName",
              headerName: "Item Name",
              width: 150,
              cellRenderer: (params) => <span>{params.value || "N/A"}</span>,
            },
            {
              field: "addedByName",
              headerName: "Assign By",
              width: 145,
            },
            {
              field: "unitNo",
              headerName: "Assign Unit",
              width: 125,
              cellRenderer: (params) => {
                if (params.value) {
                  return (
                    <span className="text-red-600">{params.value}</span>
                  );
                }

                const addedValue = getHistoryAddedValue(params.data);
                return addedValue > 0 ? (
                  <span style={{ color: "#00c16c" }}>
                    {`Added +${addedValue}`}
                  </span>
                ) : (
                  "-"
                );
              },
            },
            {
              field: "departmentName",
              headerName: "Department",
              hide: true,
            },
          ]
        : [
            {
              field: "itemName",
              headerName: "Item Name",
              width: 150,
              cellRenderer: (params) => params.value || "N/A",
            },
            {
              field: "categoryName",
              headerName: "Category",
              width: 150,
            },
            {
              field: "addedByName",
              headerName: "Consumed By",
              width: 150,
            },
          ]),
      ...(!isOverallInventoryHistoryRoute
        ? [
            {
              field: "departmentName",
              headerName: "Department",
              hide: true,
            },
            {
              field: "buildingName",
              headerName: "Building",
              hide: true,
              minWidth: 190,
              flex: 1,
            },
            {
              field: "unitNo",
              headerName: "Unit",
              hide: true,
              minWidth: 150,
              flex: 1,
            },
          ]
        : []),
      {
        field: "openingInventoryUnits",
        headerName: "Opening Units",
        flex: 1,
        minWidth: 150,
        hide: true,
        suppressCsvExport: !isOverallInventoryHistoryRoute,
        suppressExcelExport: !isOverallInventoryHistoryRoute,
        cellRenderer: (params) => inrFormat(params.value),
      },
      {
        field: "openingPerUnitPrice",
        headerName: "Opening Unit Price",
        flex: 1,
        minWidth: 180,
        hide: true,
        suppressCsvExport: !isOverallInventoryHistoryRoute,
        suppressExcelExport: !isOverallInventoryHistoryRoute,
      },
      {
        field: "openingInventoryValue",
        headerName: "Opening Value",
        flex: 1,
        minWidth: 170,
        hide: true,
        suppressCsvExport: !isOverallInventoryHistoryRoute,
        suppressExcelExport: !isOverallInventoryHistoryRoute,
        cellRenderer: (params) => inrFormat(params.value),
      },
      {
        field: "newPurchaseUnits",
        headerName: "New Purchases Unit",
        width: 195,
        hide: !isOverallInventoryHistoryRoute,
        suppressCsvExport: !isOverallInventoryHistoryRoute,
        suppressExcelExport: !isOverallInventoryHistoryRoute,
      },
      {
        field: "addedValue",
        headerName: "Added Value",
        width: 145,
        hide: !isOverallInventoryHistoryRoute,
        suppressCsvExport: !isOverallInventoryHistoryRoute,
        suppressExcelExport: !isOverallInventoryHistoryRoute,
        valueGetter: (params) => getHistoryAddedValue(params.data),
        cellRenderer: (params) => {
          const value = Number(params.value || 0);
          return value > 0 ? (
            <span style={{ color: "#00c16c" }}>{inrFormat(value)}</span>
          ) : (
            inrFormat(value)
          );
        },
      },
      {
        field: "newPurchasePerUnitPrice",
        headerName: "New Purchases Per Unit Price",
        flex: 1,
        minWidth: 230,
        hide: true,
        suppressCsvExport: !isOverallInventoryHistoryRoute,
        suppressExcelExport: !isOverallInventoryHistoryRoute,
        cellRenderer: (params) => inrFormat(params.value),
      },
      {
        field: "newPurchaseInventoryValue",
        headerName: "New Purchases Value",
        flex: 1,
        minWidth: 190,
        hide: true,
        suppressCsvExport: !isOverallInventoryHistoryRoute,
        suppressExcelExport: !isOverallInventoryHistoryRoute,
        cellRenderer: (params) => inrFormat(params.value),
      },
      {
        field: "consumedValue",
        headerName: "Consumed Value",
        width: 165,
        hide: !isOverallInventoryHistoryRoute,
        suppressCsvExport: !isOverallInventoryHistoryRoute,
        suppressExcelExport: !isOverallInventoryHistoryRoute,
        valueGetter: (params) => getHistoryConsumedValue(params.data),
        cellRenderer: (params) => {
          const value = Number(params.value || 0);
          return value > 0 ? (
            <span className="text-red-600">{inrFormat(value)}</span>
          ) : (
            inrFormat(value)
          );
        },
      },
      {
        field: "remainingStock",
        headerName: "Remaining Stock",
        width: 170,
        hide: !isOverallInventoryHistoryRoute,
        valueGetter: (params) =>
          params.data.newRemainingUnitValue ??
          params.data.remainingNewPurchaseInventoryUnits ??
          params.data.remainingOpeningInventoryUnits ??
          0,
        cellRenderer: (params) => inrFormat(params.value),
      },
      ...(isOverallInventoryHistoryRoute
        ? [
            {
              field: "remainingNewPurchaseInventoryUnits",
              headerName: "Closing Unit",
              flex: 1,
              minWidth: 150,
              hide: true,
            },
          ]
        : []),
      {
        field: "lastRemainingUnitValue",
        headerName: "New Assigned Unit",
        width: 190,
        hide: isOverallInventoryHistoryRoute,
        valueGetter: (params) => getUnitAssignedDisplayValue(params.data),
        cellRenderer: (params) => inrFormat(params.value),
        suppressCsvExport: isOverallInventoryHistoryRoute,
        suppressExcelExport: isOverallInventoryHistoryRoute,
      },
      {
        field: "newConsumedUnitValue",
        headerName: "New Consumed Unit",
        width: 195,
        hide: isOverallInventoryHistoryRoute,
        suppressCsvExport: isOverallInventoryHistoryRoute,
        suppressExcelExport: isOverallInventoryHistoryRoute,
      },
      {
        field: "newRemainingUnitValue",
        headerName: "New Remaining Units",
        width: 205,
        hide: isOverallInventoryHistoryRoute,
        suppressCsvExport: isOverallInventoryHistoryRoute,
        suppressExcelExport: isOverallInventoryHistoryRoute,
      },
      ...(!isOverallInventoryHistoryRoute
        ? [
            {
              field: "remainingNewPurchaseInventoryUnits",
              headerName: "Closing Unit",
              width: 140,
            },
          ]
        : []),
      {
        field: "inventoryStamp",
        headerName: "Date",
        width: 170,
        cellRenderer: (params) => params.value,
      },
      {
        field: "actions",
        headerName: "Action",
        pinned: "right",
        width: 120,
        cellRenderer: (params) => (
          <div className="flex h-full items-center gap-1">
            <button
              type="button"
              aria-label="View inventory details"
              title="View Details"
              onClick={() => handleAssetClick(params)}
              className="flex h-8 w-8 items-center justify-center text-gray-600 hover:text-primary"
            >
              <MdOutlineRemoveRedEye size={20} />
            </button>
            {params.data.isDeleted && (
              <button
                type="button"
                aria-label="Restore inventory"
                title="Restore inventory"
                disabled={isDeletingInventory || isRestoringInventory}
                onClick={() =>
                  setInventoryAction({
                    type: "restore",
                    row: params.data,
                  })
                }
                className="flex h-8 w-8 items-center justify-center text-black hover:text-primary disabled:cursor-not-allowed disabled:text-gray-400"
              >
                <MdOutlineRestore size={24} />
              </button>
            )}
            <button
              type="button"
              aria-label="Delete inventory"
              title={
                params.data.isDeleted
                  ? "Delete inventory permanently"
                  : "Delete inventory"
              }
              disabled={isDeletingInventory || isRestoringInventory}
              onClick={() =>
                setInventoryAction({ type: "delete", row: params.data })
              }
              className="flex h-8 w-8 items-center justify-center text-red-600 hover:text-red-700 disabled:cursor-not-allowed disabled:text-gray-400"
            >
              <MdDeleteForever size={24} />
            </button>
          </div>
        ),
      },
    ];
  }, [
    getUnitAssignedDisplayValue,
    isDeletingInventory,
    isOverallInventoryHistoryRoute,
    isRestoringInventory,
  ]);

  const resolvedCategoryName = useMemo(() => {
    if (location.state?.inventoryCategory) {
      return location.state.inventoryCategory;
    }

    const uniqueCategories = Array.from(
      new Set(
        historyRows
          .map((item) => item?.categoryName)
          .filter((value) => String(value || "").trim()),
      ),
    );

    return uniqueCategories[0] || "Category";
  }, [historyRows, location.state?.inventoryCategory]);

  const filteredHistoryRows = useMemo(
    () => filterTableRows(historyRows, { search: historySearch }),
    [historyRows, historySearch],
  );

  const paginatedHistoryRows = useMemo(() => {
    const startIndex =
      (historyPagination.page - 1) * historyPagination.limit;

    return filteredHistoryRows
      .slice(startIndex, startIndex + historyPagination.limit)
      .map((row, index) => ({
        ...row,
        srNo: startIndex + index + 1,
      }));
  }, [filteredHistoryRows, historyPagination]);

  useEffect(() => {
    const lastPage = Math.max(
      1,
      Math.ceil(filteredHistoryRows.length / historyPagination.limit),
    );

    if (historyPagination.page > lastPage) {
      setHistoryPagination((current) => ({
        ...current,
        page: lastPage,
      }));
    }
  }, [
    filteredHistoryRows.length,
    historyPagination.limit,
    historyPagination.page,
  ]);

  const tableTitle = `${historyTitlePrefix} - ${
    decodedItemName || "Item"
  } - ${resolvedCategoryName}`;

  return (
    <>
        <AgTable
          containerClassName="meeting-reports-table book-meetings-table -mt-6"
          searchAlignment="left"
          titleDivider
          loading={isInventoryLoading}
          data={paginatedHistoryRows}
          columns={columns}
          search={true}
          serverSearch
          searchValue={historySearch}
          onSearchChange={(value) => {
            setHistorySearch(value);
            setHistoryPagination((current) => ({ ...current, page: 1 }));
          }}
          tableTitle={tableTitle}
          tableHeight={450}
          serverPagination
          pageSizeOptions={PAGE_SIZE_OPTIONS}
          paginationPageSize={historyPagination.limit}
          paginationPage={historyPagination.page}
          paginationTotal={filteredHistoryRows.length}
          onPaginationPageChange={(page) =>
            setHistoryPagination((current) => ({ ...current, page }))
          }
          onPaginationPageSizeChange={(limit) =>
            setHistoryPagination((current) =>
              current.limit === limit ? current : { page: 1, limit },
            )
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
          // hideFilter
          exportData
          exportButtonVariant="light"
        />

      <CommonManageModal
        open={isViewModalOpen}
        onClose={() => setIsViewModalOpen(false)}
        mode="view"
        headerIcon={MdOutlineRemoveRedEye}
        sectionIcon={MdOutlineRemoveRedEye}
        viewHeightClass="h-auto max-h-[88vh]"
        viewWidthClass="w-[min(94vw,620px)]"
        viewContentClassName="!p-3"
        title="View Details"
      >
        {selectedAsset &&
          (isOverallInventoryHistoryRoute ? (
            <div className="space-y-3">
              <FormSection title="Item Information" icon={MdInventory2} fullWidth bodyClassName="!block !p-4 !space-y-1">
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
                    detail={formatDateTime(selectedAsset.rawDateTime)}
                  />
              </FormSection>

              <FormSection title="Inventory Units" icon={MdOutlineCategory} fullWidth bodyClassName="!block !p-4 !space-y-1">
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
              </FormSection>

              <FormSection title="Inventory Value" icon={MdInventory2} fullWidth bodyClassName="!block !p-4 !space-y-1">
                  <DetalisFormatted
                    title="Opening Value"
                    detail={`INR ${
                      inrFormat(selectedAsset.openingInventoryValue) ?? "N/A"
                    }`}
                  />
                  <DetalisFormatted
                    title="New Purchase Value"
                    detail={`INR ${
                      inrFormat(selectedAsset.newPurchaseInventoryValue) ?? "N/A"
                    }`}
                  />
              </FormSection>

              <FormSection title="Consumption & Added Value" icon={MdOutlineCategory} fullWidth bodyClassName="!block !p-4 !space-y-1">
                  <DetalisFormatted
                    title="Consumed Value"
                    detail={inrFormat(
                      getHistoryConsumedValue(selectedAsset),
                    )}
                  />
                  <DetalisFormatted
                    title="Added Value"
                    detail={inrFormat(getHistoryAddedValue(selectedAsset))}
                  />
              </FormSection>

              <FormSection title="Inventory Assigned By" icon={MdInventory2} fullWidth bodyClassName="!block !p-4 !space-y-1">
                  <DetalisFormatted
                    title="Assign Unit"
                    detail={selectedAsset.unitNo || "N/A"}
                  />
                  <DetalisFormatted
                    title="Name"
                    detail={selectedAsset.addedByName || "N/A"}
                  />
              </FormSection>

              {selectedAsset.isDeleted && (
                <FormSection title="Inventory Deleted By" icon={MdOutlineCategory} fullWidth bodyClassName="!block !p-4 !space-y-1">
                    <DetalisFormatted
                      title="Name"
                      detail={selectedAsset.deletedByName || "N/A"}
                    />
                </FormSection>
              )}
            </div>
          ) : (
            <div className="space-y-3">
              <FormSection title="Item Information" icon={MdInventory2} fullWidth bodyClassName="!block !p-4 !space-y-1">
              {selectedAsset.image && (
                <div className="mb-4 flex justify-center">
                  <img
                    src={selectedAsset.image}
                    alt="Asset"
                    className="max-h-40 object-contain rounded-md shadow-md"
                  />
                </div>
              )}
              <DetalisFormatted
                title="Item Name"
                detail={selectedAsset.itemName || "N/A"}
              />
              <DetalisFormatted
                title="Department"
                detail={
                  selectedAsset.department?.name ||
                  selectedAsset.department ||
                  "N/A"
                }
              />
              <DetalisFormatted
                title="Date"
                detail={formatDateTime(selectedAsset.rawDateTime)}
              />
              <DetalisFormatted
                title="Category"
                detail={selectedAsset.categoryName || "N/A"}
              />
              <DetalisFormatted
                title="Building"
                detail={selectedAsset.buildingName || "N/A"}
              />
              <DetalisFormatted
                title="Unit"
                detail={selectedAsset.unitNo || "N/A"}
              />
              </FormSection>
              <FormSection title="Inventory Units" icon={MdOutlineCategory} fullWidth bodyClassName="!block !p-4 !space-y-1">
              <DetalisFormatted
                title="New Assigned Unit"
                detail={getUnitAssignedDisplayValue(selectedAsset)}
              />
              <DetalisFormatted
                title="New Consumed Units"
                detail={
                  selectedAsset.totalConsumed ??
                  selectedAsset.consumedNewPurchaseInventoryUnits ??
                  "0"
                }
              />
              <DetalisFormatted
                title="New Remaining Units"
                detail={
                  selectedAsset.newRemainingUnitValue ??
                  selectedAsset.remainingNewPurchaseInventoryUnits ??
                  selectedAsset.closingInventoryUnits ??
                  "0"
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
              </FormSection>
              <FormSection title="Inventory Consumed By" icon={MdInventory2} fullWidth bodyClassName="!block !p-4 !space-y-1">
              <DetalisFormatted
                title="Name"
                detail={selectedAsset.addedByName || "N/A"}
              />
              </FormSection>
              {selectedAsset.isDeleted && (
                <FormSection title="Inventory Deleted By" icon={MdOutlineCategory} fullWidth bodyClassName="!block !p-4 !space-y-1">
                  <DetalisFormatted
                    title="Name"
                    detail={selectedAsset.deletedByName || "N/A"}
                  />
                </FormSection>
              )}
            </div>
          ))}
      </CommonManageModal>

      <ConfirmationModal
        open={Boolean(inventoryAction)}
        onClose={() => setInventoryAction(null)}
        onConfirm={() =>
          inventoryAction?.type === "restore"
            ? restoreInventory(inventoryAction.row._id)
            : deleteInventory(inventoryAction?.row._id)
        }
        title={
          inventoryAction?.type === "restore"
            ? "Restore Inventory"
            : inventoryAction?.row?.isDeleted
              ? "Permanently Delete Inventory"
              : "Delete Inventory"
        }
        message={
          inventoryAction?.type === "restore"
            ? "Are you sure you want to restore this inventory record?"
            : inventoryAction?.row?.isDeleted
              ? "Are you sure you want to permanently delete this inventory record?"
              : "Are you sure you want to delete this inventory record?"
        }
        confirmText={inventoryAction?.type === "restore" ? "Restore" : "Delete"}
        confirmIcon={inventoryAction?.type === "restore" ? MdOutlineRestore : MdDeleteForever}
        cancelIcon={MdClose}
        isLoading={isDeletingInventory || isRestoringInventory}
      />
    </>
  );
};

export default InventoryRecordHistory;
