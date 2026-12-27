const MeetingRevenue = require("../../models/sales/MeetingRevenue");
const {
  getMeetingPaymentDetails,
} = require("../../utils/meetingPaymentDetails");

// Load revenue once per result batch, scoped to the current company and linked meetings.
const attachMeetingPaymentDetails = async (records, company) => {
  const linked = records.filter((record) => record.meeting?._id);
  if (!linked.length || !company) return;
  const ids = [...new Set(linked.map((record) => String(record.meeting._id)))];
  const revenues = await MeetingRevenue.find({ company, meeting: { $in: ids } })
    .select(
      "meeting date paymentDate hoursBooked costPerHour taxable gst totalAmount remarks invoice invoiceUploadedAt invoiceUploadedBy financeStatus",
    )
    .sort({ date: -1, updatedAt: -1, createdAt: -1 })
    .populate({
      path: "invoiceUploadedBy",
      select: "firstName middleName lastName employeeName",
    })
    .lean();
  const byMeeting = new Map();
  for (const revenue of revenues) {
    const id = String(revenue.meeting);
    if (!byMeeting.has(id)) byMeeting.set(id, revenue);
  }
  for (const record of linked) {
    record.meetingPaymentDetails = getMeetingPaymentDetails(
      byMeeting.get(String(record.meeting._id)),
      record.meeting,
    );
  }
};

const { default: mongoose } = require("mongoose");
const ExternalVisits = require("../../models/visitor/ExternalVisits");
const Visitor = require("../../models/visitor/Visitor");
const Meeting = require("../../models/meetings/Meetings");
const { getPagination } = require("../../utils/pagination");
const {
  buildSearchRegex,
  resolveReferenceIds,
} = require("../../utils/referenceSearch");
const UserData = require("../../models/hr/UserData");
const CoworkingClient = require("../../models/sales/CoworkingClient");
const CoworkingMember = require("../../models/sales/CoworkingMembers");
const Unit = require("../../models/locations/Unit");
const Building = require("../../models/locations/Building");

const buildVisitorSearchConditions = async ({
  company,
  search,
  includeDayPassPaymentStatus = false,
}) => {
  const searchRegex = buildSearchRegex(search);
  if (!searchRegex) return [];

  const { users, members, clients } = await resolveReferenceIds(searchRegex, [
    {
      key: "users",
      model: UserData,
      fields: ["firstName", "lastName", "email"],
      extraFilter: { company },
    },
    {
      key: "members",
      model: CoworkingMember,
      fields: ["employeeName", "email"],
      extraFilter: { company },
    },
    {
      key: "clients",
      model: CoworkingClient,
      fields: ["clientName", "companyName", "name"],
    },
  ]);
  const normalizedSearch = String(search || "")
    .trim()
    .toLowerCase();
  const paymentConditions = [];

  if (normalizedSearch === "paid") {
    paymentConditions.push({ paymentStatus: true });
  }
  if (
    normalizedSearch === "unpaid" ||
    normalizedSearch === "wait for payment"
  ) {
    paymentConditions.push({ paymentStatus: false });
  }
  if (
    normalizedSearch === "verify payment" ||
    normalizedSearch === "under review"
  ) {
    paymentConditions.push({
      paymentStatus: true,
      paymentVerification: "Under Review",
    });
  }
  if (normalizedSearch === "completed" || normalizedSearch === "verified") {
    paymentConditions.push({
      paymentStatus: true,
      paymentVerification: "Verified",
    });
  }
  if (normalizedSearch === "review payment" || normalizedSearch === "pending") {
    paymentConditions.push({
      paymentStatus: true,
      paymentVerification: { $nin: ["Under Review", "Verified"] },
    });
  }

  const paymentVisitorIds =
    includeDayPassPaymentStatus && paymentConditions.length
      ? await ExternalVisits.distinct("visitorId", {
          company,
          visitorType: { $in: ["Full-Day Pass", "Half-Day Pass"] },
          $or: paymentConditions,
        })
      : [];

  return [
    { firstName: searchRegex },
    { lastName: searchRegex },
    { visitorCompany: searchRegex },
    { brandName: searchRegex },
    { registeredClientCompany: searchRegex },
    { purposeOfVisit: searchRegex },
    { visitorType: searchRegex },
    { email: searchRegex },
    { phoneNumber: searchRegex },
    {
      $expr: {
        $regexMatch: {
          input: {
            $trim: {
              input: {
                $concat: [
                  { $ifNull: ["$firstName", ""] },
                  " ",
                  { $ifNull: ["$lastName", ""] },
                ],
              },
            },
          },
          regex: searchRegex.source,
          options: "i",
        },
      },
    },
    ...(users.length ? [{ toMeet: { $in: users } }] : []),
    ...(users.length ? [{ checkedInBy: { $in: users } }] : []),
    ...(users.length ? [{ checkedOutBy: { $in: users } }] : []),
    ...(members.length ? [{ clientToMeet: { $in: members } }] : []),
    ...(clients.length ? [{ toMeetCompany: { $in: clients } }] : []),
    ...(paymentVisitorIds.length ? [{ _id: { $in: paymentVisitorIds } }] : []),
  ];
};

const normalizeVisitorQuery = (query) =>
  typeof query === "string" ? query : query?.query;

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const populateVisitorListFields = [
  {
    path: "department",
    select: "name",
  },
  {
    path: "visitorCompany",
    select: "companyName pocName",
  },
  {
    path: "toMeet",
    select: "firstName lastName email",
  },
  {
    path: "toMeetCompany",
    select: "clientName companyName name",
  },
  {
    path: "clientToMeet",
    select: "employeeName email",
  },
  {
    path: "checkedInBy",
    select: "firstName lastName",
  },
  {
    path: "checkedOutBy",
    select: "firstName lastName",
  },
  {
    path: "meeting",
    select:
      "subject agenda startDate endDate startTime endTime extendTime meetingType status paymentBaseAmount paymentGstAmount paymentAmount paymentStatus paymentMode paymentProof paymentVerification bookedRoom",
    populate: {
      path: "bookedRoom",
      select: "name perHourPrice location",
      populate: {
        path: "location",
        select: "unitNo unitName building",
        populate: { path: "building", select: "buildingName" },
      },
    },
  },
  {
    path: "building",
    select: "buildingName",
  },
  {
    path: "unit",
    select: "unitNo unitName",
  },
];

const populateExternalVisitFields = [
  {
    path: "invoiceUploadedBy",
    select: "firstName middleName lastName employeeName name",
  },
  { path: "department", select: "name" },
  { path: "toMeet", select: "firstName lastName email" },
  {
    path: "toMeetCompany",
    select: "clientName companyName name",
  },
  { path: "clientToMeet", select: "employeeName email" },
  { path: "checkedInBy", select: "firstName lastName" },
  { path: "checkedOutBy", select: "firstName lastName" },
  {
    path: "meeting",
    select:
      "subject agenda startDate endDate startTime endTime extendTime meetingType status paymentBaseAmount paymentGstAmount paymentAmount paymentStatus paymentMode paymentProof paymentVerification bookedRoom",
    populate: {
      path: "bookedRoom",
      select: "name perHourPrice location",
      populate: {
        path: "location",
        select: "unitNo unitName building",
        populate: { path: "building", select: "buildingName" },
      },
    },
  },
  {
    path: "unit",
    select: "unitNo unitName building",
    populate: { path: "building", select: "buildingName" },
  },
];

const attachExternalVisits = async (visitors, companyId, dateFilter) => {
  if (!Array.isArray(visitors) || visitors.length === 0) {
    return visitors;
  }

  const visitorIds = visitors.map((visitor) => visitor._id).filter(Boolean);
  const visits = await ExternalVisits.find({
    visitorId: { $in: visitorIds },
    ...(companyId && { company: companyId }),
    ...(dateFilter?.checkIn && { dateOfVisit: dateFilter.checkIn }),
  })
    .select("-__v")
    .sort({ checkIn: -1 })
    .populate(populateExternalVisitFields)
    .lean()
    .exec();

  const visitsByVisitor = visits.reduce((acc, visit) => {
    const visitorId = visit.visitorId?.toString();
    if (!visitorId) {
      return acc;
    }

    if (!acc[visitorId]) {
      acc[visitorId] = [];
    }

    acc[visitorId].push(visit);
    return acc;
  }, {});

  return visitors.map((visitor) => ({
    ...visitor,
    externalVisits: visitsByVisitor[visitor._id.toString()] || [],
  }));
};

const attachVisitCounts = async (visitors, companyId) => {
  if (!Array.isArray(visitors) || visitors.length === 0) return visitors;

  const visitorIds = visitors.map((visitor) => visitor._id).filter(Boolean);
  const counts = await ExternalVisits.aggregate([
    {
      $match: {
        visitorId: { $in: visitorIds },
        ...(companyId && { company: companyId }),
      },
    },
    {
      $group: {
        _id: "$visitorId",
        internal: {
          $sum: {
            $cond: [
              {
                $or: [
                  { $eq: ["$visitorFlag", "Visitor"] },
                  { $in: ["Visitor", { $ifNull: ["$visitorRoles", []] }] },
                  { $in: ["$visitorType", ["Walk In", "Scheduled"]] },
                ],
              },
              1,
              0,
            ],
          },
        },
        client: {
          $sum: {
            $cond: [
              {
                $or: [
                  { $eq: ["$visitorFlag", "Client"] },
                  { $in: ["Client", { $ifNull: ["$visitorRoles", []] }] },
                  {
                    $in: [
                      "$visitorType",
                      ["Meeting", "Full-Day Pass", "Half-Day Pass"],
                    ],
                  },
                ],
              },
              1,
              0,
            ],
          },
        },
      },
    },
  ]);

  const countsByVisitor = new Map(
    counts.map((count) => [count._id.toString(), count]),
  );
  const normalizeType = (value) =>
    String(value || "")
      .toLowerCase()
      .replace(/[^a-z]/g, "");

  return visitors.map((visitor) => {
    const storedCounts = countsByVisitor.get(visitor._id.toString()) || {};
    const roles = Array.isArray(visitor.visitorRoles)
      ? visitor.visitorRoles
      : [];
    const normalizedType = normalizeType(visitor.visitorType);
    const isInternal =
      visitor.visitorFlag === "Visitor" ||
      roles.includes("Visitor") ||
      ["walkin", "scheduled"].includes(normalizedType);
    const isClient =
      visitor.visitorFlag === "Client" ||
      roles.includes("Client") ||
      ["meeting", "fulldaypass", "halfdaypass"].includes(normalizedType);
    const internal = Number(storedCounts.internal || 0) || (isInternal ? 1 : 0);
    const client = Number(storedCounts.client || 0) || (isClient ? 1 : 0);

    return {
      ...visitor,
      visitCounts: { internal, client, total: internal + client },
    };
  });
};

const getDayPassPaymentSearchConditions = (search) => {
  const normalizedSearch = String(search || "")
    .trim()
    .toLowerCase();

  if (normalizedSearch === "paid") return [{ paymentStatus: true }];
  if (
    normalizedSearch === "unpaid" ||
    normalizedSearch === "wait for payment"
  ) {
    return [{ paymentStatus: false }];
  }
  if (
    normalizedSearch === "verify payment" ||
    normalizedSearch === "under review"
  ) {
    return [{ paymentStatus: true, paymentVerification: "Under Review" }];
  }
  if (normalizedSearch === "completed" || normalizedSearch === "verified") {
    return [{ paymentStatus: true, paymentVerification: "Verified" }];
  }
  if (normalizedSearch === "review payment" || normalizedSearch === "pending") {
    return [
      {
        paymentStatus: true,
        paymentVerification: { $nin: ["Under Review", "Verified"] },
      },
    ];
  }

  return [];
};

const fetchFinanceDayPassVisits = async ({
  companyId,
  dateFilter,
  search,
  buildingName,
  visitStatus = "all",
  shouldPaginate,
  parsedPage,
  parsedLimit,
  skip,
}) => {
  const clientRoleFilter = {
    company: companyId,
    $or: [{ visitorFlag: "Client" }, { visitorRoles: "Client" }],
  };
  const normalizedSearch = String(search || "")
    .trim()
    .slice(0, 100);
  const searchRegex = buildSearchRegex(normalizedSearch);

  const clientVisitorIds = await Visitor.find(clientRoleFilter).distinct("_id");
  let matchingVisitorIds = clientVisitorIds;
  if (searchRegex) {
    const visitorSearchConditions = await buildVisitorSearchConditions({
      company: companyId,
      search: normalizedSearch,
    });
    const visitorFilter = {
      $and: [clientRoleFilter, { $or: visitorSearchConditions }],
    };
    matchingVisitorIds = await Visitor.find(visitorFilter).distinct("_id");
  }

  const visitFilter = {
    company: companyId,
    visitorId: { $in: clientVisitorIds },
    visitorType: { $in: ["Full-Day Pass", "Half-Day Pass"] },
    ...(dateFilter?.checkIn && { dateOfVisit: dateFilter.checkIn }),
  };

  if (buildingName) {
    const normalizedBuildingName = String(buildingName).trim().toLowerCase();
    const buildingRegex = normalizedBuildingName.includes("sunte")
      ? /^Sunte(?:ch|ck)/i
      : new RegExp(
          `^${String(buildingName)
            .trim()
            .replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`,
          "i",
        );
    const buildingIds = await Building.find({
      company: companyId,
      buildingName: buildingRegex,
    }).distinct("_id");
    const unitIds = buildingIds.length
      ? await Unit.find({ company: companyId, building: { $in: buildingIds } }).distinct("_id")
      : [];

    visitFilter.$and = [
      ...(visitFilter.$and || []),
      normalizedBuildingName.includes("dempo")
        ? { unit: { $in: unitIds } }
        : {
            $or: [
              { unit: { $in: unitIds } },
              { unit: { $exists: false } },
              { unit: null },
            ],
          },
    ];
  }

  if (searchRegex) {
    const paymentConditions =
      getDayPassPaymentSearchConditions(normalizedSearch);
    visitFilter.$or = [
      { purposeOfVisit: searchRegex },
      { visitorType: searchRegex },
      { paymentMode: searchRegex },
      { paymentVerification: searchRegex },
      ...paymentConditions,
    ];

    if (matchingVisitorIds.length) {
      visitFilter.$or.push({ visitorId: { $in: matchingVisitorIds } });
    }
  }

  const summaryFilter = { ...visitFilter };
  const summaryPromise = Promise.all([
    ExternalVisits.distinct("visitorId", summaryFilter).exec(),
    ExternalVisits.distinct("visitorId", {
      ...summaryFilter,
      visitorType: "Full-Day Pass",
    }).exec(),
    ExternalVisits.distinct("visitorId", {
      ...summaryFilter,
      visitorType: "Half-Day Pass",
    }).exec(),
  ]).then(([clients, fullDayClients, halfDayClients]) => ({
    totalClients: clients.length,
    fullDay: fullDayClients.length,
    halfDay: halfDayClients.length,
  }));

  if (visitStatus === "full-day") {
    visitFilter.visitorType = "Full-Day Pass";
  } else if (visitStatus === "half-day") {
    visitFilter.visitorType = "Half-Day Pass";
  }

  let visitsQuery = ExternalVisits.find(visitFilter)
    .sort({ dateOfVisit: -1, _id: -1 })
    .populate({
      path: "visitorId",
      select:
        "firstName middleName lastName email gender phoneNumber city state sector brandName registeredClientCompany gstNumber gstFile panNumber panFile idProof otherFile visitorCompany visitorFlag visitorRoles",
    })
    .populate(populateExternalVisitFields)
    .lean();

  if (shouldPaginate) {
    visitsQuery = visitsQuery.skip(skip).limit(parsedLimit);
  }

  const [visits, total, summary] = await Promise.all([
    visitsQuery.exec(),
    shouldPaginate ? ExternalVisits.countDocuments(visitFilter).exec() : null,
    summaryPromise,
  ]);
  await attachMeetingPaymentDetails(visits, companyId);
  const data = visits
    .filter((visit) => visit.visitorId)
    .map((visit) => {
      const { visitorId, ...visitData } = visit;
      return {
        ...visitorId,
        externalVisits: [visitData],
      };
    });

  if (!shouldPaginate) return data;

  return {
    data,
    summary,
    pagination: {
      page: parsedPage,
      limit: parsedLimit,
      total,
      totalPages: Math.ceil(total / parsedLimit),
    },
  };
};

const fetchVisitorReportVisits = async ({
  companyId,
  dateFilter,
  search,
  type = "",
  visitStatus = "all",
  meetingOnly = false,
  shouldPaginate,
  parsedPage,
  parsedLimit,
  skip,
  uniqueByVisitor = false,
}) => {
  const normalizedSearch = String(search || "")
    .trim()
    .slice(0, 100);
  const searchRegex = buildSearchRegex(normalizedSearch);
  const visitFilter = {
    company: companyId,
    visitorId: { $ne: null },
    ...(meetingOnly && { meeting: { $ne: null } }),
    ...(dateFilter?.checkIn && { dateOfVisit: dateFilter.checkIn }),
  };

  if (type === "day-pass") {
    visitFilter.visitorType = {
      $in: ["Full-Day Pass", "Half-Day Pass"],
    };
  }

  if (searchRegex) {
    const visitorSearchConditions = await buildVisitorSearchConditions({
      company: companyId,
      search: normalizedSearch,
    });
    const matchingVisitorIds = await Visitor.find({
      company: companyId,
      $or: visitorSearchConditions,
    }).distinct("_id");
    const { users, members, clients } = await resolveReferenceIds(searchRegex, [
      {
        key: "users",
        model: UserData,
        fields: ["firstName", "lastName", "email"],
        extraFilter: { company: companyId },
      },
      {
        key: "members",
        model: CoworkingMember,
        fields: ["employeeName", "email"],
        extraFilter: { company: companyId },
      },
      {
        key: "clients",
        model: CoworkingClient,
        fields: ["clientName", "companyName", "name"],
      },
    ]);

    const searchConditions = [
      { purposeOfVisit: searchRegex },
      { visitorType: searchRegex },
      { visitorCompany: searchRegex },
      { paymentMode: searchRegex },
      { paymentVerification: searchRegex },
      ...(matchingVisitorIds.length
        ? [{ visitorId: { $in: matchingVisitorIds } }]
        : []),
      ...(users.length ? [{ toMeet: { $in: users } }] : []),
      ...(users.length ? [{ checkedInBy: { $in: users } }] : []),
      ...(users.length ? [{ checkedOutBy: { $in: users } }] : []),
      ...(members.length ? [{ clientToMeet: { $in: members } }] : []),
      ...(clients.length ? [{ toMeetCompany: { $in: clients } }] : []),
    ];

    if (visitFilter.$and) {
      visitFilter.$and.push({ $or: searchConditions });
    } else {
      visitFilter.$or = searchConditions;
    }
  }

  const summaryFilter = { ...visitFilter };
  const summaryPromise =
    type === "day-pass"
      ? Promise.resolve(null)
      : Promise.all([
          ExternalVisits.countDocuments(summaryFilter).exec(),
          ExternalVisits.countDocuments({
            ...summaryFilter,
            visitorType: "Walk In",
          }).exec(),
          ExternalVisits.countDocuments({
            ...summaryFilter,
            visitorType: "Scheduled",
          }).exec(),
          ExternalVisits.countDocuments({
            ...summaryFilter,
            visitorType: "Half-Day Pass",
          }).exec(),
          ExternalVisits.countDocuments({
            ...summaryFilter,
            visitorType: "Full-Day Pass",
          }).exec(),
          ExternalVisits.countDocuments({
            ...summaryFilter,
            meeting: { $ne: null },
          }).exec(),
          ExternalVisits.countDocuments({
            ...summaryFilter,
            checkIn: { $ne: null },
            checkOut: null,
          }).exec(),
          ExternalVisits.countDocuments({
            ...summaryFilter,
            checkOut: { $ne: null },
          }).exec(),
        ]).then(
          ([
            all,
            walkIn,
            scheduled,
            halfDay,
            fullDay,
            meetingRoom,
            checkedIn,
            checkedOut,
          ]) => ({
            all,
            walkIn,
            scheduled,
            halfDay,
            fullDay,
            meetingRoom,
            checkedIn,
            checkedOut,
          }),
        );

  if (visitStatus === "walk-in") {
    visitFilter.visitorType = "Walk In";
  } else if (visitStatus === "scheduled") {
    visitFilter.visitorType = "Scheduled";
  } else if (visitStatus === "half-day") {
    visitFilter.visitorType = "Half-Day Pass";
  } else if (visitStatus === "full-day") {
    visitFilter.visitorType = "Full-Day Pass";
  } else if (visitStatus === "meeting-room") {
    visitFilter.meeting = { $ne: null };
  } else if (visitStatus === "check-in") {
    visitFilter.checkIn = { $ne: null };
    visitFilter.checkOut = null;
  } else if (visitStatus === "check-out") {
    visitFilter.checkOut = { $ne: null };
  }

  const visitsQuery = ExternalVisits.find(visitFilter)
    .sort({ dateOfVisit: -1, checkIn: -1, _id: -1 })
    .populate({
      path: "visitorId",
      select:
        "firstName middleName lastName email gender phoneNumber city state sector brandName registeredClientCompany gstNumber gstFile panNumber panFile idProof otherFile visitorCompany visitorFlag visitorRoles",
    })
    .populate(populateExternalVisitFields)
    .lean();

  let visits;
  let total;
  let summary;

  if (uniqueByVisitor) {
    const [allVisits, resolvedSummary] = await Promise.all([
      visitsQuery.exec(),
      summaryPromise,
    ]);
    summary = resolvedSummary;
    const seen = new Set();
    const deduped = [];
    for (const visit of allVisits) {
      const visitorId = visit?.visitorId?._id || visit?.visitorId;
      const key = visitorId ? String(visitorId) : null;
      if (!key || seen.has(key)) continue;
      seen.add(key);
      deduped.push(visit);
    }
    total = deduped.length;
    visits = shouldPaginate ? deduped.slice(skip, skip + parsedLimit) : deduped;
  } else {
    const pagedQuery = shouldPaginate
      ? visitsQuery.skip(skip).limit(parsedLimit)
      : visitsQuery;
    [visits, total, summary] = await Promise.all([
      pagedQuery.exec(),
      shouldPaginate ? ExternalVisits.countDocuments(visitFilter).exec() : null,
      summaryPromise,
    ]);
  }

  await attachMeetingPaymentDetails(visits, companyId);
  const data = visits
    .filter((visit) => visit.visitorId)
    .map((visit) => {
      const { visitorId, ...visitData } = visit;
      return {
        ...visitorId,
        ...visitData,
        externalVisits: [visitData],
      };
    });

  if (!shouldPaginate) return data;

  return {
    data,
    ...(summary && { summary }),
    pagination: {
      page: parsedPage,
      limit: parsedLimit,
      total,
      totalPages: Math.ceil(total / parsedLimit),
    },
  };
};

const fetchVisitorReportMeetings = async ({
  companyId,
  dateFilter,
  search,
  visitStatus = "all",
  shouldPaginate,
  parsedPage,
  parsedLimit,
  skip,
}) => {
  const normalizedSearch = String(search || "")
    .trim()
    .slice(0, 100);
  const searchRegex = buildSearchRegex(normalizedSearch);
  const meetingFilter = {
    company: companyId,
    meetingType: "External",
    externalClient: { $ne: null },
    ...(dateFilter?.checkIn && { startTime: dateFilter.checkIn }),
  };

  if (searchRegex) {
    const visitorSearchConditions = await buildVisitorSearchConditions({
      company: companyId,
      search: normalizedSearch,
    });
    const matchingVisitorIds = await Visitor.find({
      company: companyId,
      $or: visitorSearchConditions,
    }).distinct("_id");

    meetingFilter.$or = [
      { subject: searchRegex },
      { agenda: searchRegex },
      { status: searchRegex },
      { meetingType: searchRegex },
      { paymentMode: searchRegex },
      { paymentVerification: searchRegex },
      { "externalParticipants.name": searchRegex },
      { "externalParticipants.mobileNumber": searchRegex },
      ...(matchingVisitorIds.length
        ? [{ externalClient: { $in: matchingVisitorIds } }]
        : []),
    ];

    if (normalizedSearch === "paid") {
      meetingFilter.$or.push({ paymentStatus: true });
    }
    if (
      normalizedSearch === "unpaid" ||
      normalizedSearch === "wait for payment"
    ) {
      meetingFilter.$or.push({ paymentStatus: false });
    }
  }

  const meetingSummaryFilter = { ...meetingFilter };
  const summaryPromise = (async () => {
    const meetingIds = await Meeting.distinct("_id", meetingSummaryFilter);
    const [checkedInMeetingIds, checkedOutMeetingIds] = await Promise.all([
      ExternalVisits.distinct("meeting", {
        company: companyId,
        meeting: { $in: meetingIds },
        checkIn: { $ne: null },
        checkOut: null,
      }),
      ExternalVisits.distinct("meeting", {
        company: companyId,
        meeting: { $in: meetingIds },
        checkOut: { $ne: null },
      }),
    ]);

    return {
      all: meetingIds.length,
      halfDay: 0,
      fullDay: 0,
      meetingRoom: meetingIds.length,
      checkedIn: checkedInMeetingIds.length,
      checkedOut: checkedOutMeetingIds.length,
    };
  })();

  if (visitStatus === "half-day" || visitStatus === "full-day") {
    meetingFilter._id = { $in: [] };
  } else if (visitStatus === "check-in" || visitStatus === "check-out") {
    const attendanceFilter = {
      company: companyId,
      meeting: { $ne: null },
    };

    if (visitStatus === "check-in") {
      attendanceFilter.checkIn = { $ne: null };
      attendanceFilter.checkOut = null;
    } else {
      attendanceFilter.checkOut = { $ne: null };
    }

    const meetingIds = await ExternalVisits.distinct(
      "meeting",
      attendanceFilter,
    );
    meetingFilter._id = { $in: meetingIds };
  }

  let meetingsQuery = Meeting.find(meetingFilter)
    .sort({ startTime: -1, _id: -1 })
    .populate({
      path: "externalClient",
      select:
        "firstName middleName lastName email gender phoneNumber city state sector brandName registeredClientCompany gstNumber gstFile panNumber panFile idProof otherFile visitorCompany visitorFlag visitorRoles",
    })
    .populate({
      path: "bookedRoom",
      select: "name perHourPrice location",
      populate: {
        path: "location",
        select: "unitNo unitName building",
        populate: { path: "building", select: "buildingName" },
      },
    })
    .lean();

  if (shouldPaginate) {
    meetingsQuery = meetingsQuery.skip(skip).limit(parsedLimit);
  }

  const [meetings, total, summary] = await Promise.all([
    meetingsQuery.exec(),
    shouldPaginate ? Meeting.countDocuments(meetingFilter).exec() : null,
    summaryPromise,
  ]);
  const meetingIds = meetings.map((meeting) => meeting._id);
  const attendanceRecords = meetingIds.length
    ? await ExternalVisits.find({
        company: companyId,
        meeting: { $in: meetingIds },
      })
        .select(
          "meeting checkIn checkOut checkedInBy checkedOutBy dateOfVisit createdAt",
        )
        .sort({ checkIn: -1, dateOfVisit: -1, createdAt: -1 })
        .populate({ path: "checkedInBy", select: "firstName lastName" })
        .populate({ path: "checkedOutBy", select: "firstName lastName" })
        .lean()
    : [];
  const attendanceByMeeting = new Map();
  attendanceRecords.forEach((attendance) => {
    const meetingId = String(attendance.meeting);
    if (!attendanceByMeeting.has(meetingId)) {
      attendanceByMeeting.set(meetingId, attendance);
    }
  });

  const data = meetings
    .filter((meeting) => meeting.externalClient)
    .map((meeting) => {
      const visitor = meeting.externalClient;
      const attendance = attendanceByMeeting.get(String(meeting._id));
      return {
        ...visitor,
        _id: meeting._id,
        visitorId: visitor._id,
        meeting,
        visitorFlag: "Client",
        visitorType: "Meeting",
        purposeOfVisit: "Meeting Room Booking",
        dateOfVisit: meeting.startTime,
        scheduledDate: meeting.startDate,
        scheduledStartTime: meeting.startTime,
        scheduledEndTime: meeting.extendTime || meeting.endTime,
        checkIn: attendance?.checkIn || null,
        checkOut: attendance?.checkOut || null,
        checkedInBy: attendance?.checkedInBy || null,
        checkedOutBy: attendance?.checkedOutBy || null,
        amount: meeting.paymentBaseAmount ?? 0,
        discount: meeting.discountAmount ?? 0,
        gstAmount: meeting.paymentGstAmount ?? 0,
        totalAmount: meeting.paymentAmount ?? 0,
        paymentStatus: meeting.paymentStatus === true,
        paymentMode: meeting.paymentMode || null,
        paymentProof: meeting.paymentProof || {},
        paymentVerification: meeting.paymentVerification || "Pending",
        externalVisits: [],
      };
    });

  await attachMeetingPaymentDetails(data, companyId);

  if (!shouldPaginate) return data;
  return {
    data,
    summary,
    pagination: {
      page: parsedPage,
      limit: parsedLimit,
      total,
      totalPages: Math.ceil(total / parsedLimit),
    },
  };
};

const fetchVisitorReportService = async ({
  dateFilter,
  query,
  company,
  visitorFlag,
  multipleVisits = false,
  includeVisitCounts = false,
  isMeeting = false,
  isOpendDesk = false,
  page,
  limit,
  type = "",
  search,
  searchContext,
  visitScope,
  uniqueByVisitor = false,
  visitStatus = "all",
  buildingName,
}) => {
  try {
    const companyId = new mongoose.Types.ObjectId(company);
    const queryKey = normalizeVisitorQuery(query);
    const {
      shouldPaginate,
      page: parsedPage,
      limit: parsedLimit,
      skip,
    } = getPagination({ page, limit });
    let visitors;
    let total;
    const filter = { company: companyId };
    const normalizedSearch = String(search || "")
      .trim()
      .slice(0, 100);

    if (searchContext === "finance-day-pass" && type === "day-pass") {
      return fetchFinanceDayPassVisits({
        companyId,
        dateFilter,
        search: normalizedSearch,
        buildingName,
        visitStatus,
        shouldPaginate,
        parsedPage,
        parsedLimit,
        skip,
      });
    }

    if (searchContext === "visitor-reports") {
      if (visitScope === "meeting") {
        return fetchVisitorReportMeetings({
          companyId,
          dateFilter,
          search: normalizedSearch,
          visitStatus,
          shouldPaginate,
          parsedPage,
          parsedLimit,
          skip,
        });
      }
      return fetchVisitorReportVisits({
        companyId,
        dateFilter,
        search: normalizedSearch,
        type,
        visitStatus,
        meetingOnly: false,
        shouldPaginate,
        parsedPage,
        parsedLimit,
        skip,
        uniqueByVisitor,
      });
    }

    const supportsVisitorCompanySearch = [
      "repeat-external-companies",
      "convert-internal-visitors",
      "visitor-reports",
      "finance-day-pass",
    ].includes(searchContext);

    // if (supportsVisitorCompanySearch && normalizedSearch) {
    //   const escapedSearch = escapeRegex(normalizedSearch);
    //   const searchRegex = new RegExp(escapedSearch, "i");

    //   filter.$or = [
    //     { firstName: searchRegex },
    //     { lastName: searchRegex },
    //     { visitorCompany: searchRegex },
    //     { brandName: searchRegex },
    //     { registeredClientCompany: searchRegex },
    //     { purpose: searchRegex },
    //     { visitorType: searchRegex },
    //     // { clientToMeet: searchRegex },
    //     // { toMeet: searchRegex },
    //     // { toMeetCompany: searchRegex },
    //     { email: searchRegex },
    //     { phoneNumber: searchRegex },
    //     {
    //       $expr: {
    //         $regexMatch: {
    //           input: {
    //             $trim: {
    //               input: {
    //                 $concat: [
    //                   { $ifNull: ["$firstName", ""] },
    //                   " ",
    //                   { $ifNull: ["$lastName", ""] },
    //                 ],
    //               },
    //             },
    //           },
    //           regex: escapedSearch,
    //           options: "i",
    //         },
    //       },
    //     },
    //   ];
    // }

    if (supportsVisitorCompanySearch && normalizedSearch) {
      filter.$or = await buildVisitorSearchConditions({
        company: companyId,
        search,
        includeDayPassPaymentStatus: searchContext === "finance-day-pass",
      });
    }

    if (visitorFlag) {
      filter.visitorFlag = visitorFlag;
    }

    if (type === "day-pass") {
      filter.visitorType = {
        $in: ["Full-Day Pass", "Half-Day Pass"],
      };
    }

    if (type === "internal") {
      filter.visitorFlag = "Visitor";
    }

    if (dateFilter?.checkIn) {
      const requestedDateRange = {
        ...(dateFilter.checkIn.$gte && {
          $gte: new Date(dateFilter.checkIn.$gte),
        }),
        ...(dateFilter.checkIn.$lte && {
          $lte: new Date(dateFilter.checkIn.$lte),
        }),
      };

      if (multipleVisits) {
        const visitVisitorIds = await ExternalVisits.distinct("visitorId", {
          company: companyId,
          dateOfVisit: requestedDateRange,
        });
        const dateConditions = [
          { checkIn: requestedDateRange },
          { _id: { $in: visitVisitorIds } },
        ];

        if (filter.$or) {
          filter.$and = [
            ...(filter.$and || []),
            { $or: filter.$or },
            { $or: dateConditions },
          ];
          delete filter.$or;
        } else {
          filter.$or = dateConditions;
        }
      } else {
        filter.checkIn = requestedDateRange;
      }
    } else if (
      ![
        "repeat-external-companies",
        "external-meeting-booking",
        "external-open-desk-clients",
        "visitor-company-dropdown",
      ].includes(searchContext)
    ) {
      //for dashboard
      filter.checkIn = {
        $gte: new Date("2026-01-01T18:30:00.000Z"),
        $lte: new Date("2027-03-31T18:29:59.999Z"),
      };
    }

    if (isMeeting) {
      filter.visitorType = "Meeting";
    }

    if (isOpendDesk) {
      filter.visitorType = {
        $in: ["Full-Day Pass", "Half-Day Pass"],
      };
    }

    switch (queryKey) {
      case "department":
        visitors = await Visitor.aggregate([
          {
            $match: {
              ...filter,
            },
          },
          { $match: { department: { $ne: null } } },
          {
            $group: {
              _id: "$department",
              visitors: { $sum: 1 },
            },
          },
          {
            $lookup: {
              from: "departments",
              localField: "_id",
              foreignField: "_id",
              as: "department",
            },
          },
          { $unwind: "$department" },
          { $project: { department: "$department.name", visitors: 1 } },
          ...(shouldPaginate
            ? [
                { $sort: { department: 1, _id: 1 } },
                {
                  $facet: {
                    data: [{ $skip: skip }, { $limit: parsedLimit }],
                    metadata: [{ $count: "total" }],
                  },
                },
              ]
            : []),
        ]);
        if (shouldPaginate) {
          total = visitors[0]?.metadata[0]?.total || 0;
          visitors = visitors[0]?.data || [];
        }
        break;

      case "today":
        const startOfDay = new Date();
        startOfDay.setHours(0, 0, 0, 0);

        const endOfDay = new Date();
        endOfDay.setHours(23, 59, 59, 999);

        const todayFilter = {
          ...filter,
          dateOfVisit: { $gte: startOfDay, $lte: endOfDay },
        };
        let todayVisitorsQuery = Visitor.find(todayFilter)
          .select("-__v")
          .populate(populateVisitorListFields);

        if (shouldPaginate) {
          todayVisitorsQuery = todayVisitorsQuery
            .sort({ checkIn: -1, _id: -1 })
            .skip(skip)
            .limit(parsedLimit);

          [visitors, total] = await Promise.all([
            todayVisitorsQuery.lean().exec(),
            Visitor.countDocuments(todayFilter).exec(),
          ]);
        } else {
          visitors = await todayVisitorsQuery.lean().exec();
        }
        break;

      default:
        const totalPromise = shouldPaginate
          ? Visitor.countDocuments(filter).exec()
          : null;

        visitors = await Visitor.aggregate([
          {
            $match: filter,
          },

          {
            $project: {
              firstName: 1,
              middleName: 1,
              lastName: 1,
              email: 1,
              gender: 1,
              phoneNumber: 1,
              city: 1,
              state: 1,
              sector: 1,
              visitorType: 1,
              visitorFlag: 1,
              purposeOfVisit: 1,
              visitorRoles: 1,
              department: 1,
              visitorCompany: 1,
              ...(dateFilter?.checkIn && {
                toMeet: 1,
                clientToMeet: 1,
                toMeetCompany: 1,
                checkedInBy: 1,
                checkedOutBy: 1,
                building: 1,
                unit: 1,
              }),

              dateOfVisit: 1,
              scheduledDate: 1,
              scheduledStartTime: 1,
              scheduledEndTime: 1,
              checkIn: 1,
              checkOut: 1,
              amount: 1,
              gstAmount: 1,
              discount: 1,
              totalAmount: 1,
              paymentStatus: 1,
              paymentMode: 1,
              paymentProof: 1,
              notes: 1,
              gstNumber: 1,
              panNumber: 1,
              idProof: 1,
              panFile: 1,
              otherFile: 1,
              gstFile: 1,
              registeredClientCompany: 1,
              brandName: 1,
            },
          },
          ...(shouldPaginate
            ? [
                { $sort: { checkIn: -1, _id: -1 } },
                { $skip: skip },
                { $limit: parsedLimit },
              ]
            : []),

          ...(dateFilter?.checkIn
            ? [
                {
                  $set: {
                    hasToMeet: {
                      $and: [
                        { $ne: [{ $type: "$toMeet" }, "missing"] },
                        { $ne: ["$toMeet", null] },
                      ],
                    },
                  },
                },
                {
                  $lookup: {
                    from: "userdatas",
                    localField: "toMeet",
                    foreignField: "_id",
                    pipeline: [
                      {
                        $project: {
                          firstName: 1,
                          lastName: 1,
                          email: 1,
                        },
                      },
                    ],
                    as: "toMeet",
                  },
                },
                {
                  $set: {
                    toMeet: { $first: "$toMeet" },
                  },
                },

                {
                  $lookup: {
                    from: "coworkingmembers",
                    localField: "clientToMeet",
                    foreignField: "_id",
                    pipeline: [
                      {
                        $project: {
                          employeeName: 1,
                          email: 1,
                        },
                      },
                    ],
                    as: "clientToMeet",
                  },
                },
                {
                  $set: {
                    clientToMeet: { $first: "$clientToMeet" },
                  },
                },

                {
                  $lookup: {
                    from: "coworkingclients",
                    localField: "toMeetCompany",
                    foreignField: "_id",
                    pipeline: [
                      {
                        $project: {
                          clientName: 1,
                          companyName: 1,
                          name: 1,
                        },
                      },
                    ],
                    as: "toMeetCompany",
                  },
                },
                {
                  $set: {
                    toMeetCompany: {
                      $cond: [
                        "$hasToMeet",
                        "BIZ Nest",
                        { $first: "$toMeetCompany" },
                      ],
                    },
                  },
                },
                {
                  $unset: "hasToMeet",
                },

                {
                  $lookup: {
                    from: "userdatas",
                    localField: "checkedInBy",
                    foreignField: "_id",
                    pipeline: [
                      {
                        $project: {
                          firstName: 1,
                          lastName: 1,
                        },
                      },
                    ],
                    as: "checkedInBy",
                  },
                },
                {
                  $set: {
                    checkedInBy: { $first: "$checkedInBy" },
                  },
                },

                {
                  $lookup: {
                    from: "userdatas",
                    localField: "checkedOutBy",
                    foreignField: "_id",
                    pipeline: [
                      {
                        $project: {
                          firstName: 1,
                          lastName: 1,
                        },
                      },
                    ],
                    as: "checkedOutBy",
                  },
                },
                {
                  $set: {
                    checkedOutBy: { $first: "$checkedOutBy" },
                  },
                },
                {
                  $lookup: {
                    from: "units",
                    localField: "unit",
                    foreignField: "_id",
                    pipeline: [
                      {
                        $project: {
                          unitNo: 1,
                          unitName: 1,
                        },
                      },
                    ],
                    as: "unit",
                  },
                },
                {
                  $set: {
                    unit: { $first: "$unit" },
                  },
                },

                {
                  $lookup: {
                    from: "buildings",
                    localField: "building",
                    foreignField: "_id",
                    pipeline: [
                      {
                        $project: {
                          buildingName: 1,
                        },
                      },
                    ],
                    as: "building",
                  },
                },
                {
                  $set: {
                    building: { $first: "$building" },
                  },
                },

                //        {
                //   $lookup: {
                //     from: "externalvisits",
                //     let: {
                //       visitorId: "$_id",
                //       companyId: "$company",
                //     },
                //     pipeline: [
                //       {
                //         $match: {
                //           $expr: {
                //             $and: [
                //               { $eq: ["$visitorId", "$$visitorId"] },
                //               { $eq: ["$company", "$$companyId"] },
                //             ],
                //           },
                //         },
                //       },
                //       {
                //         $project: {
                //           __v: 0,
                //         },
                //       },
                //       {
                //         $sort: {
                //           checkIn: -1,
                //         },
                //       },
                //     ],
                //     as: "externalVisits",
                //   },
                // },
              ]
            : []),
        ]);
        if (shouldPaginate) {
          total = await totalPromise;
        }
    }

    if (multipleVisits) {
      visitors = await attachExternalVisits(visitors, companyId, dateFilter);
    }

    await attachMeetingPaymentDetails(
      visitors.flatMap((visitor) => [
        visitor,
        ...(visitor.externalVisits || []),
      ]),
      companyId,
    );

    if (includeVisitCounts) {
      visitors = await attachVisitCounts(visitors, companyId);
    }

    if (!shouldPaginate) {
      return visitors;
    }

    return {
      data: visitors,
      pagination: {
        page: parsedPage,
        limit: parsedLimit,
        total,
        totalPages: Math.ceil(total / parsedLimit),
      },
    };
  } catch (error) {
    throw error;
  }
};

const populateVisitorFields = [
  {
    path: "department",
    select: "name",
  },
  {
    path: "toMeet",
    select: "firstName lastName email",
  },
  {
    path: "clientToMeet",
    select: "employeeName email",
  },
  {
    path: "toMeetCompany",
    select: "clientName companyName name",
  },
  {
    path: "checkedInBy",
    select: "firstName lastName",
  },
  {
    path: "checkedOutBy",
    select: "firstName lastName",
  },
  {
    path: "building",
    select: "buildingName",
  },
  {
    path: "unit",
    select: "unitNo unitName",
  },
  {
    path: "meeting",
  },
];

const mapVisitorReportFields = (visitor = {}) => ({
  firstName: visitor.firstName || "-",
  middleName: visitor.middleName || "-",
  lastName: visitor.lastName || "-",
  email: visitor.email || "-",
  gender: visitor.gender || "-",
  phoneNumber: visitor.phoneNumber || "-",
  city: visitor.city || "-",
  state: visitor.state || "-",
  sector: visitor.sector || "-",

  visitorType: visitor.visitorType || "-",
  purposeOfVisit: visitor.purposeOfVisit || "-",
  visitorRoles: visitor.visitorRoles || [],

  department: visitor.department?.name || "-",
  toMeet: visitor.toMeet
    ? `${visitor.toMeet.firstName || ""} ${visitor.toMeet.lastName || ""}`.trim()
    : "-",
  toMeetEmail: visitor.toMeet?.email || "-",

  visitorCompany: visitor.visitorCompany || "-",
  registeredClientCompany: visitor.registeredClientCompany || "-",
  brandName: visitor.brandName || "-",
  toMeetCompany:
    visitor.toMeetCompany?.clientName ||
    visitor.toMeetCompany?.companyName ||
    visitor.toMeetCompany?.name ||
    "-",

  building: visitor.building?.buildingName || "-",
  unit: visitor.unit?.unitName || "-",
  unitNo: visitor.unit?.unitNo || "-",

  scheduledDate: visitor.scheduledDate || null,
  scheduledStartTime: visitor.scheduledStartTime || null,
  scheduledEndTime: visitor.scheduledEndTime || null,
  dateOfVisit: visitor.dateOfVisit || null,
  checkIn: visitor.checkIn || null,
  checkOut: visitor.checkOut || null,

  checkedInBy: visitor.checkedInBy
    ? `${visitor.checkedInBy.firstName || ""} ${
        visitor.checkedInBy.lastName || ""
      }`.trim()
    : "-",
  checkedOutBy: visitor.checkedOutBy
    ? `${visitor.checkedOutBy.firstName || ""} ${
        visitor.checkedOutBy.lastName || ""
      }`.trim()
    : "-",

  amount: visitor.amount ?? 0,
  gstAmount: visitor.gstAmount ?? 0,
  discount: visitor.discount ?? 0,
  totalAmount: visitor.totalAmount ?? 0,
  paymentStatus: visitor.paymentStatus ?? false,
  paymentMode: visitor.paymentMode || "-",

  notes: visitor.notes || "-",
});

const fetchInternalVisitorsReportService = async ({
  company,
  dateFilter,
} = {}) => {
  const filter = {
    company: new mongoose.Types.ObjectId(company),
    visitorType: { $in: ["Walk In", "Scheduled"] },
    ...(dateFilter?.checkIn && { checkIn: dateFilter.checkIn }),
  };

  const visits = await ExternalVisits.find(filter)
    .populate([
      {
        path: "visitorId",
        select: "firstName lastName email gender phoneNumber",
      },
      { path: "toMeet", select: "firstName lastName" },
      { path: "clientToMeet", select: "employeeName" },
      { path: "toMeetCompany", select: "clientName companyName name" },
      { path: "checkedInBy", select: "firstName lastName" },
      { path: "checkedOutBy", select: "firstName lastName" },
      { path: "department", select: "name" },
      {
        path: "unit",
        select: "unitNo unitName",
        populate: { path: "building", select: "buildingName" },
      },
    ])
    .select(
      "-amount -discount -gstAmount -totalAmount -paymentStatus -paymentVerification -paymentMode -paymentProof -notes -legacyVisitorEntryId -visitorRoles -visitorFlag -meeting",
    )
    .lean()
    .exec();

  return visits.map((visit) => {
    const { visitorId, ...visitWithoutVisitorId } = visit;
    const { checkIn, checkOut, ...merged } = {
      ...visitorId,
      ...visitWithoutVisitorId,
    };
    return {
      ...merged,
      checkInDate: checkIn
        ? new Date(checkIn).toLocaleDateString("en-IN")
        : null,
      checkInTime: checkIn
        ? new Date(checkIn).toLocaleTimeString("en-IN")
        : null,
      checkOutDate: checkOut
        ? new Date(checkOut).toLocaleDateString("en-IN")
        : null,
      checkOutTime: checkOut
        ? new Date(checkOut).toLocaleTimeString("en-IN")
        : null,
    };
  });
};

const fetchClientVisitorsReportService = async ({
  company,
  dateFilter,
  type,
} = {}) => {
  const filter = {
    company: new mongoose.Types.ObjectId(company),
    visitorType:
      type === "client"
        ? {
            $in: ["Meeting", "Full-Day Pass", "Half-Day Pass"],
          }
        : type === "meeting"
          ? {
              $in: ["Meeting"],
            }
          : type === "open-desk"
            ? {
                $in: ["Full-Day Pass", "Half-Day Pass"],
              }
            : {},
  };

  if (dateFilter?.checkIn) {
    filter.checkIn = dateFilter.checkIn;
  }

  const visits = await ExternalVisits.find(filter)
    .populate([
      {
        path: "visitorId",
        select:
          "firstName lastName email gender phoneNumber city state sector   brandName registeredClientCompany gstNumber gstFile panNumber panFile idProof otherFile",
      },
      { path: "checkedInBy", select: "firstName lastName" },
      { path: "checkedOutBy", select: "firstName lastName" },
      {
        path: "unit",
        select: "unitNo unitName",
        populate: { path: "building", select: "buildingName" },
      },
    ])
    .select(
      "-notes -legacyVisitorEntryId -toMeet -clientToMeet -toMeetCompany -scheduledDate -scheduledStartTime -scheduledEndTime -visitorRoles -visitorFlag -visitorCompany -department -meeting",
    )
    .lean()
    .exec();

  return visits.map((visit) => {
    const { visitorId, ...visitWithoutVisitorId } = visit;
    const { checkIn, checkOut, ...merged } = {
      ...visitorId,
      ...visitWithoutVisitorId,
    };
    return {
      ...merged,
      checkInDate: checkIn
        ? new Date(checkIn).toLocaleDateString("en-IN")
        : null,
      checkInTime: checkIn
        ? new Date(checkIn).toLocaleTimeString("en-IN")
        : null,
      checkOutDate: checkOut
        ? new Date(checkOut).toLocaleDateString("en-IN")
        : null,
      checkOutTime: checkOut
        ? new Date(checkOut).toLocaleTimeString("en-IN")
        : null,
    };
  });
};

module.exports = {
  attachMeetingPaymentDetails,
  fetchVisitorReportService,
  fetchInternalVisitorsReportService,
  fetchClientVisitorsReportService,
};
