const mongoose = require("mongoose");

const alternateRevenueSchema = new mongoose.Schema(
  {
    particulars: {
      type: String,
      required: true,
    },
    company: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Company",
    },
    name: {
      type: String,
      required: true,
    },
    clientInvoiceName: {
      type: String,
    },
    taxableAmount: {
      type: Number,
      required: true,
    },
    gst: {
      type: Number,
      required: true,
    },
    invoiceAmount: {
      type: Number,
      required: true,
    },
    invoiceCreationDate: {
      type: Date,
      required: true,
    },
    documentType: {
      type: String,
      enum: ["Invoice", "Credit Note"],
    },
    invoicePaidDate: {
      type: Date,
      // required: true,
    },
    invoice: {
      name: String,
      link: String,
      id: String,
      date: Date,
    },
    invoiceUploadedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "UserData",
    },
    status: {
      type: String,
      default: "Unpaid",
      enum: ["Paid", "Unpaid"],
    },
  },
  {
    timestamps: true,
  },
);

alternateRevenueSchema.index({ company: 1 });
// alternateRevenueSchema.index({ company: 1, invoiceCreationDate: 1 });

const AlternateRevenue = mongoose.model(
  "AlternateRevenue",
  alternateRevenueSchema,
);
module.exports = AlternateRevenue;
