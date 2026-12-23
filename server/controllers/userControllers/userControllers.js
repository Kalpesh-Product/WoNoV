const { buildBulkPayroll, parseImportDate } = require("../../utils/bulkUserPayroll");
const Company = require("../../models/hr/Company");
const UserData = require("../../models/hr/UserData");
const bcrypt = require("bcryptjs");
const User = require("../../models/hr/UserData");
const Role = require("../../models/roles/Roles");
const { mongoose } = require("mongoose");
const Department = require("../../models/Departments");
const { createLog } = require("../../utils/moduleLogs");
const csvParser = require("csv-parser");
const yup = require("yup");
const { Readable } = require("stream");
const { formatDate } = require("../../utils/formatDateTime");
const CustomError = require("../../utils/customErrorlogs");
const { handleFileUpload, handleFileDelete } = require("../../config/s3Config");
const sharp = require("sharp");
const Agreements = require("../../models/hr/Agreements");
const TestUserData = require("../../models/hr/TestUserData");
const TestAgreements = require("../../models/hr/TestAgreements");
const { fetchUsersReportService } = require("../../services/reports/employees");
const Permission = require('../../models/Permissions');
const { getDefaultDepartmentAdminPermissions } = require('../../utils/defaultDepartmentAdminPermissions');

const isValidHttpUrl = (value) => {
  try {
    const parsedUrl = new URL(String(value).trim());
    return ["http:", "https:"].includes(parsedUrl.protocol);
  } catch (error) {
    return false;
  }
};

const buildPolicyAgreements = ({
  policies,
  userId,
  logPath,
  logAction,
  logSourceKey,
}) => {
  if (!policies || typeof policies !== "object") return [];

  const policyAgreements = [
    { name: "Work Schedule Policy", value: policies.workSchedulePolicy },
    { name: "Leave Policy", value: policies.leavePolicy },
    { name: "Holiday Policy", value: policies.holidayPolicy },
  ];

  return policyAgreements
    .filter(
      ({ value }) =>
        value !== undefined && value !== null && String(value).trim() !== "",
    )
    .map(({ name, value }) => {
      const stringValue = String(value).trim();
      const isHttpUrl = isValidHttpUrl(stringValue);

      // if (
      //   (name === "Leave Policy" || name === "Holiday Policy") &&
      //   !isHttpUrl
      // ) {
      //   throw new CustomError(
      //     `${name} link is invalid. Please provide a valid http/https URL`,
      //     logPath,
      //     logAction,
      //     logSourceKey,
      //   );
      // }

      return {
        name,
        user: userId,
        url: isHttpUrl ? stringValue : undefined,
        type: !isHttpUrl ? stringValue : undefined,
        // type:
        //   name === "Work Schedule Policy" && !isHttpUrl
        //     ? stringValue
        //     : undefined,
        isActive: true,
        isDeleted: false,
      };
    });
};

const createUser = async (req, res, next) => {
  const logPath = "hr/HrLog";
  const logAction = "Create User";
  const logSourceKey = "user";
  const { user } = req;
  const company = req.company;
  const ip = req.ip;

  try {
    const {
      empId,
      firstName,
      middleName,
      lastName,
      gender,
      dateOfBirth,
      phone,
      email,
      role,
      departments,
      employeeType,
      designation,
      jobTitle,
      jobDescription,
      startDate,
      workLocation,
      reportsTo,
      shift,
      policies,
      attendanceSource,
      homeAddress,
      bankInformation,
      panAadhaarDetails,
      payrollInformation,
      salaryPackage,
      internshipIsUnpaid,
      familyInformation,
    } = req.body;

    const companyId = req.company;

    const ifscRegex = /^[A-Z]{4}0[A-Z0-9]{6}$/i;
    const panRegex = /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/i;
    const aadhaarRegex = /^[0-9]{12}$/;
    const accountNumberRegex = /^[0-9]{9,18}$/;
    const pfUANRegex = /^[0-9]{12}$/;
    const pfAccountNumberRegex = /^[A-Z0-9\/-]{10,25}$/i;
    const esiAccountNumberRegex = /^[0-9]{10,17}$/;

    const validationSchema = yup.object({
      // ── Core required fields (still required in schema) ──────────────────
      empId: yup.string().trim().required("empId is required"),
      firstName: yup.string().trim().required("firstName is required"),
      lastName: yup.string().trim().required("lastName is required"),
      gender: yup
        .string()
        .trim()
        .oneOf(
          ["Male", "Female", "Other"],
          "gender must be Male, Female, or Other",
        )
        .required("gender is required"),
      dateOfBirth: yup.mixed().required("dateOfBirth is required"),
      phone: yup
        .string()
        .trim()
        .matches(/^[0-9]{10}$/, "phone must be a valid 10-digit number")
        .required("phone is required"),
      email: yup.string().trim().email().required("email is required"),
      role: yup
        .mixed()
        .optional()
        .test((value) => {
          if (!value) return true; // allow undefined/missing
          if (Array.isArray(value)) return value.length > 0;
          return Boolean(value);
        }),
      departments: yup.array().of(yup.string().required()),
      employeeType: yup.mixed().test((value) => {
        if (!value) return true;
        if (typeof value === "string") return value.trim() !== "";
        if (typeof value === "object") {
          return typeof value.name === "string" && value.name.trim() !== "";
        }
        return false;
      }),
      // reportsTo: yup.string().trim().required("reportsTo is required"),
      // attendanceSource: yup
      //   .string()
      //   .trim()
      //   .required("attendanceSource is required"),

      // ── Optional in updated schema ────────────────────────────────────────
      middleName: yup.string().trim().optional(),
      designation: yup.string().trim().optional(),
      jobTitle: yup.string().trim().optional(),
      jobDescription: yup.string().trim().optional(),
      startDate: yup.mixed().optional(),
      workLocation: yup.string().trim().optional(),
      shift: yup.string().trim().optional(),

      // ── Policies (optional object) ────────────────────────────────────────
      policies: yup
        .object({
          workSchedulePolicy: yup.string().trim().optional(),
          leavePolicy: yup.string().trim().optional(),
          holidayPolicy: yup.string().trim().optional(),
        })
        .optional(),

      // ── homeAddress (all fields optional) ────────────────────────────────
      homeAddress: yup
        .object({
          addressLine1: yup.string().trim().optional(),
          addressLine2: yup.string().trim().optional(),
          country: yup.string().trim().optional(),
          state: yup.string().trim().optional(),
          city: yup.string().trim().optional(),
          pinCode: yup.string().trim().optional(),
          notes: yup.string().trim().optional(),
        })
        .optional(),

      // ── bankInformation (all fields optional, validate format if present) ─
      bankInformation: yup
        .object({
          bankIFSC: yup
            .string()
            .trim()
            .matches(ifscRegex, "bankIFSC is invalid")
            .optional(),
          bankName: yup.string().trim().optional(),
          branchName: yup.string().trim().optional(),
          nameOnAccount: yup.string().trim().optional(),
          accountNumber: yup
            .string()
            .trim()
            .matches(accountNumberRegex, "accountNumber is invalid")
            .optional(),
        })
        .optional(),

      // ── panAadhaarDetails (all fields optional, validate format if present)
      panAadhaarDetails: yup
        .object({
          aadhaarId: yup
            .string()
            .trim()
            .matches(aadhaarRegex, "aadhaarId is invalid")
            .optional(),
          pan: yup
            .string()
            .trim()
            .matches(panRegex, "pan is invalid")
            .optional(),
          pfAccountNumber: yup
            .string()
            .trim()
            .matches(pfAccountNumberRegex, "pfAccountNumber is invalid")
            .optional(),
          pfUAN: yup
            .string()
            .trim()
            .matches(pfUANRegex, "pfUAN is invalid")
            .optional(),
          esiAccountNumber: yup
            .string()
            .trim()
            .matches(esiAccountNumberRegex, "esiAccountNumber is invalid")
            .optional(),
        })
        .optional(),

      // ── payrollInformation (all fields optional) ──────────────────────────
      payrollInformation: yup
        .object({
          includeInPayroll: yup.mixed().optional(),
          payrollBatch: yup.string().trim().optional(),
          professionTaxExemption: yup.mixed().optional(),
          includePF: yup.mixed().optional(),
          pfContributionRate: yup.string().trim().optional(),
          employeePF: yup.string().trim().optional(),
          employerPf: yup.string().trim().optional(),
          includeEsi: yup.mixed().optional(),
          esiContribution: yup.string().trim().optional(),
          hraType: yup.string().trim().optional(),
          hraPercentage: yup.string().trim().optional(),
          tdsCalculationBasedOn: yup.string().trim().optional(),
          taxPercentage: yup.string().trim().optional(),
          incomeTaxRegime: yup.string().trim().optional(),
        })
        .optional(),

      salaryPackage: yup
        .object({
          amount: yup.number().min(0).optional(),
          grossAnnual: yup.number().min(0).optional(),
          currency: yup.string().trim().optional(),
          payFrequency: yup
            .string()
            .oneOf(["monthly", "weekly", "biweekly", "annual"])
            .optional(),
          allowances: yup.number().min(0).optional(),
          deductions: yup.number().min(0).optional(),
        })
        .optional(),
      internshipIsUnpaid: yup.boolean().optional(),

      // ── familyInformation (all fields optional) ───────────────────────────
      familyInformation: yup
        .object({
          fatherName: yup.string().trim().optional(),
          motherName: yup.string().trim().optional(),
          maritalStatus: yup.string().trim().optional(),
          emergencyPhone: yup.string().trim().optional(),
        })
        .optional(),
    });

    try {
      await validationSchema.validate(req.body, {
        abortEarly: false,
        stripUnknown: true,
      });
    } catch (error) {
      if (error instanceof yup.ValidationError) {
        throw new CustomError(
          `Missing or invalid fields: ${error.errors.join(", ")}`,
          logPath,
          logAction,
          logSourceKey,
        );
      }
      throw error;
    }

    // Validate departments
    if (departments && departments.length > 0) {
      const invalidDepartmentIds = departments.filter(
        (id) => !mongoose.Types.ObjectId.isValid(id),
      );
      if (invalidDepartmentIds.length > 0) {
        throw new CustomError(
          "Invalid department ID provided",
          logPath,
          logAction,
          logSourceKey,
        );
      }

      const departmentExists = await Department.find({
        _id: { $in: departments },
      })
        .lean()
        .exec();
      if (!departmentExists || departmentExists.length === 0) {
        throw new CustomError(
          "Department not found",
          logPath,
          logAction,
          logSourceKey,
        );
      }
    }

    // Check if company exists
    const companyExists = await Company.findOne({ _id: companyId })
      .lean()
      .exec();
    if (!companyExists) {
      throw new CustomError(
        "Company not found",
        logPath,
        logAction,
        logSourceKey,
      );
    }

    // Check if employee ID or email already exists
    const existingUser = await User.findOne({
      $or: [
        { company: company, empId },
        { email },
        { company: company, phone: phone.trim() },
      ],
    }).exec();
    if (existingUser) {
      throw new CustomError(
        "Employee ID, email, or phone number already exists",
        logPath,
        logAction,
        logSourceKey,
      );
    }

    // Check role validity
    if (role && role.length > 0) {
      const roleValue = await Role.findOne({ _id: role }).lean().exec();
      if (!roleValue) {
        throw new CustomError(
          "Invalid role provided",
          logPath,
          logAction,
          logSourceKey,
        );
      }

      // Master Admin check
      if (roleValue.roleID === "ROLE_MASTER_ADMIN") {
        const doesMasterAdminExist = await User.findOne({
          role: { $in: [roleValue._id] },
          company: companyId,
        })
          .lean()
          .exec();
        if (doesMasterAdminExist) {
          throw new CustomError(
            "A master admin already exists",
            logPath,
            logAction,
            logSourceKey,
          );
        }
      }
    }

    // Hash the default password
    //const defaultPassword = `${firstName.trim()}@0625`;
    const defaultPassword = "xyz@123";
    const hashedPassword = await bcrypt.hash(defaultPassword, 10);

    const resolvedAttendanceSource =
      attendanceSource || policies?.attendanceSource;
    const resolvedShift = shift || policies?.workSchedulePolicy;
    const employeeTypeName =
      typeof employeeType === "string" ? employeeType : employeeType?.name;
    const normalizedEmployeeType = employeeTypeName
      ?.trim()
      .toLowerCase()
      .replace(/[\s-]+/g, "");
    const defaultLeaveBalances =
      normalizedEmployeeType === "fulltime"
        ? [
            { leaveType: "Privileged", count: 12 },
            { leaveType: "Sick", count: 6 },
          ]
        : ["parttime", "intern"].includes(normalizedEmployeeType)
          ? [
              { leaveType: "Privileged", count: 6 },
              { leaveType: "Sick", count: 0 },
            ]
          : employeeType?.leavesCount;
    const resolvedEmployeeType = employeeTypeName
      ? {
          ...(typeof employeeType === "object" ? employeeType : {}),
          name: employeeTypeName,
          ...(defaultLeaveBalances
            ? { leavesCount: defaultLeaveBalances }
            : {}),
        }
      : undefined;

    const newUser = new User({
      empId,
      firstName,
      middleName,
      lastName,
      gender,
      dateOfBirth,
      phone,
      email,
      role,
      company,
      password: hashedPassword,
      attendanceSource: resolvedAttendanceSource,
      departments,
      employeeType: resolvedEmployeeType,
      jobTitle,
      jobDescription,
      designation,
      startDate,
      workLocation,
      reportsTo,
      shift: resolvedShift,
      homeAddress,
      bankInformation,
      panAadhaarDetails,
      payrollInformation,
      salaryPackage,
      internshipIsUnpaid,
      familyInformation,
      isActive: true,
    });

    const agreementsToCreate = buildPolicyAgreements({
      policies,
      userId: newUser._id,
      logPath,
      logAction,
      logSourceKey,
    });

    const selectedDepartmentRecords = await Department.find({ _id: { $in: departments || [] } }).select('name').lean();
    const defaultPermissions = getDefaultDepartmentAdminPermissions({
      selectedDepartments: companyExists.selectedDepartments || [],
      departments: selectedDepartmentRecords,
      roles: Array.isArray(role) ? role : role ? [role] : [],
    });
    let defaultPermissionRecord;
    if (defaultPermissions.length) {
      defaultPermissionRecord = await Permission.create({ user: newUser._id, permissions: defaultPermissions });
      newUser.permissions = defaultPermissionRecord._id;
    }
    let savedUser;
    try {
      savedUser = await newUser.save();
    } catch (error) {
      if (defaultPermissionRecord) await Permission.deleteOne({ _id: defaultPermissionRecord._id });
      throw error;
    }
    if (agreementsToCreate.length) {
      await Agreements.insertMany(agreementsToCreate);

      console.log("Agreements to create:", agreementsToCreate);
      if (agreementsToCreate.length) {
        await Agreements.insertMany(agreementsToCreate);
      }
    }

    return res.status(201).json({
      message: "Employee onboarded successfully",
      employeeID: savedUser.empId,
      userId: savedUser._id,
      passwordPreview: defaultPassword,
    });
  } catch (error) {
    next(error);
  }
};

const fetchUser = async (req, res, next) => {
  // const { deptId, status = "true" } = req.query;
  // const company = req.company;

  // try {
  //   if (status && !["true", "false"].includes(status)) {
  //     return res.status(400).json({ message: "Status must be true/false" });
  //   }

  //   if (deptId) {
  //     const users = await User.find({
  //       departments: deptId,
  //       company,
  //       isActive: true,
  //     })
  //       .select("-password")
  //       .populate([
  //         { path: "reportsTo", select: "name email" },
  //         { path: "departments", select: "name" },
  //         { path: "company", select: "name" },
  //         { path: "role", select: "roleTitle" },
  //       ]);

  //     return res.status(200).json(users);
  //   }

  //   const users = await User.find({
  //     company: company,
  //     isActive: status === "true",
  //   })
  //     .select("-password")
  //     .populate([
  //       { path: "reportsTo", select: "_id roleTitle" },
  //       { path: "departments", select: "name" },
  //       { path: "company", select: "name" },
  //       { path: "role", select: "roleTitle" },
  //     ])
  //     .sort({ startDate: 1 })
  //     .lean()
  //     .exec();

  //   if (!users) {
  //     return res.status(404).json({ message: "User not found" });
  //   }

  //   res.status(200).json(users);
  // } catch (error) {
  //   next(error);
  // }
  try {
    const payload = await fetchUsersReportService({
      company: req.company,
      query: req.query,
    });

    return res.status(200).json(payload);
  } catch (error) {
    next(error);
  }
};

const fetchSingleUser = async (req, res) => {
  try {
    const { empid } = req.params;

    const user = await User.findOne({ empId: empid, company: req.company })
      .populate([
        { path: "departments", select: "name" },
        { path: "company", select: "name" },
        { path: "role", select: "roleTitle modulePermissions" },
      ])
      .lean();

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    // const [reportsTo, policies] = await Promise.all([
    //   User.findOne({ role: { $in: [user.reportsTo] } })
    //     .select("firstName lastName")
    //     .lean(),

    //   Agreements.find({ user: user._id }).lean(),
    // ]);

    // const policyMap = policies.reduce((acc, policy) => {
    //   acc[policy.name] = policy;
    //   return acc;
    // }, {});

    let reportsTo = null;
    let reportsToRoleTitle = "";
    const reportsToRoleId = user.reportsTo?._id || user.reportsTo;

    if (mongoose.Types.ObjectId.isValid(reportsToRoleId)) {
      const [reportingEmployee, reportingRole] = await Promise.all([
        User.findOne({
          company: req.company,
          role: { $in: [reportsToRoleId] },
          isActive: true,
        })
          .select("firstName lastName")
          .lean(),
        Role.findById(reportsToRoleId).select("roleTitle").lean(),
      ]);
      reportsTo = reportingEmployee;
      reportsToRoleTitle = reportingRole?.roleTitle || "";
    }

    // const policies = await Agreements.find({ user: user._id }).lean();
    // const policyMap = policies.reduce((acc, policy) => {
    //   if (policy?.name) acc[policy.name] = policy;
    const policies = await Agreements.find({ user: user._id })
      .sort({ updatedAt: -1, createdAt: -1 })
      .lean();
    const policyMap = policies.reduce((acc, policy) => {
      if (policy?.name && !acc[policy.name]) acc[policy.name] = policy;
      return acc;
    }, {});
    const defaultPassword = "xyz@123";
    const passwordPreview =
      user?.password &&
      (await bcrypt.compare(defaultPassword, user.password).catch(() => false))
        ? defaultPassword
        : "";

    const formattedUser = {
      _id: user._id,
      firstName: user.firstName || "",
      middleName: user.middleName || "",
      lastName: user.lastName || "",
      gender: user.gender || "",
      dob: user.dateOfBirth ? user.dateOfBirth : "",
      employeeID: user.empId || "",
      mobilePhone: user.phone || "",
      startDate: user.startDate ? user.startDate : "",
      // workLocation: user.workLocation || "",
      workLocation:
        user.workLocation?.unitName ||
        user.workLocation?.unitNo ||
        user.workLocation?.building?.buildingName ||
        user.workLocation ||
        "",
      employeeType: user.employeeType?.name || "",
      departments:
        user.departments?.map((department) => department?.name).join(", ") ||
        "",
      role: user.role?.map((role) => role?.roleTitle).join(", ") || "",
      reportsTo: reportsTo
        ? `${reportsTo.firstName} ${reportsTo.lastName}${reportsToRoleTitle ? ` (${reportsToRoleTitle})` : ""}`
        : "",
      jobTitle: user.designation || "",
      jobDescription: user.jobDescription || "",
      shift: user.shift || "",
      workSchedulePolicy:
        policyMap?.["Work Schedule Policy"]?.type ||
        policyMap?.["Work Schedule Policy"]?.url ||
        "",
      attendanceSource: user?.attendanceSource || "",
      // leavePolicy: policyMap?.["Leave Policy"]?.url || "",
      // holidayPolicy: policyMap?.["Holiday Policy"]?.url || "",
      leavePolicy:
        policyMap?.["Leave Policy"]?.url ||
        policyMap?.["Leave Policy"]?.type ||
        "",
      holidayPolicy:
        policyMap?.["Holiday Policy"]?.url ||
        policyMap?.["Holiday Policy"]?.type ||
        "",
      status: user.isActive ? "Active" : "Inactive",
      isActive: Boolean(user.isActive),
      aadhaarID: user.panAadhaarDetails?.aadhaarId || "",
      pan: user.panAadhaarDetails?.pan || "",
      pfAccountNumber: user.panAadhaarDetails?.pfAccountNumber || "",
      pfUan: user.panAadhaarDetails?.pfUAN || "",
      esiAccountNumber: user.panAadhaarDetails?.esiAccountNumber || "",
      bankName: user.bankInformation?.bankName || "",
      bankIfsc: user.bankInformation?.bankIFSC || "",
      branchName: user.bankInformation?.branchName || "",
      nameOnAccount: user.bankInformation?.nameOnAccount || "",
      accountNumber: user.bankInformation?.accountNumber || "",
      addressLine1: user.homeAddress?.addressLine1 || "",
      addressLine2: user.homeAddress?.addressLine2 || "",
      state: user.homeAddress?.state || "",
      city: user.homeAddress?.city || "",
      country: user.homeAddress?.country || "",
      pinCode: user.homeAddress?.pinCode || "",
      fatherName: user.familyInformation?.fatherName || "",
      motherName: user.familyInformation?.motherName || "",
      maritalStatus: user.familyInformation?.maritalStatus || "",
      emergencyPhone: user.familyInformation?.emergencyPhone || "",
      email: user.email || "",
      includeInPayroll: user.payrollInformation?.includeInPayroll
        ? "Yes"
        : "No",
      payrollBatch: user.payrollInformation?.payrollBatch || "",
      professionalTaxExemption: user.payrollInformation?.professionTaxExemption
        ? "Yes"
        : "No",
      includePF: user.payrollInformation?.includePF ? "Yes" : "No",
      pFContributionRate: user.payrollInformation?.pfContributionRate || "",
      employeePF: user.payrollInformation?.employeePF || "",
      employerPf: user.payrollInformation?.employerPf || "",
      includeEsi: user.payrollInformation?.includeEsi ? "Yes" : "No",
      esiContribution: user.payrollInformation?.esiContribution || "",
      hraType: user.payrollInformation?.hraType || "",
      hraPercentage: user.payrollInformation?.hraPercentage || "",
      tdsCalculationBasedOn:
        user.payrollInformation?.tdsCalculationBasedOn || "",
      taxPercentage: user.payrollInformation?.taxPercentage || "",
      incomeTaxRegime: user.payrollInformation?.incomeTaxRegime || "",
      salaryPackage: user.salaryPackage || {},
      annualCtc:
        user.salaryPackage?.grossAnnual ?? user.salaryPackage?.amount ?? 0,
      allowancesAmount: user.salaryPackage?.allowances ?? 0,
      deductionsAmount: user.salaryPackage?.deductions ?? 0,
      payrollCompensation: user.payrollCompensation || {},
      passwordPreview,
    };

    res.status(200).json(formattedUser);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const checkPassword = async (req, res, next) => {
  try {
    const { user } = req;
    const { currentPassword } = req.body;
    const userExists = await User.findById({ _id: user });

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    const isPasswordValid = await bcrypt.compare(
      currentPassword,
      userExists.password,
    );
    if (!isPasswordValid) {
      return res.status(400).json({ message: "Invalid password" });
    }

    res.status(200).json({ message: "Passowrd verified" });
  } catch (error) {
    next(error);
  }
};

const updatePassword = async (req, res, next) => {
  try {
    const { user } = req;
    const { newPassword, confirmPassword } = req.body;

    // Check if newPassword and confirmPassword match
    if (newPassword !== confirmPassword) {
      return res
        .status(400)
        .json({ message: "New password and confirm password do not match" });
    }

    if (newPassword.length < 8) {
      return res
        .status(400)
        .json({ message: "Passoword should be atleast 8 characters long" });
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);

    // Find the user by ID and update the password
    const updatedUser = await User.findByIdAndUpdate(
      { _id: user },
      {
        $set: { password: hashedPassword },
        $unset: { plainPassword: "" },
      },
      { new: true, runValidators: true }, // Return the updated document and enforce validation
    )
      .lean()
      .exec();

    if (!updatedUser) {
      return res.status(404).json({ message: "User not found" });
    }

    res.status(200).json({
      message: "Password updated successfully",
      passwordPreview: newPassword,
    });
  } catch (error) {
    console.error("Error updating password: ", error);
    next(error);
  }
};

const updateProfile = async (req, res, next) => {
  const logPath = "hr/HrLog";
  const logAction = "Update User";
  const logSourceKey = "user";
  try {
    const { user, ip, company } = req;
    const loggedInUserId = req.user;

    const updateData = req.body;
    const { userId } = req.params;
    const newProfilePicture = req.file;
    const removeProfilePicture =
      updateData?.removeProfilePicture === true ||
      updateData?.removeProfilePicture === "true";

    if (updateData?.dob !== undefined) {
      updateData.dateOfBirth = updateData.dob;
      delete updateData.dob;
    }

    //Check user exists
    const targetedUserId = userId;
    const targetUser = await User.findOne({ _id: userId, company })
      .lean()
      .exec();

    if (!targetUser) {
      throw new CustomError("User not found", logPath, logAction, logSourceKey);
    }

    if (updateData?.phone !== undefined) {
      const updatedPhone = String(updateData.phone || "").trim();
      if (!/^[0-9]{10}$/.test(updatedPhone)) {
        return res.status(400).json({
          message: "Phone number must be a valid 10-digit number",
        });
      }

      const phoneExists = await User.exists({
        company,
        phone: updatedPhone,
        _id: { $ne: targetedUserId },
      });
      if (phoneExists) {
        return res.status(409).json({
          message: "Phone number is already registered to another employee",
        });
      }
      updateData.phone = updatedPhone;
    }

    //Check if the updated employee ID already exists for another user in the same company

    const incomingEmpId =
      updateData?.employeeID !== undefined
        ? updateData.employeeID
        : updateData?.empId;
    const updatedEmpId =
      incomingEmpId !== undefined && incomingEmpId !== null
        ? String(incomingEmpId).trim()
        : null;

    if (updatedEmpId) {
      const empIdExists = await User.findOne({
        empId: updatedEmpId,
        _id: { $ne: targetedUserId },
        company,
      })
        .lean()
        .exec();

      if (empIdExists) {
        return res.status(400).json({
          message: `Employee ID: ${updatedEmpId} already exists for another user`,
        });
      }
    }

    const trimIfString = (value) =>
      typeof value === "string" ? value.trim() : value;
    const updatePayload = {};

    // KYC fields are intentionally blocked from profile updates
    const blockedSections = new Set(["bankInformation"]);
    const blockedTopLevelFields = new Set([
      "_id",
      "company",
      "createdAt",
      "updatedAt",
      "password",
      "refreshToken",
      "empId",
      "removeProfilePicture",
    ]);

    const addFlattenedFields = (value, path = [], rootKey = null) => {
      if (value === undefined) return;

      const currentRootKey = rootKey ?? path[0];
      if (currentRootKey && blockedSections.has(currentRootKey)) {
        return;
      }

      if (Array.isArray(value)) {
        updatePayload[path.join(".")] = value;
        return;
      }

      if (value && typeof value === "object") {
        Object.entries(value).forEach(([key, childValue]) => {
          addFlattenedFields(childValue, [...path, key], currentRootKey || key);
        });
        return;
      }

      if (!path.length) return;
      updatePayload[path.join(".")] = trimIfString(value);
    };

    if (updatedEmpId) {
      updatePayload.empId = updatedEmpId;
    }

    Object.entries(updateData || {}).forEach(([key, value]) => {
      if (blockedTopLevelFields.has(key)) return;
      addFlattenedFields(value, [key], key);
    });

    const incomingPolicies = updateData?.policies;
    if (incomingPolicies && typeof incomingPolicies === "object") {
      if (incomingPolicies.attendanceSource) {
        updatePayload.attendanceSource = trimIfString(
          incomingPolicies.attendanceSource,
        );
      }
      if (incomingPolicies.workSchedulePolicy) {
        updatePayload.shift = trimIfString(incomingPolicies.workSchedulePolicy);
      }
      delete updatePayload["policies.attendanceSource"];
      delete updatePayload["policies.workSchedulePolicy"];
      delete updatePayload["policies.leavePolicy"];
      delete updatePayload["policies.holidayPolicy"];
    }

    let profilePictureUpdate = null;

    if (removeProfilePicture && !newProfilePicture) {
      if (targetUser.profilePicture?.id) {
        const response = await handleFileDelete(targetUser.profilePicture.id);
        if (response.result !== "ok") {
          throw new CustomError(
            "Failed to delete profile picture",
            logPath,
            logAction,
            logSourceKey,
          );
        }
      }
      profilePictureUpdate = { id: "", url: "" };
      updatePayload.profilePicture = profilePictureUpdate;
    }

    if (newProfilePicture) {
      // const foundUser = await User.findOne({ _id: userId }).lean().exec();
      const foundUser = await User.findOne({ _id: targetUser._id })
        .lean()
        .exec();
      if (foundUser?.profilePicture?.id) {
        try {
          const response = await handleFileDelete(foundUser.profilePicture.id);
          if (response.result !== "ok") {
            throw new CustomError(
              "Failed to delete old profile picture",
              logPath,
              logAction,
              logSourceKey,
            );
          }
        } catch (error) {
          throw new CustomError(
            "Error deleting old profile picture: " + error.message,
            logPath,
            logAction,
            logSourceKey,
          );
        }
      }

      const buffer = await sharp(newProfilePicture.buffer)
        .resize(400, 400, { fit: "cover" })
        .webp({ quality: 80 })
        .toBuffer();

      const foundCompany = await Company.findOne({ _id: company })
        .lean()
        .exec();

      const base64Image = `data:image/webp;base64,${buffer.toString("base64")}`;
      const uploadResult = await handleFileUpload(
        base64Image,
        `${foundCompany.companyName}/users/${foundUser.empId}-${foundUser.firstName}_${foundUser.lastName}/profile-picture`,
      );

      if (!uploadResult.public_id) {
        throw new CustomError(
          "Unable to upload profile picture",
          logPath,
          logAction,
          logSourceKey,
        );
      }

      profilePictureUpdate = {
        id: uploadResult.public_id,
        url: uploadResult.secure_url,
      };

      // Add to update payload
      updatePayload.profilePicture = profilePictureUpdate;
    }

    if (Object.keys(updatePayload).length === 0) {
      throw new CustomError(
        "No valid fields to update",
        logPath,
        logAction,
        logSourceKey,
      );
    }

    const agreementsToUpsert = buildPolicyAgreements({
      policies: incomingPolicies,
      userId: targetUser._id,
      logPath,
      logAction,
      logSourceKey,
    });

    const updatedUser = await User.findByIdAndUpdate(
      targetUser._id,
      { $set: updatePayload },
      { new: true, runValidators: true },
    ).select("-password");

    if (agreementsToUpsert.length) {
      await Promise.all(
        agreementsToUpsert.map(async (agreement) => {
          const updateDoc = {
            name: agreement.name,
            user: agreement.user,
            isActive: agreement.isActive,
            isDeleted: agreement.isDeleted,
          };

          const updateQuery = agreement.url
            ? {
                $set: { ...updateDoc, url: agreement.url },
                $unset: { type: 1 },
              }
            : {
                $set: { ...updateDoc, type: agreement.type },
                $unset: { url: 1 },
              };
          await Agreements.findOneAndUpdate(
            { user: targetUser._id, name: agreement.name },
            // { $set: agreement },
            updateQuery,
            { upsert: true, new: true, setDefaultsOnInsert: true },
          );
        }),
      );
    }

    if (!updatedUser) {
      throw new CustomError("User not found", logPath, logAction, logSourceKey);
    }

    return res.status(200).json({
      message: "User data updated successfully",
      profilePicture: profilePictureUpdate || updatedUser.profilePicture,
    });
  } catch (error) {
    if (error instanceof CustomError) {
      next(error); // ← already has correct log values inside
      return; // optional: prevents falling through
    }

    // Generic error → wrap it with our logging context
    next(
      new CustomError(
        error.message || "Failed to update user profile",
        logPath,
        logAction,
        logSourceKey,
        500,
      ),
    );
  }
};

const bulkInsertUsers = async (req, res, next) => {
  const logPath = "hr/HrLog";
  const logAction = "Bulk Insert Users";
  const logSourceKey = "user";
  const { company: companyId, user, ip } = req;

  try {
    if (!req.file) {
      throw new CustomError(
        "No file uploaded",
        logPath,
        logAction,
        logSourceKey,
      );
    }

    // Fetch the company details with selectedDepartments and department mapping
    const foundCompany = await Company.findById(companyId)
      .select("selectedDepartments")
      .populate({
        path: "selectedDepartments.department",
        select: "_id departmentId",
      })
      .lean()
      .exec();

    if (!foundCompany) {
      throw new CustomError(
        "Company not found",
        logPath,
        logAction,
        logSourceKey,
      );
    }
    const departments = await Department.find().lean().exec();

    // Build a map of department departmentId to its ObjectId
    // const departmentMap = new Map(
    //   foundCompany.selectedDepartments.map((dep) => [
    //     dep.department.departmentId,
    //     dep.department._id,
    //   ])
    // );

    const departmentMap = new Map(
      departments.map((dept) => [dept.departmentId, dept._id]),
    );

    // Fetch roles and build a role map (assuming each role document has roleID)
    const roles = await Role.find().lean().exec();
    const roleMap = new Map(roles.map((role) => [role.roleID, role._id]));

    const newUsers = [];
    const newAgreements = [];

    const rows = [];
    const text = req.file.buffer.toString("utf-8").replace(/^\uFEFF/, "").trim();
    const header = text.split(/\r?\n/, 1)[0];
    const separator = header.includes("\t") ? "\t" : ",";
    await new Promise((resolve, reject) => {
      Readable.from([text])
        .pipe(csvParser({ separator, strict: true, mapHeaders: ({ header }) => header.trim(), mapValues: ({ value }) => value.trim() }))
        .on("data", row => { if (Object.values(row).some(Boolean)) rows.push(row); })
        .on("end", resolve)
        .on("error", error => reject(new CustomError(error.message, logPath, logAction, logSourceKey, 400)));
    });
    const seenIds = new Set();
    const seenEmails = new Set();
    for (const [index, row] of rows.entries()) {
      try {
        for (const key of ["Emp ID", "First Name", "Last Name", "Gender", "Date Of Birth", "Phone Number", "Company Email", "Date Of Joining"]) {
          if (!row[key]) throw new Error(`Missing ${key}`);
        }
        const email = row["Company Email"].toLowerCase();
        if (seenIds.has(row["Emp ID"]) || seenEmails.has(email)) throw new Error("Duplicate Emp ID or Company Email in upload");
        seenIds.add(row["Emp ID"]); seenEmails.add(email);
                const departmentIds = row["Department (ID)"]
                  ? row["Department (ID)"].split("/").map((d) => d.trim())
                  : [];

                // // console.log("map:", departmentMap);
                // console.log("deptIdsss", departmentIds);
                const departmentObjectIds = departmentIds.map((id) => {
                  if (!departmentMap.has(id)) {
                    throw new Error(`Invalid department: ${id}`);
                  }
                  return departmentMap.get(id);
                });

                const roleIds = row["Role ID"]
                  ? row["Role ID"].split("/").map((r) => r.trim())
                  : [];
                const roleObjectIds = roleIds.map((id) => {
                  if (!roleMap.has(id)) throw new Error(`Invalid Role ID: ${id}`);
                  return roleMap.get(id);
                });

                // console.log("role map", roleMap);
                // console.log("roleObjectIds", roleObjectIds);
                let reportsToId = row["Reports To (Role ID)"]
                  ? roleMap.get(row["Reports To (Role ID)"].trim())
                  : null;

                // console.log("reportsToId", reportsToId);
                if (row["Reports To (Role ID)"] && !reportsToId) throw new Error("Reports To (Role ID) must match an existing roleID");
                const defaultPassword = "xyz@123";
                const hashedPassword = await bcrypt.hash(defaultPassword, 10);

                const userObj = {
                  empId: row["Emp ID"],
                  firstName: row["First Name"].trim(),
                  middleName: String(row["Middle Name (optional)"] || "").trim() || "",
                  lastName: row["Last Name"].trim(),
                  gender: row["Gender"].trim(),
                  dateOfBirth: parseImportDate(row["Date Of Birth"], "Date Of Birth"),
                  phone: row["Phone Number"],
                  email: row["Company Email"].trim().toLowerCase(),
                  company: new mongoose.Types.ObjectId(companyId),
                  password: hashedPassword,
                  departments: departmentObjectIds,
                  role: roleObjectIds,
                  reportsTo: reportsToId,
                  employeeType: {
                    name: row["Employement Type"] || "Full-Time",
                    leavesCount: [
                      {
                        leaveType: "Privileged",
                        count: row["Privileged Leave"] || "0",
                      },
                      { leaveType: "Sick", count: row["Sick Leave"] || "0" },
                    ],
                  },
                  designation: row["Designation"],
                  startDate: parseImportDate(row["Date Of Joining"], "Date Of Joining"),
                  dateOfExit: parseImportDate(row["Date of Exit"], "Date of Exit"),
                  isActive: row["Date of Exit"] ? false : true,
                  workLocation: row["Work Building"],
                  shift: row["Shift Policy"] || "General",
                  homeAddress: {
                    addressLine1: row["Address"] || "",
                    addressLine2: row["Present Address"] || "",
                    city: row["City"] || "",
                    state: row["State"] || "",
                    pinCode: row["PIN Code"] || "",
                  },
                  bankInformation: {
                    bankIFSC: row["Bank IFSC"] || "",
                    bankName: row["Bank Name"] || "",
                    branchName: row["Branch Name"] || "",
                    nameOnAccount: row["Account Name"] || "",
                    accountNumber: row["Account Number"] || "",
                  },
                  panAadhaarDetails: {
                    aadhaarId: row["Aadhaar Number"] || "",
                    pan: row["PAN Card Number"] || "",
                    pfAccountNumber: row["PF Account Number"] || "",
                    pfUAN: row["PF UAN"] || "",
                    esiAccountNumber: row["ESI Account Number"] || "",
                  },
                  ...buildBulkPayroll(row, row["Employement Type"] || "Full-Time"),
                  familyInformation: {
                    fatherName: row["Father's Name"] || "",
                    motherName: row["Mother's Name"] || "",
                    maritalStatus: row["Martial Status"] || "Single",
                  },
                };

                await new UserData(userObj).validate();

                newUsers.push(userObj);

                //Agreements Bulk Insertion

                const policies = [
                  "Shift Policy",
                  "Work Schedule Policy",
                  "Leave Policy",
                  "Holiday Policy",
                ];

                policies.forEach((p) => {
                  if (row[p]) {
                    newAgreements.push({
                      empId: row["Emp ID"],
                      name: p,
                      url: row[p].startsWith("https") ? row[p] : undefined,
                      type:
                        p === "Work Schedule Policy" &&
                        !row[p].startsWith("https")
                          ? row[p]
                          : undefined,
                      isActive: row["Date of Exit"] ? false : true,
                    });
                  }
                });
      } catch (error) {
        throw new CustomError(`Row ${index + 2} (${row["Emp ID"] || "unknown"}): ${error.message}`, logPath, logAction, logSourceKey, 400);
      }
    }

    if (newUsers.length === 0) {
      throw new CustomError(
        "No valid data found in CSV",
        "hr/HrLog",
        "Bulk Insert Users",
        "user",
      );
    }

    const duplicate = await UserData.findOne({ $or: [
      { empId: { $in: newUsers.map(item => item.empId) } },
      { email: { $in: newUsers.map(item => item.email) } },
    ] }).select("empId email").lean();
    if (duplicate) throw new CustomError(`Employee already exists: ${duplicate.empId} (${duplicate.email})`, logPath, logAction, logSourceKey, 409);

    const departmentById = new Map(departments.map((department) => [String(department._id), department]));
    const permissionDocuments = [];
    for (const newUser of newUsers) {
      const defaultPermissions = getDefaultDepartmentAdminPermissions({
        selectedDepartments: foundCompany.selectedDepartments || [],
        departments: newUser.departments.map((id) => departmentById.get(String(id))).filter(Boolean),
        roles: newUser.role || [],
      });
      if (defaultPermissions.length) {
        newUser._id = new mongoose.Types.ObjectId();
        newUser.permissions = new mongoose.Types.ObjectId();
        permissionDocuments.push({ _id: newUser.permissions, user: newUser._id, permissions: defaultPermissions });
      }
    }
    let uploadedUserData;
    try {
      if (permissionDocuments.length) await Permission.insertMany(permissionDocuments);
      uploadedUserData = await UserData.insertMany(newUsers);
    } catch (error) {
      if (permissionDocuments.length) {
        const existingUsers = await UserData.find({ _id: { $in: permissionDocuments.map((doc) => doc.user) } }).select('_id').lean();
        const insertedUserIds = new Set(existingUsers.map((item) => String(item._id)));
        const unusedPermissionIds = permissionDocuments.filter((doc) => !insertedUserIds.has(String(doc.user))).map((doc) => doc._id);
        if (unusedPermissionIds.length) await Permission.deleteMany({ _id: { $in: unusedPermissionIds } });
      }
      throw error;
    }

    // const transformedAgreements = uploadedUserData.filter((user) => {
    //   const foundUsers = newAgreements.map((agreement) =>
    //     agreement.empId === user.empId
    //       ? { ...agreement, user: user._id }
    //       : agreement
    //   );

    //   console.log("foundUsers", foundUsers);
    //   return foundUsers;
    // });

    const transformedAgreements = newAgreements.map((agreement) => {
      const matchedUser = uploadedUserData.find(
        (user) => user.empId === agreement.empId,
      );

      return matchedUser ? { ...agreement, user: matchedUser._id } : agreement;
    });

    if (transformedAgreements.length) await Agreements.insertMany(transformedAgreements);

    return res.status(201).json({
      message: "Bulk data inserted successfully",
      insertedCount: newUsers.length,
    });
  } catch (error) {
    next(
      error instanceof CustomError ? error : new CustomError(
        error.message, logPath, logAction, logSourceKey, error.code === 11000 ? 409 : 500,
      ),
    );
  }
};

const getAssignees = async (req, res, next) => {
  try {
    const { company, departments, user } = req;
    const { deptId } = req.query;

    let departmentIds = [];

    if (deptId && !mongoose.Types.ObjectId.isValid(deptId)) {
      return res
        .status(400)
        .json({ message: "Invalid Department ID provided" });
    }
    if (!deptId) {
      departmentIds = departments.map((dept) => dept._id);
    } else {
      departmentIds = [...departmentIds, deptId];
    }

    const team = await User.find({
      _id: { $ne: user },
      company,
      departments: { $in: departmentIds },
      isActive: true,
    })
      .select("_id firstName lastName")
      .populate({
        path: "role",
        select: "roleTitle",
      });

    if (!team?.length) {
      return res.status(200).json([]);
    }

    const transformAssignees = team.map((assignee) => {
      const roleTitles = Array.isArray(assignee.role)
        ? assignee.role.map((role) => role?.roleTitle).filter(Boolean)
        : [];

      return {
        id: assignee._id,
        name: `${assignee.firstName} ${assignee.lastName}`,
        roleTitles,
      };
    });
    return res.status(200).json(transformAssignees);
  } catch (error) {
    next(error);
  }
};

const getEmployeePoliciesByEmpId = async (req, res) => {
  const { employeeId } = req.params;

  try {
    const employee = await UserData.findOne(
      { empId: employeeId },
      { policies: 1, firstName: 1, lastName: 1, empId: 1 },
    );

    if (!employee) {
      return res.status(404).json({ message: "Employee not found" });
    }

    res.json({
      empId: employee.empId,
      name: `${employee.firstName} ${employee.lastName}`,
      policies: employee.policies,
    });
  } catch (error) {
    console.error("Error fetching employee policies:", error);
    res.status(500).json({ message: "Failed to fetch employee policies" });
  }
};

const updateEmployeePasswordByEmpId = async (req, res, next) => {
  try {
    const { empid } = req.params;
    const { currentPassword, newPassword, confirmPassword } = req.body;

    const user = await User.findOne({ empId: empid });
    if (!user) return res.status(404).json({ message: "User not found" });

    const isCurrentValid = await bcrypt.compare(
      currentPassword || "",
      user.password || "",
    );
    if (!isCurrentValid) {
      return res.status(400).json({ message: "Invalid current password" });
    }

    if (newPassword !== confirmPassword) {
      return res
        .status(400)
        .json({ message: "New password and confirm password do not match" });
    }

    if (!newPassword || newPassword.length < 8) {
      return res
        .status(400)
        .json({ message: "Password should be at least 8 characters long" });
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);

    await User.updateOne(
      { _id: user._id },
      {
        $set: { password: hashedPassword },
        $unset: { plainPassword: "" },
      },
    );

    return res.status(200).json({
      message: "Password updated successfully",
      passwordPreview: newPassword,
    });
  } catch (error) {
    next(error);
  }
};

const updateEmployeeBankDetails = async (req, res, next) => {
  try {
    const { userId } = req.params;
    const { company } = req;
    const {
      bankName,
      bankIFSC = "",
      branchName = "",
      nameOnAccount = "",
      accountNumber,
    } = req.body;

    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({ message: "Invalid employee ID" });
    }

    const normalizedBankName = String(bankName || "").trim();
    const normalizedAccountNumber = String(accountNumber || "").trim();
    const normalizedIfsc = String(bankIFSC || "").trim().toUpperCase();

    if (!normalizedBankName || !normalizedAccountNumber) {
      return res.status(400).json({
        message: "Bank name and account number are required",
      });
    }

    if (normalizedIfsc && !/^[A-Z]{4}0[A-Z0-9]{6}$/.test(normalizedIfsc)) {
      return res.status(400).json({ message: "Invalid bank IFSC code" });
    }

    const bankInformation = {
      bankName: normalizedBankName,
      bankIFSC: normalizedIfsc,
      branchName: String(branchName || "").trim(),
      nameOnAccount: String(nameOnAccount || "").trim(),
      accountNumber: normalizedAccountNumber,
    };

    const employee = await User.findOneAndUpdate(
      { _id: userId, company },
      { $set: { bankInformation } },
      { new: true, runValidators: true },
    )
      .select("bankInformation")
      .lean();

    if (!employee) {
      return res.status(404).json({ message: "Employee not found" });
    }

    return res.status(200).json({
      message: "Bank details updated successfully",
      bankInformation: employee.bankInformation,
    });
  } catch (error) {
    next(error);
  }
};

const updateEmployeePayrollCompensation = async (req, res, next) => {
  try {
    const { userId } = req.params;
    const { company } = req;

    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({ message: "Invalid employee ID" });
    }

    const employee = await User.findOne({ _id: userId, company })
      .select(
        "employeeType payrollInformation salaryPackage bankInformation payrollCompensation",
      )
      .lean();
    if (!employee) {
      return res.status(404).json({ message: "Employee not found" });
    }

    const toAmount = (value) => {
      const amount = Number(value);
      return Number.isFinite(amount) && amount >= 0 ? amount : 0;
    };
    const basicPay = toAmount(req.body?.basicPay);
    const annualCtc =
      Number(employee.salaryPackage?.grossAnnual) ||
      Number(employee.salaryPackage?.amount) ||
      0;
    const employeeTypeName = String(
      employee.employeeType?.name || employee.employeeType || "",
    )
      .trim()
      .toLowerCase();
    const usesTds = ["intern", "consultant"].some((type) =>
      employeeTypeName.includes(type),
    );
    const hraType = String(employee.payrollInformation?.hraType || "")
      .trim()
      .toLowerCase();
    const hasCalculatedHra = Boolean(hraType) && hraType !== "custom";
    const allowedAllowances = new Set([
      "Special Allowance",
      "House Rent Allowance",
      "Conveyance Allowance",
      "Medical Allowance",
      "Children Education Allowance",
      "Dearness Allowance",
      "Other Allowance",
      "Arrears",
    ]);
    const allowanceMap = new Map();
    (Array.isArray(req.body?.allowances) ? req.body.allowances : []).forEach(
      (row) => {
        const label = String(row?.label || "").trim();
        if (allowedAllowances.has(label)) {
          allowanceMap.set(label, toAmount(row?.amount ?? row?.value));
        }
      },
    );
    if (hasCalculatedHra) {
      allowanceMap.set("House Rent Allowance", basicPay * 0.5);
    } else {
      allowanceMap.delete("House Rent Allowance");
    }
    const allowances = [...allowanceMap.entries()].map(([label, amount]) => ({
      label,
      amount,
    }));
    const totalAllowances = allowances.reduce(
      (total, row) => total + row.amount,
      0,
    );
    const grossPay = basicPay + totalAllowances;

    const requestedDeductionLabels = new Set(
      (Array.isArray(req.body?.deductions) ? req.body.deductions : [])
        .map((row) => String(row?.label || "").trim())
        .filter(Boolean),
    );
    const deductions = [];
    if (usesTds && requestedDeductionLabels.has("TDS")) {
      deductions.push({ label: "TDS", amount: basicPay * 0.1 });
    }
    if (!usesTds && requestedDeductionLabels.has("Provident Fund")) {
      const includePf = employee.payrollInformation?.includePF !== false;
      deductions.push({
        label: "Provident Fund",
        amount: includePf ? (basicPay >= 15000 ? 1800 : basicPay * 0.12) : 0,
      });
    }
    if (!usesTds && requestedDeductionLabels.has("ESI")) {
      const includeEsi = employee.payrollInformation?.includeEsi !== false;
      const isEsiEligible = annualCtc > 0 && annualCtc / 12 < 21000;
      deductions.push({
        label: "ESI",
        amount: includeEsi && isEsiEligible ? grossPay * 0.0075 : 0,
      });
    }

    const totalDeductions = deductions.reduce(
      (total, row) => total + row.amount,
      0,
    );
    const paymentMethod = ["Cash Only", "Bank Deposit"].includes(
      req.body?.paymentMethod,
    )
      ? req.body.paymentMethod
      : "";
    if (
      paymentMethod === "Bank Deposit" &&
      (!employee.bankInformation?.bankName ||
        !employee.bankInformation?.accountNumber)
    ) {
      return res.status(400).json({
        message: "Add bank details before selecting Bank Deposit",
      });
    }

    const payrollCompensation = {
      grossPay,
      basicPay,
      variablePay: toAmount(req.body?.variablePay),
      gratuity: toAmount(req.body?.gratuity),
      appraisalDate: req.body?.appraisalDate || null,
      effectivePayPeriod: String(req.body?.effectivePayPeriod || "").trim(),
      paymentMethod,
      allowances,
      deductions,
      totalAllowances,
      totalDeductions,
      netPay: Math.max(0, grossPay - totalDeductions),
      updatedAt: new Date(),
    };

    const updatedEmployee = await User.findOneAndUpdate(
      { _id: userId, company },
      { $set: { payrollCompensation } },
      { new: true, runValidators: true },
    )
      .select("payrollCompensation")
      .lean();

    return res.status(200).json({
      message: "Payroll compensation updated successfully",
      payrollCompensation: updatedEmployee.payrollCompensation,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createUser,
  fetchUser,
  fetchSingleUser,
  updateProfile,
  bulkInsertUsers,
  getAssignees,
  checkPassword,
  updatePassword,
  updateEmployeePasswordByEmpId,
  updateEmployeeBankDetails,
  updateEmployeePayrollCompensation,
  getEmployeePoliciesByEmpId,
};
