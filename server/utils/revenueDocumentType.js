const REVENUE_DOCUMENT_TYPES = ["Invoice", "Credit Note"];

const normalizeRevenueDocumentType = (value) => {
  const normalized = String(value || "").trim().toLowerCase();
  if (normalized === "invoice") return "Invoice";
  if (normalized === "credit note") return "Credit Note";
  return null;
};

module.exports = {
  REVENUE_DOCUMENT_TYPES,
  normalizeRevenueDocumentType,
};
