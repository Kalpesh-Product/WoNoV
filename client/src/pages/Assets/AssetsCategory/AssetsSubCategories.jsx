import { useState } from "react";
import { useForm, Controller } from "react-hook-form";
import {
  CircularProgress,
  MenuItem,
  TextField,
} from "@mui/material";
import YearWiseTable from "../../../components/Tables/YearWiseTable";
import CommonManageModal from "../../../components/Forms/CommonManageModal";
import useAxiosPrivate from "../../../hooks/useAxiosPrivate";
import { useQuery, useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import useAuth from "../../../hooks/useAuth";
import { queryClient } from "../../../main";
import SummaryCards, { SUMMARY_CARD_ICONS } from "../../../components/SummaryCards";
import { Add, RadioButtonCheckedOutlined, CancelOutlined } from "@mui/icons-material";
import StatusChip from "../../../components/StatusChip";
import DetalisFormatted from "../../../components/DetalisFormatted";
import { useSelector } from "react-redux";
import { useEffect } from "react";
import ConfirmationModal from "../../../components/ConfirmationModal";
import { MdDeleteForever, MdOutlineRestore, MdClose, MdOutlineRemoveRedEye } from "react-icons/md";
import { HiPencilSquare } from "react-icons/hi2";
import { BiSolidCategory } from "react-icons/bi";

const canManageDeletedCategories = (auth) =>
  (auth?.user?.departments || []).some(
    (department) =>
      ["67b2cf85b9b6ed5cedeb9a2e", "6798ba9de469e809084e2494"].includes(
        String(department?._id || department),
      ) || ["Top Management", "Tech Department"].includes(department?.name),
  );

const AssetsSubCategories = () => {
  const axios = useAxiosPrivate();
  const { auth } = useAuth();
  const [modalOpen, setModalOpen] = useState(false);
  const [activeSubCategoryTab, setActiveSubCategoryTab] = useState("all");
  const [selectedAsset, setSelectedAsset] = useState([]);
  const [modalMode, setModalMode] = useState("");
  const [confirmationAction, setConfirmationAction] = useState(null);
  const departmentId = useSelector((state) => state.assets.selectedDepartment);
  const canManageDeleted = canManageDeletedCategories(auth);

  //--------------------FORMS------------------------------//

  const {
    control,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm({
    defaultValues: {
      subCategoryName: "",
      assetCategoryId: "",
    },
  });

  const {
    control: editControl,
    handleSubmit: handleEditSubmit,
    formState: { errors: editErrors },
    reset: editReset,
    setValue,
  } = useForm({
    defaultValues: {
      subCategoryName: "",
      assetCategoryId: "",
      status: "",
    },
  });
  //--------------------FORMS------------------------------//
  //--------------------API------------------------------//
  const { mutate: createSubCategory, isPending: pendingCreate } = useMutation({
    mutationFn: async (data) => {
      console.log("data", data);
      const response = await axios.post("/api/assets/create-subcategory", {
        ...data,
        assetSubCategoryName: data.subCategoryName,
      });
      return response.data;
    },
    onSuccess: function (data) {
      toast.success(data.message);
      queryClient.invalidateQueries({ queryKey: ["assetSubCategories"] });
      setModalOpen(false);
      reset();
    },
    onError: function (data) {
      toast.error(data.response.data.message || "Failed to add category");
    },
  });

  const { data: assetSubCategories = [], isPending: isSubCategoriesPending } =
    useQuery({
      queryKey: ["assetSubCategories", departmentId, canManageDeleted],
      queryFn: async () => {
        try {
          const response = await axios.get(
            `/api/assets/get-subcategory?departmentId=${departmentId}&includeDeleted=${canManageDeleted}`,
          );
          return Array.isArray(response.data) ? response.data : [];
        } catch (error) {
          console.error(error.response?.data?.message || error.message);
          return [];
        }
      },
    });

  const { data: assetCategories = [], isPending: isCategoriesPending } = useQuery({
   queryKey: ["assetCategories", departmentId],
    queryFn: async () => {
      try {
        const response = await axios.get(
          `/api/category/get-category?departmentId=${departmentId}`,
        );
        return Array.isArray(response.data) ? response.data : [];
      } catch (error) {
        console.error(error.response?.data?.message || error.message);
        return [];
      }
    },
  });

  const { mutate: editSubCategory, isPending: pendingEdit } = useMutation({
    mutationFn: async (data) => {
      const response = await axios.patch(
        "/api/assets/update-subcategory",
        data,
      );
      return response.data;
      // console.log("edit form : ", data);
    },
    onSuccess: function (data) {
      toast.success(data.message);
      queryClient.invalidateQueries({ queryKey: ["assetSubCategories"] });
      setModalOpen(false);
    },
    onError: function (data) {
      toast.error(data.response.data.message || "Failed to add category");
    },
  });

  const { mutate: deleteSubCategory, isPending: pendingDelete } = useMutation({
    mutationFn: async (subCategoryId) =>
      (await axios.delete(`/api/assets/subcategory/${subCategoryId}`)).data,
    onSuccess: (data) => {
      toast.success(data.message);
      queryClient.invalidateQueries({ queryKey: ["assetSubCategories"] });
      setConfirmationAction(null);
    },
    onError: (error) =>
      toast.error(
        error?.response?.data?.message || "Failed to delete sub-category",
      ),
  });

  const { mutate: restoreSubCategory, isPending: pendingRestore } = useMutation({
    mutationFn: async (subCategoryId) =>
      (await axios.patch(`/api/assets/subcategory/${subCategoryId}/restore`)).data,
    onSuccess: (data) => {
      toast.success(data.message);
      queryClient.invalidateQueries({ queryKey: ["assetSubCategories"] });
      setConfirmationAction(null);
    },
    onError: (error) =>
      toast.error(
        error?.response?.data?.message || "Failed to restore sub-category",
      ),
  });

  //--------------------API------------------------------//

  //--------------------Event handlers------------------------------//

  const handleAddCategory = (data) => {
    // Add API call here
    createSubCategory(data);
  };

  const handleEdit = (data) => {
    setModalMode("edit");
    setSelectedAsset(data);
    setModalOpen(true);
  };

  const getRowStyle = (params) => {
    if (params.data.isDeleted) {
      return { backgroundColor: "#d3d3d3", color: "#666" };
    }
    return null;
  };

  useEffect(() => {
    setValue("subCategoryName", selectedAsset?.subCategoryName);
    setValue("status", selectedAsset?.isActive);
  }, [selectedAsset, setValue]);
  //--------------------Event handlers------------------------------//
  //--------------------Table Data------------------------------//
  const categoriesColumn = [
    { field: "srNo", headerName: "Sr No" ,width:200},
    { field: "categoryName", headerName: "Category",flex:1 },
    //   {
    //   field: "subCategoriesCount",
    //   headerName: "Sub Categories Count",
    // },
    {
      field: "subCategoryName",
      headerName: "Sub Category Name",
      flex: 1,
    },
      {
      field: "assetQuantity",
      headerName: "No. of Assets",
      flex:1 
    },
    {
      field: "status",
      headerName: "Status",
      flex:1 ,
      sort: "desc",
      cellRenderer: (params) => <StatusChip status={params.value} />,
    },
    {
      field: "action",
      headerName: "Action",
      flex: 0.7 ,
      cellRenderer: (params) => {
        return (
          <div className="flex items-center gap-1">
            <button
              type="button"
              title="View Sub-Category"
              aria-label="View sub-category"
              className="h-8 w-8 flex items-center justify-center text-[#1E3D73] hover:text-[#0A2472]"
              onClick={() => {
                setModalMode("view");
                setSelectedAsset(params.data);
                setModalOpen(true);
              }}
            >
              <MdOutlineRemoveRedEye size={21} />
            </button>
            {params.data.isDeleted ? (
              <button
                type="button"
                title="Restore"
                className="h-8 w-8 flex items-center justify-center text-black hover:text-primary"
                onClick={() =>
                  setConfirmationAction({ type: "restore", row: params.data })
                }
              >
                <MdOutlineRestore size={26} />
              </button>
            ) : (
              <button
                type="button"
                title="Edit"
                className="h-8 w-8 flex items-center justify-center text-black hover:text-primary"
                onClick={() => handleEdit(params.data)}
              >
                <HiPencilSquare size={26} />
              </button>
            )}
            {(!params.data.isDeleted || canManageDeleted) && (
              <button
                type="button"
                title={params.data.isDeleted ? "Delete permanently" : "Delete"}
                className="h-8 w-8 flex items-center justify-center text-red-600 hover:text-red-700"
                onClick={() => {
                  const category = assetCategories.find(
                    (item) =>
                      String(item?._id) === String(params.data.category?._id),
                  );
                  const isCategoryActive =
                    category?.isActive ?? params.data.category?.isActive;
                  const isCategoryDeleted =
                    category?.isDeleted ?? params.data.category?.isDeleted;

                  if (
                    !params.data.isDeleted &&
                    (!isCategoryActive || isCategoryDeleted)
                  ) {
                    toast.error(
                      "Please activate this sub-category's category before deleting the sub-category",
                    );
                    return;
                  }
                  setConfirmationAction({ type: "delete", row: params.data });
                }}
              >
                <MdDeleteForever size={26} />
              </button>
            )}
          </div>
        );
      },
    },
  ];
  const tableData = isSubCategoriesPending || !Array.isArray(assetSubCategories)
    ? []
    : assetSubCategories.map((item, index) => {
      const status = item.isDeleted
        ? "Deleted"
        : item.isActive
          ? "Active"
          : "Inactive";
      return {
        ...item,
        _id: item._id,
        srNo: index + 1,
        status: status,
        categoryName: item?.category?.categoryName || "N/A",
         assetQuantity: item?.assetQuantity || 0,
      };
    });
  const subCategoryCards = [
    { label: "Total Sub Category", value: tableData.length, subtitle: "All Sub Categories", color: "#1E3D73", icon: SUMMARY_CARD_ICONS.CalendarMonthOutlined, iconBackground: "#EAF1FF" },
    { label: "Active Sub Category", value: tableData.filter((item) => item.status === "Active").length, subtitle: "Currently Active", color: "#1E3D73", icon: RadioButtonCheckedOutlined, iconBackground: "#EAF1FF" },
    { label: "Inactive Sub Category", value: tableData.filter((item) => item.status === "Inactive").length, subtitle: "Currently Inactive", color: "#1E3D73", icon: CancelOutlined, iconColor: "#1E3D73", iconBackground: "#EAF1FF" },
  ];
  const filteredSubCategoryData = activeSubCategoryTab === "all" ? tableData : tableData.filter((item) => item.status.toLowerCase() === activeSubCategoryTab);
  //--------------------Table Data------------------------------//

  return (
    <div className="min-w-0 w-full max-w-full">
      <SummaryCards cards={subCategoryCards} columns={3} className="mb-6" />
      <YearWiseTable
        containerClassName="meeting-reports-table book-meetings-table"
        removePageFrame
        loading={isSubCategoriesPending || isCategoriesPending}
        search
          searchAlignment="left"
        tableTitle="Assets Sub-Categories"
        buttonTitle="Add Sub-Category"
        buttonIcon={Add}
        handleSubmit={() => {
          setModalMode("add");
          setModalOpen(true);
        }}
        data={filteredSubCategoryData}
        columns={categoriesColumn}
        toolbarActions={
          <TextField
            select
            size="small"
            label="Select Filter"
            value={activeSubCategoryTab}
            onChange={(event) => setActiveSubCategoryTab(event.target.value)}
            className="table-toolbar-filter-select shrink-0"
            sx={{ width: 170, backgroundColor: "#fff" }}
          >
            {["all", "active", "inactive"].map((status) => (
              <MenuItem key={status} value={status}>
                {status === "all" ? "All" : status === "active" ? "Active" : "Inactive"}
              </MenuItem>
            ))}
          </TextField>
        }
        showMeetingUtilityActions
        exportData
        exportButtonVariant="light"
        titleDivider
        exportAllColumns
        taskExportDateTimeFormatting
        rowHeight={50}
        getRowStyle={getRowStyle}
      />

      <CommonManageModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        mode={modalMode === "add" ? "edit" : modalMode}
        formId={modalMode === "add" ? "add-subcategory-form" : "edit-subcategory-form"}
        onReset={modalMode === "add" ? () => reset() : modalMode === "edit" ? () => setValue("subCategoryName", selectedAsset?.subCategoryName || "") : undefined}
        submitLabel={modalMode === "add" ? "Create" : "Submit"}
        submitDisabled={pendingCreate || pendingEdit}
        headerIcon={BiSolidCategory}
        sectionIcon={BiSolidCategory}
        viewSectionTitle="Sub Category Details"
        formSectionTitle="Sub Category Details"
        viewHeightClass="h-auto max-h-[86vh]"
        title={
          modalMode === "add"
            ? "Add Sub Category"
            : modalMode === "view"
              ? "View Sub Category"
              : "Edit Sub Category"
        }
      >
        {modalMode === "add" && (
          <form id="add-subcategory-form"
            onSubmit={handleSubmit(handleAddCategory)}
            className="grid grid-cols-1 gap-4 w-full"
          >
            {/* Category Name Input */}
            <Controller
              name="assetCategoryId"
              control={control}
              rules={{ required: "Asset Category is Required" }}
              render={({ field }) => (
                <TextField
                  {...field}
                  select
                  size="small"
                  fullWidth
                  label="Category"
                >
                  <MenuItem value="" disabled>
                    <em>Select Asset Category</em>
                  </MenuItem>
                  {isCategoriesPending ? (
                    <div className="flex justify-center items-center">
                      <CircularProgress size={15} />
                    </div>
                  ) : (
                    assetCategories.map((item) => (
                      <MenuItem value={item._id}>{item.categoryName}</MenuItem>
                    ))
                  )}
                </TextField>
              )}
            />

            <Controller
              name="subCategoryName"
              control={control}
              defaultValue=""
              rules={{ required: "Sub Category Name is required" }}
              render={({ field }) => (
                <TextField
                  {...field}
                  label="Sub-Category Name"
                  fullWidth
                  size="small"
                  variant="outlined"
                  error={!!errors.subCategoryName}
                  helperText={errors.subCategoryName?.message}
                />
              )}
            />

          </form>
        )}

        {modalMode === "edit" && (
          <form id="edit-subcategory-form"
            onSubmit={handleEditSubmit((data) => {
              const payload = {
                ...data,
                assetSubCategoryId: selectedAsset?._id,
                status: data.status === "true",
              };
              editSubCategory(payload);
            })}
            className="grid grid-cols-1 gap-4 w-full"
          >
            {/* Category Name Input */}
            <Controller
              name="subCategoryName"
              control={editControl}
              render={({ field }) => (
                <TextField
                  {...field}
                  label="Sub Category Name"
                  fullWidth
                  size="small"
                  variant="outlined"
                  error={!!editErrors.subCategoryName}
                  helperText={editErrors.subCategoryName?.message}
                />
              )}
            />
            <Controller
              name="status"
              control={editControl}
              render={({ field }) => (
                <TextField
                  select
                  {...field}
                  fullWidth
                  size="small"
                  label="Select Status"
                  error={!!editErrors.status}
                  helperText={editErrors.status?.message}
                >
                  <MenuItem value="" disabled>
                    Select a status
                  </MenuItem>
                  <MenuItem value="true">Active</MenuItem>
                  <MenuItem value="false">Inactive</MenuItem>
                </TextField>
              )}
            />

          </form>
        )}
        {modalMode === "view" && (
          <div className="grid grid-cols-1 gap-4">
            <DetalisFormatted
              title={"Category"}
              detail={selectedAsset?.categoryName || "N/A"}
            />
            <DetalisFormatted
              title={"Sub Category"}
              detail={selectedAsset?.subCategoryName || "N/A"}
            />
            {/* <DetalisFormatted
              title={"Sub Categories Count"}
              detail={selectedAsset?.subCategoriesCount ?? 0}
            /> */}
             <DetalisFormatted
              title={"No. of Assets"}
              detail={selectedAsset?.assetQuantity ?? 0}
            />
            {selectedAsset?.isDeleted && (
              <DetalisFormatted
                title={"Deleted By"}
                detail={
                  `${selectedAsset?.deletedBy?.firstName || ""} ${selectedAsset?.deletedBy?.lastName || ""}`.trim() ||
                  "N/A"
                }
              />
            )}
          </div>
        )}
      </CommonManageModal>
      <ConfirmationModal
        open={Boolean(confirmationAction)}
        onClose={() => setConfirmationAction(null)}
        onConfirm={() =>
          confirmationAction?.type === "restore"
            ? restoreSubCategory(confirmationAction.row._id)
            : deleteSubCategory(confirmationAction?.row._id)
        }
        title={
          confirmationAction?.type === "restore"
            ? "Restore Sub-Category"
            : "Delete Sub-Category"
        }
        message={
          confirmationAction?.type === "restore"
            ? "Are you sure you want to restore this sub-category?"
            : canManageDeleted
              ? "Are you sure you want to permanently delete this sub-category?"
              : "Are you sure you want to delete this sub-category?"
        }
        confirmText={confirmationAction?.type === "restore" ? "Restore" : "Delete"}
        confirmIcon={confirmationAction?.type === "restore" ? MdOutlineRestore : MdDeleteForever}
        cancelIcon={MdClose}
        isLoading={pendingDelete || pendingRestore}
      />
    </div>
  );
};

export default AssetsSubCategories;
