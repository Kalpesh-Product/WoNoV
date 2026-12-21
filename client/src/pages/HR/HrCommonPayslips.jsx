import { useQuery } from "@tanstack/react-query";
import useAxiosPrivate from "../../hooks/useAxiosPrivate";
import useAuth from "../../hooks/useAuth";
import YearWiseTable from "../../components/Tables/YearWiseTable";
import { toast } from "sonner";
import humanDate from "../../utils/humanDateForamt";

const HrCommonPayslips = () => {
  const axios = useAxiosPrivate();
  const { auth } = useAuth();

  const { data = [], isLoading } = useQuery({
    queryKey: ["payslips"],
    queryFn: async () => {
      try {
        const response = await axios.get(
          `/api/payslip/get-payslips/${auth?.user?._id}`
        );
        return response.data || [];
      } catch (error) {
        console.warn("Failed to fetch payslips:", error.message);
        return []; // fallback return to avoid crashes
      }
    },
  });

  const payslipColumns = [
    {
      field: "srNo",
      headerName: "Sr No",
      width: 90,
      sortable: false,
      valueGetter: (params) => params.data?.srNo ?? "",
    },
    {
      field: "month",
      headerName: "Month",

      cellRenderer: (params) => (
        <span
          role="button"
          onClick={() => {
            const link = params.data?.payslipLink;
            if (link) {
              window.open(link, "_blank");
            } else {
              toast.error("No payslip link available.");
            }
          }}
          className="text-primary underline text-content cursor-pointer"
        >
          {new Date(params.value).toLocaleDateString("default", {
            month: "long",
            year: "numeric",
          })}
        </span>
      ),
    },
    { field: "basicPay", headerName: "Basic Pay", flex: 1 },
    { field: "hra", headerName: "HRA", flex: 1 },
    {
      field: "createdAt",
      headerName: "Created At",
      flex: 1,
      cellRenderer: (params) => humanDate(params.value),
    },
    {
      field: "updatedAt",
      headerName: "Updated At",
      flex: 1,
      cellRenderer: (params) => humanDate(params.value),
    },
  ];

  const tableData = Array.isArray(data)
    ? data.map((item, index) => ({
        ...item,
        id: item._id || index,
        month: item.month,
        payslipLink: item.payslipLink,
        basicPay: item.earnings?.basicPay,
        hra: item.earnings?.hra,
      }))
    : [];

  return (
    <YearWiseTable
      containerClassName="meeting-reports-table book-meetings-table profile-hr-attendance-table"
      useMeetingTableCard={false}
      gridHeight={480}
      loading={isLoading}
      compactToolbar
      tableTitle="Payslips"
      titleDivider
      searchAlignment="left"
      clientPagination
      paginationPageSize={25}
      exportData
      exportButtonVariant="light"
      dateColumn="month"
      data={tableData}
      columns={payslipColumns}
    />
  );
};

export default HrCommonPayslips;
