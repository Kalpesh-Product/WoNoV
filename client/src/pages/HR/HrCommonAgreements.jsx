import useAxiosPrivate from "../../hooks/useAxiosPrivate";
import { useQuery } from "@tanstack/react-query";
import YearWiseTable from "../../components/Tables/YearWiseTable";
import StatusChip from "../../components/StatusChip";
import useAuth from "../../hooks/useAuth";

const HrCommonAgreements = () => {
  const axios = useAxiosPrivate();
  const { auth } = useAuth();
  const name = `${auth.user?.firstName} ${auth.user?.lastName}`;

  const { data: agreements = [], isLoading } = useQuery({
    queryKey: ["agreements"],
    queryFn: async () => {
      const response = await axios.get(
        `/api/agreement/all-agreements/${auth.user?._id}`
      );
      return response.data;
    },
  });


  const agreementColumn = [
    {
      headerName: "Sr No",
      field: "srNo",
      width: 90,
      sortable: false,
      valueGetter: (params) => params.data?.srNo ?? "",
    },
    {
      field: "name",
      headerName: "Agreement Type",
      flex: 1,
      cellRenderer: (params) => (
        <span
          onClick={() => window.open(params.data.url, "_blank")}
          className="text-primary underline hover:underline cursor-pointer"
        >
          {params.value}
        </span>
      ),
    },

    {
      field: "isActive",
      headerName: "Status",
      width: 150,
      pinned: "right",
      lockPinned: true,
      cellRenderer: (params) => {
        const status = params.value ? "Active" : "Inactive";
        return <StatusChip status={status} />;
      },
    },
    
  ];

  return (
    <YearWiseTable
      containerClassName="meeting-reports-table book-meetings-table profile-hr-attendance-table"
      useMeetingTableCard={false}
      gridHeight={480}
      loading={isLoading}
      compactToolbar
      tableTitle={`${name}'s Agreement List`}
      titleDivider
      searchAlignment="left"
      clientPagination
      paginationPageSize={25}
      exportData
      exportButtonVariant="light"
      dateColumn="createdAt"
      data={agreements}
      columns={agreementColumn}
    />
  );
};

export default HrCommonAgreements;
