const mongoose = require("mongoose");

const legalDocumentSchema = new mongoose.Schema(
  {
    company: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Company",
      required: true,
      index: true,
    },
    location: {
      type: String,
      default: "",
    },
    unit: {
      type: String,
      default: "",
    },
    unitName: {
      type: String,
      default: "",
    },
    building: {
      type: String,
      default: "",
    },
    companyId: {
      type: String,
      default: "",
    },
    companyName: {
      type: String,
      default: "",
    },
    department: {
      type: String,
      default: "",
    },
    departmentName: {
      type: String,
      default: "",
    },
    person: {
      type: String,
      default: "",
    },
    departmentMember: {
      type: String,
      default: "",
    },
    assignedTo: {
      type: String,
      default: "",
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    documentType: {
      type: String,
      required: true,
      trim: true,
    },
    document: {
      type: String,
      required: true,
    },
    documentUrl: {
      type: String,
      required: true,
    },
    documentId: {
      type: String,
      default: "",
    },
    assignedBy: {
      type: String,
      default: "",
    },
    editedAt: {
      type: String,
      default: "",
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("LegalDocument", legalDocumentSchema);