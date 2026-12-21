import WidgetSection from "../../../components/WidgetSection";
import Card from "../../../components/Card";
import { PERMISSIONS } from "../../../constants/permissions";
import useAuth from "../../../hooks/useAuth";
import {
  MdApartment,
  MdEventNote,
  MdEventSeat,
  MdGroups,
  MdHelpOutline,
  MdInventory2,
  MdTrendingUp,
} from "react-icons/md";

const SalesMixBag = () => {
  const { auth } = useAuth();
  const userPermissions = auth?.user?.permissions?.permissions || [];

  const routes = [
    {
      title: "Inventory",
      description: "Review inventory records across buildings and units.",
      icon: <MdInventory2 />,
      route: "/app/dashboard/sales-dashboard/mix-bag/inventory",
      permission: PERMISSIONS.SALES_INVENTORY_MIX_BAG.value,
    },
    {
      title: "Revenue",
      description: "View revenue records for each sales vertical.",
      icon: <MdTrendingUp />,
      route: "/app/dashboard/sales-dashboard/mix-bag/revenue",
      permission: PERMISSIONS.SALES_REVENUE_MIX_BAG.value,
    },
    {
      title: "Clients",
      description: "Review the overall client base.",
      icon: <MdGroups />,
      route: "/app/dashboard/sales-dashboard/mix-bag/clients",
      permission: PERMISSIONS.SALES_CLIENTS_MIX_BAG.value,
    },
    {
      title: "Enquiries",
      description: "Search and filter the enquiry list.",
      icon: <MdHelpOutline />,
      route: "/app/dashboard/sales-dashboard/mix-bag/enquiries",
      permission: PERMISSIONS.SALES_PARTNERS_MIX_BAG.value,
    },
    {
      title: "Desks",
      description: "Check desk availability for buildings and units.",
      icon: <MdEventSeat />,
      route: "/app/dashboard/sales-dashboard/mix-bag/inventory",
      permission: PERMISSIONS.SALES_DESKS_MIX_BAG.value,
    },
    {
      title: "Manage Units",
      description: "Review and maintain unit inventory.",
      icon: <MdApartment />,
      route: "/app/dashboard/sales-dashboard/mix-bag/manage-units",
      permission: PERMISSIONS.SALES_MANAGE_UNITS_MIX_BAG.value,
    },
    {
      title: "Internal Meetings Credits Report",
      description: "Review internal meeting credit usage.",
      icon: <MdEventNote />,
      route: "/app/dashboard/sales-dashboard/mix-bag/clients/internal-meetings",
      permission: PERMISSIONS.SALES_EXTERNAL_CLIENT_MIX_BAG.value,
    },
  ];

  const filteredRoutes = routes.filter(
    (route) =>
      !route.permission || userPermissions.includes(route.permission)
  );

  return (
    <div className="p-4 flex flex-col gap-4">
      <div className="h-[50vh] uppercase">
        <WidgetSection
          key={filteredRoutes.length}
          layout={3}
          gridGap="gap-3 min-[1800px]:gap-4"
          padding
        >
          {filteredRoutes.map((route) => {
            return (
              <Card
                fullHeight
                modernDesign
                iconBackgroundColor="#EEF1F5"
                titleColor="#111827"
                key={route.title}
                title={route.title}
                icon={route.icon}
                description={route.description}
                route={route.route}
              />
            );
          })}
        </WidgetSection>
      </div>
    </div>
  );
};

export default SalesMixBag;
