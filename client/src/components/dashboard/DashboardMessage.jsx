// Shown in place of a chart or table when there is nothing to draw.
// 120px is the size of every empty card; charts pass their own height so the
// card does not jump when the data changes.
const DashboardMessage = ({ title, text, height = 120 }) => (
  <div
    className="flex flex-col items-center justify-center gap-1.5 rounded-[10px] border border-dashed border-[#cbd7e8] bg-[#fafcff] p-5 text-center"
    style={{ minHeight: height }}
  >
    <p className="font-pmedium text-xs text-[#1E3D73]">{title}</p>
    {text && (
      <p className="max-w-md font-pregular text-[11px] leading-normal text-[#58709A]">
        {text}
      </p>
    )}
  </div>
);

export default DashboardMessage;
