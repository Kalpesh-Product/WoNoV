const amount = (value) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
};

const isPaid = (value) => String(value || "").trim().toLowerCase() === "paid";

export const centralManagementTotals = (rows) => {
  const totals = rows.reduce((result, row) => {
    if (row.recordSource === "Budget") {
      result.total += amount(row.projectedAmount);
      if (isPaid(row.isPaid)) result.paid += amount(row.actualAmount);
    } else if (row.recordSource === "Alternate Revenue") {
      result.total += amount(row.invoiceAmount);
      if (isPaid(row.status)) result.paid += amount(row.invoiceAmount);
    }
    return result;
  }, { total: 0, paid: 0 });
  return { ...totals, unpaid: totals.total - totals.paid };
};

export const centralManagementMonthlySeries = (rows) => {
  const months = new Map();
  rows.forEach((row) => {
    if (!row.reportDate) return;
    const date = new Date(row.reportDate);
    if (Number.isNaN(date.getTime())) return;
    const dateKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-01`;
    if (!months.has(dateKey)) months.set(dateKey, []);
    months.get(dateKey).push(row);
  });
  return [...months.entries()].flatMap(([graphDate, records]) => {
    const totals = centralManagementTotals(records);
    return [
      { graphDate, amount: totals.paid, vertical: "Paid" },
      { graphDate, amount: totals.unpaid, vertical: "Unpaid" },
    ];
  });
};
