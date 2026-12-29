const GeneralAgreement = require("../../models/finance/GeneralAgreement");
const Company = require("../../models/hr/Company");
const User = require("../../models/hr/UserData");

const {
  handleDocumentUpload,
  handleDocumentDelete,
} = require("../../config/s3Config");

const TECH_DEPARTMENT_ID = "6798ba9de469e809084e2494";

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

const getGeneralAgreements = async (req, res, next) => {
  try {
    const includeDeleted =
      req.query.includeDeleted === "true" &&
      (await isTechDepartmentUser(req.user));

    const query = includeDeleted
      ? {}
      : { isDeleted: { $ne: true } };

    let rows = await GeneralAgreement.find(query)
      .sort({ name: 1 })
      .lean();

    const hasGeneralAgreements = await GeneralAgreement.exists({});

    if (!rows.length && !hasGeneralAgreements) {
      const company = await Company.findById(req.company)
        .select("agreements")
        .lean();

      const legacyGroups = new Map();

      (company?.agreements || []).forEach((item) => {
        const name = item?.name?.trim();

        if (!name) return;

        const group = legacyGroups.get(name) || {
          name,
          documents: [],
        };

        if (item.documentLink && item.documentId) {
          group.documents.push({
            name,
            url: item.documentLink,
            documentId: item.documentId,
            createdAt: item.createdAt,
            updatedAt: item.updatedAt,
          });
        }

        legacyGroups.set(name, group);
      });

      if (legacyGroups.size) {
        await GeneralAgreement.insertMany([...legacyGroups.values()]);

        rows = await GeneralAgreement.find(query)
          .sort({ name: 1 })
          .lean();
      }
    }

    return res.json(rows);
  } catch (error) {
    return next(error);
  }
};

const createGeneralAgreement = async (req, res, next) => {
  try {
    const name = req.body.name?.trim();

    if (!name) {
      return res.status(400).json({
        message: "Agreement name is required",
      });
    }

    const existing = await GeneralAgreement.findOne({
      name,
      isDeleted: { $ne: true },
    });

    if (existing) {
      return res.status(409).json({
        message: "General agreement already exists",
      });
    }

    const agreement = await GeneralAgreement.create({
      name,
      documents: [],
    });

    return res.status(201).json({ agreement });
  } catch (error) {
    return next(error);
  }
};

const updateGeneralAgreement = async (req, res, next) => {
  try {
    const name = req.body.name?.trim();

    const agreement = await GeneralAgreement.findOne({
      _id: req.params.id,
      isDeleted: { $ne: true },
    });

    if (!agreement || !name) {
      return res.status(404).json({
        message: "General agreement not found",
      });
    }

    agreement.name = name;

    await agreement.save();

    return res.json({ agreement });
  } catch (error) {
    return next(error);
  }
};

const deleteGeneralAgreement = async (req, res, next) => {
  try {
    const agreement = await GeneralAgreement.findOne({
      _id: req.params.id,
    });

    if (!agreement) {
      return res.status(404).json({
        message: "General agreement not found",
      });
    }

    const isTechUser = await isTechDepartmentUser(req.user);

    if (isTechUser) {
      for (const document of agreement.documents) {
        if (document.documentId) {
          await handleDocumentDelete(document.documentId);
        }
      }

      await agreement.deleteOne();

      return res.json({
        message: "General agreement permanently deleted successfully",
        deletionType: "permanent",
      });
    }

    if (agreement.isDeleted) {
      return res.status(400).json({
        message: "General agreement is already deleted",
      });
    }

    agreement.isDeleted = true;
    agreement.deletedAt = new Date();
    agreement.deletedBy = req.user;

    await agreement.save();

    return res.json({
      message: "General agreement deleted successfully",
      deletionType: "soft",
    });
  } catch (error) {
    return next(error);
  }
};

const manageGeneralAgreement = async (req, res, next) => {
  try {
    const { action = "delete" } = req.body;

    if (action !== "restore") {
      return res.status(400).json({
        message: "Invalid general agreement action",
      });
    }

    if (!(await isTechDepartmentUser(req.user))) {
      return res.status(403).json({
        message: "Only Tech Department users can restore general agreements",
      });
    }

    const agreement = await GeneralAgreement.findById(req.params.id);

    if (!agreement) {
      return res.status(404).json({
        message: "General agreement not found",
      });
    }

    if (!agreement.isDeleted) {
      return res.status(400).json({
        message: "General agreement is not deleted",
      });
    }

    agreement.isDeleted = false;
    agreement.deletedAt = null;
    agreement.deletedBy = null;

    await agreement.save();

    return res.json({
      message: "General agreement restored successfully",
    });
  } catch (error) {
    return next(error);
  }
};

const addGeneralAgreementDocument = async (req, res, next) => {
  try {
    const { generalAgreementId, documentName } = req.body;

    if (!generalAgreementId || !documentName?.trim() || !req.file) {
      return res.status(400).json({
        message: "Agreement, document name and file are required",
      });
    }

    const [agreement, company] = await Promise.all([
      GeneralAgreement.findOne({
        _id: generalAgreementId,
        isDeleted: { $ne: true },
      }),

      Company.findById(req.company)
        .select("companyName")
        .lean(),
    ]);

    if (!agreement || !company) {
      return res.status(404).json({
        message: "General agreement not found",
      });
    }

    const upload = await handleDocumentUpload(
      req.file.buffer,
      `${company.companyName}/general-agreements/${agreement.name}`,
      req.file.originalname,
    );

    agreement.documents.push({
      name: documentName.trim(),
      url: upload.secure_url,
      documentId: upload.public_id,
    });

    await agreement.save();

    return res.status(201).json({ agreement });
  } catch (error) {
    return next(error);
  }
};

const updateGeneralAgreementDocument = async (req, res, next) => {
  try {
    const { generalAgreementId, documentId, documentName } = req.body;

    const agreement = await GeneralAgreement.findOne({
      _id: generalAgreementId,
      isDeleted: { $ne: true },
    });

    const document = agreement?.documents.id(documentId);

    if (!agreement || !document || !documentName?.trim()) {
      return res.status(404).json({
        message: "Agreement document not found",
      });
    }

    document.name = documentName.trim();

    if (req.file) {
      if (document.documentId) {
        await handleDocumentDelete(document.documentId);
      }

      const company = await Company.findById(req.company)
        .select("companyName")
        .lean();

      const upload = await handleDocumentUpload(
        req.file.buffer,
        `${company.companyName}/general-agreements/${agreement.name}`,
        req.file.originalname,
      );

      document.url = upload.secure_url;
      document.documentId = upload.public_id;
    }

    await agreement.save();

    return res.json({ agreement });
  } catch (error) {
    return next(error);
  }
};

const deleteGeneralAgreementDocument = async (req, res, next) => {
  try {
    const { generalAgreementId, documentId } = req.body;

    const agreement = await GeneralAgreement.findOne({
      _id: generalAgreementId,
      isDeleted: { $ne: true },
    });

    const document = agreement?.documents.id(documentId);

    if (!agreement || !document) {
      return res.status(404).json({
        message: "Agreement document not found",
      });
    }

    if (document.documentId) {
      await handleDocumentDelete(document.documentId);
    }

    agreement.documents.pull(documentId);

    await agreement.save();

    return res.json({
      message: "Agreement document deleted successfully",
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  getGeneralAgreements,
  createGeneralAgreement,
  updateGeneralAgreement,
  deleteGeneralAgreement,
  manageGeneralAgreement,
  addGeneralAgreementDocument,
  updateGeneralAgreementDocument,
  deleteGeneralAgreementDocument,
};