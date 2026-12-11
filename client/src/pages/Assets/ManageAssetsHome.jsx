import { useQuery } from "@tanstack/react-query";
import YearWiseTable from "../../components/Tables/YearWiseTable";
import useAxiosPrivate from "../../hooks/useAxiosPrivate";
import { useLocation, useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import {
  setSelectedDepartment,
  setSelectedDepartmentName,
} from "../../redux/slices/assetsSlice";
import { useTopDepartment } from "../../hooks/useTopDepartment";
import useAuth from "../../hooks/useAuth";
import { inrFormat } from "../../utils/currencyFormat";

const ManageAssetsHome = () => {
  const axios = useAxiosPrivate();
  const { auth } = useAuth();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const currentDepartmentId = auth.user?.departments?.[0]?._id;
  console.log("id in parent : ", currentDepartmentId);
  const currentDepartment = auth.user?.departments?.[0]?.name;
  const assetViewFilter = location.state?.assetViewFilter;
  const isInUseView = assetViewFilter === "inUse";
  const isAvailableView = assetViewFilter === "available";

  useTopDepartment({
    additionalTopUserIds: [
      "67b83885daad0f7bab2f188b",
      "67b83885daad0f7bab2f1852",
      "681a10b13fc9dc666ede401c",
      "6a3a564490d8669786f9e431", //Shruti Admin
    ], //Mac//Kashif//Nigel
    onNotTop: () => {
      dispatch(setSelectedDepartment(currentDepartmentId));
      dispatch(setSelectedDepartmentName(currentDepartment));
      navigate(
        isInUseView
          ? `/app/assets/manage-assets/${currentDepartment}/assigned-assets`
          : isAvailableView
            ? `/app/assets/manage-assets/${currentDepartment}/unassigned-assets`
            : `/app/assets/manage-assets/${currentDepartment}`,
        isInUseView
          ? { state: { assetViewFilter: "inUse" } }
          : isAvailableView
            ? { state: { assetViewFilter: "available" } }
            : undefined,
      );
    },
  });

  const { data: departmentAssets = [], isLoading } = useQuery({
    queryKey: ["all-assets"],
    queryFn: async () => {
      try {
        const response = await axios.get(
          "/api/assets/get-assets-with-departments"
        );
        return response.data?.data;
      } catch (error) {
        console.log(error);
      }
    },
  });

  const { data: assignedAssetsInUse = [], isLoading: isAssignedAssetsLoading } =
    useQuery({
      queryKey: ["assignedAssetsInUse", "all"],
      queryFn: async () => {
        try {
          const response = await axios.get(
            "/api/assets/get-asset-requests?status=Approved",
          );

          return Array.isArray(response.data) ? response.data : [];
        } catch (error) {
          console.log(error);
          return [];
        }
      },
      enabled: isInUseView,
    });

  const {
    data: availableDepartmentAssets = [],
    isLoading: isAvailableAssetsLoading,
  } = useQuery({
    queryKey: ["availableDepartmentAssets"],
    queryFn: async () => {
      try {
        const response = await axios.get("/api/assets/get-assets");
        return Array.isArray(response.data) ? response.data : [];
      } catch (error) {
        console.log(error);
        return [];
      }
    },
    enabled: isAvailableView,
  });

  const isActiveAsset = (asset) => {
    const normalizedStatus = String(asset?.status ?? "").trim().toLowerCase();
    if (normalizedStatus) return normalizedStatus === "active";
    return asset?.isActive === true;
  };

  const isAvailableAsset = (asset) => {
    if (!isActiveAsset(asset)) return false;

    const assignmentState = String(asset?.assignmentState ?? "")
      .trim()
      .toLowerCase();

    if (assignmentState) return assignmentState === "available";
    return !asset?.isAssigned;
  };

  const tableData =
    isLoading ||
    (isInUseView && isAssignedAssetsLoading) ||
    (isAvailableView && isAvailableAssetsLoading)
      ? []
      : isInUseView
        ? (Array.isArray(departmentAssets) ? departmentAssets : []).map(
            (item, index) => {
              const departmentAssignedAssets = assignedAssetsInUse.filter(
                (request) => request?.fromDepartment?._id === item?._id,
              );

              const assignedAssetItems = departmentAssignedAssets
                .map((request) => request?.asset)
                .filter(Boolean);

              const assetValue = assignedAssetItems.reduce(
                (sum, asset) => sum + (Number(asset?.price) || 0),
                0,
              );

              return {
                ...item,
                srNo: index + 1,
                department: item.name || "N/A",
                departmentId: item._id,
                noOfAssets: departmentAssignedAssets.length,
                value: assetValue,
                inUse: departmentAssignedAssets.filter(
                  (request) =>
                    String(request?.asset?.status ?? "").trim().toLowerCase() ===
                    "active",
                ).length,
                damaged: assignedAssetItems.filter((asset) => asset?.isDamaged)
                  .length,
                underMaintenance: assignedAssetItems.filter(
                  (asset) => asset?.isUnderMaintenance === true,
                ).length,
                extra: assignedAssetItems.filter((asset) => asset?.isExtra === true)
                  .length,
              };
            },
          )
        : isAvailableView
          ? (Array.isArray(availableDepartmentAssets)
              ? availableDepartmentAssets
              : []
            ).map((item, index) => {
                const assets = Array.isArray(item?.assets) ? item.assets : [];
                const availableAssets = assets.filter(isAvailableAsset);

                const assetValue = availableAssets.reduce(
                  (sum, asset) => sum + (Number(asset?.price) || 0),
                  0,
                );

                return {
                  ...item,
                  srNo: index + 1,
                  department: item.departmentName || "N/A",
                  departmentId: item.departmentId,
                  noOfAssets: availableAssets.length,
                  value: assetValue,
                  inUse: 0,
                  damaged: availableAssets.filter((asset) => asset?.isDamaged)
                    .length,
                  underMaintenance: availableAssets.filter(
                    (asset) => asset?.isUnderMaintenance === true,
                  ).length,
                  extra: availableAssets.filter((asset) => asset?.isExtra === true)
                    .length,
                };
              },
            )
        : (Array.isArray(departmentAssets) ? departmentAssets : []).map(
            (item, index) => {
              const assets = item.assets;
              const assetValue = assets.reduce((sum, a) => sum + a.price, 0);
              return {
                ...item,
                srNo: index + 1,
                department: item.name || "N/A",
                departmentId: item._id,
                noOfAssets: assets.length || 0,
                value: assetValue || 0,
                inUse: assets.filter((a) => a.status === "Active").length,
                damaged: assets.filter((a) => a.status === "Damaged").length,
                underMaintenance: assets.filter(
                  (a) => a.isUnderMaintenance === true,
                ).length,
                extra: assets.filter((a) => a.isExtra === true).length,
              };
            },
          );

  const assetsRaw = isInUseView
    ? assignedAssetsInUse.map((item) => item?.asset).filter(Boolean)
    : isAvailableView
      ? availableDepartmentAssets.flatMap((item) =>
          (Array.isArray(item?.assets) ? item.assets : []).filter(isAvailableAsset),
        )
    : isLoading
      ? []
      : departmentAssets.flatMap((item) => item.assets);

  const totalAssetValue = assetsRaw.reduce((sum, item) => sum + item.price, 0);
  const departmentColumns = [
    { headerName: "Sr No", field: "srNo", width: 100 },
    {
      headerName: "Department",
      field: "department",
      minWidth: 150,
      flex: 2,
      cellRenderer: (params) => {
        return (
          <span
            role="button"
            onClick={() => {
              dispatch(setSelectedDepartment(params.data?.departmentId));
              dispatch(setSelectedDepartmentName(params.value));
              navigate(
                isInUseView
                  ? `/app/assets/manage-assets/${params.value}/assigned-assets`
                  : isAvailableView
                    ? `/app/assets/manage-assets/${params.value}/unassigned-assets`
                  : `/app/assets/manage-assets/${params.value}`,
                isInUseView
                  ? { state: { assetViewFilter: "inUse" } }
                  : isAvailableView
                    ? { state: { assetViewFilter: "available" } }
                    : undefined,
              );
            }}
            className="text-primary font-pregular hover:underline cursor-pointer"
          >
            {params.value}
          </span>
        );
      },
    },
    { headerName: "No. Of Assets", field: "noOfAssets", minWidth: 110, flex: 1 },
    {
      headerName: "Value (INR)",
      field: "value", minWidth: 130, flex: 1,
      cellRenderer: (params) => inrFormat(params.value),
    },
    { headerName: "In Use", field: "inUse", minWidth: 90, flex: 1 },
    { headerName: "Damaged", field: "damaged", minWidth: 90, flex: 1 },
    { headerName: "Under Maintenance", field: "underMaintenance", minWidth: 150, flex: 1 },
    {headerName: "Extra", field: "extra", minWidth: 80, flex: 1},
  ];

  return (
    <div className="flex flex-col gap-4 p-4">
      <YearWiseTable
        containerClassName="meeting-reports-table book-meetings-table"
        tableTitle="DEPARTMENT WISE ASSETS"
        searchAlignment="left"
        titleRightContent={<span className="inline-flex items-center rounded-lg border border-blue-200 bg-blue-100 px-4 py-2 text-base font-pmedium uppercase text-blue-800">Total Asset Value : INR {inrFormat(totalAssetValue) || 0}</span>}
          loading={isLoading || (isInUseView && isAssignedAssetsLoading) || (isAvailableView && isAvailableAssetsLoading)}
          data={tableData}
          columns={departmentColumns}
          search
          showMeetingUtilityActions
          exportAllColumns
          taskExportDateTimeFormatting
          rowHeight={50}
      />
    </div>
  );
};

export default ManageAssetsHome;
