const mongoose = require("mongoose");

//Company budget
const budgetSchema = new mongoose.Schema(
  {
    company: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Company",
    },
    department: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Department",
    },
    vendor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Vendor",
      default: null,
    },
    requestedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "UserData",
      default: null,
    },
    expanseName: {
      type: String,
    },
    expanseType: {
      type: String,
      // required: true,
      // enum: ["Internal", "External"],
    },
    paymentType: {
      type: String,
      // required: true,
      enum: ["One Time", "Recurring"],
    },
    projectedAmount: {
      type: Number,
    },
    actualAmount: {
      type: Number,
    },
    gstRate: { type: Number, enum: [5, 18, 40], default: undefined },
    gstAmount: { type: Number, default: 0 },
    invoiceAmount: { type: Number, default: 0 },
    addOns: {
      type: [{ name: String, amount: { type: Number, default: 0 } }],
      default: [],
    },
    actualAmountDate: {
      type: Date,
      default: null,
    },
    financeAmount: {
      type: Number,
      default: 0,
    },
    financeAmountDate: {
      type: Date,
      default: null,
    },
    financeAmountHistory: {
      type: [
        {
          previousAmount: { type: Number, default: 0 },
          amount: { type: Number, required: true },
          changedAt: { type: Date, default: Date.now },
          changedBy: { type: mongoose.Schema.Types.ObjectId, ref: "UserData" },
        },
      ],
      default: [],
    },
    unit: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Unit",
    },
    category: {
      type: String,
    },
    status: {
      type: String,
      default: "Pending",
      enum: ["Pending", "Approved", "Rejected"],
    },
    rejectedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    isPaid: {
      type: String,
      default: "Unpaid",
      enum: ["Paid", "Unpaid"],
    },
    isExtraBudget: {
      type: Boolean,
      default: true,
    },
    dueDate: {
      type: Date,
    },
    month: {
      type: Date,
    },
    // typeOfBudget: {
    //   type: String,
    //   required: true,
    // },
    voucher: {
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
      invoiceNo: {
        type: String,
      },
      date: {
        type: Date,
      },
    },
     invoices: [
      { name: String, link: String, id: String, date: Date },
    ],
    gstIn: {
      type: String,
      match: [/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/],
    },
    invoiceAttached: {
      type: Boolean,
      default: false,
    },
    preApproved: {
      type: Boolean,
      default: false,
    },
    emergencyApproval: {
      type: Boolean,
      default: false,
    },
    isOnlyBudget: {
      type: Boolean,
    },
    includesBudget: Boolean,
    budgetApproval: {
      type: Boolean,
      default: false,
    },
    l1Approval: {
      type: Boolean,
      default: false,
    },
    reimbursementDate: {
      //Reimbursement request date
      type: Date,
    },
    srNo: {
      type: String,
    },
    particulars: [
      {
        particularName: {
          type: String,
        },
        particularAmount: {
          type: Number,
        },
      },
    ],
    //Finance dept approving budget
    finance: {
      approvedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
      fSrNo: {
        type: String,
      },
      voucher: {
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
      particulars: [
        {
          particularName: { type: String },
          particularAmount: { type: Number },
        },
      ],
      modeOfPayment: {
        type: String,
        enum: ["Cash", "Cheque", "NEFT", "RTGS", "IMPS", "Credit Card", "ETC"],
      },
      chequeNo: {
        type: String,
        match: [/^[0-9]{6,9}$/],
      },
      chequeDate: Date,
      // Advance payment section
      advanceAmount: Number,
      expectedDateInvoice: Date,
      approvedAt: {
        type: Date,
      },
    },
    isDeleted: {
      type: Boolean,
      default: false,
    },
    deletedAt: {
      type: Date,
    },
    deletedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "UserData",
    },
  },
  { timestamps: true },
);

budgetSchema.index({ company: 1, department: 1, dueDate: 1 });
budgetSchema.index({ company: 1, status: 1 });
budgetSchema.index({ company: 1, dueDate: 1 });

const Budget = mongoose.model("Budget", budgetSchema);
module.exports = Budget;
