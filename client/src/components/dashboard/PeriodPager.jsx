import { MdNavigateBefore, MdNavigateNext } from "react-icons/md";

const buttonClass =
  "flex h-6 w-[30px] items-center justify-center rounded-md bg-[#eef3fb] text-[#1E3D73] transition hover:bg-[#dfe9fa] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b8d2f5] disabled:cursor-default disabled:opacity-40 disabled:hover:bg-[#eef3fb]";

// Arrows around a period such as "FY 2026-27" or "October 2026".
// Leave out onPrevious / onNext to disable that arrow.
const PeriodPager = ({
  label,
  unit = "period",
  onPrevious,
  onNext,
  compact = false,
}) => (
  <div
    className={`${compact ? "mt-0 gap-3.5" : "mt-2 gap-3.5"} flex items-center justify-center font-pmedium text-[11.5px] text-[#1E3D73]`}
  >
    <button
      type="button"
      aria-label={`Previous ${unit}`}
      disabled={!onPrevious}
      onClick={onPrevious}
      className={buttonClass}
    >
      <MdNavigateBefore size={18} aria-hidden="true" />
    </button>
    <span aria-live="polite">{label}</span>
    <button
      type="button"
      aria-label={`Next ${unit}`}
      disabled={!onNext}
      onClick={onNext}
      className={buttonClass}
    >
      <MdNavigateNext size={18} aria-hidden="true" />
    </button>
  </div>
);

export default PeriodPager;
