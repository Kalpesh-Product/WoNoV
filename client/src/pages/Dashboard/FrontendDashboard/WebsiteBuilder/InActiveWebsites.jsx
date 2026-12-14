import { useMutation, useQuery } from "@tanstack/react-query";
import React, { useState } from "react";
import useAxiosPrivate from "../../../../hooks/useAxiosPrivate";
import AgTable from "../../../../components/AgTable";
import StatusChip from "../../../../components/StatusChip";
import { toast } from "sonner";
import ThreeDotMenu from "../../../../components/ThreeDotMenu";
import { queryClient } from "../../../../main";
import { useNavigate } from "react-router-dom";

const WEBSITE_TABS = [
  { label: "All", value: "all" },
  { label: "Active", value: "active" },
  { label: "Inactive", value: "inactive" },
];

const InActiveWebsites = () => {
  const axios = useAxiosPrivate();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("all");
  const { data = [], isPending } = useQuery({
    queryKey: ["inactive-websites"],
    queryFn: async () => {
      try {
        const response = await axios.get("/api/editor/get-inactive-websites");
        return response.data;
      } catch (error) {
        console.error(error);
      }
    },
  });
  const { mutate: markAsActive, isPending: isActivePending } = useMutation({
    mutationKey: ["activateWebsite"],
    mutationFn: async (data) => {
      console.log("data from label", data);
      const response = await axios.patch("/api/editor/activate-website", {
        searchKey: data,
      });
      return response.data;
    },
    onSuccess: (data) => {
      toast.success(data.message || "UPDATED STATUS");
      queryClient.invalidateQueries({ queryKey: ["inactive-websites"] });
    },
    onError: (error) => {
      console.error(error);
    },
  });
  const allRows = isPending
    ? []
    : data.map((item, index) => ({
        ...item,
        srNo: index + 1,
      }));

  const tableData = allRows.filter((item) => {
    if (activeTab === "all") return true;
    return activeTab === "active" ? item.isActive : !item.isActive;
  });

  const tableColumns = [
    { headerName: "SrNo", field: "srNo", flex: 1 },
    { headerName: "Company Name", field: "companyName", flex: 1 },
    {
      headerName: "Website Status",
      field: "isActive",
      flex: 1,
      cellRenderer: (params) => {
        console.log("params : ", params.value);
        return <StatusChip status={params.value ? "Active" : "InActive"} />;
      },
    },
    {
      headerName: "Actions",
      field: "actions",
      flex: 1,
      cellRenderer: (params) => {
        return (
          <ThreeDotMenu
            rowId={params.data.id}
            menuItems={[
              {
                label: "Mark As Active",
                onClick: () => {
                  markAsActive(params.data.searchKey);
                },
              },
              {
                label: "Edit",
                onClick: () => {
                  navigate(
                      `/app/dashboard/frontend-dashboard/websites/inactive/${params?.data?.companyName}`,
                      {
                        state: {
                          website: params.data,
                          isLoading: isPending,
                        },
                      }
                    )
                },
              },
            ]}
          />
        );
      },
    },
  ];

  return (
    <div className="flex min-w-0 w-full max-w-full flex-col gap-5">
      <AgTable
        containerClassName="meeting-reports-table book-meetings-table"
        search
        searchAlignment="left"
        searchColumn="companyName"
        tableTitle="Inactive Websites"
        titleDivider
        data={tableData}
        columns={tableColumns}
        loading={isPending || isActivePending}
        exportData
        exportButtonVariant="light"
        hideFilter={false}
        toolbarTabs={WEBSITE_TABS}
        activeToolbarTab={activeTab}
        onToolbarTabChange={setActiveTab}
      />
    </div>
  );
};

export default InActiveWebsites;
