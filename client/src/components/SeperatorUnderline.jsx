const SeperatorUnderline = ({
  title,
  smallText = false,
  expanded = true,
  onToggle,
}) => {
  return (
    <div className="flex items-center gap-2">
      <div className="h-[0.05rem] bg-borderGray w-full"></div>
      <button
        type="button"
        onClick={onToggle}
        className={`${
          smallText ? "text-content whitespace-nowrap" : "text-content"
        } text-borderGray transition-colors hover:text-primary`}
        aria-expanded={expanded}
      >
        {title}
      </button>
      <div className="h-[0.05rem] bg-borderGray w-full"></div>
    </div>
  );
};

export default SeperatorUnderline;
