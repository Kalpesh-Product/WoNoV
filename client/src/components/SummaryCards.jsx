import { motion } from "motion/react";
import {
  AccessTimeOutlined,
  CalendarMonthOutlined,
  CheckCircleOutline,
  EventAvailableOutlined,
  EventBusyOutlined,
} from "@mui/icons-material";

const SummaryCards = ({ cards = [], className = "", columns = 5 }) => (
  <div className={`grid grid-cols-1 gap-4 sm:grid-cols-2 ${columns === 2 ? "xl:grid-cols-2" : columns === 4 ? "xl:grid-cols-4" : "xl:grid-cols-5"} ${className}`}>
    {cards.map(({ label, value, color, icon: Icon, iconBackground, iconOverlay: OverlayIcon }) => (
      <motion.div
        key={label}
        whileHover={{ y: -2, scale: 1.02, boxShadow: "0 5px 16px rgba(15, 23, 42, 0.14)" }}
        transition={{ type: "spring", stiffness: 320, damping: 26 }}
        className="flex min-h-[104px] items-center justify-between gap-4 rounded-[30px] border border-slate-100 border-l-[5px] border-l-[#0A2472] bg-white px-6 py-5 text-left shadow-[0_2px_5px_rgba(15,23,42,0.06)]"
      >
        <span className="min-w-0">
          <span className="block truncate text-xs font-pmedium uppercase tracking-[0.12em]" style={{ color }}>{label}</span>
          <span className="mt-2 block text-xl font-pbold leading-none text-slate-950">{value ?? 0}</span>
        </span>
        <span className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full" style={{ color, backgroundColor: iconBackground }}>
          <Icon sx={{ fontSize: 21 }} />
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
