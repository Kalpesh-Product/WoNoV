const router = require("express").Router();
const upload = require("../config/multerConfig");
const { getWebsiteLeads, updateBizNestLead, getLeadEditHistory } = require("../controllers/salesControllers/websiteLeadsController");
const {
  requirePartnershipAccess,
  getPartnership,
  createPartnership,
  updatePartnership,
  updatePartnershipStatus,
  getEnquiryEditHistory,
  updateWebsitePartnership,
  updateWebsiteSubmission,
  getWebsitePartnership,
} = require("../controllers/salesControllers/partnershipControllers");

router.get("/partnership", requirePartnershipAccess, getPartnership);
router.post("/partnership", requirePartnershipAccess, upload.single("presentation"), createPartnership);
router.get("/partnership/website", requirePartnershipAccess, getWebsitePartnership);
router.get("/partnership/history/:source/:id", requirePartnershipAccess, getEnquiryEditHistory);
router.patch("/partnership/website/:kind/:id", requirePartnershipAccess, updateWebsiteSubmission);
router.patch("/partnership/website/:id", requirePartnershipAccess, updateWebsitePartnership);
router.patch("/partnership/:id", requirePartnershipAccess, upload.single("presentation"), updatePartnership);
router.patch("/partnership/:id/status", requirePartnershipAccess, updatePartnershipStatus);

const {
  createCoworkingClient,
  getCoworkingClients,
  getCoworkingClientHistory,
  bulkInsertCoworkingClients,
  uploadClientOccupancyImage,
  updateCoworkingClient,
  resetCoworkingClientCredits,
  getCoworkingClientRevenues,
  updateClientStatus,
  bulkUpdateCoworkingClients,
} = require("../controllers/salesControllers/coworkingClientControllers");
const {
  bulkInsertWorkationClients,
  getWorkationClients,
  createWorkationClient,
  updateWorkationClient,
  updateWorkationClientStatus,
} = require("../controllers/salesControllers/workationControllers");
const {
  createClientService,
  getClientServices,
} = require("../controllers/salesControllers/clientServiceControllers");
const {
  bulkInsertVirtualOfficeClients,
  updateVirtualOfficeClient,
  getVirtualOfficeClientHistory,
  createVirtualOfficeClient,
  getVirtualOfficeClients,
  updateVirtualOfficeStatus,
  getVirtualOfficeClientsByMonth,
  bulkUpdateVirtualOfficeClients,
  getVirtualOfficeSourcingOptions,
  addVirtualOfficeSourcingOption,
} = require("../controllers/salesControllers/virtualOfficeClientControllers");
const {
  createLead,
  getLeads,
  bulkInsertLeads,
  editLead,
  updateCoworkingClientStatus,
} = require("../controllers/salesControllers/leadsControllers");

const {
  getConsolidatedClients,
} = require("../controllers/salesControllers/consolidatedClients");
const {
  addRevenue,
  getRevenues,
  createCoworkingRevenue,
  bulkInsertCoworkingClientRevenues,
  updateRevenueInvoice,
} = require("../controllers/salesControllers/coworkingClientRevenue");

const {
  getAvailableDesks,
  getBookedDesks,
} = require("../controllers/salesControllers/deskController");

const {
  createMeetingRevenue,
  getMeetingRevenue,
  updateMeetingRevenue,
  bulkInsertMeetingRevenue,
} = require("../controllers/salesControllers/MeetingRevenueController");

const {
  createAlternateRevenue,
  getAlternateRevenues,
  bulkInsertAlternateRevenue,
  updateAlternateRevenueInvoice,
  getAlternateClients,
  createAlternateClient,
  updateAlternateClient,
  updateAlternateClientStatus,
} = require("../controllers/salesControllers/alternateRevenuesControllers");

const {
  createWorkationRevenue,
  getWorkationRevenues,
  bulkInsertWorkationRevenue,
  updateWorkationRevenueInvoice,
} = require("../controllers/salesControllers/workationRevenueController");
const {
  getMembersByUnit,
  getMemberByClient,
  createMember,
  bulkInsertCoworkingMembers,
  updateCoworkingMember,
  updateMemberStatus,
  softDeleteCoworkingMember,
  restoreCoworkingMember,
  bulkUpdateCoworkingMembers,
} = require("../controllers/salesControllers/coworkingMemberControllers");
const {
  getVirtualOfficeRevenue,
  createVirtualOfficeRevenue,
  bulkInsertVirtualOfficeRevenue,
  updateVirtualOfficeRevenueInvoice,
} = require("../controllers/salesControllers/virtualOfficeRevenueControllers");

const {
  getConsolidatedRevenue,
  getSimpleConsolidatedRevenue,
} = require("../controllers/salesControllers/consolidatedRevenueControllers");

//Coworking routes
router.post(
  "/bulk-insert-co-working-clients",
  upload.single("clients"),
  bulkInsertCoworkingClients,
);
router.patch(
  "/bulk-edit-co-working-clients",
  upload.single("clients"),
  bulkUpdateCoworkingClients,
);
router.post("/onboard-co-working-client", createCoworkingClient);
router.patch("/update-co-working-clients/:clientId", updateCoworkingClient);
router.patch(
  "/co-working-clients/:clientId/reset-credits",
  resetCoworkingClientCredits,
);
router.get("/consolidated-clients", getConsolidatedClients);
router.get("/co-working-clients", getCoworkingClients);
router.get("/co-working-clients/:clientId/history", getCoworkingClientHistory);
router.patch("/co-working-client/:clientId/status", updateClientStatus);

router.post(
  "/bulk-insert-co-working-client-members",
  upload.single("members"),
  bulkInsertCoworkingMembers,
);
router.post(
  "/bulk-edit-co-working-client-members",
  upload.single("members"),
  bulkUpdateCoworkingMembers,
);
router.post("/onboard-co-working-member", createMember);
router.patch("/co-working-member/:memberId", updateCoworkingMember);
router.patch("/co-working-member/:memberId/status", updateMemberStatus);
router.delete("/co-working-member/:memberId", softDeleteCoworkingMember);
router.patch("/co-working-member/:memberId/restore", restoreCoworkingMember);
router.get("/co-working-members", getMembersByUnit);
router.get("/co-working-client-members", getMemberByClient);
router.post(
  "/upload-client-unit-image",
  upload.single("unitImage"),
  uploadClientOccupancyImage,
);

//Virtual Office routes
router.post("/onboard-virtual-office-client", createVirtualOfficeClient);
router.get(
  "/virtual-office/sourcing-options",
  getVirtualOfficeSourcingOptions,
);
router.post(
  "/virtual-office/sourcing-options",
  addVirtualOfficeSourcingOption,
);
router.get("/virtual-office/clients", getVirtualOfficeClients);
router.get("/virtual-office-clients", getVirtualOfficeClientsByMonth);
router.get("/virtual-office/:id/history", getVirtualOfficeClientHistory);
router.patch("/virtual-office/:id", updateVirtualOfficeClient);
router.patch("/virtual-office/:id/status", updateVirtualOfficeStatus);
router.post(
  "/bulk-insert-virtual-office-clients",
  upload.single("virtualoffice"),
  bulkInsertVirtualOfficeClients,
);
router.patch(
  "/bulk-edit-virtual-office-clients",
  upload.single("virtualoffice"),
  bulkUpdateVirtualOfficeClients,
);

//Revenues
router.post("/add-coworking-revenue", addRevenue);
router.post(
  "/create-coworking-revenue",
  upload.single("client-invoice"),
  createCoworkingRevenue,
);
router.get("/fetch-coworking-revenues", getRevenues);
router.patch(
  "/coworking-revenue-invoice",
  upload.single("client-invoice"),
  updateRevenueInvoice,
);
router.get(
  "/coworking-client-revenue/:coworkingId",
  getCoworkingClientRevenues,
);
router.post(
  "/bulk-insert-coworking-client-revenue",
  upload.single("coworking-revenues"),
  bulkInsertCoworkingClientRevenues,
);

router.post("/create-meeting-revenue", createMeetingRevenue);
//router.patch("/update-meeting-revenue", updateMeetingRevenue);
router.patch(
  "/update-meeting-revenue/:id",
  upload.single("client-invoice"),
  updateMeetingRevenue,
);
router.get("/get-meeting-revenue", getMeetingRevenue);
router.post(
  "/bulk-insert-meeting-revenue",
  upload.single("meeting-revenue"),
  bulkInsertMeetingRevenue,
);

router.get("/get-alternate-revenue", require("../middlewares/checkCentralManagementAccess"), getAlternateRevenues);
router.get("/get-alternate-clients", getAlternateClients);
router.post("/alternate-clients", createAlternateClient);
router.patch("/alternate-clients/:id", updateAlternateClient);
router.patch("/alternate-clients/:id/status", updateAlternateClientStatus);
router.patch(
  "/alternate-revenue-invoice",
  upload.single("client-invoice"),
  updateAlternateRevenueInvoice,
);
router.post(
  "/create-alternate-revenue",
  require("../middlewares/checkCentralManagementAccess"),
  upload.single("client-invoice"),
  createAlternateRevenue,
);
router.post(
  "/bulk-insert-alternate-revenue",
  upload.single("alternate-revenue"),
  bulkInsertAlternateRevenue,
);
router.get("/get-virtual-office-revenue", getVirtualOfficeRevenue);
router.patch(
  "/virtual-office-revenue-invoice",
  upload.single("client-invoice"),
  updateVirtualOfficeRevenueInvoice,
);
router.post(
  "/bulk-insert-virtual-office-revenue",
  upload.single("virtual-office-revenue"),
  bulkInsertVirtualOfficeRevenue,
);
router.post("/create-virtual-office-revenue", createVirtualOfficeRevenue);
router.get("/get-workation-revenue", getWorkationRevenues);
router.patch(
  "/workation-revenue-invoice",
  upload.single("client-invoice"),
  updateWorkationRevenueInvoice,
);
router.post(
  "/bulk-insert-workation-revenue",
  upload.single("workation-revenue"),
  bulkInsertWorkationRevenue,
);
router.post(
  "/bulk-insert-workation-clients",
  upload.single("workation-clients"),
  bulkInsertWorkationClients,
);
router.get("/get-workation-clients", getWorkationClients);
router.post("/workation-clients", createWorkationClient);
router.patch("/workation-clients/:id", updateWorkationClient);
router.patch("/workation-clients/:id/status", updateWorkationClientStatus);
router.post("/create-workation-revenue", createWorkationRevenue);
router.get("/consolidated-revenue", getConsolidatedRevenue);
router.get("/simple-consolidated-revenue", getSimpleConsolidatedRevenue);

//Service routes
router.post("/create-service", createClientService);
router.get("/services", getClientServices);

//Lead routes
router.post("/create-lead", createLead);
router.patch("/edit-lead", editLead);
router.get("/leads", getLeads);
router.get("/leads/website", getWebsiteLeads);
router.patch("/leads/website/biznest/:id", updateBizNestLead);
router.get("/leads/history/:source/:id", getLeadEditHistory);
router.post("/bulk-insert-leads", upload.single("leads"), bulkInsertLeads);

//Desk routes
router.get("/available-desks/:unitId", getAvailableDesks);
router.get("/booked-desks/:serviceId", getBookedDesks);

module.exports = router;
