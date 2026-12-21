import React from "react";
import { useQuery } from "@tanstack/react-query";
import useAxiosPrivate from "../../hooks/useAxiosPrivate";
import useAuth from "../../hooks/useAuth";
import StatusChip from "../../components/StatusChip";
import YearWiseTable from "../../components/Tables/YearWiseTable";

const MyAssets = ({ pageTitle }) => {
  const { auth } = useAuth();
  const axios = useAxiosPrivate();

  const { data: assetsList = [], isPending: isAssetsListPending } = useQuery({
    queryKey: ["assetsList"],
    queryFn: async () => {
      try {
        const response = await axios.get(
          `/api/assets/get-asset-requests?assignee=${auth.user._id}`
        );

        return response.data;
      } catch (error) {
        throw new Error(error.response.data.message);
      }
    },
  });

  const assetsColumns = [
    {
      field: "srNo",
      headerName: "Sr No",
      width: 90,
      sortable: false,
      valueGetter: (params) =>
        Number.isInteger(params.node?.rowIndex) ? params.node.rowIndex + 1 : "",
    },
    // { field: "assignee", headerName: "Assignee Name" },
    { field: "assetNumber", headerName: "Asset Id" },
    { field: "department", headerName: "Department" },
    { field: "category", headerName: "Category" },
    { field: "subCategory", headerName: "Sub Category" },
    { field: "brand", headerName: "Brand" },
    { field: "assignmentRequestedAt", headerName: "Assignment Request Date", hide: true, filter: false },
    {
      field: "status",
      headerName: "Status",
      pinned: "right",
      cellRenderer: (params) => <StatusChip status={params.value} />,
    },
  ];

  const tableData = isAssetsListPending
    ? []
    : assetsList.map((item, index) => {
        const assets = item.asset;
        const subCategory = assets?.subCategory?.subCategoryName;
        const category = assets?.subCategory?.category?.categoryName;
        return {
          ...assets,
          ...item,
          srNo: index + 1,
          assignee: `${item.assignee?.firstName} ${item.assignee?.lastName}`,
          assetId: item._id,
          assetNumber: item?.asset?.assetId,
          department: item?.toDepartment?.name,
          category: category,
          subCategory,
          brand: assets?.brand,
          assignmentRequestedAt: item.createdAt,
        };
      });

  return (
    <>
      <YearWiseTable
        containerClassName="meeting-reports-table book-meetings-table"
        tableTitle="My Assets"
        titleDivider
        loading={isAssetsListPending}
        data={tableData}
        columns={assetsColumns}
        dateColumn="assignmentRequestedAt"
        dateRangePlaceholders
        search
        searchAlignment="left"
        exportData
        exportButtonVariant="light"
      />
    </>
  );
};

export default MyAssets;
