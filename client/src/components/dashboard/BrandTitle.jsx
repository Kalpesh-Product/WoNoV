const BrandTitle = ({ className = "" }) => (
  <span
    aria-label="BIZ Nest"
    className={`inline-block whitespace-nowrap font-pmedium normal-case text-[#2a2525] ${className}`}
  >
    BI<span className="text-[#d62828]">Z</span> Nest
  </span>
);

export default BrandTitle;
