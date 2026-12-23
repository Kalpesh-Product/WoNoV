// MuiModal.js
import React, { useRef } from "react";
import { Modal, Box, IconButton } from "@mui/material";
import { IoMdClose } from "react-icons/io";
import { AnimatePresence, motion } from "motion/react";

const MuiModal = ({
  open,
  onClose,
  title,
  children,
  headerBackground,
  hideHeader = false,
  widthClass = "w-2/5",
  widthStyle,
  heightClass = "",
  maxHeightClass = "max-h-[90vh]",
  contentClassName = "p-4 overflow-y-auto",
}) => {
  const modalRef = useRef(null);
  return (
    <AnimatePresence>
      <Modal
        open={open}
        onClose={onClose}
        slotProps={{ backdrop: { sx: { bgcolor: "rgba(23, 32, 51, 0.8)", backdropFilter: "blur(2px)" } } }}
      >
        <div
          ref={modalRef}
          className="fixed inset-0 flex items-center justify-center"
        >
          <motion.div
            initial={{ y: 30 }}
            animate={{ y: 0 }}
            exit={{ y: -30 }}
            className={`${widthClass} ${heightClass} ${maxHeightClass} bg-white shadow-xl rounded-xl overflow-hidden outline-none flex flex-col`}
            style={widthStyle}
          >
            {/* Sticky Header */}
            {!hideHeader && (
              <div className="flex justify-between items-center px-4 py-2 rounded-t-xl border-b border-borderGray sticky top-0 z-10 bg-white">
                <div className="text-subtitle w-full text-center text-primary uppercase">
                  {title}
                </div>
                <IconButton
                  onClick={onClose}
                  sx={{
                    p: 0.5,
                    color: "#64748b",
                    transition: "color 150ms ease, background-color 150ms ease",
                    "&:hover": {
                      color: "#dc2626",
                      backgroundColor: "#fee2e2",
                    },
                  }}
                >
                  <IoMdClose className="text-subtitle" />
                </IconButton>
              </div>
            )}

            {/* Scrollable Content */}
            <div className={contentClassName}>{children}</div>
          </motion.div>
        </div>
      </Modal>
    </AnimatePresence>
  );
};

export default MuiModal;
