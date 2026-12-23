import dayjs from "dayjs";

export const activeTicketDateRange = (tickets, getDate) => {
  const currentMonth = dayjs();
  const earliestDate = tickets.reduce((earliest, ticket) => {
    const value = getDate(ticket);
    if (!value) return earliest;

    const date = dayjs(value);
    return date.isValid() && (!earliest || date.isBefore(earliest))
      ? date
      : earliest;
  }, null);

  return {
    startDate: (earliestDate || currentMonth).startOf("month").toDate(),
    endDate: currentMonth.endOf("month").toDate(),
    key: "selection",
  };
};
