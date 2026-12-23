import { Controller, useFieldArray, useWatch } from "react-hook-form";
import {
  FormControl,
  FormHelperText,
  IconButton,
  MenuItem,
  Select,
  TextField,
} from "@mui/material";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { DatePicker, LocalizationProvider } from "@mui/x-date-pickers";
import dayjs from "dayjs";
import PrimaryButton from "../PrimaryButton";
import FinanceExpenseType from "../FinanceExpenseType";
import AdminLoadingSkeleton from "../../pages/Dashboard/AdminDashboard/AdminLoadingSkeleton";
import { MdDeleteOutline } from "react-icons/md";

const RequestBudgetForm = ({
  formId,
  control,
  handleSubmit,
  onSubmit,
  isFinanceEntityRoute,
  isFinanceBudgetPage,
  isFinanceDtc,
  isHrLoading,
  hrFinance,
  expenseTypeOptions,
  lockCentralManagement = false,
  vendorsLoading,
  departmentVendors,
  locationsLoading,
  uniqueBuildings,
  filteredUnits,
  units,
  selectedBuilding,
  twoColumnLayout = false,
  showInlineSubmit = true,
}) => {
  const { fields, append, remove } = useFieldArray({ control, name: "addOns" });
  const actualAmount = Number(useWatch({ control, name: "actualAmount" }) || 0);
  const gstRate = Number(useWatch({ control, name: "gstRate" }) || 0);
  const gstAmount = (actualAmount * gstRate) / 100;
  const addOns = useWatch({ control, name: "addOns" }) || [];
  const addOnTotal = addOns.reduce(
    (sum, item) => sum + (Number(item?.amount) || 0),
    0,
  );
  const invoiceAmount = (
    actualAmount +
    (actualAmount * gstRate) / 100 +
    addOnTotal
  ).toFixed(2);

  return (
    <form
      id={formId}
      onSubmit={handleSubmit(onSubmit)}
      className={
        twoColumnLayout ? "grid grid-cols-1 gap-4 md:grid-cols-2" : "space-y-4"
      }
    >
      {/* Expense Name */}
      <Controller
        name="expanseName"
        control={control}
        rules={{ required: "Expense name is required" }}
        render={({ field, fieldState }) => (
          <TextField
            {...field}
            label="Expense Name"
            fullWidth
            size="small"
            error={!!fieldState.error}
            helperText={fieldState.error?.message}
          />
        )}
      />

      {/* Expense Type */}
      {isFinanceEntityRoute && isFinanceBudgetPage ? (
        <FinanceExpenseType
          control={control}
          isDempo={lockCentralManagement}
          loading={isHrLoading}
          options={
            expenseTypeOptions ??
            [
              ...new Set(
                hrFinance
                  .map((item) => String(item.expanseType || "").trim())
                  .filter(Boolean),
              ),
            ].sort((a, b) => a.localeCompare(b))
          }
        />
      ) : (
        <Controller
          name="expanseType"
          control={control}
          rules={{ required: "Expense type is required" }}
          render={({ field, fieldState }) => (
            <FormControl fullWidth error={!!fieldState.error}>
              <Select {...field} size="small" displayEmpty>
                <MenuItem value="" disabled>
                  Select Expense Type
                </MenuItem>
                {isHrLoading ? (
                  <AdminLoadingSkeleton variant="option" />
                ) : (
                  [
                    ...new Map(
                      hrFinance
                        .filter((item) => item.expanseType?.trim())
                        .map((item) => [item.expanseType, item]),
                    ).values(),
                  ].map((item) => (
                    <MenuItem key={item._id} value={item.expanseType}>
                      {item.expanseType}
                    </MenuItem>
                  ))
                )}
              </Select>
            </FormControl>
          )}
        />
      )}
      {/* Building */}
      <Controller
        name="building"
        control={control}
        rules={{ required: "Building is required" }}
        render={({ field, fieldState }) => (
          <FormControl fullWidth error={!!fieldState.error}>
            <Select
              {...field}
              size="small"
              displayEmpty
              disabled={isFinanceDtc}
            >
              <MenuItem value="" disabled>
                Select Building
              </MenuItem>
              {locationsLoading ? (
                <AdminLoadingSkeleton variant="option" />
              ) : (
                uniqueBuildings.map((building) => (
                  <MenuItem key={building[0]} value={building[1]}>
                    {building[1]}
                  </MenuItem>
                ))
              )}
            </Select>
          </FormControl>
        )}
      />

      {/* Unit */}
      <Controller
        name="unitId"
        control={control}
        rules={{ required: "Unit is required" }}
        render={({ field, fieldState }) => (
          <FormControl fullWidth error={!!fieldState.error}>
            <Select {...field} size="small" displayEmpty>
              <MenuItem value="" disabled>
                Select Unit
              </MenuItem>
              {locationsLoading ? (
                <AdminLoadingSkeleton variant="option" />
              ) : (
                (isFinanceEntityRoute ? filteredUnits : units)
                  .filter(
                    (unit) => unit.building?.buildingName === selectedBuilding,
                  )
                  .map((unit) => (
                    <MenuItem key={unit._id} value={unit._id}>
                      {unit.unitNo}
                    </MenuItem>
                  ))
              )}
            </Select>
          </FormControl>
        )}
      />

      <Controller
        name="vendor"
        control={control}
        render={({ field, fieldState }) => (
          <FormControl fullWidth error={!!fieldState.error}>
            <Select
              {...field}
              size="small"
              displayEmpty
              disabled={vendorsLoading}
            >
              <MenuItem value="">
                {vendorsLoading ? "Loading Vendors..." : "Vendor"}
              </MenuItem>
              {departmentVendors.map((vendor) => (
                <MenuItem key={vendor._id} value={vendor._id}>
                  {vendor.companyName || vendor.name}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        )}
      />

      <div>
        <Controller
          name="dueDate"
          control={control}
          rules={{ required: "Due date is required" }}
          render={({ field, fieldState }) => (
            <LocalizationProvider dateAdapter={AdapterDayjs}>
              <DatePicker
                {...field}
                label="Due Date"
                format="DD-MM-YYYY"
                value={field.value ? dayjs(field.value) : null}
                onChange={(date) =>
                  field.onChange(date ? date.toISOString() : null)
                }
                slotProps={{
                  textField: {
                    fullWidth: true,
                    size: "small",
                    error: !!fieldState.error,
                    helperText: fieldState.error?.message,
                  },
                }}
              />
            </LocalizationProvider>
          )}
        />
      </div>

      {/* Amount */}
      <Controller
        name="projectedAmount"
        control={control}
        rules={{
          required: "Amount is required",
          pattern: {
            value: /^[0-9]+(\.[0-9]{1,2})?$/,
            message: "Enter a valid amount",
          },
        }}
        render={({ field, fieldState }) => (
          <TextField
            {...field}
            label="Projected Amount"
            fullWidth
            size="small"
            error={!!fieldState.error}
            helperText={fieldState.error?.message}
          />
        )}
      />

      <Controller
        name="actualAmount"
        control={control}
        render={({ field }) => (
          <TextField
            {...field}
            label="Actual Amount"
            type="number"
            fullWidth
            size="small"
            inputProps={{ min: 0, step: "0.01" }}
          />
        )}
      />

      <Controller
        name="gstRate"
        control={control}
        render={({ field }) => (
          <FormControl fullWidth size="small">
            <Select {...field} displayEmpty>
              <MenuItem value="">Select GST</MenuItem>
              {[18, 5, 40].map((rate) => (
                <MenuItem key={rate} value={rate}>
                  {rate}%
                </MenuItem>
              ))}
            </Select>
            {gstRate > 0 && (
              <FormHelperText sx={{ color: "#16a34a", ml: 0 }}>
                GST: INR {Number(gstAmount.toFixed(2)).toLocaleString("en-IN", {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}
              </FormHelperText>
            )}
          </FormControl>
        )}
      />

      <Controller
        name="invoiceAmount"
        control={control}
        render={({ field }) => (
          <TextField
            {...field}
            value={invoiceAmount}
            label="Invoice Amount"
            fullWidth
            size="small"
            disabled
          />
        )}
      />

      <div
        className={twoColumnLayout ? "md:col-span-2 space-y-3" : "space-y-3"}
      >
        {fields.map((item, index) => (
          <div
            key={item.id}
            className="grid grid-cols-[1fr_1fr_auto] gap-3 items-center"
          >
            <Controller
              name={`addOns.${index}.name`}
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  label={`Add-on ${index + 1}`}
                  size="small"
                  fullWidth
                />
              )}
            />
            <Controller
              name={`addOns.${index}.amount`}
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  type="number"
                  label="Amount"
                  size="small"
                  fullWidth
                  inputProps={{ min: 0, step: "0.01" }}
                />
              )}
            />
            <IconButton
              type="button"
              aria-label="Remove add-on"
              onClick={() => remove(index)}
            >
              <MdDeleteOutline />
            </IconButton>
          </div>
        ))}
        <div className="flex justify-center">
          <PrimaryButton
            title="Add Add-on"
            type="button"
            handleSubmit={() => append({ name: "", amount: "" })}
          />
        </div>
      </div>

      {showInlineSubmit && (
        <div className="flex justify-center items-center">
          <PrimaryButton type={"submit"} title={"Submit"} />
        </div>
      )}
    </form>
  );
};

export default RequestBudgetForm;
