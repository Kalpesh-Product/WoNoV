import { Autocomplete, TextField } from "@mui/material";
import { Controller } from "react-hook-form";

const FinanceExpenseType = ({ control, options = [], isDempo = false, loading = false }) => (
  <Controller
    name="expanseType"
    control={control}
    rules={{ validate: (value) => Boolean(String(value || "").trim()) || "Expense type is required" }}
    render={({ field: { onChange, value, ref, ...field }, fieldState }) => isDempo ? (
      <TextField {...field} inputRef={ref} value="Central Management" label="Expense Type" fullWidth size="small" disabled />
    ) : (
      <Autocomplete
        {...field}
        fullWidth
        freeSolo
        autoSelect
        selectOnFocus
        options={options}
        value={value || null}
        loading={loading}
        noOptionsText="No options — type to add"
        onChange={(_, selected) => onChange(selected || "")}
        onInputChange={(_, input, reason) => { if (reason === "input") onChange(input); }}
        renderInput={(params) => <TextField {...params} inputRef={ref} size="small" label="Expense Type" error={!!fieldState.error} helperText={fieldState.error?.message} />}
      />
    )}
  />
);

export default FinanceExpenseType;
