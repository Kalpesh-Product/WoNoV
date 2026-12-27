const { fetchVisitorReportService, attachMeetingPaymentDetails } = require("../../services/reports/visitor");
const mongoose = require("mongoose");
const { Readable } = require("stream");
const csvParser = require("csv-parser");
const Visitor = require("../../models/visitor/Visitor");
const CustomError = require("../../utils/customErrorlogs");
const { createLog } = require("../../utils/moduleLogs");
const ExternalCompany = require("../../models/meetings/ExternalCompany");
const UserData = require("../../models/hr/UserData");
const CoworkingMember = require("../../models/sales/CoworkingMembers");
const CoworkingClient = require("../../models/sales/CoworkingClient");
const Company = require("../../models/hr/Company");
const emitter = require("../../utils/eventEmitter");
const Department = require("../../models/Departments");
const { PDFDocument } = require("pdf-lib");
const { handleDocumentUpload } = require("../../config/s3Config");
const Building = require("../../models/locations/Building");
const Unit = require("../../models/locations/Unit");
const ExternalVisits = require("../../models/visitor/ExternalVisits");
const buildDateFilter = require("../../utils/dateFilter");
const BIZNEST_COMPANY_ID = "6799f0cd6a01edbe1bc3fcea";
const INACTIVE_VISIT_STATUSES = ["Cancelled", "Canceled", "Deleted"];

const activeVisitFilter = {
  isDeleted: { $ne: true },
  status: { $nin: INACTIVE_VISIT_STATUSES },
};

const getISTDayBounds = (date) => {
  const day = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);

  return {
    start: new Date(`${day}T00:00:00.000+05:30`),
    end: new Date(`${day}T23:59:59.999+05:30`),
  };
};

const formatVisitTime = (date) =>
  date
    ? new Date(date).toLocaleString("en-IN", {
        timeZone: "Asia/Kolkata",
        dateStyle: "medium",
        timeStyle: "short",
      })
    : "Ongoing";

const findOpenVisit = (visitorId, company) =>
  ExternalVisits.findOne({
    visitorId,
    company,
    checkOut: null,
    checkIn: { $ne: null },
    ...activeVisitFilter,
  })
    .select("_id visitorType checkIn checkOut")
    .lean();

const getDayPassBookingCounts = async (req, res, next) => {
  try {
    const indiaDateParts = new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Kolkata",
      year: "numeric",
      month: "2-digit",
    }).formatToParts(new Date());
    const currentYear = Number(
      indiaDateParts.find((part) => part.type === "year")?.value,
    );
    const currentMonth = Number(
      indiaDateParts.find((part) => part.type === "month")?.value,
    );
    const fiscalYearStart = currentMonth >= 4 ? currentYear : currentYear - 1;
    const rangeStart = new Date(
      `${fiscalYearStart}-04-01T00:00:00.000+05:30`,
    );
    // Reporting closes with a two-month lag. For example, in November the
    // exclusive upper bound is 1 October, so data is shown through September.
    const cutoffMonth = new Date(
      Date.UTC(currentYear, currentMonth - 2, 1),
    );
    const cutoffYearInIndia = cutoffMonth.getUTCFullYear();
    const cutoffMonthInIndia = String(cutoffMonth.getUTCMonth() + 1).padStart(
      2,
      "0",
    );
    const rangeEnd = new Date(
      `${cutoffYearInIndia}-${cutoffMonthInIndia}-01T00:00:00.000+05:30`,
    );
    const dayPassQuery = {
      company: req.company,
      createdAt: { $gte: rangeStart, $lt: rangeEnd },
      ...activeVisitFilter,
    };
    const paymentStatusQuery = {
      company: new mongoose.Types.ObjectId(req.company),
      dateOfVisit: { $gte: rangeStart, $lt: rangeEnd },
      ...activeVisitFilter,
      visitorType: { $in: ["Half-Day Pass", "Full-Day Pass"] },
    };
    const [halfDay, fullDay, paymentGroups, latestClientPaymentGroups] =
      await Promise.all([
        ExternalVisits.countDocuments({
          ...dayPassQuery,
          visitorType: "Half-Day Pass",
        }),
        ExternalVisits.countDocuments({
          ...dayPassQuery,
          visitorType: "Full-Day Pass",
        }),
        ExternalVisits.aggregate([
          {
            $match: {
              ...paymentStatusQuery,
            },
          },
          {
            $group: {
              _id: "$paymentStatus",
              visits: { $sum: 1 },
              taxableAmount: {
                $sum: {
                  $max: [
                    {
                      $subtract: [
                        { $ifNull: ["$amount", 0] },
                        { $ifNull: ["$discount", 0] },
                      ],
                    },
                    0,
                  ],
                },
              },
            },
          },
        ]),
        ExternalVisits.aggregate([
          {
            $match: {
              ...paymentStatusQuery,
              visitorId: { $ne: null },
            },
          },
          { $sort: { dateOfVisit: -1, createdAt: -1, _id: -1 } },
          {
            $group: {
              _id: "$visitorId",
              paymentStatus: { $first: "$paymentStatus" },
            },
          },
          {
            $group: {
              _id: "$paymentStatus",
              clients: { $sum: 1 },
            },
          },
        ]),
      ]);
    const getPaymentSummary = (isPaid) => {
      const group = paymentGroups.find((item) => item?._id === isPaid);
      const clientGroup = latestClientPaymentGroups.find(
        (item) => item?._id === isPaid,
      );

      return {
        clients: Number(clientGroup?.clients || 0),
        visits: Number(group?.visits || 0),
        taxableAmount: Number(group?.taxableAmount || 0),
      };
    };

    return res.status(200).json({
      halfDay,
      fullDay,
      total: halfDay + fullDay,
      periodLabel: `FY ${fiscalYearStart}-${String(fiscalYearStart + 1).slice(-2)}`,
      throughMonth: new Intl.DateTimeFormat("en-US", {
        timeZone: "Asia/Kolkata",
        month: "long",
        year: "numeric",
      }).format(new Date(rangeEnd.getTime() - 1)),
      paymentStatus: {
        paid: getPaymentSummary(true),
        unpaid: getPaymentSummary(false),
      },
    });
  } catch (error) {
    return next(error);
  }
};

async function fetchVisitors(req, res, next) {
  try {
    const requestFilters = req.query?.filters || {
      startDate: req.query?.["filters[startDate]"],
      endDate: req.query?.["filters[endDate]"],
    };

    const payload = await fetchVisitorReportService({
      roles: req.body?.roles || [],
      company: req.company,
      query: req.query?.query,
      page: req.query?.page,
      limit: req.query?.limit,
      type: req.query?.type,
      visitorFlag: req.query?.visitorFlag,
      search: req.query?.search,
      searchContext: req.query?.searchContext,
      buildingName: req.query?.buildingName,
      visitScope: req.query?.visitScope,
      visitStatus: req.query?.visitStatus,
      multipleVisits: req.query?.multipleVisits === "true",
      includeVisitCounts: req.query?.includeVisitCounts === "true",
      uniqueByVisitor: req.query?.uniqueByVisitor === "true",
      dateFilter: buildDateFilter({
        startDate: requestFilters?.startDate,
        endDate: requestFilters?.endDate,
        field: "checkIn",
      }),
    });

    return res.status(200).json(payload);
  } catch (error) {
    return next(error);
  }
}

const fetchVisitorHistory = async (req, res, next) => {
  try {
    const { visitorId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(visitorId)) {
      return res.status(400).json({ message: "Invalid visitor id provided" });
    }

    const meetingPopulation = {
      path: "meeting",
      match: { company: req.company },
      select: "startDate startTime endTime extendTime paymentBaseAmount paymentGstAmount paymentAmount paymentStatus paymentMode paymentProof paymentVerification bookedRoom",
      populate: { path: "bookedRoom", select: "perHourPrice" },
    };
    const visitor = await Visitor.findOne({
      _id: visitorId,
      company: req.company,
    })
      .select(
        "firstName lastName email phoneNumber gender city state sector brandName registeredClientCompany gstNumber gstFile panNumber panFile idProof otherFile visitorFlag visitorRoles visitorType purposeOfVisit dateOfVisit checkIn checkOut checkedInBy checkedOutBy visitorCompany amount discount gstAmount totalAmount paymentStatus paymentVerification paymentMode createdAt meeting",
      )
      .populate(meetingPopulation)
      .populate("checkedInBy", "firstName lastName")
      .populate("checkedOutBy", "firstName lastName")
      .lean();

    if (!visitor) {
      return res.status(404).json({ message: "Visitor not found" });
    }

    let visits = await ExternalVisits.find({
      visitorId,
      company: req.company,
    })
      .select("-__v")
      .sort({ checkIn: -1, dateOfVisit: -1, createdAt: -1 })
      .populate(meetingPopulation)
      .populate("checkedInBy", "firstName lastName")
      .populate("checkedOutBy", "firstName lastName")
      .populate("toMeet", "firstName lastName")
      .populate("clientToMeet", "employeeName email")
      .populate("toMeetCompany", "clientName companyName name")
      .populate("department", "name")
      .populate({
        path: "unit",
        select: "unitNo unitName building",
        populate: { path: "building", select: "buildingName" },
      })
      .lean();

    if (visits.length === 0 && (visitor.checkIn || visitor.dateOfVisit)) {
      visits = [
        {
          _id: visitor._id,
          visitorId: visitor._id,
          visitorFlag: visitor.visitorFlag,
          visitorRoles: visitor.visitorRoles,
          visitorType: visitor.visitorType,
          purposeOfVisit: visitor.purposeOfVisit,
          dateOfVisit: visitor.dateOfVisit || visitor.checkIn,
          checkIn: visitor.checkIn,
          checkOut: visitor.checkOut,
          checkedInBy: visitor.checkedInBy,
          checkedOutBy: visitor.checkedOutBy,
          visitorCompany: visitor.visitorCompany,
          amount: visitor.amount,
          discount: visitor.discount,
          gstAmount: visitor.gstAmount,
          totalAmount: visitor.totalAmount,
          paymentStatus: visitor.paymentStatus,
          paymentVerification: visitor.paymentVerification,
          paymentMode: visitor.paymentMode,
          createdAt: visitor.createdAt,
          meeting: visitor.meeting,
          isLegacyRecord: true,
        },
      ];
    }

    await attachMeetingPaymentDetails(visits, req.company);

    return res.status(200).json({ visitor, visits });
  } catch (error) {
    return next(error);
  }
};

const checkExistingVisitor = async (req, res, next) => {
  try {
    const phoneNumber = String(req.query?.phoneNumber || "").trim();

    if (!/^\d{10}$/.test(phoneNumber)) {
      return res.status(400).json({
        message: "Enter a valid 10-digit phone number",
      });
    }

    const visitor = await Visitor.findOne({
      company: req.company,
      phoneNumber,
    })
      .select("_id firstName lastName phoneNumber visitorFlag visitorRoles")
      .lean();

    const latestVisit = visitor
      ? await ExternalVisits.findOne({
          company: req.company,
          visitorId: visitor._id,
        })
          .sort({ checkIn: -1 })
          .select("checkIn")
          .lean()
      : null;

    return res.status(200).json({
      exists: Boolean(visitor),
      visitor: visitor
        ? {
            id: visitor._id,
            firstName: visitor.firstName,
            lastName: visitor.lastName,
            phoneNumber: visitor.phoneNumber,
            visitorFlag: visitor.visitorFlag,
            visitorRoles: visitor.visitorRoles,
            lastVisitedAt: latestVisit?.checkIn || null,
          }
        : null,
    });
  } catch (error) {
    next(error);
  }
};

// const fetchVisitors = async (req, res, next) => {
//   const { company } = req;
//   const { query } = req.query;

//   try {
//     const companyId = new mongoose.Types.ObjectId(company);
//     let visitors;

//     switch (query) {
//       case "department":
//         visitors = await Visitor.aggregate([
//           { $match: { company: companyId } },
//           { $match: { department: { $ne: null } } },
//           {
//             $group: {
//               _id: "$department",
//               visitors: { $sum: 1 },
//             },
//           },
//           {
//             $lookup: {
//               from: "departments",
//               localField: "_id",
//               foreignField: "_id",
//               as: "department",
//             },
//           },
//           { $unwind: "$department" },
//           { $project: { department: "$department.name", visitors: 1 } },
//         ]);
//         break;

//       case "today":
//         const startOfDay = new Date();
//         startOfDay.setHours(0, 0, 0, 0);

//         const endOfDay = new Date();
//         endOfDay.setHours(23, 59, 59, 999);

//         visitors = await Visitor.find({
//           company: companyId,
//           dateOfVisit: { $gte: startOfDay, $lte: endOfDay },
//         }).populate([
//           {
//             path: "department",
//             select: "name",
//           },
//           {
//             path: "visitorCompany",
//             select: "companyName",
//           },
//           {
//             path: "toMeet",
//             select: "firstName lastName email",
//           },
//            {
//             path: "toMeetCompany",
//             select: "clientName companyName name",
//           },
//           {
//             path: "clientToMeet",
//             select: "employeeName email",
//           },
//           // {
//           //   path: "clientCompany",
//           //   select: "clientName email",
//           // },
//            {
//             path: "building",
//             select: "buildingName",
//           },
//           {
//             path: "unit",
//             select: "unitNo unitName",
//           },
//           {
//             path: "meeting",
//           },
//         ]);
//         visitors = await attachExternalVisits(visitors);
//         break;

//       default:
//         visitors = await Visitor.find({ company: companyId }).populate([
//           {
//             path: "department",
//             select: "name",
//           },
//           {
//             path: "toMeet",
//             select: "firstName lastName email",
//           },
//            {
//             path: "toMeetCompany",
//             select: "clientName companyName name",
//           },
//           {
//             path: "visitorCompany",
//             select: "companyName pocName",
//           },
//           {
//             path: "clientToMeet",
//             select: "employeeName email",
//           },
//           {
//             path: "checkedInBy",
//             select: "firstName lastName",
//           },
//           {
//             path: "checkedOutBy",
//             select: "firstName lastName",
//           },
//           {
//             path: "meeting",
//           },
//            {
//             path: "building",
//             select: "buildingName",
//           },
//           {
//             path: "unit",
//             select: "unitNo unitName",
//           },
//         ]);
//         visitors = await attachExternalVisits(visitors);
//     }

//     return res.status(200).json(visitors);
//   } catch (error) {
//     next(error);
//   }
// };

const addVisitor = async (req, res, next) => {
  const logPath = "visitor/VisitorLog";
  const logAction = "Add Visitor";
  const logSourceKey = "visitor";
  const { user, ip, company } = req;

  try {
    const {
      firstName,
      middleName,
      lastName,
      email,
      gender,
      phoneNumber,
      purposeOfVisit,
      idProof,
      sector,
      city,
      state,
      checkIn = new Date(),
      checkOut,
      scheduledStartTime,
      scheduledEndTime,
      scheduledDate,
      toMeet,
      clientToMeet,
      toMeetCompany,
      department,
      visitorType,
      visitorCompany,
      visitorFlag,
      registeredClientCompany,
      brandName,
      gstNumber,
      panNumber,
      unit,
      building,
    } = req.body;

    let parsedIdProof = null;

    try {
      if (idProof && typeof idProof === "string") {
        parsedIdProof = JSON.parse(idProof);
      }
    } catch (err) {
      return res.status(400).json({
        message: "Invalid idProof format",
      });
    }

    const gstFile = req.files?.gstFile?.[0];
    const panFile = req.files?.panFile?.[0];
    const otherFile = req.files?.otherFile?.[0];

    const allowedMimeTypes = [
      "application/pdf",
      "application/msword",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    ];

    const visitDate = new Date();
    const clockIn = new Date(checkIn);
    const clockOut = checkOut ? new Date(checkOut) : null;
    const isScheduled = visitorType === "Scheduled";

    // === Validations ===

    // if (
    //   building &&
    //   !["Sunteck Kanaka", "Dempo Trade Centre"].includes(building)
    // ) {
    //   return res.status(400).json({ message: "Invalid building provided" });

    if (!phoneNumber) {
      return res.status(400).json({ message: "Phone number is required" });
    }

    if (!/^\+?[0-9]+$/.test(phoneNumber)) {
      return res.status(400).json({ message: "Invalid phone number format" });
    }

    const visitorExists = await Visitor.findOne({ company, phoneNumber });

    if (visitorExists) {
      return res.status(400).json({
        message:
          "Visitor with same phone number already exists. Continue from 'Repeat Visitors' in Mix Bag.",
      });
    }

    let resolvedBuilding = null;
    if (building) {
      if (mongoose.Types.ObjectId.isValid(building)) {
        resolvedBuilding = await Building.findOne({ _id: building, company })
          .select("_id buildingName")
          .lean();
      } else {
        resolvedBuilding = await Building.findOne({
          buildingName: building,
          company,
        })
          .select("_id buildingName")
          .lean();
      }

      if (!resolvedBuilding) {
        return res.status(400).json({ message: "Invalid building provided" });
      }

      if (
        !["Sunteck Kanaka", "Dempo Trade Centre"].includes(
          resolvedBuilding.buildingName,
        )
      ) {
        return res.status(400).json({ message: "Invalid building provided" });
      }
    }

    if (isNaN(clockIn.getTime())) {
      return res.status(400).json({
        message: "Invalid Check-in time",
      });
    }

    if (clockOut && isNaN(clockOut.getTime())) {
      return res.status(400).json({
        message: "Invalid Check-out time",
      });
    }

    if (clockOut && clockIn.getDate() !== clockOut.getDate()) {
      return res.status(400).json({
        message: "Check-in and Check-out date should be the same",
      });
    }

    if (clockOut && clockOut.getTime() < clockIn.getTime()) {
      return res.status(400).json({
        message: "Check-out time shouldn't be before Check-in time",
      });
    }

    if (toMeetCompany && !mongoose.Types.ObjectId.isValid(toMeetCompany)) {
      throw new CustomError(
        "Invalid to meet company's ID provided",
        logPath,
        logAction,
        logSourceKey,
      );
    }
    if (toMeetCompany && !toMeet && !clientToMeet) {
      throw new CustomError(
        "Missing person to meet field",
        logPath,
        logAction,
        logSourceKey,
      );
    }

    if (unit && !mongoose.Types.ObjectId.isValid(unit)) {
      return res.status(400).json({ message: "Invalid unit ID provided" });
    }

    const unitExists = await Unit.findOne({ _id: unit, company });

    if (unit && !unitExists) {
      return res.status(400).json({ message: "Unit not found" });
    }

    if (toMeet && !mongoose.Types.ObjectId.isValid(toMeet)) {
      throw new CustomError(
        "Invalid to meet ID provided",
        logPath,
        logAction,
        logSourceKey,
      );
    }
    if (clientToMeet && !mongoose.Types.ObjectId.isValid(clientToMeet)) {
      throw new CustomError(
        "Invalid client to meet ID provided",
        logPath,
        logAction,
        logSourceKey,
      );
    }

    if (visitorFlag === "Client" && (!email || !gstNumber || !panNumber)) {
      return res.status(400).json({ message: "Missing required fields" });
    }

    if (
      (visitorType === "Walk In" && !firstName) ||
      !lastName ||
      !phoneNumber ||
      !gender ||
      !purposeOfVisit
    ) {
      return res
        .status(400)
        .json({ message: "Missing required fields for walk-in visitor" });
    }

    if (isScheduled) {
      if (!scheduledDate) {
        throw new CustomError(
          "Missing scheduled date",
          logPath,
          logAction,
          logSourceKey,
        );
      }
      if (
        !firstName ||
        !lastName ||
        !phoneNumber ||
        !gender ||
        !purposeOfVisit ||
        !visitorCompany ||
        !toMeetCompany ||
        (!toMeet && !clientToMeet)
      ) {
        return res
          .status(400)
          .json({ message: "Missing required fields for scheduled visitor" });
      }

      let overlappingVisitor;
      if (visitorType === "Scheduled") {
        overlappingVisitor = await Visitor.findOne({
          $or: [{ toMeet }, { clientToMeet }],
          visitorType: "Scheduled",
          company,
          scheduledDate,
        });
      }

      if (overlappingVisitor) {
        throw new CustomError(
          "Another visitor is already scheduled to meet this person during that day.",
          logPath,
          logAction,
          logSourceKey,
        );
      }
    }

    // Client member validation
    let foundClientMember = null;
    if (clientToMeet) {
      foundClientMember = await CoworkingMember.findById(clientToMeet);
      if (!foundClientMember) {
        throw new CustomError(
          "No client member found",
          logPath,
          logAction,
          logSourceKey,
        );
      }
    }

    // Resolve visitor company

    let companyToMeet = null;
    const isClient = toMeetCompany && company !== toMeetCompany;

    if (visitorFlag === "Client" && !idProof) {
      return res.status(400).json({
        message: "ID proof is required for client visitors",
      });
    }

    if (toMeetCompany && isClient) {
      companyToMeet = await CoworkingClient.findById(toMeetCompany);
      if (!companyToMeet) {
        throw new CustomError(
          "Client company not found",
          logPath,
          logAction,
          logSourceKey,
        );
      }
    } else if (toMeetCompany) {
      companyToMeet = await Company.findById(toMeetCompany);
      if (!companyToMeet) {
        throw new CustomError(
          "Company not found",
          logPath,
          logAction,
          logSourceKey,
        );
      }
    }

    const isDepartmentEmpty =
      !department ||
      (typeof department === "string" && department.trim() === "");

    // const fullDayPassAmount = building === "STC" ? 850 : 750;
    const fullDayPassAmount =
      resolvedBuilding?.buildingName === "Sunteck Kanaka" ? 850 : 750;
    const halfDayPassAmount = 500;

    const amount =
      visitorType === "Full-Day Pass"
        ? fullDayPassAmount
        : visitorType === "Half-Day Pass"
          ? halfDayPassAmount
          : 0;

    const visitorData = new Visitor({
      firstName,
      middleName,
      lastName,
      email,
      gender,
      phoneNumber,
      purposeOfVisit,
      dateOfVisit: visitDate,
      checkIn: clockIn,
      checkOut: clockOut,
      scheduledDate: scheduledDate ? new Date(scheduledDate) : null,
      toMeet: isDepartmentEmpty ? null : toMeet,
      toMeetCompany: companyToMeet || null,
      clientToMeet: clientToMeet || null,
      sector,
      city,
      state,
      department: isDepartmentEmpty ? null : department,
      visitorType,
      visitorCompany,
      company,
      visitorFlag,
      registeredClientCompany,
      brandName,
      gstNumber,
      panNumber,
      building: resolvedBuilding?._id || null,
      unit: unit || null,
      checkedInBy: user,
      amount,
      gstAmount: amount * (18 / 100),
      totalAmount: amount + amount * (18 / 100),
      visitorRoles: [visitorFlag],
    });

    if (clockOut) {
      visitorData.checkedOutBy = user;
    }

    if (visitorFlag === "Client") {
      visitorData.idProof = {
        idType: parsedIdProof?.idType,
        idNumber: parsedIdProof?.idNumber,
      };
    }

    // const visitor = new Visitor(visitorData);

    const companyData = await Company.findById(company).lean();

    // Upload and attach files
    const fileFields = [
      { file: gstFile, field: "gstFile" },
      { file: panFile, field: "panFile" },
      { file: otherFile, field: "otherFile" },
    ];

    for (const { file, field } of fileFields) {
      if (file) {
        if (!allowedMimeTypes.includes(file.mimetype)) {
          throw new CustomError(
            `Invalid ${field} file type`,
            logPath,
            logAction,
            logSourceKey,
          );
        }

        let processedBuffer = file.buffer;
        const originalFilename = file.originalname;

        if (file.mimetype === "application/pdf") {
          const pdfDoc = await PDFDocument.load(file.buffer);
          pdfDoc.setTitle(originalFilename.split(".")[0] || "Untitled");
          processedBuffer = await pdfDoc.save();
        }

        const uploadRes = await handleDocumentUpload(
          processedBuffer,
          `${companyData.companyName}/visitors/clients/${field}`,
          originalFilename,
        );

        if (!uploadRes.public_id) {
          throw new CustomError(
            `Failed to upload ${field}`,
            logPath,
            logAction,
            logSourceKey,
          );
        }

        visitorData[field] = {
          link: uploadRes.secure_url,
          id: uploadRes.public_id,
        };
      }
    }

    const savedVisitor = await visitorData.save();
    await ExternalVisits.create({
      visitorId: savedVisitor._id,
      company: savedVisitor.company,
      legacyVisitorEntryId: savedVisitor._id,
      visitorType: savedVisitor.visitorType,
      dateOfVisit: savedVisitor.dateOfVisit,
      checkIn: savedVisitor.checkIn,
      checkOut: savedVisitor.checkOut,
      checkedInBy: savedVisitor.checkedInBy,
      checkedOutBy: savedVisitor.checkedOutBy,
      amount: savedVisitor.amount,
      discount: savedVisitor.discount,
      gstAmount: savedVisitor.gstAmount,
      totalAmount: savedVisitor.totalAmount,
      paymentStatus: savedVisitor.paymentStatus,
      paymentMode: savedVisitor.paymentMode,
      paymentProof: savedVisitor.paymentProof,
      unit: savedVisitor.unit,
      notes: savedVisitor.notes,
      purposeOfVisit: savedVisitor.purposeOfVisit,
      scheduledDate: savedVisitor.scheduledDate,
      scheduledStartTime: savedVisitor.scheduledStartTime,
      scheduledEndTime: savedVisitor.scheduledEndTime,
      toMeetCompany: savedVisitor.toMeetCompany,
      department: savedVisitor.department,
      visitorRoles: savedVisitor.visitorRoles,
      visitorFlag: savedVisitor.visitorFlag,
      toMeet: savedVisitor.toMeet,
      clientToMeet: savedVisitor.clientToMeet,
      meeting: savedVisitor.meeting,
      visitorCompany: savedVisitor.visitorCompany,
      building: savedVisitor.building,
    });
    if (!isDepartmentEmpty) {
      const foundDepartment =
        await Department.findById(department).select("name");
      const userDetails = await UserData.findById({ _id: toMeet });
      const deptEmployees = await UserData.find({
        departments: { $in: department },
      });

      emitter.emit("notification", {
        initiatorData: user,
        users: deptEmployees.map((emp) => ({
          userActions: {
            whichUser: emp._id || null,
            hasRead: false,
          },
        })),
        type: "add visitor",
        module: "Visitors",
        message: `Visitor ${firstName} ${lastName} has been registered to meet ${userDetails.firstName} ${userDetails.lastName} from ${foundDepartment.name} department.`,
      });
    }

    return res.status(201).json({
      message: "Visitor added successfully",
      visitor: savedVisitor,
    });
  } catch (error) {
    next(error);
  }
};

const updateVisitor = async (req, res, next) => {
  const logPath = "visitor/VisitorLog";
  const logAction = "Update Visitor";
  const logSourceKey = "visitor";
  const { user, ip, company } = req;

  try {
    const { visitorId } = req.params;
    const updateData = req.body;
    const gstFile = req.files?.gstFile?.[0];
    const panFile = req.files?.panFile?.[0];
    const otherFile = req.files?.otherFile?.[0];

    if (typeof updateData.idProof === "string") {
      try {
        updateData.idProof = JSON.parse(updateData.idProof);
      } catch (error) {
        return res.status(400).json({
          message: "Invalid idProof format",
        });
      }
    }

    if (!mongoose.Types.ObjectId.isValid(visitorId)) {
      throw new CustomError(
        "Invalid visitor ID provided",
        logPath,
        logAction,
        logSourceKey,
      );
    }

    const visitor = await Visitor.findOne({ _id: visitorId, company }).lean();

    if (!visitor) {
      return res.status(400).json({
        message: "Visitor not found",
      });
    }
    const hasCheckInUpdate = Object.prototype.hasOwnProperty.call(
      updateData,
      "checkIn",
    );
    const hasVisitDateUpdate = Object.prototype.hasOwnProperty.call(
      updateData,
      "dateOfVisit",
    );
    const hasCheckOutUpdate = Object.prototype.hasOwnProperty.call(
      updateData,
      "checkOut",
    );

    if (hasCheckInUpdate) {
      const parsedCheckin = new Date(updateData.checkIn);
      if (!updateData.checkIn || isNaN(parsedCheckin.getTime())) {
        return res.status(400).json({
          message: "Invalid checkin time",
        });
      }
      if (!visitor.checkIn) updateData.checkedInBy = user;
    }

    if (hasCheckOutUpdate && updateData.checkOut) {
      const parsedCheckout = new Date(updateData.checkOut);
      const parsedCheckin = new Date(updateData.checkIn || visitor.checkIn);
      if (isNaN(parsedCheckout.getTime())) {
        return res.status(400).json({
          message: "Invalid checkout time",
        });
      }
      if (isNaN(parsedCheckin.getTime())) {
        return res.status(400).json({
          message: "Invalid checkin time",
        });
      }

      if (parsedCheckout.toDateString() !== parsedCheckin.toDateString()) {
        return res.status(400).json({
          message: "Check-in and Check-out date should be the same",
        });
      }

      if (parsedCheckout.getTime() < parsedCheckin.getTime()) {
        return res.status(400).json({
          message: "Check-out time should be after Check-in time",
        });
      }

      updateData.checkedOutBy = user;
    }
    const fileFields = [
      { file: gstFile, field: "gstFile" },
      { file: panFile, field: "panFile" },
      { file: otherFile, field: "otherFile" },
    ];

    const allowedMimeTypes = [
      "application/pdf",
      "application/msword",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    ];

    const companyData = await Company.findById(company).lean();

    for (const { file, field } of fileFields) {
      if (!file) continue;

      if (!allowedMimeTypes.includes(file.mimetype)) {
        return res.status(400).json({
          message: `Invalid ${field} file type`,
        });
      }

      let processedBuffer = file.buffer;
      const originalFilename = file.originalname;

      if (file.mimetype === "application/pdf") {
        const pdfDoc = await PDFDocument.load(file.buffer);
        pdfDoc.setTitle(originalFilename.split(".")[0] || "Untitled");
        processedBuffer = await pdfDoc.save();
      }

      const uploadRes = await handleDocumentUpload(
        processedBuffer,
        `${companyData?.companyName || "company"}/visitors/clients/${field}`,
        originalFilename,
      );

      if (!uploadRes.public_id) {
        return res.status(500).json({
          message: `Failed to upload ${field}`,
        });
      }

      updateData[field] = {
        link: uploadRes.secure_url,
        id: uploadRes.public_id,
      };
    }

    const updatedVisitor = await Visitor.findByIdAndUpdate(
      visitorId,
      updateData,
      {
        new: true,
        runValidators: true,
      },
    );

    if (!updatedVisitor) {
      throw new CustomError(
        "Visitor not found",
        logPath,
        logAction,
        logSourceKey,
      );
    }

    if (hasCheckInUpdate || hasVisitDateUpdate || hasCheckOutUpdate) {
      const externalVisitUpdates = {};

      if (hasCheckInUpdate) {
        externalVisitUpdates.checkIn = updatedVisitor.checkIn;
        externalVisitUpdates.checkedInBy = updatedVisitor.checkedInBy;
      }

      if (hasVisitDateUpdate || hasCheckInUpdate) {
        externalVisitUpdates.dateOfVisit =
          updatedVisitor.dateOfVisit || updatedVisitor.checkIn;
      }

      if (hasCheckOutUpdate) {
        externalVisitUpdates.checkOut = updatedVisitor.checkOut || null;
        externalVisitUpdates.checkedOutBy = updatedVisitor.checkOut
          ? updatedVisitor.checkedOutBy || user
          : null;
      }

      if (Object.keys(externalVisitUpdates).length > 0) {
        await ExternalVisits.findOneAndUpdate(
          { visitorId, company, ...(visitor.meeting ? { meeting: visitor.meeting } : {}) },
          {
            $set: externalVisitUpdates,
          },
          { sort: { dateOfVisit: -1, createdAt: -1 } },
        );
      }
    }

    await createLog({
      path: logPath,
      action: logAction,
      remarks: "Visitor updated successfully",
      status: "Success",
      user: user,
      ip: ip,
      company: company,
      sourceKey: logSourceKey,
      sourceId: updatedVisitor._id,
      changes: updateData,
    });

    return res.status(200).json({
      message: "Visitor updated successfully",
    });
  } catch (error) {
    if (error instanceof CustomError) {
      next(error);
    } else {
      next(
        new CustomError(error.message, logPath, logAction, logSourceKey, 500),
      );
    }
  }
};
const Convettoclient = async (req, res, next) => {
  try {
    const { visitorId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(visitorId)) {
      return res.status(400).json({ message: "Invalid visitor ID provided" });
    }

    const visitor = await Visitor.findById(visitorId).select("visitorFlag");

    if (!visitor) {
      return res.status(404).json({ message: "Visitor not found" });
    }

    if (visitor.visitorFlag === "Client") {
      return res.status(400).json({ message: "Visitor is already converted" });
    }

    const purposeNormalized = String(req.body?.purposeOfVisit || "")
      .trim()
      .toLowerCase();
    const visitorTypeMap = {
      meeting: "Meeting",
      "full day pass": "Full-Day Pass",
      "half day pass": "Half-Day Pass",
    };

    // req.body.visitorFlag = "Client";
    // req.body.convertedFromInternal = true;
    // req.body.visitorType = req.body.visitorType || visitorTypeMap[purposeNormalized] || "Meeting";
    // req.body.dateOfVisit = req.body.dateOfVisit || new Date().toISOString();
    // req.body.checkIn = req.body.checkIn || new Date().toISOString();

    return updateVisitor(req, res, next);
  } catch (error) {
    return next(error);
  }
};

const updateExternalCompany = async (req, res, next) => {
  const logPath = "visitor/VisitorLog";
  const logAction = "Update External Company";
  const logSourceKey = "visitor";
  const { user, ip, company } = req;

  try {
    const { externalCompanyId } = req.params;
    const updateData = req.body;

    if (!mongoose.Types.ObjectId.isValid(externalCompanyId)) {
      return res.status(400).json({ message: "Invalid external company ID" });
    }

    const updatedExternalCompany = await ExternalCompany.findByIdAndUpdate(
      externalCompanyId,
      updateData,
      { new: true, runValidators: true },
    );

    if (!updatedExternalCompany) {
      return res.status(404).json({ message: "External company not found" });
    }

    await createLog({
      path: logPath,
      action: logAction,
      remarks: "External company updated successfully",
      status: "Success",
      user,
      ip,
      company,
      sourceKey: logSourceKey,
      sourceId: updatedExternalCompany._id,
      changes: updateData,
    });

    return res.status(200).json({
      message: "External company updated successfully",
      data: updatedExternalCompany,
    });
  } catch (error) {
    next(error);
  }
};

const fetchExternalCompanies = async (req, res, next) => {
  const { company } = req;
  const { externalCompanyId } = req.query;

  try {
    if (!mongoose.Types.ObjectId.isValid(company)) {
      return res.status(400).json({ message: "Company not found" });
    }

    let externalCompanies = [];
    if (externalCompanyId) {
      externalCompanies = await ExternalCompany.find({
        _id: externalCompanyId,
      }).sort({
        createdAt: -1,
      });
    } else {
      externalCompanies = await ExternalCompany.find();
    }

    if (!externalCompanies) {
      return res
        .status(400)
        .json({ message: "Failed to load external companies" });
    }

    return res.status(200).json(externalCompanies);
  } catch (error) {
    next(error);
  }
};

const fetchTeamMembers = async (req, res, next) => {
  try {
    const { company } = req;

    const { dept } = req.query;
    // Find team members
    const teamMembers = await UserData.find({
      departments: { $in: [dept] },
      isActive: true,
    })
      .populate([
        { path: "role", select: "roleTitle" },
        { path: "departments", select: "name" },
      ])
      .select("firstName middleName lastName email");

    const transformedVisitors = teamMembers.map((member) => {
      return {
        name: `${member.firstName} ${member.middleName || ""} ${
          member.lastName
        }`.trim(),
        email: member.email,
        department: member.departments.map((dept) => dept.name),
        role: member.role.map((r) => r.roleTitle),
      };
    });

    return res.status(200).json(transformedVisitors);
  } catch (error) {
    next(error);
  }
};

const updateVisitorPayment = async (req, res, next) => {
  const logPath = "visitors/VisitorLog";
  const logAction = "Visitor Payment";
  const logSourceKey = "visitor";

  try {
    const { visitorId } = req.params;
    const { paymentMode, paymentStatus, discount, amount } = req.body;
    const paymentProofFile = req.file;

    if (!mongoose.Types.ObjectId.isValid(visitorId)) {
      return res.status(400).json({ message: "Invalid visitor Id provided" });
    }

    if (!paymentMode || !paymentStatus || !amount) {
      return res.status(400).json({ message: "Missing required fields" });
    }

    const visitor = await Visitor.findById(visitorId);

    if (!visitor) {
      throw new CustomError(
        "Visitor not found",
        logPath,
        logAction,
        logSourceKey,
      );
    }

    // Only Full-Day / Half-Day pass allowed
    if (
      visitor.visitorType !== "Full-Day Pass" &&
      visitor.visitorType !== "Half-Day Pass" &&
      visitor.visitorType !== "Meeting"
    ) {
      throw new CustomError(
        "Payments allowed only for Full-Day or Half-Day pass visitors",
        logPath,
        logAction,
        logSourceKey,
      );
    }

    /*
    -------------------------
    Image validation
    -------------------------
    */

    if (paymentProofFile) {
      const allowedMimeTypes = [
        "image/jpeg",
        "image/png",
        "image/jpg",
        "image/webp",
      ];

      if (!allowedMimeTypes.includes(paymentProofFile.mimetype)) {
        throw new CustomError(
          "Invalid image format for payment proof",
          logPath,
          logAction,
          logSourceKey,
        );
      }

      /*
    -------------------------
    Upload image
    -------------------------
    */

      const uploadResponse = await handleDocumentUpload(
        paymentProofFile.buffer,
        `${visitor.company}/visitors/${visitor._id}/payment-proof`,
        paymentProofFile.originalname,
      );

      if (!uploadResponse.public_id) {
        throw new CustomError(
          "Failed to upload payment proof",
          logPath,
          logAction,
          logSourceKey,
        );
      }

      visitor.paymentProof = {
        url: uploadResponse.secure_url,
        id: uploadResponse.public_id,
      };
    }
    /*
    -------------------------
    Payment fields
    -------------------------
    */

    const baseAmount = Number(amount);
    const discountValue = Number(discount ?? 0);

    if (discountValue > baseAmount) {
      return res.status(400).json({ message: "Discount cannot exceed amount" });
    }

    // amount after discount 850 - 50
    const taxableAmount = baseAmount - discountValue;

    // GST 18%
    // 800 - gst 144 | 850- gst 153
    const gstAmount = Number((taxableAmount * 0.18).toFixed(2));
    //taxable 944  // no tax - 953
    // final payable amount
    const finalAmount = Number((taxableAmount + gstAmount).toFixed(2));

    visitor.amount = baseAmount;
    visitor.totalAmount = finalAmount;
    visitor.discount = discountValue;
    visitor.gstAmount = gstAmount;
    visitor.paymentMode = paymentMode;
    visitor.paymentStatus = paymentStatus === "Paid";

    await visitor.save();

    await ExternalVisits.findOneAndUpdate(
      { visitorId: visitor._id },
      {
        $set: {
          amount: visitor.amount,
          totalAmount: visitor.totalAmount,
          discount: visitor.discount,
          gstAmount: visitor.gstAmount,
          paymentMode: visitor.paymentMode,
          paymentStatus: visitor.paymentStatus,
          paymentProof: visitor.paymentProof,
        },
      },
      { sort: { checkIn: -1 } },
    );

    return res.status(200).json({
      message: "Visitor payment updated successfully",
    });
  } catch (error) {
    next(
      error instanceof CustomError
        ? error
        : new CustomError(error.message, logPath, logAction, logSourceKey, 500),
    );
  }
};
const repeatInternalVisitor = async (req, res, next) => {
  const logPath = "visitors/VisitorLog";
  const logAction = "Repeat Internal Visitor";
  const logSourceKey = "visitor";
  const { user, company, ip } = req;

  try {
    const { visitorId } = req.params;
    const {
      visitorType,
      purposeOfVisit,
      building,
      unit,
      visitorCompany,
      department,
      toMeetCompany,
      toMeet,
      clientToMeet,
      checkOut,
      checkIn,
    } = req.body;

    if (!mongoose.Types.ObjectId.isValid(visitorId)) {
      return res.status(400).json({ message: "Invalid visitor id provided" });
    }

    if (!visitorType || !purposeOfVisit) {
      return res
        .status(400)
        .json({ message: "visitorType and purposeOfVisit are required" });
    }

    if (building && !mongoose.Types.ObjectId.isValid(building)) {
      return res.status(400).json({ message: "Invalid building ID provided" });
    }

    if (unit && !mongoose.Types.ObjectId.isValid(unit)) {
      return res.status(400).json({ message: "Invalid unit ID provided" });
    }

    const isBiznestMeeting = toMeetCompany === BIZNEST_COMPANY_ID;
    const normalizedDepartment =
      isBiznestMeeting && department && department !== "na" ? department : null;

    if (
      normalizedDepartment &&
      !mongoose.Types.ObjectId.isValid(normalizedDepartment)
    ) {
      return res
        .status(400)
        .json({ message: "Invalid department ID provided" });
    }

    if (toMeetCompany && !mongoose.Types.ObjectId.isValid(toMeetCompany)) {
      return res
        .status(400)
        .json({ message: "Invalid company ID for meeting target" });
    }

    if (toMeet && !mongoose.Types.ObjectId.isValid(toMeet)) {
      return res.status(400).json({ message: "Invalid person ID provided" });
    }

    if (clientToMeet && !mongoose.Types.ObjectId.isValid(clientToMeet)) {
      return res
        .status(400)
        .json({ message: "Invalid client member ID provided" });
    }

    const visitor = await Visitor.findOne({
      _id: visitorId,
      company,
      visitorFlag: { $ne: "Client" },
    });

    if (!visitor) {
      return res.status(404).json({ message: "Internal visitor not found" });
    }

    if (building) {
      const buildingExists = await Building.findOne({ _id: building, company })
        .select("_id")
        .lean();

      if (!buildingExists) {
        return res.status(400).json({ message: "Building not found" });
      }
    }

    if (unit) {
      const unitExists = await Unit.findOne({ _id: unit, company })
        .select("_id")
        .lean();
      if (!unitExists) {
        return res.status(400).json({ message: "Unit not found" });
      }
    }

    if (normalizedDepartment) {
      const departmentExists = await Department.findById(normalizedDepartment)
        .select("_id")
        .lean();
      if (!departmentExists) {
        return res.status(400).json({ message: "Department not found" });
      }
    }

    if (toMeet) {
      const foundUser = await UserData.findById(toMeet).select("_id").lean();
      if (!foundUser) {
        return res.status(400).json({ message: "Person not found" });
      }
    }

    if (clientToMeet) {
      const foundClientMember = await CoworkingMember.findById(clientToMeet)
        .select("_id")
        .lean();
      if (!foundClientMember) {
        return res.status(400).json({ message: "Client member not found" });
      }
    }

    const checkInDate = new Date(checkIn);
    if (Number.isNaN(checkInDate.getTime())) {
      return res.status(400).json({ message: "Invalid checkIn provided" });
    }

    let checkOutDate = null;

    if (checkOut) {
      checkOutDate = new Date(checkOut);
      if (Number.isNaN(checkOutDate.getTime())) {
        return res.status(400).json({ message: "Invalid checkOut provided" });
      }
      if (checkOutDate < checkInDate) {
        return res
          .status(400)
          .json({ message: "Check-out time cannot be before check-in time" });
      }
    }

    const openVisit =
      (await findOpenVisit(visitor._id, company)) ||
      (visitor.checkIn && !visitor.checkOut
        ? {
            visitorType: visitor.visitorType,
            checkIn: visitor.checkIn,
            checkOut: visitor.checkOut,
          }
        : null);
    if (openVisit) {
      return res.status(409).json({
        message: `This visitor already has an unchecked-out visit from ${formatVisitTime(openVisit.checkIn)}. Check out that visit before creating another one.`,
        conflict: {
          visitId: openVisit._id || null,
          checkIn: openVisit.checkIn,
          visitorType: openVisit.visitorType,
          visitorCategory: "internal",
          requiresCheckout: true,
        },
      });
    }

    const { start: visitDayStart, end: visitDayEnd } =
      getISTDayBounds(checkInDate);
    const requestedEnd = checkOutDate || visitDayEnd;
    const duplicateVisit = await ExternalVisits.findOne({
      visitorId: visitor._id,
      company,
      ...activeVisitFilter,
      checkIn: { $gte: visitDayStart, $lte: visitDayEnd, $lt: requestedEnd },
      $or: [{ checkOut: null }, { checkOut: { $gt: checkInDate } }],
      toMeetCompany: toMeetCompany || null,
      toMeet: toMeet || null,
      clientToMeet: clientToMeet || null,
    })
      .select("_id visitorType checkIn checkOut")
      .lean();

    if (duplicateVisit) {
      return res.status(409).json({
        message: `A visit for the same visitor, meeting target, and overlapping time already exists (${formatVisitTime(duplicateVisit.checkIn)} to ${formatVisitTime(duplicateVisit.checkOut)}).`,
      });
    }

    visitor.visitorType = visitorType;
    visitor.purposeOfVisit = purposeOfVisit;
    visitor.building = building || null;
    visitor.unit = unit || null;
    visitor.visitorCompany = visitorCompany || "";
    visitor.department = normalizedDepartment;
    visitor.toMeetCompany = toMeetCompany || null;
    visitor.toMeet = toMeet || null;
    visitor.clientToMeet = clientToMeet || null;
    visitor.dateOfVisit = checkInDate;
    visitor.checkIn = checkInDate;
    visitor.checkOut = checkOutDate;
    visitor.checkedInBy = user || null;
    visitor.checkedOutBy = checkOutDate ? user || null : null;

    const externalVisit = await ExternalVisits.create({
      visitorId: visitor._id,
      company: visitor.company,
      legacyVisitorEntryId: visitor._id,
      visitorType: visitor.visitorType,
      dateOfVisit: visitor.dateOfVisit,
      checkIn: visitor.checkIn,
      checkOut: visitor.checkOut,
      checkedInBy: visitor.checkedInBy || user || null,
      checkedOutBy: visitor.checkOut
        ? visitor.checkedOutBy || user || null
        : null,
      amount: visitor.amount || 0,
      discount: visitor.discount || 0,
      gstAmount: visitor.gstAmount || 0,
      totalAmount: visitor.totalAmount || 0,
      paymentStatus: Boolean(visitor.paymentStatus),
      paymentMode: visitor.paymentMode || null,
      paymentProof: visitor.paymentProof || null,
      unit: visitor.unit || null,
      purposeOfVisit: visitor.purposeOfVisit || "",
      toMeetCompany: visitor.toMeetCompany || null,
      department: visitor.department || null,
      visitorRoles: visitor.visitorRoles || ["Visitor"],
      visitorFlag: visitor.visitorFlag || "Visitor",
      toMeet: visitor.toMeet || null,
      clientToMeet: visitor.clientToMeet || null,
      visitorCompany: visitor.visitorCompany || "",
      notes: `Repeated internal visitor entry by ${user || "system"}`,
    });

    await visitor.save();

    await createLog({
      path: logPath,
      action: logAction,
      remarks: "Internal visitor repeated successfully",
      status: "Success",
      user,
      ip,
      company,
      sourceKey: logSourceKey,
      sourceId: visitor._id,
      changes: {
        visitorType,
        purposeOfVisit,
        building: building || null,
        unit: unit || null,
        visitorCompany: visitorCompany || "",
        department: visitor.department,
        toMeetCompany: toMeetCompany || null,
        toMeet: toMeet || null,
        clientToMeet: clientToMeet || null,
        dateOfVisit: visitor.dateOfVisit,
        checkIn: visitor.checkIn,
        checkOut: visitor.checkOut,
      },
    });

    return res.status(200).json({
      message: "Repeat visitor updated successfully",
      visitor,
      externalVisit,
    });
  } catch (error) {
    next(
      error instanceof CustomError
        ? error
        : new CustomError(error.message, logPath, logAction, logSourceKey, 500),
    );
  }
};

const bulkInsertExternalClients = async (req, res, next) => {
  try {
    const file = req.file;
    const company = req.company;

    if (!file) {
      return res.status(400).json({ message: "Please provide a CSV file" });
    }

    // 🔹 Fetch Buildings (Only 2 valid ones)
    const buildings = await Building.find({
      company,
      buildingName: { $in: ["Sunteck Kanaka", "Dempo Trade Centre"] },
    }).lean();

    if (!buildings.length) {
      return res.status(400).json({ message: "Buildings not found" });
    }

    const buildingMap = new Map(buildings.map((b) => [b.buildingName, b._id]));

    const stream = Readable.from(file.buffer.toString("utf-8").trim());

    let visitors = [];
    let skipped = [];

    stream
      .pipe(csvParser())
      .on("data", (row) => {
        const {
          firstName,
          lastName,
          email,
          gender,
          phoneNumber,
          panNumber,
          gstNumber,
          dateOfVisit,
          registeredClientCompany,
          brandName,
          buildingName, // if you later add column
        } = row;

        if (!firstName) {
          skipped.push({
            firstName,
            lastName,
            reason: "Missing required fields",
          });
          return;
        }

        // 🔹 Default building logic (since CSV doesn't have building column)
        // You can customize this logic however you want
        const resolvedBuildingName =
          buildingName && buildingMap.has(buildingName)
            ? buildingName
            : "Sunteck Kanaka"; // fallback

        const buildingId = buildingMap.get(resolvedBuildingName);

        if (!buildingId) {
          skipped.push({
            firstName,
            lastName,
            reason: "Invalid building",
          });
          return;
        }

        const parsedDate = new Date(dateOfVisit);

        if (isNaN(parsedDate)) {
          skipped.push({
            firstName,
            lastName,
            reason: "Invalid dateOfVisit format",
          });
          return;
        }

        visitors.push({
          firstName: firstName.trim(),
          lastName: lastName.trim(),
          email: email?.trim(),
          gender,
          phoneNumber: phoneNumber.toString(),
          panNumber,
          gstNumber,
          dateOfVisit: parsedDate,
          registeredClientCompany,
          brandName,
          visitorFlag: "Client",
          visitorRoles: ["Visitor", "Client"],
          visitorType: "Meeting",
          building: buildingId,
          company,
        });
      })

      .on("end", async () => {
        try {
          if (!visitors.length) {
            return res.status(400).json({
              message: "No valid visitors found",
              skipped,
            });
          }

          // 1️⃣ Remove CSV duplicates
          const uniqueMap = new Map();
          const csvDuplicates = [];

          visitors.forEach((visitor) => {
            const key = `${visitor.phoneNumber}_${visitor.dateOfVisit.toISOString()}`;

            if (!uniqueMap.has(key)) {
              uniqueMap.set(key, visitor);
            } else {
              csvDuplicates.push({
                phoneNumber: visitor.phoneNumber,
                dateOfVisit: visitor.dateOfVisit,
                reason: "Duplicate in CSV",
              });
            }
          });

          const uniqueVisitors = Array.from(uniqueMap.values());

          // 2️⃣ Check existing DB duplicates
          const existingVisitors = await Visitor.find({
            company,
            phoneNumber: { $in: uniqueVisitors.map((v) => v.phoneNumber) },
            visitorFlag: "Client",
            visitorType: "Meeting",
          })
            .select("phoneNumber dateOfVisit")
            .lean();

          const existingSet = new Set(
            existingVisitors.map(
              (v) =>
                `${v.phoneNumber}_${new Date(v.dateOfVisit).toISOString()}`,
            ),
          );

          const dbDuplicates = [];

          const finalVisitors = uniqueVisitors.filter((visitor) => {
            const key = `${visitor.phoneNumber}_${visitor.dateOfVisit.toISOString()}`;

            if (existingSet.has(key)) {
              dbDuplicates.push({
                phoneNumber: visitor.phoneNumber,
                dateOfVisit: visitor.dateOfVisit,
                reason: "Already exists in database",
              });
              return false;
            }

            return true;
          });

          if (finalVisitors.length > 0) {
            await Visitor.insertMany(finalVisitors);
          }

          return res.status(201).json({
            message: `${finalVisitors.length} external clients inserted successfully`,
            insertedCount: finalVisitors.length,
            skippedCount:
              skipped.length + csvDuplicates.length + dbDuplicates.length,
            missingFieldSkipped: skipped,
            csvDuplicates,
            dbDuplicates,
          });
        } catch (err) {
          next(err);
        }
      })

      .on("error", (err) => {
        next(err);
      });
  } catch (error) {
    next(error);
  }
};

const rebookClient = async (req, res, next) => {
  const logPath = "visitors/VisitorLog";
  const logAction = "Repeat External Company Client Visit";
  const logSourceKey = "visitor";
  const { user, company } = req;

  try {
    const { externalVisitId } = req.params;
    const { purposeOfVisit, checkInTime, checkOutTime, unit, building } =
      req.body;

    if (!mongoose.Types.ObjectId.isValid(externalVisitId)) {
      return res.status(400).json({ message: "Invalid visitor id provided" });
    }

    if (unit && !mongoose.Types.ObjectId.isValid(unit)) {
      return res.status(400).json({ message: "Invalid unit id provided" });
    }

    if (building && !mongoose.Types.ObjectId.isValid(building)) {
      return res.status(400).json({ message: "Invalid building id provided" });
    }

    const buildingExists = building
      ? await Building.findOne({ _id: building, company }).select("_id").lean()
      : null;

    if (building && !buildingExists) {
      return res.status(400).json({ message: "Building not found" });
    }

    const unitExists = await Unit.findOne({ _id: unit, company });

    if (unit && !unitExists) {
      return res.status(400).json({ message: "Unit not found" });
    }

    if (!purposeOfVisit || !checkInTime) {
      return res.status(400).json({
        message: "purposeOfVisit and checkInTime are required",
      });
    }

    const normalizedPurpose = purposeOfVisit.trim().toLowerCase();
    const visitorTypeMap = {
      "full day pass": "Full-Day Pass",
      "half day pass": "Half-Day Pass",
    };
    const normalizedVisitorType = visitorTypeMap[normalizedPurpose];

    if (!normalizedVisitorType) {
      return res.status(400).json({
        message: "purposeOfVisit must be either Full Day Pass or Half Day Pass",
      });
    }

    const sourceVisitor = await Visitor.findOne({
      _id: externalVisitId,
      company,
      visitorFlag: "Client",
    }).lean();

    if (!sourceVisitor) {
      return res.status(404).json({ message: "Visitor not found" });
    }

    const checkIn = new Date(checkInTime);
    const hasCheckOutTime = !!checkOutTime;
    const checkOut = hasCheckOutTime ? new Date(checkOutTime) : null;

    if (Number.isNaN(checkIn.getTime())) {
      return res.status(400).json({ message: "Invalid checkInTime provided" });
    }

    if (hasCheckOutTime && Number.isNaN(checkOut.getTime())) {
      return res.status(400).json({ message: "Invalid checkOutTime provided" });
    }

    if (hasCheckOutTime && checkOut < checkIn) {
      return res.status(400).json({
        message: "checkOutTime cannot be before checkInTime",
      });
    }

    const openVisit =
      (await findOpenVisit(sourceVisitor._id, company)) ||
      (sourceVisitor.checkIn && !sourceVisitor.checkOut
        ? {
            visitorType: sourceVisitor.visitorType,
            checkIn: sourceVisitor.checkIn,
            checkOut: sourceVisitor.checkOut,
          }
        : null);
    if (openVisit) {
      return res.status(409).json({
        message: `This visitor already has an unchecked-out visit from ${formatVisitTime(openVisit.checkIn)}. Check out that visit before creating another one.`,
        conflict: {
          visitId: openVisit._id || null,
          checkIn: openVisit.checkIn,
          visitorType: openVisit.visitorType,
          visitorCategory: "client",
          requiresCheckout: true,
        },
      });
    }

    const { start: visitDayStart, end: visitDayEnd } = getISTDayBounds(checkIn);
    const dayPassFilter = {
      visitorId: sourceVisitor._id,
      company,
      visitorType: { $in: ["Full-Day Pass", "Half-Day Pass"] },
      checkIn: { $gte: visitDayStart, $lte: visitDayEnd },
      ...activeVisitFilter,
    };

    let conflictingDayPassVisit;
    if (normalizedVisitorType === "Full-Day Pass") {
      conflictingDayPassVisit = await ExternalVisits.findOne(dayPassFilter)
        .select("_id visitorType checkIn checkOut")
        .lean();
    } else {
      const requestedEnd = checkOut || visitDayEnd;
      conflictingDayPassVisit = await ExternalVisits.findOne({
        ...dayPassFilter,
        $or: [
          { visitorType: "Full-Day Pass" },
          {
            visitorType: "Half-Day Pass",
            checkIn: {
              $gte: visitDayStart,
              $lte: visitDayEnd,
              $lt: requestedEnd,
            },
            checkOut: { $gt: checkIn },
          },
        ],
      })
        .select("_id visitorType checkIn checkOut")
        .lean();
    }

    if (conflictingDayPassVisit) {
      const conflictReason =
        normalizedVisitorType === "Full-Day Pass"
          ? "A day pass already exists for this visitor on the selected date."
          : "A full-day or overlapping half-day pass already exists for this visitor.";

      return res.status(409).json({
        message: `${conflictReason} Existing ${conflictingDayPassVisit.visitorType}: ${formatVisitTime(conflictingDayPassVisit.checkIn)} to ${formatVisitTime(conflictingDayPassVisit.checkOut)}.`,
      });
    }

    let fullDayPassAmount = 850;
    if (sourceVisitor.building) {
      const sourceBuilding = await Building.findOne({
        _id: sourceVisitor.building,
        company,
      })
        .select("buildingName")
        .lean();
      if (sourceBuilding?.buildingName === "Dempo Trade Centre") {
        fullDayPassAmount = 750;
      }
    }
    const amount =
      normalizedVisitorType === "Full-Day Pass"
        ? fullDayPassAmount || 850
        : normalizedVisitorType === "Half-Day Pass"
          ? 500
          : 0;
    const gstAmount = Number((amount * 0.18).toFixed(2));
    const totalAmount = Number((amount + gstAmount).toFixed(2));

    const externalVisit = await ExternalVisits.create({
      visitorId: sourceVisitor._id,
      company: sourceVisitor.company,
      visitorType: normalizedVisitorType,
      dateOfVisit: checkIn,
      purposeOfVisit,
      building: building || sourceVisitor.building || null,
      unit: unit || null,
      checkIn,
      checkOut,
      checkedInBy: user || null,
      checkedOutBy: checkOut ? user || null : null,
      amount,
      gstAmount,
      totalAmount,
      paymentStatus: false,
      paymentMode: null,
      notes: `Repeated client visit created from visitor ${sourceVisitor._id}`,
    });

    await Visitor.findByIdAndUpdate(sourceVisitor._id, {
      $set: {
        visitorType: normalizedVisitorType,
        visitorFlag: "Client",
        purposeOfVisit,
        building: building || null,
        unit: unit || null,
        dateOfVisit: checkIn,
        checkIn,
        checkOut,
        checkedInBy: user || null,
        checkedOutBy: checkOut ? user || null : null,
        amount,
        gstAmount,
        totalAmount,
        paymentStatus: false,
        paymentMode: null,
      },
    });

    return res.status(201).json({
      message: "Repeat client visit created successfully",
      externalVisit,
    });
  } catch (error) {
    next(
      error instanceof CustomError
        ? error
        : new CustomError(error.message, logPath, logAction, logSourceKey, 500),
    );
  }
};

const convertVisitorToClient = async (req, res, next) => {
  const logPath = "visitors/VisitorLog";
  const logAction = "Convert Visitor To Client";
  const logSourceKey = "visitor";
  const { user, company } = req;

  try {
    const { visitorId } = req.params;
    const gstFile = req.files?.gstFile?.[0];
    const panFile = req.files?.panFile?.[0];
    const otherFile = req.files?.otherFile?.[0];
    const {
      purposeOfVisit,
      registeredClientCompany,
      brandName,
      gstNumber,
      panNumber,
      idProof,
      sector,
      city,
      state,
      unit,
      checkInTime,
      checkOutTime,
      email,
      phoneNumber,
      visitorCompany,
      building,
    } = req.body;

    const allowedMimeTypes = [
      "application/pdf",
      "application/msword",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    ];

    if (!mongoose.Types.ObjectId.isValid(visitorId)) {
      return res.status(400).json({ message: "Invalid visitor id provided" });
    }

    if (unit && !mongoose.Types.ObjectId.isValid(unit)) {
      return res.status(400).json({ message: "Invalid unit id provided" });
    }

    const visitor = await Visitor.findOne({ _id: visitorId, company });

    if (!visitor) {
      return res.status(404).json({ message: "Visitor not found" });
    }
    if (building && mongoose.Types.ObjectId.isValid(building)) {
      visitor.building = building;
    }

    if (unit) {
      const unitExists = await Unit.findOne({ _id: unit, company })
        .select("_id")
        .lean();
      if (!unitExists) {
        return res.status(400).json({ message: "Unit not found" });
      }
      visitor.unit = unit;
    }

    const normalizedPurpose = (purposeOfVisit || "").trim().toLowerCase();
    const visitorTypeMap = {
      "full day pass": "Full-Day Pass",
      "half day pass": "Half-Day Pass",
      meeting: "Meeting",
    };
    const mappedVisitorType = visitorTypeMap[normalizedPurpose] || "Meeting";

    const resolvedCheckIn = checkInTime ? new Date(checkInTime) : new Date();
    const resolvedCheckOut = checkOutTime ? new Date(checkOutTime) : null;

    if (Number.isNaN(resolvedCheckIn.getTime())) {
      return res.status(400).json({ message: "Invalid checkInTime provided" });
    }

    if (resolvedCheckOut && Number.isNaN(resolvedCheckOut.getTime())) {
      return res.status(400).json({ message: "Invalid checkOutTime provided" });
    }

    if (resolvedCheckOut && resolvedCheckOut < resolvedCheckIn) {
      return res.status(400).json({
        message: "checkOutTime cannot be before checkInTime",
      });
    }

    let parsedIdProof = idProof;
    if (typeof idProof === "string") {
      try {
        parsedIdProof = JSON.parse(idProof);
      } catch (error) {
        return res.status(400).json({ message: "Invalid idProof format" });
      }
    }

    const resolvedEmail = email || visitor.email;
    const resolvedPhoneNumber = phoneNumber || visitor.phoneNumber;
    const resolvedGstNumber = gstNumber || visitor.gstNumber;
    const resolvedPanNumber = panNumber || visitor.panNumber;

    if (!resolvedEmail || !resolvedGstNumber || !resolvedPanNumber) {
      return res.status(400).json({
        message:
          "email, gstNumber and panNumber are required to convert visitor to client",
      });
    }

    const finalIdProof = parsedIdProof || visitor.idProof;
    if (!finalIdProof?.idType || !finalIdProof?.idNumber) {
      return res.status(400).json({
        message: "Valid idProof is required to convert visitor to client",
      });
    }

    let fullDayPassAmount = 750;
    if (visitor.building) {
      const foundBuilding = await Building.findOne({
        _id: visitor.building,
        company,
      })
        .select("buildingName")
        .lean();
      fullDayPassAmount =
        foundBuilding?.buildingName === "Sunteck Kanaka" ? 850 : 750;
    }

    const amount =
      mappedVisitorType === "Full-Day Pass"
        ? fullDayPassAmount
        : mappedVisitorType === "Half-Day Pass"
          ? 500
          : 0;
    const gstAmount = Number((amount * 0.18).toFixed(2));
    const totalAmount = Number((amount + gstAmount).toFixed(2));

    visitor.email = resolvedEmail;
    visitor.phoneNumber = resolvedPhoneNumber;
    visitor.gstNumber = resolvedGstNumber;
    visitor.panNumber = resolvedPanNumber;
    visitor.idProof = {
      idType: finalIdProof.idType,
      idNumber: finalIdProof.idNumber,
    };
    visitor.visitorFlag = "Client";
    visitor.visitorType = mappedVisitorType;
    visitor.purposeOfVisit =
      purposeOfVisit || visitor.purposeOfVisit || "Meeting";
    visitor.registeredClientCompany =
      registeredClientCompany || visitor.registeredClientCompany;
    visitor.brandName = brandName || visitor.brandName;
    visitor.sector = sector || visitor.sector;
    visitor.city = city || visitor.city;
    visitor.state = state || visitor.state;
    visitor.visitorCompany = visitorCompany || visitor.visitorCompany;
    visitor.checkIn = resolvedCheckIn;
    visitor.checkOut = resolvedCheckOut;
    visitor.checkedInBy = user || visitor.checkedInBy;
    visitor.checkedOutBy = resolvedCheckOut
      ? user || visitor.checkedOutBy
      : null;
    visitor.dateOfVisit = resolvedCheckIn;
    visitor.amount = amount;
    visitor.gstAmount = gstAmount;
    visitor.totalAmount = totalAmount;
    visitor.paymentStatus = false;

    const companyData = await Company.findById(company).lean();
    const fileFields = [
      { file: gstFile, field: "gstFile" },
      { file: panFile, field: "panFile" },
      { file: otherFile, field: "otherFile" },
    ];

    for (const { file, field } of fileFields) {
      if (!file) continue;

      if (!allowedMimeTypes.includes(file.mimetype)) {
        return res.status(400).json({
          message: `Invalid ${field} file type`,
        });
      }

      let processedBuffer = file.buffer;
      const originalFilename = file.originalname;

      if (file.mimetype === "application/pdf") {
        const pdfDoc = await PDFDocument.load(file.buffer);
        pdfDoc.setTitle(originalFilename.split(".")[0] || "Untitled");
        processedBuffer = await pdfDoc.save();
      }

      const uploadRes = await handleDocumentUpload(
        processedBuffer,
        `${companyData?.companyName || "company"}/visitors/clients/${field}`,
        originalFilename,
      );

      if (!uploadRes.public_id) {
        return res.status(500).json({
          message: `Failed to upload ${field}`,
        });
      }

      visitor[field] = {
        link: uploadRes.secure_url,
        id: uploadRes.public_id,
      };
    }

    const existingRoles = Array.isArray(visitor.visitorRoles)
      ? visitor.visitorRoles
      : [];
    visitor.visitorRoles = Array.from(new Set([...existingRoles, "Client"]));
    if (visitor.visitorRoles.length === 0) {
      visitor.visitorRoles = ["Client"];
    }

    await visitor.save();

    const externalVisit = await ExternalVisits.create({
      visitorId: visitor._id,
      company: visitor.company,
      legacyVisitorEntryId: visitor._id,
      visitorType: visitor.visitorType,
      dateOfVisit: visitor.dateOfVisit || resolvedCheckIn,
      checkIn: resolvedCheckIn,
      checkOut: resolvedCheckOut,
      checkedInBy: visitor.checkedInBy || user || null,
      checkedOutBy: resolvedCheckOut
        ? visitor.checkedOutBy || user || null
        : null,
      amount: visitor.amount,
      discount: visitor.discount,
      gstAmount: visitor.gstAmount,
      totalAmount: visitor.totalAmount,
      paymentStatus: visitor.paymentStatus,
      paymentMode: visitor.paymentMode,
      paymentProof: visitor.paymentProof,
      unit: visitor.unit || null,
      notes: `Converted from visitor to client by ${user || "system"}`,
    });

    return res.status(200).json({
      message: "Visitor converted to client successfully",
      visitor,
      externalVisit,
    });
  } catch (error) {
    next(
      error instanceof CustomError
        ? error
        : new CustomError(error.message, logPath, logAction, logSourceKey, 500),
    );
  }
};

const updateDayPassVisitPayment = async (req, res, next) => {
  const logPath = "visitors/VisitorLog";
  const logAction = "External Visit Payment";
  const logSourceKey = "visitor";

  try {
    const { externalVisitId } = req.params;
    const { paymentMode, paymentStatus, discount, amount } = req.body;
    const paymentProofFile = req.file;
    const { company } = req;

    if (!mongoose.Types.ObjectId.isValid(externalVisitId)) {
      return res
        .status(400)
        .json({ message: "Invalid external visit Id provided" });
    }

    if (!paymentMode || !paymentStatus || !amount) {
      return res.status(400).json({ message: "Missing required fields" });
    }

    const externalVisit = await ExternalVisits.findById(externalVisitId);

    if (!externalVisit) {
      return res.status(404).json({ message: "External visit not found" });
    }

    const visitor = await Visitor.findById(externalVisit.visitorId);
    if (!visitor) {
      return res.status(404).json({ message: "Associated visitor not found" });
    }

    const allowedMimeTypes = [
      "image/jpeg",
      "image/png",
      "image/jpg",
      "image/webp",
    ];

    if (paymentProofFile) {
      if (!allowedMimeTypes.includes(paymentProofFile.mimetype)) {
        throw new CustomError(
          "Invalid image format for payment proof",
          logPath,
          logAction,
          logSourceKey,
        );
      }

      const companyData = await Company.findById(company).lean();

      const uploadResponse = await handleDocumentUpload(
        paymentProofFile.buffer,
        `${companyData.companyName}/visitors/${externalVisit.visitorId}/payment-proof`,
        paymentProofFile.originalname,
      );

      if (!uploadResponse.public_id) {
        throw new CustomError(
          "Failed to upload payment proof",
          logPath,
          logAction,
          logSourceKey,
        );
      }

      externalVisit.paymentProof = {
        url: uploadResponse.secure_url,
        id: uploadResponse.public_id,
      };
    }

    const baseAmount = Number(amount);
    const discountValue = Number(discount ?? 0);

    if (discountValue > baseAmount) {
      return res.status(400).json({ message: "Discount cannot exceed amount" });
    }

    const taxableAmount = baseAmount - discountValue;
    const gstAmount = Number((taxableAmount * 0.18).toFixed(2));
    const finalAmount = Number((taxableAmount + gstAmount).toFixed(2));

    visitor.amount = baseAmount;
    visitor.discount = discountValue;
    visitor.gstAmount = gstAmount;
    visitor.totalAmount = finalAmount;
    visitor.paymentMode = paymentMode;
    visitor.paymentStatus = paymentStatus === "Paid";
    visitor.paymentVerification = "Pending";
    await visitor.save();

    externalVisit.amount = baseAmount;
    externalVisit.totalAmount = finalAmount;
    externalVisit.discount = discountValue;
    externalVisit.gstAmount = gstAmount;
    externalVisit.paymentMode = paymentMode;
    externalVisit.paymentStatus = paymentStatus === "Paid";
    externalVisit.paymentVerification = "Pending";

    await externalVisit.save();

    return res.status(200).json({
      message: "External visit payment updated successfully",
      externalVisit,
    });
  } catch (error) {
    next(
      error instanceof CustomError
        ? error
        : new CustomError(error.message, logPath, logAction, logSourceKey, 500),
    );
  }
};

const updateDayPassPaymentVerification = async (req, res, next) => {
  const logPath = "visitors/VisitorLog";
  const logAction = "External Visit Payment Verification";
  const logSourceKey = "visitor";

  try {
    const { externalVisitId, visitorId, status } = req.body;

    if (!status || !externalVisitId || !visitorId) {
      return res.status(400).json({ message: "All fields are required" });
    }

    //const allowedStatuses = ["Pending", "Under Review", "Verified"];
    const allowedStatuses = [
      "Pending",
      "Under Review",
      "Verified",
      "Completed",
    ];
    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({ message: "Invalid status provided" });
    }

    if (visitorId && !mongoose.Types.ObjectId.isValid(visitorId)) {
      return res.status(400).json({ message: "Invalid visitor Id provided" });
    }

    if (externalVisitId && !mongoose.Types.ObjectId.isValid(externalVisitId)) {
      return res
        .status(400)
        .json({ message: "Invalid external visit Id provided" });
    }

    const visitor = await Visitor.findById(visitorId);
    const externalVisit = await ExternalVisits.findById(externalVisitId);

    // if (
    //   !externalVisit &&
    //   visitorId &&
    //   mongoose.Types.ObjectId.isValid(visitorId)
    // ) {
    //   externalVisit = await ExternalVisits.findOne({ visitorId }).sort({
    //     checkIn: -1,
    //   });
    // }

    if (!visitor) {
      return res.status(404).json({ message: "Visitor not found" });
    }
    if (!externalVisit) {
      return res.status(404).json({ message: "External visit not found" });
    }

    if (!externalVisit.paymentStatus) {
      return res
        .status(400)
        .json({ message: "Cannot verify unpaid day pass payment" });
    }

    visitor.paymentVerification = status;
    externalVisit.paymentVerification = status;
    await visitor.save();
    await externalVisit.save();

    return res.status(200).json({
      message:
        status === "Completed"
          ? "Verification completed. Please upload the invoice in Billing"
          : status === "Verified"
            ? "Payment verified"
            : status === "Under Review"
              ? "Payment moved to review"
              : "Payment status updated",
      // status === "Verified"
      //   ? "Payment verified"
      //   : status === "Under Review"
      //     ? "Payment moved to review"
      //     : "Payment status updated",
      externalVisit,
    });
  } catch (error) {
    next(
      error instanceof CustomError
        ? error
        : new CustomError(error.message, logPath, logAction, logSourceKey, 500),
    );
  }
};

module.exports = {
  fetchVisitors,
  getDayPassBookingCounts,
  fetchVisitorHistory,
  checkExistingVisitor,
  addVisitor,
  updateVisitor,
  Convettoclient,
  updateVisitorPayment,
  fetchExternalCompanies,
  updateExternalCompany,
  fetchTeamMembers,
  bulkInsertExternalClients,
  rebookClient,
  convertVisitorToClient,
  repeatInternalVisitor,
  updateDayPassVisitPayment,
  updateDayPassPaymentVerification,
};
