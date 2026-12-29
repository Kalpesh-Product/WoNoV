import { useNavigate } from "react-router-dom";
import BrandTitle from "./BrandTitle";
import DashboardPopupMenu from "../DashboardPopupMenu";

// tabs: [{ label, route? }]   menuCards: same shape as DashboardPopupMenu
const DashboardHero = ({
  name,
  subtitle,
  image,
  tabs = [],
  menuCards = [],
  initialMenuCardTitle = null,
}) => {
  const navigate = useNavigate();

  return (
    <section className="relative flex min-h-[184px] flex-col overflow-hidden rounded-lg border border-[#e8ecf4] bg-white px-4 pt-4 shadow-sm sm:px-6 sm:pt-5">
      {image && (
        <img
          src={image}
          alt=""
          className="absolute inset-y-0 right-0 hidden h-full w-[64%] object-cover object-right opacity-30 md:block lg:opacity-100"
          style={{
            maskImage: "linear-gradient(to right, transparent 0%, black 20%)",
            WebkitMaskImage:
              "linear-gradient(to right, transparent 0%, black 20%)",
          }}
        />
      )}
      <div
        aria-hidden="true"
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(90deg, rgba(255,255,255,0.98) 0%, rgba(255,255,255,0.95) 36%, rgba(255,255,255,0.62) 55%, rgba(255,255,255,0) 78%)",
        }}
      />
      <div className="relative flex-1 md:w-[61%]">
        <BrandTitle className="text-sm" />
        <h1 className="mt-2.5 font-serif text-2xl font-semibold uppercase leading-none tracking-tight text-[#1E3D73] sm:text-[30px]">
          {name} <span className="text-[#E64B4B]">Dashboard</span>
        </h1>
        <p className="mb-3.5 mt-2.5 font-pmedium text-[15px] leading-tight text-[#1E3D73] sm:text-[19px]">
          {subtitle}
        </p>
      </div>
      <nav
        aria-label={`${name} dashboard navigation`}
        className="relative flex flex-wrap items-center gap-x-[22px]"
      >
        {tabs.map((tab) => (
          <button
            key={tab.label}
            type="button"
            onClick={tab.route ? () => navigate(tab.route) : undefined}
            className="group relative pb-[13px] pt-[5px] font-pmedium text-[12.5px] text-[#1E3D73] focus-visible:outline-none"
          >
            {tab.label}
            <span className="absolute inset-x-0 bottom-0 h-0.5 origin-left scale-x-0 rounded bg-[#E64B4B] transition-transform duration-200 group-hover:scale-x-100 group-focus-visible:scale-x-100" />
          </button>
        ))}
        {/* Small Menu button without the grid icon. Styled from here because the
            Sales dashboards use the same DashboardPopupMenu at its normal size. */}
        <div className="mb-1.5 [&>button>svg:first-child]:hidden [&>button>svg]:text-base [&>button]:gap-1.5 [&>button]:px-3 [&>button]:py-[5px] [&>button]:text-[12.5px] [&>button]:leading-snug">
          <DashboardPopupMenu
            cards={menuCards}
            moduleLabel={name}
            initialCardTitle={initialMenuCardTitle}
            defaultOpen={Boolean(initialMenuCardTitle)}
          />
        </div>
      </nav>
    </section>
  );
};

export default DashboardHero;
