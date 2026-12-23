const mongoose = require("mongoose");
const Company = require("../../models/hr/Company");
const User = require("../../models/hr/UserData");
const {
  handleDocumentUpload,
  handleDocumentDelete,
} = require("../../config/s3Config");
const { PDFDocument } = require("pdf-lib");
const path = require("path");
const Department = require("../../models/Departments");

const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5MB
const TECH_DEPARTMENT_ID = "6798ba9de469e809084e2494";
const CSV_MIME_TYPES = new Set([
  "text/csv",
  "application/csv",
  "application/vnd.ms-excel",
  "text/plain",
  "application/octet-stream",
]);

const isTechDepartmentUser = async (userId) => {
  const user = await User.findById(userId)
    .populate("departments", "name")
    .select("departments")
    .lean();

  return (user?.departments || []).some(
    (department) =>
      String(department?._id || department) === TECH_DEPARTMENT_ID ||
      ["tech", "tech department"].includes(
        department?.name?.trim().toLowerCase(),
      ),
  );
};

const isCsvTemplateFile = (file) => {
  if (
    !file?.buffer ||
    path.extname(file.originalname).toLowerCase() !== ".csv"
  ) {
    return false;
  }

  const mimetype = String(file.mimetype || "").toLowerCase();
  if (!CSV_MIME_TYPES.has(mimetype)) {
    return false;
  }

  // XLSX/other binary files renamed to .csv contain null bytes or invalid UTF-8
  // replacement characters. A usable template must also have a CSV header row.
  const content = file.buffer.toString("utf8").replace(/^\uFEFF/, "");
  const firstNonEmptyLine = content
    .split(/\r?\n/)
    .find((line) => line.trim().length > 0);

  return (
    !file.buffer.includes(0) &&
    !content.includes("\uFFFD") &&
    Boolean(firstNonEmptyLine?.includes(","))
  );
};

const uploadCompanyDocument = async (req, res, next) => {
  const { documentName, type, policyType = "None" } = req.body;
  const file = req.file;
  const user = req.user;

  if (!file) {
    return res.status(400).json({ message: "No file uploaded" });
  }

  try {
    if (!["template", "sop", "policy", "agreement"].includes(type)) {
      return res.status(400).json({
        message:
          "Invalid document type. Allowed values: template, sop, policy, agreement",
      });
    }

    if (
      type === "policy" &&
      !["Leave", "Holiday", "None"].includes(policyType)
    ) {
      return res.status(400).json({ message: "Invalid policy type" });
    }

    const allowedExtensions = [".pdf", ".doc", ".docx", ".xls", ".xlsx"];
    const extension = path.extname(file.originalname).toLowerCase();

    if (!allowedExtensions.includes(extension)) {
      return res.status(400).json({
        message: `Unsupported file type. Allowed extensions: ${allowedExtensions.join(
          ", ",
        )}`,
      });
    }

    const foundUser = await User.findById(user)
      .select("company")
      .populate("company", "companyName")
      .lean();

    if (!foundUser?.company) {
      return res.status(404).json({ message: "Company not found" });
    }

    let finalBuffer = file.buffer;

    // Process PDF only if file is a PDF
    if (extension === ".pdf") {
      const pdfDoc = await PDFDocument.load(file.buffer);
      pdfDoc.setTitle(
        file.originalname ? file.originalname.split(".")[0] : "Untitled",
      );
      finalBuffer = await pdfDoc.save();
    }

    const folderName = `${foundUser.company.companyName}/${type}s`;
    const sanitizedFileName = file.originalname.replace(/\s+/g, "_");

    const response = await handleDocumentUpload(
      finalBuffer,
      folderName,
      sanitizedFileName,
    );

    if (!response?.public_id) {
      return res.status(500).json({ message: "Failed to upload document" });
    }

    const updateField =
      type === "template"
        ? "templates"
        : type === "sop"
          ? "sop"
          : type === "policy"
            ? "policies"
            : "agreements";

    await Company.findByIdAndUpdate(foundUser.company._id, {
      $push: {
        [updateField]: {
          name: documentName,
          documentLink: response.secure_url,
          documentId: response.public_id,
          ...(type === "policy" && { policyType }),
        },
      },
    });

    return res
      .status(200)
      .json({ message: `${type.toUpperCase()} uploaded successfully` });
  } catch (error) {
    next(error);
  }
};
const updateCompanyDocument = async (req, res, next) => {
  const { newName, documentId } = req.body; // updated: use _id
  const user = req.user;
  const file = req.file;

  if (!documentId) {
    return res.status(400).json({ message: "Document ID is required" });
  }

  if (!newName?.trim() && !file) {
    return res.status(400).json({
      message: "Provide at least a new document name or a new file",
    });
  }

  try {
    const foundUser = await User.findById(user)
      .select("company")
      .populate("company", "companyName")
      .lean();

    if (!foundUser?.company) {
      return res.status(404).json({ message: "Company not found" });
    }

    const company = await Company.findById(foundUser.company._id);
    if (!company) {
      return res.status(404).json({ message: "Company not found" });
    }

    const sections = ["templates", "sop", "policies", "agreements"];
    const uploadFolders = {
      templates: "templates",
      sop: "sops",
      policies: "policies",
      agreements: "agreements",
    };

    let targetDoc = null;
    let targetSection = null;

    for (const section of sections) {
      const doc = company[section]?.id(documentId);
      if (doc) {
        targetDoc = doc;
        targetSection = section;
        break;
      }
    }

    if (!targetDoc) {
      return res.status(404).json({ message: "Document not found" });
    }

    if (newName?.trim()) {
      targetDoc.name = newName.trim();
    }

    if (file) {
      const allowedExtensions = [".pdf"];
      const extension = path.extname(file.originalname).toLowerCase();

      if (!allowedExtensions.includes(extension)) {
        // return res.status(400).json({
        //   message: `Unsupported file type. Allowed extensions: ${allowedExtensions.join(
        //     ", ",
        //   )}`,
        // });

        return res.status(400).json({
          message: `Unsupported file type. Please provide a pdf`,
        });
      }

      let finalBuffer = file.buffer;

      if (extension === ".pdf") {
        const pdfDoc = await PDFDocument.load(file.buffer);
        pdfDoc.setTitle(
          file.originalname ? file.originalname.split(".")[0] : "Untitled",
        );
        finalBuffer = await pdfDoc.save();
      }

      if (targetDoc.documentId) {
        await handleDocumentDelete(targetDoc.documentId);
      }

      const folderName = `${foundUser.company.companyName}/${
        uploadFolders[targetSection]
      }`;
      const sanitizedFileName = file.originalname.replace(/\s+/g, "_");

      const response = await handleDocumentUpload(
        finalBuffer,
        folderName,
        sanitizedFileName,
      );

      if (!response?.public_id) {
        return res.status(500).json({ message: "Failed to upload document" });
      }

      targetDoc.documentLink = response.secure_url;
      targetDoc.documentId = response.public_id;
    }

    targetDoc.updatedAt = new Date();

    await company.save({ validateBeforeSave: false });

    return res.status(200).json({
      message: `Document updated successfully in ${targetSection}`,
    });
  } catch (error) {
    return next(error);
  }
};

// const updateCompanyDocument = async (req, res, next) => {
//   const { newName, documentId } = req.body; // updated: use _id
//   const user = req.user;

//   try {
//     const foundUser = await User.findById(user)
//       .select("company")
//       .populate("company", "companyName")
//       .lean();

//     if (!foundUser?.company) {
//       return res.status(404).json({ message: "Company not found" });
//     }

//     const companyId = foundUser.company._id;

//     const tryUpdate = async (path) => {
//       const result = await Company.updateOne(
//         {
//           _id: companyId,
//           [`${path}._id`]: documentId, // match using the ObjectId of the embedded doc
//         },
//         {
//           $set: {
//             [`${path}.$.name`]: newName,
//             [`${path}.$.updatedAt`]: new Date(),
//           },
//         },
//       );
//       return result;
//     };

//     const sections = ["templates", "sop", "policies", "agreements"];
//     for (const section of sections) {
//       const result = await tryUpdate(section);
//       if (result.modifiedCount > 0) {
//         return res.status(200).json({
//           message: `Document name updated successfully in ${section}`,
//         });
//       }
//     }

//     return res.status(404).json({ message: "Document not found" });
//   } catch (error) {
//     return next(error);
//   }
// };

const toggleCompanyDocumentStatus = async (req, res, next) => {
  const user = req.user;
  const { documentId } = req.body;

  try {
    if (!mongoose.Types.ObjectId.isValid(documentId)) {
      return res.status(400).json({ message: "Invalid document ID" });
    }

    const foundUser = await User.findById(user)
      .select("company")
      .populate("company", "companyName")
      .lean();

    if (!foundUser?.company) {
      return res.status(404).json({ message: "Company not found" });
    }

    const docFields = ["templates", "sop", "policies", "agreements"];
    const company = await Company.findById(foundUser.company._id);

    let targetDocument = null;

    for (const field of docFields) {
      const document = company[field].id(documentId);
      if (document) {
        targetDocument = document;
        break;
      }
    }

    if (!targetDocument) {
      return res
        .status(404)
        .json({ message: "Document not found in company records" });
    }

    const isTechUser = await isTechDepartmentUser(user);
    if (isTechUser) {
      if (targetDocument.documentId) {
        await handleDocumentDelete(targetDocument.documentId);
      }
      targetDocument.deleteOne();
      await company.save();

      return res.status(200).json({
        message: "Document permanently deleted successfully",
        deletionType: "permanent",
      });
    }

    if (targetDocument.isDeleted) {
      return res.status(400).json({ message: "Document is already deleted" });
    }

    targetDocument.isDeleted = true;
    targetDocument.isActive = false;
    targetDocument.deletedBy = user;
    targetDocument.updatedAt = new Date();
    await company.save();

    return res.status(200).json({
      message: "Document deleted successfully",
      deletionType: "soft",
    });
  } catch (error) {
    next(error);
  }
};

const restoreCompanyDocument = async (req, res, next) => {
  const { documentId } = req.body;

  try {
    if (!mongoose.Types.ObjectId.isValid(documentId)) {
      return res.status(400).json({ message: "Invalid document ID" });
    }

    if (!(await isTechDepartmentUser(req.user))) {
      return res.status(403).json({
        message: "Only Tech Department users can restore documents",
      });
    }

    const foundUser = await User.findById(req.user).select("company").lean();
    const company = await Company.findById(foundUser?.company);
    if (!company) {
      return res.status(404).json({ message: "Company not found" });
    }

    const docFields = ["templates", "sop", "policies", "agreements"];
    let targetDocument = null;
    for (const field of docFields) {
      targetDocument = company[field].id(documentId);
      if (targetDocument) break;
    }

    if (!targetDocument?.isDeleted) {
      return res.status(404).json({ message: "Deleted document not found" });
    }

    targetDocument.isDeleted = false;
    targetDocument.isActive = true;
    targetDocument.deletedBy = undefined;
    targetDocument.updatedAt = new Date();
    await company.save();

    return res.status(200).json({ message: "Document restored successfully" });
  } catch (error) {
    next(error);
  }
};

const getCompanyDocuments = async (req, res, next) => {
  try {
    const { type } = req.params;
    const user = req.user;

    if (!["templates", "sop", "policies", "agreements"].includes(type)) {
      return res.status(400).json({ message: "Invalid document type" });
    }

    const companyPopulate = {
      path: "company",
      select: type,
      ...(["policies", "sop"].includes(type) && {
        populate: {
          path: `${type}.deletedBy`,
          select: "firstName lastName employeeName name email",
        },
      }),
    };

    const foundUser = await User.findOne({ _id: user })
      .select("company")
      .populate(companyPopulate)
      .lean()
      .exec();

    if (!foundUser || !foundUser.company) {
      return res.status(404).json({ message: "Company not found" });
    }

    const includeDeleted =
      req.query.includeDeleted === "true" &&
      (await isTechDepartmentUser(user));
    const documents = foundUser.company[type] || [];

    return res.status(200).json({
      [type]: includeDeleted
        ? documents
        : documents.filter((document) => !document.isDeleted),
    });
  } catch (error) {
    next(error);
  }
};

const uploadDepartmentDocument = async (req, res, next) => {
  const { documentName, type } = req.body;
  const file = req.file;
  const user = req.user;
  const { departmentId } = req.params;

  if (!file) {
    return res.status(400).json({ message: "No file uploaded" });
  }

  try {
    if (!["sop", "policy"].includes(type)) {
      return res.status(400).json({
        message: "Invalid document type. Allowed values: sop, policy",
      });
    }

    const allowedMimeTypes = [
      "application/pdf",
      "application/msword",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    ];

    if (!allowedMimeTypes.includes(file.mimetype)) {
      return res.status(400).json({
        message: "Invalid file type. Allowed types: PDF, DOC, DOCX",
      });
    }

    const foundUser = await User.findOne({ _id: user })
      .select("company")
      .populate([{ path: "company", select: "companyName" }])
      .lean()
      .exec();

    if (!foundUser || !foundUser.company) {
      return res.status(404).json({ message: "User's company not found" });
    }

    const foundCompany = await Company.findOne({ _id: foundUser.company })
      .select("selectedDepartments")
      .populate([{ path: "selectedDepartments.department", select: "name" }])
      .lean()
      .exec();

    if (!foundCompany) {
      return res.status(404).json({ message: "Company not found" });
    }

    const department = foundCompany.selectedDepartments.find(
      (dept) => dept.department._id.toString() === departmentId,
    );

    if (!department) {
      return res
        .status(404)
        .json({ message: "Department not found in selectedDepartments" });
    }

    let processedBuffer = file.buffer;
    const originalFilename = file.originalname;

    if (file.mimetype === "application/pdf") {
      const pdfDoc = await PDFDocument.load(file.buffer);
      pdfDoc.setTitle(
        originalFilename ? originalFilename.split(".")[0] : "Untitled",
      );
      processedBuffer = await pdfDoc.save();
    }

    const response = await handleDocumentUpload(
      processedBuffer,
      `${foundUser.company.companyName}/departments/${department.department.name}/documents/${type}`,
      originalFilename,
    );

    if (!response.public_id) {
      return res.status(500).json({ message: "Failed to upload document" });
    }

    const updateField =
      type === "sop"
        ? "selectedDepartments.$.sop"
        : "selectedDepartments.$.policies";

    const updatedCompany = await Company.findOneAndUpdate(
      {
        _id: foundUser.company._id,
        "selectedDepartments.department": departmentId,
      },
      {
        $push: {
          [updateField]: {
            name: documentName,
            documentLink: response.secure_url,
            documentId: response.public_id,
            isActive: true,
          },
        },
      },
      { new: true },
    ).exec();

    if (!updatedCompany) {
      return res
        .status(500)
        .json({ message: "Failed to update document field" });
    }

    return res.status(200).json({
      message: `${type.toUpperCase()} uploaded successfully for ${
        department.department.name
      } department`,
    });
  } catch (error) {
    next(error);
  }
};

const updateDepartmentDocument = async (req, res, next) => {
  const { newName, documentId, isActive } = req.body;
  const userId = req.user;

  try {
    if (!mongoose.Types.ObjectId.isValid(documentId)) {
      return res.status(400).json({ message: "Invalid document ID" });
    }

    if (newName === undefined && typeof isActive !== "boolean") {
      return res.status(400).json({
        message: "Document name or active status is required",
      });
    }

    // 1) Fetch the user's company reference
    const foundUser = await User.findById(userId).select("company").lean();
    if (!foundUser?.company) {
      return res.status(404).json({ message: "Company not found" });
    }

    // 2) Load the full Company document
    const company = await Company.findById(foundUser.company);
    if (!company) {
      return res.status(404).json({ message: "Company data missing" });
    }

    let targetDocument = null;

    for (const dept of company.selectedDepartments) {
      const sopDoc = dept.sop?.find((doc) => doc._id.toString() === documentId);
      if (sopDoc) {
        targetDocument = sopDoc;
        break;
      }

      const policyDoc = dept.policies?.find(
        (doc) => doc._id.toString() === documentId,
      );
      if (policyDoc) {
        targetDocument = policyDoc;
        break;
      }
    }

    if (!targetDocument) {
      return res.status(404).json({ message: "Document not found" });
    }

    if (targetDocument.isDeleted) {
      return res.status(400).json({
        message: "Restore the document before editing it",
      });
    }

    if (newName !== undefined) targetDocument.name = newName;
    if (typeof isActive === "boolean") targetDocument.isActive = isActive;
    targetDocument.updatedAt = new Date();

    await company.save({ validateBeforeSave: false });
    return res.status(200).json({
      message:
        typeof isActive === "boolean"
          ? `Document marked as ${isActive ? "active" : "inactive"} successfully`
          : "Document name updated successfully",
    });
  } catch (error) {
    next(error);
  }
};

const deleteDepartmentDocument = async (req, res, next) => {
  const userId = req.user;
  const { documentId, action = "mark-inactive" } = req.body;

  try {
    if (!mongoose.Types.ObjectId.isValid(documentId)) {
      return res.status(400).json({ message: "Invalid document ID" });
    }

    if (
      !["mark-inactive", "delete", "restore", "permanent-delete"].includes(
        action,
      )
    ) {
      return res.status(400).json({ message: "Invalid document action" });
    }

    const foundUser = await User.findById(userId).select("company").lean();
    if (!foundUser?.company) {
      return res.status(404).json({ message: "Company not found" });
    }

    const company = await Company.findById(foundUser.company);
    if (!company || !company.selectedDepartments?.length) {
      return res
        .status(404)
        .json({ message: "Company or departments not found" });
    }

    let targetDocument = null;

    for (const dept of company.selectedDepartments) {
      const sopDoc = dept.sop?.find((doc) => doc._id.toString() === documentId);
      if (sopDoc) {
        targetDocument = sopDoc;
        break;
      }

      const policyDoc = dept.policies?.find(
        (doc) => doc._id.toString() === documentId,
      );
      if (policyDoc) {
        targetDocument = policyDoc;
        break;
      }
    }

    if (!targetDocument) {
      return res
        .status(404)
        .json({ message: "Document not found in departments" });
    }

    const isTechUser = await isTechDepartmentUser(userId);
    const documentAction =
      action === "delete" && isTechUser ? "permanent-delete" : action;
    if (["restore", "permanent-delete"].includes(documentAction) && !isTechUser) {
      return res.status(403).json({
        message:
          "Only Tech Department users can restore or permanently delete documents",
      });
    }

    let message = "Document marked as inactive successfully";

    if (documentAction === "delete") {
      if (targetDocument.isDeleted) {
        return res.status(400).json({ message: "Document is already deleted" });
      }
      targetDocument.isDeleted = true;
      targetDocument.isActive = false;
      targetDocument.deletedAt = new Date();
      targetDocument.deletedBy = userId;
      targetDocument.updatedAt = new Date();
      message = "Document deleted successfully";
    } else if (documentAction === "restore") {
      if (!targetDocument.isDeleted) {
        return res.status(400).json({ message: "Document is not deleted" });
      }
      targetDocument.isDeleted = false;
      targetDocument.isActive = true;
      targetDocument.deletedAt = undefined;
      targetDocument.deletedBy = undefined;
      targetDocument.updatedAt = new Date();
      message = "Document restored successfully";
    } else if (documentAction === "permanent-delete") {
      if (targetDocument.documentId) {
        await handleDocumentDelete(targetDocument.documentId);
      }
      targetDocument.deleteOne();
      message = "Document permanently deleted successfully";
    } else {
      targetDocument.isActive = false;
      targetDocument.updatedAt = new Date();
    }

    await company.save({ validateBeforeSave: false });

    return res.status(200).json({ message });
  } catch (error) {
    next(error);
  }
};

const getDepartmentDocuments = async (req, res, next) => {
  try {
    const companyId = req.company;
    const { departmentId } = req.query;
    const { type } = req.query;
    const includeDeleted =
      req.query.includeDeleted === "true" &&
      (await isTechDepartmentUser(req.user));

    if (!departmentId) {
      return res.status(400).json({ message: "Department ID is required" });
    }

    const companyData = await Company.findOne({ _id: companyId })
      .populate([
        {
          path: "selectedDepartments.sop.deletedBy",
          select: "firstName lastName employeeName name email",
        },
        {
          path: "selectedDepartments.policies.deletedBy",
          select: "firstName lastName employeeName name email",
        },
      ])
      .lean()
      .exec();
    const department = companyData?.selectedDepartments?.find(
      (dept) => dept.department.toString() === departmentId,
    );

    if (!department) {
      return res.status(404).json({ message: "Department not found" });
    }

    const sopDocuments = Array.isArray(department.sop)
      ? department.sop.filter(
          (document) => includeDeleted || !document.isDeleted,
        )
      : [];
    const policyDocuments = Array.isArray(department.policies)
      ? department.policies.filter(
          (document) => includeDeleted || !document.isDeleted,
        )
      : [];
    const hasSOP = sopDocuments.length > 0;
    const hasPolicies = policyDocuments.length > 0;

    // Check based on 'type'
    if (type) {
      if (type === "sop") {
        if (!hasSOP) {
          return res
            .status(404)
            .json({ message: "No SOP documents found for this department" });
        }
        return res
          .status(200)
          .json({ documents: { sopDocuments } });
      } else if (type === "policies") {
        if (!hasPolicies) {
          return res
            .status(404)
            .json({ message: "No policy documents found for this department" });
        }
        return res
          .status(200)
          .json({ documents: { policyDocuments } });
      } else {
        return res.status(400).json({
          message: "Invalid document type. Must be 'sop' or 'policies'",
        });
      }
    }

    // If no type provided, return both if available
    if (!hasSOP && !hasPolicies) {
      return res
        .status(404)
        .json({ message: "No documents found for this department" });
    }

    const response = {};
    if (hasSOP) response.sopDocuments = sopDocuments;
    if (hasPolicies) response.policyDocuments = policyDocuments;

    return res.status(200).json({ documents: response });
  } catch (error) {
    next(error);
  }
};

const addCompanyKyc = async (req, res, next) => {
  try {
    const { type, documentName, nameOfDirector } = req.body;
    const companyId = req.company;

    if (!companyId || !type) {
      return res
        .status(400)
        .json({ message: "companyId and type are required" });
    }

    if (!req.file) {
      return res.status(400).json({ message: "No file uploaded" });
    }

    const { originalname, buffer } = req.file;
    const uploads = [];
    const company = await Company.findOne({ _id: companyId });

    if (!company) {
      return res.status(404).json({ message: "Company not found" });
    }

    const now = new Date(); // For timestamps
    let updatedFields = {};
    let uploadResult;

    if (type === "companyKyc") {
      let kycDocs = company.kycDetails.companyKyc || [];
      const existingIndex = kycDocs.findIndex(
        (doc) => doc.name === documentName,
      );
      let createdDate = now;

      if (existingIndex !== -1) {
        const oldDoc = kycDocs[existingIndex];
        await handleDocumentDelete(oldDoc.documentId);
        createdDate = oldDoc.createdDate || now; // Preserve createdDate
        kycDocs.splice(existingIndex, 1);
      }

      uploadResult = await handleDocumentUpload(
        buffer,
        `${company.companyName}/kyc/${type}/${documentName?.trim()}`,
        originalname,
      );

      const doc = {
        name: documentName,
        documentLink: uploadResult.secure_url,
        documentId: uploadResult.public_id,
        createdDate,
        updatedDate: now,
        isActive: true,
      };

      kycDocs.push(doc);
      uploads.push(doc);

      updatedFields["kycDetails.companyKyc"] = kycDocs;
    } else if (type === "directorKyc") {
      if (!nameOfDirector) {
        return res
          .status(400)
          .json({ message: "nameOfDirector is required for directorKyc" });
      }

      let directorKyc = company.kycDetails.directorKyc || [];
      let directorEntry = directorKyc.find(
        (d) => d.nameOfDirector === nameOfDirector,
      );

      if (!directorEntry) {
        directorEntry = {
          nameOfDirector,
          documents: [],
          isActive: true,
        };
        directorKyc.push(directorEntry);
      }

      const existingDocIndex = directorEntry.documents.findIndex(
        (doc) => doc.name === documentName,
      );

      let createdDate = now;

      if (existingDocIndex !== -1) {
        const oldDoc = directorEntry.documents[existingDocIndex];
        await handleDocumentDelete(oldDoc.documentId);
        createdDate = oldDoc.createdDate || now; // Preserve createdDate
        directorEntry.documents.splice(existingDocIndex, 1);
      }

      uploadResult = await handleDocumentUpload(
        buffer,
        `${
          company.companyName
        }/kyc/${type}/${nameOfDirector}/${documentName?.trim()}`,
        originalname,
      );

      const newDoc = {
        name: documentName,
        documentLink: uploadResult.secure_url,
        documentId: uploadResult.public_id,
        createdDate,
        updatedDate: now,
      };

      directorEntry.documents.push(newDoc);
      uploads.push(newDoc);

      // Update the full directorKyc array
      const updatedDirectorKyc = directorKyc.map((d) =>
        d.nameOfDirector === nameOfDirector ? directorEntry : d,
      );

      updatedFields["kycDetails.directorKyc"] = updatedDirectorKyc;
    } else {
      return res.status(400).json({
        message: "Invalid type: must be either 'companyKyc' or 'directorKyc'",
      });
    }

    await Company.findOneAndUpdate(
      { _id: companyId },
      { $set: updatedFields },
      { new: true },
    );

    res.status(200).json({
      message: "KYC details uploaded successfully",
      data: uploads,
    });
  } catch (error) {
    next(error);
  }
};

const updateCompanyKycDocument = async (req, res, next) => {
  try {
    const { type, currentDocumentName, documentName, nameOfDirector } =
      req.body;
    const companyId = req.company;

    if (
      !companyId ||
      !type ||
      !currentDocumentName?.trim() ||
      !documentName?.trim()
    ) {
      return res.status(400).json({
        message:
          "companyId, type, currentDocumentName and documentName are required",
      });
    }

    const company = await Company.findById(companyId).exec();

    if (!company) {
      return res.status(404).json({ message: "Company not found" });
    }

    const now = new Date();

    if (type === "companyKyc") {
      const kycDocs = company.kycDetails.companyKyc || [];
      const existingDoc = kycDocs.find(
        (doc) => doc.name === currentDocumentName,
      );

      if (!existingDoc) {
        return res.status(404).json({ message: "Document not found" });
      }

      existingDoc.name = documentName.trim();

      if (req.file) {
        if (existingDoc.documentId) {
          await handleDocumentDelete(existingDoc.documentId);
        }

        const uploadResult = await handleDocumentUpload(
          req.file.buffer,
          `${company.companyName}/kyc/${type}/${documentName?.trim()}`,
          req.file.originalname,
        );

        existingDoc.documentLink = uploadResult.secure_url;
        existingDoc.documentId = uploadResult.public_id;
      }

      existingDoc.updatedDate = now;
    } else if (type === "directorKyc") {
      if (!nameOfDirector) {
        return res
          .status(400)
          .json({ message: "nameOfDirector is required for directorKyc" });
      }

      const directorEntry = (company.kycDetails.directorKyc || []).find(
        (director) => director.nameOfDirector === nameOfDirector,
      );

      if (!directorEntry) {
        return res.status(404).json({ message: "Director entry not found" });
      }

      const existingDoc = (directorEntry.documents || []).find(
        (doc) => doc.name === currentDocumentName,
      );

      if (!existingDoc) {
        return res.status(404).json({ message: "Document not found" });
      }

      existingDoc.name = documentName.trim();

      if (req.file) {
        if (existingDoc.documentId) {
          await handleDocumentDelete(existingDoc.documentId);
        }

        const uploadResult = await handleDocumentUpload(
          req.file.buffer,
          `${company.companyName}/kyc/${type}/${nameOfDirector}/${documentName?.trim()}`,
          req.file.originalname,
        );

        existingDoc.documentLink = uploadResult.secure_url;
        existingDoc.documentId = uploadResult.public_id;
      }

      existingDoc.updatedDate = now;
    } else {
      return res.status(400).json({
        message: "Invalid type: must be either 'companyKyc' or 'directorKyc'",
      });
    }

    await company.save();

    return res.status(200).json({
      message: "KYC document updated successfully",
    });
  } catch (error) {
    next(error);
  }
};

const deleteCompanyKycDocument = async (req, res, next) => {
  try {
    const { type, nameOfDirector, documentName, documentLink } = req.body;
    if (
      !req.company ||
      !["companyKyc", "directorKyc"].includes(type) ||
      !documentName ||
      !documentLink ||
      (type === "directorKyc" && !nameOfDirector)
    ) {
      return res.status(400).json({ message: "Valid KYC document details are required" });
    }

    const company = await Company.findById(req.company).exec();
    if (!company) {
      return res.status(404).json({ message: "Company not found" });
    }

    let documents;
    if (type === "companyKyc") {
      if (company.kycDetails.companyKycEntry?.isDeleted || company.kycDetails.companyKycEntry?.permanentlyDeleted) {
        return res.status(404).json({ message: "Company KYC entry not found" });
      }
      documents = company.kycDetails.companyKyc;
    } else {
      const director = company.kycDetails.directorKyc.find(
        (entry) => entry.nameOfDirector === nameOfDirector && !entry.isDeleted,
      );
      if (!director) {
        return res.status(404).json({ message: "Director not found" });
      }
      documents = director.documents;
    }

    const documentIndex = documents.findIndex(
      (document) =>
        document.name?.trim() === documentName.trim() &&
        document.documentLink?.trim() === documentLink.trim(),
    );
    if (documentIndex === -1) {
      return res.status(404).json({ message: "Document not found" });
    }

    const document = documents[documentIndex];
    if (document.documentId) {
      await handleDocumentDelete(document.documentId);
    }
    documents.splice(documentIndex, 1);
    await company.save({ validateBeforeSave: false });

    return res.status(200).json({ message: "Document deleted successfully" });
  } catch (error) {
    next(error);
  }
};

const createCompanyKycEntry = async (req, res, next) => {
  try {
    const { type, nameOfDirector } = req.body;
    const companyId = req.company;

    if (!companyId || !type) {
      return res
        .status(400)
        .json({ message: "companyId and type are required" });
    }

    const company = await Company.findOne({ _id: companyId });

    if (!company) {
      return res.status(404).json({ message: "Company not found" });
    }

    if (type === "directorKyc") {
      if (!nameOfDirector || !nameOfDirector.trim()) {
        return res.status(400).json({ message: "Director name is required" });
      }

      const trimmedName = nameOfDirector.trim();
      const directorKyc = company.kycDetails.directorKyc || [];
      const exists = directorKyc.some(
        (director) =>
          director.nameOfDirector?.toLowerCase() === trimmedName.toLowerCase(),
      );

      if (exists) {
        return res.status(409).json({ message: "Director already exists" });
      }

      directorKyc.push({
        nameOfDirector: trimmedName,
        documents: [],
        isActive: true,
      });

      company.kycDetails.directorKyc = directorKyc;
      await company.save();

      return res.status(201).json({
        message: "Director KYC entry created successfully",
        data: {
          name: trimmedName,
          type,
          documents: [],
        },
      });
    }

    if (type === "companyKyc") {
      return res.status(201).json({
        message: "Company KYC entry is available",
        data: {
          name: "Company",
          type,
          documents: company.kycDetails.companyKyc || [],
        },
      });
    }

    return res.status(400).json({
      message: "Invalid type: must be either 'companyKyc' or 'directorKyc'",
    });
  } catch (error) {
    next(error);
  }
};

const updateCompanyKycEntryName = async (req, res, next) => {
  try {
    const { type, currentName, name } = req.body;
    const companyId = req.company;

    if (!companyId || !type || !currentName?.trim() || !name?.trim()) {
      return res.status(400).json({
        message: "companyId, type, currentName and name are required",
      });
    }

    const company = await Company.findById(companyId).exec();

    if (!company) {
      return res.status(404).json({ message: "Company not found" });
    }

    const trimmedName = name.trim();
    const trimmedCurrentName = currentName.trim();

    if (type === "companyKyc") {
      const currentCompanyLabel = company.companyName?.trim() || "Company";

      if (
        trimmedCurrentName.toLowerCase() !==
          currentCompanyLabel.toLowerCase() &&
        trimmedCurrentName.toLowerCase() !== "company"
      ) {
        return res.status(404).json({ message: "Company entry not found" });
      }

      company.companyName = trimmedName;
      await company.save();

      return res.status(200).json({
        message: "Company name updated successfully",
        data: {
          type,
          name: trimmedName,
        },
      });
    }

    if (type === "directorKyc") {
      const directorEntries = company.kycDetails.directorKyc || [];
      const directorEntry = directorEntries.find(
        (director) =>
          director.nameOfDirector?.trim().toLowerCase() ===
          trimmedCurrentName.toLowerCase(),
      );

      if (!directorEntry) {
        return res.status(404).json({ message: "Director entry not found" });
      }

      const duplicateEntry = directorEntries.find(
        (director) =>
          director.nameOfDirector?.trim().toLowerCase() ===
            trimmedName.toLowerCase() &&
          director.nameOfDirector?.trim().toLowerCase() !==
            trimmedCurrentName.toLowerCase(),
      );

      if (duplicateEntry) {
        return res.status(409).json({ message: "Director already exists" });
      }

      directorEntry.nameOfDirector = trimmedName;
      await company.save();

      return res.status(200).json({
        message: "Director name updated successfully",
        data: {
          type,
          name: trimmedName,
        },
      });
    }

    return res.status(400).json({
      message: "Invalid type: must be either 'companyKyc' or 'directorKyc'",
    });
  } catch (error) {
    next(error);
  }
};

const manageCompanyKycEntry = async (req, res, next) => {
  try {
    const { type, entryId, action = "delete" } = req.body;
    const companyId = req.company;

    if (!companyId || !["companyKyc", "directorKyc"].includes(type)) {
      return res.status(400).json({
        message: "companyId and a valid KYC entry type are required",
      });
    }

    if (!["delete", "restore", "permanent-delete"].includes(action)) {
      return res.status(400).json({ message: "Invalid KYC entry action" });
    }

    const isTechUser = await isTechDepartmentUser(req.user);
    const entryAction =
      action === "delete" && isTechUser ? "permanent-delete" : action;

    if (["restore", "permanent-delete"].includes(entryAction) && !isTechUser) {
      return res.status(403).json({
        message:
          "Only Tech Department users can restore or permanently delete KYC entries",
      });
    }

    const company = await Company.findById(companyId);
    if (!company) {
      return res.status(404).json({ message: "Company not found" });
    }

    let targetEntry;
    let documents = [];

    if (type === "directorKyc") {
      if (!entryId || !mongoose.Types.ObjectId.isValid(entryId)) {
        return res.status(400).json({ message: "Valid director entry ID is required" });
      }

      targetEntry = company.kycDetails.directorKyc.id(entryId);
      if (!targetEntry) {
        return res.status(404).json({ message: "Director KYC entry not found" });
      }
      documents = targetEntry.documents || [];
    } else {
      targetEntry = company.kycDetails.companyKycEntry;
      documents = company.kycDetails.companyKyc || [];

      if (targetEntry?.permanentlyDeleted) {
        return res.status(404).json({ message: "Company KYC entry not found" });
      }
    }

    if (entryAction === "delete") {
      if (targetEntry?.isDeleted) {
        return res.status(400).json({ message: "KYC entry is already deleted" });
      }

      targetEntry.isDeleted = true;
      targetEntry.isActive = false;
      targetEntry.deletedAt = new Date();
      targetEntry.deletedBy = req.user;
      await company.save({ validateBeforeSave: false });

      return res.status(200).json({
        message: "KYC entry deleted successfully",
        deletionType: "soft",
      });
    }

    if (entryAction === "restore") {
      if (!targetEntry?.isDeleted) {
        return res.status(400).json({ message: "KYC entry is not deleted" });
      }

      targetEntry.isDeleted = false;
      targetEntry.isActive = true;
      targetEntry.deletedAt = undefined;
      targetEntry.deletedBy = undefined;
      await company.save({ validateBeforeSave: false });

      return res.status(200).json({ message: "KYC entry restored successfully" });
    }

    await Promise.all(
      documents
        .filter((document) => document.documentId)
        .map((document) => handleDocumentDelete(document.documentId)),
    );

    if (type === "directorKyc") {
      targetEntry.deleteOne();
    } else {
      company.kycDetails.companyKyc = [];
      targetEntry.isDeleted = false;
      targetEntry.permanentlyDeleted = true;
      targetEntry.deletedAt = undefined;
      targetEntry.deletedBy = undefined;
    }

    await company.save({ validateBeforeSave: false });
    return res.status(200).json({
      message: "KYC entry permanently deleted successfully",
      deletionType: "permanent",
    });
  } catch (error) {
    next(error);
  }
};

const getCompanyKyc = async (req, res, next) => {
  try {
    const companyId = req.company;

    if (!companyId) {
      return res.status(400).json({ message: "companyId is required" });
    }

    const includeDeleted =
      req.query.includeDeleted === "true" &&
      (await isTechDepartmentUser(req.user));
    const company = await Company.findOne({ _id: companyId })
      .select("kycDetails companyName")
      .populate([
        {
          path: "kycDetails.companyKycEntry.deletedBy",
          select: "firstName lastName employeeName name email",
        },
        {
          path: "kycDetails.directorKyc.deletedBy",
          select: "firstName lastName employeeName name email",
        },
      ])
      .lean();
    if (!company) {
      return res.status(404).json({ message: "Company not found" });
    }

    const companyKyc = (company.kycDetails.companyKyc || []).map((doc) => ({
      name: doc.name,
      documentLink: doc.documentLink,
      documentId: doc.documentId,
      createdDate: doc.createdDate,
      updatedDate: doc.updatedDate,
      isActive: doc.isActive,
    }));

    const companyKycEntry = company.kycDetails.companyKycEntry || {};
    const showCompanyEntry =
      !companyKycEntry.permanentlyDeleted &&
      (includeDeleted || !companyKycEntry.isDeleted);

    const directorKyc = (company.kycDetails.directorKyc || [])
      .filter((director) => includeDeleted || !director.isDeleted)
      .map((director) => ({
        _id: director._id,
        nameOfDirector: director.nameOfDirector,
        isActive: director.isActive,
        isDeleted: Boolean(director.isDeleted),
        deletedAt: director.deletedAt,
        deletedBy: director.deletedBy,
        documents: (director.documents || []).map((doc) => ({
          name: doc.name,
          documentLink: doc.documentLink,
          documentId: doc.documentId,
          createdDate: doc.createdDate,
          updatedDate: doc.updatedDate,
        })),
      }));

    res.status(200).json({
      data: {
        companyName: company.companyName,
        companyKyc,
        companyKycEntry: showCompanyEntry
          ? {
              isDeleted: Boolean(companyKycEntry.isDeleted),
              deletedAt: companyKycEntry.deletedAt,
              deletedBy: companyKycEntry.deletedBy,
            }
          : null,
        directorKyc,
      },
    });
  } catch (error) {
    next(error);
  }
};

const getComplianceDocuments = async (req, res, next) => {
  try {
    const companyId = req.company;

    if (!companyId) {
      return res.status(400).json({ message: "companyId is required" });
    }

    const includeDeleted =
      req.query.includeDeleted === "true" &&
      (await isTechDepartmentUser(req.user));
    const company = await Company.findById(companyId)
      .select("complianceDocuments")
      .populate({
        path: "complianceDocuments.deletedBy",
        select: "firstName lastName employeeName name email",
      })
      .lean();
    if (!company) {
      return res.status(404).json({ message: "Company not found" });
    }

    const documents = company.complianceDocuments || [];
    res.status(200).json({
      data: includeDeleted
        ? documents
        : documents.filter((document) => !document.isDeleted),
    });
  } catch (error) {
    next(error);
  }
};

const uploadComplianceDocument = async (req, res, next) => {
  try {
    const { documentName } = req.body;
    const companyId = req.company;

    if (!companyId || !documentName) {
      return res.status(400).json({
        message: "companyId and documentName are required",
      });
    }

    if (!req.file) {
      return res.status(400).json({ message: "No file uploaded" });
    }

    const { originalname, buffer } = req.file;
    const now = new Date();
    let createdDate = now;

    const company = await Company.findById(companyId);
    if (!company) {
      return res.status(404).json({ message: "Company not found" });
    }

    let docs = company.complianceDocuments || [];

    // Check if document with same name exists
    const existingIndex = docs.findIndex(
      (doc) =>
        doc.name?.trim().toLowerCase() === documentName.trim().toLowerCase(),
    );

    if (existingIndex !== -1) {
      const oldDoc = docs[existingIndex];
      if (oldDoc.isDeleted) {
        return res.status(409).json({
          message: "A deleted document with this name already exists",
        });
      }
      if (oldDoc.documentId) {
        await handleDocumentDelete(oldDoc.documentId);
      }
      createdDate = oldDoc.createdDate || now;
      docs.splice(existingIndex, 1); // remove old
    }

    // Upload to Cloudinary
    const uploadResult = await handleDocumentUpload(
      buffer,
      `${company.companyName?.trim()}/compliance/${documentName?.trim()}`,
      originalname,
    );

    const newDoc = {
      name: documentName,
      documentLink: uploadResult.secure_url,
      documentId: uploadResult.public_id,
      createdDate,
      updatedDate: now,
      isActive: true,
    };

    docs.push(newDoc);

    await Company.findByIdAndUpdate(
      companyId,
      { $set: { complianceDocuments: docs } },
      { new: true },
    );

    res.status(200).json({
      message: "Compliance document uploaded successfully",
      data: newDoc,
    });
  } catch (error) {
    next(error);
  }
};

const updateComplianceDocument = async (req, res, next) => {
  try {
    const { documentId, documentName } = req.body;
    const companyId = req.company;

    if (
      !companyId ||
      !mongoose.Types.ObjectId.isValid(documentId) ||
      !documentName?.trim()
    ) {
      return res.status(400).json({
        message: "Valid document ID and document name are required",
      });
    }

    const company = await Company.findById(companyId);
    if (!company) {
      return res.status(404).json({ message: "Company not found" });
    }

    const document = company.complianceDocuments.id(documentId);
    if (!document || document.isDeleted) {
      return res.status(404).json({ message: "Active document not found" });
    }

    const trimmedName = documentName.trim();
    const duplicate = company.complianceDocuments.some(
      (item) =>
        item._id.toString() !== documentId &&
        item.name?.trim().toLowerCase() === trimmedName.toLowerCase(),
    );
    if (duplicate) {
      return res.status(409).json({
        message: "A compliance document with this name already exists",
      });
    }

    if (req.file) {
      const uploadResult = await handleDocumentUpload(
        req.file.buffer,
        `${company.companyName?.trim()}/compliance/${trimmedName}`,
        req.file.originalname,
      );

      if (document.documentId) {
        await handleDocumentDelete(document.documentId);
      }
      document.documentLink = uploadResult.secure_url;
      document.documentId = uploadResult.public_id;
    }

    document.name = trimmedName;
    document.updatedDate = new Date();
    await company.save({ validateBeforeSave: false });

    return res.status(200).json({
      message: "Compliance document updated successfully",
    });
  } catch (error) {
    next(error);
  }
};

const manageComplianceDocument = async (req, res, next) => {
  try {
    const { documentId, action = "delete" } = req.body;

    if (!mongoose.Types.ObjectId.isValid(documentId)) {
      return res.status(400).json({ message: "Valid document ID is required" });
    }
    if (!["delete", "restore", "permanent-delete"].includes(action)) {
      return res.status(400).json({ message: "Invalid document action" });
    }

    const isTechUser = await isTechDepartmentUser(req.user);
    const documentAction =
      action === "delete" && isTechUser ? "permanent-delete" : action;

    if (
      ["restore", "permanent-delete"].includes(documentAction) &&
      !isTechUser
    ) {
      return res.status(403).json({
        message:
          "Only Tech Department users can restore or permanently delete compliance documents",
      });
    }

    const company = await Company.findById(req.company);
    if (!company) {
      return res.status(404).json({ message: "Company not found" });
    }

    const document = company.complianceDocuments.id(documentId);
    if (!document) {
      return res.status(404).json({ message: "Compliance document not found" });
    }

    if (documentAction === "delete") {
      if (document.isDeleted) {
        return res.status(400).json({ message: "Document is already deleted" });
      }
      document.isDeleted = true;
      document.isActive = false;
      document.deletedAt = new Date();
      document.deletedBy = req.user;
      await company.save({ validateBeforeSave: false });

      return res.status(200).json({
        message: "Compliance document deleted successfully",
        deletionType: "soft",
      });
    }

    if (documentAction === "restore") {
      if (!document.isDeleted) {
        return res.status(400).json({ message: "Document is not deleted" });
      }
      document.isDeleted = false;
      document.isActive = true;
      document.deletedAt = undefined;
      document.deletedBy = undefined;
      await company.save({ validateBeforeSave: false });

      return res.status(200).json({
        message: "Compliance document restored successfully",
      });
    }

    if (document.documentId) {
      await handleDocumentDelete(document.documentId);
    }
    document.deleteOne();
    await company.save({ validateBeforeSave: false });

    return res.status(200).json({
      message: "Compliance document permanently deleted successfully",
      deletionType: "permanent",
    });
  } catch (error) {
    next(error);
  }
};

// const handleDepartmentTemplateUpload = async (req, res, next) => {
//   try {
//     const { departmentId } = req.params;
//     const file = req.file;
//     const { company } = req;
//     const { documentName } = req.body;

//     if (!documentName) {
//       return res.status(400).json({ message: "Document name is required" });
//     }

//     // Check if file is present
//     if (!file) {
//       return res.status(400).json({ message: "No file uploaded" });
//     }

//     // Validate company
//     const foundCompany = await Company.findOne({ _id: company }).lean().exec();
//     if (!foundCompany) {
//       return res.status(404).json({ message: "Company not found" });
//     }

//     const foundDepartment = await Department.findOne({ _id: departmentId })
//       .lean()
//       .exec();

//     // Upload to Cloudinary
//     const uploadPath = `${foundCompany.companyName}/departments/${foundDepartment.name}/templates`;
//     const uploadedFile = await handleDocumentUpload(
//       file.buffer,
//       uploadPath,
//       file.originalname,
//     );

//     // Construct template object
//     const newTemplate = {
//       name: documentName,
//       documentLink: uploadedFile.secure_url,
//       documentId: uploadedFile.public_id,
//       isActive: true,
//       createdAt: new Date(),
//       updatedAt: null,
//     };

//     // Update the department
//     const updatedDepartment = await Department.findOneAndUpdate(
//       { _id: departmentId },
//       { $push: { templates: newTemplate } },
//       { new: true },
//     );

//     if (!updatedDepartment) {
//       return res.status(404).json({ message: "Department not found" });
//     }

//     return res.status(200).json({
//       message: "Template uploaded successfully",
//     });
//   } catch (error) {
//     next(error);
//   }
// };

const handleDepartmentTemplateUpload = async (req, res, next) => {
  try {
    const { departmentId } = req.params;
    const { documentName } = req.body;
    const { company } = req;
    const file = req.file;

    // ---------- Basic validations ----------
    if (!documentName?.trim()) {
      return res.status(400).json({ message: "Document name is required" });
    }

    if (!file) {
      return res.status(400).json({ message: "No file uploaded" });
    }

    // ---------- File size validation ----------
    if (file.size > MAX_FILE_SIZE_BYTES) {
      return res.status(400).json({
        message: "File size exceeds 5MB limit",
      });
    }

    // ---------- CSV validation ----------
    const fileExt = path.extname(file.originalname).toLowerCase();

    console.info("Department template upload file metadata", {
      originalname: file.originalname,
      extension: fileExt,
      mimetype: file.mimetype,
      size: file.size,
      departmentId,
    });

    if (!isCsvTemplateFile(file)) {
      return res.status(400).json({
        message: "Only valid CSV files are allowed",
      });
    }

    // ---------- Validate company ----------
    const foundCompany = await Company.findById(company).lean();
    if (!foundCompany) {
      return res.status(404).json({ message: "Company not found" });
    }

    // ---------- Validate department ----------
    const foundDepartment = await Department.findById(departmentId);
    if (!foundDepartment) {
      return res.status(404).json({ message: "Department not found" });
    }

    // ---------- Enforce unique template name per department ----------
    const normalizedName = documentName.trim().toLowerCase();

    const nameExists = foundDepartment.templates?.some(
      (t) => t.name?.trim().toLowerCase() === normalizedName,
    );

    if (nameExists) {
      return res.status(409).json({
        message: "A template with this name already exists in the department",
      });
    }

    // ---------- Upload to Cloudinary ----------
    const uploadPath = `${foundCompany.companyName}/departments/${foundDepartment.name}/templates`;

    const uploadedFile = await handleDocumentUpload(
      file.buffer,
      uploadPath,
      file.originalname,
    );

    // ---------- Construct template ----------
    const newTemplate = {
      name: documentName.trim(),
      documentLink: uploadedFile.secure_url,
      documentId: uploadedFile.public_id,
      isActive: true,
      createdAt: new Date(),
    };

    // ---------- Persist ----------
    foundDepartment.templates.push(newTemplate);
    await foundDepartment.save();

    return res.status(200).json({
      message: "Template uploaded successfully",
      template: newTemplate,
    });
  } catch (error) {
    next(error);
  }
};

const getDepartmentTemplates = async (req, res, next) => {
  try {
    const { departmentId } = req.params;
    const foundDepartment = await Department.findOne({ _id: departmentId })
      .select("templates")
      .lean()
      .exec();
    if (!foundDepartment) {
      return res.status(404).json({ message: "Department not found" });
    }
    const templates = foundDepartment.templates;
    return res.status(200).json({ templates });
  } catch (error) {
    next(error);
  }
};

const updateDepartmentTemplateLastModifiedAt = async (req, res, next) => {
  try {
    const { departmentId, templateId, type = "" } = req.params;

    if (!type || !["download", "upload"].includes(type)) {
      return res
        .status(400)
        .json({ message: "Invalid type. Must be 'download' or 'upload'" });
    }

    if (!mongoose.Types.ObjectId.isValid(departmentId)) {
      return res.status(400).json({ message: "Invalid department ID" });
    }

    if (!mongoose.Types.ObjectId.isValid(templateId)) {
      return res.status(400).json({ message: "Invalid template ID" });
    }

    let department = await Department.findById(departmentId);
    let template = department?.templates?.id(templateId) || null;

    if (!template && departmentId === TECH_DEPARTMENT_ID) {
      const fallbackDepartment = await Department.findOne({
        $or: [{ "templates._id": templateId }, { "templates.documentId": templateId }],
      });

      if (fallbackDepartment) {
        department = fallbackDepartment;
        template =
          fallbackDepartment.templates.id(templateId) ||
          fallbackDepartment.templates.find(
            (item) =>
              item.documentId === templateId ||
              item.name?.trim().toLowerCase() === String(templateId).trim().toLowerCase(),
          ) ||
          null;
      }
    }

    if (!department || !template) {
      if (departmentId === TECH_DEPARTMENT_ID) {
        return res.status(200).json({
          message: "Template update skipped for tech department.",
          downloadedAt: null,
          uploadedAt: null,
          templateId,
        });
      }

      return res.status(404).json({ message: "Template not found" });
    }

    if (type === "download") {
      template.downloadedAt = new Date();
    } else if (type === "upload") {
      template.uploadedAt = new Date();
    }

    await department.save({ validateBeforeSave: false });

    return res.status(200).json({
      message: "Template last modified date updated successfully",
      downloadedAt: template.downloadedAt,
      uploadedAt: template.uploadedAt,
      templateId: template._id,
    });
  } catch (error) {
    next(error);
  }
};

const deleteDepartmentTemplate = async (req, res, next) => {
  try {
    const { departmentId, documentId } = req.query;

    // Find the department
    const department = await Department.findOne({ departmentId });
    if (!department) {
      return res.status(404).json({ message: "Department not found" });
    }

    // Find the specific template
    const template = department.templates.find(
      (t) => t.documentId === documentId,
    );

    if (!template) {
      return res.status(404).json({ message: "Template not found" });
    }

    // Toggle active status
    template.isActive = !template.isActive;
    template.updatedAt = new Date();

    await department.save({ validateBeforeSave: false });

    res.status(200).json({
      message: `Template ${
        template.isActive ? "activated" : "deactivated"
      } successfully`,
    });
  } catch (error) {
    next(error);
  }
};

const updateDepartmentTemplate = async (req, res, next) => {
  try {
    const { departmentId, templateId } = req.query;
    const { documentName } = req.body;
    const file = req.file;
    const { company } = req;

    if (!file) {
      return res.status(400).json({ message: "No file uploaded" });
    }

    if (file.size > MAX_FILE_SIZE_BYTES) {
      return res.status(400).json({
        message: "File size exceeds 5MB limit",
      });
    }

    if (!isCsvTemplateFile(file)) {
      return res.status(400).json({
        message: "Only valid CSV files are allowed",
      });
    }

    // Fetch company
    const foundCompany = await Company.findById(company).lean().exec();
    if (!foundCompany) {
      return res.status(404).json({ message: "Company not found" });
    }

    // Fetch department
    const department = await Department.findById(departmentId);
    if (!department) {
      return res.status(404).json({ message: "Department not found" });
    }

    // Find template by _id
    const template = department.templates.id(templateId);
    if (!template) {
      return res.status(404).json({ message: "Template not found" });
    }

    // Delete old document from Cloudinary
    await handleDocumentDelete(template.documentId);

    // Upload new document
    const uploadPath = `${foundCompany.companyName}/departments/${department.name}/templates`;
    const uploadedFile = await handleDocumentUpload(
      file.buffer,
      uploadPath,
      file.originalname,
    );

    // Update template fields
    template.name = documentName;
    template.documentLink = uploadedFile.secure_url;
    template.documentId = uploadedFile.public_id;
    template.updatedAt = new Date();
    template.lastmodifiedAt = new Date();

    // Save updated department
    await department.save();

    return res.status(200).json({
      message: "Template updated successfully",
      updatedTemplate: template,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  uploadCompanyDocument,
  getCompanyDocuments,
  uploadDepartmentDocument,
  getDepartmentDocuments,
  addCompanyKyc,
  createCompanyKycEntry,
  updateCompanyKycDocument,
  deleteCompanyKycDocument,
  getCompanyKyc,
  getComplianceDocuments,
  uploadComplianceDocument,
  updateComplianceDocument,
  manageComplianceDocument,
  updateCompanyDocument,
  toggleCompanyDocumentStatus,
  restoreCompanyDocument,
  updateDepartmentDocument,
  deleteDepartmentDocument,
  handleDepartmentTemplateUpload,
  getDepartmentTemplates,
  deleteDepartmentTemplate,
  updateCompanyKycEntryName,
  manageCompanyKycEntry,
  updateDepartmentTemplate,
  updateDepartmentTemplateLastModifiedAt,
};
