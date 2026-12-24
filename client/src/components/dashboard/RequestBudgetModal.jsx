import { useQuery, useQueryClient, useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { MdAttachMoney, MdSave } from "react-icons/md";
import { toast } from "sonner";
import useAxiosPrivate from "../../hooks/useAxiosPrivate";
import CommonManageModal from "../Forms/CommonManageModal";
import RequestBudgetForm from "../Pages/RequestBudgetForm";

const FORM_ID = "dashboard-request-budget-form";

// The Request Budget form of the department Budget pages, for a dashboard.
// budgets:     the department's budgets, which supply the expense types.
// onRequested: refresh the dashboard's own budgets here.
const RequestBudgetModal = ({
  open,
  onClose,
  departmentId,
  budgets,
  onRequested,
}) => {
  const axios = useAxiosPrivate();
  const queryClient = useQueryClient();
  const { control, handleSubmit, reset, watch } = useForm({
    defaultValues: {
      expanseName: "",
      expanseType: "",
      vendor: "",
      building: "",
      unitId: "",
      projectedAmount: "",
      actualAmount: null,
      dueDate: "",
      typeOfBudget: "Direct Budget",
    },
  });

  const { data: vendors = [], isLoading: vendorsLoading } = useQuery({
    queryKey: ["budgetVendors", departmentId],
    enabled: open && Boolean(departmentId),
    queryFn: async () => {
      const response = await axios.get(
        `/api/vendors/get-vendors/${departmentId}`,
      );
      return Array.isArray(response.data)
        ? response.data.filter((vendor) => vendor?.status === "Active")
        : [];
    },
  });
  const { data: units = [], isLoading: unitsLoading } = useQuery({
    queryKey: ["units"],
    enabled: open,
    queryFn: async () => {
      const response = await axios.get("/api/company/fetch-units");
      return response.data;
    },
  });
  const buildings = [
    ...new Map(
      units
        .filter((unit) => unit.building?._id)
        .map((unit) => [unit.building._id, unit.building.buildingName]),
    ),
  ];

  const { mutate: requestBudget, isPending } = useMutation({
    mutationFn: async (data) => {
      const response = await axios.post(
        `/api/budget/request-budget/${departmentId}`,
        { ...data, expanseType: data.expanseType.trim() },
      );
      return response.data;
    },
    onSuccess: (data) => {
      toast.success(data?.message || "Budget requested");
      reset();
      onClose();
      queryClient.invalidateQueries({ queryKey: ["departmentBudget"] });
      onRequested?.();
    },
    // The form stays open with its values, so the request can be sent again.
    onError: (error) =>
      toast.error(error.response?.data?.message || "Could not request budget"),
  });

  return (
    <CommonManageModal
      title="Request Budget"
      open={open}
      onClose={onClose}
      onReset={() => reset()}
      formId={FORM_ID}
      mode="edit"
      headerIcon={MdAttachMoney}
      sectionIcon={MdAttachMoney}
      formSectionTitle="Budget Information"
      submitLabel="Submit"
      submitIcon={MdSave}
      submitDisabled={isPending}
      submitLoading={isPending}
    >
      <RequestBudgetForm
        formId={FORM_ID}
        control={control}
        handleSubmit={handleSubmit}
        onSubmit={(data) => requestBudget(data)}
        hrFinance={budgets}
        vendorsLoading={vendorsLoading}
        departmentVendors={vendors}
        locationsLoading={unitsLoading}
        uniqueBuildings={buildings}
        units={units}
        selectedBuilding={watch("building")}
        twoColumnLayout
        showInlineSubmit={false}
      />
    </CommonManageModal>
  );
};

export default RequestBudgetModal;
