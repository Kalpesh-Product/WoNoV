import CommonManageModal from "./Forms/CommonManageModal";
import PrimaryButton from "./PrimaryButton";

const ConfirmationModal = ({
  open,
  onClose,
  onConfirm,
  title = "Delete Record",
  message = "Are you sure you want to delete this record?",
  confirmText = "Yes",
  cancelText = "No",
  isLoading = false,
  children,
  cancelFirst = false,
  confirmDisabled = false,
  confirmIcon: ConfirmIcon,
  cancelIcon: CancelIcon,
  viewSectionTitle,
}) => {
  return (
    <CommonManageModal open={open} onClose={onClose} title={title} mode="view" headerIcon={ConfirmIcon} viewSectionTitle={viewSectionTitle || `${String(title).replace(/\s+(?:Sub-?Category|Asset)$/i, "").replace(/\s+Category$/i, "")} Confirmation`} viewHeightClass="h-auto max-h-[86vh]">
      <div className="flex flex-col gap-4">
        <p className="w-full whitespace-nowrap text-center text-content text-gray-700">{message}</p>
        {children}
        <div className="flex justify-center gap-3">
          <PrimaryButton
            title={confirmText}
            handleSubmit={onConfirm}
            isLoading={isLoading}
            disabled={isLoading || confirmDisabled}
            padding="px-5 py-1.5"
            externalStyles="min-w-[112px]"
            icon={ConfirmIcon}
          />
          <PrimaryButton
            title={cancelText}
            handleSubmit={onClose}
            disabled={isLoading}
            externalStyles={`!bg-gray-500 min-w-[88px] ${cancelFirst ? "order-first" : ""}`}
            padding="px-5 py-1.5"
            icon={CancelIcon}
          />
        </div>
      </div>
    </CommonManageModal>
  );
};

export default ConfirmationModal;
