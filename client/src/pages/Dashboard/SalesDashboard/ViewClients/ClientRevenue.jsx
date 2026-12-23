// import AgTable from "../../../../components/AgTable";
// import { Chip } from "@mui/material";
import { inrFormat } from "../../../../utils/currencyFormat";
import useAxiosPrivate from "../../../../hooks/useAxiosPrivate";
import { useQuery } from "@tanstack/react-query";
import { useSelector } from "react-redux";
import YearWiseTable from "../../../../components/Tables/YearWiseTable";
import { useState } from "react";
import CommonManageModal from "../../../../components/Forms/CommonManageModal";
import { FormSection } from "../../../../components/Forms/FormLayout";
import DetalisFormatted from "../../../../components/DetalisFormatted";
import humanDate from "../../../../utils/humanDateForamt";
import StatusChip from "../../../../components/StatusChip";
import { LuCalendarDays, LuCircleDollarSign, LuFileText, LuReceipt, LuUserRound } from "react-icons/lu";


const ClientRevenue = () => {
  const selectedClient = useSelector((state) => state?.client?.selectedClient);
  const displayClientName = (selectedClient?.clientName || "Unknown").replace(
    /\s*\(Co-Working\)\s*$/i,
    "",
  );
  const [openModal, setOpenModal] = useState(false);
  const [clientDetails, setClientDetails] = useState(null);
  const axios = useAxiosPrivate();
  const getValueOrNA = (value) => value ?? "N/A";
  const getUserDisplayName = (user) => {
    if (!user) return "";
    if (typeof user === "string") return user;

    return (
      user.employeeName ||
      [user.firstName, user.middleName, user.lastName].filter(Boolean).join(" ") ||
      user.name ||
      ""
    ).trim();
  };

  // const { data: revenueDetails = [], isPending: isRevenuePending } = useQuery({
  //   queryKey: ["clientRevenue", selectedClient?._id],
  //   enabled: !!selectedClient?._id,
  //   queryFn: async () => {
  //     try {
  //       const response = await axios.get(
  //         `/api/sales/coworking-client-revenue/${selectedClient?._id}`
  //       );
  //       return response?.data || [];
  //     } catch (error) {
  //       console.error("Error fetching revenue data:", error.message);
  //       return [];
  //     }
  //   },
  // });

  const { data: revenueDetails = [], isPending: isRevenuePending } = useQuery({
    queryKey: ["coWorkingData"],
    enabled: !!selectedClient?._id,
    queryFn: async () => {
      try {
        const response = await axios.get(
          "/api/sales/fetch-coworking-revenues",
          { params: { useClientDetails: true } },
        );
        return Array.isArray(response?.data) ? response.data : [];
      } catch (error) {
        console.error("Error fetching revenue data:", error.message);
        return [];
      }
    },
    select: (monthlyRevenue) =>
      monthlyRevenue
        .flatMap((month) => month?.clients || [])
        .filter(
          (revenue) =>
            String(revenue?.clients?._id || revenue?.clients || "") ===
            String(selectedClient?._id || ""),
        ),
  });
  const viewEmployeeColumns = [
    { field: "srNo", headerName: "SR No", width: 100 },
    {
      field: "clientName",
      flex: 1,
      headerName: "Client Name",
      cellRenderer: (params) => (
        <span
          role="button"
          onClick={() => {
            if (params?.data) {
              setClientDetails(params.data);
              setOpenModal(true);
            }
          }}
          className="text-primary underline cursor-pointer"
        >
          {params?.value ?? selectedClient?.clientName ?? "N/A"}
        </span>
      ),
    },
    {field:"channel", headerName:"Channel", flex:1,hide:true, valueGetter:(params) => params?.data?.channel || "N/A"},
    {
      field: "noOfDesks",
      headerName: "No. Of Desks",
      flex: 1,
      valueGetter: (params) => params?.data?.noOfDesks || "N/A",
    },
    {
      field: "revenue",
      headerName: "Revenue",
      cellRenderer: (params) => inrFormat(params?.value) || "₹0",
    },
    {field:"deskRate", headerName:"Desk Rate", flex:1,hide:true, cellRenderer:(params) => inrFormat(params?.value) || "₹0"},
    {field:"annualIncrement", headerName:"Annual Increment", flex:1,hide:true, cellRenderer:(params) => `${params?.value || 0}%`},
    {field:"rentDate", headerName:"Rent Date", flex:1,hide:true, cellRenderer:(params) => humanDate(params?.value) || "N/A"},
    {
      field: "totalTerm",
      headerName: "Total Term (Months)",
      flex: 1,
      valueGetter: (params) => getValueOrNA(params?.data?.totalTerm),
    },
    {
      field: "rentStatus",
      headerName: "Status",
      cellRenderer: (params) => <StatusChip status={params.value || params.data.rentStatus} />,
      // cellRenderer: (params) => {
      //   const statusColorMap = {
      //     Paid: { backgroundColor: "#90EE90", color: "#006400" },
      //     Unpaid: { backgroundColor: "#D3D3D3", color: "#696969" },
      //   };

      //   const { backgroundColor, color } = statusColorMap[params?.value] || {
      //     backgroundColor: "gray",
      //     color: "white",
      //   };

      //   return (
      //     <Chip
      //       label={params?.value || "N/A"}
      //       style={{ backgroundColor, color }}
      //     />
      //   );
      // },
    },
    {field:"nextIncrementDate", headerName:"Next Increment Date", flex:1,hide:true, cellRenderer:(params) => humanDate(params?.value) || "N/A"},
    {field:"pastDueDate", headerName:"Past Due Date", flex:1,hide:true, cellRenderer:(params) => humanDate(params?.value) || "N/A"},
  ];

  const tableData = isRevenuePending
    ? []
    : Array.isArray(revenueDetails)
      ? revenueDetails.map((item, index) => ({
        ...item,
        invoiceUploadedAt: item?.invoiceUploadedAt || item?.invoice?.date || null,
        invoiceUploadedBy: item?.invoiceUploadedBy || null,
        invoiceUploadedByName:
          item?.invoiceUploadedByName || getUserDisplayName(item?.invoiceUploadedBy),
        clientName:
          item?.clientName ?? item?.clients?.clientName ?? selectedClient?.clientName,
        clientInvoiceName:
          item?.clientInvoiceName ?? selectedClient?.clientInvoiceName,
        srNo: index + 1,
      }))
      : [];



  return (
    <div className="w-full">
      <>
        <YearWiseTable
          containerClassName="visitor-team-members-table coworking-client-revenue-table"
          loading={isRevenuePending}
          dateColumn="rentDate"
          tableTitle={`Client Revenue Details (${displayClientName})`}
          search={true}
          searchColumn="clientName"
          searchAlignment="left"
          titleDivider
          data={tableData}
          columns={viewEmployeeColumns}
          exportData
          exportButtonVariant="light"
          rowHeight={46}
        />
      </>

      <CommonManageModal
        open={openModal}
        onClose={() => setOpenModal(false)}
        title="Client Revenue Details"
        mode="view"
        viewHeightClass="h-auto max-h-[86vh]"
        viewWidthClass="w-[min(94vw,760px)]"
        headerIcon={LuReceipt}
      >
        <div className="grid grid-cols-1 gap-7">
          {/* Section: Client Info */}
          <FormSection title="Client Info" icon={LuUserRound} fullWidth bodyClassName="!block !p-4">
            <div className="grid grid-cols-1 gap-2">
              <DetalisFormatted
                title="Client Name"
                detail={clientDetails?.clientName || "-"}
              />
              <DetalisFormatted
                title="Client Invoice Name"
                detail={
                  clientDetails?.clientInvoiceName ||
                  clientDetails?.clientName ||
                  "-"
                }
              />
              <DetalisFormatted
                title="Channel"
                detail={clientDetails?.channel || "-"}
              />
            </div>
          </FormSection>
          {/* Section: Financials */}
          <FormSection title="Financials" icon={LuCircleDollarSign} fullWidth bodyClassName="!block !p-4">
            <div className="grid grid-cols-1 gap-2">
              <DetalisFormatted
                title="No. of Desks"
                detail={clientDetails?.noOfDesks ?? "-"}
              />
              <DetalisFormatted
                title="Desk Rate"
                detail={`INR ${inrFormat(clientDetails?.deskRate || 0)}`}
              />
              <DetalisFormatted
                title="Revenue"
                detail={`INR ${inrFormat(clientDetails?.revenue || 0)}`}
              />
              <DetalisFormatted
                title="Annual Increment (%)"
                detail={`${clientDetails?.annualIncrement ?? 0}%`}
              />
              <DetalisFormatted
                title="Billing Frequency"
                detail={selectedClient?.billingFrequency || "-"}
              />
              <DetalisFormatted
                title="Client Type"
                detail={selectedClient?.clientType || "-"}
              />
            </div>
          </FormSection>
          {/* Section: Rental Terms */}
          <FormSection title="Rental Terms" icon={LuCalendarDays} fullWidth bodyClassName="!block !p-4">
            <div className="grid grid-cols-1 gap-2">
              <DetalisFormatted
                title="Rent Date"
                detail={humanDate(clientDetails?.rentDate) || "-"}
              />
              <DetalisFormatted
                title="Paid/Rent Status"
                detail={clientDetails?.rentStatus || "-"}
              />
              <DetalisFormatted
                title="Total Term"
                detail={clientDetails?.totalTerm ?? "-"}
              />
              <DetalisFormatted
                title="Next Increment Date"
                detail={humanDate(clientDetails?.nextIncrementDate) || "-"}
              />
              <DetalisFormatted
                title="Past Due Date"
                detail={humanDate(clientDetails?.pastDueDate) || "-"}
              />
            </div>
          </FormSection>

          <FormSection title="Finance Invoice Details" icon={LuFileText} fullWidth bodyClassName="!block !p-4">
            <div className="grid grid-cols-1 gap-2">
              <DetalisFormatted
                title="Invoice Link"
                detail={
                  clientDetails?.invoice?.link || clientDetails?.invoiceLink ? (
                    <a
                      href={clientDetails?.invoice?.link || clientDetails?.invoiceLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-primary underline"
                    >
                      View PDF
                    </a>
                  ) : (
                    "-"
                  )
                }
              />
              <DetalisFormatted
                title="Invoice Uploaded Date"
                detail={
                  clientDetails?.invoiceUploadedAt || clientDetails?.invoice?.date
                    ? humanDate(
                        clientDetails?.invoiceUploadedAt || clientDetails?.invoice?.date,
                      )
                    : "-"
                }
              />
              <DetalisFormatted
                title="Invoice Uploaded by"
                detail={clientDetails?.invoiceUploadedByName || "-"}
              />
            </div>
          </FormSection>
        </div>
      </CommonManageModal>
    </div>
  );
};

export default ClientRevenue;
