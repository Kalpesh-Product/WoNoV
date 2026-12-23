import React, { useMemo, useState } from "react";
import humanDate from "../../../utils/humanDateForamt";
import humanTime from "../../../utils/humanTime";
import { useQuery } from "@tanstack/react-query";
import useAxiosPrivate from "../../../hooks/useAxiosPrivate";
import { Avatar, AvatarGroup, Chip, MenuItem, TextField } from "@mui/material";
import YearWiseTable from "../../../components/Tables/YearWiseTable";

const statusColors = {
    Upcoming: { bg: "#E3F2FD", text: "#1565C0" },
    Ongoing: { bg: "#FFF3E0", text: "#E65100" },
    Completed: { bg: "#E8F5E9", text: "#1B5E20" },
    Cancelled: { bg: "#FFEBEE", text: "#B71C1C" },
    Available: { bg: "#E3F2FD", text: "#0D47A1" },
    Occupied: { bg: "#ECEFF1", text: "#37474F" },
    Cleaning: { bg: "#E0F2F1", text: "#00796B" },
    Pending: { bg: "#FFFDE7", text: "#F57F17" },
    "In Progress": { bg: "#FBE9E7", text: "#BF360C" },
};

const getParticipantDisplayName = (participant) => {
    if (participant.employeeName) {
        return participant.employeeName;
    }

    const fullName = `${participant.firstName || ""} ${participant.lastName || ""}`.trim();

    if (fullName) {
        return fullName;
    }

    return "User";
};

const getAvatarName = (participant) => {
    if (participant.firstName && participant.lastName) {
        return `${participant.firstName}+${participant.lastName}`;
    }

    if (participant.employeeName) {
        return participant.employeeName.replace(/\s+/g, "+");
    }

    return "User";
};

const InternalMeetingsDashboard = () => {
    const axios = useAxiosPrivate();
    const [statusFilter, setStatusFilter] = useState("All");

    const { data: meetings = [], isPending: meetingsPending } = useQuery({
    queryKey: ["all-meetings"],
    queryFn: async () => {
            const response = await axios.get("/api/meetings/get-meetings", {
                params: {
                    type: "internal",
                    completed: false,
                },
            });
            return response.data;
        },
    });

    const { data: coWorkingClients = [], isPending: clientsPending } = useQuery({
        queryKey: ["co-working-clients"],
        queryFn: async () => {
            const response = await axios.get("/api/sales/co-working-clients");
            return response.data;
        },
    });

    const columns = [
        {
            field: "srNo",
            headerName: "Sr No",
            width: 115,
            minWidth: 115,
            valueGetter: (params) => (params.node?.rowIndex ?? 0) + 1,
            sortable: false,
        },
        { field: "client", headerName: "Company", width: 220, minWidth: 220, wrapText: true, autoHeight: true },
        { field: "bookedBy", headerName: "Booked By", width: 190, minWidth: 190, wrapText: true, autoHeight: true },
        { field: "building", headerName: "Building", width: 180, minWidth: 180, wrapText: true, autoHeight: true },
        { field: "roomName", headerName: "Room Name", width: 180, minWidth: 180, wrapText: true, autoHeight: true },
        { field: "date", headerName: "Date", width: 140, minWidth: 140 },
        {
            field: "startTime",
            headerName: "Start Time",
            width: 140,
            minWidth: 140,
            cellRenderer: (params) => humanTime(params.value),
        },
        {
            field: "endTime",
            headerName: "End Time",
            width: 140,
            minWidth: 140,
            cellRenderer: (params) => humanTime(params.value),
        },
        {
            field: "meetingCreditBalance",
            headerName: "Credit Balance",
            width: 165,
            minWidth: 165,
        },
        {
            field: "meetingStatus",
            headerName: "Meeting Status",
            width: 175,
            minWidth: 175,
            pinned: "right",
            lockPinned: true,
            cellRenderer: (params) => (
                <Chip
                    label={params.value || ""}
                    sx={{
                        backgroundColor: statusColors[params.value]?.bg || "#F5F5F5",
                        color: statusColors[params.value]?.text || "#000",
                        fontWeight: "bold",
                    }}
                />
            ),
        },
        {
            field: "participants",
            headerName: "Participants",
            width: 170,
            minWidth: 170,
            cellRenderer: (params) => {
                // const participants = Array.isArray(params.data?.participants)
                //     ? params.data.participants
                 const participants = Array.isArray(params.data?.participantsRaw)
                    ? params.data.participantsRaw
                    : [];

                return (
                    <div className="flex justify-start items-center">
                        <AvatarGroup max={4}>
                            {participants.map((participant, index) => (
                                <Avatar
                                    key={index}
                                    alt={participant.firstName || participant.employeeName}
                                    src={`https://ui-avatars.com/api/?name=${getAvatarName(participant)}&background=random`}
                                    sx={{ width: 23, height: 23 }}
                                />
                            ))}
                        </AvatarGroup>
                    </div>
                );
            },
        },
    ];

    const tableData = useMemo(() => {
        const clientCreditMap = new Map(
            coWorkingClients.map((client) => [
                (client?.clientName || "").trim().toLowerCase(),
                client?.meetingCreditBalance,
            ])
        );

        const internalMeetings = meetings.filter(
            (meeting) =>
                meeting.meetingType === "Internal"
        );

        return internalMeetings.map((meeting, index) => {
            const rawClientName =
                typeof meeting?.client === "string"
                    ? meeting.client
                    : meeting?.client?.clientName || "";
            const clientName = rawClientName.trim().toLowerCase();
            const balance = clientCreditMap.get(clientName);

            return {
                ...meeting,
                srNo: index + 1,
                client: rawClientName,
                date: meeting?.date || null,
                bookedBy: meeting?.bookedBy
                    ? `${meeting.bookedBy.firstName || ""} ${meeting.bookedBy.lastName || ""}`.trim()
                    : meeting.clientBookedBy?.employeeName || "Unknown",
                building: meeting?.location?.building?.buildingName || "",
                endTime:
                    meeting?.extendTime && meeting.extendTime > meeting.endTime
                        ? meeting.extendTime
                        : meeting.endTime,
                meetingCreditBalance:
                    typeof balance === "number" ? balance.toFixed(2) : "0.00",
                meetingStatus: meeting?.meetingStatus || "-",

                  participantsRaw: Array.isArray(meeting?.participants)
                    ? meeting.participants
                    : [],
                participants: Array.isArray(meeting?.participants)
                    ? meeting.participants
                          .map((participant) => getParticipantDisplayName(participant))
                          .filter(Boolean)
                          .join(", ")
                    : "-",
            };
        });
    }, [coWorkingClients, meetings]);

    const filteredTableData = useMemo(
        () => statusFilter === "All"
            ? tableData
            : tableData.filter((meeting) => meeting.meetingStatus === statusFilter),
        [statusFilter, tableData]
    );

    const statusFilterControl = (
        <TextField
            select
            size="small"
            label="Select Filter"
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
            sx={{ minWidth: 190 }}
        >
            <MenuItem value="All">All</MenuItem>
            <MenuItem value="Upcoming">Upcoming</MenuItem>
            <MenuItem value="Ongoing">Ongoing</MenuItem>
            <MenuItem value="Completed">Completed</MenuItem>
            <MenuItem value="Cancelled">Cancel</MenuItem>
        </TextField>
    );

    return (
        <div className="p-4">
            <YearWiseTable
                tableTitle="Internal Meetings"
                loading={meetingsPending || clientsPending}
                data={filteredTableData}
                columns={columns}
                search={true}
                searchAlignment="left"
                toolbarActions={statusFilterControl}
                exportData
                exportButtonVariant="light"
                dateColumn="date"
                titleDivider
            />
        </div>
    );
};

export default InternalMeetingsDashboard;
