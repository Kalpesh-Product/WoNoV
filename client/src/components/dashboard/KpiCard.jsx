import { LuChevronDown } from "react-icons/lu";
import { Link } from "react-router-dom";
import { CARD_HOVER, ICON_TONES, VALUE_TONES } from "./dashboardTheme";

// Pass `to` to open a page, or `onClick` to scroll to a table on this page.
// Without either, the card is plain text.
const KpiCard = ({
  label,
  subLabel,
  value,
  icon: Icon,
  iconTone = "blue",
  valueTone = "navy",
  loading = false,
  badge = null,
  labelClassName = "",
  subLabelClassName = "",
  valueClassName = "",
  hoverEffect = true,
  to,
  onClick,
}) => {
  const Wrapper = to ? Link : onClick ? "button" : "div";
  const wrapperProps = to ? { to } : onClick ? { type: "button", onClick } : {};

  return (
    <Wrapper
      {...wrapperProps}
      className={`flex h-[76px] min-h-[76px] min-w-0 items-center gap-3 rounded-lg border border-[#e8ecf4] bg-white px-4 py-3 text-left shadow-sm ${hoverEffect ? CARD_HOVER : ""} ${
        to || onClick
          ? "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b8d2f5]"
          : ""
      }`}
    >
      <span
        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full ${ICON_TONES[iconTone]}`}
      >
        {Icon && <Icon size={22} aria-hidden="true" />}
      </span>
      <span className="min-w-0 flex-1">
        {badge ? (
          <span className="flex w-full min-w-0 items-center gap-1">
            <span className={`block min-w-0 flex-1 truncate font-pregular text-[14px] leading-tight text-[#1E3D73] ${labelClassName}`}>
              {label}
            </span>
            {badge}
          </span>
        ) : (
          <span className={`block truncate font-pregular text-[14px] leading-tight text-[#1E3D73] ${labelClassName}`}>
            {label}
          </span>
        )}
        {subLabel && (
          <span className={`mt-px block truncate font-pmedium text-[11px] leading-snug text-[#58709A] ${subLabelClassName}`}>
            {subLabel}
          </span>
        )}
        {loading ? (
          <span
            role="status"
            aria-label={`Loading ${label}`}
            className="mt-1 block h-5 w-24 animate-pulse rounded bg-gray-200"
          />
        ) : (
          <span
            className={`mt-0.5 block font-pmedium text-[17px] leading-tight ${VALUE_TONES[valueTone]} ${valueClassName}`}
          >
            {value}
          </span>
        )}
      </span>
      {!to && onClick && (
        <LuChevronDown
          size={16}
          aria-hidden="true"
          className="ml-auto shrink-0 text-[#58709A]"
        />
      )}
    </Wrapper>
  );
};

export default KpiCard;
