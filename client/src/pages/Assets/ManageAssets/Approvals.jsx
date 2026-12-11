import React, { useEffect, useState } from "react";
import { useForm, Controller } from "react-hook-form";
import {
  Button,
  Typography,
  Box,
  MenuItem,
  Select,
  TextField,
  FormControl,
  InputLabel,
} from "@mui/material";
import YearWiseTable from "../../../components/Tables/YearWiseTable";
import CommonManageModal from "../../../components/Forms/CommonManageModal";
import PrimaryButton from "../../../components/PrimaryButton";
import SecondaryButton from "../../../components/SecondaryButton";
import { useMutation, useQuery } from "@tanstack/react-query";
import useAxiosPrivate from "../../../hooks/useAxiosPrivate";
import { useSelector } from "react-redux";
import ThreeDotMenu from "../../../components/ThreeDotMenu";
import StatusChip from "../../../components/StatusChip";
import AssetDetailsView, { assetExportColumns, assetExportValues } from "../assetDetails";
import humanDate from "../../../utils/humanDateForamt";
import { toast } from "sonner";
import { inrFormat } from "../../../utils/currencyFormat";
import { queryClient } from "../../../main";
import useAuth from "../../../hooks/useAuth";
import { MdOutlineRemoveRedEye } from "react-icons/md";
import SummaryCards, { SUMMARY_CARD_ICONS } from "../../../components/SummaryCards";
import { FaBuilding, FaBox } from "react-icons/fa";

const Approvals = () => {
  const axios = useAxiosPrivate();
  const [selectedAsset, setSelectedAsset] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState("");
  const [activeApprovalTab, setActiveApprovalTab] = useState("all");
  const departmentId = useSelector((state) => state.assets.selectedDepartment);
  const { auth } = useAuth();
  const userRoles = auth?.user?.role?.map((item) => item?.roleTitle) || [];
  const isEmployeeRole = userRoles.some((role) => role?.includes("Employee"));

  const formatDateTime = (value) => {
    if (!value) return "N/A";
    const dateObj = new Date(value);
    if (Number.isNaN(dateObj.getTime())) return "N/A";

    const datePart = `${String(dateObj.getDate()).padStart(2, "0")}-${String(
      dateObj.getMonth() + 1
    ).padStart(2, "0")}-${dateObj.getFullYear()}`;
    const timePart = dateObj.toLocaleTimeString("en-IN", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    }).toLowerCase();

    return `${datePart}, ${timePart}`;
  };

  //-----------------------API----------------------//
  const {
    data: assignedAssets = [],
    isLoading: isAssignedPending,
    isError: isAssignmentListError,
  } = useQuery({
    queryKey: ["assignedAssets", departmentId, "Unapproved"],
    enabled: Boolean(departmentId),
    queryFn: async () => {
      const response = await axios.get("/api/assets/get-asset-requests", {
        params: { department: departmentId, status: "Unapproved" },
      });
      return response.data;
    },
  });

  //-----------------------API----------------------//

  const { mutate: approveAsset, isPending: isApproving } = useMutation({
    mutationFn: async (data) => {
      console.log("approve", data)
      const response = await axios.patch("/api/assets/process-asset-request", {
        requestedAssetId: data?._id,
        action: "Approved"
      });
      return response.data;
    },
    onSuccess: (data) => {
      toast.success(data.message || "Approved");
      queryClient.invalidateQueries({ queryKey: ["assignedAssets", departmentId] });
      queryClient.invalidateQueries({ queryKey: ["assetsList", departmentId] });
      queryClient.invalidateQueries({ queryKey: ["assignedAssetsInUse"] });
    },
    onError: (error) => {
      toast.error(error.message || "Failed to approve asset");
    },
  });

  const { mutate: rejectAsset, isPending: isRejecting } = useMutation({
    mutationFn: async (data) => {
      console.log("reject", data)
      const response = await axios.patch("/api/assets/process-asset-request", {
        requestedAssetId: data?._id,
        action: "Rejected"
      });
      return response.data;
    },
    onSuccess: (data) => {
      toast.success(data.message || "Rejected");
      queryClient.invalidateQueries({ queryKey: ["assignedAssets", departmentId] });
      queryClient.invalidateQueries({ queryKey: ["assetsList", departmentId] });
      queryClient.invalidateQueries({ queryKey: ["assignedAssetsInUse"] });
    },
    onError: (error) => {
      toast.error(error.message || "Failed to reject asset");
    },
  });

  //-----------------------Event handlers----------------------//
  const handleView = (data) => {
    setModalMode("view");
    setSelectedAsset(data);
    setModalOpen(true);
  };
  // const handleApprove = (data) => {
  //   setSelectedAsset(data);
  //   setModalOpen(true);
  // };
  // const handleReject = (data) => {
  //   setSelectedAsset(data);
  //   setModalOpen(true);
  // };
  //-----------------------Event handlers----------------------//

  //-----------------------Table Data----------------------//
  const assetsColumns = [
    { field: "srNo", headerName: "Sr No", width: 100 },
    { field: "assignee", headerName: "Assignee Name" },
    { field: "assignedByName", headerName: "Assigned By", hide: true },
    { field: "assignedOn", headerName: "Assigned At", hide: true },
    { field: "assetNumber", headerName: "Asset Id" },
    { field: "assetType", headerName: "Asset Type", hide: true },
    { field: "secondaryId", headerName: "Secondary ID", hide: true },
    { field: "departmentAssetId", headerName: "Department Asset ID", hide: true },
    { field: "department", headerName: "Department" },
    { field: "category", headerName: "Category" },
    { field: "brand", headerName: "Brand" },
    { field: "name", headerName: "Asset Name" },
    { field: "subCategoryName", headerName: "Sub Category", hide: true },
    { field: "purchaseOnLabel", headerName: "Purchase Date", hide: true },
    { field: "warranty", headerName: "Warranty (Months)", hide: true },
    { field: "warrantyExpiryLabel", headerName: "Warranty Expiry Date", hide: true },
    { field: "rentedMonths", headerName: "Rented Months", hide: true },
    { field: "rentalExpiryLabel", headerName: "Rented Expiration Date", hide: true },
    { field: "priceLabel", headerName: "Price", hide: true },
    { field: "serialNumber", headerName: "Serial Number" },
    { field: "description", headerName: "Description", hide: true },
    { field: "ownershipType", headerName: "Ownership Type", hide: true },
    { field: "tangableLabel", headerName: "Tangable", hide: true },
    { field: "building", headerName: "Building", minWidth: 160, flex: 1 },
    { field: "unit", headerName: "Location", minWidth: 140, flex: 1 },
    {
      field: "assignedBuilding",
      headerName: "Assigned Building",
      minWidth: 180,
      flex: 1,
    },
    {
      field: "assignedUnit",
      headerName: "Assigned Unit",
      minWidth: 160,
      flex: 1,
    },
    { field: "damagedLabel", headerName: "Damaged", hide: true },
    { field: "underMaintenanceLabel", headerName: "Under Maintenance", hide: true },
    { field: "extraLabel", headerName: "Extra", hide: true },
    { field: "revokedLabel", headerName: "Revoked", hide: true },
    {
      field: "status",
      headerName: "Status",
      pinned: "right",
      cellRenderer: (params) => <StatusChip status={params.value} />,
    },
    {
      field: "actions",
      headerName: "Actions",
      pinned: "right",
      cellRenderer: (params) => {
          const status = params.data.status;
         const viewOnlyStatuses = ["Rejected", "Revoked"];
        const menuItems = [];

        // if (!isEmployeeRole && params.data.status === "Pending") {
         if (!viewOnlyStatuses.includes(status) && !isEmployeeRole && status === "Pending") {
          menuItems.push({
            label: "Approve",
            onClick: () => approveAsset(params.data),
          });
             menuItems.push({
            label: "Reject",
            onClick: () => rejectAsset(params.data),
          });
        }

        // menuItems.push({
        //   label: "Reject",
        //   onClick: () => rejectAsset(params.data),
        // });

        // if (!viewOnlyStatuses.includes(status)) {
        //   menuItems.push({
        //     label: "Reject",
        //     onClick: () => rejectAsset(params.data),
        //   });
        // }

          return (
            <div className="flex items-center gap-1">
              <button
                type="button"
                title="View"
                className="p-1 text-gray-600 hover:text-primary"
                onClick={() => handleView(params.data)}
              >
                <MdOutlineRemoveRedEye size={20} />
              </button>
              {menuItems.length > 0 && (
                <ThreeDotMenu
                  rowId={params.data.assetId}
                  menuItems={menuItems}
                />
              )}
            </div>
          );
        },
      }

  ];

  const tableData = isAssignedPending
    ? []
    : assignedAssets.map((item, index) => {
        const assets = item.asset;
         const assetLocation = assets?.location || assets?.unit || null;
        const assignedLocation = item?.location || item?.unit || null;
        const buildingName =
          assetLocation?.building?.buildingName ||
          assetLocation?.buildingName ||
          assets?.building?.buildingName ||
          assets?.buildingName ||
          "N/A";
        const unitNo =
          assetLocation?.unitNo ||
          assetLocation?.unit ||
          assets?.unitNo ||
          assets?.unit ||
          "N/A";
        const assignedBuildingName =
          assignedLocation?.building?.buildingName ||
          assignedLocation?.buildingName ||
          item?.building?.buildingName ||
          item?.buildingName ||
          "N/A";
        const assignedUnitNo =
          assignedLocation?.unitNo ||
          assignedLocation?.unit ||
          item?.unitNo ||
          item?.unit ||
          "N/A";
        const category = assets?.subCategory?.category?.categoryName || assets?.Category?.categoryName;
        const assignedByPerson = item?.assignedBy || item?.approvedBy;
        const assignedByName = assignedByPerson
          ? `${assignedByPerson.firstName || ""} ${assignedByPerson.lastName || ""}`.trim()
          : "N/A";
        return {
          ...assets,
          ...item,
          ...assetExportValues(item, { assignment: true }),
          srNo: index + 1,
          assignee: `${item.assignee?.firstName} ${item.assignee?.lastName}`,
          assignedByName,
          assignedOn: formatDateTime(item?.assignedAt || item?.createdAt),
          assetId: item._id,
          assetNumber: item?.asset?.assetId,
          department: item?.fromDepartment?.name,
          category: category,
          brand: assets?.brand,
          name: assets?.name || "N/A",
          assetType: assets?.assetType || "N/A",
          secondaryId: assets?.secondaryId || "N/A",
          departmentAssetId: assets?.departmentAssetId || "N/A",
          subCategoryName: assets?.subCategory?.subCategoryName || "N/A",
          purchaseOnLabel: assets?.purchaseDate
            ? humanDate(assets.purchaseDate)
            : "N/A",
          warranty: assets?.warranty ?? "N/A",
          warrantyExpiryLabel: assets?.warrantyExpiryDate
            ? humanDate(assets.warrantyExpiryDate)
            : "N/A",
          rentedMonths: assets?.rentedMonths ?? "N/A",
          rentalExpiryLabel: assets?.rentedExpirationDate
            ? humanDate(assets.rentedExpirationDate)
            : "N/A",
          priceLabel: `INR ${inrFormat(assets?.price)}`,
          serialNumber: assets?.serialNumber || "N/A",
          description: assets?.description || "N/A",
          ownershipType: assets?.ownershipType || "N/A",
          tangableLabel: assets?.tangable ? "Yes" : "No",
          building: buildingName,
          location: assignedLocation,
          unit: unitNo,
          assignedBuilding: assignedBuildingName,
          assignedUnit: assignedUnitNo,
          damagedLabel: assets?.isDamaged ? "Yes" : "No",
          underMaintenanceLabel: assets?.isUnderMaintenance ? "Yes" : "No",
          extraLabel: assets?.isExtra ? "Yes" : "No",
          revokedLabel: item?.isRevoked ? "Yes" : "No",
          assetLocation,
          assignedLocation,
        };
      });

      //   const assetLocation =
      //     assets?.location ||
      //     item?.location ||
      //     assets?.unit ||
      //     item?.unit ||
      //     null;
      //   const buildingName =
      //     item?.location?.building?.buildingName ||
      //     assets?.location?.building?.buildingName ||
      //     assetLocation?.building?.buildingName ||
      //     assetLocation?.buildingName ||
      //     item?.building?.buildingName ||
      //     assets?.building?.buildingName ||
      //     item?.buildingName ||
      //     assets?.buildingName ||
      //     "N/A";
      //   const unitNo =
      //     item?.location?.unitNo ||
      //     item?.location?.unit ||
      //     assets?.location?.unitNo ||
      //     assets?.location?.unit ||
      //     assetLocation?.unitNo ||
      //     assetLocation?.unit ||
      //     item?.unitNo ||
      //     item?.unit ||
      //     "N/A";
      //   const category = assets?.subCategory?.category?.categoryName;
      //   console.log("assets inside data", category);
      // return {
      //   ...assets,
      //   ...item,
      //   srNo: index + 1,
      //   assignee: `${item.assignee?.firstName} ${item.assignee?.lastName}`,
      //   assetId: item._id,
      //     assetNumber: item?.asset?.assetId,
      //     department: item?.fromDepartment?.name,
      //     category: category,
      //     brand: assets?.brand,
      //     name: assets?.name || "N/A",
      //     serialNumber: assets?.serialNumber || "N/A",
      //     building: buildingName,
      //     location: item?.location || null,
      //     unit: unitNo,
      //     assetLocation,
      //   };
      // });

  //-----------------------Table Data----------------------//

  const approvalSummaryCards = [
    { label: "Total Asset", value: tableData.length, subtitle: "All Assets", icon: FaBox },
    { label: "Reject", value: tableData.filter((asset) => asset.isRejected === true || String(asset.isRejected).toLowerCase() === "true" || String(asset.status || asset.approvalStatus || asset.approvalState || "").toLowerCase().includes("reject")).length, subtitle: "Rejected Assets", icon: SUMMARY_CARD_ICONS.EventBusyOutlined },
    { label: "Pending", value: tableData.filter((asset) => { const state = String(asset.approvalStatus || asset.approvalState || asset.status || "").toLowerCase(); const approved = asset.isApproved === true || ["true", "approved"].includes(String(asset.isApproved || state).toLowerCase()) || (state.includes("approved") && !state.includes("unapproved")); const rejected = asset.isRejected === true || String(asset.isRejected).toLowerCase() === "true" || state.includes("reject"); const revoked = asset.revokedLabel === "Yes" || state.includes("revoke"); return !approved && !rejected && !revoked; }).length, subtitle: "Pending Approval", icon: SUMMARY_CARD_ICONS.AccessTimeOutlined },
    { label: "Revoke", value: tableData.filter((asset) => asset.revokedLabel === "Yes" || String(asset.status || asset.approvalStatus || "").toLowerCase().includes("revoke")).length, subtitle: "Revoked Assets", icon: SUMMARY_CARD_ICONS.EventBusyOutlined },
    { label: "Suntech Building", value: tableData.filter((asset) => String(asset.building || asset.assignedBuilding || "").toLowerCase().includes("sunteck")).length, subtitle: "Sunteck Assets", icon: FaBuilding },
    { label: "Dempo Building", value: tableData.filter((asset) => String(asset.building || asset.assignedBuilding || "").toLowerCase().includes("dempo")).length, subtitle: "Dempo Assets", icon: FaBuilding },
    { label: "Assign Suntech Building", value: tableData.filter((asset) => String(asset.assignedBuilding || asset.assignedAsset?.location?.building?.buildingName || "").toLowerCase().includes("sunteck")).length, subtitle: "Assigned Sunteck Assets", icon: FaBuilding },
    { label: "Assign Dempo Building", value: tableData.filter((asset) => String(asset.assignedBuilding || asset.assignedAsset?.location?.building?.buildingName || "").toLowerCase().includes("dempo") || String(asset.assignedBuilding || "").toLowerCase().includes("trade centre")).length, subtitle: "Assigned Dempo Assets", icon: FaBuilding },
  ].map((card) => ({ ...card, color: "#1E3D73", iconBackground: "#EAF1FF" }));

  return (
    <div className="flex flex-col gap-8">
      <div className="min-w-0 w-full max-w-full">
        <SummaryCards cards={approvalSummaryCards} columns={4} className="mb-8" />
        {isAssignmentListError && (
          <p role="alert" className="mb-3 text-red-700">Unable to load asset assignments.</p>
        )}
        <YearWiseTable
          containerClassName="meeting-reports-table book-meetings-table"
          loading={isAssignedPending}
          key={assignedAssets.length}
          search={true}
          tableTitle={"Approval Assets"}
          data={tableData.filter((asset) => { const building = String(["assign-suntech", "assign-dempo"].includes(activeApprovalTab) ? (asset.assignedBuilding || asset.assignedAsset?.location?.building?.buildingName) : (asset.building || asset.assignedBuilding) || "").toLowerCase(); const state = String(asset.approvalStatus || asset.approvalState || asset.status || "").toLowerCase(); const approved = asset.isApproved === true || ["true", "approved"].includes(String(asset.isApproved || state).toLowerCase()) || (state.includes("approved") && !state.includes("unapproved")); const rejected = asset.isRejected === true || String(asset.isRejected).toLowerCase() === "true" || state.includes("reject"); const revoked = asset.revokedLabel === "Yes" || state.includes("revoke"); return activeApprovalTab === "all" || (activeApprovalTab === "rejected" ? rejected : activeApprovalTab === "pending" ? !approved && !rejected && !revoked : activeApprovalTab === "revoke" ? revoked : ["suntech", "assign-suntech"].includes(activeApprovalTab) ? (building.includes("sunteck") || building.includes("suntech")) && !building.includes("dempo") : (building.includes("dempo") || building.includes("trade centre") || building.includes("trade center")) && !building.includes("sunteck") && !building.includes("suntech")); }).map((asset, index) => ({ ...asset, srNo: index + 1 }))}
          columns={assetExportColumns(assetsColumns, { assignment: true })}
          exportData
          exportButtonVariant="light"
          toolbarTabs={[{ label: "All", value: "all" }, { label: "Reject", value: "rejected" }, { label: "Pending", value: "pending" }, { label: "Revoke", value: "revoke" }, { label: "Suntech Building", value: "suntech" }, { label: "Dempo Building", value: "dempo" }, { label: "Assign Suntech Building", value: "assign-suntech" }, { label: "Assign Dempo Building", value: "assign-dempo" }]}
          activeToolbarTab={activeApprovalTab}
          onToolbarTabChange={setActiveApprovalTab}
        />
      </div>
      <CommonManageModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={modalMode === "view" ? "View Asset" : "Revoke Asset"}
        mode="view"
        headerIcon={FaBox}
        viewSectionTitle="Asset Details"
        viewHeightClass="h-auto max-h-[86vh]"
      >
        {modalMode === "view" && (
          <AssetDetailsView asset={selectedAsset} assignment />
        )}
      </CommonManageModal>
    </div>
  );
};

export default Approvals;
