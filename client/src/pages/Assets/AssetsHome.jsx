import { useQuery } from "@tanstack/react-query";
import YearWiseTable from "../../components/Tables/YearWiseTable";
import useAxiosPrivate from "../../hooks/useAxiosPrivate";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { useDispatch } from "react-redux";
import {
  setSelectedDepartment,
  setSelectedDepartmentName,
} from "../../redux/slices/assetsSlice";
import { useTopDepartment } from "../../hooks/useTopDepartment";
import useAuth from "../../hooks/useAuth";
import { inrFormat } from "../../utils/currencyFormat";

const assetCardRouteConfig = {
  "total-assets": {
    tableTitle: "Total - List Of Asset",
  },
  "assets-owned": {
    ownershipType: "Owned",
    tableTitle: "List of Assets - Owned Assets",
  },
  "assets-rental": {
    ownershipType: "Rental",
    tableTitle: "List of Assets - Rental Assets",
  },
  "assets-under-maintenance": {
    statusFilter: "underMaintenance",
    tableTitle: "List of Assets - Under Maintenance Assets",
  },
  "assets-damaged": {
    statusFilter: "damaged",
    tableTitle: "List of Assets - Damaged Assets",
  },
  "assets-extra": {
    statusFilter: "extra",
    tableTitle: "List of Assets - Extra Assets",
  },
};

const AssetsHome = () => {
  const axios = useAxiosPrivate();
  const { auth } = useAuth();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { assetCard } = useParams();
  const normalizedAssetCard = assetCard?.trim();
  const selectedAssetCardConfig =
    assetCardRouteConfig[normalizedAssetCard] || null;
  const currentDepartmentId = auth.user?.departments?.[0]?._id;
  console.log("id in parent : ", currentDepartmentId);
  const currentDepartment = auth.user?.departments?.[0]?.name;
  const assetOwnershipType =
    selectedAssetCardConfig?.ownershipType || location.state?.assetOwnershipType;
  const assetTargetTab = location.state?.assetTargetTab;
  const assetStatusFilter =
    selectedAssetCardConfig?.statusFilter || location.state?.assetStatusFilter;
  const shouldOpenDepartmentListOfAssets = Boolean(selectedAssetCardConfig);
  const buildDepartmentAssetsPath = (departmentName) => {
    const encodedDepartment = encodeURIComponent((departmentName || "").trim());
    const cardPath = normalizedAssetCard ? `/${normalizedAssetCard}` : "";
    return `/app/assets/view-assets/${encodedDepartment}/list-of-assets${cardPath}`;
  };
  const getFilteredAssets = (assets = []) =>
    assets.filter((item) => {
      if (assetOwnershipType && item?.ownershipType !== assetOwnershipType) {
        return false;
      }

      if (assetStatusFilter === "underMaintenance") {
        return item?.isUnderMaintenance === true;
      }

      if (assetStatusFilter === "damaged") {
        return item?.isDamaged === true;
      }

      if (assetStatusFilter === "extra") {
        return item?.isExtra === true;
      }

      return true;
    });
  const roleTitles = auth?.user?.role?.map((item) => item?.roleTitle) || [];
  const isGlobalAssetsUser = roleTitles.some((roleTitle) =>
    ["Master Admin", "Super Admin"].includes(roleTitle),
  );
  const tableTitle = isGlobalAssetsUser
    ? "DEPARTMENT WISE ASSETS"
    : selectedAssetCardConfig?.tableTitle || "DEPARTMENT WISE ASSETS";

  useTopDepartment({
    additionalTopUserIds: [
      "67b83885daad0f7bab2f188b",
      "67b83885daad0f7bab2f1852",
      "681a10b13fc9dc666ede401c",
      "6a3a564490d8669786f9e431", 
    ], //Mac//Kashif//Nigel
    onNotTop: () => {
      if (isGlobalAssetsUser) return;

      dispatch(setSelectedDepartment(currentDepartmentId));
      dispatch(setSelectedDepartmentName(currentDepartment));
      navigate(
        shouldOpenDepartmentListOfAssets
          ? buildDepartmentAssetsPath(currentDepartment)
          : assetOwnershipType
          ? buildDepartmentAssetsPath(currentDepartment)
          : assetStatusFilter
            ? buildDepartmentAssetsPath(currentDepartment)
          // ? `/app/assets/view-assets/${currentDepartment}/list-of-assets`
          // : assetStatusFilter
          //   ? `/app/assets/view-assets/${currentDepartment}/list-of-assets`
          : assetTargetTab
            ? `/app/assets/view-assets/${currentDepartment}/${assetTargetTab}`
          : `/app/assets/view-assets/${currentDepartment}`,
        {
          state:
            assetOwnershipType || assetTargetTab || assetStatusFilter
              ? { assetOwnershipType, assetTargetTab, assetStatusFilter }
              : null,
        },
      );
    },
  });

  const { data: departmentAssets = [], isLoading } = useQuery({
    queryKey: ["all-assets", "department-wise"],
    staleTime: 0,
    refetchOnMount: "always",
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

  const assetsRaw = isLoading || !Array.isArray(departmentAssets)
    ? []
    : departmentAssets.flatMap((item) => getFilteredAssets(item?.assets || []));
  console.log("flat : ", assetsRaw);
  const totalAssetValue = assetsRaw.reduce(
    (sum, item) => sum + (Number(item?.price) || 0),
    0,
  );
  console.log("flat : ", totalAssetValue);
  const departmentColumns = [
    { headerName: "Sr No", field: "srNo", width: 80, flex: 0 },
    {
      headerName: "Department",
      field: "department",
      minWidth: 180,
      flex: 2,
      cellRenderer: (params) => {
        return (
          <span
            role="button"
            onClick={() => {
              dispatch(setSelectedDepartment(params.data?.departmentId));
              dispatch(setSelectedDepartmentName(params.value));
              navigate(
                shouldOpenDepartmentListOfAssets
                  ? buildDepartmentAssetsPath(params.value)
                  : assetOwnershipType
                  ? buildDepartmentAssetsPath(params.value)
                  : assetStatusFilter
                    ? buildDepartmentAssetsPath(params.value)
                  // ? `/app/assets/view-assets/${params.value}/list-of-assets`
                  // : assetStatusFilter
                  //   ? `/app/assets/view-assets/${params.value}/list-of-assets`
                  : assetTargetTab
                    ? `/app/assets/view-assets/${params.value}/${assetTargetTab}`
                  : `/app/assets/view-assets/${params.value}`,
                {
                  state:
                    assetOwnershipType || assetTargetTab || assetStatusFilter
                      ? { assetOwnershipType, assetTargetTab, assetStatusFilter }
                      : null,
                },
              );
            }}
            className="text-primary font-pregular hover:underline cursor-pointer"
          >
            {params.value}
          </span>
        );
      },
    },
    { headerName: "No. Of Assets", field: "noOfAssets", minWidth: 120, flex: 1 },
    {
      headerName: "Value (INR)",
      field: "value",
      minWidth: 130,
      flex: 1,
      cellRenderer: (params) => inrFormat(params.value),
    },
    { headerName: "In Use", field: "inUse", minWidth: 90, flex: 1 },
    { headerName: "Damaged", field: "damaged", minWidth: 90, flex: 1 },
    { headerName: "Under Maintenance", field: "underMaintenance", minWidth: 150, flex: 1 },
    { headerName: "Extra", field: "extra", minWidth: 90, flex: 1 }
  ];

  const tableData = isLoading || !Array.isArray(departmentAssets)
    ? []
    : departmentAssets.map((item, index) => {
        const assets = getFilteredAssets(item?.assets || []);
        const assetValue = assets.reduce(
          (sum, a) => sum + (Number(a?.price) || 0),
          0,
        );
        return {
          ...item,
          srNo: index + 1,
          department: item.name || "N/A",
          departmentId: item._id,
          noOfAssets: assets.length || 0,
          value: assetValue || 0,
          inUse: assets.filter((a) => a.status === "Active").length,
          damaged: assets.filter((a) => a.isDamaged === true).length,
          underMaintenance: assets.filter((a) => a.isUnderMaintenance === true)
            .length,
          extra: assets.filter((a) => a.isExtra === true).length,
        };
      });

  return (
    <div className="min-w-0 w-full max-w-full p-4">
      <YearWiseTable
        containerClassName="meeting-reports-table book-meetings-table"
        tableTitle={tableTitle}
        searchAlignment="left"
        titleRightContent={
          <span className="inline-flex items-center rounded-lg border border-blue-200 bg-blue-100 px-4 py-2 text-base font-pmedium uppercase text-blue-800">
            Total Asset Value : INR {inrFormat(totalAssetValue) || 0}
          </span>
        }
        loading={isLoading}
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

export default AssetsHome;
