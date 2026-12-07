const buildDateFilter = require("../../utils/dateFilter");
const { fetchKraKpaReport } = require('./kraKpaReports');
const {
  fetchBudgetService,
  fetchVoucherService,
  fetchBudgetVoucherService,
  fetchProfitLossReportService,
  fetchPerSqFtExpenseService,
} = require("./finance");
const { fetchTicketReportService } = require("./ticket");
const { fetchVendorReportService } = require("./vendor");
const {
  fetchPerformanceReportService,
  fetchDepartmentWiseKpaOverviewReportService,
  fetchDepartmentWiseKraOverviewReportService,
} = require("./performance");
const {
  fetchDeptTaskReportService,
  fetchMyTasksReportService,
  fetchDepartmentWiseTasksOverviewReportService,
} = require("./task");
const {
  fetchAssetReportService,
  fetchAssignedAssetReportService,
} = require("./asset");
const { fetchMeetingReportService } = require("./meeting");
const {
  fetchVisitorReportService,
  fetchInternalVisitorsReportService,
  fetchClientVisitorsReportService,
} = require("./visitor");
const {
  fetchCoworkingRevenueService,
  fetchWorkationRevenueReportService,
  fetchVerticalRevenueReportService,
} = require("./revenue");

const { fetchMeetingRevenueReportService } = require("./revenue");
const { fetchAlternateRevenueReportService } = require("./revenue");
const { fetchVirtualOfficeRevenueReportService } = require("./revenue");
const {
  fetchCoworkingClientReportService,
  fetchVirtualOfficeClientsReportService,
  fetchCoworkingMembersReportService,
  fetchWorkationClientsReportService,
  fetchInventoryBuildingUnitsReportService,
  fetchClientsOccupancyReportService,
} = require("./client");
const {
  fetchUsersReportService,
  fetchLeavesReportService,
  fetchAttendanceReportService,
  fetchHousekeepingStaffReportService,
} = require("./employees");
const { fetchLeadReportService } = require("./lead");
const { fetchUnitReportService } = require("./unit");
const { fetchHolidayAndEventsService } = require("./holidayEvent");
const { fetchInventoryService } = require("./inventory");
const { fetchPrintoutReportService } = require("../printoutService");
const {
  fetchWeeklyScheduleReportService,
  fetchHousekeepingScheduleReportService,
} = require("./weeklySchedule");
const normalizeReportIdentifier = (value = "") =>
  value
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "-")
    .replace(/[^a-z0-9-]/g, "")
    .replace(/-report$/, "");

const COMMON_REPORT_CONTEXT_KEYS = [
  "departmentId",
  "departments",
  "roles",
  "company",
  "user",
];
const FINANCE_REPORT_CONTEXT_KEYS = [
  "departments",
  "departmentId",
  "roles",
  "company",
];

const pickContext = (context = {}, keys = []) =>
  keys.reduce((params, key) => {
    if (Object.prototype.hasOwnProperty.call(context, key)) {
      params[key] = context[key];
    }

    return params;
  }, {});

const buildReportDateFilter = (dateFilter, field) =>
  buildDateFilter({
    startDate: dateFilter?.startDate,
    endDate: dateFilter?.endDate,
    field,
  });

const createReportService =
  (
    service,
    { dateField, contextKeys = COMMON_REPORT_CONTEXT_KEYS, staticParams = {} },
  ) =>
  async (context = {}) =>
    service({
      ...pickContext(context, contextKeys),
      dateFilter: buildReportDateFilter(context.dateFilter, dateField),
      isReport: true,
      ...staticParams,
    });

const createPerformanceReportService = (type) =>
  createReportService(fetchPerformanceReportService, {
    dateField: "assignedDate",
    staticParams: { isReport: true, type },
  });

/**
 * Stable keys should come from Report.reportKey in DB where possible.
 * Keeping reportName aliases for backward compatibility.
 */

const reportServiceRegistry = {
  ...Object.fromEntries(['daily-logs', 'due-tasks', 'daily-score'].flatMap((kind) =>
    ['individual', 'department'].map((scope) => [
      `${scope}-${kind}`,
      (context) => fetchKraKpaReport({ ...context, dateFilter: buildReportDateFilter(context.dateFilter, kind === 'due-tasks' ? 'identificationDate' : 'date') }, { individual: scope === 'individual', kind }),
    ]),
  )),
  printout: createReportService(fetchPrintoutReportService, {
    dateField: "takenAt",
  }),
  inventory: createReportService(fetchInventoryService, {
    dateField: "createdAt",
  }),
  holidayevent: createReportService(fetchHolidayAndEventsService, {
    dateField: "createdAt",
  }),
  verticalwisetotalrevenuebreakup: async (context = {}) =>
    fetchVerticalRevenueReportService({
      dateFilter: context.dateFilter,
    }),
  occupancydeskclientswisereport: createReportService(
    fetchClientsOccupancyReportService,
    {
      dateField: "createdAt",
    },
  ),
  inventorybuildingunitwise: createReportService(
    fetchInventoryBuildingUnitsReportService,
    {
      dateField: "createdAt",
      staticParams: { type: "offices" },
    },
  ),

  unit: createReportService(fetchUnitReportService, {
    dateField: "createdAt",
  }),

  attendance: createReportService(fetchAttendanceReportService, {
    dateField: "inTime",
  }),

  approvedattendance: createReportService(fetchAttendanceReportService, {
    dateField: "inTime",
    staticParams: { type: "Approved" },
  }),

  pendingattendance: createReportService(fetchAttendanceReportService, {
    dateField: "inTime",
    staticParams: { type: "Pending" },
  }),

  leaves: createReportService(fetchLeavesReportService, {
    dateField: "fromDate",
  }),

  approvedleaves: createReportService(fetchLeavesReportService, {
    dateField: "fromDate",
    staticParams: { type: "Approved" },
  }),

  pendingleaves: createReportService(fetchLeavesReportService, {
    dateField: "fromDate",
    staticParams: { type: "Pending" },
  }),

  employees: createReportService(fetchUsersReportService, {
    dateField: "startDate",
  }),

  pastemployees: createReportService(fetchUsersReportService, {
    dateField: "startDate",
    staticParams: { type: "pastEmployees" },
  }),

  housekeepingschedule: createReportService(
    fetchHousekeepingScheduleReportService,
    {
      dateField: "startDate",
    },
  ),
  weeklyschedule: createReportService(fetchWeeklyScheduleReportService, {
    dateField: "startDate",
  }),

  housekeepingstaff: createReportService(fetchHousekeepingStaffReportService, {
    dateField: "dateOfJoining",
  }),

  "external-clients": createReportService(fetchClientVisitorsReportService, {
    dateField: "checkIn",
    contextKeys: ["departmentId", "company"],
    staticParams: { type: "meeting" },
  }),

  "open-desk-clients": createReportService(fetchClientVisitorsReportService, {
    dateField: "checkIn",
    contextKeys: ["departmentId", "company"],
    staticParams: { type: "open-desk" },
  }),

  "virtual-office-clients": createReportService(
    fetchVirtualOfficeClientsReportService,
    {
      dateField: "termStartDate",
    },
  ),

  "coworking-client-members-biometric": createReportService(
    fetchCoworkingMembersReportService,
    {
      dateField: "dateOfJoining",
    },
  ),

  "coworking-client-members": createReportService(
    fetchCoworkingMembersReportService,
    {
      dateField: "dateOfJoining",
    },
  ),

  "coworking-clients": createReportService(fetchCoworkingClientReportService, {
    dateField: "startDate",
  }),

  "virtual-office-revenue": createReportService(
    fetchVirtualOfficeRevenueReportService,
    {
      dateField: "rentDate",
    },
  ),

  "workation-clients": createReportService(fetchWorkationClientsReportService, {
    dateField: "startDate",
  }),

  "alternate-revenue": createReportService(fetchAlternateRevenueReportService, {
    dateField: "invoiceCreationDate",
  }),

  "coworking-revenue": createReportService(fetchCoworkingRevenueService, {
    dateField: "rentDate",
  }),

  "workation-revenue": createReportService(fetchWorkationRevenueReportService, {
    dateField: "date",
  }),

  "unique-leads": createReportService(fetchLeadReportService, {
    dateField: "dateOfContact",
  }),

  collection: createReportService(fetchCoworkingRevenueService, {
    dateField: "rentDate",
    staticParams: { type: "collection" },
  }),

  "meeting-revenue": createReportService(fetchMeetingRevenueReportService, {
    dateField: "date",
  }),

  "dept-kpa": createPerformanceReportService("KPA"),
  "dept-wise-kpa-overview": createReportService(
    fetchDepartmentWiseKpaOverviewReportService,
    {
      dateField: "assignedDate",
    },
  ),
  "dept-kra": createPerformanceReportService("KRA"),
  "dept-wise-kra-overview": createReportService(
    fetchDepartmentWiseKraOverviewReportService,
    {
      dateField: "assignedDate",
    },
  ),
  "individual-kra": createPerformanceReportService("INDIVIDUALKRA"),
  "individual-kpa": createPerformanceReportService("INDIVIDUALKPA"),

  "my-task": createReportService(fetchMyTasksReportService, {
    dateField: "assignedDate",
  }),
  "department-task": createReportService(fetchDeptTaskReportService, {
    dateField: "assignedDate",
  }),
  "dept-wise-tasks-overview": createReportService(
    fetchDepartmentWiseTasksOverviewReportService,
    {
      dateField: "assignedDate",
    },
  ),

  asset: createReportService(fetchAssignedAssetReportService, {
    dateField: "createdAt",
    contextKeys: [...COMMON_REPORT_CONTEXT_KEYS, "query"],
  }),

  "internal-meeting": createReportService(fetchMeetingReportService, {
    dateField: "startDate",
    staticParams: { type: "internal" },
  }),

  "external-meeting": createReportService(fetchMeetingReportService, {
    dateField: "startDate",
    staticParams: { type: "external" },
  }),

  visitor: createReportService(fetchInternalVisitorsReportService, {
    dateField: "checkIn",
  }),

  client: createReportService(fetchClientVisitorsReportService, {
    dateField: "checkIn",
    staticParams: { type: "client" },
  }),

  ticket: createReportService(fetchTicketReportService, {
    dateField: "createdAt",
    contextKeys: ["departmentId", "roles", "departments"],
  }),

  "department-budget": createReportService(fetchBudgetService, {
    dateField: "dueDate",
    contextKeys: FINANCE_REPORT_CONTEXT_KEYS,
    staticParams: { type: "dept" },
  }),

  "overall-budget": createReportService(fetchBudgetService, {
    dateField: "dueDate",
    contextKeys: FINANCE_REPORT_CONTEXT_KEYS,
    staticParams: { type: "overall" },
  }),

  "total-monthly-profit-loss": createReportService(
    fetchProfitLossReportService,
    {
      dateField: "dueDate",
      contextKeys: FINANCE_REPORT_CONTEXT_KEYS,
      staticParams: { type: "total" },
    },
  ),

  persqftexpense: createReportService(fetchPerSqFtExpenseService, {
    dateField: "dueDate",
    contextKeys: FINANCE_REPORT_CONTEXT_KEYS,
  }),

  persqftelectricalexpense: createReportService(fetchPerSqFtExpenseService, {
    dateField: "dueDate",
    contextKeys: FINANCE_REPORT_CONTEXT_KEYS,
    staticParams: { type: "electrical" },
  }),

  // "historical-profit-loss": createReportService(fetchProfitLossReportService, {
  //   dateField: "dueDate",
  //   contextKeys: FINANCE_REPORT_CONTEXT_KEYS,
  //   staticParams: { type: "historical" },
  // }),

  historicalprofitloss: createReportService(fetchProfitLossReportService, {
    dateField: "dueDate",
    contextKeys: FINANCE_REPORT_CONTEXT_KEYS,
    staticParams: { type: "historical" },
  }),

  "expense-per-sqft": createReportService(fetchProfitLossReportService, {
    dateField: "dueDate",
    contextKeys: FINANCE_REPORT_CONTEXT_KEYS,
    staticParams: { type: "sqft" },
  }),

  payouts: createReportService(fetchBudgetVoucherService, {
    dateField: "dueDate",
    contextKeys: FINANCE_REPORT_CONTEXT_KEYS,
    staticParams: { type: "payout" },
  }),

  "landlord-payments": createReportService(fetchBudgetVoucherService, {
    dateField: "dueDate",
    contextKeys: FINANCE_REPORT_CONTEXT_KEYS,
    staticParams: { type: "landlord-payments" },
  }),

  "department-voucher": createReportService(fetchVoucherService, {
    dateField: "dueDate",
    contextKeys: FINANCE_REPORT_CONTEXT_KEYS,
    staticParams: { type: "dept" },
  }),

  "overall-voucher": createReportService(fetchVoucherService, {
    dateField: "dueDate",
    contextKeys: FINANCE_REPORT_CONTEXT_KEYS,
    staticParams: { type: "overall" },
  }),

  "electricity-expense": createReportService(fetchBudgetService, {
    dateField: "dueDate",
    contextKeys: FINANCE_REPORT_CONTEXT_KEYS,
    staticParams: { type: "electricity" },
  }),

  statutory: createReportService(fetchBudgetService, {
    dateField: "dueDate",
    contextKeys: FINANCE_REPORT_CONTEXT_KEYS,
    staticParams: { type: "statutory" },
  }),

  vendor: createReportService(fetchVendorReportService, {
    dateField: "onboardingDate",
  }),
};

const resolveReportService = (reportMeta = {}) => {
  const key = normalizeReportIdentifier(reportMeta.reportKey || "");
  const name = normalizeReportIdentifier(reportMeta.reportName || "");

  if (key && reportServiceRegistry[key]) {
    return reportServiceRegistry[key];
  }

  if (name && reportServiceRegistry[name]) {
    return reportServiceRegistry[name];
  }

  return null;
};

module.exports = {
  reportServiceRegistry,
  resolveReportService,
};
