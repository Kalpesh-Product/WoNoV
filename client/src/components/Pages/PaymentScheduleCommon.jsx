import React, { useState } from "react";
import FullCalendar from "@fullcalendar/react";
import dayGridPlugin from "@fullcalendar/daygrid";
import timeGridPlugin from "@fullcalendar/timegrid";
import interactionPlugin from "@fullcalendar/interaction";

import {
  Checkbox,
  Skeleton,
  FormControlLabel,
} from "@mui/material";
import dayjs from "dayjs";
import CalendarLoadingSkeleton from "../CalendarLoadingSkeleton";

import CommonManageModal from "../Forms/CommonManageModal";
import { useQuery } from "@tanstack/react-query";
import useAxiosPrivate from "../../hooks/useAxiosPrivate";
import humanDate from "../../utils/humanDateForamt";
import DetalisFormatted from "../DetalisFormatted";
import { FormSection } from "../Forms/FormLayout";
import usePageDepartment from "../../hooks/usePageDepartment";
import { inrFormat } from "../../utils/currencyFormat";
import { useLocation } from "react-router-dom";
import { filterBillingRows, getFinanceEntity } from "../../utils/billingBuildingFilter";
import "./TeamMemberDetailsCalendar.css";
import {
  MdAttachMoney,
  MdCalendarMonth,
  MdFilterList,
  MdLocationOn,
  MdOutlineInfo,
  MdToday,
} from "react-icons/md";

const PaymentScheduleCommon = () => {
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const department = usePageDepartment();
  const { pathname } = useLocation();
  const isFinancePaymentSchedule = String(department?.name || "")
    .trim()
    .toLowerCase()
    .startsWith("finance");
  const financeEntity = getFinanceEntity(pathname);

  const closeDrawer = () => {
    setIsDrawerOpen(false);
    setSelectedEvent(null);
  };
  const axios = useAxiosPrivate();

  const { data: financePayment = [], isPending: isHrLoading } = useQuery({
    queryKey: [
      "paymentSchedule",
      department?._id,
      isFinancePaymentSchedule ? financeEntity || "overall" : "overall",
    ],
    queryFn: async () => {
      try {
        const response = await axios.get(
          `/api/budget/company-budget?departmentId=${department?._id}`
        );
        const budgets = response.data.allBudgets;

        const rows = isFinancePaymentSchedule && financeEntity
          ? filterBillingRows(Array.isArray(budgets) ? budgets : [], financeEntity)
          : Array.isArray(budgets) ? budgets : [];

        return rows.map((item) => ({
              title: item.expanseName || "Untitled",
              date: item.dueDate, // Format: YYYY-MM-DD
              actualAmount: item.actualAmount,
              projectedAmount: item.projectedAmount,
              status: item.status === "Approved" ? "paid" : "unpaid",
              expanseType: item.expanseType,
              invoiceAttached: item.invoiceAttached,
              unitName: item.unit?.unitName,
              unitNo: item.unit?.unitNo,
              buildingName: item.unit?.building?.buildingName,
              department: item.department?.name,
              unit: item.unit,
            }));
      } catch (error) {
        console.error("Error fetching budget:", error);
        return [];
      }
    },
  });

  // Payment status colors
  const statusColorMap = {
    paid: "#28a745", // green
    unpaid: "#dc3545", // red
  };

  const [statusFilters, setStatusFilters] = useState(["paid", "unpaid"]);

  const events = financePayment.map((payment) => ({
    title: payment.title,
    start: payment.date,
    backgroundColor: statusColorMap[payment.status],
    borderColor: statusColorMap[payment.status],
    extendedProps: {
      amount: payment.projectedAmount,
      status: payment.status,
      expanseName: payment.expanseName,
      dueDate: payment.dueDate,

      projectedAmount: payment.projectedAmount,
      expanseType: payment.expanseType,
      invoiceAttached: payment.invoiceAttached,
      unitName: payment.unit?.unitName,
      unitNo: payment.unit?.unitNo,
      buildingName: payment.unit?.building?.buildingName,
      department: payment.department,
      unit: payment.unit,
    },
  }));

  const filteredEvents = events.filter((event) =>
    statusFilters.includes(event.extendedProps.status)
  );
  const filterCounts = {
    paid: events.filter((event) => event.extendedProps.status === "paid").length,
    unpaid: events.filter((event) => event.extendedProps.status === "unpaid").length,
  };
  const todaysPayments = filteredEvents.filter((event) =>
    dayjs(event.start).isSame(dayjs(), "day"),
  );

  const handleEventClick = (clickInfo) => {
    setSelectedEvent(clickInfo.event);
    setIsDrawerOpen(true);
  };

  if (isHrLoading) {
    return (
      <div className="grid w-full grid-cols-1 items-start gap-4 xl:grid-cols-[280px_minmax(0,1fr)]" role="status" aria-label="Loading payment schedule">
        <div className="flex min-w-0 flex-col gap-4">
          <Skeleton variant="rectangular" height={125} className="rounded-md" />
          <Skeleton variant="rectangular" height={225} className="rounded-md" />
        </div>
        <div className="min-w-0 flex-1">
          <CalendarLoadingSkeleton label="payment schedule" />
        </div>
      </div>
    );
  }

  return (
    <div className="flex w-full flex-col gap-4 bg-white">
      <div className="relative grid w-full grid-cols-1 items-start gap-4 xl:grid-cols-[280px_minmax(0,1fr)]">
        <div className="flex min-w-0 flex-col gap-4">
          <FormSection
            title="Payment Status"
            icon={MdFilterList}
            bodyClassName="!gap-0 !p-2 text-content"
          >
            {["paid", "unpaid"].map((status, index) => (
              <div
                key={status}
                className={index ? "border-t border-borderGray p-2" : "p-2"}
              >
                <div className="flex items-center justify-between pr-3">
                  <FormControlLabel
                    sx={{ marginRight: 0 }}
                    control={
                      <Checkbox
                        size="small"
                        checked={statusFilters.includes(status)}
                        onChange={(event) =>
                          setStatusFilters((previous) =>
                            event.target.checked
                              ? [...previous, status]
                              : previous.filter((item) => item !== status),
                          )
                        }
                        sx={{
                          color: statusColorMap[status],
                          "&.Mui-checked": { color: statusColorMap[status] },
                        }}
                      />
                    }
                    label={<span className="text-sm capitalize">{status}</span>}
                  />
                  <span
                    className="rounded-full px-2 py-1 text-xs font-semibold"
                    style={{
                      color: statusColorMap[status],
                      backgroundColor: `${statusColorMap[status]}18`,
                    }}
                  >
                    {filterCounts[status]}
                  </span>
                </div>
              </div>
            ))}
          </FormSection>

          <FormSection
            title="Today's Payments"
            icon={MdToday}
            bodyClassName="!block !p-3"
          >
            <div>
              {todaysPayments.length > 0 ? (
                todaysPayments.map((event, index) => (
                  <div key={index} className="mb-2 flex items-center gap-2">
                    <div
                      className="mr-2 h-3 w-3 rounded-full"
                      style={{ backgroundColor: event.backgroundColor }}
                    />
                    <div className="flex flex-col">
                      <span className="text-content font-medium">
                        {event.title}
                      </span>
                      <span className="text-small text-gray-500">
                        {event.start
                          ? dayjs(event.start).format("h:mm A")
                          : "All Day"}
                      </span>
                    </div>
                  </div>
                ))
              ) : (
                <span>No payments today.</span>
              )}
            </div>
          </FormSection>
        </div>

        <FormSection
          title="Calendar"
          icon={MdCalendarMonth}
          className="meeting-calendar-card"
          bodyClassName="relative !block !p-3"
        >
          <div className="admin-team-member-calendar meeting-calendar w-full h-full overflow-y-auto">
            <FullCalendar
              className="admin-team-member-calendar__fullcalendar"
              allDayText="All Day"
              headerToolbar={{
                left: "today",
                center: "prev title next",
                right: "dayGridMonth,timeGridWeek,timeGridDay",
              }}
              plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
              initialView="dayGridMonth"
              events={filteredEvents}
              contentHeight={520}
              eventClick={handleEventClick}
              dayMaxEvents={2}
              eventDisplay="block"
              eventContent={(payment) => (
                <span className="cursor-pointer rounded-xl text-content">
                  {payment.event.title}
                </span>
              )}
            />
          </div>
        </FormSection>
      </div>

      {/* Modal Section */}
      <CommonManageModal
        open={isDrawerOpen}
        onClose={closeDrawer}
        title="Payment Details"
        mode="view"
        headerIcon={MdCalendarMonth}
        viewWidthClass="w-[min(94vw,620px)]"
        viewHeightClass="h-auto max-h-[86vh]"
      >
        {selectedEvent && (
          <div className="flex flex-col gap-4">
            <FormSection
              title="General Information"
              icon={MdOutlineInfo}
              fullWidth
            >
              <DetalisFormatted title="Title" detail={selectedEvent.title} />
              <DetalisFormatted
                title="Date"
                detail={humanDate(selectedEvent.start)}
              />
              <DetalisFormatted
                title="Status"
                detail={selectedEvent.extendedProps.status}
                upperCase
              />
            </FormSection>

            <FormSection title="Financials" icon={MdAttachMoney} fullWidth>
              <DetalisFormatted
                title="Projected Amount"
                detail={
                  selectedEvent.extendedProps.projectedAmount
                    ? `INR ${inrFormat(selectedEvent.extendedProps.projectedAmount)}`
                    : "Not Available"
                }
              />
              <DetalisFormatted
                title="Actual Amount"
                detail={
                  selectedEvent.extendedProps.amount
                    ? `INR ${inrFormat(selectedEvent.extendedProps.amount)}`
                    : "Not Available"
                }
              />
              <DetalisFormatted
                title="Expense Type"
                detail={selectedEvent.extendedProps.expanseType || "Not Available"}
              />
            </FormSection>

            <FormSection
              title="Location & Department"
              icon={MdLocationOn}
              fullWidth
            >
              <DetalisFormatted
                title="Unit No"
                detail={
                  selectedEvent.extendedProps.unit?.unitNo ||
                  selectedEvent.extendedProps.unitNo ||
                  "Not Available"
                }
              />
              <DetalisFormatted
                title="Department"
                detail={
                  selectedEvent.extendedProps.department?.name ||
                  selectedEvent.extendedProps.department ||
                  "Not Available"
                }
              />
              <DetalisFormatted
                title="Building"
                detail={
                  selectedEvent.extendedProps.unit?.building?.buildingName ||
                  "Not Available"
                }
              />
            </FormSection>
          </div>
        )}
      </CommonManageModal>
    </div>
  );
};

export default PaymentScheduleCommon;
