const Company = require("../../models/hr/Company");
const LegalDocument = require("../../models/finance/LegalDocument");
const {
  handleDocumentUpload,
  handleDocumentDelete,
  handleDocumentDownload,
} = require("../../config/s3Config");

const crc32Table = Uint32Array.from({ length: 256 }, (_, value) => {
  let crc = value;
  for (let bit = 0; bit < 8; bit += 1) {
    crc = crc & 1 ? 0xedb88320 ^ (crc >>> 1) : crc >>> 1;
  }
  return crc >>> 0;
});

const getCrc32 = (buffer) => {
  let crc = 0xffffffff;
  for (const byte of buffer) {
    crc = crc32Table[(crc ^ byte) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
};

const makeZip = (files) => {
  const localParts = [];
  const centralParts = [];
  let localOffset = 0;

  files.forEach(({ name, data }) => {
    const fileName = Buffer.from(name, "utf8");
    const contents = Buffer.isBuffer(data) ? data : Buffer.from(data, "utf8");
    const crc = getCrc32(contents);
    const localHeader = Buffer.alloc(30 + fileName.length);
    localHeader.writeUInt32LE(0x04034b50, 0);
    localHeader.writeUInt16LE(20, 4);
    localHeader.writeUInt16LE(0x0800, 6);
    localHeader.writeUInt16LE(0, 8);
    localHeader.writeUInt16LE(0, 10);
    localHeader.writeUInt16LE(0x0021, 12);
    localHeader.writeUInt32LE(crc, 14);
    localHeader.writeUInt32LE(contents.length, 18);
    localHeader.writeUInt32LE(contents.length, 22);
    localHeader.writeUInt16LE(fileName.length, 26);
    localHeader.writeUInt16LE(0, 28);
    fileName.copy(localHeader, 30);
    localParts.push(localHeader, contents);

    const centralHeader = Buffer.alloc(46 + fileName.length);
    centralHeader.writeUInt32LE(0x02014b50, 0);
    centralHeader.writeUInt16LE(20, 4);
    centralHeader.writeUInt16LE(20, 6);
    centralHeader.writeUInt16LE(0x0800, 8);
    centralHeader.writeUInt16LE(0, 10);
    centralHeader.writeUInt16LE(0, 12);
    centralHeader.writeUInt16LE(0x0021, 14);
    centralHeader.writeUInt32LE(crc, 16);
    centralHeader.writeUInt32LE(contents.length, 20);
    centralHeader.writeUInt32LE(contents.length, 24);
    centralHeader.writeUInt16LE(fileName.length, 28);
    centralHeader.writeUInt16LE(0, 30);
    centralHeader.writeUInt16LE(0, 32);
    centralHeader.writeUInt16LE(0, 34);
    centralHeader.writeUInt16LE(0, 36);
    centralHeader.writeUInt32LE(0, 38);
    centralHeader.writeUInt32LE(localOffset, 42);
    fileName.copy(centralHeader, 46);
    centralParts.push(centralHeader);
    localOffset += localHeader.length + contents.length;
  });

  const centralDirectory = Buffer.concat(centralParts);
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0);
  end.writeUInt16LE(0, 4);
  end.writeUInt16LE(0, 6);
  end.writeUInt16LE(files.length, 8);
  end.writeUInt16LE(files.length, 10);
  end.writeUInt32LE(centralDirectory.length, 12);
  end.writeUInt32LE(localOffset, 16);
  end.writeUInt16LE(0, 20);

  return Buffer.concat([...localParts, centralDirectory, end]);
};

const getLegalDocuments = async (req, res, next) => {
  try {
    const documents = await LegalDocument.find({ company: req.company })
      .sort({ createdAt: 1 })
      .lean();
    return res.json(documents);
  } catch (error) {
    return next(error);
  }
};

const createLegalDocument = async (req, res, next) => {
  let uploadedDocument;
  try {
    const { title, documentType } = req.body;
    if (!req.file || !title?.trim() || !documentType?.trim()) {
      return res.status(400).json({
        message: "Document file, title and document type are required",
      });
    }

    const company = await Company.findById(req.company)
      .select("companyName")
      .lean();
    if (!company) return res.status(404).json({ message: "Company not found" });

    uploadedDocument = await handleDocumentUpload(
      req.file.buffer,
      `${company.companyName}/legal-documents`,
      req.file.originalname
    );

    const document = await LegalDocument.create({
      company: req.company,
      location: req.body.location || "",
      unit: req.body.unit || "",
      unitName: req.body.unitName || "",
      building: req.body.building || "",
      companyId: req.body.companyId || "",
      companyName: req.body.companyName || "",
      department: req.body.department || "",
      departmentName: req.body.departmentName || "",
      person: req.body.person || "",
      departmentMember: req.body.departmentMember || "",
      assignedTo: req.body.assignedTo || "",
      title: title.trim(),
      documentType: documentType.trim(),
      document: req.file.originalname,
      documentUrl: uploadedDocument.secure_url,
      documentId: uploadedDocument.public_id,
      assignedBy: req.body.assignedBy || "",
      editedAt: req.body.editedAt || "",
    });

    return res.status(201).json({ document });
  } catch (error) {
    if (uploadedDocument?.public_id) {
      await handleDocumentDelete(uploadedDocument.public_id).catch(() => {});
    }
    return next(error);
  }
};

const updateLegalDocument = async (req, res, next) => {
  let replacementUpload;
  try {
    const document = await LegalDocument.findOne({
      _id: req.params.id,
      company: req.company,
    });
    if (!document) return res.status(404).json({ message: "Document not found" });

    const { title, documentType } = req.body;
    if (!title?.trim() || !documentType?.trim()) {
      return res.status(400).json({
        message: "Document title and document type are required",
      });
    }

    if (req.file) {
      const company = await Company.findById(req.company)
        .select("companyName")
        .lean();
      if (!company) return res.status(404).json({ message: "Company not found" });
      replacementUpload = await handleDocumentUpload(
        req.file.buffer,
        `${company.companyName}/legal-documents`,
        req.file.originalname
      );
    }

    Object.assign(document, {
      location: req.body.location || "",
      unit: req.body.unit || "",
      unitName: req.body.unitName || "",
      building: req.body.building || "",
      companyId: req.body.companyId || "",
      companyName: req.body.companyName || "",
      department: req.body.department || "",
      departmentName: req.body.departmentName || "",
      person: req.body.person || "",
      departmentMember: req.body.departmentMember || "",
      assignedTo: req.body.assignedTo || "",
      title: title.trim(),
      documentType: documentType.trim(),
      assignedBy: req.body.assignedBy || document.assignedBy,
      editedAt: req.body.editedAt || "",
    });

    if (replacementUpload) {
      const oldDocumentId = document.documentId;
      document.document = req.file.originalname;
      document.documentUrl = replacementUpload.secure_url;
      document.documentId = replacementUpload.public_id;
      await document.save();
      if (oldDocumentId) {
        await handleDocumentDelete(oldDocumentId).catch((cleanupError) => {
          console.error("Failed to remove replaced legal document:", cleanupError);
        });
      }
    } else {
      await document.save();
    }

    return res.json({ document });
  } catch (error) {
    if (replacementUpload?.public_id) {
      await handleDocumentDelete(replacementUpload.public_id).catch(() => {});
    }
    return next(error);
  }
};

const deleteLegalDocument = async (req, res, next) => {
  try {
    const document = await LegalDocument.findOne({
      _id: req.params.id,
      company: req.company,
    });
    if (!document) return res.status(404).json({ message: "Document not found" });
    if (document.documentId) await handleDocumentDelete(document.documentId);
    await document.deleteOne();
    return res.json({ message: "Document deleted successfully" });
  } catch (error) {
    return next(error);
  }
};

const downloadLegalDocument = async (req, res, next) => {
  try {
    const document = await LegalDocument.findOne({
      _id: req.params.id,
      company: req.company,
    }).lean();
    if (!document) return res.status(404).json({ message: "Document not found" });
    if (!document.documentId) {
      return res.status(404).json({ message: "Stored file was not found" });
    }

    const file = await handleDocumentDownload(document.documentId);
    const originalFile = Buffer.from(await file.Body.transformToByteArray());
    const srNo = await LegalDocument.countDocuments({
      company: req.company,
      createdAt: { $lte: document.createdAt },
    });
    const details = {
      srNo,
      id: String(document._id),
      company: String(document.company),
      location: document.location,
      unit: document.unit,
      unitName: document.unitName,
      building: document.building,
      companyId: document.companyId,
      companyName: document.companyName,
      department: document.department,
      departmentName: document.departmentName,
      person: document.person,
      departmentMember: document.departmentMember,
      assignedTo: document.assignedTo,
      title: document.title,
      documentType: document.documentType,
      document: document.document,
      documentUrl: document.documentUrl,
      assignedBy: document.assignedBy,
      editedAt: document.editedAt,
      createdAt: document.createdAt,
      updatedAt: document.updatedAt,
    };
    const detailsText = Object.entries(details)
      .map(([key, value]) => `${key}: ${value == null || value === "" ? "-" : value}`)
      .join("\n");
    const fileName = document.document || "document";
    const safeBaseName = fileName.replace(/\.[^.]+$/, "").replace(/[\\/:*?"<>|]+/g, "_");
    const archive = makeZip([
      { name: fileName.replace(/[\\/:*?"<>|]+/g, "_") || "document", data: originalFile },
      { name: "document-details.txt", data: detailsText },
      { name: "document-details.json", data: JSON.stringify(details, null, 2) },
    ]);

    res.setHeader("Content-Type", "application/zip");
    res.attachment(`${safeBaseName || "document"}-with-details.zip`);
    return res.send(archive);
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  getLegalDocuments,
  createLegalDocument,
  updateLegalDocument,
  deleteLegalDocument,
  downloadLegalDocument,
};
