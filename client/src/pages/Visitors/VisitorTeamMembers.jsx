import YearWiseTable from "../../components/Tables/YearWiseTable";
import { useQuery } from "@tanstack/react-query";
import useAxiosPrivate from "../../hooks/useAxiosPrivate";
import useAuth from "../../hooks/useAuth";

const VisitorTeamMembers = () => {
  const axios = useAxiosPrivate();
  const { auth } = useAuth();
  const { data: teamMembersData = [], isLoading } = useQuery({
    queryKey: ["teamMembers"],
    queryFn: async () => {
      try {
        const response = await axios.get(
          "/api/visitors/fetch-team-members?dept=6798bae6e469e809084e24a4"
        );
        return response.data
          .filter((m) => m._id !== auth.user._id)
          .filter(
            (m) =>
              m.department.includes("Administration") ||
              m.department.includes("Top Management")
          );
      } catch (error) {
        console.error(error);
      }
    },
  });

  const teamMembersColumn = [
    { field: "srNo", headerName: "Sr No", flex: 1 },
    { field: "name", headerName: "Name", flex: 1 },
    { field: "role", headerName: "Role", flex: 1 },
    { field: "email", headerName: "Email", flex: 1 },

  ];

  return (
    <div className="min-w-0 w-full max-w-full p-4">
      <YearWiseTable
        containerClassName="meeting-reports-table book-meetings-table"
        search
        searchAlignment="left"
        tableTitle="Team Members"
        showMeetingUtilityActions
        exportAllColumns
        taskExportDateTimeFormatting
        data={
          isLoading
            ? []
            : teamMembersData.map((task, index) => ({
                srNo: index + 1,
                name: task.name,
                email: task.email,
                role: task.role,
                currentDesk: task.currentDesk,
                location: task.location,
                status: task.status,
              }))
        }
        columns={teamMembersColumn}
        loading={isLoading}
        rowHeight={46}
      />
    </div>
  );
};

export default VisitorTeamMembers;
