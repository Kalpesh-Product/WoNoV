import { FormHelperText, MenuItem, TextField } from "@mui/material";
import { DatePicker } from "@mui/x-date-pickers";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import dayjs from "dayjs";
import { Controller, useForm } from "react-hook-form";
import { MdEdit, MdSave } from "react-icons/md";
import { toast } from "sonner";
import AttachmentFilesInput from "../../../components/AttachmentFilesInput";
import CommonManageModal from "../../../components/Forms/CommonManageModal";
import useAxiosPrivate from "../../../hooks/useAxiosPrivate";
import { normalizeBudgetAmount } from "../../../utils/budgetAmounts";
import { getInvoiceFiles } from "./legalInvoiceFiles";

const FORM_ID = "legal-expense-edit-form";
// Every list that shows these budgets.
const BUDGET_QUERIES = [
  "legal-dashboard-budget",
  "departmentBudget",
  "financeBudget",
];

// Edits one Legal expense with the same rules as the Budget page: the actual
// amount and the invoices open up once Finance has approved it.
const LegalExpenseEdit = ({ budget, department, expenseTypes, onClose }) => {
  const axios = useAxiosPrivate();
  const queryClient = useQueryClient();
  const isApproved = budget.status === "Approved";
  const saved = {
    expanseName: budget.expanseName || "",
    expanseType: budget.expanseType || "",
    vendor: budget.vendor?._id || "",
    building: budget.unit?.building?._id || "",
    unit: budget.unit?._id || "",
    dueDate: budget.dueDate || "",
    actualAmount: String(normalizeBudgetAmount(budget.actualAmount)),
    invoices: getInvoiceFiles(budget),
  };
  const { control, handleSubmit, reset, setValue, watch } = useForm({
    defaultValues: saved,
  });

  const { data: vendors = [], isLoading: vendorsLoading } = useQuery({
    queryKey: ["budgetVendors", department?._id],
    enabled: Boolean(department?._id),
    queryFn: async () => {
      const response = await axios.get(
        `/api/vendors/get-vendors/${department._id}`,
      );
      return Array.isArray(response.data)
        ? response.data.filter((vendor) => vendor?.status === "Active")
        : [];
    },
  });
  const { data: units = [], isLoading: unitsLoading } = useQuery({
    queryKey: ["units"],
    queryFn: async () => {
      const response = await axios.get("/api/company/fetch-units");
      return response.data;
    },
  });

  // Keep the saved choice in each list, even while loading or when it is no
  // longer offered.
  const withSaved = (options, value, label) =>
    value && !options.some((option) => option.value === value)
      ? [{ value, label: label || value }, ...options]
      : options;
  const vendorOptions = withSaved(
    vendors.map((vendor) => ({
      value: vendor._id,
      label: vendor.companyName || vendor.name,
    })),
    saved.vendor,
    budget.vendor?.companyName || budget.vendor?.name || "Current vendor",
  );
  const buildingOptions = withSaved(
    [
      ...new Map(
        units
          .filter((unit) => unit.building?._id)
          .map((unit) => [unit.building._id, unit.building.buildingName]),
      ),
    ].map(([value, label]) => ({ value, label })),
    saved.building,
    budget.unit?.building?.buildingName,
  );
  const building = watch("building");
  const unitOptions = withSaved(
    units
      .filter((unit) => unit.building?._id === building)
      .map((unit) => ({ value: unit._id, label: unit.unitNo })),
    building === saved.building ? saved.unit : "",
    budget.unit?.unitNo,
  );

  const { mutate: save, isPending } = useMutation({
    mutationFn: async ({ changes, invoices }) => {
      if (Object.keys(changes).length) {
        await axios.patch(`/api/budget/update-budget/${budget._id}`, changes);
      }
      if (invoices) {
        const formData = new FormData();
        invoices
          .filter((file) => file instanceof File)
          .forEach((file) => formData.append("invoice", file));
        formData.append(
          "retainedInvoices",
          JSON.stringify(
            invoices
              .filter((file) => !(file instanceof File))
              .map(({ id, link, name, date }) => ({ id, link, name, date })),
          ),
        );
        formData.append("departmentName", department?.name || "");
        try {
          await axios.patch(
            `/api/budget/upload-budget-invoice/${budget._id}`,
            formData,
            { headers: { "Content-Type": "multipart/form-data" } },
          );
        } catch (error) {
          const reason = error.response?.data?.message || "Please try again";
          throw new Error(
            Object.keys(changes).length
              ? `Details saved, but not the invoices. ${reason}`
              : `Could not save the invoices. ${reason}`,
          );
        }
      }
    },
    onSuccess: () => {
      toast.success("Expense updated successfully");
      onClose();
    },
    // The form stays open with its values, so it can be saved again.
    onError: (error) =>
      toast.error(
        error.response?.data?.message ||
          error.message ||
          "Could not update expense",
      ),
    onSettled: () =>
      BUDGET_QUERIES.forEach((key) =>
        queryClient.invalidateQueries({ queryKey: [key] }),
      ),
  });

  const onSubmit = (data) => {
    const fields = ["expanseName", "expanseType", "vendor", "unit", "dueDate"];
    if (isApproved) fields.push("actualAmount");
    // Unchanged values are not sent: saving an amount also resets its date.
    const changes = Object.fromEntries(
      fields
        .filter((field) => data[field] !== saved[field])
        .map((field) => [field, data[field]]),
    );
    const invoicesChanged =
      isApproved &&
      (data.invoices.length !== saved.invoices.length ||
        data.invoices.some((file) => file instanceof File));

    if (!Object.keys(changes).length && !invoicesChanged) {
      onClose();
      return;
    }
    save({ changes, invoices: invoicesChanged ? data.invoices : null });
  };

  const renderField = (
    name,
    label,
    { options, emptyLabel, rules, ...props },
  ) => (
    <Controller
      name={name}
      control={control}
      rules={rules}
      render={({ field: { ref, onChange, ...field }, fieldState }) => (
        <TextField
          {...field}
          inputRef={ref}
          onChange={(event) => {
            onChange(event);
            if (name === "building") setValue("unit", "");
          }}
          label={label}
          select={Boolean(options)}
          size="small"
          fullWidth
          error={Boolean(fieldState.error)}
          helperText={fieldState.error?.message}
          {...props}
        >
          {emptyLabel && <MenuItem value="">{emptyLabel}</MenuItem>}
          {options?.map((option) => (
            <MenuItem key={option.value} value={option.value}>
              {option.label}
            </MenuItem>
          ))}
        </TextField>
      )}
    />
  );

  return (
    <CommonManageModal
      open
      onClose={onClose}
      title="Edit Expense"
      onReset={() => reset()}
      formId={FORM_ID}
      mode="edit"
      headerIcon={MdEdit}
      sectionIcon={MdEdit}
      formSectionTitle="Expense Information"
      submitLabel="Save Changes"
      submitIcon={MdSave}
      submitDisabled={isPending}
      submitLoading={isPending}
    >
      <form
        id={FORM_ID}
        onSubmit={handleSubmit(onSubmit)}
        className="grid grid-cols-1 gap-4 md:grid-cols-2"
      >
        {renderField("expanseName", "Expense Name", {
          rules: {
            validate: (value) =>
              Boolean(value.trim()) || "Expense name is required",
          },
        })}
        {renderField("expanseType", "Expense Type", {
          options: expenseTypes.map((type) => ({ value: type, label: type })),
          rules: { required: "Expense type is required" },
        })}
        {renderField("building", "Building", {
          options: buildingOptions,
          disabled: unitsLoading,
        })}
        {renderField("unit", "Unit", {
          options: unitOptions,
          disabled: unitsLoading,
          rules: { required: "Unit is required" },
        })}
        {renderField("vendor", "Vendor (Optional)", {
          options: vendorOptions,
          emptyLabel: "No Vendor",
          disabled: vendorsLoading,
        })}
        <Controller
          name="dueDate"
          control={control}
          rules={{
            validate: (value) =>
              (Boolean(value) && dayjs(value).isValid()) ||
              "Due date is required",
          }}
          render={({ field, fieldState }) => (
            <DatePicker
              label="Due Date"
              format="DD-MM-YYYY"
              value={field.value ? dayjs(field.value) : null}
              onChange={(date) =>
                field.onChange(date?.isValid() ? date.toISOString() : null)
              }
              slotProps={{
                textField: {
                  fullWidth: true,
                  size: "small",
                  error: Boolean(fieldState.error),
                  helperText: fieldState.error?.message,
                },
              }}
            />
          )}
        />
        <TextField
          label="Projected Amount"
          value={normalizeBudgetAmount(budget.projectedAmount)}
          size="small"
          fullWidth
          disabled
        />
        {isApproved &&
          renderField("actualAmount", "Actual Amount", {
            rules: {
              required: "Actual amount is required",
              pattern: {
                value: /^[0-9]+(\.[0-9]{1,2})?$/,
                message: "Enter a valid amount",
              },
            },
          })}
        <div className="col-span-full">
          {isApproved ? (
            <Controller
              name="invoices"
              control={control}
              render={({ field: { value, onChange } }) => (
                <AttachmentFilesInput
                  id="legal-expense-invoices"
                  label="Upload Invoices"
                  value={value}
                  onChange={onChange}
                />
              )}
            />
          ) : (
            <FormHelperText>
              The actual amount and invoices can be added after Finance approves
              this expense.
            </FormHelperText>
          )}
        </div>
      </form>
    </CommonManageModal>
  );
};

export default LegalExpenseEdit;
