import { DatePicker, LocalizationProvider } from "@mui/x-date-pickers";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { useEffect } from "react";
import { Button, MenuItem, TextField } from "@mui/material";
import { Replay } from "@mui/icons-material";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import MuiModal from "../../components/MuiModal";
import PrimaryButton from "../../components/PrimaryButton";
import UploadFileInput from "../../components/UploadFileInput";
import useAxiosPrivate from "../../hooks/useAxiosPrivate";
import { IoMdClose } from "react-icons/io";
import { MdOutlinePayments } from "react-icons/md";

const calculatePaymentDetails = (meeting, meetingRoom, discount, isBatch) => {
  const isInternal = meeting.meetingType === "Internal";
  if (!isInternal && !meetingRoom?.perHourPrice) return null;

  const slots = meeting.bookingSlots?.length ? meeting.bookingSlots : [meeting];
  const durationInHours = slots.reduce((hours, slot) =>
    hours + (new Date(slot.endTime) - new Date(slot.startTime)) / (1000 * 60 * 60), 0);

  const amount = isInternal ? meeting.paymentBaseAmount : meetingRoom.perHourPrice * durationInHours;
  const safeDiscount = Number.isFinite(discount) ? discount : 0;
  const discountedAmount = Math.max(amount - safeDiscount, 0);
  const gstAmount = isBatch
    ? safeDiscount
      ? Math.round(Math.max(Math.round(amount * 100) - Math.round(safeDiscount * 100), 0) * 0.18) / 100
      : meeting.paymentGstAmount
    : discountedAmount * 0.18;
  const finalAmount = discountedAmount + gstAmount;
  const discountPercentage = amount
    ? ((safeDiscount / amount) * 100).toFixed(2)
    : "0.00";

  return {
    amount: amount.toFixed(2),
    gstAmount: gstAmount.toFixed(2),
    finalAmount: finalAmount.toFixed(2),
    discountPercentage,
  };
};

export default function MeetingPaymentModal({ meeting: paymentMeeting, batch, onClose, onSaved }) {
  const axios = useAxiosPrivate();
  const isInternal = paymentMeeting.meetingType === "Internal";
  const isBatch = Boolean(batch);
  const paymentModes = [
    "UPI",
    "Cash",
    "Cheque",
    "NEFT",
    "RTGS",
    "IMPS",
    "Credit Card",
    "ETC",
  ];

  const {
    handleSubmit: handlePaymentSubmit,
    control: paymentControl,
    formState: { errors: paymentErrors },
    setValue: setPaymentValue,
    watch: paymentWatch,
    reset: resetPayment,
  } = useForm({
    defaultValues: {
      amount: "",
      paymentType: paymentMeeting.paymentMode || "",
      paymentStatus: isBatch ? "Paid" : paymentMeeting.paymentStatus === true ? "Paid" : paymentMeeting.paymentStatus || "",
      paymentProof: "",
      invoiceDate: null,
      discountAmount: paymentMeeting.discountAmount ?? paymentMeeting.paymnetDiscountAmount ?? 0,
      discountPercentage: "",
      gstAmount: "",
      finalAmount: "",
    },
  });

  const watchedDiscountAmount = paymentWatch("discountAmount");

  const { data: room } = useQuery({
    queryKey: ["room", paymentMeeting?.roomName],
    queryFn: async () => {
      const response = await axios.get(
        `/api/meetings/get-room/${paymentMeeting.roomName}`,
      );
      return response.data;
    },
    enabled: !isInternal && !!paymentMeeting?.roomName,
  });

  const handleResetPayment = () => {
    const discountAmount =
      paymentMeeting.discountAmount ?? paymentMeeting.paymnetDiscountAmount ?? 0;
    const details = calculatePaymentDetails(
      paymentMeeting,
      room,
      Number(discountAmount),
      isBatch,
    );
    resetPayment({
      amount: details?.amount ?? paymentMeeting.paymentBaseAmount ?? "",
      paymentType: paymentMeeting.paymentMode || "",
      paymentStatus: isBatch
        ? "Paid"
        : paymentMeeting.paymentStatus === true
          ? "Paid"
          : paymentMeeting.paymentStatus || "",
      paymentProof: "",
      discountAmount,
      discountPercentage: details?.discountPercentage ?? "0.00",
      gstAmount: details?.gstAmount ?? paymentMeeting.paymentGstAmount ?? "",
      finalAmount: details?.finalAmount ?? paymentMeeting.paymentAmount ?? "",
    });
  };

  const { isPending: isPaymentPending, mutate: updatePayment } = useMutation({
    mutationKey: ["meeting-payment"],
    mutationFn: async (data) => {
      if (batch) {
        const response = await axios.post("/api/meetings/client-credit-payment", data);
        return response.data;
      }
      const response = await axios.patch(
        `/api/meetings/update-meeting/${data.get("meetingId")}`,
        data,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        },
      );
      return response.data;
    },
    onSuccess: () => {
      toast.success("Payment details updated successfully");
      onSaved();
      onClose();
    },
    onError: (error) => {
      if (isBatch && error.response?.status === 409) {
        onSaved();
        onClose();
      }
      toast.error(
        error?.response?.data?.message ||
          error?.response?.data?.error ||
          error?.message ||
          "Payment update failed",
      );
    },
  });

  useEffect(() => {
    const details = calculatePaymentDetails(paymentMeeting, room, Number(watchedDiscountAmount), isBatch);
    if (!details) return;

    setPaymentValue("amount", details.amount);
    setPaymentValue("discountPercentage", details.discountPercentage);
    setPaymentValue("gstAmount", details.gstAmount);
    setPaymentValue("finalAmount", details.finalAmount);
  }, [watchedDiscountAmount, room, paymentMeeting, setPaymentValue, isBatch]);

  return (
    <MuiModal
      open
      onClose={onClose}
      hideHeader
      widthClass="w-[min(94vw,760px)]"
      contentClassName="flex min-h-0 flex-auto flex-col overflow-hidden p-0"
    >
      <form
        className="flex min-h-0 flex-auto flex-col overflow-hidden border-t-4 border-[#1E3D73]"
        onSubmit={handlePaymentSubmit((data) => {
          const formData = new FormData();

          if (batch) {
            formData.append("clientId", batch.clientId);
            formData.append("startDate", batch.startDate);
            formData.append("endDate", batch.endDate);
            formData.append("meetingIds", JSON.stringify(batch.meetingIds));
            formData.append("invoiceDate", data.invoiceDate.format("YYYY-MM-DD"));
            formData.append("paymentGstQuoted", paymentMeeting.paymentGstAmount);
          }

          formData.append("paymentAmount", data?.finalAmount);
          formData.append("paymentMode", data?.paymentType);
          formData.append("paymentStatus", data?.paymentStatus);
          formData.append("meetingId", paymentMeeting?._id);
          formData.append("discountAmount", data?.discountAmount || 0);
          formData.append("paymentBaseAmount", data?.amount || 0);
          formData.append("paymentGstAmount", data?.gstAmount || 0);
          formData.append("unitsOrHours", "Hours");
          formData.append("taxable", data?.amount || 0);
          formData.append("gst", data?.gstAmount || 0);
          formData.append("status", data?.paymentStatus);
          formData.append(
            "client",
            paymentMeeting?.externalClient || paymentMeeting?.client || "",
          );
          formData.append("meetingRoomName", paymentMeeting?.roomName || "");

          if (data?.paymentProof) {
            formData.append("paymentProof", data.paymentProof);
          }
          updatePayment(formData);
        })}
      >
        <header className="flex shrink-0 items-center gap-3 border-b-2 border-[#c4c9d1] bg-white px-4 py-4">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#1E3D73] text-white shadow-md">
            <MdOutlinePayments aria-hidden="true" size={20} />
          </div>
          <h2 className="text-[1.35rem] font-pmedium uppercase leading-[1.5] text-[#1E3D73]">
            {isBatch ? "Payment Details" : "Update Payment Details"}
          </h2>
          <button
            type="button"
            aria-label="Close payment details"
            onClick={onClose}
            className="ml-auto rounded-md p-1 text-[#7b8794] transition-colors hover:bg-[#fee2e2] hover:text-[#dc2626]"
          >
            <IoMdClose size={19} />
          </button>
        </header>

        <div className="min-h-0 flex-auto space-y-4 overflow-y-auto bg-white p-5">
          {(batch || isInternal) && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#d1d7e0] bg-[#f3f5f8] px-4 py-3 text-sm text-slate-700">
              {batch && <span>{batch.dateLabel} ({batch.meetingIds.length} outstanding meetings)</span>}
              {isInternal && <span>Uncovered credits: {paymentMeeting.overageCredits}</span>}
            </div>
          )}

          <section className="overflow-hidden rounded-xl border border-[#d1d7e0]">
            <div className="bg-[#e7ebf0] px-4 py-3">
              <h3 className="font-pmedium text-black">Payment Details</h3>
            </div>
            <div className="space-y-4 p-4">
        <div className="flex flex-col items-center gap-4 sm:flex-row">
          <Controller
            name="amount"
            control={paymentControl}
            rules={{ required: "Amount is required" }}
            render={({ field }) => (
              <TextField
                {...field}
                disabled
                label="Amount"
                type="number"
                size="small"
                fullWidth
                error={!!paymentErrors.amount}
                helperText={paymentErrors.amount?.message}
              />
            )}
          />
          <Controller
            name="gstAmount"
            control={paymentControl}
            rules={{ required: "GST Amount is required" }}
            render={({ field }) => (
              <TextField
                {...field}
                disabled
                label="GST Amount"
                type="number"
                size="small"
                fullWidth
                error={!!paymentErrors.gstAmount}
                helperText={paymentErrors.gstAmount?.message}
              />
            )}
          />
        </div>

        <div className="flex flex-col items-center gap-4 sm:flex-row">
          <Controller
            name="discountAmount"
            control={paymentControl}
            render={({ field }) => (
              <TextField
                {...field}
                label="Discount Amount"
                type="number"
                size="small"
                fullWidth
                inputProps={{ step: "0.01" }}
                onBlur={(event) => {
                  field.onBlur();
                  const value = event.target.value;
                  if (value !== "" && Number.isFinite(Number(value))) {
                    field.onChange(Number(value).toFixed(2));
                  }
                }}
                error={!!paymentErrors.discountAmount}
                helperText={paymentErrors.discountAmount?.message}
              />
            )}
          />
          <Controller
            name="discountPercentage"
            control={paymentControl}
            render={({ field }) => (
              <TextField
                {...field}
                disabled
                label="Discount %"
                type="string"
                size="small"
                fullWidth
                error={!!paymentErrors.discountPercentage}
                helperText={paymentErrors.discountPercentage?.message}
              />
            )}
          />
        </div>
        <Controller
          name="finalAmount"
          control={paymentControl}
          rules={{ required: "Final Amount is required" }}
          render={({ field }) => (
            <TextField
              {...field}
              disabled
              label="Final Amount"
              type="number"
              size="small"
              fullWidth
              error={!!paymentErrors.finalAmount}
              helperText={paymentErrors.finalAmount?.message}
            />
          )}
        />
        <div className="flex flex-col items-center gap-4 sm:flex-row">
          <Controller
            name="paymentType"
            control={paymentControl}
            render={({ field }) => (
              <TextField
                {...field}
                size="small"
                label="Payment Type"
                select
                fullWidth
              >
                <MenuItem value="" disabled>
                  Select Payment Type
                </MenuItem>
                {paymentModes.map((p) => {
                  return <MenuItem key={p} value={p}>{p}</MenuItem>;
                })}
              </TextField>
            )}
          />
          {isBatch && (
            <LocalizationProvider dateAdapter={AdapterDayjs}>
              <Controller
                name="invoiceDate"
                control={paymentControl}
                rules={{
                  required: "Invoice date is required",
                  validate: (value) => value?.isValid() || "Enter a valid invoice date",
                }}
                render={({ field, fieldState }) => (
                  <DatePicker
                    {...field}
                    label="Invoice Date"
                    slotProps={{
                      textField: {
                        size: "small",
                        fullWidth: true,
                        required: true,
                        error: !!fieldState.error,
                        helperText: fieldState.error?.message,
                      },
                    }}
                  />
                )}
              />
            </LocalizationProvider>
          )}
          {!isBatch && (
            <Controller
              name="paymentStatus"
              control={paymentControl}
              rules={{ required: "Payment status is required" }}
              render={({ field }) => (
                <TextField
                  {...field}
                  select
                  label="Payment Status"
                  size="small"
                  fullWidth
                  error={!!paymentErrors.paymentStatus}
                  helperText={paymentErrors.paymentStatus?.message}
                >
                  <MenuItem value="Paid">Paid</MenuItem>
                  <MenuItem value="Unpaid">Unpaid</MenuItem>
                </TextField>
              )}
            />
          )}
        </div>
        <Controller
          name="paymentProof"
          control={paymentControl}
          render={({ field }) => (
            <UploadFileInput
              value={field.value}
              label="Add Payment Proof"
              onChange={field.onChange}
              allowedExtensions={["pdf", "jpg", "jpeg", "png"]}
              previewType="pdf"
            />
          )}
        />
        <div>
          <p className="text-xs">
            Add payment proof as : ( "Add Payment Proof in PDF, jpg, jpeg, png
            format & Name as : DD-MM-YYYY_(Customer Name)" )
          </p>
        </div>
            </div>
          </section>
        </div>
        <footer className="flex shrink-0 justify-between gap-3 border-t border-[#d1d7e0] bg-white px-5 py-4">
          <Button
            type="button"
            variant="outlined"
            startIcon={<Replay />}
            onClick={handleResetPayment}
            sx={{ color: "#1E3D73", borderColor: "#1E3D73", textTransform: "none" }}
          >
            Reset
          </Button>
          <PrimaryButton
            disabled={isPaymentPending}
            title={"Save Payment Details"}
            type={"submit"}
          />
        </footer>
      </form>
    </MuiModal>
  );
}
