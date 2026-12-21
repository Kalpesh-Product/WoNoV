const router = require("express").Router();
const {
  getIncomeAndExpanse,
  uploadClientInvoice,
  getInvoices,
  updatePaymentStatus,
} = require("../controllers/financeControllers/financeControllers");
const {
  addLandlordDocument,
  getLandlordDocuments,
  createLandlord,
  updateLandlordDocument,
  deleteLandlordDocument,
  updateLandlordName,
  manageLandlord,
} = require("../controllers/financeControllers/landlordControllers");
const {
  getClientAgreements,
  createClientAgreementClient,
  addClientAgreement,
  updateClientAgreement,
  deleteClientAgreement,
  updateClientAgreementClientName,
  manageClientAgreementEntry,
} = require("../controllers/financeControllers/clientAgreementControllers");
const upload = require("../config/multerConfig");

router.get("/income-expense", getIncomeAndExpanse);
router.get("/client-invoices", getInvoices);
router.patch("/update-payment-status/:invoiceId", updatePaymentStatus);
router.post(
  "/upload-client-invoice",
  upload.single("client-invoice"),
  uploadClientInvoice
);
router.post("/create-landlord", createLandlord);
router.patch("/landlord", updateLandlordName);
router.patch("/landlord/action", manageLandlord);
router.post(
  "/add-landlord-agreement",
  upload.single("agreement"),
  addLandlordDocument
);
router.get("/get-landlord-agreements", getLandlordDocuments);
router.patch(
  "/landlord-agreements/document",
  upload.single("agreement"),
  updateLandlordDocument
);
router.delete("/landlord-agreements/document", deleteLandlordDocument);
router.get("/client-agreements", getClientAgreements);
router.post("/client-agreements/client", createClientAgreementClient);
router.patch("/client-agreements/client", updateClientAgreementClientName);
router.patch("/client-agreements/client/action", manageClientAgreementEntry);
router.post(
  "/client-agreements/agreement",
  upload.single("agreement"),
  addClientAgreement
);
router.patch(
  "/client-agreements/agreement",
  upload.single("agreement"),
  updateClientAgreement
);
router.delete("/client-agreements/agreement", deleteClientAgreement);
module.exports = router;
