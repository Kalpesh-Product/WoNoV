import MuiModal from "../MuiModal";
import { MdOutlinePerson, MdOutlineClose, MdOutlineReplay } from "react-icons/md";
import { IoCreate } from "react-icons/io5";
import { useEffect, useState } from "react";
import { FormSection } from "./FormLayout";
import PrimaryButton from "../PrimaryButton";

const CommonManageModal = ({ open, onClose, onReset, showCancelButton = false, cancelLabel = "Cancel", formId, submitLabel = "Save Changes", submitIcon, submitDisabled = false, submitLoading = false, submitButtonClassName = "", viewSectionTitle, formSectionTitle = "Details", formSectionActions, footerAlignWithContent = false, centerFooterActions = false, headerIcon: HeaderIcon = MdOutlinePerson, sectionIcon: SectionIcon = HeaderIcon, title, children, mode = "view", viewHeightClass = "h-[86vh]", viewWidthClass = "w-[min(94vw,620px)]", editWidthClass = "w-[min(94vw,650px)]", editMaxWidth = 650, viewContentClassName = "visitor-view-modal-content" }) => {
  const isDetailsMode = mode === "view" || mode === "edit";
  const modalTitle = title || (mode === "edit" ? "Edit Visitor" : "Visitor Details");
  const [detailsModalWidth, setDetailsModalWidth] = useState(null);

  useEffect(() => {
    if (!open || mode !== "edit") return undefined;

    const initialViewportWidth = window.innerWidth;
    const initialModalWidth = Math.min(editMaxWidth, initialViewportWidth * 0.94);
    const preserveVisibleWidth = () => {
      const scaledWidth = initialModalWidth * (window.innerWidth / initialViewportWidth);
      setDetailsModalWidth(Math.min(scaledWidth, window.innerWidth * 0.94, editMaxWidth));
    };

    preserveVisibleWidth();
    window.addEventListener("resize", preserveVisibleWidth);
    return () => window.removeEventListener("resize", preserveVisibleWidth);
  }, [open, mode, editMaxWidth]);

  return (
    <MuiModal
      open={open}
      onClose={onClose}
      title={modalTitle}
      hideHeader={isDetailsMode}
      widthClass={
        isDetailsMode
          ? mode === "edit"
            ? editWidthClass
            : viewWidthClass
          : undefined
      }
      widthStyle={mode === "edit" && detailsModalWidth ? { width: `${detailsModalWidth}px` } : undefined}
      heightClass={mode === "view" ? viewHeightClass : undefined}
      contentClassName={isDetailsMode ? "flex min-h-0 flex-auto flex-col overflow-hidden p-0" : undefined}
    >
      {isDetailsMode ? (
        <div className="flex min-h-0 flex-auto flex-col border-t-4 border-[#1E3D73]">
          <header className="flex shrink-0 items-center gap-3 border-b-2 border-[#c4c9d1] bg-white px-4 py-4">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#1E3D73] text-white shadow-md">
              <HeaderIcon aria-hidden="true" size={20} />
            </div>
            <h2 className={`${mode === "view" ? "visitor-modal-title" : ""} min-w-0 flex-1 break-words text-[1.5rem] font-pmedium uppercase leading-[1.5] text-[#1E3D73]`}>
              {modalTitle}
            </h2>
            <button
              type="button"
              aria-label="Close details"
              onClick={onClose}
              className="ml-auto shrink-0 rounded-md p-1 text-[#7b8794] transition-colors duration-150 hover:bg-[#fee2e2] hover:text-[#dc2626]"
            >
              <MdOutlineClose size={19} />
            </button>
          </header>
          <div className={`min-h-0 flex-auto overflow-y-auto p-4 ${mode === "view" ? viewContentClassName : ""}`}>
            {mode === "edit" ? (
              <FormSection
                title={formSectionTitle}
                icon={SectionIcon}
                fullWidth
                titleRightContent={formSectionActions}
                bodyClassName="!block !p-4"
              >
                {children}
              </FormSection>
            ) : mode === "view" && viewSectionTitle ? (
              <FormSection
                title={viewSectionTitle}
                icon={SectionIcon}
                fullWidth
                bodyClassName="!block !p-4"
              >
                {children}
              </FormSection>
            ) : children}
          </div>
          {mode === "edit" && (onReset || formId) && (
            <footer className={`flex shrink-0 items-center ${centerFooterActions ? "justify-center" : onReset ? "justify-between" : "justify-end"} gap-4 border-t border-[#cbd5e1] bg-white ${footerAlignWithContent ? "mx-4 px-0" : "px-4"} py-3`}>
              {onReset && (
                <button
                  type="button"
                  onClick={onReset}
                  className="inline-flex items-center gap-2 rounded-md border border-[#1E3D73] px-4 py-2 text-sm text-[#1E3D73] transition-colors hover:bg-[#eff6ff]"
                >
                  <MdOutlineReplay size={18} />
                  Reset
                </button>
              )}
              <div className="flex items-center gap-3">
                {showCancelButton && (
                  <button
                    type="button"
                    onClick={onClose}
                    className="inline-flex items-center gap-2 rounded-md bg-[#FF7F7F] px-5 py-2 text-sm text-white transition-colors hover:bg-[#f06f6f]"
                  >
                    <MdOutlineClose size={18} />
                    <span>{cancelLabel}</span>
                  </button>
                )}
                <PrimaryButton
                  type="submit"
                  form={formId}
                  title={submitLabel}
                  disabled={submitDisabled}
                  isLoading={submitLoading}
                  padding="px-6 py-2"
                  className={submitButtonClassName}
                  icon={submitIcon || (submitLabel === "Create" ? IoCreate : undefined)}
                  iconSize={20}
                />
              </div>
            </footer>
          )}
        </div>
      ) : children}
    </MuiModal>
  );
};

export default CommonManageModal;
