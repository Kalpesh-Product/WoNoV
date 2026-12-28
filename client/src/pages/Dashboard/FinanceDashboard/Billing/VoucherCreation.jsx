import { useCallback, useMemo, useState } from "react";
import PrimaryButton from "../../../../components/PrimaryButton";
import { useNavigate } from "react-router-dom";
import { useLocation } from "react-router-dom";
import AgTable from "../../../../components/AgTable";
import { MdOutlineDescription, MdOutlineRemoveRedEye } from "react-icons/md";
import { CheckCircleOutline, DescriptionOutlined } from "@mui/icons-material";
import { TextField, IconButton, Chip } from "@mui/material";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import dayjs from "dayjs";
import MuiModal from "../../../../components/MuiModal";
import CommonManageModal from "../../../../components/Forms/CommonManageModal";
import { FormSection } from "../../../../components/Forms/FormLayout";
import DetalisFormatted from "../../../../components/DetalisFormatted";
import SummaryCards from "../../../../components/SummaryCards";
import WidgetSection from "../../../../components/WidgetSection";
import { toast } from "sonner";
import { useForm, Controller } from "react-hook-form";
import { inrFormat } from "../../../../utils/currencyFormat";
import { LuImageUp } from "react-icons/lu";
import { useQuery } from "@tanstack/react-query";
import useAxiosPrivate from "../../../../hooks/useAxiosPrivate";
import YearWiseTable from "../../../../components/Tables/YearWiseTable";
import humanDate from "../../../../utils/humanDateForamt";
import { filterBillingRows, getFinanceEntity } from "../../../../utils/billingBuildingFilter";

const VoucherCreation = () => {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const financeEntity = getFinanceEntity(pathname);
  const axios = useAxiosPrivate();
  const [viewModal, setViewModal] = useState(false);
  const [viewDetails, setViewDetails] = useState(null);
  const [viewAddVoucherModal, setViewVoucherModal] = useState(false);
  const [selectedMonthCount, setSelectedMonthCount] = useState(0);
  const handleDateFilterChange = useCallback(({ filteredData }) => {
    setSelectedMonthCount(filteredData.length);
  }, []);

  const { data: voucherData = [], isPending: isVoucherPending } = useQuery({
    queryKey: ["voucherHistory", financeEntity || "overall"],
    queryFn: async () => {
      const response = await axios.get("/api/budget/company-budget");
      const budgets = response.data.allBudgets;
      const entityBudgets = financeEntity
        ? filterBillingRows(Array.isArray(budgets) ? budgets : [], financeEntity)
        : Array.isArray(budgets) ? budgets : [];
      return entityBudgets.filter((budget) =>
            String(budget.status || "").trim().toLowerCase() === "approved" &&
            Boolean(budget.finance?.voucher?.name || budget.finance?.voucher?.link),
          );
    },
  });


  const { control, handleSubmit, reset } = useForm({
    defaultValues: {
      title: "",
      type: "",
      date: dayjs(),
    },
  });

  const onSubmitTemplate = (data) => {
    toast.success("Template Added!");
    setViewVoucherModal(false);
    reset();
  };

  const invoiceCreationColumns = [
    { field: "srNo", headerName: "Sr No", flex: 0.5},
    { field: "voucherName", headerName: "Voucher Name", flex: 1 },
    { field: "buildingName", headerName: "Building", flex: 1 },
    { field: "modeOfPayment", headerName: "Mode of Payment", flex: 1 },
    { field: "chequeNo", headerName: "Cheque No", flex: 1,hide: true },
    { field: "chequeDate", headerName: "Cheque Date", flex: 1,hide: true },
    { field: "financeParticularSummary", headerName: "Finance Particulars", hide: true },
    { field: "totalAmount", headerName: "Total Amount(INR)", flex: 1, valueFormatter: (params) => inrFormat(params.value), },
    { field: "advanceAmount", headerName: "Advance Amount(INR)", flex: 1, valueFormatter: (params) => inrFormat(params.value),hide: true },
    { field: "approvedAt", headerName: "Approved Date", flex: 1, cellRenderer : (params)=>(humanDate(params.value)) },
    { field: "expectedDateInvoice", headerName: "Expected Invoice Date", hide: true },
    { field: "financeVoucherLink", headerName: "Finance Voucher File", hide: true },
    {
      field: "status",
      headerName: "Approval Status",
      flex: 1,
      cellRenderer: (params) => {
        const status = String(params?.value || "-");
        const normalizedStatus = status.toLowerCase();

        const styleMap = {
          approved: { backgroundColor: "#DCFCE7", color: "#166534" },
          rejected: { backgroundColor: "#FEE2E2", color: "#991B1B" },
        };

        const chipStyle = styleMap[normalizedStatus] || {
          backgroundColor: "#F5F5F5",
          color: "#616161",
        };

        return (
          <Chip
            label={status}
            size="small"
            sx={{
              ...chipStyle,
              fontWeight: 500,
              textTransform: "capitalize",
            }}
          />
        );
      },
    },
    {
      field: "actions",
      headerName: "Actions",
      pinned: "right",
      cellRenderer: (params) => (
        <div className="p-2 flex gap-2 hover:bg-gray-300 rounded-full w-fit">
          <span
            role="button"
            onClick={() => {
              setViewDetails(params.data);
              setViewModal(true);
            }}
          >
            <MdOutlineRemoveRedEye />
          </span>
        </div>
      ),
    },
  ];

  const historyRows = useMemo(() => voucherData.map((item) => {
    const { srNo: voucherSerial, ...budgetFields } = item;
    const finance = item.finance || {};
    const particulars = Array.isArray(finance.particulars) ? finance.particulars : [];
    return {
      ...budgetFields,
      voucherSrNo: voucherSerial || "-",
      voucherName: finance.voucher?.name || "-",
      voucherLink: finance.voucher?.link || "-",
      buildingName:
        item?.unit?.building?.buildingName ||
        item?.building?.buildingName ||
        item?.buildingName ||
        (typeof item?.building === "string" ? item.building : "-"),
      financeVoucherLink: finance.voucher?.link || "-",
      modeOfPayment: finance.modeOfPayment || "-",
      advanceAmount: finance.advanceAmount ?? 0,
      financeParticularSummary: particulars.length
        ? particulars.map((particular) =>
            `${particular.particularName || "-"}: INR ${inrFormat(particular.particularAmount || 0)}`,
          ).join(", ")
        : "-",
      totalAmount: particulars.reduce(
        (sum, entry) => sum + Number(entry?.particularAmount || 0), 0,
      ),
      chequeNo: finance.chequeNo || "-",
      chequeDate: finance.chequeDate
        ? dayjs(finance.chequeDate).format("DD MMM YYYY")
        : "-",
      approvedAt: finance.approvedAt || "-",
      approvalDateRaw: finance.approvedAt || item.updatedAt || item.dueDate,
      expectedDateInvoice: humanDate(finance.expectedDateInvoice) || "-",
      financeParticulars: particulars,
    };
  }), [voucherData]);

  return (
    <div className="flex flex-col gap-8">
      <SummaryCards
        columns={2}
        cards={[
          {
            id: "total-approved-vouchers",
            label: "Total Approved Voucher",
            value: voucherData.length,
            subtitle: "All approved vouchers",
            icon: DescriptionOutlined,
            color: "#1E3D73",
            iconBackground: "#eaf0ff",
          },
          {
            id: "approved-vouchers-month",
            label: "Approved Voucher",
            value: selectedMonthCount,
            subtitle: "Selected month",
            icon: CheckCircleOutline,
            color: "#1E3D73",
            iconBackground: "#eaf0ff",
          },
        ]}
      />
      <WidgetSection
        title="Voucher History"
        titleClassName="!text-title"
        className="standard-widget-table standard-widget-table--center-dates"
        border
        flushBody
      >
        <YearWiseTable
          loading={isVoucherPending}
          data={historyRows}
          dateColumn="approvalDateRaw"
          onDateFilterChange={handleDateFilterChange}
          columns={invoiceCreationColumns}
          search
          tableHeight={450}
          handleClick={() => {
            setViewVoucherModal(true);
          }}
          exportData
          exportFileName="Voucher History"
          standardTableStyle
          compactToolbar
          searchAlignment="left"
          exportButtonVariant="light"
          rowHeight={46}
          containerClassName="voucher-history-table"
        />
      </WidgetSection>

      {viewModal && viewDetails && (
        <CommonManageModal
          open={viewModal}
          onClose={() => {
            setViewModal(false);
            setViewDetails(null);
          }}
          title="Voucher Finance Details"
          mode="view"
          headerIcon={MdOutlineDescription}
          viewWidthClass="w-[min(94vw,620px)]"
          viewHeightClass="h-auto max-h-[90vh]"
        >
          <FormSection
            title="Voucher History Finance Details"
            icon={MdOutlineDescription}
            fullWidth
            bodyClassName="!block !p-4"
          >
          <div className="flex flex-col gap-2">

             {(() => {
              const particulars = Array.isArray(viewDetails.financeParticulars)
                ? viewDetails.financeParticulars
                : [];
              const particularsTotal = particulars.reduce(
                (sum, item) => sum + Number(item?.particularAmount || 0),
                0
              );

              return (
                <>     
            <DetalisFormatted title="Sr No" detail={viewDetails.srNo || "-"} />
            <DetalisFormatted
              title="Mode of Payment"
              detail={viewDetails.modeOfPayment}
            />
             <DetalisFormatted title="Cheque No" detail={viewDetails.chequeNo} />
            <DetalisFormatted
              title="Cheque Date"
              detail={viewDetails.chequeDate}
            />

            {/* {(viewDetails.financeParticulars || []).length > 0 ? (
              <div className="border-t pt-2">
                <p className="text-sm font-semibold text-gray-700 mb-1">
                  Particulars
                </p>
                {(viewDetails.financeParticulars || []).map((p, idx) => (
                  <DetalisFormatted
                    key={idx}
                    title={`Particular ${idx + 1}`}
                    detail={`${p.particularName || "-"} — ₹${
                      p.particularAmount || 0
                    }`}
                  />
                ))}
              </div>
            ) : (
              <DetalisFormatted title="Particulars" detail="-" />
            )} */}


            {(viewDetails.financeParticulars || []).length > 0 ? (
            <>
              {(viewDetails.financeParticulars || []).map((p, idx) => (
                <DetalisFormatted
                  key={idx}
                  title={`Particular ${idx + 1}`}
                  detail={`${p.particularName || "-"} — INR ${inrFormat(p.particularAmount || 0)}`}
                />
              ))}
            </>
          ) : (
            <DetalisFormatted title="Particulars" detail="-" />
          )}

           <DetalisFormatted title="Total Amount" detail={`INR ${inrFormat(particularsTotal)}`} />

            {/* <DetalisFormatted title="Amount" detail={viewDetails.amount} /> */}
             <DetalisFormatted
                  title="Advance Amount"
                  detail={`INR ${inrFormat(viewDetails.finance?.advanceAmount || 0)}`}
                />
            <DetalisFormatted
              title="Expected Invoice Date"
              detail={viewDetails.expectedDateInvoice}
            />
            <DetalisFormatted
              title="Voucher File"
              detail={
                viewDetails.voucherLink !== "-" ? (
                  <a
                    href={viewDetails.voucherLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-primary underline"
                  >
                    {viewDetails.voucherName}
                  </a>
                ) : (
                  "-"
                )
              }
            />
            {/* {(viewDetails.financeParticulars || []).map((p, idx) => (
              <div key={idx} className="border-t pt-2">
                <DetalisFormatted
                  title={`Particular ${idx + 1}`}
                  detail={`${p.particularName || "-"} — ₹${
                    p.particularAmount || 0
                  }`}
                />
              </div>
            ))} */}
           </>
              );
            })()}
          </div>
          </FormSection>
        </CommonManageModal>
      )}


      {viewAddVoucherModal && (
        <MuiModal
          open={viewAddVoucherModal}
          onClose={() => setViewVoucherModal(false)}
          title="Add New Voucher"
          primaryAction={{
            label: "Submit",
            onClick: handleSubmit(onSubmitTemplate),
          }}
        >
          <form className="flex flex-col gap-4 mt-2">
            <Controller
              name="title"
              control={control}
              render={({ field }) => (
                <TextField label="Template Title" fullWidth {...field} />
              )}
            />

            <Controller
              name="file"
              control={control}
              render={({ field: { onChange, value } }) => (
                <>
                  <input
                    id="image-upload"
                    type="file"
                    accept=".png,.jpg,.jpeg,.pdf"
                    hidden
                    onChange={(e) => onChange(e.target.files[0])}
                  />
                  <TextField
                    size="small"
                    variant="outlined"
                    fullWidth
                    label="Upload Image"
                    value={value ? value.name : ""}
                    placeholder="Choose a file..."
                    InputProps={{
                      readOnly: true,
                      endAdornment: (
                        <IconButton
                          color="primary"
                          component="label"
                          htmlFor="image-upload"
                        >
                          <LuImageUp />
                        </IconButton>
                      ),
                    }}
                  />
                </>
              )}
            />

            <Controller
              name="date"
              control={control}
              render={({ field }) => (
                <DatePicker
                  label="Template Date"
                  {...field}
                  value={field.value || dayjs()}
                  onChange={(date) => field.onChange(date)}
                  slotProps={{ textField: { fullWidth: true } }}
                />
              )}
            />
            <PrimaryButton
              title="Add Voucher"
              handleSubmit={() => {
                toast.success("Added Voucher successfully");
                setViewVoucherModal(false);
              }}
            />
          </form>
        </MuiModal>
      )}
    </div>
  );
};

export default VoucherCreation;
