// The main button of a table toolbar, such as "Request Budget".
const DashboardButton = ({ label, icon: Icon, onClick }) => (
  <button
    type="button"
    onClick={onClick}
    className="flex h-8 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg bg-[#1E3D73] px-3.5 font-pregular text-[11.5px] text-white transition hover:bg-[#16345f] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b8d2f5]"
  >
    {Icon && <Icon size={16} aria-hidden="true" />}
    {label}
  </button>
);

export default DashboardButton;
