import { CARD_HOVER, CARD_HOVER_STATIC, ICON_TONES } from "./dashboardTheme";

const DashboardMetricCard = ({
  title,
  icon: Icon,
  iconTone = "blue",
  iconClassName,
  leadingAction,
  headerRight,
  children,
  compact = false,
  liftOnHover = true,
  hoverEffect = true,
}) => (
  <section
    className={`min-w-0 rounded-xl border border-[#d7e0ee] bg-white text-left shadow-[0_2px_8px_rgba(30,61,115,0.06)] ${hoverEffect ? (liftOnHover ? CARD_HOVER : CARD_HOVER_STATIC) : ""} ${compact ? "px-5 py-3" : "p-5"}`}
  >
    <header className="mb-4 flex items-center justify-between gap-4 text-base font-pmedium text-[#1E3D73]">
      <div className="flex min-w-0 items-center gap-4">
        {leadingAction || (Icon && (
          <span
            className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full ${iconClassName || ICON_TONES[iconTone]}`}
          >
            <Icon size={28} aria-hidden="true" />
          </span>
        ))}
        <span className="min-w-0 whitespace-nowrap text-[15px] leading-tight">{title}</span>
      </div>
      {headerRight && <span className="shrink-0">{headerRight}</span>}
    </header>
    <div>{children}</div>
  </section>
);

export default DashboardMetricCard;
