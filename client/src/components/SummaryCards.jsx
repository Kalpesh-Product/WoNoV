import { motion } from "motion/react";
import {
  AccessTimeOutlined,
  CalendarMonthOutlined,
  CheckCircleOutline,
  EventAvailableOutlined,
  EventBusyOutlined,
} from "@mui/icons-material";

const getCardSubtitle = (label) => {
  const normalizedLabel = String(label || "").trim().toLowerCase();
  if (normalizedLabel.includes("total booking") || normalizedLabel.includes("total meeting")) return "All Meetings";
  if (normalizedLabel.includes("upcoming")) return "Upcoming Meetings";
  if (normalizedLabel.includes("ongoing") || normalizedLabel.includes("in progress")) return "Ongoing Meetings";
  if (normalizedLabel.includes("cancel")) return "Cancelled Meetings";
  if (normalizedLabel.includes("complete")) return "Completed Meetings";
  if (normalizedLabel.includes("monthly") && normalizedLabel.includes("credit")) return "Monthly Credit";
  if (normalizedLabel.includes("consumed") && normalizedLabel.includes("credit")) return "Consumed Credit";
  if (normalizedLabel.includes("remaining") && normalizedLabel.includes("credit")) return "Remaining Credit";
  if (normalizedLabel.includes("paid") && normalizedLabel.includes("credit")) return "Paid Credit";
  if (normalizedLabel.includes("review")) return "Total Reviews";
  if (normalizedLabel.includes("rating")) return "Average Rating";
  if (normalizedLabel.includes("credit")) return "Credit Balance";
  if (normalizedLabel.includes("half day")) return "Manage Half Day Client";
  if (normalizedLabel.includes("full day")) return "Manage Full Day Client";
  if (normalizedLabel.includes("meeting room")) return "Manage Meeting Room";
  if (normalizedLabel.includes("check") && normalizedLabel.includes("in")) return "Manage Check-In";
  if (normalizedLabel.includes("check") && normalizedLabel.includes("out")) return "Manage Check-Out";
  return "Current Total";
};

const SummaryCards = ({ cards = [], className = "", columns = 5 }) => (
  <div className={`grid grid-cols-1 gap-4 sm:grid-cols-2 ${columns === 2 ? "xl:grid-cols-2" : columns === 3 ? "xl:grid-cols-3" : columns === 4 ? "xl:grid-cols-4" : columns === 6 ? "xl:grid-cols-6" : "xl:grid-cols-5"} ${className}`}>
    {cards.map(({ id, label, value, subtitle, color, icon: Icon, iconColor, iconBackground, iconOverlay: OverlayIcon, onClick }, index) => (
      <motion.div
        key={id || label || index}
        onClick={onClick}
        role={onClick ? "button" : undefined}
        tabIndex={onClick ? 0 : undefined}
        onKeyDown={
          onClick
            ? (event) => {
                if (event.key === "Enter" || event.key === " ") {
                  event.preventDefault();
                  onClick(event);
                }
              }
            : undefined
        }
        whileHover={{ y: -3, scale: 1.01, boxShadow: "0 8px 22px rgba(15, 23, 42, 0.12)" }}
        transition={{ type: "spring", stiffness: 300, damping: 28 }}
        className={`relative flex min-h-[110px] items-center gap-3 overflow-hidden ${columns === 6 ? "px-3 py-3" : "px-4 py-3"} rounded-2xl border border-transparent border-l-[5px] border-l-[#0A2472] bg-white text-left shadow-[0_3px_10px_rgba(30,61,115,0.09)]${onClick ? " cursor-pointer" : ""}`}
      >
        <span className="min-w-0 flex-1">
          <span className={`${columns === 6 ? "block whitespace-nowrap text-[10px] min-[1800px]:text-xs tracking-[0.06em] min-[1800px]:tracking-[0.12em]" : "block truncate text-xs tracking-[0.12em]"} font-pmedium uppercase`} style={{ color }}>{label}</span>
          <span className="mt-2 block text-xl font-pbold leading-none text-slate-950">{value ?? 0}</span>
          <span className="mt-2 block whitespace-nowrap text-[13px] text-slate-500">{subtitle || getCardSubtitle(label)}</span>
        </span>
        <span className={`relative flex shrink-0 items-center justify-center rounded-full ${columns === 6 ? "h-9 w-9" : "h-11 w-11"}`} style={{ color, backgroundColor: iconBackground }}>
          {Icon ? <Icon sx={{ fontSize: columns === 6 ? 17 : 21, ...(iconColor ? { color: iconColor } : {}) }} style={{ fontSize: columns === 6 ? 17 : 21, ...(iconColor ? { color: iconColor } : {}) }} /> : null}
          {OverlayIcon && (
            <span className="absolute -bottom-0.5 -right-0.5 flex h-[18px] w-[18px] items-center justify-center rounded-full border-2 border-white bg-[#EFF6FF]">
              <OverlayIcon sx={{ fontSize: 12 }} />
            </span>
          )}
        </span>
      </motion.div>
    ))}
  </div>
);

export const SUMMARY_CARD_ICONS = {
  CalendarMonthOutlined,
  AccessTimeOutlined,
  CheckCircleOutline,
  EventAvailableOutlined,
  EventBusyOutlined,
};
export const BOOKING_SUMMARY_ICONS = SUMMARY_CARD_ICONS;
export default SummaryCards;
