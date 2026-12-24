import { useState } from "react";
import { Popover } from "@mui/material";
import dayjs from "dayjs";
import { DateRangePicker } from "react-date-range";
import { MdCalendarToday } from "react-icons/md";
import "react-date-range/dist/styles.css";
import "react-date-range/dist/theme/default.css";

const dateBox =
  "flex h-8 items-center whitespace-nowrap rounded-lg border border-[#1E3D73] bg-white px-3 font-pregular text-[11.5px] text-gray-600";

// range: { startDate, endDate } as Date objects.
const DashboardDateRange = ({ range, onChange }) => {
  const [anchor, setAnchor] = useState(null);

  return (
    <div className="flex items-center gap-2">
      <span className={dateBox}>
        {dayjs(range.startDate).format("DD MMM YYYY")}
      </span>
      <span className={dateBox}>
        {dayjs(range.endDate).format("DD MMM YYYY")}
      </span>
      <button
        type="button"
        aria-label="Select date range"
        title="Select date range"
        onClick={(event) => setAnchor(event.currentTarget)}
        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#1E3D73] text-white transition hover:bg-[#16345f] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b8d2f5]"
      >
        <MdCalendarToday size={15} aria-hidden="true" />
      </button>
      <Popover
        open={Boolean(anchor)}
        anchorEl={anchor}
        onClose={() => setAnchor(null)}
        anchorOrigin={{ vertical: "bottom", horizontal: "left" }}
      >
        {/* The ready-made ranges do not fit beside the calendar on a phone. */}
        <div className="max-sm:[&_.rdrDefinedRangesWrapper]:hidden">
          <DateRangePicker
            ranges={[{ ...range, key: "selection" }]}
            onChange={({ selection }) =>
              onChange({
                startDate: selection.startDate,
                endDate: selection.endDate,
              })
            }
            moveRangeOnFirstSelection={false}
            direction="vertical"
          />
        </div>
      </Popover>
    </div>
  );
};

export default DashboardDateRange;
