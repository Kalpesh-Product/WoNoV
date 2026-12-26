const { getMeetingPaymentDetails, getBatchInvoiceDate } = require("../../utils/meetingPaymentDetails");
const centralManagementParticulars = require("../../utils/centralManagementParticulars");
const AlternateRevenue = require("../../models/sales/AlternateRevenue");
const CoworkingRevenue = require("../../models/sales/CoworkingRevenue");
const CoworkingClient = require("../../models/sales/CoworkingClient");
const MeetingRevenue = require("../../models/sales/MeetingRevenue");
const Meeting = require("../../models/meetings/Meetings");
const Room = require("../../models/meetings/Rooms");
const VirtualOfficeRevenue = require("../../models/sales/VirtualOfficeRevenue");
const WorkationRevenue = require("../../models/sales/WorkationRevenue");
const ExternalVisits = require("../../models/visitor/ExternalVisits");
const dayjs = require("dayjs");

const getPaymentStatusLabel = (value) => {
  const normalized = String(value ?? "")
    .trim()
    .toLowerCase();

  return value === true || normalized === "paid" || normalized === "true"
    ? "Paid"
    : "Unpaid";
};

const getVirtualOfficeCurrentRate = (startDate, endDate, baseRate, annualIncrement) => {
  const start = dayjs(startDate);
  const end = dayjs(endDate);
  const normalizedBaseRate = Number(baseRate) || 0;
  const increment = Number(annualIncrement) || 0;

  if (!start.isValid() || !end.isValid() || !end.isAfter(start, "day")) {
    return normalizedBaseRate;
  }

  const yearsElapsed = Math.max(end.diff(start, "year"), 0);

  return normalizedBaseRate * Math.pow(1 + increment / 100, yearsElapsed);
};

const normalizeCoworkingChannel = (bookingType) =>
  String(bookingType || "")
    .trim()
    .toLowerCase() === "spv booking"
    ? "SPV Booking"
    : "Direct";

const UPLOAD_LOGIC_START = dayjs("2026-09-01").startOf("month");

const isHistoricalBulkUpload = (value) => {
  const date = dayjs(value);
  return date.isValid() && date.isBefore(UPLOAD_LOGIC_START, "month");
};

const isBeforeCurrentMonth = (value) => {
  const date = dayjs(value);
  return date.isValid() && date.isBefore(dayjs().startOf("month"), "month");
};

// Paid billing rows are locked to their saved values so later client/agreement
// edits do not change already-paid history.
const isPaidRentStatus = (value) => getPaymentStatusLabel(value) === "Paid";

// Historical imports may have a name but no surviving client reference.
// Resolve only building metadata; never replace their saved billing amounts.
const createCoworkingBuildingResolver = (clients) => {
  const normalize = (value) => String(value || "").toLowerCase().replace(/[^a-z0-9]/g, "");
  const terms = (value) => String(value || "").toLowerCase()
    .replace(/\bco[\s-]*working\b/g, " ")
    .match(/[a-z0-9]+/g)?.filter((word) =>
      !["private", "pvt", "limited", "ltd", "llp", "reg", "com"].includes(word),
    ) || [];
  const candidates = clients.map((client) => {
    const names = [client.clientName, client.clientInvoiceName, client.brandName].filter(Boolean);
    return {
      names: names.map(normalize),
      terms: new Set(names.flatMap(terms)),
      building: client.unit?.building?.buildingName || client.building?.buildingName || null,
    };
  });
  return (row) => {
    const names = [row.clientName, row.clientInvoiceName].filter(Boolean);
    const exact = candidates.filter((client) => names.some((name) => client.names.includes(normalize(name))));
    if (exact.length) return exact.length === 1 ? exact[0].building : null;
    // Require all meaningful words and a unique client, e.g. Housing (Locon)
    // matches the saved Housing.com brand and LOCON legal name together.
    const matches = candidates.filter((client) => names.some((name) => {
      const words = terms(name);
      return new Set(words).size >= 2 && words.every((word) => client.terms.has(word));
    }));
    return matches.length === 1 ? matches[0].building : null;
  };
};

const fetchCoworkingRevenueService = async ({
  dateFilter,
  query,
  company,
  isReport = false,
  type,
}) => {
  try {
    const useClientDetails =
      String(query?.useClientDetails || "").toLowerCase() === "true";
    const filter = { company };
    if (query && query.serviceId) {
      filter.service = query.serviceId;
    }
    if (dateFilter) {
      filter.rentDate = dateFilter.rentDate;
    }
   // const revenues = await CoworkingRevenue.find(filter).lean().exec();
    const revenues = await CoworkingRevenue.find(filter)
      .populate({
        path: "clients",
        select:
          "clientName bookingType billingFrequency clientType cabinDesks openDesks ratePerCabinDesk ratePerOpenDesk annualIncrement nextIncrement startDate endDate lockinPeriod rentDate building unit",
        populate: [
          { path: "building", select: "buildingName" },
          { path: "unit", select: "building", populate: { path: "building", select: "buildingName" } },
        ],
      })
      .populate({
        path: "invoiceUploadedBy",
        select: "firstName middleName lastName employeeName name",
      })
      .lean()
      .exec();

    const needsBuildingLookup = revenues.some((item) =>
      !item.clients?.unit?.building?.buildingName && !item.clients?.building?.buildingName,
    );
    const buildingClients = needsBuildingLookup
      ? await CoworkingClient.find({ company })
          .select("clientName clientInvoiceName brandName building unit")
          .populate({ path: "building", select: "buildingName" })
          .populate({ path: "unit", select: "building", populate: { path: "building", select: "buildingName" } })
          .lean()
          .exec()
      : [];
    const resolveBuilding = createCoworkingBuildingResolver(buildingClients);

    const MONTHS_SHORT = [
      "Jan",
      "Feb",
      "Mar",
      "Apr",
      "May",
      "Jun",
      "Jul",
      "Aug",
      "Sep",
      "Oct",
      "Nov",
      "Dec",
    ];

    const monthlyMap = new Map();

    revenues.forEach((item) => {
      let clientBillingValues = {};
      const billingReferenceDate =
        item.rentDate || item.invoiceUploadedAt || item.createdAt;
      // Keep pre-September bulk uploads and all paid rows fixed;
      // unpaid September onward rows follow live sales/client changes.
      const useStoredRevenue =
        isPaidRentStatus(item.rentStatus) ||
        (useClientDetails && isHistoricalBulkUpload(billingReferenceDate));

      if (useClientDetails && item.clients) {
        const client = item.clients;
        const noOfDesks =
          Number(client.cabinDesks || 0) + Number(client.openDesks || 0);
        const baseRate = [client.ratePerCabinDesk, client.ratePerOpenDesk]
          .map(Number)
          .find((rate) => Number.isFinite(rate) && rate > 0) || 0;
        const startDate = dayjs(client.startDate);
        const endDate = dayjs(client.endDate);
        const annualIncrement = Number(client.annualIncrement) || 0;
        // const yearsElapsed = startDate.isValid()
        //   ? Math.max(dayjs().diff(startDate, "year"), 0)
        //   : 0;
         const billingDate = dayjs(item.rentDate || item.createdAt);
        const yearsElapsed =
          startDate.isValid() &&
          billingDate.isValid() &&
          !billingDate.isBefore(startDate, "day")
            ? Math.max(billingDate.diff(startDate, "year"), 0)
            : 0;
        const currentRate =
          baseRate * Math.pow(1 + annualIncrement / 100, yearsElapsed);
        const billingMultiplier =
          client.billingFrequency === "Half-Yearly" ? 6 : 1;
        const computedRevenue = noOfDesks * currentRate * billingMultiplier;
        const computedTotalTerm =
          startDate.isValid() &&
          endDate.isValid() &&
          endDate.isAfter(startDate)
            ? endDate.diff(startDate, "month")
            : Number(client.lockinPeriod) || 0;
        const storedRevenue = Number(item.revenue);
        const storedNoOfDesks = Number(item.noOfDesks);
        const storedDeskRate = Number(item.deskRate);
        const storedTotalTerm = Number(item.totalTerm);

        clientBillingValues = {
          clientName: useStoredRevenue
            ? item.clientName || item.clientInvoiceName || client.clientName
            : client.clientName,
          channel: useStoredRevenue
            ? item.channel || normalizeCoworkingChannel(client.bookingType)
            : client.bookingType,
          billingFrequency: client.billingFrequency,
          clientType: client.clientType,
          annualIncrement: useStoredRevenue
            ? item.annualIncrement ?? annualIncrement
            : annualIncrement,
          nextIncrementDate: useStoredRevenue
            ? item.nextIncrementDate || client.nextIncrement
            : client.nextIncrement,
          revenue:
            useStoredRevenue && Number.isFinite(storedRevenue)
              ? storedRevenue
              : computedRevenue,
          noOfDesks:
            useStoredRevenue &&
            Number.isFinite(storedNoOfDesks) &&
            storedNoOfDesks > 0
              ? storedNoOfDesks
              : noOfDesks,
          deskRate:
            useStoredRevenue &&
            Number.isFinite(storedDeskRate) &&
            storedDeskRate > 0
              ? storedDeskRate
              : currentRate,
          totalTerm:
            useStoredRevenue &&
            Number.isFinite(storedTotalTerm) &&
            storedTotalTerm > 0
              ? storedTotalTerm
              : computedTotalTerm,
          rentDate: item.rentDate || client.rentDate,
        };
      }
      const referenceDate = item.rentDate || item.createdAt;
      const dateObj = new Date(referenceDate);
      const month = MONTHS_SHORT[dateObj.getMonth()];
      const year = dateObj.getFullYear().toString().slice(-2);
      const monthKey = `${month}-${year}`;

      if (!monthlyMap.has(monthKey)) {
        monthlyMap.set(monthKey, {
          month: monthKey,
          totalRevenue: 0,
          clients: [],
        });
      }

    //   const monthData = monthlyMap.get(monthKey);
    //   const invoiceDate = item.invoice?.date || null;

    //   monthData.totalRevenue += item.revenue || 0;

    //   monthData.clients.push({
    //     _id: item._id,
    //     clients: item.clients,
    //     service: item.service,
    //     clientName: item.clientName || item.client?.clientName,
    //     clientInvoiceName: item.clientInvoiceName,
    //     channel: item.channel,
    //     noOfDesks: item.noOfDesks,
    //     deskRate: item.deskRate,
    //     occupation: item.occupation,
    //     revenue: item.revenue,
    //     totalTerm: item.totalTerm,
    //     ...(!isReport && { dueTerm: item.dueTerm }),
    //     rentDate: item.rentDate,
    //     invoiceName: item.invoice?.name || null,
    //     invoiceLink: item.invoice?.link || null,
    //     invoiceUploadedAt: invoiceDate,
    //     invoice: item.invoice || null,
    //     rentStatus: item.rentStatus,
    //     ...(!isReport && { pastDueDate: item.pastDueDate }),
    //     annualIncrement: item.annualIncrement,
    //     nextIncrementDate: item.nextIncrementDate,
    //     ...(!isReport && { serviceName: item.service?.serviceName }),
    //   });
    // });
      const monthData = monthlyMap.get(monthKey);
      const invoiceDate = item.invoice?.date || null;

      monthData.totalRevenue += clientBillingValues.revenue ?? item.revenue ?? 0;

      monthData.clients.push({
        _id: item._id,
        clients: item.clients?._id || item.clients,
        billingEntity: item.billingEntity,
        buildingName: item.clients?.unit?.building?.buildingName || item.clients?.building?.buildingName || resolveBuilding(item),
        documentType: item.documentType || null,
        service: item.service,
        clientName: clientBillingValues.clientName ?? item.clientName,
        clientInvoiceName: item.clientInvoiceName,
        channel: clientBillingValues.channel ?? item.channel,
        billingFrequency:
          clientBillingValues.billingFrequency ?? item.billingFrequency,
        clientType: clientBillingValues.clientType ?? item.clientType,
        noOfDesks: clientBillingValues.noOfDesks ?? item.noOfDesks,
        deskRate: clientBillingValues.deskRate ?? item.deskRate,
        occupation: item.occupation,
        revenue: clientBillingValues.revenue ?? item.revenue,
        totalTerm: clientBillingValues.totalTerm ?? item.totalTerm,
        ...(!isReport && { dueTerm: item.dueTerm }),
        rentDate: item.rentDate || clientBillingValues.rentDate,
        invoiceName: item.invoice?.name || null,
        invoiceLink: item.invoice?.link || null,
        invoiceUploadedAt: invoiceDate,
        invoiceUploadedBy: item.invoiceUploadedBy || null,
        invoiceUploadedByName:
          item.invoiceUploadedBy?.employeeName ||
          [item.invoiceUploadedBy?.firstName, item.invoiceUploadedBy?.middleName, item.invoiceUploadedBy?.lastName]
            .filter(Boolean)
            .join(" ") ||
          item.invoiceUploadedBy?.name ||
          null,
        invoice: item.invoice || null,
        rentStatus: item.rentStatus,
        isBulkUpload:
          item.isBulkUpload === true || isHistoricalBulkUpload(referenceDate),
        ...(!isReport && { pastDueDate: item.pastDueDate }),
       annualIncrement:
          clientBillingValues.annualIncrement ?? item.annualIncrement,
        nextIncrementDate:
          clientBillingValues.nextIncrementDate ?? item.nextIncrementDate,
        ...(!isReport && { serviceName: item.service?.serviceName }),
      });
    });


    const transformedData = Array.from(monthlyMap.values());

    if (isReport) {
      let result = transformedData.flatMap((month) => month.clients);
      if (type === "collection") {
        return result.map((client) => ({
          clientName: client.clientName,
          revenue: client.revenue,
          rentDate: client.rentDate,
          status: client.rentStatus,
        }));
      } else return result;
    }

    return transformedData;
  } catch (error) {
    throw error;
  }
};

const fetchAlternateRevenueReportService = async ({
  company,
  dateFilter,
  isReport = false,
  excludeCentralManagement = false,
}) => {
  let filter = {};
  if (company) {
    filter.company = company;
  }
  if (dateFilter) {
    filter.invoiceCreationDate = dateFilter.invoiceCreationDate;
  }

  if (excludeCentralManagement) {
    filter.particulars = { $not: centralManagementParticulars };
  }

  const records = await AlternateRevenue.find(filter)
    .sort({ createdAt: -1 })
    .populate({
      path: "invoiceUploadedBy",
      select: "firstName middleName lastName employeeName name",
    })
    .lean()
    .exec();

  const monthlyMap = new Map();

  const MONTHS_SHORT = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
  ];

  records.forEach((item) => {
    const invoiceCreationDate = new Date(item.invoiceCreationDate);

    const month = MONTHS_SHORT[invoiceCreationDate.getMonth()];
    const year = invoiceCreationDate.getFullYear().toString().slice(-2);

    const monthKey = `${month}-${year}`;

    if (!monthlyMap.has(monthKey)) {
      monthlyMap.set(monthKey, {
        month: monthKey,
        taxable: 0,
        revenue: [],
      });
    }

    const monthData = monthlyMap.get(monthKey);
    const invoiceDate = item.invoice?.date || item.invoicePaidDate || null;

    monthData.taxable += item.taxableAmount || 0;

    monthData.revenue.push({
      _id: item._id,
      name: item.name,
      documentType: item.documentType || null,
      clientInvoiceName: item.clientInvoiceName || null,
      particulars: item.particulars,
      taxableAmount: item.taxableAmount,
      invoiceAmount: item.invoiceAmount,
      invoiceCreationDate: item.invoiceCreationDate,
      invoicePaidDate: invoiceDate,
      invoiceUploadedBy: item.invoiceUploadedBy || null,
      gst: item.gst,
      status: item.status || "Unpaid",
      invoiceName: item.invoice?.name || null,
      invoiceLink: item.invoice?.link || null,
      invoice: item.invoice || null,
    });
  });

  const transformedRecords = Array.from(monthlyMap.values()).sort((a, b) => {
    const parseKey = (key) => {
      const [month, year] = key.split("-");
      const monthIndex = MONTHS_SHORT.indexOf(month);

      return parseInt(`20${year}${String(monthIndex + 1).padStart(2, "0")}`);
    };

    return parseKey(a.month) - parseKey(b.month);
  });

  if (isReport) {
    return transformedRecords.flatMap((month) => month.revenue);
  }

  return transformedRecords;
};

const fetchMeetingRevenueReportService = async ({
  company,
  dateFilter,
  isReport = false,
}) => {
  const isHistoricalRevenue = (value) => {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return false;

    const now = new Date();
    const currentMonthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    return date < currentMonthStart;
  };

  // Bulk-uploaded history (April to August 2026) keeps its original status rules.
  const getLegacyFinanceStatus = (item) => {
    const isInternalOverage = item.meeting?.meetingType === "Internal" &&
      (item.meeting.creditsExceeded ?? item.meeting.toPay) === true;
    if ((item.meetingIds?.length || isInternalOverage) && item.financeStatus !== "Verified") {
      return (item.paymentVerification ?? item.meeting?.paymentVerification) === "Completed"
        ? "Upload Invoice" : "Pending";
    }
    if (isHistoricalRevenue(item.date) || item.financeStatus === "Verified") {
      return "Verified";
    }
    if (
      item.paymentVerification === "Completed" ||
      item.meeting?.paymentVerification === "Completed"
    ) {
      return "Upload Invoice";
    }
    return "Pending";
  };

  const getFinanceStatus = (item) => {
    if (isHistoricalBulkUpload(item.date)) {
      return getLegacyFinanceStatus(item);
    }

    // Non-bulk day pass follows the meeting rule: payment verification must
    // complete before the invoice step or finance verification.
    if (item.source === "day-pass") {
      const verificationStatus =
        item.paymentVerification ?? item.meeting?.paymentVerification;

      if (verificationStatus !== "Completed") return "Pending";
      return item.financeStatus === "Verified" ? "Verified" : "Upload Invoice";
    }

    const hasLinkedMeeting = Boolean(item.meeting || item.meetingIds?.length);

    if (hasLinkedMeeting) {
      const verificationStatus = item.meetingIds?.length
        ? item.paymentVerification ?? item.meeting?.paymentVerification
        : item.meeting?.paymentVerification ?? item.paymentVerification;

      if (verificationStatus !== "Completed") return "Pending";
      return item.financeStatus === "Verified" ? "Verified" : "Upload Invoice";
    }

    // Standalone records, including legacy bulk uploads, retain their historical status.
    if (isHistoricalRevenue(item.date) || item.financeStatus === "Verified") {
      return "Verified";
    }
    if (item.paymentVerification === "Completed") return "Upload Invoice";
    return "Pending";
  };

  const filter = {};

  if (company) {
    filter.company = company;
  }

  if (dateFilter) {
    filter.date = dateFilter.date;
  }

  const dayPassFilter = {
    ...(company && { company }),
    visitorType: { $in: ["Full-Day Pass", "Half-Day Pass"] },
    meeting: null,
    ...(dateFilter?.date && { dateOfVisit: dateFilter.date }),
  };

  const [meetingRevenues, dayPassVisits] = await Promise.all([
    MeetingRevenue.find(filter)
      .sort({ date: -1, updatedAt: -1, createdAt: -1 })
      .populate({
        path: "invoiceUploadedBy",
        select: "firstName middleName lastName employeeName",
      })
      .populate({
        path: "meeting",
        select:
          "meetingType subject agenda startDate endDate bookingSlots startTime endTime extendTime status houeskeepingStatus bookedBy receptionist client externalClient bookedRoom creditsExceeded toPay paymentVerification paymentStatus paymentMode paymentProof discountAmount",
        populate: [
          {
            path: "bookedBy",
            select: "firstName middleName lastName employeeName",
          },
          {
            path: "receptionist",
            select: "firstName middleName lastName employeeName",
          },
          {
            path: "client",
            select: "clientName",
          },
          {
            path: "externalClient",
            select: "registeredClientCompany",
          },
          {
            path: "bookedRoom",
            select: "name location",
            populate: {
              path: "location",
              select: "unitNo unitName building",
              populate: { path: "building", select: "buildingName" },
            },
          },
        ],
      })
      .lean()
      .exec(),
    ExternalVisits.find(dayPassFilter)
      .sort({ dateOfVisit: -1 })
        .populate({
        path: "invoiceUploadedBy",
        select: "firstName middleName lastName employeeName",
      })
      .populate({
        path: "visitorId",
        select:
          // "firstName middleName lastName registeredClientCompany brandName visitorCompany",
           "firstName middleName lastName email phoneNumber gender purposeOfVisit registeredClientCompany brandName visitorCompany state city sector gstNumber gstFile idProof otherFile",
      })
      .populate({
        path: "checkedInBy",
        select: "firstName middleName lastName employeeName",
      })
      .populate({
        path: "checkedOutBy",
        select: "firstName middleName lastName employeeName",
      })
      .populate({
        path: "unit",
        select: "unitNo unitName building",
        populate: { path: "building", select: "buildingName" },
      })
      .lean()
      .exec(),
  ]);

  // const uniqueMeetingRevenues = [];
  // const seenMeetingKeys = new Set();

  // meetingRevenues.forEach((item) => {
  //   const meetingKey =
  //     item?.meeting?._id?.toString?.() ||
  //     item?.meeting?.toString?.() ||
  //     item?._id?.toString?.();

  //   if (!meetingKey || seenMeetingKeys.has(meetingKey)) return;

  //   seenMeetingKeys.add(meetingKey);
  //   uniqueMeetingRevenues.push(item);
  // });


  const dayPassRevenues = dayPassVisits.map((visit) => {
    const visitorName = [
      visit.visitorId?.firstName,
      visit.visitorId?.middleName,
      visit.visitorId?.lastName,
    ]
      .filter(Boolean)
      .join(" ");

    return {
       _id: visit._id,
      client:
        visit.visitorId?.registeredClientCompany ||
        visit.visitorId?.brandName ||
        visit.visitorId?.visitorCompany ||
        visitorName ||
        "N/A",
      meetingType: visit.visitorType,
      particulars: visit.purposeOfVisit || visit.visitorType,
      unitsOrHours: "Pass",
      meetingRoomName:
        visit.unit?.unitName || visit.unit?.unitNo || "N/A",
      unit: visit.unit,
      building: visit.unit?.building?.buildingName || "N/A",
      deskAmount: Number(visit.amount || 0),
      taxable: Math.max(
        Number(visit.amount || 0) - Number(visit.discount || 0),
        0,
      ),
     gst: Number(visit.gstAmount || 0),
      discount: Number(visit.discount || 0),
      totalAmount: Number(visit.totalAmount || 0),
      date: visit.dateOfVisit,
      paymentDate: visit.paymentStatus ? visit.updatedAt : null,
      visitorDetails: {
        firstName: visit.visitorId?.firstName || "",
        lastName: visit.visitorId?.lastName || "",
        email: visit.visitorId?.email || "",
        phoneNumber: visit.visitorId?.phoneNumber || "",
        gender: visit.visitorId?.gender || "",
        purposeOfVisit: visit.purposeOfVisit || visit.visitorId?.purposeOfVisit || visit.visitorType,
        brandName: visit.visitorId?.brandName || "",
        registeredClientCompany: visit.visitorId?.registeredClientCompany || "",
        state: visit.visitorId?.state || "",
        city: visit.visitorId?.city || "",
        sector: visit.visitorId?.sector || "",
        gstNumber: visit.visitorId?.gstNumber || "",
        gstFile: visit.visitorId?.gstFile || null,
        idType: visit.visitorId?.idProof?.idType || "",
        idNumber: visit.visitorId?.idProof?.idNumber || "",
        otherFile: visit.visitorId?.otherFile || null,
        checkIn: visit.checkIn || null,
        checkOut: visit.checkOut || null,
        checkedInBy: visit.checkedInBy || null,
        checkedOutBy: visit.checkedOutBy || null,
      },
  // //     status: visit.paymentStatus ? "Paid" : "Unpaid",
  // //     paymentProof: visit.paymentProof || null,
  // //     remarks: visit.paymentMode || "-",
  // //     source: "day-pass",
  // //   };
  // // });

  // // const revenues = [...uniqueMeetingRevenues, ...dayPassRevenues].sort(
  //  status: getPaymentStatusLabel(visit.paymentStatus),
  paymentVerification: visit.paymentVerification || "Pending",
      status: getPaymentStatusLabel(visit.paymentStatus),
      paymentProof: visit.paymentProof || null,
      invoice: visit.invoice,
      documentType: visit.documentType || null,
      invoiceUploadedAt: visit.invoiceUploadedAt,
      invoiceUploadedBy: visit.invoiceUploadedBy,
      financeStatus: visit.financeStatus,
      remarks: visit.paymentMode || "-",
      source: "day-pass",
      // Missing building data defaults to Sunteck/Mustaro; explicit Dempo
      // unit data remains with Dempo for entity totals.
      billingEntity: /dempo/i.test(visit.unit?.building?.buildingName || "")
        ? "dempo"
        : "mustaro",
    };
  });
  // Keep batch IDs intact and allocate a payment only when every booking
  // resolves to the same building. A room name must also be unambiguous.
  const batchIds = meetingRevenues.flatMap((row) => row.meetingIds || []);
  const roomNames = [...new Set(meetingRevenues
    .filter((row) => !row.meeting?.bookedRoom?.location?.building && !row.meetingIds?.length)
    .map((row) => row.meetingRoomName?.trim()).filter(Boolean))];
  const location = {
    path: "location", select: "building",
    populate: { path: "building", select: "buildingName" },
  };
  const [bookings, rooms] = await Promise.all([
    batchIds.length ? Meeting.find({ company, _id: { $in: batchIds } })
      .select("bookedRoom")
      .populate({ path: "bookedRoom", select: "location", populate: location })
      .lean() : [],
    roomNames.length ? Room.find({ company, name: { $in: roomNames } })
      .select("name location").populate(location).lean() : [],
  ]);
  const bookingBuildings = new Map(bookings.map((booking) => [
    String(booking._id), booking.bookedRoom?.location?.building?.buildingName,
  ]));
  const roomBuildings = new Map();
  for (const room of rooms) {
    const building = room.location?.building?.buildingName;
    roomBuildings.set(room.name, roomBuildings.has(room.name) &&
      roomBuildings.get(room.name) !== building ? null : building);
  }
  const meetingBuilding = (row) => {
    if (row.meetingIds?.length) {
      const buildings = new Set(row.meetingIds.map((id) => bookingBuildings.get(String(id))));
      return buildings.size === 1 ? [...buildings][0] : null;
    }
    return row.meeting?.bookedRoom?.location?.building?.buildingName ||
      roomBuildings.get(row.meetingRoomName?.trim());
  };
  const revenues = [...meetingRevenues, ...dayPassRevenues].sort(
    (a, b) => new Date(b.date || 0) - new Date(a.date || 0),
  );

  const MONTHS_SHORT = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
  ];

  const monthlyMap = new Map();

  revenues.forEach((item) => {
    const referenceDate = new Date(item.date);

    const month = MONTHS_SHORT[referenceDate.getMonth()];
    const year = referenceDate.getFullYear().toString().slice(-2);

    const monthKey = `${month}-${year}`;

    if (!monthlyMap.has(monthKey)) {
      monthlyMap.set(monthKey, {
        month: monthKey,
        actual: 0,
        revenue: [],
      });
    }

    const monthData = monthlyMap.get(monthKey);

    monthData.actual += item.taxable || 0;

    monthData.revenue.push({
      id: item._id,
      source:
        item.source ||
        (/day[\s-]*pass/i.test(item.particulars || "") ? "day-pass" : "meeting-revenue"),
      billingEntity: item.billingEntity,
      visitorDetails: item.visitorDetails || null,
      clientName: item.client,
      meetingIds: item.meetingIds || [],
      meetingType:
        (item.source === "day-pass" || /day[\s-]*pass/i.test(item.particulars || ""))
          ? item.meetingType
          : item.meeting
            ? "Meeting Room Booking"
            : item.meetingIds?.length ? "Meeting Credit Payment" : String(item.particulars || "").trim() || "N/A",
      particulars: item.meetingIds?.length ? "Meeting credit payment" : item.particulars,
      unitsOrHours: item.unitsOrHours,
      hoursBooked: item.hoursBooked,
      costPerHour: item.costPerHour,
      deskAmount: item.deskAmount,
      taxable: item.taxable,
      gst: item.gst,
      discount: item.discount || 0,
      // status: item.status,
      // // financeStatus: item.financeStatus || "Upload Invoice",
      // financeStatus:
      //   item.financeStatus === "Verified"
      //     ? "Verified"
      //     : item.meeting?.paymentVerification === "Completed"
      //       ? "Upload Invoice"
      //       : "Pending",
      invoiceLink: item.invoice?.link || "",
      invoiceName: item.invoice?.name || "",
      invoiceUploadedAt: item.invoiceUploadedAt || item.invoice?.date || null,
      invoiceUploadedBy: item.invoiceUploadedBy,
      totalAmount: item.totalAmount,
      date: item.date,
      paymentDate: item.paymentDate,
      invoiceDate: getBatchInvoiceDate(item),
      documentType: item.documentType || null,
      meetingRoomName: item.meetingRoomName,
      status:
        // item.source === "day-pass"
        //   ? item.status
        //   : item.meeting?.paymentStatus
        //     ? "Paid"
        //     : item.status || "Unpaid",
         item.source === "day-pass"
          ? getPaymentStatusLabel(item.status)
          : item.meeting
            ? getPaymentStatusLabel(item.meeting.paymentStatus)
            : getPaymentStatusLabel(item.status),
      paymentProofLink:
        item.source === "day-pass"
          ? item.paymentProof?.url || ""
          : item.paymentProof?.link || item.meeting?.paymentProof?.link || "",
      paymentProofName:
        item.source === "day-pass"
          ? item.paymentProof?.name || "View File"
          : item.paymentProof?.name || item.meeting?.paymentProof?.name || "",
            paymentVerification:
        item.paymentVerification || item.meeting?.paymentVerification || (item.meetingIds?.length ? "Pending" : "N/A"),
      //paymentVerification: item.meeting?.paymentVerification || "N/A",
      paymentMode: item.meeting?.paymentMode || item.remarks || "N/A",
      meetingTitle: item.meeting?.subject || "",
      meetingAgenda: item.meeting?.agenda || "",
      meetingStartDate: item.meeting?.startDate || null,
      meetingEndDate: item.meeting?.endDate || null,
      meetingBookingSlots: item.meeting?.bookingSlots || [],
      meetingStartTime: item.meeting?.startTime || null,
      meetingEndTime: item.meeting?.endTime || null,
      meetingExtendTime: item.meeting?.extendTime || null,
      meetingStatus: item.meeting?.status || "N/A",
      meetingTypeRaw: item.meeting?.meetingType || item.meetingType || "N/A",
      meetingHousekeepingStatus: item.meeting?.houeskeepingStatus || "N/A",
      meetingBookedBy: item.meeting?.bookedBy || null,
      meetingReceptionist: item.meeting?.receptionist || null,
      meetingCompanyName:
        item.meeting?.client?.clientName ||
        item.meeting?.externalClient?.registeredClientCompany ||
        item.client ||
        "N/A",
      unit:
        item.source === "day-pass"
          ? item.unit
          : item.meeting?.bookedRoom?.location,
      building:
        item.source === "day-pass"
          ? item.building ||
            (item.billingEntity === "mustaro"
              ? "Sunteck Kanaka"
              : item.billingEntity === "dempo"
                ? "Dempo Trade Centre"
                : "N/A")
          : meetingBuilding(item) ||
            (item.billingEntity === "mustaro"
              ? "Sunteck Kanaka"
              : item.billingEntity === "dempo"
                ? "Dempo Trade Centre"
                : "N/A"),
      // financeStatus: isHistoricalRevenue(item.date)
      //   ? "Verified"
      //   : item.financeStatus === "Verified"
      //     ? "Verified"
      //     : item.meeting?.paymentVerification === "Completed"
      //       ? "Upload Invoice"
      //       : "Pending",
       financeStatus: getFinanceStatus(item),
      remarks: item.remarks || "",
      ...(item.source !== "day-pass" && item.meeting
        ? getMeetingPaymentDetails(item)
        : {}),
    });
  });

  const transformedRecords = Array.from(monthlyMap.values()).sort((a, b) => {
    const parseKey = (key) => {
      const [month, year] = key.split("-");
      const monthIndex = MONTHS_SHORT.indexOf(month);

      return parseInt(
        `20${year}${String(monthIndex + 1).padStart(2, "0")}`,
        10,
      );
    };

    return parseKey(a.month) - parseKey(b.month);
  });

  if (isReport) {
    return transformedRecords.flatMap((month) => month.revenue);
  }

  return transformedRecords;
};

const fetchVirtualOfficeRevenueReportService = async ({
  dateFilter,
  departmentId,
  departments,
  roles,
  company,
  user,
  query,
  params,
  isReport = false,
}) => {
  let filter = { company };
  const useClientDetails =
    String(query?.useClientDetails || "").toLowerCase() === "true";
  if (dateFilter) {
    filter.rentDate = dateFilter.rentDate;
  }
  const currentMonthStart = dayjs().startOf("month");

  const revenues = await VirtualOfficeRevenue.find(filter)
     .populate([
      {
        path: "client",
        select:
          "clientName bookingType cabinDesks openDesks totalDesks cabinDeskRate openDeskRate annualIncrement termStartDate termEnd totalTerm rentDate nextIncrementDate securityDeposit billingFrequency clientStatus building unit",
        populate: [
          { path: "building", select: "buildingName" },
          { path: "unit", select: "building", populate: { path: "building", select: "buildingName" } },
        ],
      },
      {
        path: "invoiceUploadedBy",
        select: "firstName middleName lastName employeeName name",
      },
    ])
    .lean()
    .exec();
  const billingRevenues = revenues.map((item) => {
    const isHistoricalBilling = isHistoricalBulkUpload(
      item.rentDate || item.invoiceUploadedAt || item.createdAt,
    );

    if (!useClientDetails || !item.client) {
      return { ...item, isHistoricalBilling };
    }

    const client = item.client;
    const noOfDesks =
      Number(client.totalDesks) ||
      Number(client.cabinDesks || 0) + Number(client.openDesks || 0);
    const baseRate =
      Number(client.openDeskRate ?? client.cabinDeskRate ?? 0) || 0;
    const startDate = dayjs(client.termStartDate);
    const endDate = dayjs(client.termEnd);
    const annualIncrement = Number(client.annualIncrement) || 0;
    const currentRate = getVirtualOfficeCurrentRate(
      startDate,
      endDate,
      baseRate,
      annualIncrement,
    );
    // Virtual Office billing uses saved values for paid rows and pre-September
    // bulk uploads; unpaid current/future rows follow live client details.
    const useStoredRevenue =
      isPaidRentStatus(item.rentStatus) || isHistoricalBilling;
    // const billingDate = dayjs(item.rentDate || item.createdAt);
    // const yearsElapsed =
    //   startDate.isValid() &&
    //   billingDate.isValid() &&
    //   !billingDate.isBefore(startDate, "day")
    //     ? Math.max(billingDate.diff(startDate, "year"), 0)
    //     : 0;
    // const currentRate =
    //   baseRate * Math.pow(1 + annualIncrement / 100, yearsElapsed);
    const totalTerm =
      typeof client.totalTerm === "number" && client.totalTerm >= 0
        ? client.totalTerm
        : startDate.isValid() && endDate.isValid() && endDate.isAfter(startDate)
          ? endDate.diff(startDate, "month")
          : item.totalTerm;
    const storedRevenue = item.revenue == null ? NaN : Number(item.revenue);
    const storedNoOfDesks = item.noOfDesks == null ? NaN : Number(item.noOfDesks);
    const storedDeskRate = item.deskRate == null ? NaN : Number(item.deskRate);

    // Preserve the existing mapping for legacy imports and explicitly tagged uploads.
    if (isHistoricalBilling || item.isBulkUpload === true) {
      return {
        ...item,
        isHistoricalBilling,
        isBulkUpload: true,
        client: { _id: client._id, clientName: item.clientName || client.clientName, clientStatus: client.clientStatus, building: client.building, unit: client.unit },
        channel: item.channel || "",
        billingFrequency: client.billingFrequency ?? item.billingFrequency,
        noOfDesks: Number.isFinite(Number(item.noOfDesks)) ? Number(item.noOfDesks) : 0,
        deskRate: Number.isFinite(Number(item.deskRate)) ? Number(item.deskRate) : 0,
        revenue: Number.isFinite(Number(item.revenue)) ? Number(item.revenue) : noOfDesks * currentRate,
        totalTerm: item.totalTerm ?? 0,
        rentDate: item.rentDate || client.rentDate,
        annualIncrement: item.annualIncrement ?? null,
        nextIncrementDate: item.nextIncrementDate || null,
        invoiceUploadedBy: item.invoiceUploadedBy || null,
        invoiceUploadedByName: item.invoiceUploadedBy?.employeeName ||
          [item.invoiceUploadedBy?.firstName, item.invoiceUploadedBy?.middleName, item.invoiceUploadedBy?.lastName].filter(Boolean).join(" ") ||
          item.invoiceUploadedBy?.name || null,
      };
    }

    return {
      ...item,
      isHistoricalBilling,
      client: {
        ...client,
        _id: client._id,
        clientName: item.clientName || client.clientName,
        ...(useStoredRevenue
          ? {}
          : {
              clientName: client.clientName,
              securityDeposit: client.securityDeposit,
              billingFrequency: client.billingFrequency,
            }),
        clientStatus: client.clientStatus,
      },
      channel: useStoredRevenue
        ? item.channel || ""
        : client.bookingType ?? item.channel,
      billingFrequency: client.billingFrequency ?? item.billingFrequency,
      noOfDesks:
        useStoredRevenue
          ? Number.isFinite(storedNoOfDesks)
            ? storedNoOfDesks
            : client.totalDesks ?? (client.cabinDesks != null || client.openDesks != null ? noOfDesks : null)
          : client.totalDesks ?? (client.cabinDesks != null || client.openDesks != null ? noOfDesks : null),
      deskRate:
        useStoredRevenue
          ? Number.isFinite(storedDeskRate)
            ? storedDeskRate
            : client.openDeskRate ?? client.cabinDeskRate ?? null
          : client.openDeskRate != null || client.cabinDeskRate != null ? currentRate : item.deskRate ?? null,
      revenue:
        useStoredRevenue && Number.isFinite(storedRevenue)
          ? storedRevenue
          : client.openDeskRate != null || client.cabinDeskRate != null ? noOfDesks * currentRate : null,
      securityDeposit: item.securityDeposit ?? client.securityDeposit ?? null,
      totalTerm: useStoredRevenue ? item.totalTerm ?? totalTerm : totalTerm,
      rentDate: item.rentDate || client.rentDate,
      annualIncrement: useStoredRevenue
        ? item.annualIncrement ?? client.annualIncrement ?? null
        : client.annualIncrement ?? item.annualIncrement,
      nextIncrementDate:
        useStoredRevenue
          ? item.nextIncrementDate || client.nextIncrementDate || null
          : client.nextIncrementDate || item.nextIncrementDate,
      invoiceUploadedBy: item.invoiceUploadedBy || null,
      invoiceUploadedByName:
        item.invoiceUploadedBy?.employeeName ||
        [item.invoiceUploadedBy?.firstName, item.invoiceUploadedBy?.middleName, item.invoiceUploadedBy?.lastName]
          .filter(Boolean)
          .join(" ") ||
        item.invoiceUploadedBy?.name ||
        null,
    };
  });

  if (isReport) {
     return billingRevenues.map(
      ({ pastDueDate, unitNo, unitName, buildingName, ...item }) => item,
    );
  }

  return billingRevenues;
};

const fetchWorkationRevenueReportService = async ({
  company,
  isReport = false,
  dateFilter,
}) => {
  const filter = {};

  if (company) {
    filter.company = company;
  }
  if (dateFilter) {
    filter.date = dateFilter.date;
  }

  const revenues = await WorkationRevenue.find(filter)
    .populate("client")
    .populate({
      path: "invoiceUploadedBy",
      select: "firstName middleName lastName employeeName name",
    })
    .lean()
    .exec();

  if (isReport) {
    return revenues.map((rev) => {
      const { nameOfClient, ...rest } = rev;
      return rest;
    });
  }

  return revenues;
};

const buildVerticalRevenueFilter = (
  company,
  dateFilter,
  dateField,
  status,
) => ({
  ...(company ? { company } : {}),
  ...(status && { status }),
  ...(dateFilter?.startDate || dateFilter?.endDate
    ? {
        [dateField]: {
          ...(dateFilter.startDate
            ? { $gte: new Date(dateFilter.startDate) }
            : {}),
          ...(dateFilter.endDate ? { $lte: new Date(dateFilter.endDate) } : {}),
        },
      }
    : {}),
});

const sumRevenue = (records, amountField) =>
  records.reduce(
    (total, item) => total + (Number(item?.[amountField]) || 0),
    0,
  );

const fetchVerticalRevenueReportService = async ({ company, dateFilter }) => {
  const status = "Paid";
  const [
    meetingRevenue,
    alternateRevenues,
    virtualOfficeRevenues,
    workationRevenues,
    coworkingRevenues,
  ] = await Promise.all([
    // MeetingRevenue.find(
    //   buildVerticalRevenueFilter(company, dateFilter, "date", status),
    // )
     MeetingRevenue.find({
      ...buildVerticalRevenueFilter(company, dateFilter, "date", status),
      invoiceUploadedAt: { $ne: null },
    })
      .select("taxable")
      .lean()
      .exec(),
    AlternateRevenue.find(
      buildVerticalRevenueFilter(company, dateFilter, "invoiceCreationDate"),
    )
      .select("taxableAmount")
      .lean()
      .exec(),
    VirtualOfficeRevenue.find(
      buildVerticalRevenueFilter(company, dateFilter, "rentDate"),
    )
      .select("taxableAmount")
      .lean()
      .exec(),
    WorkationRevenue.find(
      buildVerticalRevenueFilter(company, dateFilter, "date"),
    )
      .select("taxableAmount")
      .lean()
      .exec(),
    CoworkingRevenue.find(
      buildVerticalRevenueFilter(company, dateFilter, "rentDate"),
    )
      .select("revenue")
      .lean()
      .exec(),
  ]);

  return [
    { vertical: "Meeting", revenue: sumRevenue(meetingRevenue, "taxable") },
    {
      vertical: "Alternate",
      revenue: sumRevenue(alternateRevenues, "taxableAmount"),
    },
    {
      vertical: "Virtual Office",
      revenue: sumRevenue(virtualOfficeRevenues, "taxableAmount"),
    },
    {
      vertical: "Workation",
      revenue: sumRevenue(workationRevenues, "taxableAmount"),
    },
    {
      vertical: "Co-Working",
      revenue: sumRevenue(coworkingRevenues, "revenue"),
    },
  ].map((item, index) => ({
    Vertical: item.vertical,
    "Revenue (INR)": item.revenue,
  }));
};

module.exports = {
  fetchCoworkingRevenueService,
  fetchMeetingRevenueReportService,
  fetchAlternateRevenueReportService,
  fetchVirtualOfficeRevenueReportService,
  fetchWorkationRevenueReportService,
  fetchVerticalRevenueReportService,
};
