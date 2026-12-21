import useAxiosPrivate from "../../hooks/useAxiosPrivate";
import { useQuery } from "@tanstack/react-query";
import YearWiseTable from "../../components/Tables/YearWiseTable";
import useAuth from "../../hooks/useAuth";
import humanTime from "../../utils/humanTime";
import { Chip } from "@mui/material";

export default function HrCommonAttandenceRequests() {
  const axios = useAxiosPrivate();
  const { auth } = useAuth();

  const {
    data: correctionRequests,
    isLoading,
  } = useQuery({
    queryKey: ["attandence-correction-requests"],
    queryFn: async () => {
      const response = await axios.get(
        `/api/attendance/get-attendance-requests?userId=${auth.user?._id}`
      );
      return Array.isArray(response.data) ? response.data : [];
    },
    enabled: !!auth?.user?._id,
  });

  const columns = [
    {
      field: "srNo",
      headerName: "Sr No",
      width: 90,
      sortable: false,
      valueGetter: (params) => params.data?.srNo ?? "",
    },
    { field: "employee", headerName: "Employee" },
    { field: "inTime", headerName: "Corrected In Time" },
    { field: "outTime", headerName: "Corrected Out Time" },
    { field: "originalInTime", headerName: "Original In Time" },
    { field: "originalOutTime", headerName: "Original Out Time" },
    { field: "originalBreakStart", headerName: "Original Break Start" },
    { field: "originalBreakEnd", headerName: "Original Break End" },
    { field: "correctedBreakStart", headerName: "Corrected Break Start" },
    { field: "correctedBreakEnd", headerName: "Corrected Break End" },
    { field: "reason", headerName: "Reason" },

    { field: "date", headerName: "Requested On", width: 150 },
    {
      field: "status",
      headerName: "Status",
      width: 120,
      pinned: "right",
      lockPinned: true,
      cellRenderer: (params) => {
        const status = params.value;

        const statusColorMap = {
          Approved: { backgroundColor: "#DFF5E1", color: "#218739" }, // Light green bg, dark green font
          Pending: { backgroundColor: "#FFF8E1", color: "#F5A623" }, // Light yellow bg, orange font
          Rejected: { backgroundColor: "#FDECEA", color: "#D32F2F" }, // Light red bg, red font
        };

        const { backgroundColor, color } = statusColorMap[status] || {
          backgroundColor: "gray",
          color: "white",
        };

        return (
          <Chip
            label={status}
            style={{
              backgroundColor,
              color,
              fontWeight: 500,
            }}
            size="small"
          />
        );
      },
    },
  ];

  const formattedData = correctionRequests?.map((req) => ({
    id: req._id, // Important for MUI or other tables
    employee: `${req.user?.firstName} ${req.user?.lastName}`,
    inTime: req.inTime ? humanTime(req.inTime) : "-",
    outTime: req.outTime ? humanTime(req.outTime) : "-",
    originalInTime: req.originalInTime ? humanTime(req.originalInTime) : "-",
    originalOutTime: req.originalOutTime ? humanTime(req.originalOutTime) : "-",
    originalBreakStart: req.originalBreaks?.[0]?.startBreak ? humanTime(req.originalBreaks[0].startBreak) : "-",
    originalBreakEnd: req.originalBreaks?.[0]?.endBreak ? humanTime(req.originalBreaks[0].endBreak) : "-",
    correctedBreakStart: req.correctedBreaks?.[0]?.startBreak ? humanTime(req.correctedBreaks[0].startBreak) : "-",
    correctedBreakEnd: req.correctedBreaks?.[0]?.endBreak ? humanTime(req.correctedBreaks[0].endBreak) : "-",
    reason: req.reason,
    status: req.status,
    date: req.createdAt,
  }));

  return (
    <YearWiseTable
      containerClassName="meeting-reports-table book-meetings-table profile-hr-attendance-table"
      useMeetingTableCard={false}
      gridHeight={480}
      loading={isLoading}
      compactToolbar
      tableTitle="Attendance Correction Requests"
      titleDivider
      searchAlignment="left"
      clientPagination
      paginationPageSize={25}
      exportData
      exportButtonVariant="light"
      dateColumn="date"
      data={formattedData ?? []}
      columns={columns}
    />
  );
}
