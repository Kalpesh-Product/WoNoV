const mongoose = require("mongoose");
const generalAgreementDocumentSchema = new mongoose.Schema(
  {
    name: String,
    url: String,
    documentId: String,
  },
  { timestamps: true }
);

const generalAgreementSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
  },
  documents: [generalAgreementDocumentSchema],
  isDeleted: {
    type: Boolean,
    default: false,
  },
  deletedAt: {
    type: Date,
    default: null,
  },
  deletedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "UserData",
    default: null,
  },
});

const GeneralAgreement = mongoose.model(
  "GeneralAgreement",
  generalAgreementSchema
);
module.exports = GeneralAgreement;
