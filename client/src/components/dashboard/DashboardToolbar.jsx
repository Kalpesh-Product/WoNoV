import { MenuItem, TextField } from "@mui/material";
import { IoFilter } from "react-icons/io5";
import { LuDownload, LuSearch } from "react-icons/lu";
import DashboardDateRange from "./DashboardDateRange";

const ALL = "all";
const iconButton =
  "relative flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#dfe7f2] bg-white text-[#1E3D73] shadow-sm transition hover:bg-[#f5f8ff] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b8d2f5] disabled:cursor-default disabled:opacity-40 disabled:hover:bg-white";

// The row above a DashboardTable. Each part shows only when it is passed in.
const DashboardToolbar = ({
  onSearch,
  searchText,
  dateRange,
  onDateRangeChange,
  filter,
  filterValue,
  onFilterChange,
  actions,
  onExport,
  canExport,
  onOpenFilters,
  filterCount,
}) => (
  <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2.5">
    {onSearch && (
      <label className="relative min-w-[180px] flex-[0_1_280px]">
        <LuSearch
          size={14}
          aria-hidden="true"
          className="pointer-events-none absolute left-2.5 top-[9px] text-[#6b7c96]"
        />
        <input
          type="search"
          aria-label="Search table"
          placeholder="Search"
          value={searchText}
          onChange={(event) => onSearch(event.target.value)}
          className="h-8 w-full rounded-lg border border-[#dfe7f2] bg-white pl-[30px] pr-2.5 font-pregular text-[11.5px] text-[#1E3D73] outline-none placeholder:text-[#8294ac] focus:border-[#b8d2f5]"
        />
      </label>
    )}
    {dateRange && (
      <DashboardDateRange range={dateRange} onChange={onDateRangeChange} />
    )}
    <div className="flex flex-wrap items-center gap-2.5">
      {filter && (
        <TextField
          select
          size="small"
          label={filter.label}
          value={filterValue || ALL}
          onChange={({ target }) =>
            onFilterChange(target.value === ALL ? "" : target.value)
          }
          sx={{
            width: 130,
            "& .MuiOutlinedInput-root": { height: 32, borderRadius: "8px" },
            "& .MuiOutlinedInput-input": { fontSize: 11.5 },
            "& .MuiInputLabel-root": { fontSize: 13 },
            "& .MuiOutlinedInput-notchedOutline": {
              borderColor: "#dfe7f2",
              fontSize: 13,
            },
          }}
        >
          {[{ label: "All", value: ALL }, ...filter.options].map((option) => (
            <MenuItem
              key={option.value}
              value={option.value}
              sx={{ fontSize: 11.5 }}
            >
              {option.label}
            </MenuItem>
          ))}
        </TextField>
      )}
      {actions}
      {onExport && (
        <button
          type="button"
          aria-label="Export table"
          title="Export"
          disabled={!canExport}
          onClick={onExport}
          className={iconButton}
        >
          <LuDownload size={16} aria-hidden="true" />
        </button>
      )}
      {onOpenFilters && (
        <button
          type="button"
          aria-label={
            filterCount
              ? `Advanced filter, ${filterCount} applied`
              : "Advanced filter"
          }
          title="Advanced filter"
          onClick={onOpenFilters}
          className={iconButton}
        >
          <IoFilter size={16} aria-hidden="true" />
          {filterCount > 0 && (
            <span className="absolute -right-1.5 -top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#1976d2] px-1 font-pmedium text-[9px] text-white">
              {filterCount}
            </span>
          )}
        </button>
      )}
    </div>
  </div>
);

export default DashboardToolbar;
