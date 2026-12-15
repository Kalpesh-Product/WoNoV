import { useLocation } from "react-router-dom";
import { PERMISSIONS } from "../../../constants/permissions";
import useUserPermissions from "../../../hooks/useUserPermissions";
import AltRevenues from "../SalesDashboard/AltRevenues";

const CentralManagement = ({ invoicing = false }) => {
  const { pathname } = useLocation();
  const { hasPermission } = useUserPermissions();
  const permission = invoicing
    ? PERMISSIONS.FINANCE_BILLING_CENTRAL_MANAGEMENT_INVOICING
    : PERMISSIONS.FINANCE_CENTRAL_MANAGEMENT_REVENUE;
  const canView = /\/finance-dashboard\/(mustaro|stc)(?:\/|$)/i.test(pathname)
    && hasPermission(permission.value);

  if (!canView) return <p>You do not have access to this page.</p>;

  return (
    <AltRevenues
      showChart={!invoicing}
      particularsGroup="centre-management"
      canAdd={hasPermission(PERMISSIONS.FINANCE_REQUEST_BUDGET_BUTTON.value)}
    />
  );
};

export default CentralManagement;
