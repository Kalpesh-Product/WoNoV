import test from "node:test";
import assert from "node:assert/strict";
import { getDempoBudgetExpenseTypes } from "./dempoBudgetExpenseTypes.js";

test("expense options include distinct types from every Dempo unit only", () => {
  const budget = (buildingName, expanseType, unitNo) => ({ unit: { unitNo, building: { buildingName } }, expanseType });
  assert.deepEqual(getDempoBudgetExpenseTypes([
    budget("Dempo Trade Centre", "Rent", "002"),
    budget("Dempo Trade Centre", "Utilities", "503"),
    budget("Dempo Trade Centre", " Rent ", "004"),
    budget("Sunteck Kanaka", "Other", "701"),
    { expanseType: "Unknown location" },
  ]), ["Rent", "Utilities"]);
});
