import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useDispatch } from "react-redux";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { MdNavigateBefore, MdNavigateNext } from "react-icons/md";
import AgTable from "../../../../components/AgTable";
import NormalBarGraph from "../../../../components/graphs/NormalBarGraph";
import SecondaryButton from "../../../../components/SecondaryButton";
import WidgetSection from "../../../../components/WidgetSection";
import useAxiosPrivate from "../../../../hooks/useAxiosPrivate";
import { setSelectedMember } from "../../../../redux/slices/performanceSlice";
import HrLoadingSkeleton from "../HrLoadingSkeleton";

const dateKey = (date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const HrMemberWiseKraOverview = () => {
  const axios = useAxiosPrivate();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { department } = useParams();
  const [selectedDate, setSelectedDate] = useState(() => {
    const key = location.state?.selectedDate;
    return /^\d{4}-\d{2}-\d{2}$/.test(key || "") ? new Date(`${key}T12:00:00`) : new Date();
  });
  const selectedDateKey = dateKey(selectedDate);
  const dateLabel = selectedDate.toLocaleDateString("en-US", {
    month: "long", day: "2-digit", year: "numeric",
  });

  const { data: departments = [], isLoading: loadingDepartments, isError: departmentsError } = useQuery({
    queryKey: ["hrKraKpaDepartments"],
    queryFn: async () => {
      const response = await axios.get("/api/company/get-company-data?field=selectedDepartments");
      return response.data?.selectedDepartments || [];
    },
  });
  const departmentId = departments.find((item) => item?.department?.name === department)?.department?._id;
  const { data: logs = [], isLoading: loadingLogs, isError: logsError } = useQuery({
    queryKey: ["hrKraKpaDepartmentLogs", departmentId, selectedDateKey],
    enabled: !!departmentId,
    queryFn: async () => {
      const response = await axios.get("/api/kra-kpa/daily-log", {
        params: { department: departmentId, startDate: selectedDateKey, endDate: selectedDateKey },
      });
      return Array.isArray(response.data) ? response.data.filter((log) => log.type === "KRA") : [];
    },
  });

  const rows = useMemo(() => {
    const members = new Map();
    logs.forEach((log) => {
      const id = log.employee?._id;
      if (!id) return;
      if (!members.has(id)) {
        const member = [log.employee.firstName, log.employee.middleName, log.employee.lastName].filter(Boolean).join(" ") || "Unknown";
        members.set(id, { memberId: id, member, completed: 0, pending: 0 });
      }
      if (log.status === "Done") members.get(id).completed += 1;
      if (log.status === "Due") members.get(id).pending += 1;
    });
    return [...members.values()].sort((a, b) => a.member.localeCompare(b.member));
  }, [logs]);
  const completed = rows.reduce((total, row) => total + row.completed, 0);
  const pending = rows.reduce((total, row) => total + row.pending, 0);
  const series = [
    { name: "Completed KRA", data: rows.map((row) => ({ x: row.member, y: row.completed })) },
    { name: "Pending KRA", data: rows.map((row) => ({ x: row.member, y: row.pending })) },
  ];
  const options = {
    chart: { type: "bar", stacked: true, toolbar: { show: false }, fontFamily: "Poppins-Regular" },
    plotOptions: { bar: { horizontal: false, columnWidth: "24%", borderRadius: 3 } },
    dataLabels: { enabled: false },
    xaxis: { title: { text: "Members" } },
    yaxis: { title: { text: "Count" }, min: 0, forceNiceScale: true },
    colors: ["#54C4A7", "#EB5C45"],
    legend: { position: "top" },
  };
  const columns = [
    { headerName: "Sr No", valueGetter: (params) => params.node.rowIndex + 1, width: 100 },
    { headerName: "Member", field: "member", flex: 1, cellRenderer: (params) => (
      <button type="button" className="text-primary hover:underline" onClick={() => {
        const selectedMember = { memberId: params.data.memberId, memberName: params.data.member };
        dispatch(setSelectedMember(selectedMember));
        navigate(`${location.pathname.replace(/\/$/, "")}/daily-KRA`, {
          state: { selectedMember, selectedDate: selectedDateKey },
        });
      }}>{params.value}</button>
    ) },
    { headerName: "Completed KRA", field: "completed", flex: 1 },
    { headerName: "Pending KRA", field: "pending", flex: 1 },
  ];
  const changeDay = (offset) => setSelectedDate((date) => new Date(date.getFullYear(), date.getMonth(), date.getDate() + offset, 12));

  if (departmentsError || logsError) return <p>Unable to load KRA data. Please try again.</p>;
  if (!loadingDepartments && !departmentId) return <p>Department not found.</p>;

  return (
    <div className="flex flex-col gap-4">
      <WidgetSection title={`${department} KRA overview - ${dateLabel}`} border padding
        totalTitle="Total" TitleAmountTotal={completed + pending}
        greenTitle="Completed" TitleAmountGreen={completed} redTitle="Pending" TitleAmountRed={pending}>
        {loadingDepartments || loadingLogs ? <HrLoadingSkeleton variant="chart" /> :
          <NormalBarGraph data={series} options={options} year={false} height={400} />}
        <div className="flex items-center justify-center gap-4 pb-4">
          <SecondaryButton title={<MdNavigateBefore />} handleSubmit={() => changeDay(-1)} />
          <span className="whitespace-nowrap text-center text-sm font-semibold text-primary">{dateLabel}</span>
          <SecondaryButton title={<MdNavigateNext />} handleSubmit={() => changeDay(1)} />
        </div>
      </WidgetSection>
      <WidgetSection title={`${department} member wise KRA - ${dateLabel}`} border>
        <AgTable data={rows} columns={columns} loading={loadingDepartments || loadingLogs} search exportData tableHeight={300} />
      </WidgetSection>
    </div>
  );
};

export default HrMemberWiseKraOverview;
