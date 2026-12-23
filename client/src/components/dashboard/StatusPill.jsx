import { CHIP_TONES } from "./dashboardTheme";

const StatusPill = ({ label, tone = "grey" }) => (
  <span
    className={`inline-block min-w-[70px] whitespace-nowrap rounded-full border-0 px-3 py-[3px] text-center font-pmedium text-[10px] leading-snug ${CHIP_TONES[tone]}`}
  >
    {label}
  </span>
);

export default StatusPill;
