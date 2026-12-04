import { useQuery } from "@tanstack/react-query";
import AgTable from "../../../components/AgTable";
import WidgetSection from "../../../components/WidgetSection";
import useAxiosPrivate from "../../../hooks/useAxiosPrivate";
import { useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { setSelectedDepartment } from "../../../redux/slices/performanceSlice";
import { useTopDepartment } from "../../../hooks/useTopDepartment";
import useAuth from "../../../hooks/useAuth";
import PageFrame from "../../../components/Pages/PageFrame";
import { Popover, Skeleton } from "@mui/material";
import { useMemo, useState } from "react";
import dayjs from "dayjs";
import { DateRangePicker } from "react-date-range";
import { MdCalendarToday } from "react-icons/md";
import "react-date-range/dist/styles.css";
import "react-date-range/dist/theme/default.css";

const toDepartmentRows = (value) => {
  if (Array.isArray(value)) return value;
  if (Array.isArray(value?.data)) return value.data;
  if (Array.isArray(value?.departments)) return value.departments;
  return [];
};

const DepartmentTasks = () => {
  const axios = useAxiosPrivate();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { auth } = useAuth();
  const currentDepartmentId = auth.user?.departments?.[0]?._id;
  const currentDepartment = auth.user?.departments?.[0]?.name;
  const [selectedMonth, setSelectedMonth] = useState(dayjs().format("YYYY-MM"));
  const [dateRange, setDateRange] = useState([
    {
      startDate: dayjs().startOf("month").toDate(),
      endDate: dayjs().endOf("month").toDate(),
      key: "selection",
    },
  ]);
  const [anchorEl, setAnchorEl] = useState(null);
  const openCalendar = Boolean(anchorEl);

  const handleOpenCalendar = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleCloseCalendar = () => {
    setAnchorEl(null);
  };

  const handleDateRangeChange = (item) => {
    const selectedDate = dayjs(item.selection.startDate || new Date());
    const startDate = selectedDate.startOf("month").toDate();
    const endDate = selectedDate.endOf("month").toDate();

    setDateRange([
      {
        startDate,
        endDate,
        key: "selection",
      },
    ]);
    setSelectedMonth(dayjs(startDate).format("YYYY-MM"));
  };

  useTopDepartment({
    additionalTopUserIds: ["6961fcd737afa664ab215d10"], // Kiran
    onNotTop: () => {
      dispatch(setSelectedDepartment(currentDepartmentId));
      navigate(`/app/tasks/department-tasks/${currentDepartment}`);
    },
  });

  const fetchDepartments = async () => {
    try {
      const response = await axios.get("/api/tasks/get-depts-tasks", {
        params: { month: selectedMonth },
      });
      return toDepartmentRows(response.data);
    } catch (error) {
      console.error("Error fetching data:", error);
      return [];
    }
  };
  const { data: fetchedDepartments, isPending: departmentLoading } = useQuery({
    queryKey: ["fetchedDepartmentsTasks", selectedMonth],
    queryFn: fetchDepartments,
  });

  const departmentRows = useMemo(
    () => toDepartmentRows(fetchedDepartments),
    [fetchedDepartments],
  );

  const taskSummary = useMemo(
    () =>
      departmentRows.reduce(
        (summary, item) => ({
          total: summary.total + (Number(item?.totalTasks) || 0),
          pending: summary.pending + (Number(item?.pendingTasks) || 0),
          completed: summary.completed + (Number(item?.completedTasks) || 0),
        }),
        { total: 0, pending: 0, completed: 0 },
      ),
    [departmentRows],
  );

  const departmentColumns = [
    { headerName: "Sr No", field: "srNo", width: 100 },
    {
      headerName: "Department",
      field: "department",
      cellRenderer: (params) => {
        return (
          <span
            role="button"
            onClick={() => {
              dispatch(setSelectedDepartment(params.data.mongoId));
              navigate(`${params.value}`);
            }}
            className="text-primary font-pregular hover:underline cursor-pointer"
          >
            {params.value}
          </span>
        );
      },
    },
    { headerName: "Total Current Month's Tasks", field: "totalTasks", flex: 1 },
    { headerName: "Pending Tasks", field: "pendingTasks" },
    { headerName: "Completed Tasks", field: "completedTasks" },
  ];

  return (
    <div className="flex flex-col gap-4">
      <PageFrame>
        <WidgetSection layout={1} padding>
          {departmentLoading ? (
            <div className="space-y-4 py-3">
              <Skeleton variant="text" width="40%" height={36} />
              <Skeleton variant="rounded" height={38} />
              {Array.from({ length: 6 }).map((_, index) => (
                <Skeleton key={index} variant="rounded" height={42} />
              ))}
            </div>
          ) : (
            <>
              {/* ✅ Header */}
              <div className="w-full pb-3">
                {/* Heading */}
                <div className="flex justify-between items-center gap-3 flex-wrap">
                  <span className="text-title text-primary font-pmedium uppercase">
                    ACTIVE DEPARTMENT WISE TASKS
                  </span>
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <div className="flex gap-1 justify-center items-center uppercase bg-[#dbe4ff] text-sm text-[#274784] font-pmedium px-3 py-1.5 rounded-lg border border-[#aec6fb]">
                      <div>Total :</div>
                      <div>{taskSummary.total}</div>
                    </div>
                    <div className="flex gap-1 justify-center items-center uppercase bg-[#d8f0df] text-sm text-[#16784d] font-pmedium px-3 py-1.5 rounded-lg border border-[#a9ddba]">
                      <div>Completed :</div>
                      <div>{taskSummary.completed}</div>
                    </div>
                    <div className="flex gap-1 justify-center items-center uppercase bg-[#fce8e3] text-sm text-[#d96b4f] font-pmedium px-3 py-1.5 rounded-lg border border-[#f3b7a8]">
                      <div>Pending :</div>
                      <div>{taskSummary.pending}</div>
                    </div>
                  </div>
                </div>

                {/* Calendar (Below Heading) */}
                <div className="flex justify-center mt-5">
                  <div className="flex items-center gap-2">
                    <div className="px-6 py-1 rounded-md border-primary border-[1px]">
                      <span className="text-gray-600 text-content font-pregular">
                        {dayjs(dateRange[0]?.startDate).format("DD MMM YYYY")}
                      </span>
                    </div>
                    <div className="px-6 py-1 rounded-md border-primary border-[1px]">
                      <span className="text-gray-600 text-content font-pregular">
                        {dayjs(dateRange[0]?.endDate).format("DD MMM YYYY")}
                      </span>
                    </div>
                    <div
                      className="p-2 rounded-md bg-primary text-white cursor-pointer hover:bg-[#1E3D55]"
                      onClick={handleOpenCalendar}
                    >
                      <MdCalendarToday size={19} />
                    </div>
                  </div>
                </div>
              </div>

              <AgTable
                showDateControls={false}
                data={departmentRows.map((item, index) => ({
                  srNo: index + 1,
                  mongoId: item.department?._id,
                  department: item.department?.name,
                  totalTasks: item.totalTasks,
                  pendingTasks: item.pendingTasks,
                  completedTasks: item.completedTasks,
                }))}
                columns={departmentColumns}
                tableTitle="ACTIVE DEPARTMENT WISE TASKS"
                search={false}
                hideTitle
                hideFilter
                loading={departmentLoading}
              />
            </>
          )}
        </WidgetSection>
        <Popover
          open={openCalendar}
          anchorEl={anchorEl}
          onClose={handleCloseCalendar}
          anchorOrigin={{
            vertical: "bottom",
            horizontal: "left",
          }}
        >
          <DateRangePicker
            ranges={dateRange}
            onChange={handleDateRangeChange}
            moveRangeOnFirstSelection={false}
          />
        </Popover>
      </PageFrame>
    </div>
  );
};

export default DepartmentTasks;
