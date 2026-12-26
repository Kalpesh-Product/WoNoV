const mongoose = require("mongoose");

const coworkingClientRevenue = new mongoose.Schema(
  {
    // Explicit allocation for historical invoices without a client link.
    billingEntity: { type: String, enum: ["mustaro", "dempo"] },
    clients: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "CoworkingClient",
    },
    clientName: {
      type: String,
    },
    clientInvoiceName: {
      type: String,
    },
    channel: {
      type: String,
    },
    noOfDesks: {
      type: Number,
      // required: true,
    },
    deskRate: {
      type: Number,
      // required: true,
    },
    occupation: {
      type: String,
    },
    revenue: {
      type: Number,
      // required: true,
    },
    totalTerm: {
      type: Number, // In months or as required
    },
    dueTerm: {
      type: Number, // In months or as required
    },
    rentDate: {
      type: Date,
    },
    invoice: {
      name: {
        type: String,
      },
      link: {
        type: String,
      },
      id: {
        type: String,
      },
      date: {
        type: Date,
      },
    },
    documentType: {
      type: String,
      enum: ["Invoice", "Credit Note"],
    },
    invoiceUploadedAt: {
      type: Date,
    },
    invoiceUploadedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "UserData",
    },
    rentStatus: {
      type: String,
      // enum: ["paid", "unpaid", "partial"], // Consider enum: ['paid', 'unpaid', 'partial'] if applicable
    },
    isBulkUpload: {
      type: Boolean,
      default: false,
    },
    pastDueDate: {
      type: Date,
    },
    annualIncrement: {
      type: Number, // e.g. 10 for 10% increment
    },
    nextIncrementDate: {
      type: Date,
    },
    company: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Company",
    },
  },
  { timestamps: true },
);

coworkingClientRevenue.index({ company: 1 });
// coworkingClientRevenue.index({ company: 1, rentDate: 1 });

const CoworkingRevenue = mongoose.model(
  "CoworkingClientRevenue",
  coworkingClientRevenue,
);

module.exports = CoworkingRevenue;
