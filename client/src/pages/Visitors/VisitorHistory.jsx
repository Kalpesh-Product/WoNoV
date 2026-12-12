import MeetingPaymentDetails from "../../components/MeetingPaymentDetails";
import { isMeetingVisit } from "../../utils/isMeetingVisit";
import { useEffect, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  useLocation,
  useNavigate,
  useParams,
  useSearchParams,
} from "react-router-dom";
import { MdOutlineRemoveRedEye } from "react-icons/md";
import YearWiseTable from "../../components/Tables/YearWiseTable";
import DetalisFormatted from "../../components/DetalisFormatted";
import CommonManageModal from "../../components/Forms/CommonManageModal";
import { FormSection } from "../../components/Forms/FormLayout";
import PageFrame from "../../components/Pages/PageFrame";
import useAxiosPrivate from "../../hooks/useAxiosPrivate";
import humanDate from "../../utils/humanDateForamt";
import humanTime from "../../utils/humanTime";
import { inrFormat } from "../../utils/currencyFormat";
import { IoArrowBackCircle } from "react-icons/io5";
import {
  MdOutlineAccessTime,
  MdOutlineBusinessCenter,
  MdOutlineEventNote,
  MdOutlinePayments,
  MdOutlinePerson,
  MdOutlineVerifiedUser,
} from "react-icons/md";

const getPersonName = (person) => {
  if (!person || typeof person !== "object") return "-";
  return [person.firstName, person.lastName].filter(Boolean).join(" ") || "-";
};

const getCompanyName = (company) => {
  if (!company || typeof company !== "object") return "N/A";
  return company.clientName || company.companyName || company.name || "N/A";
};

const INTERNAL_HISTORY_TABS = [
  { label: "All", value: "all" },
  { label: "Check-in", value: "check-in" },
  { label: "Check-out", value: "check-out" },
];
const EXTERNAL_HISTORY_TABS = [
  { label: "All", value: "all" },
  { label: "Half Day Pass", value: "half-day" },
  { label: "Full Day Pass", value: "full-day" },
  { label: "Meeting Room", value: "meeting-room" },
  { label: "Checked-In", value: "check-in" },
  { label: "Checked-Out", value: "check-out" },
];

const VisitorHistory = () => {
  const { visitorId } = useParams();
  const [searchParams] = useSearchParams();
  const historyType = searchParams.get("type") || "client";
  const isInternalHistory = historyType === "internal";
  const navigate = useNavigate();
  const location = useLocation();
  const isSalesDayPassHistory = location.pathname.includes(
    "/sales-dashboard/day-pass/manage-day-pass/external-clients/visitor-history/",
  );
  const axios = useAxiosPrivate();
  const [selectedVisit, setSelectedVisit] = useState(null);
  const [activeVisitTab, setActiveVisitTab] = useState("all");

  const { data, isPending, isError } = useQuery({
    queryKey: ["visitor-history", visitorId, historyType],
    enabled: Boolean(visitorId),
    queryFn: async () => {
      const response = await axios.get(
        `/api/visitors/visitor-history/${visitorId}`,
      );
      return response.data;
    },
  });

  const columns = useMemo(
    () => [
      { field: "srNo", headerName: "Sr No", width: 90 },
      { field: "visitorType", headerName: "Visit Type", minWidth: 150 },
      { field: "purposeOfVisit", headerName: "Purpose", minWidth: 190 },
      { field: "dateOfVisit", headerName: "Date of Visit", minWidth: 150 },
      { field: "checkIn", headerName: "Check In", minWidth: 130 },
      { field: "checkOut", headerName: "Check Out", minWidth: 130 },
      {
        field: "visitorName",
        headerName: "Visitor Name",
        hide: true,
        suppressColumnsToolPanel: true,
      },
      {
        field: "email",
        headerName: "Email",
        hide: true,
        suppressColumnsToolPanel: true,
      },
      {
        field: "phoneNumber",
        headerName: "Phone Number",
        hide: true,
        suppressColumnsToolPanel: true,
      },
      {
        field: "checkedInBy",
        headerName: "Checked In By",
        hide: true,
        suppressColumnsToolPanel: true,
      },
      {
        field: "checkedOutBy",
        headerName: "Checked Out By",
        hide: true,
        suppressColumnsToolPanel: true,
      },
      {
        field: "visitorCompany",
        headerName: "Visitor Company",
        hide: true,
        suppressColumnsToolPanel: true,
      },
      ...(isInternalHistory
        ? [
            {
              field: "departmentName",
              headerName: "Department",
              hide: true,
              suppressColumnsToolPanel: true,
            },
            {
              field: "toMeetName",
              headerName: "To Meet",
              hide: true,
              suppressColumnsToolPanel: true,
            },
            {
              field: "clientToMeetName",
              headerName: "Client To Meet",
              hide: true,
              suppressColumnsToolPanel: true,
            },
            {
              field: "toMeetCompanyName",
              headerName: "Company To Meet",
              hide: true,
              suppressColumnsToolPanel: true,
            },
          ]
        : []),
      {
        field: "buildingName",
        headerName: "Building",
        hide: true,
        suppressColumnsToolPanel: true,
      },
      {
        field: "unitName",
        headerName: "Unit",
        hide: true,
        suppressColumnsToolPanel: true,
      },
      {
        field: "taxableAmount",
        headerName: "Taxable Amount (INR)",
        hide: true,
        suppressColumnsToolPanel: true,
      },
      {
        field: "discountAmount",
        headerName: "Discount (INR)",
        hide: true,
        suppressColumnsToolPanel: true,
      },
      {
        field: "gstAmountExport",
        headerName: "GST Amount (INR)",
        hide: true,
        suppressColumnsToolPanel: true,
      },
      {
        field: "totalAmountExport",
        headerName: "Total Amount (INR)",
        hide: true,
        suppressColumnsToolPanel: true,
      },
      {
        field: "paymentStatus",
        headerName: "Payment Status",
        hide: true,
        suppressColumnsToolPanel: true,
      },
      {
        field: "paymentVerificationExport",
        headerName: "Payment Verification",
        hide: true,
        suppressColumnsToolPanel: true,
      },
      {
        field: "paymentModeExport",
        headerName: "Payment Mode",
        hide: true,
        suppressColumnsToolPanel: true,
      },
      {
        field: "paymentProofLink",
        headerName: "Uploaded File",
        hide: true,
        suppressColumnsToolPanel: true,
      },
      {
        field: "action",
        headerName: "Action",
        width: 110,
        pinned: "right",
        suppressCsvExport: true,
        cellRenderer: ({ data: visit }) => (
          <button
            type="button"
            title="View visit details"
            className="inline-flex h-full items-center text-primary"
            onClick={() => setSelectedVisit(visit)}
          >
            <MdOutlineRemoveRedEye size={20} />
          </button>
        ),
      },
    ],
    [isInternalHistory],
  );

  const historyVisits = useMemo(() => {
    const normalizeType = (value) =>
      String(value || "")
        .toLowerCase()
        .replace(/[^a-z]/g, "");

    return (data?.visits || []).filter((visit) => {
      const roles = Array.isArray(visit?.visitorRoles)
        ? visit.visitorRoles
        : [];
      const type = normalizeType(visit?.visitorType);
      const isInternal =
        visit?.visitorFlag === "Visitor" ||
        roles.includes("Visitor") ||
        ["walkin", "scheduled"].includes(type);
      const isClient =
        visit?.visitorFlag === "Client" ||
        roles.includes("Client") ||
        ["meeting", "fulldaypass", "halfdaypass"].includes(type);

      return isInternalHistory ? isInternal : isClient;
    });
  }, [data?.visits, isInternalHistory]);

  const rows = useMemo(
    () =>
      historyVisits.map((visit, index) => ({
        ...visit,
        id: visit._id,
        srNo: index + 1,
        visitorType: visit.visitorType || "-",
        purposeOfVisit: visit.purposeOfVisit || "-",
        dateOfVisit: visit.dateOfVisit ? humanDate(visit.dateOfVisit) : "-",
        checkIn: visit.checkIn ? humanTime(visit.checkIn) : "-",
        checkOut: visit.checkOut ? humanTime(visit.checkOut) : "-",
        checkedInBy: getPersonName(visit.checkedInBy),
        checkedOutBy: getPersonName(visit.checkedOutBy),
        paymentStatus:
          visit.paymentStatus === true
            ? "Paid"
            : visit.paymentStatus === false
              ? "Unpaid"
              : "-",
        visitorName:
          [data?.visitor?.firstName, data?.visitor?.lastName]
            .filter(Boolean)
            .join(" ") || "N/A",
        email: data?.visitor?.email || "N/A",
        phoneNumber: data?.visitor?.phoneNumber || "N/A",
        visitorCompany: visit.visitorCompany || "N/A",
        departmentName: visit.department?.name || "N/A",
        toMeetName: getPersonName(visit.toMeet),
        clientToMeetName: visit.clientToMeet?.employeeName || "N/A",
        toMeetCompanyName: getCompanyName(visit.toMeetCompany),
        buildingName: visit.unit?.building?.buildingName || "N/A",
        unitName: visit.unit?.unitNo || visit.unit?.unitName || "N/A",
        taxableAmount: visit.amount || 0,
        discountAmount: visit.discount || 0,
        gstAmountExport: visit.gstAmount || 0,
        totalAmountExport: visit.totalAmount || 0,
        paymentVerificationExport: visit.paymentVerification || "N/A",
        paymentModeExport: visit.paymentMode || "N/A",
        paymentProofLink: visit.paymentProof?.url || "N/A",
        rawTotalAmount: visit.totalAmount || 0,
      })),
    [data?.visitor, historyVisits],
  );
  const filteredRows = useMemo(() => {
    if (activeVisitTab === "all") return rows;

    if (isInternalHistory) {
      if (activeVisitTab === "check-in") {
        return rows.filter((row) => row.checkIn && row.checkIn !== "-");
      }
      return rows.filter((row) => row.checkOut && row.checkOut !== "-");
    }

    if (activeVisitTab === "half-day") {
      return rows.filter((row) => /half[ -]?day pass/i.test(row.visitorType));
    }
    if (activeVisitTab === "full-day") {
      return rows.filter((row) => /full[ -]?day pass/i.test(row.visitorType));
    }
    if (activeVisitTab === "meeting-room") {
      return rows.filter((row) => isMeetingVisit(row));
    }
    if (activeVisitTab === "check-in") {
      return rows.filter(
        (row) => row.checkIn !== "-" && row.checkOut === "-",
      );
    }
    return rows.filter((row) => row.checkOut !== "-");
  }, [activeVisitTab, isInternalHistory, rows]);

  const visitorName = [data?.visitor?.firstName, data?.visitor?.lastName]
    .filter(Boolean)
    .join(" ");

  useEffect(() => {
    if (!visitorName || location.state?.breadcrumbLabel === visitorName) return;

    navigate(`${location.pathname}${location.search}`, {
      replace: true,
      state: { ...location.state, breadcrumbLabel: visitorName },
    });
  }, [
    location.pathname,
    location.search,
    location.state,
    navigate,
    visitorName,
  ]);

  const renderPaymentProof = (visit) => {
    const link = visit?.paymentProof?.url;
    if (!link) return "N/A";

    return (
      <a
        href={link}
        target="_blank"
        rel="noreferrer"
        className="text-primary underline"
      >
        View File
      </a>
    );
  };

  const renderFileLink = (file) => {
    const link = typeof file === "string" ? file : file?.link || file?.url;
    if (!link) return "N/A";

    return (
      <a
        href={link}
        target="_blank"
        rel="noreferrer"
        className="text-primary underline"
      >
        View File
      </a>
    );
  };

  return (
    <PageFrame className="!border-0 !p-0">

      {isError ? (
        <p className="p-4 text-red-600">Unable to fetch visitor history.</p>
      ) : (
        <div className="min-w-0 w-full max-w-full overflow-x-auto p-4">
          <div className="min-w-0 w-full max-w-full overflow-x-auto">
            <YearWiseTable
              containerClassName="meeting-reports-table book-meetings-table"
              tableTitle="Visitor History"
              titleRightContent={!isSalesDayPassHistory ? (
                <button
                  type="button"
                  onClick={() => navigate(-1)}
                  aria-label="Back"
                  title="Back"
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#0A2472] bg-[#0A2472] text-white shadow-sm transition-colors hover:bg-[#081d5b]"
                >
                  <IoArrowBackCircle size={25} aria-hidden="true" />
                </button>
              ) : null}
              data={filteredRows}
              columns={columns}
              dateColumn="dateOfVisit"
              loading={isPending}
              search
              showMeetingUtilityActions
              exportAllColumns
              taskExportDateTimeFormatting
              tableHeight={480}
              rowHeight={46}
              toolbarTabs={
                isInternalHistory ? INTERNAL_HISTORY_TABS : EXTERNAL_HISTORY_TABS
              }
              activeToolbarTab={activeVisitTab}
              onToolbarTabChange={setActiveVisitTab}
            />
          </div>
        </div>
      )}

      <CommonManageModal
        open={Boolean(selectedVisit)}
        onClose={() => setSelectedVisit(null)}
        title="Visitor Details"
        mode="view"
      >
        <div className="flex flex-col gap-3">
          {isInternalHistory ? (
            <>
              <FormSection title="Visitor Information" icon={MdOutlinePerson} fullWidth>
                <DetalisFormatted title="First Name" detail={data?.visitor?.firstName || "N/A"} />
                <DetalisFormatted title="Last Name" detail={data?.visitor?.lastName || "N/A"} />
                <DetalisFormatted title="Email" detail={data?.visitor?.email || "N/A"} />
                <DetalisFormatted title="Phone Number" detail={data?.visitor?.phoneNumber || "N/A"} />
                <DetalisFormatted title="Visitor Type" detail={selectedVisit?.visitorType} />
                <DetalisFormatted title="Visitor Company" detail={selectedVisit?.visitorCompany || "N/A"} />
              </FormSection>
              <FormSection title="Visit Details" icon={MdOutlineEventNote} fullWidth>
                <DetalisFormatted title="Purpose" detail={selectedVisit?.purposeOfVisit} />
                <DetalisFormatted title="Department" detail={selectedVisit?.department?.name || "N/A"} />
                <DetalisFormatted title="To Meet" detail={getPersonName(selectedVisit?.toMeet)} />
                <DetalisFormatted title="Client To Meet" detail={selectedVisit?.clientToMeet?.employeeName || "N/A"} />
                <DetalisFormatted title="Company To Meet" detail={getCompanyName(selectedVisit?.toMeetCompany)} />
                <DetalisFormatted title="Building" detail={selectedVisit?.unit?.building?.buildingName || "N/A"} />
                <DetalisFormatted title="Unit" detail={selectedVisit?.unit?.unitNo || selectedVisit?.unit?.unitName || "N/A"} />
                <DetalisFormatted title="Date of Visit" detail={selectedVisit?.dateOfVisit} />
              </FormSection>
              <FormSection title="Others" icon={MdOutlineAccessTime} fullWidth>
                <DetalisFormatted title="Check In" detail={selectedVisit?.checkIn} />
                <DetalisFormatted title="Check In By" detail={selectedVisit?.checkedInBy} />
                <DetalisFormatted title="Check Out" detail={selectedVisit?.checkOut} />
                <DetalisFormatted title="Check Out By" detail={selectedVisit?.checkedOutBy} />
              </FormSection>
            </>
          ) : (
            <>
              <FormSection title="Client Details" icon={MdOutlinePerson} fullWidth>
                <DetalisFormatted title="First Name" detail={data?.visitor?.firstName || "N/A"} />
                <DetalisFormatted title="Last Name" detail={data?.visitor?.lastName || "N/A"} />
                <DetalisFormatted title="Email" detail={data?.visitor?.email || "N/A"} />
                <DetalisFormatted title="Phone Number" detail={data?.visitor?.phoneNumber || "N/A"} />
                <DetalisFormatted title="Gender" detail={data?.visitor?.gender || "N/A"} />
                <DetalisFormatted title="Purpose of Visit" detail={selectedVisit?.purposeOfVisit} />
                <DetalisFormatted title="Building" detail={selectedVisit?.unit?.building?.buildingName || "N/A"} />
                <DetalisFormatted title="Unit" detail={selectedVisit?.unit?.unitNo || selectedVisit?.unit?.unitName || "N/A"} />
              </FormSection>
              <FormSection title="Company Details" icon={MdOutlineBusinessCenter} fullWidth>
                <DetalisFormatted title="Brand Name" detail={data?.visitor?.brandName || "N/A"} />
                <DetalisFormatted title="Registered Company" detail={data?.visitor?.registeredClientCompany || "N/A"} />
                <DetalisFormatted title="State" detail={data?.visitor?.state || "N/A"} />
                <DetalisFormatted title="City" detail={data?.visitor?.city || "N/A"} />
                <DetalisFormatted title="Sector" detail={data?.visitor?.sector || "N/A"} />
              </FormSection>
              <FormSection title="GST" icon={MdOutlineBusinessCenter} fullWidth>
                <DetalisFormatted title="GST Number" detail={data?.visitor?.gstNumber || "N/A"} />
                <DetalisFormatted title="Upload File" detail={renderFileLink(data?.visitor?.gstFile)} />
              </FormSection>
              <FormSection title="Verification" icon={MdOutlineVerifiedUser} fullWidth>
                <DetalisFormatted title="ID Type" detail={data?.visitor?.idProof?.idType || "N/A"} />
                <DetalisFormatted title="ID Number" detail={data?.visitor?.idProof?.idNumber || "N/A"} />
                <DetalisFormatted title="Upload File" detail={renderFileLink(data?.visitor?.otherFile)} />
              </FormSection>
              <FormSection title="Others" icon={MdOutlineEventNote} fullWidth>
                <DetalisFormatted title="Date of Visit" detail={selectedVisit?.dateOfVisit} />
                <DetalisFormatted title="Checkin Time" detail={selectedVisit?.checkIn} />
                <DetalisFormatted title="Checkin By" detail={selectedVisit?.checkedInBy} />
                <DetalisFormatted title="Checkout Time" detail={selectedVisit?.checkOut} />
                <DetalisFormatted title="Checkout By" detail={selectedVisit?.checkedOutBy} />
              </FormSection>
              {isMeetingVisit(selectedVisit || {}) ? (
                <FormSection title="Payment Details" icon={MdOutlinePayments} fullWidth>
                  <MeetingPaymentDetails
                    revenue={selectedVisit?.meetingPaymentDetails}
                    showFinanceDetails={false}
                  />
                </FormSection>
              ) : (
                <FormSection title="Payment Details" icon={MdOutlinePayments} fullWidth>
                  <DetalisFormatted title="Desk Amount" detail={`INR ${inrFormat(selectedVisit?.amount || 0)}`} />
                  <DetalisFormatted title="Discount" detail={`INR ${inrFormat(selectedVisit?.discount || 0)}`} />
                  <DetalisFormatted title="Taxable Amount" detail={`INR ${inrFormat(Math.max(Number(selectedVisit?.amount || 0) - Number(selectedVisit?.discount || 0), 0))}`} />
                  <DetalisFormatted title="GST Amount" detail={`INR ${inrFormat(selectedVisit?.gstAmount || 0)}`} />
                  <DetalisFormatted title="Total Amount" detail={`INR ${inrFormat(selectedVisit?.rawTotalAmount || 0)}`} />
                  <DetalisFormatted title="Status" detail={selectedVisit?.paymentStatus} />
                  <DetalisFormatted title="Payment Proof" detail={renderPaymentProof(selectedVisit)} />
                  <DetalisFormatted title="Payment Mode" detail={selectedVisit?.paymentMode || "N/A"} />
                  <DetalisFormatted title="Payment Verification" detail={selectedVisit?.paymentVerification || "N/A"} />
                </FormSection>
              )}
            </>
          )}
        </div>
      </CommonManageModal>
    </PageFrame>
  );
};

export default VisitorHistory;
