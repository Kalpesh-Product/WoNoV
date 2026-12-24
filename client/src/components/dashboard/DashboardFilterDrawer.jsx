import { useState } from "react";
import { MenuItem, TextField } from "@mui/material";
import MuiAside from "../MuiAside";
import PrimaryButton from "../PrimaryButton";
import SecondaryButton from "../SecondaryButton";

const FilterForm = ({ columns, rows, values, onApply }) => {
  const [draft, setDraft] = useState(values);

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        onApply(draft);
      }}
    >
      {columns.map((column) => (
        <TextField
          key={column.key}
          label={column.label}
          select={Boolean(column.choices)}
          size="small"
          margin="normal"
          fullWidth
          value={draft[column.key] || ""}
          onChange={(event) =>
            setDraft({ ...draft, [column.key]: event.target.value })
          }
        >
          {column.choices && <MenuItem value="">All</MenuItem>}
          {column.choices &&
            [...new Set(rows.map((row) => row[column.key]))]
              .sort()
              .map((option) => (
                <MenuItem key={option} value={option}>
                  {option}
                </MenuItem>
              ))}
        </TextField>
      ))}
      <div className="flex items-center justify-center gap-4 py-4">
        <PrimaryButton title="Apply Filters" type="submit" />
        <SecondaryButton
          title="Clear Filters"
          type="button"
          handleSubmit={() => onApply({})}
        />
      </div>
    </form>
  );
};

// One field per table column; opens from the right like the other tables.
const DashboardFilterDrawer = ({ open, onClose, ...formProps }) => (
  <MuiAside open={open} onClose={onClose} title="Advanced Filter">
    <FilterForm {...formProps} />
  </MuiAside>
);

export default DashboardFilterDrawer;
