import {
  FaBuilding,
  FaCalendarDays,
  FaChartColumn,
  FaCreditCard,
  FaFileLines,
  FaHouse,
  FaUserGroup,
  FaWallet,
} from "react-icons/fa6";

import { PERMISSIONS } from "../../../../constants/permissions";
import Card from "../../../../components/Card";
import WidgetSection from "../../../../components/WidgetSection";
import useAuth from "../../../../hooks/useAuth";
import { useLocation } from "react-router-dom";
import { getFinanceEntity } from "../../../../utils/billingBuildingFilter";

const routes = [
  {
    title: "Revenue",
    description: "Review income across revenue streams.",
    action: "View Revenue",
    icon: <FaChartColumn />,
    route: "/app/dashboard/finance-dashboard/mix-bag/revenue",
    permission: PERMISSIONS.FINANCE_REVENUE_MIX_BAG.value,
  },
  {
    title: "Manage Meetings",
    description: "Manage bookings and meeting records.",
    action: "Manage Meetings",
    icon: <FaCalendarDays />,
    route: "/app/dashboard/finance-dashboard/mix-bag/manage-meetings",
    permission: PERMISSIONS.FINANCE_MANAGE_MEETINGS_MIX_BAG.value,
  },
  {
    title: "Department Wise Budget",
    description: "Track budgets across departments.",
    action: "View Budgets",
    icon: <FaWallet />,
    route:
      "/app/dashboard/finance-dashboard/mix-bag/department-wise-budget",
    permission: PERMISSIONS.FINANCE_DEPARTMENT_WISE_BUDGET_MIX_BAG.value,
  },
  {
    title: "Collection & Payments",
    description: "Manage collections and outgoing payments.",
    action: "View Transactions",
    icon: <FaCreditCard />,
    route: "/app/dashboard/finance-dashboard/mix-bag/collection-payments",
    permission: PERMISSIONS.FINANCE_COLLECTION_PAYMENTS_MIX_BAG.value,
  },
  {
    title: "Directors & Company KYC",
    overallOnly: true,
    description: "Access director and company KYC records.",
    action: "View KYC",
    icon: <FaUserGroup />,
    route: "/app/dashboard/finance-dashboard/mix-bag/directors-company-KYC",
    permission: PERMISSIONS.FINANCE_DIRECTORS_COMPANY_KYC_MIX_BAG.value,
  },
  {
    title: "Compliance Documents",
    overallOnly: true,
    description: "Organize and access compliance documents.",
    action: "View Documents",
    icon: <FaFileLines />,
    route: "/app/dashboard/finance-dashboard/mix-bag/compliance-documents",
    permission: PERMISSIONS.FINANCE_COMPLIANCE_DOCUMENTS_MIX_BAG.value,
  },
  {
    title: "Landlord Agreements",
    overallOnly: true,
    description: "Review and manage landlord agreements.",
    action: "View Agreements",
    icon: <FaHouse />,
    route: "/app/dashboard/finance-dashboard/mix-bag/landlord-agreements",
    permission: PERMISSIONS.FINANCE_LANDLORD_AGREEMENTS_MIX_BAG.value,
  },
  {
    title: "Client Agreements",
    overallOnly: true,
    description: "Review and manage client agreements.",
    action: "View Agreements",
    icon: <FaBuilding />,
    route: "/app/dashboard/finance-dashboard/mix-bag/client-agreements",
    permission: PERMISSIONS.FINANCE_CLIENT_AGREEMENTS_MIX_BAG.value,
  },
];

const MixBag = () => {
  const { pathname } = useLocation();
  const entity = getFinanceEntity(pathname);
  const { auth } = useAuth();
  const userPermissions = auth?.user?.permissions?.permissions || [];
  const allowedRoutes = routes.filter(
    (route) =>
      (!entity || !route.overallOnly) &&
      (!route.permission || userPermissions.includes(route.permission))
  );

  return (
    <div className="p-4 flex flex-col gap-4">
      <div className="min-h-[50vh] uppercase">
        <WidgetSection
          key={allowedRoutes.length}
          layout={entity ? 4 : 3}
          gridGap="gap-3 min-[1800px]:gap-4"
          padding
        >
          {allowedRoutes.map((route) => (
            <Card
              fullHeight
              modernDesign
              iconBackgroundColor="#EEF1F5"
              titleColor="#111827"
              key={route.route}
              title={route.title}
              icon={route.icon}
              description={route.description}
              route={route.route}
            />
          ))}
        </WidgetSection>
      </div>
    </div>
  );
};

export default MixBag;
