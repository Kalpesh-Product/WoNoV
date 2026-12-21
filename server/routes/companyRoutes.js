const router = require("express").Router();
const upload = require("../config/multerConfig");

const {
  addCompany,
  getCompanies,
  addCompanyLogo,
  updateActiveStatus,
  getCompanyData,
  getCompanyLogo,
  getHierarchy,
  getCompanyAttandances,
  updateCompanySubItem,
  addDepartmentTicketIssues,
} = require("../controllers/companyControllers/companyControllers");

const {
  addNewHouseKeepingMember,
  getHouseKeepingStaff,
  softDeleteHouseKeepingMember,
  restoreHouseKeepingMember,
  updateHouseKeepingMember,
  assignHouseKeepingMember,
  getHouseKeepingAssignments,
  bulkInsertHousekeepingMembers,
  bulkInsertHouseKeepingSchedule,
} = require("../controllers/companyControllers/houseKeepingController");

const {
  uploadCompanyDocument,
  getCompanyDocuments,
  uploadDepartmentDocument,
  getDepartmentDocuments,
  addCompanyKyc,
  createCompanyKycEntry,
  updateCompanyKycEntryName,
  manageCompanyKycEntry,
  updateCompanyKycDocument,
  deleteCompanyKycDocument,
  getCompanyKyc,
  getComplianceDocuments,
  uploadComplianceDocument,
  updateComplianceDocument,
  manageComplianceDocument,
  toggleCompanyDocumentStatus,
  restoreCompanyDocument,
  deleteDepartmentDocument,
  updateCompanyDocument,
  updateDepartmentDocument,
  handleDepartmentTemplateUpload,
  deleteDepartmentTemplate,
  getDepartmentTemplates,
  updateDepartmentTemplate,
  updateDepartmentTemplateLastModifiedAt,
} = require("../controllers/companyControllers/documentControllers");

const {
  addEmployeeType,
} = require("../controllers/companyControllers/employeeTypeControllers");

const {
  addLeaveType,
} = require("../controllers/companyControllers/leaveTypeControllers");

const {
  addShift,
} = require("../controllers/companyControllers/shiftControllers");

const {
  addBuilding,
  bulkInsertUnits,
  uploadUnitImage,
  addUnit,
  fetchUnits,
  fetchSimpleUnits,
  fetchBuildings,
  assignPrimaryUnit,
  updateUnit,
  deleteUnit,
  restoreUnit,
  editBuilding,
  deleteBuilding,
  restoreBuilding,
} = require("../controllers/companyControllers/workLocationControllers");

const {
  createDepartment,
  editDepartment,
  markDepartmentStatus,
} = require("../controllers/companyControllers/departmentControllers");

const {
  bulkInsertJobApplications,
  createJobApplication,
  getJobApplications,
  updateJobApplication,
  updateJobApplicationStatus,
  archiveJobApplication,
  restoreJobApplication,
  permanentlyDeleteJobApplication,
} = require("../controllers/companyControllers/jobApplicationsController");
const {
  getWebsiteJobApplications,
  updateWebsiteJobApplication,
} = require("../controllers/companyControllers/websiteJobApplicationsController");

// Company basic info routes
router.post("/create-company", addCompany);
router.get("/get-companies", getCompanies);
router.get("/company-hierarchy", getHierarchy);
router.get("/company-attandances", getCompanyAttandances);
router.get("/get-company-data", getCompanyData);
router.post("/update-active-status/:field", updateActiveStatus);
router.post("/add-company-logo", upload.single("logo"), addCompanyLogo);
router.get("/get-company-logo", getCompanyLogo);
router.post("/add-shift", addShift);

// Department and roles
router.post("/add-department", createDepartment);
router.patch("/edit-department", editDepartment);
router.patch("/mark-department-status", markDepartmentStatus);
router.patch("/update-company-data", updateCompanySubItem);

// Employee/Leave typess
router.post("/add-employee-type", addEmployeeType);
router.post("/add-leave-type", addLeaveType);

// Locations and units
router.post("/add-building", addBuilding);
router.patch("/edit-building/:buildingId", editBuilding);
router.delete("/delete-building/:buildingId", deleteBuilding);
router.patch("/restore-building/:buildingId", restoreBuilding);
router.get("/buildings", fetchBuildings);
router.post("/add-unit", addUnit);
router.get("/fetch-units", fetchUnits);
router.get("/fetch-simple-units", fetchSimpleUnits);
router.delete("/delete-unit/:unitId", deleteUnit);
router.patch("/restore-unit/:unitId", restoreUnit);
router.patch(
  "/update-unit",
  upload.fields([
    { name: "clearImage", maxCount: 1 },
    { name: "occupiedImage", maxCount: 1 },
  ]),
  updateUnit,
);
router.patch("/assign-primary-unit", assignPrimaryUnit);
router.post("/bulk-add-locations", upload.single("units"), bulkInsertUnits);
router.post(
  "/upload-location-image",
  upload.single("locationImage"),
  uploadUnitImage,
);

// KYC & Compliance
router.post("/create-kyc-entry", createCompanyKycEntry);
router.patch("/update-kyc-entry-name", updateCompanyKycEntryName);
router.patch("/manage-kyc-entry", manageCompanyKycEntry);
router.post("/add-kyc-document", upload.single("kyc"), addCompanyKyc);
router.patch(
  "/update-kyc-document",
  upload.single("kyc"),
  updateCompanyKycDocument,
);
router.delete("/kyc-document", deleteCompanyKycDocument);
router.get("/get-kyc", getCompanyKyc);
router.get("/get-compliance-documents", getComplianceDocuments);
router.post(
  "/add-compliance-document",
  upload.single("document"),
  uploadComplianceDocument,
);
router.patch(
  "/update-compliance-document",
  upload.single("document"),
  updateComplianceDocument,
);
router.patch("/manage-compliance-document", manageComplianceDocument);

// Job Applications
router.post(
  "/add-job-application",
  upload.single("resume"),
  createJobApplication,
);
router.get("/get-job-applications", getJobApplications);
router.get("/website-job-applications", getWebsiteJobApplications);
router.patch("/website-job-applications/:id", updateWebsiteJobApplication);
router.patch(
  "/update-job-application/:id",
  upload.single("resume"),
  updateJobApplication,
);
router.patch("/job-application/:id/status", updateJobApplicationStatus);
router.patch("/archive-job-application/:id", archiveJobApplication);
router.patch("/restore-job-application/:id", restoreJobApplication);
router.delete(
  "/delete-job-application/:id",
  permanentlyDeleteJobApplication,
);
router.post(
  "/bulk-insert-job-applications",
  upload.single("job-applications"),
  bulkInsertJobApplications,
);

// Housekeeping
router.post("/add-housekeeping-member", addNewHouseKeepingMember);
router.get("/housekeeping-members", getHouseKeepingStaff);
router.post(
  "/bulk-insert-housekeeping-members",
  upload.single("housekeeping-members"),
  bulkInsertHousekeepingMembers,
);
router.post(
  "/bulk-insert-housekeeping-schedule",
  upload.single("housekeeping-schedule"),
  bulkInsertHouseKeepingSchedule,
);
router.patch("/update-housekeeping-member/:id", updateHouseKeepingMember);
router.delete(
  "/soft-delete-housekeeping-member/:id",
  softDeleteHouseKeepingMember,
);
router.patch(
  "/restore-housekeeping-member/:id",
  restoreHouseKeepingMember,
);
router.post("/assign-new-housekeeping-schedule", assignHouseKeepingMember);
router.get("/get-housekeeping-schedule", getHouseKeepingAssignments);

// Company Documents
router.post(
  "/upload-company-document",
  upload.single("document"),
  uploadCompanyDocument,
);
router.patch(
  "/update-company-document",
  upload.single("document"),
  updateCompanyDocument,
);
router.patch("/delete-company-document", toggleCompanyDocumentStatus);
router.patch("/restore-company-document", restoreCompanyDocument);
router.get("/get-company-documents/:type", getCompanyDocuments);

// Department Documents
router.post(
  "/add-department-document/:departmentId",
  upload.single("department-document"),
  uploadDepartmentDocument,
);
router.patch("/update-department-document", updateDepartmentDocument);
router.patch("/delete-department-document", deleteDepartmentDocument);
router.get("/get-department-documents", getDepartmentDocuments);
router.post(
  "/upload-department-templates/:departmentId",
  upload.single("template"),
  handleDepartmentTemplateUpload,
);
router.patch(
  "/department-templates/:departmentId/:templateId/:type/lastmodified",
  updateDepartmentTemplateLastModifiedAt,
);
router.get("/department-templates/:departmentId", getDepartmentTemplates);
router.delete("/delete-department-templates", deleteDepartmentTemplate);
router.patch(
  "/update-department-template",
  upload.single("template"),
  updateDepartmentTemplate,
);
router.patch("/ticket-issues", addDepartmentTicketIssues);

module.exports = router;
