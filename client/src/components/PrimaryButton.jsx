import React from "react";
import { CircularProgress } from "@mui/material"; // Import MUI Spinner
import { motion } from "motion/react";

const PrimaryButton = ({
  title,
  handleSubmit,
  type,
  form,
  fontSize,
  externalStyles,
  disabled,
  padding,
  className,
  icon: Icon,
  iconPosition = "start",
  iconSize,
  iconColor,
  style,
  titleStyle,
  variant = "primary",
  isLoading, // New prop for showing the spinner
}) => {
  const isToolbarVariant = variant === "toolbar";

  return (
    <motion.button
      data-ui-action="text"
      data-export-action={typeof title === "string" && /\bexport\b/i.test(title) ? "true" : undefined}
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.9 }}
      disabled={disabled || isLoading} // Disable if loading
      type={type}
      form={form}
      className={` flex items-center justify-center gap-2 ${
        disabled || isLoading
          ? "bg-gray-400 cursor-not-allowed text-white"
          : isToolbarVariant
            ? "min-h-[38px] border border-[#1E3D73] bg-[#1E3D73] text-white shadow-[0_1px_3px_rgba(15,23,42,0.16)] hover:border-[#16345f] hover:bg-[#16345f]"
            : "bg-primary text-white"
      } motion-preset-slide-up-sm ${isToolbarVariant ? "rounded-xl" : "rounded-md"} ${
        fontSize ? fontSize : "text-content leading-5"
      } ${externalStyles} ${padding ? padding : isToolbarVariant ? "px-4 py-2" : "px-8 py-2"} ${className}`}
      style={style}
      onClick={handleSubmit}>
      {Icon && iconPosition !== "end" ? <Icon aria-hidden="true" style={iconSize || iconColor ? { ...(iconSize ? { fontSize: iconSize } : {}), ...(iconColor ? { color: iconColor } : {}) } : undefined} /> : null}
      {isLoading && <CircularProgress size={16} color="#1E3D73" />}{" "}
      {/* Spinner */}
      <span className="whitespace-nowrap" style={titleStyle}>
        {isLoading ? `${title}` : title}
      </span>
      {Icon && iconPosition === "end" ? <Icon aria-hidden="true" style={iconSize || iconColor ? { ...(iconSize ? { fontSize: iconSize } : {}), ...(iconColor ? { color: iconColor } : {}) } : undefined} /> : null}
    </motion.button>
  );
};

export default PrimaryButton;
