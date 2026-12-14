const router = require("express").Router();
const upload = require("../config/multerConfig");
const checkRequestBudgetPermission = require("../middlewares/checkRequestBudgetPermission");
const checkCentralManagementAccess = require("../middlewares/checkCentralManagementAccess");

const {
  requestBudget,
  fetchBudget,
  bulkInsertBudgets,
  approveBudget,
  rejectBudget,
  fetchLandlordPayments,
  uploadInvoice,
  fetchPendingApprovals,
  approveFinanceBudget,
  fetchApprovedbudgets,
  updateBudget,
  updateFinanceAmount,
  deleteBudget,
  restoreBudget,
  unapproveBudget,
} = require("../controllers/budgetControllers/budgetController");

router.post(
  "/request-budget/:departmentId",
  checkRequestBudgetPermission,
  upload.fields([
    { name: "invoice", maxCount: 1 },
    { name: "voucher", maxCount: 1 },
  ]),
  requestBudget
);
router.get("/pending-approvals", fetchPendingApprovals);
router.get("/approved-budgets", fetchApprovedbudgets);
// router.patch("/approve-budget/:budgetId", approveBudget);
router.patch("/approve-budget", upload.single("voucher"), approveFinanceBudget);
router.patch("/unapprove-budget/:budgetId", unapproveBudget);
router.patch("/reject-budget/:budgetId", rejectBudget);
router.patch("/update-budget/:budgetId", updateBudget);
router.patch("/update-finance-amount/:budgetId", updateFinanceAmount);
router.delete("/:budgetId", deleteBudget);
router.patch("/:budgetId/restore", restoreBudget);
router.patch(
  "/upload-budget-invoice/:budgetId",
  // upload.single("invoice"),
 upload.array("invoice", 15),
  uploadInvoice
);
router.get("/company-budget", checkCentralManagementAccess, fetchBudget);
router.get("/landlord-payments", fetchLandlordPayments);
router.post(
  "/bulk-insert-budget/:departmentId",
  upload.single("budgets"),
  bulkInsertBudgets
);

module.exports = router;
