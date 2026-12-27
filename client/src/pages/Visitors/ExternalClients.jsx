import { useFinanceNavigate as useNavigate } from "../Dashboard/FinanceDashboard/financeDashboard1";
import MeetingPaymentDetails from "../../components/MeetingPaymentDetails";
import { isMeetingVisit } from "../../utils/isMeetingVisit";
import DayPassPaymentDetails from "../../components/DayPassPaymentDetails";
import { getDayPassPaymentDetails } from "../../utils/dayPassPaymentDetails";
import { useCallback, useEffect, useMemo, useState } from "react";
import AgTable from "../../components/AgTable";
import PrimaryButton from "../../components/PrimaryButton";
import { useQuery, useMutation } from "@tanstack/react-query";
import useAxiosPrivate from "../../hooks/useAxiosPrivate";
import humanTime from "../../utils/humanTime";
import DetalisFormatted from "../../components/DetalisFormatted";
import MuiModal from "../../components/MuiModal";
import CommonManageModal from "../../components/Forms/CommonManageModal";
import { Controller, useForm } from "react-hook-form";
import { Chip, MenuItem, TextField } from "@mui/material";
import { DatePicker, TimePicker } from "@mui/x-date-pickers";
import { LocalizationProvider } from "@mui/x-date-pickers";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import dayjs from "dayjs";
import { queryClient } from "../../main";
import { toast } from "sonner";
import { MdOutlineRemoveRedEye } from "react-icons/md";
import ThreeDotMenu from "../../components/ThreeDotMenu";
import { inrFormat } from "../../utils/currencyFormat";
import YearWiseTable from "../../components/Tables/YearWiseTable";
import useAuth from "../../hooks/useAuth";
import UploadFileInput from "../../components/UploadFileInput";
import humanDate from "../../utils/humanDateForamt";
import { State } from "country-state-city";
import {
  DEFAULT_PAGE_SIZE,
  PAGE_SIZE_OPTIONS,
} from "../../constants/pagination";

import { useLocation, useSearchParams } from "react-router-dom";
import SummaryCards from "../../components/SummaryCards";
import { GroupsOutlined, LoginOutlined, LogoutOutlined, MeetingRoomOutlined, WbSunnyOutlined } from "@mui/icons-material";
import { FormSection } from "../../components/Forms/FormLayout";
import { MdOutlinePerson, MdOutlineBusinessCenter, MdOutlineEventNote, MdOutlinePayments, MdOutlineReplay, MdOutlineVerifiedUser } from "react-icons/md";
import { IoMdClose } from "react-icons/io";
import useBillingBuildingFilter from "../../hooks/useBillingBuildingFilter";
import { getFinanceEntity } from "../../utils/billingBuildingFilter";

const VISIT_STATUS_TABS = [
  { label: "All", value: "all" },
  { label: "Half Day Pass", value: "half-day" },
  { label: "Full Day Pass", value: "full-day" },
  { label: "Meeting Room", value: "meeting-room" },
  { label: "Checked-In", value: "check-in" },
  { label: "Checked-Out", value: "check-out" },
];

const FINANCE_DAY_PASS_TABS = [
  { label: "All", value: "all" },
  { label: "Full Day", value: "full-day" },
  { label: "Half Day", value: "half-day" },
];

const ExternalClientDetailSection = ({ title, icon, isEditing, children }) =>
  isEditing ? (
    children
  ) : (
    <FormSection
      title={title}
      icon={icon}
      fullWidth
      bodyClassName="!grid !grid-cols-1 !gap-3 !p-4"
    >
      {children}
    </FormSection>
  );

const getStateName = (stateValue) => {
  if (!stateValue) return "N/A";

  const normalizedStateValue = String(stateValue).trim();
  const state = State.getStateByCodeAndCountry(
    normalizedStateValue.toUpperCase(),
    "IN",
  );

  return state?.name || normalizedStateValue;
};

const ExternalClients = ({
  tableTitle = "External Clients",
  filterToDayPass = false,
  financeStatusMenu = false,
  financeView = false,
  showVisitStatusTabs = false,
}) => {
  const axios = useAxiosPrivate();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [searchParams] = useSearchParams();
  const redirectedVisitDate = searchParams.get("lastVisitedAt");
  const { auth } = useAuth();
  const allowedVisitScheduleEditorIds = [
    "67b83885daad0f7bab2f18a9",
    "6961fcd737afa664ab215d0a",
  ];
  const userDepartments = Array.isArray(auth?.user?.departments)
    ? auth.user.departments
    : [];
  const userRoles = Array.isArray(auth?.user?.role) ? auth.user.role : [];
  const isTopManagementUser = userDepartments.some(
    (department) =>
      String(department?.name || "")
        .trim()
        .toLowerCase() === "top management",
  );
  const isTechManager =
    userDepartments.some(
      (department) =>
        String(department?.name || "")
          .trim()
          .toLowerCase() === "tech",
    ) &&
    userRoles.some((role) =>
      String(role?.roleTitle || "")
        .trim()
        .toLowerCase()
        .includes("manager"),
    );
  const canEditVisitSchedule =
    allowedVisitScheduleEditorIds.includes(String(auth?.user?._id || "")) ||
    isTopManagementUser ||
    isTechManager;
  const [modalMode, setModalMode] = useState("add");
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [selectedVisitor, setSelectedVisitor] = useState([]);
  const [activeVisitStatus, setActiveVisitStatus] = useState("all");
  const isFinanceDayPass = financeView && filterToDayPass;
  const financeEntity = financeView ? getFinanceEntity(pathname) : null;
  const selectBillingRows = useBillingBuildingFilter();
  const financeBuildingName =
    financeEntity === "dempo" ? "Dempo Trade Centre" : "Sunteck Kanaka";
  const [isEditing, setIsEditing] = useState(false);
  const [openPaymentModal, setOpenPaymentModal] = useState(false);
  const [paymentVisitor, setPaymentVisitor] = useState(null);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: DEFAULT_PAGE_SIZE,
    total: 0,
  });
  const [visitorSearch, setVisitorSearch] = useState("");
  const [debouncedVisitorSearch, setDebouncedVisitorSearch] = useState("");

  useEffect(() => {
    const timeoutId = setTimeout(
      () => setDebouncedVisitorSearch(visitorSearch.trim()),
      400,
    );

    return () => clearTimeout(timeoutId);
  }, [visitorSearch]);

  const handleVisitorSearchChange = useCallback((value) => {
    setVisitorSearch(value);
    setPagination((current) => ({ ...current, page: 1 }));
  }, []);
  const handleVisitStatusChange = useCallback((value) => {
    setActiveVisitStatus(value);
    setPagination((current) => ({ ...current, page: 1 }));
  }, []);

  const renderFileLink = (fileLink) => {
    if (!fileLink) return "—";

    return (
      <a
        href={fileLink}
        target="_blank"
        rel="noreferrer"
        className="text-primaryBlue underline"
      >
        View File
      </a>
    );
  };

  const initialClientDateRange = useMemo(
    () => {
      const requestedDate = dayjs(redirectedVisitDate);
      const rangeDate = requestedDate.isValid() ? requestedDate : dayjs();

      return {
        startDate: rangeDate.startOf("month").toDate(),
        endDate: rangeDate.endOf("month").toDate(),
        key: "selection",
      };
    },
    [redirectedVisitDate],
  );
  const [clientDateRange, setClientDateRange] = useState(
    initialClientDateRange,
  );
  const clientFilters = useMemo(
    () => ({
      startDate: clientDateRange?.startDate
        ? dayjs(clientDateRange.startDate).startOf("day").toISOString()
        : undefined,
      endDate: clientDateRange?.endDate
        ? dayjs(clientDateRange.endDate).endOf("day").toISOString()
        : undefined,
    }),
    [clientDateRange],
  );
  const handleClientDateFilterChange = useCallback(({ selectedRange }) => {
    if (!selectedRange?.startDate || !selectedRange?.endDate) return;

    setClientDateRange((currentRange) => {
      const currentStart = currentRange?.startDate
        ? new Date(currentRange.startDate).getTime()
        : null;
      const currentEnd = currentRange?.endDate
        ? new Date(currentRange.endDate).getTime()
        : null;
      const nextStart = new Date(selectedRange.startDate).getTime();
      const nextEnd = new Date(selectedRange.endDate).getTime();

      if (currentStart === nextStart && currentEnd === nextEnd) {
        return currentRange;
      }

      return selectedRange;
    });
  }, []);

  const { data: visitorsResponse = [], isPending: isVisitorsData } = useQuery({
    queryKey: [
      financeView ? "finance-day-pass" : "clients",
      clientFilters.startDate,
      clientFilters.endDate,
      ...(financeView
        ? [pagination.page, pagination.limit, debouncedVisitorSearch, isFinanceDayPass ? activeVisitStatus : "all", financeEntity]
        : []),
    ],
    queryFn: async () => {
      try {
        const response = await axios.get("/api/visitors/fetch-visitors", {
          params: {
            filters: clientFilters,
            multipleVisits: true,
            includeVisitCounts: true,
            ...(financeView && {
              type: "day-pass",
              visitorFlag: "Client",
              page: pagination.page,
              limit: pagination.limit,
              search: debouncedVisitorSearch || undefined,
              searchContext: "finance-day-pass",
              ...(financeEntity && { buildingName: financeBuildingName }),
              ...(isFinanceDayPass && { visitStatus: activeVisitStatus }),
            }),
          },
        });
        if (!financeView) return response.data;

        const responsePagination = response.data.pagination || {};
        setPagination((current) => ({
          page: Number(responsePagination.page) || current.page,
          limit: Number(responsePagination.limit) || current.limit,
          total: Number(responsePagination.total) || 0,
        }));

        return response.data;
      } catch (error) {
        throw new Error(error.response.data.message);
      }
    },
  });
  const visitorsData = useMemo(
    () => {
      const rows = financeView ? visitorsResponse?.data || [] : visitorsResponse;
      return financeEntity ? selectBillingRows(rows) : rows;
    },
    [financeEntity, financeView, selectBillingRows, visitorsResponse],
  );
  const financeDayPassSummary = financeView ? visitorsResponse?.summary : null;
  const { data: unitsData = [] } = useQuery({
    queryKey: ["unitsData"],
    queryFn: async () => {
      try {
        const response = await axios.get("/api/company/fetch-units");
        return response.data || [];
      } catch (error) {
        console.error("Error fetching units data:", error);
        return [];
      }
    },
  });

  const { handleSubmit, reset, control, setValue, watch } = useForm({
    defaultValues: {
      firstName: "",
      lastName: "",
      name: "",
      email: "",
      phoneNumber: "",
      purposeOfVisit: "",
      toMeet: "",
      date: "",
      checkIn: "",
      checkInBy: "",
      checkOut: "",
      checkOutBy: "",
      checkOutRaw: null,
      paymentStatus: "",
      paymentAmount: 0,
      paymentMode: "",
      brandName: "",
      gender: "",
      state: "",
      city: "",
      sector: "",
      gstNumber: "",
      gstFile: "",
      panNumber: "",
      panFile: "",
      idType: "",
      idNumber: "",
      otherFile: "",
      registeredClientCompany: "",
    },
  });
  const editedCheckInRaw = watch("checkInRaw");
  const handleEditToggle = () => {
    if (!isEditing && selectedVisitor) {
      reset({
        id: selectedVisitor?.mongoId,
        firstName: selectedVisitor.firstName || "",
        lastName: selectedVisitor.lastName || "",
        name: `${selectedVisitor.firstName} ${selectedVisitor.lastName}`,
        address: selectedVisitor.address || "",
        email: selectedVisitor.email || "",
        phoneNumber: selectedVisitor.phoneNumber || "",
        purposeOfVisit: selectedVisitor.purposeOfVisit || "",
        toMeet: selectedVisitor.toMeet || "",
        checkIn: selectedVisitor.checkIn ? selectedVisitor.checkIn : "",
        checkInBy: selectedVisitor.checkInBy || "",
        checkOut: selectedVisitor.checkOut ? selectedVisitor.checkOut : "",
        checkOutBy: selectedVisitor.checkOutBy || "",
        checkOutRaw: selectedVisitor?.checkOutRaw
          ? dayjs(selectedVisitor.checkOutRaw)
          : null,
        gender: selectedVisitor.gender || "",
        state: selectedVisitor.state || "",
        city: selectedVisitor.city || "",
        sector: selectedVisitor.sector || "",
        gstNumber: selectedVisitor.gstNumber || "",
        gstFile: selectedVisitor.gstFile || "",
        panNumber: selectedVisitor.panNumber || "",
        panFile: selectedVisitor.panFile || "",
        idType: selectedVisitor.idType || "",
        idNumber: selectedVisitor.idNumber || "",
        otherFile: selectedVisitor.otherFile || "",
      });
    }
    setIsEditing(!isEditing);
  };

  const resetEditVisitorForm = () => {
    if (!selectedVisitor) return;
    reset({
      id: selectedVisitor?.mongoId,
      firstName: selectedVisitor.firstName || "",
      lastName: selectedVisitor.lastName || "",
      name: `${selectedVisitor.firstName || ""} ${selectedVisitor.lastName || ""}`.trim(),
      address: selectedVisitor.address || "",
      email: selectedVisitor.email || "",
      phoneNumber: selectedVisitor.phoneNumber || "",
      purposeOfVisit: selectedVisitor.purposeOfVisit || "",
      toMeet: selectedVisitor.toMeet || "",
      checkIn: selectedVisitor.checkIn || "",
      checkInBy: selectedVisitor.checkInBy || "",
      checkOut: selectedVisitor.checkOut || "",
      checkOutBy: selectedVisitor.checkOutBy || "",
      dateOfVisit: selectedVisitor.dateOfVisit ? dayjs(selectedVisitor.dateOfVisit) : null,
      checkInRaw: selectedVisitor.checkInRaw ? dayjs(selectedVisitor.checkInRaw) : null,
      checkOutRaw: selectedVisitor.checkOutRaw ? dayjs(selectedVisitor.checkOutRaw) : null,
      paymentStatus: selectedVisitor.paymentStatus || "",
      brandName: selectedVisitor.brandName || "",
      registeredClientCompany: selectedVisitor.registeredClientCompany || "",
      gender: selectedVisitor.gender || "",
      state: selectedVisitor.state || "",
      city: selectedVisitor.city || "",
      sector: selectedVisitor.sector || "",
      gstNumber: selectedVisitor.gstNumber || "",
      gstFile: selectedVisitor.gstFile || "",
      panNumber: selectedVisitor.panNumber || "",
      panFile: selectedVisitor.panFile || "",
      idType: selectedVisitor.idType || "",
      idNumber: selectedVisitor.idNumber || "",
      otherFile: selectedVisitor.otherFile || "",
    });
  };

  const { mutate, isPending } = useMutation({
    mutationFn: async (updatedData) => {
      const response = await axios.patch(
        `/api/visitors/update-visitor/${selectedVisitor.mongoId}`,
        updatedData,
      );
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["clients"] });
      toast.success("Visitor updated successfully");
      handleCloseModal();
    },
    onError: (error) => {
      toast.error(error.response.data.message || "Update failed");
    },
  });

  const {
    handleSubmit: handlePaymentSubmit,
    control: paymentControl,
    reset: resetPaymentForm,
    formState: { errors: paymentErrors },
    watch: paymentWatch,
    setValue: setPaymentValue,
  } = useForm({
    defaultValues: {
      paymentAmount: "",
      gstAmount: "",
      discountAmount: "",
      discountPercentage: "",
      finalAmount: "",
      paymentType: "",
      paymentStatus: "",
      paymentProof: "",
    },
  });

  const watchedPaymentAmount = Number(paymentWatch("paymentAmount") || 0);
  const watchedGstAmount = Number(paymentWatch("gstAmount") || 0);
  const watchedDiscountAmount = Number(paymentWatch("discountAmount") || 0);

  const { isPending: isPaymentPending, mutate: updatePayment } = useMutation({
    mutationKey: ["visitor-payment"],
    mutationFn: async (data) => {
      const externalVisitId = data.get("externalVisitId");
      const paymentVisitorType =
        data.get("visitorType") || data.get("purposeOfVisit");
      console.log("Payment Data:", Object.fromEntries(data.entries()));
      console.log(
        "Payment Visitor Type (raw):",
        data.get("visitorType"),
        data.get("purposeOfVisit"),
      );
      console.log("Payment Visitor Type:", paymentVisitorType);
      const isDayPassPayment =
        isFullOrHalfDayPass(paymentVisitorType) && Boolean(externalVisitId);

      console.log("Is Day Pass Payment:", isDayPassPayment);
      const response = await axios.patch(
        isDayPassPayment
          ? `/api/visitors/day-pass/payment/${externalVisitId}`
          : `/api/visitors/payment/${data.get("visitorId")}`,
        data,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        },
      );
      return response.data;
    },
    onSuccess: () => {
      toast.success("Payment details updated successfully");
      queryClient.invalidateQueries({ queryKey: ["clients"] });
      queryClient.invalidateQueries({ queryKey: ["day-pass-booking-counts"] });
      handleClosePaymentModal();
    },
    onError: (error) => {
      toast.error(error?.response?.data?.message || "Payment update failed");
    },
  });
  const { mutate: verifyPaymentStatus } = useMutation({
    mutationKey: ["day-pass-payment-verification"],
    mutationFn: async ({ externalVisitId, visitorId, status }) => {
      const response = await axios.patch(
        "/api/visitors/day-pass/payment-verification",
        {
          externalVisitId,
          visitorId,
          status,
        },
      );
      return response.data;
    },
    // onSuccess: (data) => {
    //   queryClient.invalidateQueries({ queryKey: ["clients"] });
    //   toast.success(data?.message || "Payment status updated");
     onSuccess: async (data, variables) => {
      await queryClient.invalidateQueries({
        queryKey: ["day-pass-booking-counts"],
      });
      await queryClient.invalidateQueries({
        queryKey: [financeView ? "finance-day-pass" : "clients"],
      });
      const verificationCompleted = variables.status === "Completed";
      toast.success(
        verificationCompleted
          ? "Verification Completed. Please Upload the Invoice in Billing"
          : data?.message || "Payment status updated",
      );

      if (verificationCompleted) {
        await queryClient.invalidateQueries({
          queryKey: ["meetings-revenue"],
        });
        navigate(
          "/app/dashboard/finance-dashboard/billing/client-invoicing/day-pass-revenue-invoicing",
        );
      }
    },
    onError: (error) => {
      toast.error(
        error?.response?.data?.message || "Failed to update payment status",
      );
    },
  });

  const paymentModes = [
    "UPI",
    "Cash",
    "Cheque",
    "NEFT",
    "RTGS",
    "IMPS",
    "Credit Card",
    "ETC",
  ];
  const isDayPassVisitor = (visitorType) => {
    if (!visitorType) return false;
    return String(visitorType).toLowerCase().includes("day pass");
  };

  const isFullOrHalfDayPass = (value) => {
    const normalizedValue = normalizeVisitorType(value);
    return (
      normalizedValue === "Full-Day Pass" || normalizedValue === "Half-Day Pass"
    );
  };

  const hasRole = (record, role) => {
    const roles = Array.isArray(record?.visitorRoles)
      ? record.visitorRoles
      : [];
    return roles.includes(role) || record?.visitorFlag === role;
  };

  const getLatestVisitByRole = (visits = [], role) => {
    if (!Array.isArray(visits) || visits.length === 0) return null;
    return (
      visits.find((visit) => {
        const visitRoles = Array.isArray(visit?.visitorRoles)
          ? visit.visitorRoles
          : [];
        return visit?.visitorFlag === role || visitRoles.includes(role);
      }) || null
    );
  };

  const normalizeVisitorType = (value) => {
    const normalized = String(value || "")
      .trim()
      .toLowerCase();
    if (normalized === "full day pass" || normalized === "full-day pass") {
      return "Full-Day Pass";
    }
    if (normalized === "half day pass" || normalized === "half-day pass") {
      return "Half-Day Pass";
    }
    if (normalized === "meeting") {
      return "Meeting";
    }
    return value || "";
  };
  const externalClientSummary = useMemo(() => {
    const clients = visitorsData.filter((visitor) => hasRole(visitor, "Client"));
    const uniqueClients = financeView
      ? clients
      : Array.from(new Map(clients.map((client) => [String(client._id), client])).values());

    const rows = uniqueClients.map((client) => {
      const latestVisit = (client?.externalVisits || [])
        .filter((visit) => {
          const roles = Array.isArray(visit?.visitorRoles) ? visit.visitorRoles : [];
          return visit?.visitorFlag === "Client" || roles.includes("Client") ||
            ["Meeting", "Full-Day Pass", "Half-Day Pass"].includes(visit?.visitorType);
        })
        .sort((a, b) => new Date(b?.checkIn || b?.dateOfVisit || b?.createdAt || 0) - new Date(a?.checkIn || a?.dateOfVisit || a?.createdAt || 0))[0] || null;
      return {
        type: normalizeVisitorType(latestVisit?.visitorType || client?.visitorType || client?.purposeOfVisit),
        isMeeting: isMeetingVisit(latestVisit || client),
        checkIn: latestVisit?.checkIn || client?.checkIn,
        checkOut: latestVisit?.checkOut ?? client?.checkOut,
      };
    });

    return {
      total: rows.length,
      halfDay: rows.filter((row) => row.type === "Half-Day Pass").length,
      fullDay: rows.filter((row) => row.type === "Full-Day Pass").length,
      meetingRoom: rows.filter((row) => row.isMeeting).length,
      checkedIn: rows.filter((row) => row.checkIn && !row.checkOut).length,
      checkedOut: rows.filter((row) => row.checkOut).length,
    };
  }, [visitorsData, financeView]);
  const isPaymentCompleted = (status) => {
    if (typeof status === "boolean") return status;
    if (!status) return false;
    return ["paid", "completed"].includes(String(status).toLowerCase());
  };

  const getBuildingName = (visitor) => {
    if (!visitor) return "N/A";
    if (visitor?.building?.buildingName) return visitor.building.buildingName;
    if (visitor?.location?.buildingName) return visitor.location.buildingName;
    if (visitor?.location?.building?.buildingName) {
      return visitor.location.building.buildingName;
    }
    if (visitor?.unit?.building?.buildingName) {
      return visitor.unit.building.buildingName;
    }
    if (typeof visitor?.building === "string") {
      const matchedBuilding = auth?.user?.company?.workLocations?.find(
        (loc) => loc?._id === visitor.building,
      );
      return matchedBuilding?.buildingName || "N/A";
    }
    if (typeof visitor?.location === "string") {
      const matchedLocation = auth?.user?.company?.workLocations?.find(
        (loc) => loc?._id === visitor.location,
      );
      return matchedLocation?.buildingName || "N/A";
    }
    return "N/A";
  };

  const getUnitName = (visitor) => {
    if (!visitor) return "N/A";
    if (visitor?.unit?.unitNo) return visitor.unit.unitNo;
    if (visitor?.unit?.unitName) return visitor.unit.unitName;
    if (visitor?.unitNo) return visitor.unitNo;
    if (typeof visitor?.unit === "string") {
      const matchedUnit = unitsData?.find(
        (unit) =>
          unit?._id === visitor.unit || unit?.unit?._id === visitor.unit,
      );
      return (
        matchedUnit?.unitNo ||
        matchedUnit?.unit?.unitNo ||
        matchedUnit?.name ||
        "N/A"
      );
    }
    return "N/A";
  };
  const handleVerifyPayment = (rowData, status) => {
    if (!rowData?.latestExternalVisitId && !rowData?.mongoId) {
      toast.error("No day-pass visit record available for verification");
      return;
    }
    verifyPaymentStatus({
      externalVisitId: rowData.latestExternalVisitId,
      visitorId: rowData.mongoId,
      status,
    });
  };
  const getFinanceStatus = (rowData = {}) => {
    const isPaid = isPaymentCompleted(rowData?.paymentStatus);
    const verificationStatus = String(
      rowData?.paymentVerification || "Pending",
    ).toLowerCase();

    if (!isPaid) return "Wait for Payment";
    if (verificationStatus === "pending") return "Pending";
    if (verificationStatus === "under review") return "Review Payment";
    if (verificationStatus === "verified") return "Verify Payment";
    if (verificationStatus === "completed") return "Completed";
    return "Pending";
    // if (verificationStatus === "under review") return "Verify Payment";
    // if (verificationStatus === "verified") return "Completed";
    // return "Review Payment";
  };
  const getFinanceStatusChipStyle = (status) => {
    const normalizedStatus = String(status || "").toLowerCase();

    if (normalizedStatus === "completed") {
      return { backgroundColor: "#D1FAE5", color: "#047857" };
    }
    if (normalizedStatus === "pending") {
      return { backgroundColor: "#FFF7ED", color: "#F97316" };
    }
    if (normalizedStatus === "verify payment") {
      return { backgroundColor: "#DBEAFE", color: "#1D4ED8" };
    }
    if (normalizedStatus === "review payment") {
      return { backgroundColor: "#FEF3C7", color: "#B45309" };
    }
    return { backgroundColor: "#FEE2E2", color: "#B91C1C" };
  };

  const hiddenModalColumns = [
    // { field: "firstName", headerName: "First Name", hide: true },
    // { field: "lastName", headerName: "Last Name", hide: true },
    { field: "email", headerName: "Email", hide: true },
    { field: "phoneNumber", headerName: "Phone Number", hide: true },
    { field: "gender", headerName: "Gender", hide: true },
    { field: "buildingName", headerName: "Building", hide: true },
    { field: "unitName", headerName: "Unit", hide: true },
    { field: "brandName", headerName: "Brand Name", hide: true },
    {
      field: "registeredClientCompany",
      headerName: "Registered Company",
      hide: true,
    },
    { field: "state", headerName: "State", hide: true },
    { field: "city", headerName: "City", hide: true },
    { field: "sector", headerName: "Sector", hide: true },
    { field: "gstNumber", headerName: "GST Number", hide: true },
    { field: "gstFile", headerName: "GST File", hide: true },
    { field: "panNumber", headerName: "PAN Number", hide: true },
    { field: "panFile", headerName: "PAN File", hide: true },
    { field: "idType", headerName: "ID Type", hide: true },
    { field: "idNumber", headerName: "ID Number", hide: true },
    { field: "aadharFile", headerName: "Aadhar File", hide: true },
    // { field: "checkInRaw", headerName: "Checkin Time", hide: true },
    { field: "checkInBy", headerName: "Checkin By", hide: true },
    // { field: "checkOutRaw", headerName: "Checkout Time", hide: true },
    { field: "checkOutBy", headerName: "Checkout By", hide: true },
    { field: "paymentAmount", headerName: "Amount", hide: true },
    { field: "discountAmount", headerName: "Discount", hide: true },
    { field: "paymentMode", headerName: "Mode", hide: true },
    {
      field: "paymentStatusDetail",
      headerName: "Status",
      hide: true,
      valueGetter: (params) => params.data?.paymentStatus || "",
    },
    { field: "paymentVerification", headerName: "Verification", hide: true },
    { field: "paymentProof", headerName: "Uploaded File", hide: true },
  ];

  const visitorsColumns = [
    {
      field: "srNo",
      headerName: "Sr No",
      sort: "desc",
      width: 80,
      minWidth: 80,
    },
    ...(filterToDayPass
      ? [{ field: "clientName", headerName: "Client" }]
      : []),
    // { field: "firstName", headerName: "First Name" },
    // { field: "lastName", headerName: "Last Name" },
    { field: "name", headerName: "Name" },
    ...(financeView ? [{ field: "buildingName", headerName: "Building" }] : []),
    // { field: "email", headerName: "Email" },
    // { field: "phoneNumber", headerName: "Phone No" },
    {
      field: "purposeOfVisit",
      headerName: "Purpose",
    },
    { field: "dateOfVisit", headerName: "Date of Visit" },
    ...(!financeView
      ? [{ field: "visitCount", headerName: "Visit Count" }]
      : []),
    {
      field: "checkIn",
      headerName: "Check In",
      cellRenderer: (params) => humanTime(params.value),
    },
    // { field: "checkInBy", headerName: "Check In By" },
    { field: "checkOut", headerName: "Checkout" },
    // { field: "checkOutBy", headerName: "Check Out By" },
    ...hiddenModalColumns,
    ...(financeStatusMenu
      ? [
          {
            field: "paymentStatus",
            headerName: "Payment Status",
            pinned: "right",
            cellRenderer: (params) => (
              <Chip
                label={isPaymentCompleted(params.value) ? "Paid" : "Unpaid"}
                sx={{
                  backgroundColor: isPaymentCompleted(params.value)
                    ? "#D1FAE5"
                    : "#FECACA",
                  color: isPaymentCompleted(params.value)
                    ? "#047857"
                    : "#B91C1C",
                  fontWeight: "bold",
                }}
              />
            ),
            cellStyle: { textAlign: "left" },
          },
          {
            field: "financeStatus",
            headerName: "Finance Status",
            pinned: "right",
            cellRenderer: (params) => {
              const status = params.value || "Wait for Payment";
              const chipStyle = getFinanceStatusChipStyle(status);
              return (
                <Chip
                  label={status}
                  sx={{
                    backgroundColor: chipStyle.backgroundColor,
                    color: chipStyle.color,
                    fontWeight: "bold",
                  }}
                />
              );
            },
          },
        ]
      : []),
    // {
    //   field: "paymentStatus",
    //   headerName: "Payment Status",
    //   cellRenderer: ({ value }) => (
    //     <Chip
    //       label={value}
    //       sx={{
    //         backgroundColor: value === "Paid" ? "#D1FAE5" : "#FECACA", // green-100 / red-100
    //         color: value === "Paid" ? "#047857" : "#B91C1C", // green-700 / red-700
    //         fontWeight: "bold",
    //       }}
    //     />
    //   ),
    // },
    // { field: "paymentAmount", headerName: "Amount (INR)" },
    // { field: "paymentMode", headerName: "Mode" },

    {
      field: "actions",
      headerName: "Actions",
      pinned: "right",
      cellRenderer: (params) => {
        const isPaid = isPaymentCompleted(params.data.paymentStatus);
        const verificationStatus = String(
          params.data.paymentVerification || "Pending",
        ).toLowerCase();

        const historyMenuItem = {
          label: "View History",
          onClick: () =>
            navigate(
              `/app/visitors/manage-visitors/visitor-history/${params.data.mongoId}?type=client`,
              {
                state: {
                  breadcrumbLabel: params.data.name || "Visitor History",
                },
              },
            ),
        };
        const menuItems = financeStatusMenu
          ? [
              !isPaid && {
                label: "Wait for Payment",
              },
              isPaid &&
                verificationStatus === "pending" && {
                  label: "Review Payment",
                  onClick: () =>
                    handleVerifyPayment(params.data, "Under Review"),
                },
              isPaid &&
                verificationStatus === "under review" && {
                  label: "Verify Payment",
                  onClick: () => handleVerifyPayment(params.data, "Verified"),
                },
              isPaid &&
                verificationStatus === "verified" && {
                  label: "Completed",
                     onClick: () =>
                    handleVerifyPayment(params.data, "Completed"),
                },
              isPaid &&
                verificationStatus === "completed" && {
                  label: "Completed",
                },
              isPaid &&
                // !["pending", "under review", "verified"].includes(
                //   verificationStatus,
                // ) && {
                 ![
                  "pending",
                  "under review",
                  "verified",
                  "completed",
                ].includes(verificationStatus) && {
                  label: "Review Payment",
                  onClick: () =>
                    handleVerifyPayment(params.data, "Under Review"),
                },
            ].filter(Boolean)
          : [
              historyMenuItem,
              {
                label: "Edit",
                onClick: () => {
                  setSelectedVisitor(params.data);
                  setModalMode("edit");
                  setIsEditing(true);
                  setIsModalOpen(true);
                },
              },
              ...(params.data.visitorType !== "Meeting" && !isPaid
                ? [
                    {
                      label: "Update Payment Details",
                      onClick: () => handleOpenPaymentModal(params.data),
                    },
                  ]
                : []),
            ];
        // const menuItems = [
        //   // {
        //   //   label: "View details",
        //   //   onClick: () => handleDetailsClick({ ...params.data }),
        //   // },
        //   {
        //     label: "Edit",
        //     onClick: () => {
        //       setSelectedVisitor(params.data);
        //       setModalMode("edit");
        //       setIsEditing(true);
        //       setIsModalOpen(true);
        //     },
        //   },
        //   ...(params.data.visitorType !== "Meeting" &&
        //   !isPaymentCompleted(params.data.paymentStatus)
        //     ? [
        //         {
        //           label: "Update Payment Details",
        //           onClick: () => handleOpenPaymentModal(params.data),
        //         },
        //       ]
        //     : []),
        // ];

        return (
          <div className="flex items-center gap-2">
            <div
              role="button"
              onClick={() => handleDetailsClick({ ...params.data })}
              className="p-2 rounded-full hover:bg-borderGray cursor-pointer"
            >
              <MdOutlineRemoveRedEye />
            </div>
            <div
              role="button"
              disabled={params.data.checkOut}
              onClick={(e) => {
                e.stopPropagation(); // Prevent row selection on click
              }}
              className="rounded-full w-fit hover:bg-borderGray"
            >
              <ThreeDotMenu menuItems={menuItems} />
            </div>
          </div>
        );
      },
    },
  ];

  useEffect(() => {
    if (selectedVisitor) {
      setValue("firstName", selectedVisitor.firstName || "");
      setValue("lastName", selectedVisitor.lastName || "");
      setValue("name", selectedVisitor.name || "");
      setValue("email", selectedVisitor.email || "");
      setValue("phoneNumber", selectedVisitor.phoneNumber || "");
      setValue("purposeOfVisit", selectedVisitor.purposeOfVisit || "");
      setValue(
        "dateOfVisit",
        selectedVisitor.dateOfVisit ? dayjs(selectedVisitor.dateOfVisit) : null,
      );
      setValue(
        "checkInRaw",
        selectedVisitor.checkInRaw ? dayjs(selectedVisitor.checkInRaw) : null,
      );
      setValue("checkInBy", selectedVisitor.checkInBy || "");

      setValue("checkOutBy", selectedVisitor.checkOutBy || "");
      setValue(
        "checkOutRaw",
        selectedVisitor.checkOutRaw ? dayjs(selectedVisitor.checkOutRaw) : null,
      );
      setValue("paymentStatus", selectedVisitor.paymentStatus || "");
      setValue("brandName", selectedVisitor.brandName || "");
      setValue(
        "registeredClientCompany",
        selectedVisitor.registeredClientCompany || "",
      );
    }
  }, [selectedVisitor, setValue]);

  const handleDetailsClick = (asset) => {
    setSelectedVisitor(asset);
    setModalMode("view");
    setIsModalOpen(true);
  };

  const handleAddAsset = () => {
    setModalMode("add");
    setSelectedVisitor(null);
    setIsModalOpen(true);
  };

  const submit = async (data) => {
    if (isEditing && selectedVisitor) {
      const existingCheckIn = selectedVisitor.checkIn
        ? dayjs(selectedVisitor.checkIn)
        : null;
      const selectedVisitDate = data.dateOfVisit
        ? dayjs(data.dateOfVisit)
        : null;
      const selectedCheckInTime = data.checkInRaw
        ? dayjs(data.checkInRaw)
        : null;
      const checkInDate =
        canEditVisitSchedule && (selectedVisitDate || selectedCheckInTime)
          ? (selectedVisitDate || existingCheckIn || dayjs())
              .hour(
                selectedCheckInTime?.hour?.() ?? existingCheckIn?.hour?.() ?? 0,
              )
              .minute(
                selectedCheckInTime?.minute?.() ??
                  existingCheckIn?.minute?.() ??
                  0,
              )
              .second(
                selectedCheckInTime?.second?.() ??
                  existingCheckIn?.second?.() ??
                  0,
              )
              .millisecond(
                selectedCheckInTime?.millisecond?.() ??
                  existingCheckIn?.millisecond?.() ??
                  0,
              )
          : existingCheckIn;
      const checkOutRaw = data.checkOutRaw ? dayjs(data.checkOutRaw) : null;

      const combinedCheckout =
        checkInDate && checkOutRaw
          ? checkInDate
              .hour(checkOutRaw.hour())
              .minute(checkOutRaw.minute())
              .second(checkOutRaw.second())
              .millisecond(checkOutRaw.millisecond())
          : checkOutRaw;

      const checkOutByName = auth?.user
        ? `${auth.user.firstName || ""} ${auth.user.lastName || ""}`.trim() ||
          auth.user.name ||
          auth.user.email ||
          "-"
        : "-";

      const updatePayload = {
        firstName: data.firstName,
        lastName: data.lastName,
        name: `${data.firstName} ${data.lastName}`,
        email: data.email,
        phoneNumber: data.phoneNumber,
        dateOfVisit: checkInDate ? checkInDate.toISOString() : null,
        checkIn: checkInDate
          ? checkInDate.toISOString()
          : selectedVisitor?.checkIn,
        purposeOfVisit: data.purposeOfVisit,
        // checkOut: data.checkOutRaw
        //   ? dayjs(data.checkOutRaw).toISOString()
        //   : null,
        checkOut: combinedCheckout ? combinedCheckout.toISOString() : null,
        // paymentStatus: data.paymentStatus,
        paymentAmount: data.paymentAmount,
        // paymentMode: data.paymentMode,
        brandName: data.brandName,
        registeredClientCompany: data.registeredClientCompany,
        checkOutBy: checkOutByName,
      };

      mutate(updatePayload);
    }
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setIsEditing(false);
  };

  const handleOpenPaymentModal = (visitor) => {
    setPaymentVisitor(visitor);

    let defaultAmount = visitor.rawPaymentAmount;
    const normalizedVisitorType = normalizeVisitorType(
      visitor.visitorType || visitor.purposeOfVisit,
    );
    if (!defaultAmount || defaultAmount === 0) {
      if (normalizedVisitorType === "Full-Day Pass") {
        defaultAmount = visitor.buildingName === "Dempo Trade Centre" ? 750 : 850;
      }
      else if (normalizedVisitorType === "Half-Day Pass") defaultAmount = 500;
    }
    // if (!defaultAmount || defaultAmount === 0) {
    //   if (visitor.visitorType === "Full-Day Pass") defaultAmount = 850;
    //   else if (visitor.visitorType === "Half-Day Pass") defaultAmount = 500;
    // }

    resetPaymentForm({
      paymentAmount: defaultAmount || "",
      gstAmount: visitor.gstAmount ?? "",
      discountAmount: visitor.discountAmount ?? "",
      discountPercentage: visitor.discountPercentage ?? "",
      finalAmount: visitor.finalAmount ?? "",
      paymentType:
        visitor.paymentMode && visitor.paymentMode !== "N/A"
          ? visitor.paymentMode
          : "",
      paymentStatus: visitor.paymentStatus || "",
      paymentProof: "",
    });
    setOpenPaymentModal(true);
  };

  const handleClosePaymentModal = () => {
    setOpenPaymentModal(false);
    setPaymentVisitor(null);
    resetPaymentForm();
  };

  const handleResetPaymentForm = () => {
    if (!paymentVisitor) return;

    let defaultAmount = paymentVisitor.rawPaymentAmount;
    const normalizedVisitorType = normalizeVisitorType(
      paymentVisitor.visitorType || paymentVisitor.purposeOfVisit,
    );
    if (!defaultAmount || defaultAmount === 0) {
      if (normalizedVisitorType === "Full-Day Pass") {
        defaultAmount =
          paymentVisitor.buildingName === "Dempo Trade Centre" ? 750 : 850;
      } else if (normalizedVisitorType === "Half-Day Pass") {
        defaultAmount = 500;
      }
    }

    resetPaymentForm({
      paymentAmount: defaultAmount || "",
      gstAmount: paymentVisitor.gstAmount ?? "",
      discountAmount: paymentVisitor.discountAmount ?? "",
      discountPercentage: paymentVisitor.discountPercentage ?? "",
      finalAmount: paymentVisitor.finalAmount ?? "",
      paymentType:
        paymentVisitor.paymentMode && paymentVisitor.paymentMode !== "N/A"
          ? paymentVisitor.paymentMode
          : "",
      paymentStatus: paymentVisitor.paymentStatus || "",
      paymentProof: "",
    });
  };

  useEffect(() => {
    const taxableAmount = watchedPaymentAmount - watchedDiscountAmount;
    const gstAmount = Number((taxableAmount * 0.18).toFixed(2));
    const finalAmount = taxableAmount + gstAmount;

    setPaymentValue("gstAmount", gstAmount > 0 ? gstAmount : 0);
    setPaymentValue("finalAmount", finalAmount > 0 ? finalAmount : 0);

    if (watchedPaymentAmount > 0) {
      const discountPercentage = (
        (watchedDiscountAmount / watchedPaymentAmount) *
        100
      ).toFixed(2);
      setPaymentValue("discountPercentage", discountPercentage);
    } else {
      setPaymentValue("discountPercentage", 0);
    }
  }, [watchedPaymentAmount, watchedDiscountAmount, setPaymentValue]);

  return (
    <div className="flex min-w-0 w-full max-w-full flex-col gap-8">
      {isFinanceDayPass && (
        <SummaryCards
          columns={3}
          cards={[
            { label: "Total Clients", value: financeDayPassSummary?.totalClients ?? 0, color: "#1E3D73", icon: GroupsOutlined, iconBackground: "#EAF1FF" },
            { label: "Full Day Pass", value: financeDayPassSummary?.fullDay ?? 0, color: "#1E3D73", icon: WbSunnyOutlined, iconBackground: "#EAF1FF" },
            { label: "Half Day Pass", value: financeDayPassSummary?.halfDay ?? 0, color: "#1E3D73", icon: WbSunnyOutlined, iconBackground: "#EAF1FF" },
          ]}
        />
      )}
      {showVisitStatusTabs && !isFinanceDayPass && (
        <SummaryCards
          columns={6}
          cards={[
            { label: "Total Clients", value: externalClientSummary.total, color: "#1E3D73", icon: GroupsOutlined, iconBackground: "#EAF1FF" },
            { label: "Half Day Pass", value: externalClientSummary.halfDay, color: "#1E3D73", icon: WbSunnyOutlined, iconBackground: "#EAF1FF" },
            { label: "Full Day Pass", value: externalClientSummary.fullDay, color: "#1E3D73", icon: WbSunnyOutlined, iconBackground: "#EAF1FF" },
            { label: "Meeting Room", value: externalClientSummary.meetingRoom, color: "#1E3D73", icon: MeetingRoomOutlined, iconBackground: "#EAF1FF" },
            { label: "Checked-In", value: externalClientSummary.checkedIn, color: "#1E3D73", icon: LoginOutlined, iconBackground: "#EAF1FF" },
            { label: "Checked-Out", value: externalClientSummary.checkedOut, color: "#1E3D73", icon: LogoutOutlined, iconBackground: "#EAF1FF" },
          ]}
        />
      )}
      <div className="min-w-0 w-full max-w-full overflow-x-auto">
        <YearWiseTable
          containerClassName={`meeting-reports-table book-meetings-table manage-visitors-table ${
            filterToDayPass
              ? "visitor-team-members-table day-pass-external-clients-table"
              : ""
          }`}
          search={true}
          tableTitle={tableTitle || "External Visitors"}
          dateColumn={"dateOfVisit"}
          initialDateRange={initialClientDateRange}
          onDateFilterChange={handleClientDateFilterChange}
          loading={isVisitorsData}
          data={[
            ...(financeView
              ? visitorsData.filter((visitor) => hasRole(visitor, "Client"))
              : Array.from(
                  new Map(
                    visitorsData
                      .filter((visitor) => hasRole(visitor, "Client"))
                      .map((visitor) => [String(visitor._id), visitor]),
                  ).values(),
                ))
              .map((item, index) => {
                const latestVisit =
                  Array.isArray(item?.externalVisits) &&
                  item.externalVisits.length > 0
                    ? [...item.externalVisits]
                        .filter(
                          (visit) => {
                            const visitRoles = Array.isArray(visit?.visitorRoles)
                              ? visit.visitorRoles
                              : [];
                            return (
                              visit?.visitorFlag === "Client" ||
                              visitRoles.includes("Client") ||
                              [
                                "Meeting",
                                "Full-Day Pass",
                                "Half-Day Pass",
                              ].includes(visit?.visitorType)
                            );
                          },
                        )
                        .sort(
                          (a, b) =>
                            new Date(
                              b?.checkIn ||
                                b?.dateOfVisit ||
                                b?.createdAt ||
                                0,
                            ).getTime() -
                            new Date(
                              a?.checkIn ||
                                a?.dateOfVisit ||
                                a?.createdAt ||
                                0,
                            ).getTime(),
                        )[0] || null
                    : null;

                const latestCheckInBy = latestVisit?.checkedInBy;
                const latestCheckOutBy = latestVisit?.checkedOutBy;
                const checkInByName =
                  latestCheckInBy && typeof latestCheckInBy === "object"
                    ? `${latestCheckInBy.firstName || ""} ${latestCheckInBy.lastName || ""}`.trim()
                    : "";
                const checkOutByName =
                  latestCheckOutBy && typeof latestCheckOutBy === "object"
                    ? `${latestCheckOutBy.firstName || ""} ${latestCheckOutBy.lastName || ""}`.trim()
                    : "";
                const fallbackCheckInBy =
                  item?.checkedInBy && typeof item.checkedInBy === "object"
                    ? `${item.checkedInBy.firstName || ""} ${item.checkedInBy.lastName || ""}`.trim()
                    : "";
                const fallbackCheckOutBy =
                  item?.checkedOutBy && typeof item.checkedOutBy === "object"
                    ? `${item.checkedOutBy.firstName || ""} ${item.checkedOutBy.lastName || ""}`.trim()
                    : "";

                return {
                  srNo: financeView
                    ? (pagination.page - 1) * pagination.limit + index + 1
                    : index + 1,
                  mongoId: item._id,
                  latestExternalVisitId: latestVisit?._id || null,
                  firstName: item.firstName,
                  lastName: item.lastName,
                  name: `${item.firstName} ${item.lastName}`,
                  clientName:
                    item?.registeredClientCompany ||
                    item?.visitorCompany ||
                    item?.brandName ||
                    "N/A",
                  address: item.address,
                  phoneNumber: item.phoneNumber,
                  visitCount: item.visitCounts?.client ?? 0,
                  dateOfVisit: latestVisit?.dateOfVisit || item.dateOfVisit,
                  email: item.email,
                  // purposeOfVisit:
                  //   latestVisit?.visitorType || item.purposeOfVisit,
                  // purposeOfVisit: item.purposeOfVisit || "-",
                  // purposeOfVisit: item.purposeOfVisit || "-",
                  purposeOfVisit:
                    latestVisit?.purposeOfVisit ||
                    latestVisit?.visitorType ||
                    item.purposeOfVisit ||
                    item.visitorType ||
                    "-",
                  visitorType: normalizeVisitorType(
                    latestVisit?.visitorType ||
                      item?.visitorType ||
                      item?.purposeOfVisit,
                  ),
                  buildingName:
                    getBuildingName(latestVisit) !== "N/A"
                      ? getBuildingName(latestVisit)
                      : getBuildingName(item),
                  unitName:
                    getUnitName(latestVisit) !== "N/A"
                      ? getUnitName(latestVisit)
                      : getUnitName(item),
                  toMeet: !item?.toMeet
                    ? null
                    : `${item?.toMeet?.firstName} ${item?.toMeet?.lastName}`,
                  checkInRaw: latestVisit?.checkIn || item.checkIn,
                  checkInBy: checkInByName || fallbackCheckInBy || "-",
                  checkOutRaw: latestVisit?.checkOut ?? item.checkOut,
                  checkOutBy: checkOutByName || fallbackCheckOutBy || "-",
                  checkIn: latestVisit?.checkIn || item.checkIn,
                  checkOut: latestVisit?.checkOut
                    ? humanTime(latestVisit.checkOut)
                    : item.checkOut
                      ? humanTime(item.checkOut)
                      : "",
                  paymentStatus:
                    typeof latestVisit?.paymentStatus === "boolean"
                      ? latestVisit.paymentStatus
                        ? "Paid"
                        : "Unpaid"
                      : typeof item.paymentStatus === "string"
                        ? item.paymentStatus
                        : item.paymentStatus === true
                          ? "Paid"
                          : "Unpaid",
                  paymentAmount: latestVisit?.totalAmount
                    ? inrFormat(latestVisit.totalAmount)
                    : item.totalAmount
                      ? inrFormat(item.totalAmount)
                      : 0,
                  isMeeting: isMeetingVisit(latestVisit || item),
                  meetingPaymentDetails: (latestVisit || item).meetingPaymentDetails,
                  paymentDetails: getDayPassPaymentDetails(latestVisit || item),
                  rawPaymentAmount: latestVisit?.amount ?? item.amount ?? 0,
                  gstAmount: latestVisit?.gstAmount ?? item.gstAmount ?? 0,
                  discountAmount: latestVisit?.discount ?? item.discount ?? 0,
                  discountPercentage:
                    latestVisit?.discountPercentage ??
                    item.discountPercentage ??
                    0,
                  finalAmount:
                    latestVisit?.totalAmount ?? item.totalAmount ?? 0,
                  paymentMode:
                    latestVisit?.paymentMode || item.paymentMode || "N/A",
                  // paymentVerification: item.paymentVerification || "N/A",
                  paymentVerification:
                    latestVisit?.paymentVerification ||
                    item.paymentVerification ||
                    "Pending",
                  financeStatus: getFinanceStatus({
                    paymentStatus:
                      typeof latestVisit?.paymentStatus === "boolean"
                        ? latestVisit.paymentStatus
                          ? "Paid"
                          : "Unpaid"
                        : typeof item.paymentStatus === "string"
                          ? item.paymentStatus
                          : item.paymentStatus === true
                            ? "Paid"
                            : "Unpaid",
                    paymentVerification:
                      latestVisit?.paymentVerification ||
                      item.paymentVerification ||
                      "Pending",
                  }),
                  paymentDate: latestVisit?.updatedAt || item.updatedAt || null,
                  paymentProof:
                    latestVisit?.paymentProof?.url ||
                    item?.paymentProof?.url ||
                    "",
                  meetingId: item?.meeting?._id || null,
                  registeredClientCompany:
                    item?.registeredClientCompany || "N/A",
                  brandName: item?.brandName || "N/A",
                  visitorCompany: item.visitorCompany || "N/A",
                  // visitorType: latestVisit?.visitorType || item.visitorType,
                  gender: item?.gender || "N/A",
                  state: getStateName(item?.state || item?.hoState),
                  city: item?.city || item?.hoCity || "N/A",
                  sector: item?.sector || "N/A",
                  gstNumber: item?.gstNumber || "N/A",
                  gstFile: item?.gstFile?.link || "",
                  panNumber: item?.panNumber || "N/A",
                  panFile: item?.panFile?.link || "",
                  idType: item?.idProof?.idType || "N/A",
                  idNumber: item?.idProof?.idNumber || "N/A",
                  aadharFile: item?.otherFile?.link || "",
                  otherFile: item?.otherFile?.link || "",
                };
              })
              .filter((item) =>
                filterToDayPass
                  ? isDayPassVisitor(item?.purposeOfVisit) ||
                    isDayPassVisitor(item?.visitorType)
                  : true,
              )
              .filter((item) => {
                if (!showVisitStatusTabs || isFinanceDayPass || activeVisitStatus === "all") {
                  return true;
                }
                if (activeVisitStatus === "half-day") {
                  return item.visitorType === "Half-Day Pass";
                }
                if (activeVisitStatus === "full-day") {
                  return item.visitorType === "Full-Day Pass";
                }
                if (activeVisitStatus === "meeting-room") {
                  return isMeetingVisit(item);
                }
                if (activeVisitStatus === "check-in") {
                  return item.checkInRaw && !item.checkOutRaw;
                }
                return Boolean(item.checkOutRaw);
              }),
          ]}
          columns={visitorsColumns}
          handleClick={handleAddAsset}
          exportData={financeStatusMenu || showVisitStatusTabs || filterToDayPass}
          exportButtonVariant="light"
          toolbarTabs={isFinanceDayPass ? FINANCE_DAY_PASS_TABS : showVisitStatusTabs ? VISIT_STATUS_TABS : undefined}
          activeToolbarTab={isFinanceDayPass || showVisitStatusTabs ? activeVisitStatus : undefined}
          onToolbarTabChange={isFinanceDayPass ? handleVisitStatusChange : setActiveVisitStatus}
          searchAlignment={isFinanceDayPass ? "left" : undefined}
          serverPagination={financeView}
          pageSizeOptions={PAGE_SIZE_OPTIONS}
          paginationPageSize={pagination.limit}
          paginationPage={pagination.page}
          paginationTotal={pagination.total}
          onPaginationPageChange={(page) =>
            setPagination((current) => ({ ...current, page }))
          }
          onPaginationPageSizeChange={(limit) =>
            setPagination((current) =>
              current.limit === limit
                ? current
                : { ...current, page: 1, limit },
            )
          }
          serverSearch={financeView}
          searchValue={visitorSearch}
          onSearchChange={handleVisitorSearchChange}
          rowHeight={46}
          hideHeaderDivider
        />
      </div>
      <CommonManageModal
        open={isModalOpen}
        onClose={handleCloseModal}
        onReset={resetEditVisitorForm}
        formId="external-visitor-edit-form"
        submitLabel={isPending ? "Saving..." : "Update Visitor"}
        submitDisabled={isPending}
        mode={isEditing ? "edit" : "view"}
      >
        <div className="flex flex-col gap-4">
          <form id="external-visitor-edit-form" onSubmit={handleSubmit(submit)}>
            {!isVisitorsData ? (
              <div className={isEditing ? "grid grid-cols-1 gap-4 sm:grid-cols-2" : "flex flex-col gap-3"}>
                <ExternalClientDetailSection title="Client Details" icon={MdOutlinePerson} isEditing={isEditing}>
                <div className={isEditing ? "contents" : "grid grid-cols-1 gap-4"}>
                {/* First Name */}
                {isEditing ? (
                  <Controller
                    name="firstName"
                    control={control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        size="small"
                        label="First Name"
                        fullWidth
                      />
                    )}
                  />
                ) : (
                  <DetalisFormatted
                    title="First Name"
                    detail={selectedVisitor.firstName}
                  />
                )}

                {/* Last Name */}
                {isEditing ? (
                  <Controller
                    name="lastName"
                    control={control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        size="small"
                        label="Last Name"
                        fullWidth
                      />
                    )}
                  />
                ) : (
                  <DetalisFormatted
                    title="Last Name"
                    detail={selectedVisitor.lastName}
                  />
                )}
                {/* Email */}
                {isEditing ? (
                  <Controller
                    name="email"
                    control={control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        size="small"
                        label="Email"
                        type="email"
                        fullWidth
                      />
                    )}
                  />
                ) : (
                  <DetalisFormatted
                    title="Email"
                    detail={selectedVisitor.email}
                  />
                )}

                {/* Phone Number */}
                {isEditing ? (
                  <Controller
                    name="phoneNumber"
                    control={control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        size="small"
                        label="Phone Number"
                        type="tel"
                        fullWidth
                      />
                    )}
                  />
                ) : (
                  <DetalisFormatted
                    title="Phone Number"
                    detail={selectedVisitor.phoneNumber}
                  />
                )}

                {!isEditing && (
                  <DetalisFormatted
                    title="Gender"
                    detail={selectedVisitor.gender}
                  />
                )}

                {/* Purpose of Visit */}
                {isEditing ? (
                  <Controller
                    name="purposeOfVisit"
                    control={control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        size="small"
                        label="Purpose of Visit"
                        fullWidth
                      />
                    )}
                  />
                ) : (
                  <DetalisFormatted
                    title="Purpose of Visit"
                    detail={selectedVisitor.purposeOfVisit}
                  />
                )}

                {!isEditing && (
                  <>
                    <DetalisFormatted
                      title="Building"
                      detail={selectedVisitor.buildingName || "N/A"}
                    />
                    <DetalisFormatted
                      title="Unit"
                      detail={selectedVisitor.unitName || "N/A"}
                    />
                  </>
                )}

                </div>
                </ExternalClientDetailSection>
                <ExternalClientDetailSection title="Company Details" icon={MdOutlineBusinessCenter} isEditing={isEditing}>
                <div className={isEditing ? "contents" : "grid grid-cols-1 gap-4"}>
                {/* Brand name */}
                {isEditing ? (
                  <Controller
                    name="brandName"
                    control={control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        size="small"
                        label="Brand Name"
                        fullWidth
                      />
                    )}
                  />
                ) : (
                  <DetalisFormatted
                    title="Brand Name"
                    detail={selectedVisitor.brandName}
                  />
                )}
                {/* Registered client company */}
                {isEditing ? (
                  <Controller
                    name="registeredClientCompany"
                    control={control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        size="small"
                        label="Registered Company"
                        fullWidth
                      />
                    )}
                  />
                ) : (
                  <DetalisFormatted
                    title="Registered Company"
                    detail={selectedVisitor.registeredClientCompany}
                  />
                )}

                {!isEditing && (
                  <>
                    <DetalisFormatted
                      title="State"
                      detail={getStateName(selectedVisitor.state)}
                      // detail={selectedVisitor.state}
                    />
                    <DetalisFormatted
                      title="City"
                      detail={selectedVisitor.city}
                    />
                    <DetalisFormatted
                      title="Sector"
                      detail={selectedVisitor.sector}
                    />
                  </>
                )}
                </div>
                </ExternalClientDetailSection>
                <ExternalClientDetailSection title="GST" icon={MdOutlineBusinessCenter} isEditing={isEditing}>
                {!isEditing && (
                  <>
                    <DetalisFormatted
                      title="GST Number"
                      detail={selectedVisitor.gstNumber}
                    />
                    <DetalisFormatted
                      title="Upload File"
                      detail={renderFileLink(selectedVisitor.gstFile)}
                    />
                  </>
                )}
                </ExternalClientDetailSection>
                <ExternalClientDetailSection title="Verification" icon={MdOutlineVerifiedUser} isEditing={isEditing}>
                {!isEditing && (
                  <>
                    <DetalisFormatted
                      title="ID Type"
                      detail={selectedVisitor.idType}
                    />
                    <DetalisFormatted
                      title="ID Number"
                      detail={selectedVisitor.idNumber}
                    />
                    <DetalisFormatted
                      title="Upload File"
                      detail={renderFileLink(selectedVisitor.otherFile)}
                    />
                  </>
                )}
                </ExternalClientDetailSection>

                <ExternalClientDetailSection title="Others" icon={MdOutlineEventNote} isEditing={isEditing}>
                <div className={isEditing ? "contents" : "grid grid-cols-1 gap-4"}>

                {/* date of visit */}
                {isEditing ? (
                  <LocalizationProvider dateAdapter={AdapterDayjs}>
                    <Controller
                      name="dateOfVisit"
                      control={control}
                      render={({ field }) => {
                        const selectedDate = field.value
                          ? dayjs(field.value)
                          : null;

                        return (
                          <DatePicker
                            {...field}
                            format="DD-MM-YYYY"
                            label="Date of Visit"
                            value={selectedDate}
                            onChange={(value) => field.onChange(value)}
                            shouldDisableDate={(date) => {
                              if (
                                selectedDate?.isValid() &&
                                date.isSame(selectedDate, "day")
                              ) {
                                return false;
                              }

                              if (canEditVisitSchedule) {
                                return false;
                              }

                              return date.isBefore(
                                dayjs().startOf("day"),
                                "day",
                              );
                            }}
                            slotProps={{
                              textField: {
                                fullWidth: true,
                                size: "small",
                                error: false,
                                helperText: "",
                              },
                            }}
                          />
                        );
                      }}
                    />
                  </LocalizationProvider>
                ) : (
                  <DetalisFormatted
                    title="Date of Visit"
                    detail={humanDate(selectedVisitor.dateOfVisit)}
                  />
                )}

                {/* checkin time */}
                <LocalizationProvider dateAdapter={AdapterDayjs}>
                  {isEditing ? (
                    <Controller
                      name="checkInRaw"
                      control={control}
                      render={({ field }) => (
                        <TimePicker
                          label="Checkin Time"
                          value={field.value ? dayjs(field.value) : null}
                          onChange={field.onChange}
                          slotProps={{ textField: { size: "small", fullWidth: true } }}
                          renderInput={(params) => (
                            <TextField {...params} size="small" fullWidth />
                          )}
                        />
                      )}
                    />
                  ) : (
                    <DetalisFormatted
                      title="Checkin Time"
                      detail={humanTime(selectedVisitor?.checkInRaw)}
                    />
                  )}
                </LocalizationProvider>

                {/* checkinby */}
                {isEditing ? (
                  <Controller
                    name="checkInBy"
                    control={control}
                    disabled
                    render={({ field }) => (
                      <TextField
                        {...field}
                        size="small"
                        label="Checkin By"
                        fullWidth
                      />
                    )}
                  />
                ) : (
                  <DetalisFormatted
                    title="Checkin By"
                    detail={selectedVisitor?.checkInBy}
                  />
                )}
                {/* payment status */}
                {/* {!isEditing && (
                  <DetalisFormatted
                    title="Payment Status"
                    detail={selectedVisitor?.paymentStatus}
                  />
                )} */}
                {/* payment mode */}
                {/* {!isEditing && (
                  <DetalisFormatted
                    title="Payment Mode"
                    detail={selectedVisitor?.paymentMode}
                  />
                )} */}

                {/* Checkout time */}
                <LocalizationProvider dateAdapter={AdapterDayjs}>
                  {isEditing ? (
                    <Controller
                      name="checkOutRaw"
                      control={control}
                      render={({ field }) => (
                        <TimePicker
                          label="Checkout Time"
                          value={field.value ? dayjs(field.value) : null}
                          onChange={field.onChange}
                          slotProps={{ textField: { size: "small", fullWidth: true } }}
                          renderInput={(params) => (
                            <TextField {...params} size="small" fullWidth />
                          )}
                          shouldDisableTime={(time, view) => {
                            const startTime =
                              editedCheckInRaw || selectedVisitor?.checkIn;
                            const timeValue = time?.$d;

                            if (!startTime || !timeValue) return false;

                            const startDate = new Date(startTime);

                            if (view === "hours") {
                              return (
                                timeValue.getHours() < startDate.getHours()
                              );
                            }

                            if (view === "minutes") {
                              const selectedHour = field.value
                                ? new Date(field.value).getHours()
                                : null;

                              return (
                                selectedHour === startDate.getHours() &&
                                timeValue.getMinutes() < startDate.getMinutes()
                              );
                            }

                            // Disable AM/PM
                            //   const currentHour = time.$d.getHours();
                            //    const selectedHour = field.value
                            //   ? new Date(field.value).getHours()
                            //   : null;

                            //   console.log("curr")

                            // if (selectedHour !== null) {

                            //   const isPMSelected = selectedHour >= 12;
                            //   const isAMSelected = selectedHour < 12;

                            //   // Disable AM hours (0–11) if PM is selected
                            //   if (isPMSelected && currentHour < 12) return true;

                            //   // Disable PM hours (12–23) if AM is selected
                            //   if (isAMSelected && currentHour >= 12) return true;
                            // }

                            return false;
                          }}
                        />
                      )}
                    />
                  ) : (
                    <DetalisFormatted
                      title="Checkout Time"
                      detail={
                        selectedVisitor?.checkOutRaw
                          ? humanTime(selectedVisitor.checkOutRaw)
                          : ""
                      }
                    />
                  )}
                </LocalizationProvider>
                {/* checkoutby */}
                {isEditing ? (
                  <Controller
                    name="checkOutBy"
                    control={control}
                    disabled
                    render={({ field }) => (
                      <TextField
                        {...field}
                        size="small"
                        label="Checkout By"
                        fullWidth
                      />
                    )}
                  />
                ) : (
                  <>
                    <DetalisFormatted
                      title="Checkout By"
                      detail={selectedVisitor?.checkOutBy}
                    />
                  </>
                )}
              </div>
                </ExternalClientDetailSection>
                {!isEditing && (
                  <FormSection title="Payment Details" icon={MdOutlinePayments} fullWidth bodyClassName="!grid !grid-cols-1 !gap-3 !p-4">
                    {selectedVisitor.isMeeting ? (
                      <MeetingPaymentDetails revenue={selectedVisitor.meetingPaymentDetails} showFinanceDetails={false} />
                    ) : (
                      <DayPassPaymentDetails revenue={selectedVisitor.paymentDetails} showFinanceDetails={false} showHeading={false} />
                    )}
                  </FormSection>
                )}
              </div>
            ) : (
              []
            )}

          </form>
        </div>
      </CommonManageModal>
      <MuiModal
        open={openPaymentModal}
        onClose={handleClosePaymentModal}
        hideHeader
        widthClass="w-[min(94vw,760px)]"
        contentClassName="flex min-h-0 flex-auto flex-col overflow-hidden p-0"
      >
        <form
          className="flex min-h-0 flex-auto flex-col overflow-hidden border-t-4 border-[#1E3D73]"
          onSubmit={handlePaymentSubmit((data) => {
            if (!paymentVisitor?.mongoId) {
              toast.error("Payment details are not linked with this visitor");
              return;
            }

            const formData = new FormData();
            formData.append("amount", data?.paymentAmount || 0);
            formData.append("paymentMode", data?.paymentType || "");
            formData.append("paymentStatus", data?.paymentStatus || "");
            formData.append("gstAmount", data?.gstAmount || 0);
            formData.append("visitorId", paymentVisitor?.mongoId);
            formData.append(
              "externalVisitId",
              paymentVisitor?.latestExternalVisitId || "",
            );
            formData.append(
              "visitorType",
              paymentVisitor?.visitorType ||
                paymentVisitor?.purposeOfVisit ||
                "",
            );
            formData.append(
              "purposeOfVisit",
              paymentVisitor?.purposeOfVisit || "",
            );
            formData.append("discount", data?.discountAmount || 0);

            if (data?.paymentProof) {
              formData.append("paymentProof", data.paymentProof);
            }

            updatePayment(formData);
          })}
        >
          <header className="flex shrink-0 items-center gap-3 border-b-2 border-[#c4c9d1] bg-white px-4 py-4">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#1E3D73] text-white shadow-md">
              <MdOutlinePayments aria-hidden="true" size={20} />
            </div>
            <h2 className="text-[1.35rem] font-pmedium uppercase leading-[1.5] text-[#1E3D73]">
              Update Payment Details
            </h2>
            <button
              type="button"
              aria-label="Close payment details"
              onClick={handleClosePaymentModal}
              className="ml-auto rounded-md p-1 text-[#7b8794] transition-colors hover:bg-[#fee2e2] hover:text-[#dc2626]"
            >
              <IoMdClose size={19} />
            </button>
          </header>

          <div className="min-h-0 flex-auto space-y-4 overflow-y-auto bg-white p-5">
            <FormSection
              title="Payment Details"
              icon={MdOutlinePayments}
              fullWidth
              bodyClassName="!grid !grid-cols-1 !gap-4 !p-4"
            >
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Controller
                  name="paymentAmount"
                  control={paymentControl}
                  rules={{ required: "Amount is required" }}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      label="Amount"
                      type="number"
                      size="small"
                      fullWidth
                      error={!!paymentErrors.paymentAmount}
                      helperText={paymentErrors.paymentAmount?.message}
                    />
                  )}
                />
                <Controller
                  name="gstAmount"
                  control={paymentControl}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      disabled
                      label="GST Amount (18%)"
                      type="number"
                      size="small"
                      fullWidth
                      error={!!paymentErrors.gstAmount}
                      helperText={paymentErrors.gstAmount?.message}
                    />
                  )}
                />
                <Controller
                  name="discountAmount"
                  control={paymentControl}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      label="Discount Amount"
                      type="number"
                      size="small"
                      fullWidth
                      error={!!paymentErrors.discountAmount}
                      helperText={paymentErrors.discountAmount?.message}
                    />
                  )}
                />
                <Controller
                  name="discountPercentage"
                  control={paymentControl}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      disabled
                      label="Discount %"
                      type="number"
                      size="small"
                      fullWidth
                      error={!!paymentErrors.discountPercentage}
                      helperText={paymentErrors.discountPercentage?.message}
                    />
                  )}
                />
                <div className="sm:col-span-2">
                  <Controller
                    name="finalAmount"
                    control={paymentControl}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        disabled
                        label="Final Amount"
                        type="number"
                        size="small"
                        fullWidth
                        error={!!paymentErrors.finalAmount}
                        helperText={paymentErrors.finalAmount?.message}
                      />
                    )}
                  />
                </div>
                <Controller
                  name="paymentType"
                  control={paymentControl}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      size="small"
                      label="Payment Type"
                      select
                      fullWidth
                    >
                      <MenuItem value="" disabled>
                        Select Payment Type
                      </MenuItem>
                      {paymentModes.map((p) => (
                        <MenuItem key={p} value={p}>
                          {p}
                        </MenuItem>
                      ))}
                    </TextField>
                  )}
                />
                <Controller
                  name="paymentStatus"
                  control={paymentControl}
                  rules={{ required: "Payment status is required" }}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      select
                      label="Payment Status"
                      size="small"
                      fullWidth
                      error={!!paymentErrors.paymentStatus}
                      helperText={paymentErrors.paymentStatus?.message}
                    >
                      <MenuItem value="Paid">Paid</MenuItem>
                      <MenuItem value="Unpaid">Unpaid</MenuItem>
                    </TextField>
                  )}
                />
                <div className="sm:col-span-2">
                  <Controller
                    name="paymentProof"
                    control={paymentControl}
                    render={({ field }) => (
                      <UploadFileInput
                        value={field.value}
                        label="Add Payment Proof"
                        onChange={field.onChange}
                        allowedExtensions={["pdf", "jpg", "jpeg", "png"]}
                        previewType="pdf"
                      />
                    )}
                  />
                </div>
                <p className="text-xs sm:col-span-2">
                  Add payment proof as: PDF, JPG, JPEG or PNG. Name it
                  DD-MM-YYYY_(Customer Name).
                </p>
              </div>
            </FormSection>
          </div>

          <footer className="flex shrink-0 justify-between gap-3 border-t border-[#d1d7e0] bg-white px-5 py-4">
            <button
              type="button"
              onClick={handleResetPaymentForm}
              className="inline-flex items-center gap-2 rounded-md border border-[#1E3D73] px-4 py-2 text-sm text-[#1E3D73] transition-colors hover:bg-[#eff6ff]"
            >
              <MdOutlineReplay size={18} />
              Reset
            </button>
            <PrimaryButton
              disabled={isPaymentPending}
              title="Save Payment Details"
              type="submit"
            />
          </footer>
        </form>
      </MuiModal>
    </div>
  );
};

export default ExternalClients;

// import { useEffect, useState } from "react";
// import AgTable from "../../components/AgTable";
// import PrimaryButton from "../../components/PrimaryButton";
// import { useQuery, useMutation } from "@tanstack/react-query";
// import useAxiosPrivate from "../../hooks/useAxiosPrivate";
// import humanTime from "../../utils/humanTime";
// import DetalisFormatted from "../../components/DetalisFormatted";
// import MuiModal from "../../components/MuiModal";
// import { Controller, useForm } from "react-hook-form";
// import { MenuItem, TextField } from "@mui/material";
// import { TimePicker } from "@mui/x-date-pickers";
// import { LocalizationProvider } from "@mui/x-date-pickers";
// import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
// import dayjs from "dayjs";
// import { queryClient } from "../../main";
// import { toast } from "sonner";
// import { MdOutlineRemoveRedEye } from "react-icons/md";
// import ThreeDotMenu from "../../components/ThreeDotMenu";
// import { inrFormat } from "../../utils/currencyFormat";
// import PageFrame from "../../components/Pages/PageFrame";
// import YearWiseTable from "../../components/Tables/YearWiseTable";
// import useAuth from "../../hooks/useAuth";
// import UploadFileInput from "../../components/UploadFileInput";
// import humanDate from "../../utils/humanDateForamt";

// const ExternalClients = ({
//   tableTitle = "External Clients",
//   filterToDayPass = false,
//   financeStatusMenu = false,
// }) => {
//   const axios = useAxiosPrivate();
//   const { auth } = useAuth();
//   const [modalMode, setModalMode] = useState("add");
//   const [isModalOpen, setIsModalOpen] = useState(false);

//   const [selectedVisitor, setSelectedVisitor] = useState([]);
//   const [isEditing, setIsEditing] = useState(false);
//   const [openPaymentModal, setOpenPaymentModal] = useState(false);
//   const [paymentVisitor, setPaymentVisitor] = useState(null);

//   const renderFileLink = (fileLink) => {
//     if (!fileLink) return "—";

//     return (
//       <a
//         href={fileLink}
//         target="_blank"
//         rel="noreferrer"
//         className="text-primaryBlue underline"
//       >
//         View File
//       </a>
//     );
//   };

//   const { data: visitorsData = [], isPending: isVisitorsData } = useQuery({
//     queryKey: ["clients"],
//     queryFn: async () => {
//       try {
//         const response = await axios.get("/api/visitors/fetch-visitors");
//         return response.data;
//       } catch (error) {
//         throw new Error(error.response.data.message);
//       }
//     },
//   });
//   const { data: unitsData = [] } = useQuery({
//     queryKey: ["unitsData"],
//     queryFn: async () => {
//       try {
//         const response = await axios.get("/api/company/fetch-units");
//         return response.data || [];
//       } catch (error) {
//         console.error("Error fetching units data:", error);
//         return [];
//       }
//     },
//   });

//   const { handleSubmit, reset, control, setValue } = useForm({
//     defaultValues: {
//       firstName: "",
//       lastName: "",
//       name: "",
//       email: "",
//       phoneNumber: "",
//       purposeOfVisit: "",
//       toMeet: "",
//       date: "",
//       checkIn: "",
//       checkInBy: "",
//       checkOut: "",
//       checkOutBy: "",
//       checkOutRaw: null,
//       paymentStatus: "",
//       paymentAmount: 0,
//       paymentMode: "",
//       brandName: "",
//       gender: "",
//       state: "",
//       city: "",
//       sector: "",
//       gstNumber: "",
//       gstFile: "",
//       panNumber: "",
//       panFile: "",
//       idType: "",
//       idNumber: "",
//       otherFile: "",
//       registeredClientCompany: "",
//     },
//   });
//   const handleEditToggle = () => {
//     if (!isEditing && selectedVisitor) {
//       reset({
//         id: selectedVisitor?.mongoId,
//         firstName: selectedVisitor.firstName || "",
//         lastName: selectedVisitor.lastName || "",
//         name: `${selectedVisitor.firstName} ${selectedVisitor.lastName}`,
//         address: selectedVisitor.address || "",
//         email: selectedVisitor.email || "",
//         phoneNumber: selectedVisitor.phoneNumber || "",
//         purposeOfVisit: selectedVisitor.purposeOfVisit || "",
//         toMeet: selectedVisitor.toMeet || "",
//         checkIn: selectedVisitor.checkIn ? selectedVisitor.checkIn : "",
//         checkInBy: selectedVisitor.checkInBy || "",
//         checkOut: selectedVisitor.checkOut ? selectedVisitor.checkOut : "",
//         checkOutBy: selectedVisitor.checkOutBy || "",
//         checkOutRaw: selectedVisitor?.checkOutRaw
//           ? dayjs(selectedVisitor.checkOutRaw)
//           : null,
//         gender: selectedVisitor.gender || "",
//         state: selectedVisitor.state || "",
//         city: selectedVisitor.city || "",
//         sector: selectedVisitor.sector || "",
//         gstNumber: selectedVisitor.gstNumber || "",
//         gstFile: selectedVisitor.gstFile || "",
//         panNumber: selectedVisitor.panNumber || "",
//         panFile: selectedVisitor.panFile || "",
//         idType: selectedVisitor.idType || "",
//         idNumber: selectedVisitor.idNumber || "",
//         otherFile: selectedVisitor.otherFile || "",
//       });
//     }
//     setIsEditing(!isEditing);
//   };

//   const { mutate, isPending } = useMutation({
//     mutationFn: async (updatedData) => {
//       const response = await axios.patch(
//         `/api/visitors/update-visitor/${selectedVisitor.mongoId}`,
//         updatedData,
//       );
//       return response.data;
//     },
//     onSuccess: () => {
//       queryClient.invalidateQueries({ queryKey: ["clients"] });
//       toast.success("Visitor updated successfully");
//       handleCloseModal();
//     },
//     onError: (error) => {
//       toast.error(error.response.data.message || "Update failed");
//     },
//   });

//   const {
//     handleSubmit: handlePaymentSubmit,
//     control: paymentControl,
//     reset: resetPaymentForm,
//     formState: { errors: paymentErrors },
//     watch: paymentWatch,
//     setValue: setPaymentValue,
//   } = useForm({
//     defaultValues: {
//       paymentAmount: "",
//       gstAmount: "",
//       discountAmount: "",
//       discountPercentage: "",
//       finalAmount: "",
//       paymentType: "",
//       paymentStatus: "",
//       paymentProof: "",
//     },
//   });

//   const watchedPaymentAmount = Number(paymentWatch("paymentAmount") || 0);
//   const watchedGstAmount = Number(paymentWatch("gstAmount") || 0);
//   const watchedDiscountAmount = Number(paymentWatch("discountAmount") || 0);

//   const { isPending: isPaymentPending, mutate: updatePayment } = useMutation({
//     mutationKey: ["visitor-payment"],
//     mutationFn: async (data) => {
//       const response = await axios.patch(
//         `/api/visitors/payment/${data.get("visitorId")}`,
//         data,
//         {
//           headers: {
//             "Content-Type": "multipart/form-data",
//           },
//         },
//       );
//       return response.data;
//     },
//     onSuccess: () => {
//       toast.success("Payment details updated successfully");
//       queryClient.invalidateQueries({ queryKey: ["clients"] });
//       handleClosePaymentModal();
//     },
//     onError: (error) => {
//       toast.error(error?.response?.data?.message || "Payment update failed");
//     },
//   });

//   const paymentModes = [
//     "UPI",
//     "Cash",
//     "Cheque",
//     "NEFT",
//     "RTGS",
//     "IMPS",
//     "Credit Card",
//     "ETC",
//   ];

//   const isPaymentCompleted = (status) => {
//     if (typeof status === "boolean") return status;
//     if (!status) return false;
//     return ["paid", "completed"].includes(String(status).toLowerCase());
//   };

//   const isDayPassVisitor = (visitorType) => {
//     if (!visitorType) return false;
//     return String(visitorType).toLowerCase().includes("day pass");
//   };

//   const getBuildingName = (visitor) => {
//     if (!visitor) return "N/A";
//     if (visitor?.building?.buildingName) return visitor.building.buildingName;
//     if (visitor?.location?.buildingName) return visitor.location.buildingName;
//     if (visitor?.location?.building?.buildingName) {
//       return visitor.location.building.buildingName;
//     }
//     if (visitor?.unit?.building?.buildingName) {
//       return visitor.unit.building.buildingName;
//     }
//     if (typeof visitor?.building === "string") {
//       const matchedBuilding = auth?.user?.company?.workLocations?.find(
//         (loc) => loc?._id === visitor.building,
//       );
//       return matchedBuilding?.buildingName || "N/A";
//     }
//     if (typeof visitor?.location === "string") {
//       const matchedLocation = auth?.user?.company?.workLocations?.find(
//         (loc) => loc?._id === visitor.location,
//       );
//       return matchedLocation?.buildingName || "N/A";
//     }
//     return "N/A";
//   };

//   const getUnitName = (visitor) => {
//     if (!visitor) return "N/A";
//     if (visitor?.unit?.unitNo) return visitor.unit.unitNo;
//     if (visitor?.unitNo) return visitor.unitNo;
//     if (typeof visitor?.unit === "string") {
//       const matchedUnit = unitsData?.find(
//         (unit) =>
//           unit?._id === visitor.unit || unit?.unit?._id === visitor.unit,
//       );
//       return (
//         matchedUnit?.unitNo ||
//         matchedUnit?.unit?.unitNo ||
//         matchedUnit?.name ||
//         "N/A"
//       );
//     }
//     return "N/A";
//   };
//   const visitorsColumns = [
//     { field: "srNo", headerName: "Sr No", sort: "desc" },
//     // { field: "firstName", headerName: "First Name" },
//     // { field: "lastName", headerName: "Last Name" },
//     { field: "name", headerName: "Name" },
//     // { field: "email", headerName: "Email" },
//     // { field: "phoneNumber", headerName: "Phone No" },
//     {
//       field: "purposeOfVisit",
//       headerName: "Purpose",
//     },
//     { field: "dateOfVisit", headerName: "Date of Visit" },
//     {
//       field: "checkIn",
//       headerName: "Check In",
//       cellRenderer: (params) => humanTime(params.value),
//     },
//     // { field: "checkInBy", headerName: "Check In By" },
//     { field: "checkOut", headerName: "Checkout" },
//     // { field: "checkOutBy", headerName: "Check Out By" },
//     // {
//     //   field: "paymentStatus",
//     //   headerName: "Payment Status",
//     //   cellRenderer: ({ value }) => (
//     //     <Chip
//     //       label={value}
//     //       sx={{
//     //         backgroundColor: value === "Paid" ? "#D1FAE5" : "#FECACA", // green-100 / red-100
//     //         color: value === "Paid" ? "#047857" : "#B91C1C", // green-700 / red-700
//     //         fontWeight: "bold",
//     //       }}
//     //     />
//     //   ),
//     // },
//     // { field: "paymentAmount", headerName: "Amount (INR)" },
//     // { field: "paymentMode", headerName: "Mode" },

//     {
//       field: "actions",
//       headerName: "Actions",
//       pinned: "right",
//       cellRenderer: (params) => {
//         // const menuItems = [
//         //   // {
//         //   //   label: "View details",
//         //   //   onClick: () => handleDetailsClick({ ...params.data }),
//         //   // },
//         //   {
//         //     label: "Edit",
//         //     onClick: () => {
//         //       setSelectedVisitor(params.data);
//         //       setModalMode("edit");
//         //       setIsEditing(true);
//         //       setIsModalOpen(true);
//         //     },
//         //   },
//         //   ...(params.data.visitorType !== "Meeting" &&
//         //   !isPaymentCompleted(params.data.paymentStatus)
//         //     ? [
//         //         {
//         //           label: "Update Payment Details",
//         //           onClick: () => handleOpenPaymentModal(params.data),
//         //         },
//         //       ]
//         //     : []),
//         // ];

//          const isPaid = isPaymentCompleted(params.data.paymentStatus);
//         const verificationStatus = String(
//           params.data.paymentVerification || "",
//         ).toLowerCase();

//         const menuItems = financeStatusMenu
//           ? [
//               !isPaid && {
//                 label: "Wait for Payment",
//               },
//               isPaid &&
//                 verificationStatus !== "verified" && {
//                   label: "Review / Verify",
//                 },
//               isPaid &&
//                 verificationStatus === "verified" && {
//                   label: "Completed",
//                 },
//             ].filter(Boolean)
//           : [
//               {
//                 label: "Edit",
//                 onClick: () => {
//                   setSelectedVisitor(params.data);
//                   setModalMode("edit");
//                   setIsEditing(true);
//                   setIsModalOpen(true);
//                 },
//               },
//               ...(params.data.visitorType !== "Meeting" && !isPaid
//                 ? [
//                     {
//                       label: "Update Payment Details",
//                       onClick: () => handleOpenPaymentModal(params.data),
//                     },
//                   ]
//                 : []),
//             ];

//         return (
//           <div className="flex items-center gap-2">
//             <div
//               role="button"
//               onClick={() => handleDetailsClick({ ...params.data })}
//               className="p-2 rounded-full hover:bg-borderGray cursor-pointer"
//             >
//               <MdOutlineRemoveRedEye />
//             </div>
//             <div
//               role="button"
//               disabled={params.data.checkOut}
//               onClick={(e) => {
//                 e.stopPropagation(); // Prevent row selection on click
//               }}
//               className="rounded-full w-fit hover:bg-borderGray"
//             >
//               <ThreeDotMenu menuItems={menuItems} />
//             </div>
//           </div>
//         );
//       },
//     },
//   ];

//   useEffect(() => {
//     if (selectedVisitor) {
//       setValue("firstName", selectedVisitor.firstName || "");
//       setValue("lastName", selectedVisitor.lastName || "");
//       setValue("name", selectedVisitor.name || "");
//       setValue("email", selectedVisitor.email || "");
//       setValue("phoneNumber", selectedVisitor.phoneNumber || "");
//       setValue("purposeOfVisit", selectedVisitor.purposeOfVisit || "");
//       setValue("dateOfVisit", selectedVisitor.dateOfVisit || "");
//       setValue("checkInRaw", selectedVisitor.checkInRaw || "");
//       setValue("checkInBy", selectedVisitor.checkInBy || "");

//       setValue("checkOutBy", selectedVisitor.checkOutBy || "");
//       setValue(
//         "checkOutRaw",
//         selectedVisitor.checkOutRaw ? dayjs(selectedVisitor.checkOutRaw) : null,
//       );
//       setValue("paymentStatus", selectedVisitor.paymentStatus || "");
//       setValue("brandName", selectedVisitor.brandName || "");
//       setValue(
//         "registeredClientCompany",
//         selectedVisitor.registeredClientCompany || "",
//       );
//     }
//   }, [selectedVisitor, setValue]);

//   const handleDetailsClick = (asset) => {
//     setSelectedVisitor(asset);
//     setModalMode("view");
//     setIsModalOpen(true);
//   };

//   const handleAddAsset = () => {
//     setModalMode("add");
//     setSelectedVisitor(null);
//     setIsModalOpen(true);
//   };

//   const submit = async (data) => {
//     if (isEditing && selectedVisitor) {
//       const checkInDate = selectedVisitor.checkIn
//         ? dayjs(selectedVisitor.checkIn)
//         : null;
//       const checkOutRaw = data.checkOutRaw ? dayjs(data.checkOutRaw) : null;

//       const combinedCheckout =
//         checkInDate && checkOutRaw
//           ? checkInDate
//               .hour(checkOutRaw.hour())
//               .minute(checkOutRaw.minute())
//               .second(checkOutRaw.second())
//               .millisecond(checkOutRaw.millisecond())
//           : checkOutRaw;

//       const checkOutByName = auth?.user
//         ? `${auth.user.firstName || ""} ${auth.user.lastName || ""}`.trim() ||
//           auth.user.name ||
//           auth.user.email ||
//           "-"
//         : "-";

//       const updatePayload = {
//         firstName: data.firstName,
//         lastName: data.lastName,
//         name: `${data.firstName} ${data.lastName}`,
//         email: data.email,
//         phoneNumber: data.phoneNumber,
//         dateOfVisit: data.dateOfVisit,
//         purposeOfVisit: data.purposeOfVisit,
//         // checkOut: data.checkOutRaw
//         //   ? dayjs(data.checkOutRaw).toISOString()
//         //   : null,
//         checkOut: combinedCheckout ? combinedCheckout.toISOString() : null,
//         // paymentStatus: data.paymentStatus,
//         paymentAmount: data.paymentAmount,
//         // paymentMode: data.paymentMode,
//         brandName: data.brandName,
//         registeredClientCompany: data.registeredClientCompany,
//         checkOutBy: checkOutByName,
//       };

//       mutate(updatePayload);
//     }
//   };

//   const handleCloseModal = () => {
//     setIsModalOpen(false);
//     setIsEditing(false);
//   };

//   const handleOpenPaymentModal = (visitor) => {
//     setPaymentVisitor(visitor);

//     let defaultAmount = visitor.rawPaymentAmount;
//     if (!defaultAmount || defaultAmount === 0) {
//       if (visitor.visitorType === "Full-Day Pass") defaultAmount = 850;
//       else if (visitor.visitorType === "Half-Day Pass") defaultAmount = 500;
//     }

//     resetPaymentForm({
//       paymentAmount: defaultAmount || "",
//       gstAmount: visitor.gstAmount ?? "",
//       discountAmount: visitor.discountAmount ?? "",
//       discountPercentage: visitor.discountPercentage ?? "",
//       finalAmount: visitor.finalAmount ?? "",
//       paymentType:
//         visitor.paymentMode && visitor.paymentMode !== "N/A"
//           ? visitor.paymentMode
//           : "",
//       paymentStatus: visitor.paymentStatus || "",
//       paymentProof: "",
//     });
//     setOpenPaymentModal(true);
//   };

//   const handleClosePaymentModal = () => {
//     setOpenPaymentModal(false);
//     setPaymentVisitor(null);
//     resetPaymentForm();
//   };

//   useEffect(() => {
//     const taxableAmount = watchedPaymentAmount - watchedDiscountAmount;
//     const gstAmount = Number((taxableAmount * 0.18).toFixed(2));
//     const finalAmount = taxableAmount + gstAmount;

//     setPaymentValue("gstAmount", gstAmount > 0 ? gstAmount : 0);
//     setPaymentValue("finalAmount", finalAmount > 0 ? finalAmount : 0);

//     if (watchedPaymentAmount > 0) {
//       const discountPercentage = (
//         (watchedDiscountAmount / watchedPaymentAmount) *
//         100
//       ).toFixed(2);
//       setPaymentValue("discountPercentage", discountPercentage);
//     } else {
//       setPaymentValue("discountPercentage", 0);
//     }
//   }, [watchedPaymentAmount, watchedDiscountAmount, setPaymentValue]);

//   return (
//     <div>
//       <PageFrame>
//         <YearWiseTable
//           search={true}
//           // tableTitle={"External Clients"}
//           tableTitle={tableTitle}
//           dateColumn={"checkIn"}
//           data={[
//             ...visitorsData

//               .filter((m) => m.visitorFlag === "Client")
//               .map((item, index) => {
//                 const latestVisit = item?.externalVisits?.[0] || null;
//                 const latestCheckInBy = latestVisit?.checkedInBy;
//                 const latestCheckOutBy = latestVisit?.checkedOutBy;
//                 const checkInByName =
//                   latestCheckInBy && typeof latestCheckInBy === "object"
//                     ? `${latestCheckInBy.firstName || ""} ${latestCheckInBy.lastName || ""}`.trim()
//                     : "";
//                 const checkOutByName =
//                   latestCheckOutBy && typeof latestCheckOutBy === "object"
//                     ? `${latestCheckOutBy.firstName || ""} ${latestCheckOutBy.lastName || ""}`.trim()
//                     : "";
//                 const fallbackCheckInBy =
//                   item?.checkedInBy && typeof item.checkedInBy === "object"
//                     ? `${item.checkedInBy.firstName || ""} ${item.checkedInBy.lastName || ""}`.trim()
//                     : "";
//                 const fallbackCheckOutBy =
//                   item?.checkedOutBy && typeof item.checkedOutBy === "object"
//                     ? `${item.checkedOutBy.firstName || ""} ${item.checkedOutBy.lastName || ""}`.trim()
//                     : "";

//                 return {
//                   srNo: index + 1,
//                   mongoId: item._id,
//                   latestExternalVisitId: latestVisit?._id || null,
//                   firstName: item.firstName,
//                   lastName: item.lastName,
//                   name: `${item.firstName} ${item.lastName}`,
//                   address: item.address,
//                   phoneNumber: item.phoneNumber,
//                   dateOfVisit: latestVisit?.dateOfVisit || item.dateOfVisit,
//                   email: item.email,
//                   purposeOfVisit:
//                     latestVisit?.visitorType || item.purposeOfVisit,
//                   buildingName: getBuildingName(item),
//                   unitName: getUnitName(item),
//                   toMeet: !item?.toMeet
//                     ? null
//                     : `${item?.toMeet?.firstName} ${item?.toMeet?.lastName}`,
//                   checkInRaw: latestVisit?.checkIn || item.checkIn,
//                   checkInBy: checkInByName || fallbackCheckInBy || "-",
//                   checkOutRaw: latestVisit?.checkOut ?? item.checkOut,
//                   checkOutBy: checkOutByName || fallbackCheckOutBy || "-",
//                   checkIn: latestVisit?.checkIn || item.checkIn,
//                   checkOut: latestVisit?.checkOut
//                     ? humanTime(latestVisit.checkOut)
//                     : item.checkOut
//                       ? humanTime(item.checkOut)
//                       : "",
//                   paymentStatus:
//                     typeof latestVisit?.paymentStatus === "boolean"
//                       ? latestVisit.paymentStatus
//                         ? "Paid"
//                         : "Unpaid"
//                       : typeof item.paymentStatus === "string"
//                         ? item.paymentStatus
//                         : item.paymentStatus === true
//                           ? "Paid"
//                           : "Unpaid",
//                   paymentAmount: latestVisit?.totalAmount
//                     ? inrFormat(latestVisit.totalAmount)
//                     : item.totalAmount
//                       ? inrFormat(item.totalAmount)
//                       : 0,
//                   rawPaymentAmount: latestVisit?.amount ?? item.amount ?? 0,
//                   gstAmount: latestVisit?.gstAmount ?? item.gstAmount ?? 0,
//                   discountAmount: latestVisit?.discount ?? item.discount ?? 0,
//                   discountPercentage:
//                     latestVisit?.discountPercentage ??
//                     item.discountPercentage ??
//                     0,
//                   finalAmount:
//                     latestVisit?.totalAmount ?? item.totalAmount ?? 0,
//                   paymentMode:
//                     latestVisit?.paymentMode || item.paymentMode || "N/A",
//                   paymentVerification: item.paymentVerification || "N/A",
//                   paymentDate: latestVisit?.updatedAt || item.updatedAt || null,
//                   paymentProof:
//                     latestVisit?.paymentProof?.url ||
//                     item?.paymentProof?.url ||
//                     "",
//                   meetingId: item?.meeting?._id || null,
//                   registeredClientCompany:
//                     item?.registeredClientCompany || "N/A",
//                   brandName: item?.brandName || "N/A",
//                   visitorCompany: item.visitorCompany || "N/A",
//                   visitorType: latestVisit?.visitorType || item.visitorType,
//                   gender: item?.gender || "N/A",
//                   state: item?.state || item?.hoState || "N/A",
//                   city: item?.city || item?.hoCity || "N/A",
//                   sector: item?.sector || "N/A",
//                   gstNumber: item?.gstNumber || "N/A",
//                   gstFile: item?.gstFile?.link || "",
//                   panNumber: item?.panNumber || "N/A",
//                   panFile: item?.panFile?.link || "",
//                   idType: item?.idProof?.idType || "N/A",
//                   idNumber: item?.idProof?.idNumber || "N/A",
//                   otherFile: item?.otherFile?.link || "",
//                 };
//                })
//               .filter((item) =>
//                 filterToDayPass
//                   ? isDayPassVisitor(item?.purposeOfVisit) ||
//                     isDayPassVisitor(item?.visitorType)
//                   : true,
//               ),
//           ]}
//           columns={visitorsColumns}
//           handleClick={handleAddAsset}
//         />
//       </PageFrame>
//       <MuiModal
//         open={isModalOpen}
//         onClose={handleCloseModal}
//         title={"Visitor Detail"}
//       >
//         <div className="flex flex-col gap-4">
//           <form onSubmit={handleSubmit(submit)}>
//             {!isVisitorsData ? (
//               <div className="grid grid-cols-1 sm:grid-cols-1 md:grid-cols-1 lg:grid-cols-1 gap-4">
//                 {!isEditing && <div className="font-bold">Client Details</div>}
//                 {/* First Name */}
//                 {isEditing ? (
//                   <Controller
//                     name="firstName"
//                     control={control}
//                     render={({ field }) => (
//                       <TextField
//                         {...field}
//                         size="small"
//                         label="First Name"
//                         fullWidth
//                       />
//                     )}
//                   />
//                 ) : (
//                   <DetalisFormatted
//                     title="First Name"
//                     detail={selectedVisitor.firstName}
//                   />
//                 )}

//                 {/* Last Name */}
//                 {isEditing ? (
//                   <Controller
//                     name="lastName"
//                     control={control}
//                     render={({ field }) => (
//                       <TextField
//                         {...field}
//                         size="small"
//                         label="Last Name"
//                         fullWidth
//                       />
//                     )}
//                   />
//                 ) : (
//                   <DetalisFormatted
//                     title="Last Name"
//                     detail={selectedVisitor.lastName}
//                   />
//                 )}
//                 {/* Email */}
//                 {isEditing ? (
//                   <Controller
//                     name="email"
//                     control={control}
//                     render={({ field }) => (
//                       <TextField
//                         {...field}
//                         size="small"
//                         label="Email"
//                         type="email"
//                         fullWidth
//                       />
//                     )}
//                   />
//                 ) : (
//                   <DetalisFormatted
//                     title="Email"
//                     detail={selectedVisitor.email}
//                   />
//                 )}

//                 {/* Phone Number */}
//                 {isEditing ? (
//                   <Controller
//                     name="phoneNumber"
//                     control={control}
//                     render={({ field }) => (
//                       <TextField
//                         {...field}
//                         size="small"
//                         label="Phone Number"
//                         type="tel"
//                         fullWidth
//                       />
//                     )}
//                   />
//                 ) : (
//                   <DetalisFormatted
//                     title="Phone Number"
//                     detail={selectedVisitor.phoneNumber}
//                   />
//                 )}

//                 {!isEditing && (
//                   <DetalisFormatted
//                     title="Gender"
//                     detail={selectedVisitor.gender}
//                   />
//                 )}

//                 {/* Purpose of Visit */}
//                 {isEditing ? (
//                   <Controller
//                     name="purposeOfVisit"
//                     control={control}
//                     render={({ field }) => (
//                       <TextField
//                         {...field}
//                         size="small"
//                         label="Purpose of Visit"
//                         fullWidth
//                       />
//                     )}
//                   />
//                 ) : (
//                   <DetalisFormatted
//                     title="Purpose of Visit"
//                     detail={selectedVisitor.purposeOfVisit}
//                   />
//                 )}

//                 {!isEditing && (
//                   <>
//                     <DetalisFormatted
//                       title="Building"
//                       detail={selectedVisitor.buildingName || "N/A"}
//                     />
//                     <DetalisFormatted
//                       title="Unit"
//                       detail={selectedVisitor.unitName || "N/A"}
//                     />
//                   </>
//                 )}

//                 {!isEditing && (
//                   <>
//                     <br />
//                     <div className="font-bold">Company Details</div>
//                   </>
//                 )}
//                 {/* Brand name */}
//                 {isEditing ? (
//                   <Controller
//                     name="brandName"
//                     control={control}
//                     render={({ field }) => (
//                       <TextField
//                         {...field}
//                         size="small"
//                         label="Brand Name"
//                         fullWidth
//                       />
//                     )}
//                   />
//                 ) : (
//                   <DetalisFormatted
//                     title="Brand Name"
//                     detail={selectedVisitor.brandName}
//                   />
//                 )}
//                 {/* Registered client company */}
//                 {isEditing ? (
//                   <Controller
//                     name="registeredClientCompany"
//                     control={control}
//                     render={({ field }) => (
//                       <TextField
//                         {...field}
//                         size="small"
//                         label="Registered Company"
//                         fullWidth
//                       />
//                     )}
//                   />
//                 ) : (
//                   <DetalisFormatted
//                     title="Registered Company"
//                     detail={selectedVisitor.registeredClientCompany}
//                   />
//                 )}

//                 {!isEditing && (
//                   <>
//                     <DetalisFormatted
//                       title="State"
//                       detail={selectedVisitor.state}
//                     />
//                     <DetalisFormatted
//                       title="City"
//                       detail={selectedVisitor.city}
//                     />
//                     <DetalisFormatted
//                       title="Sector"
//                       detail={selectedVisitor.sector}
//                     />
//                     <br />
//                     <div className="font-bold">GST</div>
//                     <DetalisFormatted
//                       title="GST Number"
//                       detail={selectedVisitor.gstNumber}
//                     />
//                     <DetalisFormatted
//                       title="Upload File"
//                       detail={renderFileLink(selectedVisitor.gstFile)}
//                     />
//                     <br />
//                     <div className="font-bold">Verification</div>
//                     <DetalisFormatted
//                       title="ID Type"
//                       detail={selectedVisitor.idType}
//                     />
//                     <DetalisFormatted
//                       title="ID Number"
//                       detail={selectedVisitor.idNumber}
//                     />
//                     <DetalisFormatted
//                       title="Upload File"
//                       detail={renderFileLink(selectedVisitor.otherFile)}
//                     />
//                   </>
//                 )}

//                 {!isEditing && (
//                   <>
//                     <br />
//                     <div className="font-bold">Others</div>
//                   </>
//                 )}

//                 {/* date of visit */}
//                 {isEditing ? (
//                   <Controller
//                     name="dateOfVisit"
//                     control={control}
//                     render={({ field }) => (
//                       <TextField
//                         {...field}
//                         size="small"
//                         label="Date of Visit"
//                         fullWidth
//                       />
//                     )}
//                   />
//                 ) : (
//                   <DetalisFormatted
//                     title="Date of Visit"
//                     detail={humanDate(selectedVisitor.dateOfVisit)}
//                   />
//                 )}

//                 {/* checkin time */}
//                 <LocalizationProvider dateAdapter={AdapterDayjs}>
//                   {isEditing ? (
//                     <Controller
//                       name="checkInRaw"
//                       control={control}
//                       render={({ field }) => (
//                         <TimePicker
//                           label="Checkin Time"
//                           value={field.value ? dayjs(field.value) : null}
//                           onChange={field.onChange}
//                           slotProps={{ textField: { size: "small" } }}
//                           renderInput={(params) => (
//                             <TextField {...params} size="small" fullWidth />
//                           )}
//                           shouldDisableTime={(time, view) => {
//                             const startTime = selectedVisitor.checkIn;
//                             const timeValue = time.$d;

//                             if (!startTime) return false;

//                             const startDate = new Date(startTime);

//                             if (view === "hours") {
//                               return (
//                                 timeValue.getHours() < startDate.getHours()
//                               );
//                             }

//                             if (view === "minutes") {
//                               const selectedHour = field.value
//                                 ? new Date(field.value).getHours()
//                                 : startDate.getHours();

//                               return (
//                                 timeValue.getHours() === selectedHour &&
//                                 timeValue.getMinutes() < startDate.getMinutes()
//                               );
//                             }

//                             return false;
//                           }}
//                         />
//                       )}
//                     />
//                   ) : (
//                     <DetalisFormatted
//                       title="Checkin Time"
//                       detail={humanTime(selectedVisitor?.checkInRaw)}
//                     />
//                   )}
//                 </LocalizationProvider>

//                 {/* checkinby */}
//                 {isEditing ? (
//                   <Controller
//                     name="checkInBy"
//                     control={control}
//                     disabled
//                     render={({ field }) => (
//                       <TextField
//                         {...field}
//                         size="small"
//                         label="Checkin By"
//                         fullWidth
//                       />
//                     )}
//                   />
//                 ) : (
//                   <DetalisFormatted
//                     title="Checkin By"
//                     detail={selectedVisitor?.checkInBy}
//                   />
//                 )}
//                 {/* payment status */}
//                 {/* {!isEditing && (
//                   <DetalisFormatted
//                     title="Payment Status"
//                     detail={selectedVisitor?.paymentStatus}
//                   />
//                 )} */}
//                 {/* payment mode */}
//                 {/* {!isEditing && (
//                   <DetalisFormatted
//                     title="Payment Mode"
//                     detail={selectedVisitor?.paymentMode}
//                   />
//                 )} */}

//                 {/* Checkout time */}
//                 <LocalizationProvider dateAdapter={AdapterDayjs}>
//                   {isEditing ? (
//                     <Controller
//                       name="checkOutRaw"
//                       control={control}
//                       render={({ field }) => (
//                         <TimePicker
//                           label="Checkout Time"
//                           value={field.value ? dayjs(field.value) : null}
//                           onChange={field.onChange}
//                           slotProps={{ textField: { size: "small" } }}
//                           renderInput={(params) => (
//                             <TextField {...params} size="small" fullWidth />
//                           )}
//                           shouldDisableTime={(time, view) => {
//                             const startTime = selectedVisitor.checkIn;
//                             const timeValue = time.$d;

//                             if (!startTime) return false;

//                             const startDate = new Date(startTime);

//                             if (view === "hours") {
//                               return (
//                                 timeValue.getHours() < startDate.getHours()
//                               );
//                             }

//                             if (view === "minutes") {
//                               const selectedHour = field.value
//                                 ? new Date(field.value).getHours()
//                                 : null;

//                               return (
//                                 selectedHour === startDate.getHours() &&
//                                 timeValue.getMinutes() < startDate.getMinutes()
//                               );
//                             }

//                             // Disable AM/PM
//                             //   const currentHour = time.$d.getHours();
//                             //    const selectedHour = field.value
//                             //   ? new Date(field.value).getHours()
//                             //   : null;

//                             //   console.log("curr")

//                             // if (selectedHour !== null) {

//                             //   const isPMSelected = selectedHour >= 12;
//                             //   const isAMSelected = selectedHour < 12;

//                             //   // Disable AM hours (0–11) if PM is selected
//                             //   if (isPMSelected && currentHour < 12) return true;

//                             //   // Disable PM hours (12–23) if AM is selected
//                             //   if (isAMSelected && currentHour >= 12) return true;
//                             // }

//                             return false;
//                           }}
//                         />
//                       )}
//                     />
//                   ) : (
//                     <DetalisFormatted
//                       title="Checkout Time"
//                       detail={
//                         selectedVisitor?.checkOutRaw
//                           ? humanTime(selectedVisitor.checkOutRaw)
//                           : ""
//                       }
//                     />
//                   )}
//                 </LocalizationProvider>
//                 {/* checkoutby */}
//                 {isEditing ? (
//                   <Controller
//                     name="checkOutBy"
//                     control={control}
//                     disabled
//                     render={({ field }) => (
//                       <TextField
//                         {...field}
//                         size="small"
//                         label="Checkout By"
//                         fullWidth
//                       />
//                     )}
//                   />
//                 ) : (
//                   <>
//                     <DetalisFormatted
//                       title="Checkout By"
//                       detail={selectedVisitor?.checkOutBy}
//                     />
//                     <br />
//                     {/* payment details */}
//                     {selectedVisitor?.purposeOfVisit !==
//                       "Meeting Room Booking" && (
//                       <>
//                         <div className="font-bold">Payment Details</div>
//                         <DetalisFormatted
//                           title="Amount"
//                           detail={`INR ${selectedVisitor?.paymentAmount || 0}`}
//                         />
//                         <DetalisFormatted
//                           title="Discount"
//                           detail={`INR ${selectedVisitor?.discountAmount || 0}`}
//                         />
//                         <DetalisFormatted
//                           title="Mode"
//                           detail={selectedVisitor?.paymentMode}
//                         />
//                         <DetalisFormatted
//                           title="Status"
//                           detail={selectedVisitor?.paymentStatus}
//                         />
//                         <DetalisFormatted
//                           title="Verification"
//                           detail={selectedVisitor?.paymentVerification}
//                         />
//                         <DetalisFormatted
//                           title="Uploaded File"
//                           detail={renderFileLink(selectedVisitor?.paymentProof)}
//                         />
//                       </>
//                     )}
//                   </>
//                 )}
//               </div>
//             ) : (
//               []
//             )}

//             {isEditing && (
//               <PrimaryButton
//                 disabled={isPending}
//                 title={isPending ? "Saving..." : "Save"}
//                 className="mt-2 w-full"
//                 type="submit"
//               />
//             )}
//           </form>
//         </div>
//       </MuiModal>
//       <MuiModal
//         open={openPaymentModal}
//         onClose={handleClosePaymentModal}
//         title={"Update Payment Details"}
//       >
//         <form
//           className="flex flex-col gap-4"
//           onSubmit={handlePaymentSubmit((data) => {
//             if (!paymentVisitor?.mongoId) {
//               toast.error("Payment details are not linked with this visitor");
//               return;
//             }

//             const formData = new FormData();
//             formData.append("amount", data?.paymentAmount || 0);
//             formData.append("paymentMode", data?.paymentType || "");
//             formData.append("paymentStatus", data?.paymentStatus || "");
//             formData.append("gstAmount", data?.gstAmount || 0);
//             formData.append("visitorId", paymentVisitor?.mongoId);
//             formData.append("discount", data?.discountAmount || 0);

//             if (data?.paymentProof) {
//               formData.append("paymentProof", data.paymentProof);
//             }

//             updatePayment(formData);
//           })}
//         >
//           <div className="flex gap-4 items-center">
//             <Controller
//               name="paymentAmount"
//               control={paymentControl}
//               rules={{ required: "Amount is required" }}
//               render={({ field }) => (
//                 <TextField
//                   {...field}
//                   label="Amount"
//                   type="number"
//                   size="small"
//                   fullWidth
//                   error={!!paymentErrors.paymentAmount}
//                   helperText={paymentErrors.paymentAmount?.message}
//                 />
//               )}
//             />
//             <Controller
//               name="gstAmount"
//               control={paymentControl}
//               render={({ field }) => (
//                 <TextField
//                   {...field}
//                   disabled
//                   label="GST Amount (18%)"
//                   type="number"
//                   size="small"
//                   fullWidth
//                   error={!!paymentErrors.gstAmount}
//                   helperText={paymentErrors.gstAmount?.message}
//                 />
//               )}
//             />
//           </div>
//           <div className="flex gap-4 items-center">
//             <Controller
//               name="discountAmount"
//               control={paymentControl}
//               render={({ field }) => (
//                 <TextField
//                   {...field}
//                   label="Discount Amount"
//                   type="number"
//                   size="small"
//                   fullWidth
//                   error={!!paymentErrors.discountAmount}
//                   helperText={paymentErrors.discountAmount?.message}
//                 />
//               )}
//             />
//             <Controller
//               name="discountPercentage"
//               control={paymentControl}
//               render={({ field }) => (
//                 <TextField
//                   {...field}
//                   disabled
//                   label="Discount %"
//                   type="number"
//                   size="small"
//                   fullWidth
//                   error={!!paymentErrors.discountPercentage}
//                   helperText={paymentErrors.discountPercentage?.message}
//                 />
//               )}
//             />
//           </div>
//           <Controller
//             name="finalAmount"
//             control={paymentControl}
//             render={({ field }) => (
//               <TextField
//                 {...field}
//                 disabled
//                 label="Final Amount"
//                 type="number"
//                 size="small"
//                 fullWidth
//                 error={!!paymentErrors.finalAmount}
//                 helperText={paymentErrors.finalAmount?.message}
//               />
//             )}
//           />
//           <div className="flex gap-4 items-center">
//             <Controller
//               name="paymentType"
//               control={paymentControl}
//               render={({ field }) => (
//                 <TextField
//                   {...field}
//                   size="small"
//                   label="Payment Type"
//                   select
//                   fullWidth
//                 >
//                   <MenuItem value="" disabled>
//                     Select Payment Type
//                   </MenuItem>
//                   {paymentModes.map((p) => (
//                     <MenuItem key={p} value={p}>
//                       {p}
//                     </MenuItem>
//                   ))}
//                 </TextField>
//               )}
//             />
//             <Controller
//               name="paymentStatus"
//               control={paymentControl}
//               rules={{ required: "Payment status is required" }}
//               render={({ field }) => (
//                 <TextField
//                   {...field}
//                   select
//                   label="Payment Status"
//                   size="small"
//                   fullWidth
//                   error={!!paymentErrors.paymentStatus}
//                   helperText={paymentErrors.paymentStatus?.message}
//                 >
//                   <MenuItem value="Paid">Paid</MenuItem>
//                   <MenuItem value="Unpaid">Unpaid</MenuItem>
//                 </TextField>
//               )}
//             />
//           </div>
//           <Controller
//             name="paymentProof"
//             control={paymentControl}
//             render={({ field }) => (
//               <UploadFileInput
//                 value={field.value}
//                 label="Add Payment Proof"
//                 onChange={field.onChange}
//                 allowedExtensions={["pdf", "jpg", "jpeg", "png"]}
//                 previewType="pdf"
//               />
//             )}
//           />
//           <div className="flex justify-center">
//             <PrimaryButton
//               disabled={isPaymentPending}
//               className="w-full"
//               title={"Save Payment Details"}
//               type={"submit"}
//             />
//           </div>
//         </form>
//       </MuiModal>
//     </div>
//   );
// };

// export default ExternalClients;
