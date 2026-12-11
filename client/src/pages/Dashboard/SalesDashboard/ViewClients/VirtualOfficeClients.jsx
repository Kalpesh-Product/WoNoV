import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import useAxiosPrivate from "../../../../hooks/useAxiosPrivate";
import PageFrame from "../../../../components/Pages/PageFrame";
import AgTable from "../../../../components/AgTable";
import StatusChip from "../../../../components/StatusChip";
import { useLocation, useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { setSelectedClient } from "../../../../redux/slices/clientSlice";
import { toast } from "sonner";
import { HiPencilSquare } from "react-icons/hi2";
import { useState } from "react";
import ThreeDotMenu from "../../../../components/ThreeDotMenu";
import { Add } from "@mui/icons-material";

const MILLISECONDS_PER_DAY = 24 * 60 * 60 * 1000;
const CLIENT_STATUS_TABS = [
  { label: "All", value: "all" },
  { label: "Active", value: "active" },
  { label: "Inactive", value: "inactive" },
  {
    label: "Agreement Expiry This Month",
    value: "agreement-expiry-this-month",
  },
];

const isAgreementExpiringThisMonth = (client) => {
  const expiryValue = client?.termEnd || client?.endDate;
  if (!expiryValue) return false;

  const expiryDate = new Date(expiryValue);
  if (Number.isNaN(expiryDate.getTime())) return false;

  const today = new Date();
  return (
    expiryDate.getFullYear() === today.getFullYear() &&
    expiryDate.getMonth() === today.getMonth()
  );
};

const getCalendarDateInUtc = (value) => {
  const date = new Date(value);
  const dateParts =
    typeof value === "string" && value.match(/^(\d{4})-(\d{2})-(\d{2})/);

  if (dateParts) {
    return Date.UTC(
      Number(dateParts[1]),
      Number(dateParts[2]) - 1,
      Number(dateParts[3]),
    );
  }

  return Date.UTC(date.getFullYear(), date.getMonth(), date.getDate());
};

const calculateAgreementExpiry = (startDate, endDate) => {
  const startDay = getCalendarDateInUtc(startDate);
  const endDay = getCalendarDateInUtc(endDate);

  if (
    !startDate ||
    !endDate ||
    Number.isNaN(startDay) ||
    Number.isNaN(endDay) ||
    endDay < startDay
  ) {
    return "-";
  }

  const today = getCalendarDateInUtc(new Date());
  const totalDays = Math.round((endDay - startDay) / MILLISECONDS_PER_DAY);
  const remainingDays = Math.min(
    totalDays,
    Math.max(0, Math.round((endDay - today) / MILLISECONDS_PER_DAY)),
  );

  return `${remainingDays}/${totalDays} ${totalDays === 1 ? "day" : "days"}`;
};

const VirtualOfficeClients = () => {
  const axios = useAxiosPrivate();
  const navigate = useNavigate();
  const location = useLocation();
  const isVerticalClientDetailsRoute = location.pathname.startsWith(
    "/app/dashboard/sales-dashboard/virtual-office/client-details",
  );
  const dispatch = useDispatch();
  const queryClient = useQueryClient();
  const [statusOverrides, setStatusOverrides] = useState({});
  const [activeClientStatus, setActiveClientStatus] = useState("all");

  //-------------------------API-----------------------------//
  const { data = [], isLoading } = useQuery({
    queryKey: ["clientDetails"],
    queryFn: async () => {
      try {
        const response = await axios.get("/api/sales/consolidated-clients");
        return response.data;
      } catch (error) {
        console.error(error.response.data.message);
      }
    },
  });
  const verticalData = isLoading
    ? []
    : data.virtualOfficeClients
        ?.slice()
        .sort((firstClient, secondClient) =>
          String(firstClient?.clientName || "").localeCompare(
            String(secondClient?.clientName || ""),
            undefined,
            { sensitivity: "base", numeric: true },
          ),
        )
        .map((item, index) => ({
          ...item,
          srNo: index + 1,
          internalLead: item.internalLead || "-",
          clientType: item.billingFrequency || "-",
          totalTerm: item.totalTerm || 0,
          agreementExpiry: calculateAgreementExpiry(
            item.termStartDate || item.startDate,
            item.termEnd || item.endDate,
          ),
          isActive:
            typeof item?.isActive === "boolean"
              ? item.isActive
              : Boolean(item?.clientStatus),
        })) || [];
  const { mutate: updateClientStatus } = useMutation({
    mutationFn: async ({ id, isActive }) => {
      const response = await axios.patch(`/api/sales/virtual-office/${id}/status`, {
        isActive,
      });
      return response.data;
    },
    onMutate: ({ id, isActive }) => {
      setStatusOverrides((currentOverrides) => ({
        ...currentOverrides,
        [String(id)]: isActive,
      }));
    },
    onSuccess: async (response, { id }) => {
      await queryClient.invalidateQueries({
        queryKey: ["virtual-office-client-history", id],
        refetchType: "all",
      });
      toast.success(response?.message || "Client status updated successfully");
      setTimeout(async () => {
        await queryClient.invalidateQueries({ queryKey: ["clientDetails"] });
        setStatusOverrides((currentOverrides) => {
          const nextOverrides = { ...currentOverrides };
          delete nextOverrides[String(id)];
          return nextOverrides;
        });
      }, 700);
    },
    onError: (error, { id }) => {
      setStatusOverrides((currentOverrides) => {
        const nextOverrides = { ...currentOverrides };
        delete nextOverrides[String(id)];
        return nextOverrides;
      });
      toast.error(
        error?.response?.data?.message ||
        error?.message ||
        "Failed to update client status",
      );
    },
  });

  const getDisplayedClientStatus = (client) => {
    const clientId = String(client?._id || "");

    if (Object.prototype.hasOwnProperty.call(statusOverrides, clientId)) {
      return statusOverrides[clientId];
    }

    return Boolean(client?.isActive);
  };
  const totalClientCount = verticalData.length;
  const activeClientCount = verticalData.filter(getDisplayedClientStatus).length;
  const inactiveClientCount = totalClientCount - activeClientCount;
  const filteredVerticalData = verticalData.filter((client) => {
    if (activeClientStatus === "active") {
      return getDisplayedClientStatus(client);
    }
    if (activeClientStatus === "inactive") {
      return !getDisplayedClientStatus(client);
    }
    if (activeClientStatus === "agreement-expiry-this-month") {
      return isAgreementExpiringThisMonth(client);
    }
    return true;
  });


  //-------------------------API-----------------------------//
  //-------------------------Event Handlers-----------------------------//
  const handleViewClient = (clientData) => {
    const isMixBag = location.pathname.includes("mix-bag");
    const isVerticalClientDetails = location.pathname.startsWith(
      "/app/dashboard/sales-dashboard/virtual-office/client-details",
    );
    dispatch(setSelectedClient(clientData));

    navigate(
      isVerticalClientDetails
        ? `/app/dashboard/sales-dashboard/virtual-office/client/${encodeURIComponent(clientData.clientName)}`
        : isMixBag
        ? `/app/dashboard/sales-dashboard/mix-bag/clients/virtual-office/${encodeURIComponent(clientData.clientName)}`
        : `/app/dashboard/sales-dashboard/clients/virtual-office/${encodeURIComponent(clientData.clientName)}`,
    );
  };

  const handleToggleClientStatus = (clientData) => {
    if (!clientData?._id) {
      toast.error("Unable to find selected client");
      return;
    }

    const currentStatus =
      typeof clientData?.isActive === "boolean"
        ? clientData.isActive
        : Boolean(clientData?.clientStatus);

    updateClientStatus({ id: clientData._id, isActive: !currentStatus });
  };

  const handleViewHistory = (clientData) => {
    navigate(
      `/app/dashboard/sales-dashboard/mix-bag/clients/virtual-office/client-history/${clientData._id}`,
      {
        state: {
          breadcrumbLabel: clientData.clientName || "Client History",
        },
      },
    );
  };

  //-------------------------Event Handlers-----------------------------//
  //-------------------------Table Data-----------------------------//
  const columns = [
    { field: "srNo", headerName: "Sr No", width: 150 },
    {
      field: "clientName",
      headerName: "Client Name",
      flex: 0.8,
      cellRenderer: (params) => (
        <span
          onClick={() => handleViewClient(params.data)}
          className="text-primary underline cursor-pointer"
        >
          {params.value}
        </span>
      ),
    },
    { field: "clientType", headerName: "Client Type", flex: 0.5 },
    { field: "totalTerm", headerName: "Total Term" ,flex:0.5},
    { field: "agreementExpiry", headerName: "Agreement Expiry",flex:0.5},
    {
      field: "internalLead",
      headerName: "Internal Lead",
      flex: 0.5,
      pinned: "right",
    },
    {
      field: "rentStatus",
      headerName: "Status",
      pinned:"right",
      cellRenderer: (params) => {
        const status = getDisplayedClientStatus(params.data)
          ? "Active"
          : "Inactive";
        return <StatusChip status={status} />;
      },
    },
    {
      field: "actions",
      headerName: "Actions",
      pinned:"right",
      minWidth: 150,
      sortable: false,
      filter: false,
      cellRenderer: (params) => {
        const clientId = String(params.data?._id || "");
        const isActive = getDisplayedClientStatus(params.data);
        const isThisStatusUpdating = Object.prototype.hasOwnProperty.call(
          statusOverrides,
          clientId,
        );

        return (
          <div className="flex h-full items-center gap-2">
            <button
              type="button"
              onClick={() => handleToggleClientStatus(params.data)}
              disabled={isThisStatusUpdating}
              className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-inset focus:ring-[#4B4B4B] disabled:cursor-wait disabled:opacity-80 ${
                isActive ? "bg-green-500" : "bg-gray-300"
              }`}
              role="switch"
              aria-checked={isActive}
              aria-busy={isThisStatusUpdating}
              aria-label={`${isActive ? "Deactivate" : "Activate"} ${params.data?.clientName || "client"}`}
              title={isActive ? "Mark As Inactive" : "Mark As Active"}
            >
              <span
                aria-hidden="true"
                className={`inline-block h-4 w-4 rounded-full bg-white shadow transition-transform duration-200 ease-in-out ${
                  isActive ? "translate-x-[18px]" : "translate-x-0.5"
                }`}
              />
            </button>
            <button
              type="button"
              onClick={() => handleViewClient(params.data)}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-gray-200 bg-gray-100 text-gray-700 transition-colors duration-200 hover:bg-gray-200 hover:text-primary focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2"
              aria-label={`Edit ${params.data?.clientName || "client"}`}
              title="Edit"
            >
              <HiPencilSquare size={22} />
            </button>
            <ThreeDotMenu
              rowId={params.data?._id}
              buttonSx={{
                width: 36,
                height: 36,
                padding: 0,
                border: "1px solid #e5e7eb",
                borderRadius: "0.5rem",
                backgroundColor: "#f3f4f6",
                color: "#374151",
                transition: "background-color 200ms, color 200ms",
                "&:hover": {
                  backgroundColor: "#e5e7eb",
                  color: "#1E3D73",
                },
              }}
              menuItems={[
                {
                  label: "View History",
                  onClick: () => handleViewHistory(params.data),
                },
              ]}
            />
          </div>
        );
      },
    },
  ];
  //-------------------------Table Data-----------------------------//

  return (
    <div className="flex flex-col gap-4 p-4">
      <PageFrame>
        <AgTable
          containerClassName="visitor-team-members-table"
          data={filteredVerticalData}
          columns={columns}
          tableTitle={"Virtual Office Clients"}
          titleRightContent={
            <div className="flex flex-wrap items-center justify-end gap-1.5">
              <div className="flex items-center justify-center gap-1 rounded-lg border border-[#aec6fb] bg-[#dbe4ff] px-3 py-1.5 text-sm font-pmedium uppercase text-[#274784]">
                <div>Total :</div>
                <div>{totalClientCount}</div>
              </div>
              <div className="flex items-center justify-center gap-1 rounded-lg border border-[#a9ddba] bg-[#d8f0df] px-3 py-1.5 text-sm font-pmedium uppercase text-[#16784d]">
                <div>Active :</div>
                <div>{activeClientCount}</div>
              </div>
              <div className="flex items-center justify-center gap-1 rounded-lg border border-[#f3b7a8] bg-[#fce8e3] px-3 py-1.5 text-sm font-pmedium uppercase text-[#d96b4f]">
                <div>Inactive :</div>
                <div>{inactiveClientCount}</div>
              </div>
            </div>
          }
          buttonTitle="Add Client"
          buttonIcon={Add}
          handleClick={() =>
            navigate(
              "/app/dashboard/sales-dashboard/mix-bag/clients/virtual-office/client-onboarding",
            )
          }
          search
          toolbarTabs={CLIENT_STATUS_TABS}
          activeToolbarTab={activeClientStatus}
          onToolbarTabChange={setActiveClientStatus}
          exportData
          exportButtonExternalStyles="!border-slate-200 !bg-white !text-[#0A2472] hover:!bg-slate-50"
          exportInTitleRow={isVerticalClientDetailsRoute}
        />
      </PageFrame>
    </div>
  );
};

export default VirtualOfficeClients;
