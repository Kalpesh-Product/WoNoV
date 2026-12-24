// Bulk-uploaded history covers April to August 2026.
const BULK_UPLOAD_END = new Date(2026, 8, 1);

const getMeetingPaymentDetails = (revenue, meeting = revenue?.meeting) => {
  if (!meeting || typeof meeting !== "object") return null;
  const normalizedStatus = String(meeting.paymentStatus ?? "").trim().toLowerCase();
  const date = new Date(revenue?.date || meeting.startDate);
  const now = new Date();
  const historical = !Number.isNaN(date.getTime()) &&
    date < new Date(now.getFullYear(), now.getMonth(), 1);
  const isBulkUpload = !Number.isNaN(date.getTime()) && date < BULK_UPLOAD_END;
  const uploader = revenue?.invoiceUploadedBy;
  const paymentVerification = isBulkUpload
    ? revenue?.paymentVerification || meeting.paymentVerification || "N/A"
    : meeting.paymentVerification ?? revenue?.paymentVerification ?? "N/A";

  const start = meeting.startTime ? new Date(meeting.startTime).getTime() : NaN;
  const end = meeting.endTime ? new Date(meeting.endTime).getTime() : NaN;
  const extendedEnd = meeting.extendTime ? new Date(meeting.extendTime).getTime() : NaN;
  const effectiveEnd = Number.isFinite(extendedEnd) && extendedEnd > end ? extendedEnd : end;
  const scheduledHours = Number.isFinite(start) && Number.isFinite(effectiveEnd) && effectiveEnd > start
    ? Number(((effectiveEnd - start) / 3600000).toFixed(2))
    : null;

  return {
    paymentDate: revenue?.paymentDate || null,
    hoursBooked: revenue?.hoursBooked || scheduledHours,
    costPerHour: revenue?.costPerHour ?? meeting.bookedRoom?.perHourPrice ?? 0,
    taxable: revenue?.taxable ?? meeting.paymentBaseAmount ?? 0,
    gst: revenue?.gst ?? meeting.paymentGstAmount ?? 0,
    discount: revenue?.discount ?? meeting.discountAmount ?? 0,
    totalAmount: revenue?.totalAmount ?? meeting.paymentAmount ?? 0,
    status: ["true", "paid"].includes(normalizedStatus) ? "Paid" : "Unpaid",
    paymentProofLink: meeting.paymentProof?.link || "",
    paymentProofName: meeting.paymentProof?.name || "",
    paymentVerification,
    paymentMode: meeting.paymentMode || revenue?.remarks || "N/A",
    remarks: revenue?.remarks || "",
    invoiceLink: revenue?.invoice?.link || "",
    invoiceUploadedAt: revenue?.invoiceUploadedAt || revenue?.invoice?.date || null,
    invoiceUploadedByName: typeof uploader === "string" ? uploader :
      uploader?.employeeName ||
      [uploader?.firstName, uploader?.middleName, uploader?.lastName].filter(Boolean).join(" ") || "N/A",
    financeStatus: isBulkUpload
      ? historical || revenue?.financeStatus === "Verified"
        ? "Verified"
        : paymentVerification === "Completed" ? "Upload Invoice" : "Pending"
      : paymentVerification !== "Completed" ? "Pending" :
        revenue?.financeStatus === "Verified" ? "Verified" : "Upload Invoice",
  };
};

const getBatchInvoiceDate = (revenue) => {
  if (!revenue?.meetingIds?.length) return null;
  if (revenue.invoiceDate) return revenue.invoiceDate;
  // Legacy batches without an invoice date used the payment timestamp for reporting.
  if (!revenue.date || new Date(revenue.date).getTime() === new Date(revenue.paymentDate).getTime()) {
    return null;
  }
  return revenue.date;
};

module.exports = { getMeetingPaymentDetails, getBatchInvoiceDate };
