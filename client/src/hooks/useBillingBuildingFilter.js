import { useCallback } from "react";
import { useLocation } from "react-router-dom";
import {
  filterBillingRows,
  getBillingEntity,
  getFinanceEntity,
} from "../utils/billingBuildingFilter.js";

export default function useBillingBuildingFilter() {
  const { pathname } = useLocation();
  const entity = getBillingEntity(pathname) || getFinanceEntity(pathname);
  // Query select keeps shared cached data intact for sales and other entities.
  return useCallback((rows) => filterBillingRows(rows, entity), [entity]);
}
