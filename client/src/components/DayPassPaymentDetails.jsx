import DetalisFormatted from "./DetalisFormatted";
import { inrFormat } from "../utils/currencyFormat";
import humanDate from "../utils/humanDateForamt";
import { FormSection } from "./Forms/FormLayout";
import { MdPayments, MdReceiptLong } from "react-icons/md";

const DetailSection = ({ title }) => (
  <div className="font-bold text-lg pt-4 first:pt-0">{title}</div>
);

const FileDetail = ({ file, label = "View File" }) => {
  const link = file?.link || file?.url;
  return link ? (
    <a href={link} target="_blank" rel="noopener noreferrer" className="text-primary underline">
      {label}
    </a>
  ) : "-";
};

const PaymentFields = ({ revenue, showFinanceDetails }) => (
  <>
      <DetalisFormatted
        title="Desk Amount"
        detail={`INR ${inrFormat(revenue.deskAmount ?? (Number(revenue.taxable || 0) + Number(revenue.discount || 0)))}`}
      />

      <DetalisFormatted
        title="Discount"
        detail={`INR ${inrFormat(revenue.discount || 0)}`}
      />

      <DetalisFormatted
        title="Taxable Amount"
        detail={`INR ${inrFormat(revenue.taxable || 0)}`}
      />

      <DetalisFormatted
        title="GST Amount"
        detail={`INR ${inrFormat(revenue.gst || 0)}`}
      />
      <DetalisFormatted
        title="Total Amount"
        detail={`INR ${inrFormat(revenue.totalAmount || 0)}`}
      />
      <DetalisFormatted
        title="Status"
        detail={revenue.status || "N/A"}
      />

      <DetalisFormatted
        title="Payment Proof"
        detail={<FileDetail file={{ link: revenue.paymentProofLink }} />}
      />

      {showFinanceDetails && (
      <DetalisFormatted
        title="Invoice Link"
        detail={<FileDetail file={{ link: revenue.invoiceLink }} label="View PDF" />}
      />
      )}

      <DetalisFormatted
        title="Payment Mode"
        detail={revenue.paymentMode || revenue.remarks || "N/A"}
      />

      <DetalisFormatted
        title="Payment Verification"
        detail={revenue.paymentVerification || "N/A"}
      />

  </>
);

const FinanceFields = ({ revenue }) => (
  <>
      <DetalisFormatted
        title="Invoice Uploaded At"
        detail={
          revenue.invoiceUploadedAt
            ? humanDate(revenue.invoiceUploadedAt)
            : "N/A"
        }
      />

      <DetalisFormatted
        title="Invoice Uploaded By"
        detail={revenue.invoiceUploadedByName || "N/A"}
      />

      <DetalisFormatted
        title="Finance Status"
        detail={revenue.financeStatus || "Pending"}
      />
  </>
);

const DayPassPaymentDetails = ({ revenue, showFinanceDetails = true, showHeading = true, sectioned = false }) => {
  if (sectioned) {
    return (
      <>
        <FormSection title="Payment Details" icon={MdPayments} fullWidth bodyClassName="!block !p-4">
          <div className="flex flex-col gap-2">
            <PaymentFields revenue={revenue} showFinanceDetails={showFinanceDetails} />
          </div>
        </FormSection>
        {showFinanceDetails && (
          <FormSection title="Finance Invoice Details" icon={MdReceiptLong} fullWidth bodyClassName="!block !p-4">
            <div className="flex flex-col gap-2">
              <FinanceFields revenue={revenue} />
            </div>
          </FormSection>
        )}
      </>
    );
  }

  return (
    <>
      {showHeading && <DetailSection title="Payment Details" />}
      <PaymentFields revenue={revenue} showFinanceDetails={showFinanceDetails} />
      {showFinanceDetails && (
        <>
          <DetailSection title="Finance Invoice Details" />
          <FinanceFields revenue={revenue} />
        </>
      )}
    </>
  );
};

export default DayPassPaymentDetails;
