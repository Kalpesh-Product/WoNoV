import { useLocation, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import useAxiosPrivate from "../../hooks/useAxiosPrivate";
import YearWiseTable from "../../components/Tables/YearWiseTable";

const HrCommonDocuments = () => {
  const location = useLocation();
  const { department } = useParams();
  const axios = useAxiosPrivate();
  const { departmentId, departmentName, documentType } = location.state ?? {};
  const effectiveType = documentType === "policies" ? "policies" : "sop";
  const { data: departments = [], isLoading: isDepartmentLoading } = useQuery({
    queryKey: ["departmentData"],
    queryFn: async () => {
      const response = await axios.get("/api/departments/get-departments");
      return Array.isArray(response.data) ? response.data : [];
    },
    enabled: !departmentId && Boolean(department),
  });
  const resolvedDepartmentId = departmentId || departments.find(
    (item) => item.name?.toLowerCase() === department?.toLowerCase(),
  )?._id;
  const { data = [], isLoading } = useQuery({
    queryKey: ["departmentDocuments", resolvedDepartmentId, effectiveType],
    queryFn: async () => {
      const response = await axios.get(
        `/api/company/get-department-documents?departmentId=${resolvedDepartmentId}&type=${effectiveType}`,
      );
      return effectiveType === "policies"
        ? response.data.documents?.policyDocuments ?? []
        : response.data.documents?.sopDocuments ?? [];
    },
    enabled: Boolean(resolvedDepartmentId),
  });

  const columns = [
    {
      field: "srNo",
      headerName: "Sr No",
      width: 90,
      sortable: false,
      valueGetter: (params) => params.data?.srNo ?? "",
    },
    {
      field: "name",
      headerName: `${effectiveType === "sop" ? "SOP" : "Policy"} Name`,
      flex: 1,
      cellRenderer: (params) => (
        <a
          className="text-primary underline cursor-pointer"
          href={params.data?.documentLink}
          target="_blank"
          rel="noopener noreferrer"
        >
          {params.value}
        </a>
      ),
    },
    {
      field: "uploadedDate",
      headerName: "Upload Date",
    },
    {
      field: "modifiedDate",
      headerName: "Modified Date",
    },
  ];

  const tableData = data.map((item) => ({
        id: item._id,
        name: item.name,
        documentLink: item.documentLink,
        uploadedDate: item.createdAt,
        modifiedDate: item.updatedAt,
      }));

  return (
    <YearWiseTable
      containerClassName="meeting-reports-table book-meetings-table profile-hr-attendance-table"
      useMeetingTableCard={false}
      gridHeight={480}
      loading={isLoading || isDepartmentLoading}
      compactToolbar
      tableTitle={`${departmentName || department || "Department"} ${effectiveType === "sop" ? "SOP" : "Policy"} Documents`}
      titleDivider
      searchAlignment="left"
      clientPagination
      paginationPageSize={25}
      exportData
      exportButtonVariant="light"
      dateColumn="uploadedDate"
      columns={columns}
      data={tableData}
    />
  );
};

export default HrCommonDocuments;
