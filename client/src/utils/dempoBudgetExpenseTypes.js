export const getDempoBudgetExpenseTypes = (budgets = []) => {
  const values = budgets
    .filter((budget) => /dempo/i.test(budget?.unit?.building?.buildingName || ""))
    .map((budget) => String(budget.expanseType || "").trim())
    .filter(Boolean);
  return [...new Set(values)].sort((a, b) => a.localeCompare(b));
};
