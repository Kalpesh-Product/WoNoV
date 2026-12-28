import { useFinanceNavigate as useNavigate } from "../financeDashboard1";
import React, { useCallback, useState } from "react";
import { useLocation } from "react-router-dom";
import ThreeDotMenu from "../../../../components/ThreeDotMenu";
import MuiModal from "../../../../components/MuiModal";
import CommonManageModal from "../../../../components/Forms/CommonManageModal";
import { FormSection } from "../../../../components/Forms/FormLayout";
import { Controller, useForm } from "react-hook-form";
import { Box, IconButton, Skeleton, TextField } from "@mui/material";
import PrimaryButton from "../../../../components/PrimaryButton";
import useAxiosPrivate from "../../../../hooks/useAxiosPrivate";
import { useMutation, useQuery } from "@tanstack/react-query";
import DetalisFormatted from "../../../../components/DetalisFormatted";
import humanDate from "../../../../utils/humanDateForamt";
import { inrFormat } from "../../../../utils/currencyFormat";
import getUserName from "../../../../utils/getUserName";
import { toast } from "sonner";
import { queryClient } from "../../../../main";
import { IoCloseCircleOutline } from "react-icons/io5";
import dayjs from "dayjs";

import WidgetSection from "../../../../components/WidgetSection";
import SummaryCards from "../../../../components/SummaryCards";
import YearWiseTable from "../../../../components/Tables/YearWiseTable";
import { MdOutlineDescription, MdOutlinePendingActions, MdOutlineRemoveRedEye } from "react-icons/md";
import StatusChip from "../../../../components/StatusChip";
import useAuth from "../../../../hooks/useAuth";
import { filterBillingRows, getFinanceEntity } from "../../../../utils/billingBuildingFilter";

const TECH_DEPARTMENT_ID = "6798ba9de469e809084e2494";
const FINANCE_DEPARTMENT_ID = "6798bab0e469e809084e249a";
const getBudgetRowId = ({ data }) => String(data._id);
const refreshDepartmentInvoiceBudget = (budgetIds, status) => {
  const ids = new Set(budgetIds.map(String));
  queryClient.setQueryData(["departmentInvoiceBudgets"], (current) =>
    Array.isArray(current)
      ? current.map((budget) =>
          ids.has(String(budget._id)) ? { ...budget, status } : budget,
        )
      : current,
  );
  queryClient.invalidateQueries({
    queryKey: ["departmentInvoiceBudgets"],
    refetchType: "all",
  });
};

const canUseBulkApprove = (user) =>
  (Array.isArray(user?.departments) ? user.departments : []).some(
    (department) =>
      [TECH_DEPARTMENT_ID, FINANCE_DEPARTMENT_ID].includes(
        String(department?._id || department),
      ) ||
      ["tech department", "finance department"].includes(
        String(department?.name || "")
          .trim()
          .toLowerCase(),
      ),
  );

const BudgetViewDetail = ({ detail, ...props }) => {
  const isMissing =
    detail == null ||
    (typeof detail === "string" &&
      ["", "-", "--", "\u2013", "\u2014"].includes(detail.trim()));
  return <DetalisFormatted {...props} detail={isMissing ? "\u2014" : detail} />;
};

const PendingApprovalsBudget = () => {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const financeEntity = getFinanceEntity(pathname);
  const { auth } = useAuth();
  const isApprovalAdmin = (auth?.user?.role || []).some((role) =>
    ["master admin", "super admin"].includes(
      String(role?.roleTitle || role)
        .trim()
        .toLowerCase(),
    ),
  );
  const canUseBulkBudgetActions =
    canUseBulkApprove(auth?.user) || isApprovalAdmin;
  const [modalOpen, setModalOpen] = useState(false);
  const [modalType, setModalType] = useState("");
  const ModalComponent = ["view", "reject"].includes(modalType) ? CommonManageModal : MuiModal;
  const [selectedBudget, setSelectedBudget] = useState([]);
  const [selectedMonthCount, setSelectedMonthCount] = useState(0);
  const currentMonth = dayjs().format("YYYY-MM");
  const handleDateFilterChange = useCallback(({ filteredData }) => {
    setSelectedMonthCount(filteredData.length);
  }, []);
  const axios = useAxiosPrivate();
  const cellClasses = "border border-black p-2 text-xs align-top";
  const tableClasses = "w-full border border-black border-collapse mb-5";
  const { data: pendingApprovals = [], isLoading: isPendingLoading } = useQuery({
    queryKey: ["pendingApprovalsBudget", financeEntity || "overall"],
    queryFn: async () => {
      try {
        const response = await axios.get(`/api/budget/pending-approvals`);
        const budgets = response.data.allBudgets;
        const entityBudgets = financeEntity
          ? filterBillingRows(Array.isArray(budgets) ? budgets : [], financeEntity)
          : Array.isArray(budgets) ? budgets : [];
        return entityBudgets.filter((budget) => budget.expanseType !== "Reimbursement");
      } catch (error) {
        console.error("Error fetching budget:", error);
        return [];
      }
    },
  });
  const { data: totalBudgets = 0, isLoading: isTotalBudgetLoading } = useQuery({
      queryKey: ["budgetRequestTotals", currentMonth, financeEntity || "overall"],
    queryFn: async () => {
      const response = await axios.get("/api/budget/company-budget");
      const budgets = response.data.allBudgets;
      const entityBudgets = financeEntity
        ? filterBillingRows(Array.isArray(budgets) ? budgets : [], financeEntity)
        : Array.isArray(budgets) ? budgets : [];
      return entityBudgets.filter((budget) =>
            String(budget.expanseType || "").trim().toLowerCase() !== "reimbursement" &&
            dayjs(budget.dueDate || budget.month).format("YYYY-MM") === currentMonth,
          ).length;
    },
  });
  const {
    handleSubmit: reasonSubmit,
    control,
    reset,
    formState: { errors },
  } = useForm({
    defaultValues: {
      reason: "",
    },
  });
  const onSubmit = (data) => {
    rejectRequest(data);
  };
  const { mutate: rejectRequest, isPending: isRejectPending } = useMutation({
    mutationKey: ["rejectRequest"],
    mutationFn: async (data) => {
      const response = await axios.patch(
        `/api/budget/reject-budget/${selectedBudget._id}`,
        data,
      );
      return response.data;
    },
    onSuccess: (data) => {
      toast.success(data.message || "REQUEST REJECTED");
      refreshDepartmentInvoiceBudget([selectedBudget._id], "Rejected");
      queryClient.invalidateQueries({ queryKey: ["pendingApprovalsBudget"] });
      queryClient.invalidateQueries({ queryKey: ["budgetHistory"] });
      queryClient.invalidateQueries({ queryKey: ["allBudgets"] });
      queryClient.invalidateQueries({
        queryKey: ["budgetData", "finance-dashboard1"],
        refetchType: "all",
      });
      reset();
      setModalOpen(false);
      navigate(
        "/app/dashboard/finance-dashboard/billing/budget-request/budget-history",
      );
    },
    onError: (error) => {
      toast.error(
        error.response?.data?.message ||
          error.message ||
          "FAILED TO REJECT REQUEST",
      );
    },
  });

  const { mutate: submitRequest } = useMutation({
    mutationKey: ["approve"],
    mutationFn: async (formData) => {
      const response = await axios.patch(`/api/budget/approve-budget`, {
        budgetId: formData,
      });
      return response.data;
    },
    onSuccess: (data, budgetId) => {
      toast.success(
        "Selected budget approved successfully. You can view the approval details in the Budget History tab.",
      );
      refreshDepartmentInvoiceBudget([budgetId], "Approved");
      queryClient.invalidateQueries({ queryKey: ["pendingApprovalsBudget"] });
      queryClient.invalidateQueries({ queryKey: ["budgetHistory"] });
      queryClient.invalidateQueries({ queryKey: ["allBudgets"] });
      queryClient.invalidateQueries({
        queryKey: ["budgetData", "finance-dashboard1"],
        refetchType: "all",
      });
      reset();
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || error.message);
    },
  });

  const { mutate: approveSelectedRequests, isPending: isBulkApprovePending } =
    useMutation({
      mutationKey: ["bulkApproveBudget"],
      mutationFn: async (selectedRows) => {
        if (selectedRows.some((row) => !row.canApproveBudget))
          throw new Error(
            "Selection contains budgets requiring another approval level",
          );
        const budgetIds = selectedRows.map((row) => row._id).filter(Boolean);

        if (!budgetIds.length) {
          throw new Error("Please select at least one budget request");
        }

        const responses = await Promise.all(
          budgetIds.map((budgetId) =>
            axios.patch(`/api/budget/approve-budget`, { budgetId }),
          ),
        );

        return responses.map((response) => response.data);
      },
      onSuccess: (_, selectedRows) => {
        toast.success(
          "Selected budget approved successfully. You can view the approval details in the Budget History tab.",
        );
        refreshDepartmentInvoiceBudget(
          selectedRows.map((row) => row._id),
          "Approved",
        );
        queryClient.invalidateQueries({ queryKey: ["pendingApprovalsBudget"] });
        queryClient.invalidateQueries({ queryKey: ["budgetHistory"] });
        queryClient.invalidateQueries({ queryKey: ["allBudgets"] });
        queryClient.invalidateQueries({
          queryKey: ["budgetData", "finance-dashboard1"],
          refetchType: "all",
        });
        reset();
      },
      onError: (error) => {
        toast.error(
          error.response?.data?.message ||
            error.message ||
            "FAILED TO APPROVE SELECTED REQUESTS",
        );
      },
    });

  const kraColumn = [
    {
      field: "srno",
      headerName: "Sr No",
      width: 100,
      sortable: false,
      valueGetter: (params) =>
        params.node?.rowIndex == null ? "" : params.node.rowIndex + 1,
    },
    { field: "department", headerName: "Department", width: 150 },
    { field: "buildingName", headerName: "Building", width: 170 },
    { field: "expanseName", headerName: "Expense Name ", width: 200 },
    { field: "expanseType", headerName: "Expense Type " },
    {
      field: "projectedAmount",
      headerName: "Projected Amount (INR)",
      valueFormatter: (params) => inrFormat(params.value),
    },
    {
      field: "actualAmount",
      headerName: "Actual Amount (INR)",
      valueFormatter: (params) => inrFormat(params.value),
    },
    { field: "gstRateDisplay", headerName: "GST Rate" },
    {
      field: "invoiceAmount",
      headerName: "Invoice Amount (INR)",
      valueFormatter: (params) => params.value == null ? "-" : inrFormat(params.value),
    },
    { field: "addOnsSummary", headerName: "Add-ons", flex: 1.5 },
    {
      field: "dueDate",
      headerName: "Due Date",
      valueFormatter: (params) => humanDate(params.value),
    },
    {
      field: "status",
      headerName: "Approval Status",
      pinned: "right",
      width: 150,
      cellRenderer: (params) => <StatusChip status={params.value} />,
    },
    {
      field: "actions",
      headerName: "Actions",
      width: 220,
      pinned: "right",
      cellRenderer: (params) => {
        return (
          <>
            {isRejectPending ? (
              <div className="h-10 flex justify-center items-center">
                <Skeleton variant="rounded" width={96} height={24} />
              </div>
            ) : (
              <div className="h-10 flex items-center gap-3">
                <MdOutlineRemoveRedEye
                  className="cursor-pointer text-lg"
                  onClick={() => {
                    setSelectedBudget({
                      ...params.data,
                      srNo:
                        params.node?.rowIndex == null
                          ? params.data.srNo
                          : params.node.rowIndex + 1,
                    });
                    setModalType("view");
                    setModalOpen(true);
                  }}
                />
                <ThreeDotMenu
                  disabled={!params.data.canApproveBudget}
                  rowId={params.data.id}
                  menuItems={[
                    {
                      label: "Approve",
                      onClick: () => {
                        submitRequest(params.data._id);
                      },
                    },
                    {
                      label: "Reject",
                      onClick: () => {
                        setSelectedBudget(params.data);
                        setModalType("reject");
                        setModalOpen(true);
                      },
                    },
                  ]}
                />
                <span className="text-xs font-semibold text-[#1E3D73]">
                  {params.data.approvalLevel}
                </span>
              </div>
            )}
          </>
        );
      },
    },
  ];

  return (
    <div className="flex flex-col gap-8">
      <SummaryCards
        columns={2}
        cards={[
          {
            id: "total-budgets",
            label: "Total Budget",
            value: isTotalBudgetLoading ? "..." : totalBudgets,
            subtitle: "Current month",
            icon: MdOutlineDescription,
            color: "#1E3D73",
            iconBackground: "#eaf0ff",
          },
          {
            id: "pending-budgets-month",
            label: "Pending Budget",
            value: selectedMonthCount,
            subtitle: "Selected month",
            icon: MdOutlinePendingActions,
            color: "#1E3D73",
            iconBackground: "#eaf0ff",
          },
        ]}
      />
      <WidgetSection
        title="Pending Approvals Budget"
        titleClassName="!text-title"
        className="standard-widget-table standard-widget-table--center-dates"
        border
        flushBody
      >
        <YearWiseTable
          loading={isPendingLoading}
          dateColumn={"dueDate"}
          onDateFilterChange={handleDateFilterChange}
          preserveCurrentMonthRange={true}
          search={true}
          data={pendingApprovals.map((item) => {
            return {
              ...item,
              srNo: item.srNo,
              department: item.department?.name,
              buildingName:
                item?.unit?.building?.buildingName ||
                item?.building?.buildingName ||
                item?.buildingName ||
                (typeof item?.building === "string" ? item.building : "-"),
              gstRateDisplay: item?.gstRate ? `${item.gstRate}%` : "-",
              addOnsSummary: (item?.addOns || []).map((addon) => `${addon.name}: INR ${inrFormat(addon.amount)}`).join(", ") || "-",
            };
          })}
          columns={kraColumn}
          getRowId={getBudgetRowId}
          isRowSelectable={(node) => Boolean(node.data?.canApproveBudget)}
          showSelectedRowCount={canUseBulkBudgetActions}
          checkbox={canUseBulkBudgetActions}
          checkAll={canUseBulkBudgetActions}
          batchButton={
            canUseBulkBudgetActions
              ? isBulkApprovePending
                ? "Approving..."
                : "Approve"
              : undefined
          }
          batchButtonPosition="aboveFilter"
          handleBatchAction={(selectedRows) => {
            if (!canUseBulkBudgetActions || isBulkApprovePending) return;
            approveSelectedRequests(selectedRows);
          }}
          exportData
          exportFileName="Pending Approvals Budget"
          standardTableStyle
          compactToolbar
          searchAlignment="left"
          exportButtonVariant="light"
          rowHeight={46}
          containerClassName="pending-approvals-budget-table"
        />
      </WidgetSection>
      <div>
        <ModalComponent
          open={modalOpen}
          onClose={() => setModalOpen(false)}
          title={modalType === "reject" ? "Reject Budget" : "Pending Approvals Budget Summary"}
          mode={modalType === "reject" ? "edit" : "view"}
          headerIcon={modalType === "reject" ? MdOutlinePendingActions : MdOutlineDescription}
          viewWidthClass="w-[min(94vw,620px)]"
          viewHeightClass="h-auto max-h-[90vh]"
          editWidthClass="w-[min(94vw,620px)]"
          editMaxWidth={620}
          onReset={modalType === "reject" ? () => reset({ reason: "" }) : undefined}
          formId="reject-budget-form"
          formSectionTitle="Reject Reason"
          submitLabel="Reject Budget"
          submitDisabled={isRejectPending}
          submitLoading={isRejectPending}
        >
          {modalType === "reject" && (
            <form
              id="reject-budget-form"
              onSubmit={reasonSubmit(onSubmit)}
              className="w-full"
            >
              <Controller
                name="reason"
                control={control}
                rules={{ required: "Reason is required" }}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label={"Reason"}
                    placeholder="Enter the reason"
                    multiline
                    fullWidth
                    rows={4}
                    error={!!errors.reason}
                    helperText={errors.reason?.message}
                  />
                )}
              />
            </form>
          )}

          {modalType === "view" && selectedBudget && (
            <FormSection
              title="Pending Approvals Budget Summary"
              icon={MdOutlineDescription}
              fullWidth
              bodyClassName="!block !p-4"
            >
            <div className="flex flex-col gap-2">
              {/* <span className="text-subtitle font-pmedium text-primary my-0.5 uppercase">
                Pending Approvals Budget Summary
              </span> */}
              {/* <div className="font-bold">Pending Approvals Budget Summary</div> */}
              <BudgetViewDetail title="Sr No" detail={selectedBudget.srNo} />
              <BudgetViewDetail
                title="Department"
                detail={selectedBudget.department}
              />
              <BudgetViewDetail
                title="Expense Name"
                detail={selectedBudget.expanseName}
              />
              <BudgetViewDetail
                title="Requested By"
                detail={getUserName(selectedBudget.requestedBy)}
              />
              <BudgetViewDetail
                title="Expense Type"
                detail={selectedBudget.expanseType}
              />
              <BudgetViewDetail
                title="Vendor"
                detail={
                  selectedBudget.vendor?.companyName ||
                  selectedBudget.vendor?.name ||
                  "-"
                }
              />
              <BudgetViewDetail
                title="Payment Type"
                detail={selectedBudget.paymentType || "-"}
              />
              <BudgetViewDetail
                title="ProjectedAmount"
                detail={`INR ${inrFormat(selectedBudget.projectedAmount)}`}
              />
              <BudgetViewDetail
                title="Actual Amount"
                detail={`INR ${inrFormat(selectedBudget.actualAmount)}`}
                // detail={selectedBudget.actualAmount?.toLocaleString()}
              />
              <BudgetViewDetail title="GST Rate" detail={selectedBudget.gstRate ? `${selectedBudget.gstRate}%` : "-"} />
              <BudgetViewDetail title="Invoice Amount" detail={selectedBudget.invoiceAmount == null ? "-" : `INR ${inrFormat(selectedBudget.invoiceAmount)}`} />
              <BudgetViewDetail
                title="Add-ons"
                detail={selectedBudget.addOns?.length
                  ? selectedBudget.addOns.map((addon) => `${addon.name}: INR ${inrFormat(addon.amount)}`).join(", ")
                  : "-"}
              />
              {/* <BudgetViewDetail title="GSTIN" detail={selectedBudget.gstIn} /> */}
              <BudgetViewDetail
                title="Approval Status"
                detail={selectedBudget.status}
              />
              <BudgetViewDetail
                title="Paid Status"
                detail={selectedBudget.isPaid}
              />
              {/* <BudgetViewDetail
                    title="Extra Budget"
                    detail={selectedBudget.isExtraBudget ? "Yes" : "No"}
                  />
                  <BudgetViewDetail
                    title="Pre-Approved"
                    detail={selectedBudget.preApproved}
                  />
                  <BudgetViewDetail
                    title="Emergency Approval"
                    detail={selectedBudget.emergencyApproval}
                  />
                  <BudgetViewDetail
                    title="Budget Approval"
                    detail={selectedBudget.budgetApproval}
                  />
                  <BudgetViewDetail
                    title="L1 Approval"
                    detail={selectedBudget.l1Approval}
                  />
                  <BudgetViewDetail
                    title="Invoice Attached"
                    detail={selectedBudget.invoiceAttached ? "Yes" : "No"}
                  />
                  <BudgetViewDetail
                    title="Invoice Name"
                    detail={selectedBudget.invoice?.name}
                  />
                  <BudgetViewDetail
                    title="Invoice Link"
                    detail={
                      <a
                        href={selectedBudget.invoice?.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-600 underline"
                      >
                        View Invoice
                      </a>
                    }
                  />
                  <BudgetViewDetail
                    title="Invoice Date"
                    detail={humanDate(selectedBudget.invoiceDate)}
                  />
                  <BudgetViewDetail
                    title="Voucher Name"
                    detail={selectedBudget.voucher?.name}
                  />
                  <BudgetViewDetail
                    title="Voucher Link"
                    detail={
                      <a
                        href={selectedBudget.voucher?.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-600 underline cursor-pointer"
                      >
                        View Voucher
                      </a>
                    }
                  />
                  <BudgetViewDetail
                    title="Reimbursement Date"
                    detail={selectedBudget.reimbursementDate}
                  /> */}
              <BudgetViewDetail
                title="Due Date"
                detail={humanDate(selectedBudget.dueDate)}
              />
              <BudgetViewDetail
                title="Level"
                detail={selectedBudget.approvalLevel}
              />
            </div>
            </FormSection>
          )}
          {modalType === "review" && (
            <Box className="absolute top-1/2 left-1/2 bg-white p-4 rounded shadow max-h-screen overflow-y-auto w-[53%] -translate-x-1/2 -translate-y-1/2">
              <div className="flex justify-between items-center mb-2">
                <span className="text-title text-primary font-pbold uppercase">
                  Preview
                </span>
                <IconButton onClick={() => setModalOpen(false)}>
                  <IoCloseCircleOutline />
                </IconButton>
              </div>
              <div
                className="flex-1 p-4 border"
                style={{ width: "794px" }} // A4 width in pixels
              >
                <div className="text-center font-bold text-lg">
                  MUSTARO TECHNOSERVE PRIVATE LIMITED
                </div>
                <div className="text-center text-sm font-semibold">
                  FY{" "}
                  {new Date().getMonth() + 1 >= 4
                    ? `${String(new Date().getFullYear()).slice(2)}-${String(
                        new Date().getFullYear() + 1,
                      ).slice(2)}`
                    : `${String(new Date().getFullYear() - 1).slice(
                        2,
                      )}-${String(new Date().getFullYear()).slice(2)}`}
                </div>

                <div className="text-right text-xs text-gray-500">
                  Original for finance
                </div>

                {/* Department Info */}
                <div className="text-center text-sm mt-2">
                  DEPARTMENT - {selectedBudget?.department}
                </div>
                <div className="flex w-full justify-end items-end flex-col gap-2 text-sm my-2">
                  <div className="flex gap-2 items-end">
                    <p>S.No.</p>
                    <span className="w-28 border-b-default border-black py-1">
                      {/* {values.sNo || "DB"} */} DB
                    </span>
                  </div>
                  <div className="flex gap-2 items-end">
                    <p>Date</p>
                    <span className="w-28 border-b-default border-black py-1">
                      {humanDate(selectedBudget?.reimbursementDate)}
                    </span>
                  </div>
                </div>

                {/* First Voucher Table */}
                <div className="text-center font-bold text-base mb-4">
                  VOUCHER
                </div>
                <table className={tableClasses}>
                  <thead>
                    <tr>
                      <td className={cellClasses} colSpan={6}>
                        PARTICULARS (Details of Expenses)
                      </td>
                      <td className={cellClasses} colSpan={2}>
                        INR.
                      </td>
                    </tr>
                  </thead>
                  <tbody>
                    {selectedBudget.particulars?.map((item, idx) => (
                      <tr key={idx}>
                        <td className={cellClasses} colSpan={6}>
                          {item.particularName}
                        </td>
                        <td className={cellClasses} colSpan={2}>
                          {item.particularAmount}
                        </td>
                      </tr>
                    ))}
                    <tr>
                      <td className={cellClasses + " font-bold"} colSpan={6}>
                        Total
                      </td>
                      <td className={cellClasses + " font-bold"} colSpan={2}>
                        {selectedBudget?.particulars
                          ?.reduce(
                            (sum, item) =>
                              sum + Number(item.particularAmount || 0),
                            0,
                          )
                          .toFixed(0)}
                      </td>
                    </tr>
                  </tbody>
                </table>

                <table className={tableClasses}>
                  <tbody>
                    <tr>
                      <td className={cellClasses}>
                        Original Invoice is Attached with Voucher
                      </td>
                      <td className={cellClasses}>
                        {selectedBudget.invoiceAttached ? "Yes" : "No"}
                      </td>
                    </tr>
                    <tr>
                      <td className={cellClasses}>
                        Expenses is Pre Approved in Budget
                      </td>
                      <td className={cellClasses}>
                        {selectedBudget?.preApproved ? "Yes" : "No"}
                      </td>
                    </tr>
                    <tr>
                      <td className={cellClasses}>Date of Invoice Received</td>
                      <td className={cellClasses}>
                        {selectedBudget?.invoiceDate}
                      </td>
                    </tr>
                    <tr>
                      <td className={cellClasses}>Invoice No</td>
                      <td className={cellClasses}>
                        {selectedBudget?.invoiceNo}
                      </td>
                    </tr>
                    <tr>
                      <td className={cellClasses + " font-semibold"}>
                        (IF INVOICE IS NOT ATTACHED WITH VOUCHER) Date on which
                        the Invoice to be delivered to Finance Department.
                      </td>
                      <td className={cellClasses}>
                        {selectedBudget?.deliveryDate}
                      </td>
                    </tr>
                  </tbody>
                </table>

                <div className="flex justify-between text-xs mt-20 mb-4">
                  <div className="flex flex-col gap-20">
                    <span>(Signature)</span>
                    <span>(Department Manager)</span>
                  </div>
                  <div>(Signature) & Dept. Stamp</div>
                </div>

                <table className={tableClasses}>
                  <tbody>
                    <tr>
                      <td className={cellClasses}>
                        Expenses is Approved in Budget or other Approval
                      </td>
                      <td className={cellClasses}>
                        {selectedBudget?.emergencyApproval ? "Yes" : "No"}
                      </td>
                    </tr>
                    <tr>
                      <td className={cellClasses + " font-semibold"}>
                        If expenses is not Approved/Emergency Expenses (NEED
                        APPROVAL OF L1 Authority)
                      </td>
                      <td className={cellClasses}>
                        {selectedBudget?.budgetApproval ? "Yes" : "No"}
                      </td>
                    </tr>
                  </tbody>
                </table>

                <div className="flex justify-between text-xs mt-20 mb-4">
                  <div className="flex flex-col gap-20">
                    <span>(L1 Authority)</span>
                    <span>(Signature) & L1 Stamp</span>
                  </div>
                  <div>(Signature) & Dept. Stamp</div>
                </div>
              </div>
              <div className="mt-4 text-right flex gap-4 items-center justify-center">
                <PrimaryButton
                  title="Submit"
                  // handleSubmit={onUpload}
                  // disabled={isSubmitRequest}
                  // isLoading={isSubmitRequest}
                />

                <PrimaryButton
                  title="Export to PDF"
                  // handleSubmit={exportToPDF}
                />
              </div>
            </Box>
          )}
        </ModalComponent>
      </div>
    </div>
  );
};

export default PendingApprovalsBudget;

// import React, { useEffect, useState } from "react";
// import AgTable from "../../../../components/AgTable";
// import ThreeDotMenu from "../../../../components/ThreeDotMenu";
// import MuiModal from "../../../../components/MuiModal";
// import { Controller, useForm } from "react-hook-form";
// import { Box, CircularProgress, IconButton, TextField } from "@mui/material";
// import PrimaryButton from "../../../../components/PrimaryButton";
// import useAxiosPrivate from "../../../../hooks/useAxiosPrivate";
// import { useMutation, useQuery } from "@tanstack/react-query";
// import DetalisFormatted from "../../../../components/DetalisFormatted";
// import humanDate from "../../../../utils/humanDateForamt";
// import { inrFormat } from "../../../../utils/currencyFormat";
// import { toast } from "sonner";
// import { queryClient } from "../../../../main";
// import { IoCloseCircleOutline } from "react-icons/io5";
//
// import { useDispatch } from "react-redux";
// import { setVoucherDetails } from "../../../../redux/slices/financeSlice";
// import PageFrame from "../../../../components/Pages/PageFrame";
// import YearWiseTable from "../../../../components/Tables/YearWiseTable";

// const PendingApprovalsBudget = () => {
//   const navigate = useNavigate();
//   const [modalOpen, setModalOpen] = useState(false);
//   const [modalType, setModalType] = useState("");
//   const [selectedBudget, setSelectedBudget] = useState([]);
//   const axios = useAxiosPrivate();
//   const dispatch = useDispatch();
//   const cellClasses = "border border-black p-2 text-xs align-top";
//   const tableClasses = "w-full border border-black border-collapse mb-5";
//   const { data: pendingApprovals = [], isPending: isPendingLoading } = useQuery(
//     {
//       queryKey: ["pendingApprovals"],
//       queryFn: async () => {
//         try {
//           const response = await axios.get(`/api/budget/pending-approvals`);
//           const budgets = response.data.allBudgets;
//           return Array.isArray(budgets) ? budgets : [];
//         } catch (error) {
//           console.error("Error fetching budget:", error);
//           return [];
//         }
//       },
//     }
//   );
//   const {
//     handleSubmit: reasonSubmit,
//     control,
//     reset,
//     formState: { errors },
//   } = useForm({
//     defaultValues: {
//       reason: "",
//     },
//   });
//   const onSubmit = (data) => {
//     rejectRequest(data);
//     setModalOpen(false);
//   };
//   const { mutate: rejectRequest, isPending: isRejectPending } = useMutation({
//     mutationKey: ["rejectRequest"],
//     mutationFn: async (data) => {
//       const response = await axios.patch(
//         `/api/budget/reject-budget/${selectedBudget._id}`,
//         data
//       );
//       return response.data;
//     },
//     onSuccess: (data) => {
//       toast.success(data.message || "REQUEST REJECTED");
//       queryClient.invalidateQueries({ queryKey: ["pendingApprovals"] });
//       reset();
//     },
//     onError: (error) => {
//       toast.error(error.response?.data?.message || error.message || "FAILED TO REJECT REQUEST");
//     },
//   });

//   const { mutate: submitRequest, isPending: isSubmitRequest } = useMutation({
//     mutationKey: ["approve"],
//     mutationFn: async (formData) => {
//       const response = await axios.patch(`/api/budget/approve-budget`, {
//         budgetId: formData,
//       });
//       return response.data;
//     },
//     onSuccess: (data) => {
//       toast.success(data.message);
//       reset();
//       navigate("/app/dashboard/finance-dashboard/billing/voucher-request/pending-approvals-voucher");
//     },
//     onError: (error) => {
//       toast.error(error.response?.data?.message || error.message);
//     },
//   });

//   useEffect(() => {
//     console.log("selected budget : ", selectedBudget);
//   }, [selectedBudget]);

//   const kraColumn = [
//     { field: "srno", headerName: "Sr No", width: 100 },
//     { field: "expanseName", headerName: "Expense Name ", width: 200 },
//     { field: "department", headerName: "Department", width: 150 },
//     { field: "expanseType", headerName: "Expense Type " },
//     {
//       field: "projectedAmount",
//       headerName: "Projected Amount (INR)",
//       valueFormatter: (params) => inrFormat(params.value),
//     },
//     {
//       field: "actualAmount",
//       headerName: "Actual Amount (INR)",
//       valueFormatter: (params) => inrFormat(params.value),
//     },
//     {
//       field: "dueDate",
//       headerName: "Due Date",
//       valueFormatter: (params) => humanDate(params.value),
//     },
//     {
//       field: "actions",
//       headerName: "Actions",
//      width: 220,
//       cellRenderer: (params) => {
//         return (
//           <>
//             {isRejectPending ? (
//               <div className="h-10 flex justify-center items-center">
//                 <CircularProgress />
//               </div>
//             ) : (
//               <ThreeDotMenu
//                 rowId={params.data.id}
//                 menuItems={[
//                   {
//                     label: "View",
//                     onClick: () => {
//                       setSelectedBudget(params.data);
//                       setModalType("view");
//                       setModalOpen(true);
//                     },
//                   },
//                   params.data.expanseType === "Reimbursement"
//                     ? {
//                         label: "Review",
//                         onClick: () => {
//                           dispatch(setVoucherDetails(params.data));
//                           setSelectedBudget(params.data);
//                           navigate(
//                             `/app/dashboard/finance-dashboard/billing/voucher-request/pending-approvals-voucher/review-request`
//                           );
//                         },
//                       }
//                     : {
//                         label: "Accept",
//                         onClick: () => {
//                           submitRequest(params.data._id);
//                         },
//                       },
//                   {
//                     label: "Reject",
//                     onClick: () => {
//                       setSelectedBudget(params.data);
//                       setModalType("reject");
//                       setModalOpen(true);
//                     },
//                   },
//                 ]}
//               />
//             )}
//           </>
//         );
//       },
//     },
//   ];

//   return (
//     <div>
//       <PageFrame>
//         <YearWiseTable
//           dateColumn={"dueDate"}
//           search={true}
//           tableTitle={"Pending Approvals Budget"}
//           data={pendingApprovals.map((item, index) => {
//             return {
//               ...item,
//               srNo: item.srNo,
//               srno: index + 1,
//               department: item.department?.name,
//             };
//           })}
//           columns={kraColumn}
//         />
//       </PageFrame>
//       <div>
//         <MuiModal
//           open={modalOpen}
//           onClose={() => setModalOpen(false)}
//           title={"Invoice Details"}
//         >
//           {modalType === "reject" && (
//             <form
//               onSubmit={reasonSubmit(onSubmit)}
//               className="flex flex-col gap-4"
//             >
//               <Controller
//                 name="reason"
//                 control={control}
//                 rules={{ required: "Reason is required" }}
//                 render={({ field }) => (
//                   <TextField
//                     {...field}
//                     label={"Reason"}
//                     placeholder="Enter the reason"
//                     multiline
//                     fullWidth
//                     rows={4}
//                     error={!!errors.reason}
//                     helperText={errors.reason?.message}
//                   />
//                 )}
//               />
//               <PrimaryButton title={"Submit"} type={"submit"} />
//             </form>
//           )}

//           {modalType === "view" && selectedBudget && (
//             <div className="flex flex-col gap-4">
//               {/* <DetalisFormatted title="Sr No" detail={selectedBudget.srNo} /> */}
//               <DetalisFormatted
//                 title="Department"
//                 detail={selectedBudget.department}
//               />
//               <DetalisFormatted
//                 title="Expense Name"
//                 detail={selectedBudget.expanseName}
//               />
//               <DetalisFormatted
//                 title="Expense Type"
//                 detail={selectedBudget.expanseType}
//               />
//               <DetalisFormatted
//                 title="Projected Amount"
//                 //detail={selectedBudget.projectedAmount?.toLocaleString()}
//                 detail={`INR ${inrFormat(selectedBudget.projectedAmount)}`}
//               />
//               <DetalisFormatted
//                 title="Actual Amount"
//                 // detail={selectedBudget.actualAmount?.toLocaleString()}
//                 detail={`INR ${inrFormat(selectedBudget.actualAmount)}`}
//               />
//               {/* <DetalisFormatted title="GSTIN" detail={selectedBudget.gstIn} /> */}
//               <DetalisFormatted title="Status" detail={selectedBudget.status} />
//               <DetalisFormatted
//                 title="Paid Status"
//                 detail={selectedBudget.isPaid}
//               />
//               {/* <DetalisFormatted
//                     title="Extra Budget"
//                     detail={selectedBudget.isExtraBudget ? "Yes" : "No"}
//                   />
//                   <DetalisFormatted
//                     title="Pre-Approved"
//                     detail={selectedBudget.preApproved}
//                   />
//                   <DetalisFormatted
//                     title="Emergency Approval"
//                     detail={selectedBudget.emergencyApproval}
//                   />
//                   <DetalisFormatted
//                     title="Budget Approval"
//                     detail={selectedBudget.budgetApproval}
//                   />
//                   <DetalisFormatted
//                     title="L1 Approval"
//                     detail={selectedBudget.l1Approval}
//                   />
//                   <DetalisFormatted
//                     title="Invoice Attached"
//                     detail={selectedBudget.invoiceAttached ? "Yes" : "No"}
//                   />
//                   <DetalisFormatted
//                     title="Invoice Name"
//                     detail={selectedBudget.invoice?.name}
//                   />
//                   <DetalisFormatted
//                     title="Invoice Link"
//                     detail={
//                       <a
//                         href={selectedBudget.invoice?.link}
//                         target="_blank"
//                         rel="noopener noreferrer"
//                         className="text-blue-600 underline"
//                       >
//                         View Invoice
//                       </a>
//                     }
//                   />
//                   <DetalisFormatted
//                     title="Invoice Date"
//                     detail={humanDate(selectedBudget.invoiceDate)}
//                   />
//                   <DetalisFormatted
//                     title="Voucher Name"
//                     detail={selectedBudget.voucher?.name}
//                   />
//                   <DetalisFormatted
//                     title="Voucher Link"
//                     detail={
//                       <a
//                         href={selectedBudget.voucher?.link}
//                         target="_blank"
//                         rel="noopener noreferrer"
//                         className="text-blue-600 underline cursor-pointer"
//                       >
//                         View Voucher
//                       </a>
//                     }
//                   />
//                   <DetalisFormatted
//                     title="Reimbursement Date"
//                     detail={selectedBudget.reimbursementDate}
//                   /> */}
//               <DetalisFormatted
//                 title="Due Date"
//                 detail={humanDate(selectedBudget.dueDate)}
//               />
//             </div>
//           )}
//           {modalType === "review" && (
//             <Box className="absolute top-1/2 left-1/2 bg-white p-4 rounded shadow max-h-screen overflow-y-auto w-[53%] -translate-x-1/2 -translate-y-1/2">
//               <div className="flex justify-between items-center mb-2">
//                 <span className="text-title text-primary font-pbold uppercase">
//                   Preview
//                 </span>
//                 <IconButton onClick={() => setModalOpen(false)}>
//                   <IoCloseCircleOutline />
//                 </IconButton>
//               </div>
//               <div
//                 className="flex-1 p-4 border"
//                 style={{ width: "794px" }} // A4 width in pixels
//               >
//                 <div className="text-center font-bold text-lg">
//                   MUSTARO TECHNOSERVE PRIVATE LIMITED
//                 </div>
//                 <div className="text-center text-sm font-semibold">
//                   FY{" "}
//                   {new Date().getMonth() + 1 >= 4
//                     ? `${String(new Date().getFullYear()).slice(2)}-${String(
//                         new Date().getFullYear() + 1
//                       ).slice(2)}`
//                     : `${String(new Date().getFullYear() - 1).slice(
//                         2
//                       )}-${String(new Date().getFullYear()).slice(2)}`}
//                 </div>

//                 <div className="text-right text-xs text-gray-500">
//                   Original for finance
//                 </div>

//                 {/* Department Info */}
//                 <div className="text-center text-sm mt-2">
//                   DEPARTMENT - {selectedBudget?.department}
//                 </div>
//                 <div className="flex w-full justify-end items-end flex-col gap-2 text-sm my-2">
//                   <div className="flex gap-2 items-end">
//                     <p>S.No.</p>
//                     <span className="w-28 border-b-default border-black py-1">
//                       {/* {values.sNo || "DB"} */} DB
//                     </span>
//                   </div>
//                   <div className="flex gap-2 items-end">
//                     <p>Date</p>
//                     <span className="w-28 border-b-default border-black py-1">
//                       {humanDate(selectedBudget?.reimbursementDate)}
//                     </span>
//                   </div>
//                 </div>

//                 {/* First Voucher Table */}
//                 <div className="text-center font-bold text-base mb-4">
//                   VOUCHER
//                 </div>
//                 <table className={tableClasses}>
//                   <thead>
//                     <tr>
//                       <td className={cellClasses} colSpan={6}>
//                         PARTICULARS (Details of Expenses)
//                       </td>
//                       <td className={cellClasses} colSpan={2}>
//                         INR.
//                       </td>
//                     </tr>
//                   </thead>
//                   <tbody>
//                     {selectedBudget.particulars?.map((item, idx) => (
//                       <tr key={idx}>
//                         <td className={cellClasses} colSpan={6}>
//                           {item.particularName}
//                         </td>
//                         <td className={cellClasses} colSpan={2}>
//                           {item.particularAmount}
//                         </td>
//                       </tr>
//                     ))}
//                     <tr>
//                       <td className={cellClasses + " font-bold"} colSpan={6}>
//                         Total
//                       </td>
//                       <td className={cellClasses + " font-bold"} colSpan={2}>
//                         {selectedBudget?.particulars
//                           ?.reduce(
//                             (sum, item) =>
//                               sum + Number(item.particularAmount || 0),
//                             0
//                           )
//                           .toFixed(0)}
//                       </td>
//                     </tr>
//                   </tbody>
//                 </table>

//                 <table className={tableClasses}>
//                   <tbody>
//                     <tr>
//                       <td className={cellClasses}>
//                         Original Invoice is Attached with Voucher
//                       </td>
//                       <td className={cellClasses}>
//                         {selectedBudget.invoiceAttached ? "Yes" : "No"}
//                       </td>
//                     </tr>
//                     <tr>
//                       <td className={cellClasses}>
//                         Expenses is Pre Approved in Budget
//                       </td>
//                       <td className={cellClasses}>
//                         {selectedBudget?.preApproved ? "Yes" : "No"}
//                       </td>
//                     </tr>
//                     <tr>
//                       <td className={cellClasses}>Date of Invoice Received</td>
//                       <td className={cellClasses}>
//                         {selectedBudget?.invoiceDate}
//                       </td>
//                     </tr>
//                     <tr>
//                       <td className={cellClasses}>Invoice No</td>
//                       <td className={cellClasses}>
//                         {selectedBudget?.invoiceNo}
//                       </td>
//                     </tr>
//                     <tr>
//                       <td className={cellClasses + " font-semibold"}>
//                         (IF INVOICE IS NOT ATTACHED WITH VOUCHER) Date on which
//                         the Invoice to be delivered to Finance Department.
//                       </td>
//                       <td className={cellClasses}>
//                         {selectedBudget?.deliveryDate}
//                       </td>
//                     </tr>
//                   </tbody>
//                 </table>

//                 <div className="flex justify-between text-xs mt-20 mb-4">
//                   <div className="flex flex-col gap-20">
//                     <span>(Signature)</span>
//                     <span>(Department Manager)</span>
//                   </div>
//                   <div>(Signature) & Dept. Stamp</div>
//                 </div>

//                 <table className={tableClasses}>
//                   <tbody>
//                     <tr>
//                       <td className={cellClasses}>
//                         Expenses is Approved in Budget or other Approval
//                       </td>
//                       <td className={cellClasses}>
//                         {selectedBudget?.emergencyApproval ? "Yes" : "No"}
//                       </td>
//                     </tr>
//                     <tr>
//                       <td className={cellClasses + " font-semibold"}>
//                         If expenses is not Approved/Emergency Expenses (NEED
//                         APPROVAL OF L1 Authority)
//                       </td>
//                       <td className={cellClasses}>
//                         {selectedBudget?.budgetApproval ? "Yes" : "No"}
//                       </td>
//                     </tr>
//                   </tbody>
//                 </table>

//                 <div className="flex justify-between text-xs mt-20 mb-4">
//                   <div className="flex flex-col gap-20">
//                     <span>(L1 Authority)</span>
//                     <span>(Signature) & L1 Stamp</span>
//                   </div>
//                   <div>(Signature) & Dept. Stamp</div>
//                 </div>
//               </div>
//               <div className="mt-4 text-right flex gap-4 items-center justify-center">
//                 <PrimaryButton
//                   title="Submit"
//                   // handleSubmit={onUpload}
//                   // disabled={isSubmitRequest}
//                   // isLoading={isSubmitRequest}
//                 />

//                 <PrimaryButton
//                   title="Export to PDF"
//                   // handleSubmit={exportToPDF}
//                 />
//               </div>
//             </Box>
//           )}
//         </MuiModal>
//       </div>
//     </div>
//   );
// };

// export default PendingApprovalsBudget;
