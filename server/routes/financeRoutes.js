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
const {
  getGeneralAgreements,
  createGeneralAgreement,
  updateGeneralAgreement,
  deleteGeneralAgreement,
  manageGeneralAgreement,
  addGeneralAgreementDocument,
  updateGeneralAgreementDocument,
  deleteGeneralAgreementDocument,
} = require("../controllers/financeControllers/generalAgreementControllers");
const {
  getLegalDocuments,
  createLegalDocument,
  updateLegalDocument,
  deleteLegalDocument,
  downloadLegalDocument,
} = require("../controllers/financeControllers/legalDocumentControllers");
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
router.get("/general-agreements", getGeneralAgreements);
router.post("/general-agreements", createGeneralAgreement);
router.post("/general-agreements/document", upload.single("agreement"), addGeneralAgreementDocument);
router.patch("/general-agreements/document", upload.single("agreement"), updateGeneralAgreementDocument);
router.delete("/general-agreements/document", deleteGeneralAgreementDocument);
router.get("/legal-documents", getLegalDocuments);
router.post("/legal-documents", upload.single("document"), createLegalDocument);
router.patch("/legal-documents/:id", upload.single("document"), updateLegalDocument);
router.get("/legal-documents/:id/download", downloadLegalDocument);
router.delete("/legal-documents/:id", deleteLegalDocument);
router.patch("/general-agreements/:id/action", manageGeneralAgreement);
router.patch("/general-agreements/:id", updateGeneralAgreement);
router.delete("/general-agreements/:id", deleteGeneralAgreement);
module.exports = router;
