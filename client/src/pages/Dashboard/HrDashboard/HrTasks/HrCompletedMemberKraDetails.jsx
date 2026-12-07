import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { Chip } from "@mui/material";
import { useLocation, useParams } from "react-router-dom";
import { useSelector } from "react-redux";
import AgTable from "../../../../components/AgTable";
import WidgetSection from "../../../../components/WidgetSection";
import useAxiosPrivate from "../../../../hooks/useAxiosPrivate";

const HrCompletedMemberKraDetails = () => {
  const axios = useAxiosPrivate();
  const location = useLocation();
  const { department } = useParams();
  const storedMember = useSelector((state) => state.performance.selectedMember);
  const member = location.state?.selectedMember || storedMember;
  const selectedDate = location.state?.selectedDate;
  const { data: departments = [], isLoading: loadingDepartments, isError: departmentsError } = useQuery({
    queryKey: ["hrKraKpaDepartments"],
    queryFn: async () => {
      const response = await axios.get("/api/company/get-company-data?field=selectedDepartments");
      return response.data?.selectedDepartments || [];
    },
  });
  const departmentId = departments.find((item) => item?.department?.name === department)?.department?._id;
  const { data: logs = [], isLoading: loadingLogs, isError: logsError } = useQuery({
    queryKey: ["hrKraKpaMemberLogs", departmentId, member?.memberId, selectedDate],
    enabled: !!departmentId && !!member?.memberId,
    queryFn: async () => {
      const response = await axios.get("/api/kra-kpa/daily-log", {
        params: {
          department: departmentId,
          employee: member.memberId,
          ...(selectedDate && { startDate: selectedDate, endDate: selectedDate }),
        },
      });
      return Array.isArray(response.data) ? response.data.filter((log) => log.type === "KRA") : [];
    },
  });
  const columns = useMemo(() => [
    { headerName: "Sr No", valueGetter: (params) => params.node.rowIndex + 1, width: 100 },
    { headerName: "KRA", field: "dayTaskName", flex: 2 },
    { headerName: "Date", field: "date", flex: 1, valueFormatter: (params) => params.value ? new Date(params.value).toLocaleDateString("en-GB", { timeZone: "UTC" }) : "-" },
    { headerName: "Status", field: "status", flex: 1, cellRenderer: (params) => (
      <Chip label={params.value === "Done" ? "Completed" : "Pending"}
        style={params.value === "Done" ? { backgroundColor: "#c6ebdf", color: "#166534" } : { backgroundColor: "#ffecc5", color: "#a16207" }} />
    ) },
  ], []);

  if (departmentsError || logsError) return <p>Unable to load KRA data. Please try again.</p>;
  if (!member?.memberId) return <p>Select a member from the Member Wise KRA overview.</p>;
  if (!loadingDepartments && !departmentId) return <p>Department not found.</p>;
  return (
    <WidgetSection title={`${member.memberName || "Member"} KRA daily logs`} border>
      <AgTable data={logs} columns={columns} loading={loadingDepartments || loadingLogs} search exportData tableHeight={300} />
    </WidgetSection>
  );
};

export default HrCompletedMemberKraDetails;
