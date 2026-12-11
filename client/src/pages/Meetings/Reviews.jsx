import React, { useEffect, useMemo, useState } from "react";
import { IconButton } from "@mui/material";
import { FileDownloadOutlined } from "@mui/icons-material";
import { motion } from "motion/react";
import AgTable from "../../components/AgTable";
import MuiModal from "../../components/MuiModal";
import TextField from "@mui/material/TextField";
import { keepPreviousData, useMutation, useQuery } from "@tanstack/react-query";
import useAxiosPrivate from "../../hooks/useAxiosPrivate";
import { Controller, useForm } from "react-hook-form";
import useAuth from "../../hooks/useAuth";
import { toast } from "sonner";
import { queryClient } from "../../main";
import humanDate from "../../utils/humanDateForamt";
import PageFrame from "../../components/Pages/PageFrame";
import { noOnlyWhitespace } from "../../utils/validators";
import ThreeDotMenu from "../../components/ThreeDotMenu";
import DetalisFormatted from "../../components/DetalisFormatted";
import { IoIosStar, IoMdClose } from "react-icons/io";
import {
  MdHistory,
  MdOutlineEventNote,
  MdOutlineRemoveRedEye,
} from "react-icons/md";
import { LuRotateCcw, LuSend } from "react-icons/lu";
import ClientMeetingHistory from "./ClientMeetingHistory";
import { toUtcDayBoundary } from "../../utils/dateRange";
import PrimaryButton from "../../components/PrimaryButton";
import { PERMISSIONS } from "../../constants/permissions";
import { useLocation, useNavigate } from "react-router-dom";
import dayjs from "dayjs";
import utc from "dayjs/plugin/utc";
import { DateRangePicker } from "react-date-range";
import { Popover } from "@mui/material";
import { MdCalendarToday } from "react-icons/md";
import "react-date-range/dist/styles.css";
import "react-date-range/dist/theme/default.css";
import {
  DEFAULT_PAGE_SIZE,
  PAGE_SIZE_OPTIONS,
} from "../../constants/pagination";
import { FormLayout, FormSection } from "../../components/Forms/FormLayout";
import SummaryCards, {
  SUMMARY_CARD_ICONS,
} from "../../components/SummaryCards";

const reviewDetailRowsClass =
  "[&>div>span>span:first-child]:!w-[48%] [&>div>span>span:first-child]:shrink-0 [&>div>span>span:last-child]:!pl-5";

dayjs.extend(utc);

const Reviews = ({
  basePath = "/app/meetings",
  ignoreTabPermissions = false,
}) => {
  const axios = useAxiosPrivate();
  const navigate = useNavigate();
  const location = useLocation();
  const { auth } = useAuth();
  // const [activeTab, setActiveTab] = useState("clientCredit");
  const [openModal, setOpenModal] = useState(false);
  const [modalType, setModalType] = useState("creditView");
  const [selectedData, setSelectedData] = useState({});
  const [creditEdits, setCreditEdits] = useState({});
  const [dateRange, setDateRange] = useState([
    {
      startDate: dayjs().startOf("month").toDate(),
      endDate: dayjs().endOf("month").toDate(),
      key: "selection",
    },
  ]);
  const [anchorEl, setAnchorEl] = useState(null);
  const [creditPagination, setCreditPagination] = useState({
    page: 1,
    limit: DEFAULT_PAGE_SIZE,
    total: 0,
  });
  const [creditSearch, setCreditSearch] = useState("");
  const [debouncedCreditSearch, setDebouncedCreditSearch] = useState("");

  useEffect(() => {
    const timeoutId = setTimeout(
      () => setDebouncedCreditSearch(creditSearch.trim()),
      400,
    );
    return () => clearTimeout(timeoutId);
  }, [creditSearch]);

  const handleCreditSearchChange = (value) => {
    setCreditSearch(value);
    setCreditPagination((current) => ({ ...current, page: 1 }));
  };
  const openCalendar = Boolean(anchorEl);

  const handleOpenCalendar = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleCloseCalendar = () => {
    setAnchorEl(null);
  };
  const handleCreditDateRangeChange = (item) => {
    setDateRange([item.selection]);
    setCreditPagination((current) => ({ ...current, page: 1 }));
  };

  const userPermissions = useMemo(
    () => auth?.user?.permissions?.permissions || [],
    [auth?.user?.permissions?.permissions],
  );

  const tabItems = useMemo(
    () => [
      {
        key: "clientCredit",
        label: "Client Credits",
        path: `${basePath}/client-credit`,
        permission: PERMISSIONS.MEETINGS_CLIENT_CREDIT.value,
      },
      {
        key: "clientReview",
        label: "Client Reviews",
        path: `${basePath}/client-review`,
        permission: PERMISSIONS.MEETINGS_CLIENT_REVIEW.value,
      },
    ],
    [basePath],
  );

  const visibleTabs = useMemo(
    () =>
      tabItems.filter(
        (tab) =>
          ignoreTabPermissions || userPermissions.includes(tab.permission),
      ),
    [ignoreTabPermissions, tabItems, userPermissions],
  );

  const activeTabIndex = Math.max(
    visibleTabs.findIndex((tab) => tab.path === location.pathname),
    0,
  );

  const activeTabKey = visibleTabs[activeTabIndex]?.key || null;

  useEffect(() => {
    if (visibleTabs.length === 0) return;

    const isPathAllowed = visibleTabs.some(
      (tab) => tab.path === location.pathname,
    );
    if (!isPathAllowed) {
      navigate(visibleTabs[0].path, { replace: true });
    }
  }, [location.pathname, navigate, visibleTabs]);

  const {
    handleSubmit,
    control,
    reset,
    formState: { errors },
  } = useForm({
    mode: "onChange",
    defaultValues: {
      reply: "",
      monthlyCredit: "",
      consumedCredit: "",
    },
  });

  const handleOpenModal = (data, type) => {
    setSelectedData(data || {});
    setModalType(type);
    setOpenModal(true);

    if (type === "reviewReply") {
      reset({
        reply: data?.replyText || "",
        monthlyCredit: "",
        consumedCredit: "",
      });
      return;
    }

    if (type === "creditEdit") {
      reset({
        reply: "",
        monthlyCredit: data?.monthlyCredit || "",
        consumedCredit: data?.consumedCredit || "",
      });
      return;
    }

    reset({ reply: "", monthlyCredit: "", consumedCredit: "" });
  };

  const handleCloseModal = () => {
    setOpenModal(false);
    setSelectedData({});
    setModalType("reviewView");
    reset({ reply: "", monthlyCredit: "", consumedCredit: "" });
  };

  const { data: reviews = [], isLoading: isReviewsLoading } = useQuery({
    queryKey: ["reviews"],
    queryFn: async () => {
      const response = await axios.get("/api/meetings/get-reviews");
      return response.data;
    },
    enabled: activeTabKey === "clientReview",
  });

  const { data: clientsData = [], isLoading: isClientsLoading } = useQuery({
    queryKey: [
      "co-working-clients",
      "client-credit",
      creditPagination.page,
      creditPagination.limit,
      debouncedCreditSearch,
    ],
    placeholderData: keepPreviousData,
    queryFn: async () => {
      const response = await axios.get("/api/sales/co-working-clients", {
        params: {
          active: true,
          page: creditPagination.page,
          limit: creditPagination.limit,
          search: debouncedCreditSearch || undefined,
        },
      });
      const responsePagination = response.data.pagination;

      setCreditPagination((current) => ({
        page: Number(responsePagination?.page) || current.page,
        limit: Number(responsePagination?.limit) || current.limit,
        total: Number(responsePagination?.total) || 0,
      }));

      return response.data.data || [];
    },
    enabled: activeTabKey === "clientCredit",
  });

  const { data: meetingsData = [] } = useQuery({
    queryKey: ["meetings", "client-credit"],
    queryFn: async () => {
      const response = await axios.get("/api/meetings/get-meetings");
      return response.data;
    },
    enabled: activeTabKey === "clientCredit",
  });

  const { mutate: replyReview, isPending: isReplyReviewPending } = useMutation({
    mutationFn: async (data) => {
      const response = await axios.post("/api/meetings/create-reply", {
        reviewId: selectedData.id,
        reply: data.reply,
        replierEmail: auth.user.email,
        replierName: auth.user.firstName,
      });
      return response.data;
    },
    onSuccess: function (data) {
      toast.success(data.message);
      handleCloseModal();
      queryClient.invalidateQueries(["reviews"]);
    },
    onError: function (error) {
      toast.error(error?.response?.data?.message || error.message);
    },
  });

  const submitCreditEdit = (formValues) => {
    const monthlyCredit = Number(formValues.monthlyCredit);
    const consumedCredit = Number(formValues.consumedCredit);

    if (consumedCredit > monthlyCredit) {
      toast.error("Consumed credit cannot be greater than monthly credit");
      return;
    }

    setCreditEdits((prev) => ({
      ...prev,
      [selectedData.clientId]: { monthlyCredit, consumedCredit },
    }));

    toast.success("Client credit updated in UI");
    handleCloseModal();
  };

  const reviewColumns = [
    { field: "srno", headerName: "Sr No" },
    { field: "nameofreview", headerName: "User", flex: 1 },
    { field: "date", headerName: "Date" },
    {
      field: "rate",
      headerName: "Rating",
      cellRenderer: (params) => (
        <div>
          ⭐{" "}
          {typeof params.value === "number"
            ? params.value.toFixed(2)
            : params.value}{" "}
          <small>Out of 5</small>
        </div>
      ),
    },
    {
      field: "Reviews",
      headerName: "Review",
      flex: 2,
      cellStyle: {
        whiteSpace: "nowrap",
        overflow: "hidden",
        textOverflow: "ellipsis",
      },
      tooltipField: "Reviews",
    },
    {
      field: "action",
      headerName: "Actions",
      flex: 1,
      cellRenderer: (params) => (
        <div className="flex gap-2 items-center">
          <div
            onClick={() => handleOpenModal(params.data, "reviewView")}
            className="hover:bg-gray-200 cursor-pointer p-2 rounded-full transition-all"
          >
            <span className="text-subtitle">
              <MdOutlineRemoveRedEye />
            </span>
          </div>

          <ThreeDotMenu
            rowId={params.data.id}
            menuItems={[
              {
                label: !params.data.replyText ? "Reply to Review" : "Replied",
                onClick: () => handleOpenModal(params.data, "reviewReply"),
                disabled: !!params.data.replyText,
              },
            ]}
          />
        </div>
      ),
    },
  ];
  const formatExportDate = (date = new Date()) =>
    new Intl.DateTimeFormat("en-IN", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false,
    }).format(date);

  const buildClientCreditExportRows = (rows, exportDate) =>
    rows.map((row) => ({
      "Export Date": exportDate,
      "Sr No": row.srNo,
      "Client Name": row.clientName,
      Month: row.monthLabel,
      "Monthly Credit": row.monthlyCredit,
      "Consumed Credit": row.consumedCredit,
      "Remaining Credit": row.remainingCredit,
      "Credits Paid": row.creditsPaid,
    }));

  const buildClientReviewExportRows = (rows, exportDate) =>
    rows.map((row) => ({
      "Export Date": exportDate,
      "Sr No": row.srno,
      User: row.nameofreview,
      Date: row.date,
      Rating: row.rate,
      Review: row.Reviews,
    }));

  const downloadCsvExport = (exportRows, fileName, successMessage) => {
    const headers = Object.keys(exportRows[0]);
    const csvContent = [
      headers.join(","),
      ...exportRows.map((row) =>
        headers
          .map((header) => `"${String(row[header] ?? "").replace(/"/g, '""')}"`)
          .join(","),
      ),
    ].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const downloadLink = document.createElement("a");

    downloadLink.href = URL.createObjectURL(blob);
    downloadLink.download = fileName;
    document.body.appendChild(downloadLink);
    downloadLink.click();
    document.body.removeChild(downloadLink);
    URL.revokeObjectURL(downloadLink.href);

    toast.success(successMessage);
    return true;
  };

  const clientReviewRows = useMemo(
    () =>
      reviews.map((review, index) => {
        const replyText =
          typeof review.reply === "string"
            ? review.reply
            : review.reply?.text || "";

        return {
          id: review._id,
          srno: index + 1,
          nameofreview: review.reviewerName,
          date: humanDate(review.createdAt),
          rate: review.rate,
          Reviews: review.review,
          replyText,
          action: replyText ? "Replied" : "Reply Review",
        };
      }),
    [reviews],
  );

  const exportClientReviews = () => {
    if (!clientReviewRows.length) {
      toast.error("No client review data available to export");
      return false;
    }

    const exportDate = formatExportDate();
    const fileDate = exportDate.replace(/[/:,\s]/g, "-");

    return downloadCsvExport(
      buildClientReviewExportRows(clientReviewRows, exportDate),
      `client-review-export-${fileDate}.csv`,
      "Client reviews exported successfully",
    );
  };

  const exportClientCredits = (rows = clientCreditRows) => {
    if (!rows.length) {
      toast.error("No client credit data available to export");
      return false;
    }

    const exportDate = formatExportDate();
    const exportRows = buildClientCreditExportRows(rows, exportDate);
    const fileDate = exportDate.replace(/[/:,\s]/g, "-");

    return downloadCsvExport(
      exportRows,
      `client-credit-export-${fileDate}.csv`,
      "Client credit exported successfully",
    );
  };

  const clientCreditRows = useMemo(() => {
    const { startDate, endDate } = dateRange[0] || {};
    if (!startDate || !endDate || !clientsData.length) return [];

    const startMonth = dayjs(startDate).startOf("month");
    const endMonth = dayjs(endDate).startOf("month");
    const today = dayjs();
    const meetingCreditsByClientMonth = meetingsData.reduce((acc, meeting) => {
      const isInternalMeeting =
        String(meeting?.meetingType || "")
          .trim()
          .toLowerCase() === "internal";
      const isCancelledMeeting =
        String(meeting?.meetingStatus || "")
          .trim()
          .toLowerCase() === "cancelled";
      const meetingClientId = meeting?.clientId;
      const meetingMonthDate =
        meeting?.date || meeting?.startDate || meeting?.startTime;

      if (
        !isInternalMeeting ||
        isCancelledMeeting ||
        !meetingClientId ||
        !meetingMonthDate
      ) {
        return acc;
      }

      const monthKey = dayjs(meetingMonthDate).format("YYYY-MM");
      const clientMonthKey = `${meetingClientId}__${monthKey}`;

      const bookingSummary = acc[clientMonthKey] ??= { bookedCredits: 0, creditsPaid: 0 };
      bookingSummary.bookedCredits += Number(meeting.creditsUsed || 0);

      for (const { monthStart, credits } of meeting.paidCreditMonths ?? []) {
        const key = `${meetingClientId}__${dayjs(monthStart).utc().format("YYYY-MM")}`;
        const paidSummary = acc[key] ??= { bookedCredits: 0, creditsPaid: 0 };
        paidSummary.creditsPaid += Number(credits || 0);
      }

      return acc;
    }, {});

    // Generate all months in selected range
    const monthsArray = [];
    let tempMonth = startMonth;
    while (
      tempMonth.isBefore(endMonth) ||
      tempMonth.isSame(endMonth, "month")
    ) {
      monthsArray.push(tempMonth);
      tempMonth = tempMonth.add(1, "month");
    }

    const rows = clientsData.flatMap((client) => {
      const clientId = client?._id;
      const clientName = client?.clientName || "-";
      const totalMonthlyCredit = Number(client?.totalMeetingCredits || 0);

      return monthsArray.map((month) => {
        const monthLabel = month.format("MMM YYYY");
        const monthId = month.format("YYYY-MM");
        const clientMonthKey = `${clientId}__${monthId}`;
        const bookingSummary = meetingCreditsByClientMonth[clientMonthKey];
        const historyEntry = client?.meetingCreditBalanceHistory?.find((h) =>
          dayjs(h.monthStartDate).utc().format("YYYY-MM") === monthId,
        );
        const bookedConsumed = Number(bookingSummary?.bookedCredits || 0);
        const creditsPaid = bookingSummary?.creditsPaid ?? 0;
        const consumed = Number(historyEntry?.consumedCredit ?? (
          month.isSame(today, "month") || month.isAfter(today, "month") ? bookedConsumed : 0
        ));
        const remaining = totalMonthlyCredit - consumed;

        return {
          id: `${clientId}-${monthId}`,
          clientId,
          clientName,
          monthLabel,
          monthlyCredit: totalMonthlyCredit.toFixed(2),
          consumedCredit: consumed.toFixed(2),
          remainingCredit: remaining.toFixed(2),
          creditsPaid: creditsPaid.toFixed(2),
          monthDate: month.toDate(),
        };
      });
    });

    return rows
      .sort((a, b) => {
        if (a.clientName !== b.clientName)
          return a.clientName.localeCompare(b.clientName);
        return a.monthDate.getTime() - b.monthDate.getTime();
      })
      .map((row, index) => ({
        ...row,
        srNo: (creditPagination.page - 1) * creditPagination.limit + index + 1,
      }));
  }, [
    clientsData,
    creditPagination.limit,
    creditPagination.page,
    dateRange,
    meetingsData,
  ]);

  const clientCreditSummary = useMemo(
    () =>
      clientCreditRows.reduce(
        (totals, row) => ({
          monthly: totals.monthly + Number(row.monthlyCredit || 0),
          consumed: totals.consumed + Number(row.consumedCredit || 0),
          remaining: totals.remaining + Number(row.remainingCredit || 0),
          paid: totals.paid + Number(row.creditsPaid || 0),
        }),
        { monthly: 0, consumed: 0, remaining: 0, paid: 0 },
      ),
    [clientCreditRows],
  );

  const historyParams = new URLSearchParams(location.search);
  const historyClientId = historyParams.get("historyClient");
  const openMeetingHistory = ({ clientId, clientName }) => {
    const params = new URLSearchParams(location.search);
    params.set("historyClient", clientId);
    params.set("historyName", clientName);
    params.set("historyStart", toUtcDayBoundary(dateRange[0].startDate));
    params.set("historyEnd", toUtcDayBoundary(dateRange[0].endDate, true));
    navigate({ search: params.toString() }, { state: { fromClientCredits: true } });
  };

  const closeMeetingHistory = () => {
    if (location.state?.fromClientCredits) {
      navigate(-1);
      return;
    }
    for (const param of ["historyClient", "historyName", "historyStart", "historyEnd", "historyMonth"]) {
      historyParams.delete(param);
    }
    navigate({ search: historyParams.toString() }, { replace: true });
  };

  const clientCreditColumns = [
    { field: "srNo", headerName: "Sr No", width: 90 },
    { field: "clientName", headerName: "Client Name", flex: 1 },
    { field: "monthlyCredit", headerName: "Monthly Credit", flex: 1 },
    { field: "consumedCredit", headerName: "Consumed Credit", flex: 1 },
    { field: "remainingCredit", headerName: "Remaining Credit", flex: 1 },
    { field: "creditsPaid", headerName: "Credits Paid", flex: 1 },
    {
      field: "action",
      headerName: "Action",
      flex: 1,
      cellRenderer: (params) => (
        <div className="flex gap-2 items-center">
          <div
            onClick={() => handleOpenModal(params.data, "creditView")}
            className="hover:bg-gray-200 cursor-pointer p-2 rounded-full transition-all"
          >
            <span className="text-subtitle">
              <MdOutlineRemoveRedEye />
            </span>
          </div>

          <button
            type="button"
            aria-label="View history"
            title="View history"
            onClick={() => openMeetingHistory(params.data)}
            className="hover:bg-gray-200 p-2 rounded-full text-subtitle"
          >
            <MdHistory />
          </button>
        </div>
      ),
    },
  ];

  const averageRatings =
    reviews.length > 0
      ? (
          reviews.reduce((acc, curr) => acc + curr.rate, 0) / reviews.length
        ).toFixed(2)
      : "0.00";

  if (activeTabKey === "clientCredit" && historyClientId) {
    return (
      <div className="p-4">
        <ClientMeetingHistory
          key={historyClientId}
          clientId={historyClientId}
          startDate={historyParams.get("historyStart")}
          endDate={historyParams.get("historyEnd")}
          onBack={closeMeetingHistory}
        />
      </div>
    );
  }

  return (
    <div className="p-4">
      <PageFrame className="space-y-4 !border-0 !p-0">
      {visibleTabs.length > 0 && (
        <div className="flex items-center gap-0 overflow-hidden rounded-2xl border-0 bg-white p-[6px] shadow-[0_2px_8px_rgba(16,24,40,0.08)]">
          {visibleTabs.map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => navigate(tab.path)}
              className={`relative flex min-h-10 min-w-0 flex-1 items-center justify-center rounded-2xl px-[18px] py-[11px] text-sm font-medium transition-colors ${
                location.pathname === tab.path
                  ? "text-white"
                  : "text-[#0A2472] hover:bg-[#f2f5fb] hover:text-black"
              }`}
            >
              {location.pathname === tab.path && (
                <motion.span
                  layoutId="tabLayoutActivePill"
                  transition={{ type: "spring", stiffness: 380, damping: 32 }}
                  className="absolute inset-0 rounded-2xl bg-[#0A2472]"
                />
              )}
              <span className="relative z-10 truncate font-pregular">
                {tab.label}
              </span>
            </button>
          ))}
        </div>
      )}

      <div className="py-4">
        {activeTabKey === "clientReview" ? (
          <>
            <SummaryCards
              columns={2}
              cards={[
                {
                  label: "Total Reviews",
                  value: reviews.length,
                  color: "#0A2472",
                  iconBackground: "#EFF6FF",
                  icon: SUMMARY_CARD_ICONS.CalendarMonthOutlined,
                },
                {
                  label: "Average Rating",
                  value: `${averageRatings} ⭐`,
                  color: "#0A2472",
                  iconBackground: "#EFF6FF",
                  icon: IoIosStar,
                },
              ]}
            />

            <div className="pt-8">
              <div>
                <AgTable
                  containerClassName="meeting-table-title-toolbar client-credit-review-table"
                  tableTitle="Client Reviews"
                  exportAction={
                    <IconButton
                      aria-label="Export client reviews"
                      title="Export"
                      onClick={exportClientReviews}
                      sx={{
                        width: 36,
                        height: 36,
                        border: "1px solid #e2e8f0",
                        borderRadius: "12px",
                        bgcolor: "#fff",
                        color: "#0f172a",
                        boxShadow: "0 1px 3px rgba(15, 23, 42, 0.08)",
                        "&:hover": { bgcolor: "#f8fafc" },
                      }}
                    >
                      <FileDownloadOutlined />
                    </IconButton>
                  }
                  search={true}
                  hideHeaderDivider
                  searchColumn={"nameofreview"}
                  data={clientReviewRows}
                  columns={reviewColumns}
                  loading={isReviewsLoading}
                />
              </div>
            </div>
          </>
        ) : activeTabKey === "clientCredit" ? (
          <div className="space-y-8">
            <SummaryCards
              columns={4}
              cards={[
                {
                  label: "Total Monthly Credit",
                  value: clientCreditSummary.monthly.toFixed(2),
                  color: "#0A2472",
                  iconBackground: "#EFF6FF",
                  icon: SUMMARY_CARD_ICONS.CalendarMonthOutlined,
                },
                {
                  label: "Total Consumed Credit",
                  value: clientCreditSummary.consumed.toFixed(2),
                  color: "#0A2472",
                  iconBackground: "#EFF6FF",
                  icon: SUMMARY_CARD_ICONS.AccessTimeOutlined,
                },
                {
                  label: "Total Remaining Credit",
                  value: clientCreditSummary.remaining.toFixed(2),
                  color: "#0A2472",
                  iconBackground: "#EFF6FF",
                  icon: SUMMARY_CARD_ICONS.EventAvailableOutlined,
                },
                {
                  label: "Total Credit Paid",
                  value: clientCreditSummary.paid.toFixed(2),
                  color: "#0A2472",
                  iconBackground: "#EFF6FF",
                  icon: SUMMARY_CARD_ICONS.CheckCircleOutline,
                },
              ]}
            />
              <div>
                <AgTable
                  containerClassName="meeting-table-title-toolbar client-credit-review-table"
                  tableTitle="Client Credits"
                toolbarDateControls={
                  <>
                    <div className="flex justify-center">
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
                                        <div className="p-2 rounded-md bg-primary text-white cursor-pointer hover:bg-[#1E3D55]" onClick={handleOpenCalendar}>
                                          <MdCalendarToday size={19} />
                                        </div>
                                      </div>
                                    </div>
                    <Popover open={openCalendar} anchorEl={anchorEl} onClose={handleCloseCalendar} anchorOrigin={{
                      vertical: "bottom",
                      horizontal: "left"
                    }}>
                                    <DateRangePicker ranges={dateRange} onChange={handleCreditDateRangeChange} moveRangeOnFirstSelection={false} />
                                  </Popover>
                  </>
                }
                exportAction={
                  <IconButton
                    aria-label="Export client credits"
                    title="Export"
                    onClick={() => exportClientCredits()}
                    sx={{
                      width: 36,
                      height: 36,
                      border: "1px solid #e2e8f0",
                      borderRadius: "12px",
                      bgcolor: "#fff",
                      color: "#0f172a",
                      boxShadow: "0 1px 3px rgba(15, 23, 42, 0.08)",
                      "&:hover": { bgcolor: "#f8fafc" },
                    }}
                  >
                    <FileDownloadOutlined />
                  </IconButton>
                }
                showDateControls={false}
                search={true}
                hideHeaderDivider
                searchColumn={"clientName"}
                data={clientCreditRows}
                columns={clientCreditColumns}
                loading={isClientsLoading}
                hideTitle={false}
                serverPagination
                pageSizeOptions={PAGE_SIZE_OPTIONS}
                paginationPageSize={creditPagination.limit}
                paginationPage={creditPagination.page}
                paginationTotal={creditPagination.total}
                onPaginationPageChange={(page) =>
                  setCreditPagination((current) => ({ ...current, page }))
                }
                onPaginationPageSizeChange={(limit) =>
                  setCreditPagination((current) =>
                    current.limit === limit
                      ? current
                      : { ...current, page: 1, limit },
                  )
                }
                serverSearch
                searchValue={creditSearch}
                onSearchChange={handleCreditSearchChange}
                />
              </div>
          </div>
        ) : null}
      </div>
      </PageFrame>

      <MuiModal
        open={openModal}
        onClose={handleCloseModal}
        hideHeader={["reviewView", "reviewReply", "creditView"].includes(
          modalType,
        )}
        widthClass={
          ["reviewView", "creditView"].includes(modalType)
            ? "w-[min(94vw,650px)]"
            : modalType === "reviewReply"
              ? "w-[min(94vw,780px)]"
              : "w-2/5"
        }
        contentClassName={
          ["reviewView", "creditView"].includes(modalType)
            ? "flex min-h-0 flex-auto flex-col overflow-hidden p-0"
            : "p-4 overflow-y-auto"
        }
        title={
          modalType === "reviewReply"
            ? "Reply to Review"
            : modalType === "creditView"
              ? "Client Credit Details"
              : modalType === "creditEdit"
                ? "Edit Client Credit"
                : "Review Details"
        }
      >
        {modalType === "reviewView" && (
          <div className="flex min-h-0 flex-auto flex-col border-t-4 border-[#1E3D73]">
            <header className="flex shrink-0 items-center gap-3 border-b-2 border-[#c4c9d1] bg-white px-4 py-4">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#1E3D73] text-white shadow-md">
                <MdOutlineEventNote aria-hidden="true" size={20} />
              </div>
              <h2 className="text-[1.5rem] font-pmedium uppercase leading-[1.5] text-[#1E3D73]">
                Review Details
              </h2>
              <button
                type="button"
                aria-label="Close review details"
                onClick={handleCloseModal}
                className="ml-auto rounded-md p-1 text-[#7b8794] transition-colors duration-150 hover:bg-[#fee2e2] hover:text-[#dc2626]"
              >
                <IoMdClose size={19} />
              </button>
            </header>
            <div className="grid min-h-0 w-full flex-auto auto-rows-max grid-cols-1 content-start gap-3 overflow-y-auto p-4">
              <FormSection
                title="Basic Information"
                icon={MdOutlineEventNote}
                bodyClassName={reviewDetailRowsClass}
                fullWidth
              >
            <DetalisFormatted title="User" detail={selectedData.nameofreview} />
            <DetalisFormatted title="Date" detail={selectedData.date} />
            <DetalisFormatted
              title="Rating"
              detail={
                typeof selectedData.rate === "number"
                  ? `⭐ ${selectedData.rate} out of 5`
                  : selectedData.rate
                    ? `⭐ ${selectedData.rate} out of 5`
                    : "—"
              }
            />
            <DetalisFormatted title="Review" detail={selectedData.Reviews} />
            <DetalisFormatted
              title="Reply"
              detail={selectedData.replyText || "No reply yet"}
            />
              </FormSection>
            </div>
          </div>
        )}

        {modalType === "reviewReply" && (
          <div className="relative [&_.shared-form-page]:!p-0 [&_.shared-form-frame]:!rounded-none [&_.shared-form-frame]:!border-0 [&_.shared-form-frame]:!p-0">
            <div
              aria-hidden="true"
              className="absolute -left-4 -right-4 -top-4 h-1 bg-[#1E3D73]"
            />
            <button
              type="button"
              aria-label="Close reply to review form"
              onClick={handleCloseModal}
              className="absolute right-0 top-2 z-30 rounded-md p-1 text-[#7b8794] transition-colors duration-150 hover:bg-[#fee2e2] hover:text-[#dc2626]"
            >
              <IoMdClose size={19} />
            </button>
            <FormLayout
              title="Reply to Review"
              icon={MdOutlineEventNote}
              onSubmit={handleSubmit(replyReview)}
              actions={
                <div className="shared-form-actions">
                  <button
                    type="button"
                    className="shared-form-action-button shared-form-reset-button"
                    onClick={() =>
                      reset({
                        reply: "",
                        monthlyCredit: "",
                        consumedCredit: "",
                      })
                    }
                  >
                    <LuRotateCcw aria-hidden="true" />
                    <span>Reset</span>
                  </button>
                  <div className="shared-form-primary-actions">
                    <PrimaryButton
                      title="Submit"
                      type="submit"
                      icon={LuSend}
                      isLoading={isReplyReviewPending}
                      disabled={isReplyReviewPending}
                    />
                  </div>
                </div>
              }
            >
              <FormSection
                title="Review Information"
                icon={MdOutlineEventNote}
                bodyClassName={reviewDetailRowsClass}
                fullWidth
              >
                <DetalisFormatted
                  title="User"
                  detail={selectedData.nameofreview || "—"}
                />
                <DetalisFormatted
                  title="Rating"
                  detail={
                    selectedData.rate || selectedData.rate === 0
                      ? `⭐ ${selectedData.rate} out of 5`
                      : "—"
                  }
                />
                <DetalisFormatted
                  title="Review"
                  detail={selectedData.Reviews || "—"}
                />
              </FormSection>

              <FormSection
                title="Your Reply"
                icon={MdOutlineEventNote}
                fullWidth
              >
                <Controller
                  name="reply"
                  control={control}
                  rules={{
                    required: "Please add a review",
                    validate: { noOnlyWhitespace },
                  }}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      type="text"
                      label="Reply"
                      size="small"
                      fullWidth
                      error={!!errors.reply}
                      helperText={errors.reply?.message}
                      multiline
                      rows={5}
                    />
                  )}
                />
              </FormSection>
            </FormLayout>
          </div>
        )}

        {modalType === "creditView" && (
          <div className="flex min-h-0 flex-auto flex-col border-t-4 border-[#1E3D73]">
            <header className="flex shrink-0 items-center gap-3 border-b-2 border-[#c4c9d1] bg-white px-4 py-4">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#1E3D73] text-white shadow-md">
                <MdOutlineEventNote aria-hidden="true" size={20} />
              </div>
              <h2 className="text-[1.5rem] font-pmedium uppercase leading-[1.5] text-[#1E3D73]">
                Client Credit Details
              </h2>
              <button
                type="button"
                aria-label="Close client credit details"
                onClick={handleCloseModal}
                className="ml-auto rounded-md p-1 text-[#7b8794] transition-colors duration-150 hover:bg-[#fee2e2] hover:text-[#dc2626]"
              >
                <IoMdClose size={19} />
              </button>
            </header>
            <div className="grid min-h-0 w-full flex-auto auto-rows-max grid-cols-1 content-start gap-3 overflow-y-auto p-4">
              <FormSection
                title="Basic Information"
                icon={MdOutlineEventNote}
                bodyClassName={reviewDetailRowsClass}
                fullWidth
              >
            <DetalisFormatted
              title="Client Name"
              detail={selectedData.clientName}
            />
            <DetalisFormatted title="Month" detail={selectedData.monthLabel} />
            <DetalisFormatted
              title="Monthly Credit"
              detail={selectedData.monthlyCredit}
            />
            <DetalisFormatted
              title="Consumed Credit"
              detail={selectedData.consumedCredit}
            />
            <DetalisFormatted
              title="Remaining Credit"
              detail={selectedData.remainingCredit}
            />
            <DetalisFormatted
              title="Credits Paid"
              detail={selectedData.creditsPaid}
            />
              </FormSection>
            </div>
          </div>
        )}

        {modalType === "creditEdit" && (
          <form
            onSubmit={handleSubmit(submitCreditEdit)}
            className="flex flex-col gap-4"
          >
            <Controller
              name="monthlyCredit"
              control={control}
              rules={{ required: "Monthly credit is required" }}
              render={({ field }) => (
                <TextField
                  {...field}
                  type="number"
                  label="Monthly Credit"
                  fullWidth
                  error={!!errors.monthlyCredit}
                  helperText={errors.monthlyCredit?.message}
                />
              )}
            />

            <Controller
              name="consumedCredit"
              control={control}
              rules={{ required: "Consumed credit is required" }}
              render={({ field }) => (
                <TextField
                  {...field}
                  type="number"
                  label="Consumed Credit"
                  fullWidth
                  error={!!errors.consumedCredit}
                  helperText={errors.consumedCredit?.message}
                />
              )}
            />

            <PrimaryButton title={"Save"} type={"submit"} />
          </form>
        )}
      </MuiModal>
    </div>
  );
};

export default Reviews;
