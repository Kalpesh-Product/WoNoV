import { useEffect, useMemo, useRef, useState } from "react";
import {
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  TextField,
  IconButton,
} from "@mui/material";
import AgTable from "../../../components/AgTable";
import { useNavigate } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { Controller, useForm, useWatch } from "react-hook-form";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { setLeadsData } from "../../../redux/slices/salesSlice";
import humanDate from "../../../utils/humanDateForamt";
import dayjs from "dayjs";
import useAxiosPrivate from "../../../hooks/useAxiosPrivate";
import PrimaryButton from "../../../components/PrimaryButton";
import MuiModal from "../../../components/MuiModal";
import YearlyGraph from "../../../components/graphs/YearlyGraph";
import { HiPencilSquare } from "react-icons/hi2";
import { LuClipboardList, LuPlus, LuRotateCcw, LuSend } from "react-icons/lu";
import { IoMdClose } from "react-icons/io";
import { FileDownloadOutlined } from "@mui/icons-material";
import {
  DetailLayout,
  DetailRow,
  DetailSection,
  FormLayout,
  FormSection,
} from "../../../components/Forms/FormLayout";
import { LEAD_STATUSES } from "./leadStatuses";
import SalesEditHistory from "./SalesEditHistory";
import WebsiteLeadEditForm from "./WebsiteLeadEditForm";
// import CollapsibleTable from "../../../components/Tables/MuiCollapsibleTable";
// import { MdOutlineRemove, MdOutlineRemoveRedEye } from "react-icons/md";
// import YearWiseTable from "../../../components/Tables/YearWiseTable";
import { MdHistory, MdOutlineRemoveRedEye } from "react-icons/md";
import { DatePicker, LocalizationProvider } from "@mui/x-date-pickers";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";

const MONTH_ORDER = [
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
  "January",
  "February",
  "March",
];

const WEBSITE_KIND_OPTIONS = [
  ["book-your-subscription", "Book Your Subscription (all listings)"],
  ["work-from-cafe", "Work from Café"],
  ["car-renting", "Car Renting"],
  ["co-living-space", "Co-Living Space"],
  ["co-working-space", "Co-Working Space"],
  ["exclusive-campus", "Exclusive Campus"],
  ["exclusive-workations", "Exclusive Workations"],
  ["managed-workspace", "Managed Workspace"],
  ["meetings-and-conferences", "Meeting & Board Rooms"],
  ["private-apartments-villas", "Private Apartments / Villas"],
  ["private-workspace", "Private Workspace"],
  ["training-and-events", "Training & Events"],
  ["virtual-office", "Virtual Office"],
  ["yacht-renting", "Yacht Renting"],
  ["co-working-goa", "Co-Working Goa"],
  ["meeting-rooms-goa", "Meeting Rooms Goa"],
  ["virtual-office-goa", "Virtual Office Goa"],
  ["workation-goa", "Workation Goa"],
  ["partnership", "Partner form"],
  ["application", "Job applications"],
  ["product", "All product forms"],
];
// BIZNest stores Book Your Subscription leads in the product collection.
const WEBSITE_LEADS_KIND = "product";
const EMPTY_LEADS = [];

const websiteKindLabels = Object.fromEntries(WEBSITE_KIND_OPTIONS);
const normalizeCategoryText = (value) =>
  String(value || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();

const WEBSITE_CATEGORY_PATTERNS = [
  [/co working goa|coworking goa/, "co-working-goa"],
  [/meeting rooms? goa/, "meeting-rooms-goa"],
  [/virtual office goa/, "virtual-office-goa"],
  [/workations? goa/, "workation-goa"],
  [/work from cafe/, "work-from-cafe"],
  [/car renting|car rental/, "car-renting"],
  [/co living|coliving/, "co-living-space"],
  [/co working|coworking|shared workspace/, "co-working-space"],
  [/exclusive campus/, "exclusive-campus"],
  [/exclusive workations?/, "exclusive-workations"],
  [/managed workspace/, "managed-workspace"],
  [/meeting|board room|conference/, "meetings-and-conferences"],
  [/private apartment|private villa/, "private-apartments-villas"],
  [/private workspace/, "private-workspace"],
  [/training|events?/, "training-and-events"],
  [/virtual office/, "virtual-office"],
  [/yacht/, "yacht-renting"],
];

const getWebsiteCategoryLabel = (row, inquiry, selectedKind) => {
  const candidates = [
    row.kind,
    inquiry.pagename,
    row.pagename,
    inquiry.category,
    row.category,
  ]
    .map(normalizeCategoryText)
    .filter(Boolean);

  for (const candidate of candidates) {
    const exact = WEBSITE_KIND_OPTIONS.find(
      ([kind, label]) =>
        kind !== "book-your-subscription" &&
        kind !== "product" &&
        (candidate === normalizeCategoryText(kind) ||
          candidate === normalizeCategoryText(label)),
    );
    if (exact) return exact[1];
  }

  for (const candidate of candidates) {
    const match = WEBSITE_CATEGORY_PATTERNS.find(([pattern]) =>
      pattern.test(candidate),
    );
    if (match) return websiteKindLabels[match[1]];
  }

  return websiteKindLabels[selectedKind] || websiteKindLabels.product;
};

const normalizeWebsiteLead = (row, index, selectedKind) => {
  const inquiry =
    row.inquiries && !Array.isArray(row.inquiries) ? row.inquiries : row;
  const kind = row.kind || selectedKind;
  const productCompanyType = String(
    row.companyType ||
      inquiry.companyType ||
      row.companytype ||
      inquiry.companytype ||
      "",
  ).trim();
  const productCompanySubType = String(
    row.companySubtype ||
      inquiry.companySubtype ||
      row.companySubType ||
      inquiry.companySubType ||
      "",
  ).trim();
  const category =
    kind === "product"
      ? productCompanyType || "Unspecified"
      : getWebsiteCategoryLabel(row, inquiry, selectedKind);
  const name = inquiry.name || row.name || "";

  return {
    _id: `website:${kind}:${row.id || row._id || index}`,
    websiteId: /^[a-f\d]{24}$/i.test(row.id || "") ? row.id : null,
    isWebsiteLead: true,
    websiteKind: kind,
    websitePage: inquiry.pagename || "",
    categoryLabel: category,
    companyType: kind === "product" ? productCompanyType : "",
    companySubType: kind === "product" ? productCompanySubType : "",
    inquiryCount: inquiry.count ?? null,
    dateOfContact:
      kind === "product"
        ? row.createdAt || null
        : row.createdAt || inquiry.createdAt || inquiry.sdate || null,
    startDate: inquiry.sdate || null,
    companyName: inquiry.companyName || row.companyName || name,
    serviceCategory: { serviceName: category },
    pocName: name,
    contactNumber:
      inquiry.mobile || row.mobile || inquiry.phone || row.phone || "",
    emailAddress: inquiry.email || row.email || "",
    leadStatus:
      String(row.status || "new").toLowerCase() === "new"
        ? "Pending"
        : row.status,
    leadSource: row.source || "Website",
    sourceCompany: "BIZ Nest Website",
    remarksComments: inquiry.message || row.message || "",
  };
};

const matchesLeadPeriod = (lead, selectedFY, selectedMonth = "All") => {
  const startYear = Number(selectedFY?.match(/\d{4}/)?.[0]);
  const leadDate = dayjs(lead?.dateOfContact);
  if (!startYear || !leadDate.isValid()) return false;

  const fyStartYear =
    leadDate.month() >= 3 ? leadDate.year() : leadDate.year() - 1;
  return (
    fyStartYear === startYear &&
    (selectedMonth === "All" || leadDate.format("MMM-YY") === selectedMonth)
  );
};

const GRAPH_CATEGORY_COLORS = [
  "#1E3D73",
  "#2196F3",
  "#11BCD4",
  "#54C4A7",
  "#F59E0B",
  "#8B5CF6",
  "#E85D75",
  "#0F766E",
  "#F97316",
  "#6366F1",
  "#84CC16",
  "#EC4899",
];

const GRAPH_CATEGORY_ORDER = [
  "co working",
  "meeting",
  "workation",
  "alternate channels",
];
const getGraphCategoryRank = (category) => {
  const normalized = normalizeCategoryText(category);
  const rank = GRAPH_CATEGORY_ORDER.findIndex(
    (name) => normalized === name || normalized === `${name}s`,
  );
  return rank === -1 ? GRAPH_CATEGORY_ORDER.length : rank;
};

const getCurrentFinancialYearLabel = () => {
  const today = dayjs();
  const startYear = today.month() < 3 ? today.year() - 1 : today.year();
  return `FY ${startYear}-${String((startYear + 1) % 100).padStart(2, "0")}`;
};

const getCurrentFinancialMonthLabel = () => {
  const currentMonthIndex = dayjs().month();
  const financialMonthIndex =
    currentMonthIndex >= 3 ? currentMonthIndex - 3 : currentMonthIndex + 9;
  const financialYearStart =
    currentMonthIndex >= 3 ? dayjs().year() : dayjs().year() - 1;
  const actualYear =
    financialMonthIndex <= 8 ? financialYearStart : financialYearStart + 1;
  const actualMonthIndex = (financialMonthIndex + 3) % 12;

  return dayjs(new Date(actualYear, actualMonthIndex)).format("MMM-YY");
};

const UniqueLeads = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const axios = useAxiosPrivate();
  const queryClient = useQueryClient();
  const leadsTableRef = useRef(null);

  const leadsData = useSelector((state) => state?.sales?.leadsData);
  const [modalOpen, setModalOpen] = useState(false);
  const [addLeadOpen, setAddLeadOpen] = useState(false);
  const [selectedLead, setSelectedLead] = useState(null);
  const {
    data: websiteSubmissions = EMPTY_LEADS,
    isLoading: isWebsiteLoading,
    isError: isWebsiteError,
    error: websiteError,
  } = useQuery({
    queryKey: ["website-unique-leads", WEBSITE_LEADS_KIND],
    queryFn: async () => {
      const response = await axios.get("/api/sales/leads/website", {
        params: { kind: WEBSITE_LEADS_KIND },
      });
      return response.data.data || [];
    },
    staleTime: 60_000,
  });

  const [editingWebsiteLead, setEditingWebsiteLead] = useState(null);
  const [websiteFieldErrors, setWebsiteFieldErrors] = useState({});
  const [historyLead, setHistoryLead] = useState(null);
  const historySource = historyLead?.isWebsiteLead ? "biznest" : "local";
  const historyId = historyLead?.websiteId || historyLead?._id;
  const history = useQuery({
    queryKey: [
      "sales-lead-edit-history",
      historySource,
      historyId,
      historyLead?.websiteKind,
    ],
    enabled: Boolean(historyLead),
    retry: false,
    staleTime: 0,
    refetchOnMount: "always",
    queryFn: async () =>
      (
        await axios.get(
          `/api/sales/leads/history/${historySource}/${historyId}`,
        )
      ).data,
  });
  const websiteEdit = useMutation({
    mutationFn: ({ lead, changes }) => {
      const { websiteId } = lead;
      const { phone, ...fields } = changes;
      return axios.patch(`/api/sales/leads/website/biznest/${websiteId}`, {
        ...fields,
        ...(phone !== undefined ? { mobile: phone } : {}),
      });
    },
    onSuccess: async (_, { lead }) => {
      setEditingWebsiteLead(null);
      toast.success("Website lead updated");
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["website-unique-leads"] }),
        queryClient.invalidateQueries({
          queryKey: ["sales-lead-edit-history", "biznest", lead.websiteId],
        }),
      ]);
    },
    onError: (error) => {
      const { field, message } = error.response?.data || {};
      if (field)
        setWebsiteFieldErrors({
          [field === "mobile" ? "phone" : field]: message,
        });
      else toast.error(message || "Could not update the website lead");
    },
  });

  const allLeads = useMemo(
    () => [
      ...leadsData,
      ...websiteSubmissions.map((row, index) =>
        normalizeWebsiteLead(row, index, WEBSITE_LEADS_KIND),
      ),
    ],
    [leadsData, websiteSubmissions],
  );

  useEffect(() => {
    if (!selectedLead?._id || !Array.isArray(leadsData) || !leadsData.length) {
      return;
    }

    const refreshedSelectedLead = leadsData.find(
      (lead) => lead?._id === selectedLead._id,
    );

    if (refreshedSelectedLead) {
      setSelectedLead(refreshedSelectedLead);
    }
  }, [leadsData, selectedLead]);

  const {
    control,
    handleSubmit,
    reset,
    setValue,
    formState: { errors },
  } = useForm({
    defaultValues: {
      dateOfContact: "",
      companyName: "",
      serviceCategory: "",
      leadStatus: "",
      proposedLocations: "",
      sector: "",
      headOfficeLocation: "",
      officeInGoa: "",
      pocName: "",
      designation: "",
      contactNumber: "",
      emailAddress: "",
      leadSource: "",
      period: "",
      openDesks: 0,
      cabinDesks: 0,
      totalDesks: 0,
      clientBudget: "",
      startDate: "",
      remarksComments: "",
    },
  });

  const openDesksValue = useWatch({ control, name: "openDesks" });
  const cabinDesksValue = useWatch({ control, name: "cabinDesks" });

  useEffect(() => {
    const openDesks = Number(openDesksValue || 0);
    const cabinDesks = Number(cabinDesksValue || 0);
    setValue("totalDesks", openDesks + cabinDesks, {
      shouldDirty: true,
      shouldValidate: true,
    });
  }, [openDesksValue, cabinDesksValue, setValue]);

  const [selectedFY, setSelectedFY] = useState(getCurrentFinancialYearLabel());
  const [selectedMonth, setSelectedMonth] = useState(
    getCurrentFinancialMonthLabel(),
  );

  const [viewType, setViewType] = useState("month"); // 'month' or 'year'

  useEffect(() => {
    const fetchLeadsIfEmpty = async () => {
      if (leadsData.length === 0) {
        try {
          const response = await axios.get("/api/sales/leads");
          dispatch(setLeadsData(response.data));
        } catch (error) {
          console.error("Failed to fetch leads", error);
        }
      }
    };

    fetchLeadsIfEmpty();
  }, [axios, leadsData, dispatch]);

  const { data: services = [], isLoading: isServicesLoading } = useQuery({
    queryKey: ["sales-services"],
    queryFn: async () => {
      const response = await axios.get("/api/sales/services");
      const filteredData = response?.data?.filter(
        (service) => service.isActive,
      );
      return filteredData;
    },
  });

  const { data: units = [], isLoading: isUnitsLoading } = useQuery({
    queryKey: ["lead-units"],
    queryFn: async () => {
      const response = await axios.get("/api/company/fetch-units");
      return response.data;
    },
  });

  const fetchLeads = async () => {
    const response = await axios.get("/api/sales/leads");
    dispatch(setLeadsData(response.data));
    return response.data;
  };

  const normalizeProposedLocationValue = (value) => {
    if (Array.isArray(value)) {
      return normalizeProposedLocationValue(value[0]);
    }

    if (value && typeof value === "object") {
      return value._id || value.value || value.id || "";
    }

    return value || "";
  };

  const formatLeadDateValue = (
    value,
    { useCurrentTimeForToday = false } = {},
  ) => {
    if (!value) return "";

    const selectedDate = dayjs(value);

    if (useCurrentTimeForToday && selectedDate.isSame(dayjs(), "day")) {
      const now = dayjs();
      return selectedDate
        .hour(now.hour())
        .minute(now.minute())
        .second(now.second())
        .millisecond(now.millisecond())
        .format();
    }

    return selectedDate.format("YYYY-MM-DD");
  };

  const { mutate: createLead, isPending: isCreatingLead } = useMutation({
    mutationFn: async (formData) => {
      const payload = {
        ...formData,
        dateOfContact: formatLeadDateValue(formData.dateOfContact),
        startDate: formatLeadDateValue(formData.startDate, {
          useCurrentTimeForToday: true,
        }),
        proposedLocations: normalizeProposedLocationValue(
          formData.proposedLocations,
        ),
        officeInGoa: formData.officeInGoa === "true",
        openDesks: Number(formData.openDesks || 0),
        cabinDesks: Number(formData.cabinDesks || 0),
        totalDesks: Number(formData.totalDesks || 0),
        clientBudget: Number(formData.clientBudget || 0),
      };
      const response = await axios.post("/api/sales/create-lead", payload);
      return response.data;
    },
    onSuccess: async (data) => {
      toast.success(data?.message || "Lead created successfully");
      reset();
      setAddLeadOpen(false);
      await fetchLeads();
    },
    onError: (error) => {
      toast.error(
        error?.response?.data?.message ||
          error.message ||
          "Failed to create lead",
      );
    },
  });

  const addLeadFields = [
    { name: "dateOfContact", label: "Date Of Contact", type: "datePicker" },
    { name: "companyName", label: "Company Name", required: true },
    {
      name: "serviceCategory",
      label: "Service Category",
      type: "select",
      options: services.map((service) => ({
        value: service._id,
        label: service.serviceName,
      })),
    },
    {
      name: "leadStatus",
      label: "Lead Status",
      type: "select",
      options: LEAD_STATUSES.map((value) => ({ value, label: value })),
    },
    {
      name: "proposedLocations",
      label: "Proposed Locations",
      type: "select",
      options: units.map((unit) => ({
        value: unit._id,
        label: unit.unitNo || unit.unitName || "Unit",
      })),
    },
    { name: "sector", label: "Sector", required: false },
    {
      name: "headOfficeLocation",
      label: "Head Office Location",
      required: false,
    },
    {
      name: "officeInGoa",
      label: "Office In Goa",
      type: "select",
      options: [
        { value: "true", label: "Yes" },
        { value: "false", label: "No" },
      ],
    },
    { name: "pocName", label: "POC Name" },
    { name: "designation", label: "Designation", required: false },
    { name: "contactNumber", label: "Contact Number" },
    {
      name: "emailAddress",
      label: "Email Address",
      type: "email",
      required: false,
    },
    { name: "leadSource", label: "Lead Source" },
    { name: "period", label: "Period", required: false },
    { name: "openDesks", label: "Open Desks", type: "number" },
    { name: "cabinDesks", label: "Cabin Desks", type: "number" },
    {
      name: "totalDesks",
      label: "Total Desks",
      type: "number",
      readOnly: true,
    },
    {
      name: "clientBudget",
      label: "Client Budget",
      type: "number",
      required: false,
    },
    { name: "startDate", label: "Start Date", type: "datePicker" },
    { name: "remarksComments", label: "Remarks Comments", required: false },
  ];

  const renderAddLeadField = ({
    name,
    label,
    type = "text",
    options,
    required = true,
    readOnly = false,
  }) => (
    <Controller
      key={name}
      name={name}
      control={control}
      rules={required ? { required: `${label} is required` } : {}}
      render={({ field }) => {
        if (type === "datePicker") {
          return (
            <DatePicker
              label={label}
              format="DD-MM-YYYY"
              value={field.value ? dayjs(field.value) : null}
              onChange={(value) => field.onChange(value)}
              slotProps={{
                textField: {
                  size: "small",
                  fullWidth: true,
                  error: !!errors[name],
                  helperText: errors[name]?.message,
                },
              }}
            />
          );
        }

        return (
          <TextField
            {...field}
            select={type === "select"}
            type={type === "select" ? undefined : type}
            label={label}
            size="small"
            fullWidth
            InputProps={readOnly ? { readOnly: true } : undefined}
            error={!!errors[name]}
            helperText={errors[name]?.message}
          >
            {type === "select" && [
              <MenuItem value="" disabled key={`${name}-placeholder`}>
                {isServicesLoading || isUnitsLoading
                  ? "Loading..."
                  : `Select ${label}`}
              </MenuItem>,
              ...(options || []).map((option) => (
                <MenuItem key={option.value} value={option.value}>
                  {option.label}
                </MenuItem>
              )),
            ]}
          </TextField>
        );
      }}
    />
  );

  const handleMonthChange = (event) => {
    const newMonth = event.target.value;
    setSelectedMonth(newMonth);
    navigate(
      `/app/dashboard/sales-dashboard/unique-leads?month=${encodeURIComponent(
        newMonth,
      )}`,
    );
  };

  const handleLeadsExport = () => {
    const gridApi = leadsTableRef.current?.api;
    if (!gridApi) return;

    const exportColumnKeys = gridApi
      .getAllGridColumns()
      .filter((column) => {
        const colDef = column.getColDef?.() || {};
        const field = (colDef.field || "").toString().toLowerCase();
        const headerName = (colDef.headerName || "").toString().toLowerCase();
        const isActionColumn =
          field.includes("action") || headerName.includes("action");

        return (
          !isActionColumn &&
          !colDef.suppressCsvExport &&
          !colDef.suppressExcelExport
        );
      })
      .map((column) => column.getColId());

    gridApi.exportDataAsCsv({
      fileName: "Unique Leads details.csv",
      allColumns: true,
      columnKeys: exportColumnKeys,
      processCellCallback: (params) => {
        const field = params?.column?.getColDef?.()?.field;
        const value = params?.value;

        if (!value) return "";

        if (
          field === "dateOfContact" ||
          field === "startDate" ||
          field === "lastFollowUpDate"
        ) {
          const formattedValue = humanDate(value);
          return formattedValue === "N/A" ? "" : formattedValue;
        }

        return String(value);
      },
    });
  };

  // const handleViewTypeChange = (event) => {
  //   setViewType(event.target.value);
  // };

  const availableFinancialYears = useMemo(() => {
    const yearsSet = new Set([getCurrentFinancialYearLabel()]);

    const currentFyMatch = getCurrentFinancialYearLabel().match(/\d{4}/);
    const currentStartYear = currentFyMatch
      ? parseInt(currentFyMatch[0], 10)
      : null;

    if (currentStartYear) {
      for (let offset = 1; offset <= 10; offset += 1) {
        const startYear = currentStartYear + offset;
        yearsSet.add(
          `FY ${startYear}-${String((startYear + 1) % 100).padStart(2, "0")}`,
        );
      }
    }

    allLeads.forEach((lead) => {
      const date = dayjs(lead.dateOfContact || lead.startDate);
      if (!date.isValid()) return;
      const year = date.month() >= 3 ? date.year() : date.year() - 1; // FY starts in April
      const fyLabel = `FY ${year}-${(year + 1).toString().slice(-2)}`;
      yearsSet.add(fyLabel);
    });

    return Array.from(yearsSet).sort(); // optional: sort FYs ascending
  }, [allLeads]);

  const selectedMonthData = useMemo(() => {
    if (!selectedMonth || !selectedFY || allLeads.length === 0) return null;

    const domainsMap = {};

    allLeads.forEach((lead) => {
      if (!matchesLeadPeriod(lead, selectedFY, selectedMonth)) return;

      const domainName = lead?.serviceCategory?.serviceName || "Unknown";

      if (!domainsMap[domainName]) {
        domainsMap[domainName] = {
          revenue: 0,
          clients: [],
        };
      }

      domainsMap[domainName].revenue += lead?.estimatedRevenue || 0;
      domainsMap[domainName].clients.push({
        client: lead?.companyName,
        representative: lead?.pocName,
        callDate: humanDate(lead?.startDate),
        status: lead?.remarksComments,
      });
    });

    return {
      month: selectedMonth,
      domains: Object.entries(domainsMap).map(([name, data]) => ({
        name,
        ...data,
      })),
    };
  }, [selectedMonth, selectedFY, allLeads]);

  const totalLeads = selectedMonthData?.domains?.reduce((sum, item) => {
    return (item.clients?.length || 0) + sum;
  }, 0);

  // 🧠 Yearly Revenue Data
  const yearlyRevenueData = useMemo(() => {
    const revenueMap = {};

    allLeads.forEach((lead) => {
      if (!matchesLeadPeriod(lead, selectedFY)) return;
      const domainName = lead.serviceCategory?.serviceName || "Unknown";

      if (!revenueMap[domainName]) {
        revenueMap[domainName] = {
          revenue: 0,
          clients: [],
        };
      }

      revenueMap[domainName].revenue += lead.estimatedRevenue || 0;
      revenueMap[domainName].clients.push({
        client: lead.companyName,
        representative: lead.pocName,
        callDate: humanDate(lead.startDate),
        status: lead.remarksComments,
      });
    });

    return revenueMap;
  }, [allLeads, selectedFY]);

  // const handleViewClient = (lead) => {
  //   const selectedLeadData = leadsData.find(
  //     (item) => item.client === lead.companyname
  //   );
  const EMPTY_VIEW_VALUE = "-";

  const getOptionLabel = (value, fallback = EMPTY_VIEW_VALUE) => {
    if (!value) return fallback;
    if (Array.isArray(value)) {
      return (
        value
          .map((item) => getOptionLabel(item, ""))
          .filter(Boolean)
          .join(", ") || fallback
      );
    }
    if (typeof value === "string" || typeof value === "number") return value;
    return (
      value.serviceName ||
      value.unitNo ||
      value.unitName ||
      value.name ||
      value.label ||
      fallback
    );
  };

  const formatBoolean = (value) => {
    if (value === true || value === "true") return "Yes";
    if (value === false || value === "false") return "No";
    return value || EMPTY_VIEW_VALUE;
  };

  const formatViewDetail = (lead, field, type) => {
    const value = lead?.[field];
    if (type === "date") return value ? humanDate(value) : EMPTY_VIEW_VALUE;
    if (type === "dateTime") {
      return value
        ? dayjs(value).format("DD-MM-YYYY, hh:mm A")
        : EMPTY_VIEW_VALUE;
    }
    if (type === "currency")
      return value || value === 0 ? `INR ${value}` : EMPTY_VIEW_VALUE;
    if (type === "boolean") return formatBoolean(value);
    if (field === "serviceCategory")
      return getOptionLabel(value, EMPTY_VIEW_VALUE);
    if (field === "proposedLocations")
      return getOptionLabel(value, EMPTY_VIEW_VALUE);
    return value === "" || value == null ? EMPTY_VIEW_VALUE : value;
  };

  const handleViewClient = (lead) => {
    setSelectedLead(lead);
    setModalOpen(true);
  };

  const handleEditLead = (lead) => {
    if (!lead) return;
    if (lead.isWebsiteLead) {
      setWebsiteFieldErrors({});
      setEditingWebsiteLead(lead);
      return;
    }
    navigate(encodeURIComponent(lead.companyName || lead._id), {
      state: {
        selectedLead: lead,
        editMode: true,
      },
    });
  };

  const viewDetailFields = [
    { label: "Date Of Contact", field: "dateOfContact", type: "date" },
    { label: "Company Name", field: "companyName" },
    { label: "Service Category", field: "serviceCategory" },
    { label: "Lead Status", field: "leadStatus" },
    { label: "Proposed Locations", field: "proposedLocations" },
    { label: "Sector", field: "sector" },
    { label: "Head Office Location", field: "headOfficeLocation" },
    { label: "Office In Goa", field: "officeInGoa", type: "boolean" },
    { label: "POC Name", field: "pocName" },
    { label: "Designation", field: "designation" },
    { label: "Contact Number", field: "contactNumber" },
    { label: "Email Address", field: "emailAddress" },
    { label: "Lead Source", field: "leadSource" },
    { label: "Period", field: "period" },
    { label: "Open Desks", field: "openDesks" },
    { label: "Cabin Desks", field: "cabinDesks" },
    { label: "Total Desks", field: "totalDesks" },
    { label: "Client Budget", field: "clientBudget", type: "currency" },
    { label: "Start Date", field: "startDate", type: "date" },
    { label: "Remarks Comments", field: "remarksComments" },
    { label: "Last Follow-up Date", field: "lastFollowUpDate", type: "date" },
  ];
  const websiteViewFields = [
    { label: "Submitted At", field: "dateOfContact", type: "dateTime" },
    { label: "Listing", field: "websitePage" },
    { label: "Kind", field: "websiteKind" },
    { label: "Category", field: "serviceCategory" },
    { label: "Name", field: "pocName" },
    { label: "Email", field: "emailAddress" },
    { label: "Mobile", field: "contactNumber" },
    { label: "Count", field: "inquiryCount" },
    { label: "Start Date", field: "startDate", type: "date" },
    { label: "Status", field: "leadStatus" },
    { label: "Message", field: "remarksComments" },
  ];
  const productViewFields = [
    { label: "Name", field: "pocName" },
    { label: "Email", field: "emailAddress" },
    { label: "Mobile", field: "contactNumber" },
    { label: "Start Date", field: "startDate", type: "date" },
    { label: "Submitted At", field: "dateOfContact", type: "dateTime" },
    { label: "Category", field: "companyType" },
    { label: "Sub Category", field: "companySubType" },
    { label: "Status", field: "leadStatus" },
    { label: "Message", field: "remarksComments" },
  ];
  // const graphData = [
  //   {
  //     name: "Leads",
  //     data:
  //       viewType === "month"
  //         ? selectedMonthData?.domains.map((domain) => domain.clients.length) ||
  //           []
  //         : Object.values(yearlyRevenueData).map(
  //             (domain) => domain.clients.length
  //           ),
  //   },
  // ];

  const graphDomains = (
    viewType === "month"
      ? selectedMonthData?.domains || []
      : Object.entries(yearlyRevenueData).map(([name, data]) => ({
          name,
          ...data,
        }))
  ).sort((a, b) => getGraphCategoryRank(a.name) - getGraphCategoryRank(b.name));
  const graphCategories = graphDomains.map((domain) => domain.name);

  const graphData = [
    {
      name: "Leads",
      data: graphDomains.map((domain) => domain.clients.length),
    },
  ];
  const highestLeadCount = Math.max(
    0,
    ...graphDomains.map((domain) => domain.clients.length),
  );
  const leadAxisStep = 1;
  const dynamicLeadAxisMax = Math.max(
    leadAxisStep,
    (Math.ceil(highestLeadCount / leadAxisStep) + 1) * leadAxisStep,
  );
  const selectedLeadPeriodLabel = (() => {
    if (selectedMonth === "All") return selectedFY;

    const [monthAbbreviation = "", yearSuffix = ""] = String(
      selectedMonth || "",
    ).split("-");
    const fullMonth = MONTH_ORDER.find(
      (month) =>
        month.slice(0, 3).toLowerCase() === monthAbbreviation.toLowerCase(),
    );

    return fullMonth && yearSuffix
      ? `${fullMonth} 20${yearSuffix}`
      : selectedMonth;
  })();

  const graphOptions = {
    chart: {
      type: "bar",
      stacked: false,
      animations: { enabled: false },
      fontFamily: "Poppins-Regular",
      toolbar: { show: false },
    },
    plotOptions: {
      bar: {
        horizontal: false,
        columnWidth: "38%",
        borderRadius: 3,
        distributed: true,
        dataLabels: { position: "top" },
      },
    },
    dataLabels: {
      enabled: true,
      offsetY: -26,
      dropShadow: { enabled: false },
      style: {
        fontSize: "12px",
        fontWeight: 700,
        colors: ["#111827"],
      },
      formatter: (value) => Number(value || 0).toLocaleString("en-IN"),
    },
    stroke: { show: true, width: 1, colors: ["transparent"] },
    grid: {
      borderColor: "#e5e7eb",
      strokeDashArray: 0,
      padding: { top: 18 },
      xaxis: { lines: { show: false } },
      yaxis: { lines: { show: true } },
    },
    colors: graphCategories.map(
      (_, index) => GRAPH_CATEGORY_COLORS[index % GRAPH_CATEGORY_COLORS.length],
    ),
    fill: { opacity: 1 },
    legend: {
      show: true,
      position: "top",
      horizontalAlign: "center",
      markers: { width: 12, height: 12, radius: 2 },
      itemMargin: { horizontal: 8, vertical: 4 },
      fontSize: "13px",
    },
    xaxis: {
      categories: graphCategories,
      axisBorder: { show: false },
      axisTicks: { show: false },
      crosshairs: { show: false },
      title: { text: "Verticals" },
      labels: { style: { fontSize: "12px" } },
    },
    yaxis: {
      min: 0,
      max: dynamicLeadAxisMax,
      tickAmount: dynamicLeadAxisMax / leadAxisStep,
      axisBorder: { show: false },
      axisTicks: { show: false },
      title: { text: "Leads" },
      labels: {
        formatter: (value) => Math.round(value).toLocaleString("en-IN"),
      },
    },
    tooltip: {
      y: {
        formatter: (value) => `${Number(value || 0).toLocaleString("en-IN")} Leads`,
      },
    },
  };

  // const availableMonths = useMemo(() => {
  //   const uniqueMonths = new Set(
  //     leadsData
  //       .map((lead) => dayjs(lead.dateOfContact).format("MMMM"))
  //       .filter((m) => m !== "Invalid Date")
  //   );

  //   return Array.from(uniqueMonths).sort(
  //     (a, b) => MONTH_ORDER.indexOf(a) - MONTH_ORDER.indexOf(b)
  //   );
  // }, [leadsData]);

  const formatMonths = useMemo(() => {
    const fyMatch = selectedFY.match(/\d{4}/);
    if (!fyMatch) return null;

    const fyStartYear = parseInt(fyMatch[0]);

    return MONTH_ORDER.map((month, index) => {
      const actualMonthIndex = (index + 3) % 12;
      const actualYear = actualMonthIndex <= 2 ? fyStartYear + 1 : fyStartYear;

      return dayjs(new Date(actualYear, actualMonthIndex)).format("MMM-YY");
    });
  }, [selectedFY]);

  const filteredLeads = useMemo(() => {
    if (!selectedMonth || !selectedFY || allLeads.length === 0) return [];
    return allLeads.filter((lead) =>
      matchesLeadPeriod(lead, selectedFY, selectedMonth),
    );
  }, [selectedMonth, selectedFY, allLeads]);

  return (
    <div className="p-4 flex flex-col gap-4">
      {(isWebsiteLoading || isWebsiteError) && (
        <div className="flex flex-wrap items-center gap-3">
          {isWebsiteLoading && <span>Loading website leads…</span>}
          {isWebsiteError && (
            <span role="alert" className="text-red-600">
              {websiteError?.response?.data?.message ||
                "Website leads are unavailable. Local leads are still shown."}
            </span>
          )}
        </div>
      )}

      <YearlyGraph
        chartId="monthly-unique-leads"
        data={graphData}
        options={graphOptions}
        categories={graphCategories}
        rawData
        responsiveResize
        refreshOnDataChange
        chartHeight={350}
        title={`UNIQUE LEADS - ${selectedLeadPeriodLabel.toUpperCase()}`}
        summaryChipVariant="ticket"
        TitleAmountTotal={totalLeads}
        totalTitle="Total Leads"
        hideYearNavigation
        sectionBorderColor="#e5ebf3"
        sectionBodyBorderColor="#e5ebf3"
        headerStyle={{
          boxSizing: "border-box",
          width: "calc(100% + 24px)",
          minHeight: "66px",
          marginLeft: "-12px",
          marginRight: "-12px",
          padding: "0 24px",
          border: 0,
          borderBottom: "1px solid #e5ebf3",
          borderRadius: 0,
          background: "#fff",
        }}
        bodyStyle={{ border: 0, borderTop: 0, borderRadius: 0 }}
        containerStyle={{
          boxSizing: "border-box",
          padding: "12px",
          border: "1px solid #e5e7eb",
          borderRadius: "16px",
          background: "#fff",
          boxShadow: "0 3px 10px rgba(30, 61, 115, 0.09)",
        }}
        titleClassName="!whitespace-nowrap !text-left !text-title"
      />

      <div className="flex w-full justify-end">
        <div className="flex items-center gap-4 rounded-2xl border border-[#0A2472] bg-[#0A2472] p-4 shadow-[0_3px_10px_rgba(30,61,115,0.18)]">
        <FormControl
          size="small"
          sx={{
            "& .MuiInputLabel-root, & .MuiInputLabel-root.Mui-focused": {
              color: "#fff",
            },
          }}
        >
          <InputLabel>Financial Year</InputLabel>
          <Select
            value={selectedFY}
            onChange={(e) => {
              const newFY = e.target.value;
              setSelectedFY(newFY);

              const [startYear] = newFY.match(/\d{4}/) || [];
              if (!startYear) {
                setSelectedMonth("All");
                return;
              }

              const defaultMonth =
                newFY === getCurrentFinancialYearLabel()
                  ? getCurrentFinancialMonthLabel()
                  : dayjs(new Date(parseInt(startYear), 3)).format("MMM-YY");
              setSelectedMonth(defaultMonth);
              navigate(
                `/app/dashboard/sales-dashboard/unique-leads?month=${encodeURIComponent(
                  defaultMonth,
                )}`,
              );
            }}
            label="Financial Year"
            sx={{
              width: 200,
              borderRadius: "14px",
              color: "#fff",
              backgroundColor: "#0A2472",
              boxShadow: "0 3px 10px rgba(30,61,115,0.09)",
              "& .MuiOutlinedInput-notchedOutline": {
                borderColor: "rgba(255,255,255,0.65)",
              },
              "& .MuiSvgIcon-root": { color: "#fff" },
            }}
          >
            {availableFinancialYears
              .filter((year) => year !== "FY NaN-aN")
              .map((fy) => (
                <MenuItem key={fy} value={fy}>
                  {fy}
                </MenuItem>
              ))}
          </Select>
        </FormControl>
        <FormControl
          size="small"
          sx={{
            "& .MuiInputLabel-root, & .MuiInputLabel-root.Mui-focused": {
              color: "#fff",
            },
          }}
        >
          <InputLabel>Month</InputLabel>
          <Select
            value={selectedMonth}
            onChange={handleMonthChange}
            label="Month"
            sx={{
              width: 200,
              borderRadius: "14px",
              color: "#fff",
              backgroundColor: "#0A2472",
              boxShadow: "0 3px 10px rgba(30,61,115,0.09)",
              "& .MuiOutlinedInput-notchedOutline": {
                borderColor: "rgba(255,255,255,0.65)",
              },
              "& .MuiSvgIcon-root": { color: "#fff" },
            }}
          >
            <MenuItem value="All">All</MenuItem>
            {formatMonths.map((month) => (
              <MenuItem key={month} value={month}>
                {month}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
        </div>
      </div>

      <AgTable
            containerClassName="meeting-reports-table book-meetings-table"
            tableTitle="Unique Leads Details"
            titleDivider
            titleRightContent={
              <div className="rounded-lg border border-[#aec6fb] bg-[#dbe4ff] px-3 py-1.5 text-sm font-pmedium uppercase text-[#274784]">
                Total Leads : {totalLeads}
              </div>
            }
            searchAlignment="left"
            showDateControls={false}
            data={filteredLeads.map((item, index) => ({
              ...item,
              _id: item._id,
              srNo: index + 1,
              dateOfContact: item.dateOfContact,
              companyName: item.companyName,
              categoryLabel:
                item.categoryLabel || getOptionLabel(item.serviceCategory),
              serviceCategoryLabel: getOptionLabel(item.serviceCategory),
              headOfficeLocation: item.headOfficeLocation,
              officeInGoaLabel: formatBoolean(item.officeInGoa),
              pocName: item.pocName,
              designation: item.designation,
              contactNumber: item.contactNumber,
              emailAddress: item.emailAddress,
              leadStatus: item.leadStatus,
              leadSource: item.leadSource,
              sourceCompany: item.sourceCompany || "Local",
              websitePage: item.websitePage,
              websiteKind: item.websiteKind,
              inquiryCount: item.inquiryCount,
              period: item.period,
              openDesks: item.openDesks,
              cabinDesks: item.cabinDesks,
              totalDesks: item.totalDesks,
              sector: item.sector,
              serviceName: item.serviceCategory?.serviceName || "—",
              proposedLocationsLabel: getOptionLabel(item.proposedLocations),
              clientBudget: item.clientBudget,
              startDate: item.startDate,
              lastFollowUpDate: item.lastFollowUpDate,
              remarksComments: item.remarksComments,
            }))}
            columns={[
              { headerName: "Sr. No", field: "srNo", width: 100 },
              {
                headerName: "Date of Contact",
                field: "dateOfContact",
                flex: 1,
                valueFormatter: (params) =>
                  params.value ? humanDate(params.value) : "—",
              },
              {
                headerName: "Company Name",
                field: "companyName",
                flex: 1,
                cellRenderer: (params) => <span>{params.value || "—"}</span>,
                // cellRenderer: (params) => {
                //   const clientData = params.data;
                //   return (
                //     <span
                //       className="text-primary cursor-pointer underline"
                //       role="button"
                //       onClick={() => {
                //         navigate(params.value, {
                //           state: {
                //             selectedLead: params.data,
                //           },
                //         });
                //       }}
                //     >
                //       {params.value}
                //     </span>
                //   );
                // },
              },
              { headerName: "POC Name", field: "pocName", flex: 1 },
              {
                headerName: "Designation",
                field: "designation",
                flex: 1,
                hide: true,
              },
              { headerName: "Contact Number", field: "contactNumber", flex: 1 },
              {
                headerName: "Email Address",
                field: "emailAddress",
                flex: 1,
                hide: true,
              },
              { headerName: "Lead Status", field: "leadStatus", flex: 1 },
              { headerName: "Source", field: "sourceCompany", flex: 1 },
              { headerName: "Category", field: "categoryLabel", flex: 1 },
              {
                headerName: "Listing",
                field: "websitePage",
                flex: 1,
                hide: true,
              },
              { headerName: "Kind", field: "websiteKind", flex: 1, hide: true },
              {
                headerName: "Count",
                field: "inquiryCount",
                flex: 1,
                hide: true,
              },
              { headerName: "Sector", field: "sector", flex: 1, hide: true },
              {
                headerName: "Service Category",
                field: "serviceCategoryLabel",
                flex: 1,
                hide: true,
              },
              {
                headerName: "Proposed Locations",
                field: "proposedLocationsLabel",
                flex: 1,
                hide: true,
              },
              {
                headerName: "Head Office Location",
                field: "headOfficeLocation",
                flex: 1,
                hide: true,
              },
              {
                headerName: "Office In Goa",
                field: "officeInGoaLabel",
                flex: 1,
                hide: true,
              },
              {
                headerName: "Lead Source",
                field: "leadSource",
                flex: 1,
                hide: true,
              },
              { headerName: "Period", field: "period", flex: 1, hide: true },
              {
                headerName: "Open Desks",
                field: "openDesks",
                flex: 1,
                hide: true,
              },
              {
                headerName: "Cabin Desks",
                field: "cabinDesks",
                flex: 1,
                hide: true,
              },
              {
                headerName: "Total Desks",
                field: "totalDesks",
                flex: 1,
                hide: true,
              },
              {
                headerName: "Client Budget",
                field: "clientBudget",
                hide: true,
                flex: 1,
                valueFormatter: (params) =>
                  params.value ? `INR ${params.value}` : "—",
              },
              {
                headerName: "Last Follow-up Date",
                field: "lastFollowUpDate",
                hide: true,
                flex: 1,
                valueFormatter: (params) =>
                  params.value ? humanDate(params.value) : "—",
              },
              {
                headerName: "Start Date",
                field: "startDate",
                hide: true,
                flex: 1,
                valueFormatter: (params) =>
                  params.value ? humanDate(params.value) : "â€”",
              },
              {
                headerName: "Remarks Comments",
                field: "remarksComments",
                flex: 1,
                hide: true,
              },
              {
                headerName: "Action",
                field: "action",
                flex: 1,
                pinned: "right",
                suppressCsvExport: true,
                suppressExcelExport: true,
                cellRenderer: (params) => (
                  <div className="flex items-center gap-1 h-full">
                    <IconButton
                      size="small"
                      aria-label="View lead details"
                      onClick={() => handleViewClient(params.data)}
                      className="!text-[#5f6368] hover:!bg-[#f5f5f5]"
                    >
                      <MdOutlineRemoveRedEye size={20} />
                    </IconButton>
                    {params.data &&
                      (!params.data.isWebsiteLead || params.data.websiteId) && (
                        <>
                          <button
                            type="button"
                            aria-label="View edit history"
                            title="View Edit History"
                            className="flex h-8 w-8 items-center justify-center text-black hover:text-primary"
                            onClick={() => setHistoryLead(params.data)}
                          >
                            <MdHistory size={21} />
                          </button>
                          <button
                            type="button"
                            aria-label="Edit lead"
                            title="Edit Lead"
                            className="flex h-8 w-8 items-center justify-center text-black hover:text-primary"
                            onClick={() => handleEditLead(params.data)}
                          >
                            <HiPencilSquare size={24} />
                          </button>
                        </>
                      )}
                  </div>
                ),
              },
            ]}
            search={true}
            hideFilter={false}
            exportButtonVariant="light"
            exportAction={
              <IconButton
                aria-label="Export table"
                title="Export"
                onClick={handleLeadsExport}
                className="!h-9 !w-9 !rounded-xl"
                sx={{
                  border: "1px solid #dfe6ef",
                  bgcolor: "#fff",
                  color: "#0A2472",
                  boxShadow: "0 1px 3px rgba(15, 23, 42, 0.12)",
                  "&:hover": { bgcolor: "#f5f8ff" },
                }}
              >
                <FileDownloadOutlined fontSize="small" />
              </IconButton>
            }
            dateColumn="dateOfContact"
            initialMonth={selectedMonth}
            key="leads-table"
            hideHeaderDivider
            tableRef={leadsTableRef}
            searchRowActionsPosition="aboveFilter"
            searchRowActions={
              <div className="flex items-center gap-2">
                <PrimaryButton
                  title="Add Leads"
                  icon={LuPlus}
                  iconSize="1.4rem"
                  variant="toolbar"
                  handleSubmit={() => setAddLeadOpen(true)}
                />
              </div>
            }
          />
      <MuiModal
        open={addLeadOpen}
        onClose={() => setAddLeadOpen(false)}
        hideHeader
        widthClass="w-[min(94vw,780px)]"
      >
        <div className="relative [&_.shared-form-page]:!p-0 [&_.shared-form-frame]:!rounded-none [&_.shared-form-frame]:!border-0 [&_.shared-form-frame]:!p-0">
          <div
            aria-hidden="true"
            className="absolute -left-4 -right-4 -top-4 h-1 bg-[#1E3D73]"
          />
          <button
            type="button"
            aria-label="Close add lead form"
            onClick={() => setAddLeadOpen(false)}
            className="absolute right-0 top-2 z-30 rounded-md p-1 text-[#7b8794] transition-colors duration-150 hover:bg-[#fee2e2] hover:text-[#dc2626]"
          >
            <IoMdClose size={19} />
          </button>
          <FormLayout
            title="Add Leads"
            icon={LuClipboardList}
            onSubmit={handleSubmit((data) => createLead(data))}
            actions={
              <div className="shared-form-actions">
                <button
                  type="button"
                  className="shared-form-action-button shared-form-reset-button"
                  onClick={() => reset()}
                >
                  <LuRotateCcw aria-hidden="true" />
                  <span>Reset</span>
                </button>
                <div className="shared-form-primary-actions">
                  <PrimaryButton
                    title="Add Leads"
                    type="submit"
                    icon={LuSend}
                    disabled={isCreatingLead}
                    isLoading={isCreatingLead}
                  />
                </div>
              </div>
            }
          >
            <FormSection
              title="Lead Details"
              icon={LuClipboardList}
              fullWidth
            >
              <LocalizationProvider dateAdapter={AdapterDayjs}>
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  {addLeadFields.map(renderAddLeadField)}
                </div>
              </LocalizationProvider>
            </FormSection>
          </FormLayout>
        </div>
      </MuiModal>
      {editingWebsiteLead && (
        <WebsiteLeadEditForm
          lead={editingWebsiteLead}
          onClose={() => setEditingWebsiteLead(null)}
          onSave={(changes) => {
            setWebsiteFieldErrors({});
            websiteEdit.mutate({ lead: editingWebsiteLead, changes });
          }}
          saving={websiteEdit.isPending}
          serverErrors={websiteFieldErrors}
        />
      )}
      {historyLead && (
        <SalesEditHistory
          title="Lead Edit History"
          editHistory={history.data || EMPTY_LEADS}
          historyPending={history.isPending}
          historyError={history.isError}
          onClose={() => setHistoryLead(null)}
        />
      )}
      <MuiModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        hideHeader
        widthClass="w-[min(92vw,600px)]"
      >
        <div className="relative [&_.shared-form-page]:!p-0 [&_.shared-form-page]:!bg-transparent [&_.shared-form-frame]:!rounded-none [&_.shared-form-frame]:!border-0 [&_.shared-form-frame]:!p-0">
          <div
            aria-hidden="true"
            className="absolute -left-4 -right-4 -top-4 h-1 bg-[#1E3D73]"
          />
          <button
            type="button"
            aria-label="Close view lead details"
            onClick={() => setModalOpen(false)}
            className="absolute right-0 top-2 z-30 rounded-md p-1 text-[#7b8794] transition-colors duration-150 hover:bg-[#fee2e2] hover:text-[#dc2626]"
          >
            <IoMdClose size={19} />
          </button>
          <DetailLayout
            embedded
            title="View Leads Details"
            icon={MdOutlineRemoveRedEye}
          >
            {selectedLead ? (
              <DetailSection
                title="Lead Details"
                icon={LuClipboardList}
                fullWidth
              >
                <div className="shared-detail-rows">
                  {(selectedLead.websiteKind === "product"
                    ? productViewFields
                    : selectedLead.isWebsiteLead
                      ? websiteViewFields
                      : viewDetailFields
                  ).map(({ label, field, type }) => (
                    <DetailRow
                      key={field}
                      label={label}
                      value={formatViewDetail(selectedLead, field, type)}
                    />
                  ))}
                </div>
              </DetailSection>
            ) : (
              <div className="px-2 py-6 text-content text-primary">
                No lead selected.
              </div>
            )}
          </DetailLayout>
        </div>
      </MuiModal>
    </div>
  );
};

export default UniqueLeads;
