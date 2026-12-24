import { MenuItem, Pagination, TextField } from "@mui/material";

// Same style as the paging under the AgTable lists, in the smaller text size of
// the new dashboards: rows per page, "1-25 of 87", then the page numbers.
const DashboardPagination = ({
  page,
  pageSize,
  pageSizeOptions,
  total,
  onPageChange,
  onPageSizeChange,
}) => (
  <div className="mt-2.5 flex flex-wrap items-center justify-between gap-3">
    <div className="flex items-center gap-2.5">
      <TextField
        select
        size="small"
        value={pageSize}
        onChange={(event) => onPageSizeChange(Number(event.target.value))}
        slotProps={{
          select: { SelectDisplayProps: { "aria-label": "Rows per page" } },
        }}
        sx={{
          minWidth: 64,
          "& .MuiOutlinedInput-input": {
            py: "5px",
            pl: "10px",
            fontSize: 11,
            lineHeight: "18px",
            minHeight: 0,
          },
          "& .MuiSelect-icon": { fontSize: 18 },
        }}
      >
        {pageSizeOptions.map((option) => (
          <MenuItem key={option} value={option} sx={{ fontSize: 11 }}>
            {option}
          </MenuItem>
        ))}
      </TextField>
      <span className="font-pregular text-[11px] text-gray-600">
        {total ? (page - 1) * pageSize + 1 : 0}-
        {Math.min(page * pageSize, total)} of {total}
      </span>
    </div>
    <Pagination
      aria-label="Table pages"
      page={page}
      count={Math.max(1, Math.ceil(total / pageSize))}
      onChange={(_, nextPage) => onPageChange(nextPage)}
      color="primary"
      size="small"
      sx={{
        "& .MuiPaginationItem-root": { fontSize: 11 },
        "& .MuiPaginationItem-icon": { fontSize: 16 },
      }}
      showFirstButton
      showLastButton
    />
  </div>
);

export default DashboardPagination;
