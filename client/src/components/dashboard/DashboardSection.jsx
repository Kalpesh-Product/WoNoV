import BrandTitle from "./BrandTitle";
import { CHIP_TONES, SECTION_HOVER } from "./dashboardTheme";

// chips: [{ label, value?, tone? }]
// id: lets a KPI card scroll to this section.
const DashboardSection = ({
  id,
  title,
  chips = [],
  headerRightContent,
  children,
  className = "",
  headerClassName = "",
}) => (
  <section
    id={id}
    className={`dashboard-section-enter flex min-w-0 scroll-mt-3 flex-col overflow-hidden rounded-lg border border-[#1E3D73] bg-white motion-preset-slide-up-sm ${SECTION_HOVER} ${className}`}
  >
    <header className={`flex flex-wrap items-center justify-between gap-2.5 border-b border-[#1E3D73] px-4 py-3 ${headerClassName}`}>
      <h2 className="font-pmedium text-[15px] uppercase leading-snug tracking-[0.01em] text-[#1E3D73]">
        <BrandTitle className="mr-2 tracking-normal" />
        {title}
      </h2>
      {(chips.length > 0 || headerRightContent) && (
        <div className="flex flex-wrap items-center justify-end gap-2">
          {chips.map((chip) => (
            <span
              key={chip.label}
              className={`whitespace-nowrap rounded-lg border px-3 py-1.5 font-pmedium text-sm uppercase leading-snug ${CHIP_TONES[chip.tone || "blue"]}`}
            >
              {chip.label}
              {chip.value !== undefined && ` : ${chip.value}`}
            </span>
          ))}
          {headerRightContent}
        </div>
      )}
    </header>
    <div className="flex min-w-0 flex-1 flex-col justify-center px-4 pb-4 pt-3">
      {children}
    </div>
  </section>
);

export default DashboardSection;
