import test from "node:test";
import assert from "node:assert/strict";
import { centralManagementMonthlySeries, centralManagementTotals } from "./centralManagementTotals.js";

test("combines budget projections and alternate invoices using the correct paid fields", () => {
  const rows = [
    { recordSource: "Budget", projectedAmount: 100, actualAmount: 120, isPaid: "Paid", reportDate: "2026-04-10T12:00:00Z" },
    { recordSource: "Budget", projectedAmount: 80, actualAmount: 30, isPaid: "Unpaid", reportDate: "2026-04-11T12:00:00Z" },
    { recordSource: "Alternate Revenue", invoiceAmount: 50, status: "Paid", reportDate: "2026-04-12T12:00:00Z" },
    { recordSource: "Alternate Revenue", invoiceAmount: 20, status: "Unpaid", reportDate: "2026-04-13T12:00:00Z" },
  ];
  assert.deepEqual(centralManagementTotals(rows), { total: 250, paid: 170, unpaid: 80 });
  assert.deepEqual(centralManagementMonthlySeries(rows).map((row) => [row.vertical, row.amount]), [["Paid", 170], ["Unpaid", 80]]);
});

test("retains negative unpaid amounts when actual paid exceeds projected total", () => {
  const rows = [{ recordSource: "Budget", projectedAmount: 100, actualAmount: 150, isPaid: "Paid" }];
  assert.deepEqual(centralManagementTotals(rows), { total: 100, paid: 150, unpaid: -50 });
});
