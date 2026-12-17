const mongoose = require("mongoose");

const workationRevenueSchema = new mongoose.Schema(
  {
    company: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Company",
    },
    nameOfClient: {
      type: String,
      required: true,
    },
    clientInvoiceName: {
      type: String,
    },
    client: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "WorkationClient",
    },
    particulars: {
      type: String,
      required: true,
    },
    taxableAmount: {
      type: Number,
      required: true,
    },
    status: {
      type: String,
    },
    gst: {
      type: Number,
      required: true,
    },
    totalAmount: {
      type: Number,
      required: true,
    },
    date: {
      type: Date,
      required: true,
    },
    documentType: {
      type: String,
      enum: ["Invoice", "Credit Note"],
    },
    invoice: {
      name: String,
      link: String,
      id: String,
      date: Date,
    },
    invoiceUploadedAt: Date,
    invoiceUploadedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "UserData",
    },
  },
  { timestamps: true },
);

workationRevenueSchema.index({ company: 1 });
// workationRevenueSchema.index({ company: 1, date: 1 });

const WorkationRevenue = mongoose.model(
  "WorkationRevenue",
  workationRevenueSchema,
);

module.exports = WorkationRevenue;
