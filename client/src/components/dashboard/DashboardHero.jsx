import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import {
  FiBarChart2,
  FiBookOpen,
  FiLayers,
  FiMenu,
  FiTarget,
} from "react-icons/fi";
import DashboardPopupMenu from "../DashboardPopupMenu";
import biznestLogo from "../../assets/biznest/biznest_logo.jpg";
import useAxiosPrivate from "../../hooks/useAxiosPrivate";

// tabs: [{ label, route? }]   menuCards: same shape as DashboardPopupMenu
const DashboardHero = ({
  name,
  subtitle,
  headingClassName = "",
  subtitleClassName = "",
  image,
  extendedImageFade = false,
  compactHeading = false,
  headline = null,
  footer = null,
  tabs = [],
  menuCards = [],
  initialMenuCardTitle = null,
  onMenuNavigate = null,
}) => {
  const navigate = useNavigate();
  const axios = useAxiosPrivate();
  const { data: companyLogo } = useQuery({
    queryKey: ["companyLogo"],
    queryFn: async () => (await axios.get("/api/company/get-company-logo")).data,
  });

  return (
    <section className="relative flex h-56 flex-col overflow-hidden rounded-lg border border-[#e8ecf4] bg-white px-2 pt-4 shadow-sm sm:px-3 sm:pt-5 md:h-60">
      {image && (
        <img
          src={image}
          alt=""
          className="absolute inset-y-0 right-0 hidden h-full w-[64%] object-cover object-right opacity-40 md:block lg:opacity-100"
          style={{
            maskImage: extendedImageFade
              ? "linear-gradient(to right, transparent 0%, black 30%)"
              : "linear-gradient(to right, transparent 0%, black 20%)",
            WebkitMaskImage:
              extendedImageFade
                ? "linear-gradient(to right, transparent 0%, black 30%)"
                : "linear-gradient(to right, transparent 0%, black 20%)",
          }}
        />
      )}
      <div
        aria-hidden="true"
        className="absolute inset-0"
        style={{
          background:
            extendedImageFade
              ? "linear-gradient(90deg, rgba(255,255,255,0.99) 0%, rgba(255,255,255,0.97) 35%, rgba(255,255,255,0.88) 49%, rgba(255,255,255,0.62) 61%, rgba(255,255,255,0.28) 73%, rgba(255,255,255,0.06) 84%, rgba(255,255,255,0) 90%)"
              : "linear-gradient(90deg, rgba(255,255,255,0.99) 0%, rgba(255,255,255,0.97) 30%, rgba(255,255,255,0.88) 42%, rgba(255,255,255,0.62) 54%, rgba(255,255,255,0.28) 66%, rgba(255,255,255,0.06) 76%, rgba(255,255,255,0) 82%)",
        }}
      />
      <div className="relative z-10 flex min-h-0 flex-1 flex-col justify-between">
        <img
          src={companyLogo?.logoUrl || biznestLogo}
          alt="BIZ Nest logo"
          className="h-4 w-20 object-contain object-left"
        />
        <h1 className={`w-full max-w-full whitespace-nowrap font-serif text-3xl font-semibold uppercase leading-[0.88] tracking-tight text-[#1E3D73] drop-shadow-sm md:w-[50%] ${compactHeading ? "sm:text-[40px] lg:text-[40px] min-[1800px]:text-[48px]" : "sm:text-[52px] lg:text-[52px] min-[1800px]:text-[60px]"} ${headingClassName}`}>
          {headline || <>{name} <span className="text-[#E64B4B]">Dashboard</span></>}
        </h1>
        <p className={`w-full max-w-full whitespace-nowrap font-pmedium text-base leading-tight text-[#1E3D73] md:w-[50%] sm:text-lg lg:text-2xl min-[1800px]:text-[26px] ${compactHeading ? "lg:!text-[28px] min-[1800px]:!text-[30px]" : ""} ${subtitleClassName}`}>
          {subtitle}
        </p>
        {footer}
        <nav
          aria-label={`${name} dashboard navigation`}
          className="relative -ml-2 flex w-full flex-wrap items-center gap-x-[18px] px-3 pb-[15px] sm:-ml-3 sm:px-4"
        >
          {tabs.map((tab) => {
            const Icon = tab.icon || {
              "Annual KPA": FiBarChart2,
              KRA: FiTarget,
              Handbook: FiBookOpen,
              "Performance Summary": FiLayers,
            }[tab.label];
            return (
              <button
                key={tab.label}
                type="button"
                onClick={tab.route ? () => navigate(tab.route) : undefined}
                className="group relative inline-flex items-center gap-2 pb-[5px] pt-[13px] font-pmedium text-xs text-[#1E3D73] focus-visible:outline-none sm:text-[13px] min-[1700px]:text-[15px]"
              >
                {Icon && <Icon className="shrink-0 text-lg sm:text-xl" aria-hidden="true" />}
                <span>{tab.label}</span>
                <span className="absolute inset-x-0 bottom-0 h-0.5 origin-left scale-x-0 rounded bg-[#E64B4B] transition-transform duration-200 group-hover:scale-x-100 group-focus-visible:scale-x-100" />
              </button>
            );
          })}
          {menuCards.length > 0 && (
            <div className="inline-flex min-h-[38px] shrink-0 translate-y-1 items-center gap-3">
              <span
                aria-hidden="true"
                className="h-7 border-l border-[#1E3D73]/50"
              />
              <DashboardPopupMenu
                cards={menuCards}
                moduleLabel={name}
                initialCardTitle={initialMenuCardTitle}
                defaultOpen={Boolean(initialMenuCardTitle)}
                onNavigate={onMenuNavigate}
                buttonIcon={FiMenu}
                buttonClassName="!py-1.5 !px-2 !border-[#1E3D73] !bg-[#1E3D73] !text-white hover:!bg-[#17315d]"
              />
            </div>
          )}
        </nav>
      </div>
    </section>
  );
};

export default DashboardHero;
