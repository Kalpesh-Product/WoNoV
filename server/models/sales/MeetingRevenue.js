const mongoose = require("mongoose");

const meetingClientRevenueSchema = new mongoose.Schema(
  {
    //invoice date for internal batches, meeting start for external payments.
    date: {
      type: Date,
      required: true,
    },
    company: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Company",
    },
    client: {
      type: String,
      // required: true,
    },
    particulars: {
      type: String,
      required: true,
    },
    source: {
      type: String,
      enum: ["meeting-revenue", "day-pass"],
      default: "meeting-revenue",
    },
    billingEntity: {
      type: String,
      enum: ["mustaro", "dempo"],
    },
    unitsOrHours: {
      type: String,
      // required: true,
    },
    hoursBooked: {
      type: String,
      // required: true,
    },
    // meetingRoomName: {
    //   type: String,
    //   required: true,
    // },
    costPerHour: {
      type: Number,
      // required: true,
    },
    //field added in bulk upload
    meetingRoomName: {
      type: String,
      // required: true,
    },
    meeting: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Meeting",
    },
    meetingIds: {
      type: [{ type: mongoose.Schema.Types.ObjectId, ref: "Meeting" }],
      default: undefined,
    },
    meetingRangeStart: Date,
    meetingRangeEndExclusive: Date,
    discount: Number,
    paymentProof: {
      name: String,
      link: String,
      id: String,
    },
    taxable: {
      type: Number,
      // required: true,
    },
    gst: {
      type: Number,
      // required: true,
    },
    totalAmount: {
      type: Number,
      // required: true,
    },
    paymentDate: {
      type: Date,
      // required: false,
    },
    status: {
      type: String,
    },
    invoice: {
      name: String,
      link: String,
      id: String,
      date: Date,
    },
    documentType: {
      type: String,
      enum: ["Invoice", "Credit Note"],
    },
    invoiceUploadedAt: Date,
    invoiceUploadedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "UserData",
    },
    paymentVerification: {
      type: String,
      enum: ["Pending", "Under Review", "Verified", "Completed"],
    },
    financeStatus: {
      type: String,
      enum: ["Pending", "Upload Invoice", "Verified"],
      default: "Pending",
      // enum: ["Upload Invoice", "Verified"],
      // default: "Upload Invoice",
    },
    remarks: {
      type: String,
      // required: false,
    },
  },
  {
    timestamps: true,
  },
);

meetingClientRevenueSchema.index({ company: 1 });
// meetingClientRevenueSchema.index({ company: 1, date: 1 });

const MeetingRevenue = mongoose.model(
  "MeetingClientRevenue",
  meetingClientRevenueSchema,
);
module.exports = MeetingRevenue;
