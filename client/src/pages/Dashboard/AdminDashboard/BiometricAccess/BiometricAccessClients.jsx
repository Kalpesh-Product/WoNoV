import { Chip, MenuItem, Skeleton, TextField } from "@mui/material";
import { useQuery } from "@tanstack/react-query";
import { useDispatch } from "react-redux";
import { useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import AgTable from "../../../../components/AgTable";
import PageFrame from "../../../../components/Pages/PageFrame";
import useAxiosPrivate from "../../../../hooks/useAxiosPrivate";
import { setSelectedClient } from "../../../../redux/slices/clientSlice";
import { setClientData } from "../../../../redux/slices/salesSlice";
import StatusChip from "../../../../components/StatusChip";

const BiometricAccessClients = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const axios = useAxiosPrivate();
    const dispatch = useDispatch();
    const [selectedStatusFilter, setSelectedStatusFilter] = useState("all");
    const isItDashboard = location.pathname
        .toLowerCase()
        .includes("/it-dashboard/");

    const dashboardSegment = location.pathname.includes("/IT-dashboard/")
        ? "IT-dashboard"
        : "admin-dashboard";

    const { data: clientsData = [], isPending: isClientsPending } = useQuery({
        queryKey: ["biometricAccessClientsData"],
        queryFn: async () => {
            const response = await axios.get("/api/sales/co-working-clients");
            const data = response.data || [];
            dispatch(setClientData(data));
            return data;
        },
    });

    const handleClickRow = (clientData) => {
        dispatch(setSelectedClient(clientData));
        navigate(
            `/app/dashboard/${dashboardSegment}/mix-bag/biometric-access/${encodeURIComponent(
                clientData.clientName,
            )}`,
        );
    };

    const columns = [
        {
            field: "srNo",
            headerName: "Sr No",
            width: 100,
            sortable: false,
            valueGetter: (params) => (params.node?.rowIndex ?? -1) + 1,
        },
        {
            field: "clientName",
            headerName: "Client Name",
            cellRenderer: (params) => (
                <span
                    style={{
                        color: "#1E3D73",
                        textDecoration: "underline",
                        cursor: "pointer",
                    }}
                    onClick={() => handleClickRow(params.data)}
                >
                    {params.value}
                </span>
            ),
        },
        { field: "localPocEmail", headerName: "Email", flex: 1 },
        { field: "memberCount", headerName: "Member Count" },
        {
            field: "status",
            headerName: "Status",
            sort: "desc",
            cellRenderer: (params) => {
                const status = params.value ? "Active" : "Inactive";
                const statusColorMap = {
                    Inactive: { backgroundColor: "#FFECC5", color: "#CC8400" },
                    Active: { backgroundColor: "#90EE90", color: "#006400" },
                };

                const { backgroundColor, color } = statusColorMap[status];

                return <Chip label={status} style={{ backgroundColor, color }} />;
            },
        },
    ];

    const data = clientsData.map((item, index) => ({
        ...item,
        id: index + 1,
        _id: item._id,
        clientName: item.clientName,
        localPocEmail: item.localPoc?.email || item.localPocEmail || "-",
        members: item.members || [],
        memberCount: Number(item.memberCount ?? item.members?.length ?? 0),
        status: item.isActive,
        isActive: item.isActive,
      }));

    const clientStats = useMemo(() => {
        const total = data.length;
        const active = data.filter((client) => {
            if (typeof client?.isActive === "boolean") return client.isActive;
            return client?.status === "Active";
        }).length;
        const inactive = total - active;

        return { total, active, inactive };
    }, [data]);

    const filteredData = useMemo(() => {
        const statusFilteredData = selectedStatusFilter === "all"
            ? data
            : data.filter((client) =>
                selectedStatusFilter === "active"
                    ? client.isActive === true
                    : client.isActive !== true,
            );

        return statusFilteredData;
    }, [data, selectedStatusFilter]);

    const biometricAccessTable = (
        <AgTable
            containerClassName={
                isItDashboard ? "meeting-reports-table book-meetings-table" : ""
            }
            searchAlignment={isItDashboard ? "left" : "right"}
            titleDivider={isItDashboard}
            exportButtonVariant={isItDashboard ? "light" : "primary"}
            search
            tableTitle="Biometric Access"
            key={`${selectedStatusFilter}-${filteredData.length}`}
            data={filteredData}
            columns={columns}
            loading={isClientsPending}
            toolbarActions={
                isItDashboard ? (
                    <TextField
                        select
                        size="small"
                        label="Select Filter"
                        value={selectedStatusFilter}
                        onChange={(event) => setSelectedStatusFilter(event.target.value)}
                        className="table-toolbar-filter-select shrink-0"
                        sx={{ width: 190, backgroundColor: "#fff" }}
                    >
                        <MenuItem value="all">All</MenuItem>
                        <MenuItem value="active">Active</MenuItem>
                        <MenuItem value="inactive">Inactive</MenuItem>
                    </TextField>
                ) : undefined
            }
            titleRightContent={
                isClientsPending ? (
                    <div className="flex items-center gap-2 flex-wrap" aria-busy="true">
                        <Skeleton variant="rounded" width={96} height={38} />
                        <Skeleton variant="rounded" width={96} height={38} />
                        <Skeleton variant="rounded" width={104} height={38} />
                    </div>
                ) : (
                    <div className="flex items-center gap-2 flex-wrap">
                        <StatusChip status="Total" count={clientStats.total} variant="count" />
                        <StatusChip status="Active" count={clientStats.active} variant="count" />
                        <StatusChip status="Inactive" count={clientStats.inactive} variant="count" />
                    </div>
                )
            }
            exportData
        />
    );

    return (
        <div className="p-4">
            <div className="w-full">
                {isItDashboard ? (
                    biometricAccessTable
                ) : (
                    <PageFrame>{biometricAccessTable}</PageFrame>
                )}
            </div>
        </div>
    );
};

export default BiometricAccessClients;

{/* <div className="p-4">
      <div className="w-full">
        <PageFrame>
          <AgTable
            search={true}
            tableTitle={"CO-WORKING CLIENT DETAILS"}
            buttonTitle={"Add Client"}
            handleClick={() =>
              navigate(
                "/app/dashboard/sales-dashboard/mix-bag/clients/co-working/client-onboarding",
              )
            }
            data={tableData}
            columns={viewEmployeeColumns}
          />
        </PageFrame>
      </div>{" "}
</div> */}
