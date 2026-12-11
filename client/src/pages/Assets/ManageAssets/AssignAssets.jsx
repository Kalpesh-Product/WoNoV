import React, { useState, useMemo } from "react";
import YearWiseTable from "../../../components/Tables/YearWiseTable";
import SummaryCards, { SUMMARY_CARD_ICONS } from "../../../components/SummaryCards";
import CommonManageModal from "../../../components/Forms/CommonManageModal";
import { TextField, MenuItem, CircularProgress } from "@mui/material";
import { useSelector } from "react-redux";
import { useMutation, useQuery } from "@tanstack/react-query";
import useAxiosPrivate from "../../../hooks/useAxiosPrivate";
import { Controller, useForm } from "react-hook-form";
import { inrFormat } from "../../../utils/currencyFormat";
import humanDate from "../../../utils/humanDateForamt";
import ThreeDotMenu from "../../../components/ThreeDotMenu";
import AssetDetailsView, { assetExportColumns, assetExportValues } from "../assetDetails";
import { toast } from "sonner";
import { queryClient } from "../../../main";
import StatusChip from "../../../components/StatusChip";
import { MdOutlineRemoveRedEye } from "react-icons/md";
import { useLocation } from "react-router-dom";
import { FaBox, FaGem, FaWrench, FaUserTimes, FaCheckDouble, FaDigitalOcean, FaBuilding, FaCheck } from "react-icons/fa";
import { MdPendingActions } from "react-icons/md";
import { RiFileDamageFill } from "react-icons/ri";
import { MdCarRental, MdAssignment } from "react-icons/md";
import { RadioButtonCheckedOutlined, CancelOutlined } from "@mui/icons-material";

const AssignAssets = ({ availableOnly = false, tableTitle = "Overall Asset" }) => {
  const axios = useAxiosPrivate();
  const location = useLocation();
  const [openModal, setOpenModal] = useState(false);
  const [activeAssetTab, setActiveAssetTab] = useState("all");
  const [modalMode, setModalMode] = useState("");
  const [selectedAsset, setSelectedAsset] = useState([]);
  const departmentId = useSelector((state) => state.assets.selectedDepartment);
  const {
    handleSubmit,
    control,
    watch,
    reset,
    formState: { errors },
  } = useForm({
    defaultValues: {
      assetId: "",
      toDepartmentIdId: "",
      assignee: "",
      building: "",
      unit: "",
    },
  });

  const selectedLocation = watch("building");
  const selectedUnit = watch("floor");
  const [selectedDepartment, setSelectedDepartment] = useState("");
   const isAvailableView = availableOnly || location.state?.assetViewFilter === "available";
  //const isAvailableView = location.state?.assetViewFilter === "available";
  //-----------------------API----------------------//
  const { data: employees = [], isLoading } = useQuery({
    queryKey: ["employees"],
    queryFn: async () => {
      try {
        const response = await axios.get("/api/users/fetch-users");
        return response.data;
      } catch (error) {
        throw new Error(error.response.data.message);
      }
    },
  });

  const { data: assetsList = [], isPending: isAssetsListPending } = useQuery({
    queryKey: ["assetsList", departmentId],
    enabled: Boolean(departmentId),
    queryFn: async () => {
      try {
        const response = await axios.get(
          `/api/assets/get-assets?departmentId=${departmentId}`
        );
        const filtered = response.data.flatMap((item) => item.assets);
        return filtered;
      } catch (error) {
        throw new Error(error.response.data.message);
      }
    },
  });

  const {
    data: units = [],
    isLoading: locationsLoading,
    error: locationsError,
  } = useQuery({
    queryKey: ["units"],
    queryFn: async () => {
      const response = await axios.get("/api/company/fetch-simple-units");

      return response.data;
    },
  });

  const selectedUnitId = useMemo(() => {
    if (!selectedUnit || !selectedLocation) return null;
    const unit = units.find(
      (unit) =>
        unit.unitNo === selectedUnit &&
        unit.building?.buildingName === selectedLocation // use ?. here too
    );
    return unit ? unit._id : null;
  }, [selectedUnit, selectedLocation, units]);

  const uniqueBuildings = Array.from(
    new Map(
      units.length > 0
        ? units.map((loc) => [
          loc.building?._id ?? `unknown-${loc.unitNo}`,
          loc.building?.buildingName ?? "Unknown Building",
        ])
        : []
    ).entries()
  );

  const { mutate: assignAsset, isPending: isAssigning } = useMutation({
    mutationFn: async (data) => {
      const response = await axios.post("/api/assets/new-asset-assignment", {
        ...data,
        fromDepartmentId: departmentId,
        assetId: selectedAsset?._id,
      });
      return response.data;
    },
    onSuccess: (data) => {
      const status = data.assignEntry?.status;
      const message = status === "Pending"
        ? "Assignment sent to Approvals."
        : status === "Approved"
          ? "Asset added to Assigned Assets."
          : data.message || "Asset assignment saved.";
      toast.success(message);
      queryClient.invalidateQueries({ queryKey: ["assetsList", departmentId] });
      queryClient.invalidateQueries({ queryKey: ["assignedAssets", departmentId] });
      queryClient.invalidateQueries({ queryKey: ["assignedAssetsInUse"] });
      setOpenModal(false);
      reset();
    },
        onError: (error) => {
      toast.error(
        error?.response?.data?.message ||
          error?.message ||
          "Failed to assign asset"
      );
    },
  });
  //   onError: (error) => {
  //     toast.error(error.message || "Failed to assign asset");
  //   },
  // });
  //-----------------------API----------------------//
  //---------------------------------------Data processing----------------------------------------------------//
  const departmentMap = new Map();
  employees.forEach((employee) => {
    employee.departments?.forEach((department) => {
      departmentMap.set(department._id, department);
    });
  });
  const uniqueDepartments = Array.from(departmentMap.values());

  const departmentEmployees = employees.filter((item) =>
    item.departments?.some((dept) => dept._id === selectedDepartment)
  );
  //---------------------------------------Data processing----------------------------------------------------//
  //-----------------------Event handlers----------------------//

  // Handle Assign button click
  const handleViewAsset = (asset) => {
    setModalMode("view");
    setSelectedAsset(asset);
    setOpenModal(true);
  };
  const handleAssignAsset = (asset) => {
    setModalMode("assign");
    setSelectedAsset(asset);
    setOpenModal(true);
  };

  const handleCloseModal = () => {
    setOpenModal(false);
    setSelectedAsset(null);
  };
  //-----------------------Event handlers----------------------//
  //-----------------------Table Data----------------------//
  const assetsColumns = [
    { field: "srNo", headerName: "Sr No", width: 100, sortable: false, cellRenderer: (params) => (params.node?.rowIndex ?? 0) + 1 },
    { field: "assetId", headerName: "Asset ID" },
    { field: "assetType", headerName: "Asset Type", hide: true },
    { field: "secondaryId", headerName: "Secondary ID", hide: true },
    { field: "departmentAssetId", headerName: "Department Asset ID", hide: true },
    { field: "brand", headerName: "Brand" },
    { field: "department", headerName: "Department", hide: true },
    { field: "underMaintenanceLabel", headerName: "Under Maintenance", hide: true },
    { field: "name", headerName: "Asset Name" },
    { field: "serialNumber", headerName: "Serial Number" },
    { field: "building", headerName: "Building" },
    { field: "unit", headerName: "Location" },
    { field: "ownershipType", headerName: "Ownership Type", hide: true },
    { field: "rentedMonths", headerName: "Rented Months", hide: true },
    {
      field: "rentalExpiry",
      headerName: "Rented Expiration Date",
      hide: true,
      exportFormat: "date",
      cellRenderer: (params) => params.value || "N/A",
    },
    {
      field: "price",
      headerName: "Price (INR)",
      cellRenderer: (params) => inrFormat(params.value),
    },
    {
      field: "purchaseOn",
      headerName: "Purchase Date",
      exportFormat: "date",
      cellRenderer: (params) => params.value || "N/A",
    },
    { field: "warranty", headerName: "Warranty (Months)" },
    {
      field: "warrantyExpiry",
      headerName: "Warranty Expiry Date",
      hide: true,
      exportFormat: "date",
      cellRenderer: (params) => params.value || "N/A",
    },
    { field: "description", headerName: "Description", hide: true },
    { field: "assetStatus", headerName: "Status", hide: true },
    { field: "subCategory", headerName: "Sub Category", hide: true },
    { field: "tangableLabel", headerName: "Tangable", hide: true },
    { field: "damagedLabel", headerName: "Damaged", hide: true },
    { field: "extraLabel", headerName: "Extra", hide: true },
    {
      field: "assignedLabel",
      headerName: "Assigned",
      hide: true,
    },
    {
      field: "isAssigned",
      headerName: "Status",
      pinned: "right",
      cellRenderer: (params) => <StatusChip status={params.value} />,
    },
    {
      field: "actions",
      headerName: "Actions",
      pinned: "right",
      cellRenderer: (params) => {
        const isAssignable = params.data.isAssigned === "Available";
        return (
          <div className="flex items-center gap-1">
            <button
              type="button"
              title="View"
              className="p-1 text-gray-600 hover:text-primary"
              onClick={() => handleViewAsset(params.data)}
            >
              <MdOutlineRemoveRedEye size={20} />
            </button>
            {isAssignable && (
              <ThreeDotMenu
                rowId={params.data._id}
                menuItems={[
                  {
                    label: "Assign",
                    onClick: () => handleAssignAsset(params.data),
                  },
                ]}
              />
            )}
          </div>
        );
      },
    },
  ];

  const tableData = isAssetsListPending
    ? []
    : assetsList
      .filter((item) => {
        const normalizedStatus = String(item?.status ?? "").trim().toLowerCase();
        const isActive = normalizedStatus
          ? normalizedStatus === "active"
          : item?.isActive === true;

        if (!isActive) return false;

        if (!isAvailableView) return true;

        const assignmentState = String(item?.assignmentState ?? "")
          .trim()
          .toLowerCase();

        if (assignmentState) return assignmentState === "available";
        return !item?.isAssigned;
      })
      .map((item, index) => ({
        ...item,
        ...assetExportValues(item, { assignment: true }),
        srNo: index + 1,
        department: item?.department?.name || "N/A",
        subCategory: item?.subCategory?.subCategoryName || "N/A",
        assetType: item?.assetType || "N/A",
        secondaryId: item?.secondaryId || "N/A",
        departmentAssetId: item?.departmentAssetId || "N/A",
        building:
          item?.location?.building?.buildingName ||
          item?.building?.buildingName ||
          item?.buildingName ||
          "N/A",
        location: item?.location || null,
        unit: item?.location?.unitNo || "N/A",
        underMaintenanceLabel: item?.isUnderMaintenance ? "Yes" : "No",
        ownershipType: item?.ownershipType || "N/A",
        rentedMonths: item?.rentedMonths ?? "N/A",
        purchaseOn: item?.purchaseDate ? humanDate(item.purchaseDate) : "N/A",
        rentalExpiry: item?.rentedExpirationDate
          ? humanDate(item.rentedExpirationDate)
          : "N/A",
        warrantyExpiry: item?.warrantyExpiryDate
          ? humanDate(item.warrantyExpiryDate)
          : "N/A",
        description: item?.description || "N/A",
        assetStatus: item?.status || "N/A",
        tangableLabel: item?.tangable ? "Yes" : "No",
        damagedLabel: item?.isDamaged ? "Yes" : "No",
        extraLabel: item?.isExtra ? "Yes" : "No",
        assignedLabel: item?.isAssigned ? "Yes" : "No",
        isAssigned:
          item?.assignmentState || (item?.isAssigned ? "Assigned" : "Available"),
      }));
  const assetTabCards = [
    ["Total Asset", tableData.length, "All Assets"],
    ["Pending", tableData.filter((a) => [a.assetStatus, a.isAssigned, a.assignmentState, a.approvalStatus].some((value) => ["pending", "unapproved", "awaiting approval"].includes(String(value || "").toLowerCase()))).length, "Pending Assets"],
    ["Available", tableData.filter((a) => a.isAssigned === "Available").length, "Available Assets"],
    ["Assigned", tableData.filter((a) => a.isAssigned === "Assigned").length, "Assigned Assets"],
    ["Suntech Building", tableData.filter((a) => JSON.stringify(a).toLowerCase().includes("sunteck")).length, "Sunteck Assets"],
    ["Dempo Building", tableData.filter((a) => JSON.stringify(a).toLowerCase().includes("dempo")).length, "Dempo Assets"],
    // ["Owned", tableData.filter((a) => String(a.ownershipType || "").toLowerCase() === "owned").length, "Owned Assets"],
    // ["Rental", tableData.filter((a) => String(a.ownershipType || "").toLowerCase() === "rental").length, "Rental Assets"],
    // ["Damaged", tableData.filter((a) => a.damagedLabel === "Yes").length, "Damaged Assets"],
   // ["Physical", tableData.filter((a) => a.tangableLabel === "Yes").length, "Physical Assets"],
    //["Digital", tableData.filter((a) => a.tangableLabel === "No").length, "Digital Assets"],
  
    //["Under Maintenance", tableData.filter((a) => a.underMaintenanceLabel === "Yes").length, "Maintenance Assets"],
   // ["Revoke", tableData.filter((a) => String(a.isAssigned).toLowerCase() === "revoked").length, "Revoked Assets"],
    //["Approved", tableData.filter((a) => String(a.approvalStatus || "").toLowerCase() === "approved").length, "Approved Assets"],
    //["Active Asset", tableData.filter((a) => String(a.assetStatus || "").toLowerCase() === "active").length, "Currently Active"],
    //["Inactive Asset", tableData.filter((a) => String(a.assetStatus || "").toLowerCase() === "inactive").length, "Currently Inactive"],
  ].map(([label, value, subtitle]) => ({ label, value, subtitle, color: "#1E3D73", icon: ({ "Total Asset": FaBox, "Pending": MdPendingActions, "Available": FaCheck, "Suntech Building": FaBuilding, "Dempo Building": FaBuilding, "Owned": FaGem, "Damaged": RiFileDamageFill, "Rental": MdCarRental, "Digital": FaDigitalOcean, "Under Maintenance": FaWrench, "Physical": FaBox, "Assigned": MdAssignment, "Revoke": FaUserTimes, "Approved": FaCheckDouble, "Active Asset": RadioButtonCheckedOutlined, "Inactive Asset": CancelOutlined }[label] || SUMMARY_CARD_ICONS.CalendarMonthOutlined), iconBackground: "#EAF1FF" }));

  //-----------------------Table Data----------------------//

  return (
    <div className="flex flex-col gap-8">
      <div className="min-w-0 w-full max-w-full">
        <SummaryCards cards={assetTabCards} columns={3} className="mb-8" />
        <YearWiseTable
          containerClassName="meeting-reports-table book-meetings-table"
          loading={isLoading || isAssetsListPending}
          search
           tableTitle={tableTitle}
          //tableTitle={"Assign Assets"}
          data={tableData.filter((asset) => {
            if (activeAssetTab === "all") return true;
            if (activeAssetTab === "pending") return [asset.assetStatus, asset.isAssigned, asset.assignmentState, asset.approvalStatus].some((value) => ["pending", "unapproved", "awaiting approval"].includes(String(value || "").toLowerCase()));
            if (activeAssetTab === "available") return asset.isAssigned === "Available";
            if (activeAssetTab === "assigned") return asset.isAssigned === "Assigned";
            if (activeAssetTab === "active") return String(asset.assetStatus).toLowerCase() === "active";
            if (activeAssetTab === "inactive") return String(asset.assetStatus).toLowerCase() === "inactive";
            if (activeAssetTab === "owned" || activeAssetTab === "rental") return String(asset.ownershipType || "").toLowerCase() === activeAssetTab;
            if (activeAssetTab === "physical") return asset.tangableLabel === "Yes";
            if (activeAssetTab === "digital") return asset.tangableLabel === "No";
            if (activeAssetTab === "damaged") return asset.damagedLabel === "Yes";
            if (activeAssetTab === "maintenance") return asset.underMaintenanceLabel === "Yes";
            if (activeAssetTab === "revoke") return String(asset.isAssigned).toLowerCase() === "revoked";
            if (activeAssetTab === "approved") return String(asset.approvalStatus || "").toLowerCase() === "approved";
            const text = JSON.stringify(asset).toLowerCase();
            if (activeAssetTab === "suntech") return text.includes("sunteck") || text.includes("suntech");
            if (activeAssetTab === "dempo") return text.includes("dempo") || text.includes("trade centre") || text.includes("trade center");
            return true;
          }).map((asset, index) => ({ ...asset, srNo: index + 1 }))}
          toolbarTabs={[
            { label: "All", value: "all" }, { label: "Pending", value: "pending" }, { label: "Available", value: "available" }, { label: "Assigned", value: "assigned" }, { label: "Suntech Building", value: "suntech" }, { label: "Dempo Building", value: "dempo" }, { label: "Owned", value: "owned" }, { label: "Rental", value: "rental" }, { label: "Physical", value: "physical" }, { label: "Digital", value: "digital" }, { label: "Damaged", value: "damaged" }, { label: "Under Maintenance", value: "maintenance" }, { label: "Revoke", value: "revoke" }, { label: "Approved", value: "approved" },
          ]}
          activeToolbarTab={activeAssetTab}
          onToolbarTabChange={setActiveAssetTab}
          columns={assetExportColumns(assetsColumns, { assignment: true })}
          exportData
          exportButtonVariant="light"
          exportAllColumns
        />
      </div>
      <CommonManageModal
        open={openModal}
        onClose={() => setOpenModal(false)}
        mode={modalMode === "assign" ? "edit" : "view"}
        formId="assign-asset-form"
        onReset={() => reset()}
        submitLabel="Assign Asset"
        submitIcon={MdAssignment}
        submitDisabled={isAssigning}
        headerIcon={FaBox}
        viewSectionTitle="Asset Details"
        viewHeightClass="h-auto max-h-[86vh]"
        title={modalMode === "assign" ? "Assign Asset" : "View Asset"}
      >
        {modalMode === "view" && (
          <AssetDetailsView asset={selectedAsset} assignment />
        )}

        {modalMode === "assign" && (
          <form id="assign-asset-form"
            onSubmit={handleSubmit((data) => assignAsset(data))}
            className="grid grid-cols-2 gap-4"
          >
            <Controller
              name="toDepartmentId"
              control={control}
              rules={{ required: "Department is required" }}
              render={({ field }) => (
                <TextField
                  {...field}
                  select
                  fullWidth
                  onChange={(e) => {
                    field.onChange(e);
                    setSelectedDepartment(e.target.value);
                  }}
                  label="Department"
                  size="small"
                >
                  <MenuItem value="" disabled>
                    <em>Select a Department</em>
                  </MenuItem>
                  {uniqueDepartments.map((department) => (
                    <MenuItem key={department._id} value={department._id}>
                      {department.name}
                    </MenuItem>
                  ))}
                </TextField>
              )}
            />
            <Controller
              name="assignee"
              control={control}
              rules={{ required: "Assignee is required" }}
              render={({ field }) => (
                <TextField
                  {...field}
                  select
                  fullWidth
                  disabled={!selectedDepartment}
                  size="small"
                  label="Assignee"
                >
                  {departmentEmployees.map((emp) => (
                    <MenuItem key={emp._id} value={emp._id}>
                      {emp.firstName} {emp.lastName}
                    </MenuItem>
                  ))}
                </TextField>
              )}
            />
            <Controller
              name="building"
              control={control}
              rules={{ required: "Building is required" }}
              render={({ field }) => (
                <TextField
                  select
                  {...field}
                  size="small"
                  fullWidth
                  error={!!errors.building}
                  helperText={errors?.building?.message}
                  label="Building"
                >
                  <MenuItem value="" disabled>
                    Select Building
                  </MenuItem>
                  {locationsLoading ? (
                    <MenuItem disabled>
                      <CircularProgress size={20} />
                    </MenuItem>
                  ) : locationsError ? (
                    <MenuItem disabled>Error fetching units</MenuItem>
                  ) : (
                    uniqueBuildings.map(([id, name]) => (
                      <MenuItem key={id} value={name}>
                        {name}
                      </MenuItem>
                    ))
                  )}
                </TextField>
              )}
            />

            <Controller
              name="location"
              control={control}
              rules={{ required: "Unit is required" }}
              render={({ field }) => (
                <TextField
                  {...field}
                  select
                  label="Select Unit"
                  size="small"
                  fullWidth
                  disabled={!selectedLocation}
                  value={field.value}
                  error={!!errors.location}
                  helperText={errors?.location?.message}
                  onChange={(event) => field.onChange(event.target.value)}
                >
                  <MenuItem value="" disabled>
                    Select Unit
                  </MenuItem>
                  {units
                    .filter(
                      (unit) =>
                        unit.building &&
                        unit.building.buildingName === selectedLocation
                    )
                    .map((unit) => (
                      <MenuItem key={unit._id} value={unit._id}>
                        {unit.unitNo}
                      </MenuItem>
                    ))}
                </TextField>
              )}
            />
          </form>
        )}
      </CommonManageModal>
    </div>
  );
};

export default AssignAssets;
