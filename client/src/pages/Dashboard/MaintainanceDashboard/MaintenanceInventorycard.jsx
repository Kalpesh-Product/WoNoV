import Card from "../../../components/Card";
import WidgetSection from "../../../components/WidgetSection";
import useAuth from "../../../hooks/useAuth";
import { useLocation } from "react-router-dom";
import { getInventoryCardConfig } from "./MaintenanceInventoryTabs";
import { MdInventory2, MdOutlineCategory, MdApartment, MdBusiness } from "react-icons/md";

const MaintenanceInventoryCard = () => {
  const { auth } = useAuth();
  const { pathname } = useLocation();
  const userPermissions = auth?.user?.permissions?.permissions || [];
  const { basePath, cardPermissions } = getInventoryCardConfig(pathname);
  const inventoryCards = [
    {
      title: "OVERALL INVENTORY",
      description: "View and manage all inventory assets.",
      icon: <MdInventory2 />,
      route: `${basePath}/overall-inventory`,
      permission: cardPermissions.overall,
    },
      {
      title: "CATEGORY & ITEM",
      description: "Manage inventory categories and items.",
      icon: <MdOutlineCategory />,
      route: `${basePath}/category`,
      permission: cardPermissions.categoryItem,
    },
    {
      title: "OVERALL ST INVENTORY",
      description: "View inventory for Sunteck locations.",
      icon: <MdApartment />,
       route: `${basePath}/overall-st-inventory`,
     // route: `${basePath}/sunteck-kanaka-units`,
      permission: cardPermissions.sunteck,
    },
    {
      title: "OVERALL DTC INVENTORY",
      description: "View inventory for DTC locations.",
      icon: <MdBusiness />,
      route: `${basePath}/overall-dtc-inventory`,
    //  route: `${basePath}/dempo-trade-center`,
      permission: cardPermissions.dempo,
    },
  ];

  return (
    <div className="-mt-1">
      <WidgetSection layout={3} padding flushBody>
        {inventoryCards
          .filter(({ permission }) => userPermissions.includes(permission))
          .map((card) => (
            <Card
              key={card.title}
              {...card}
              icon={card.icon}
              description={card.description}
              fullHeight
              modernDesign
              iconBackgroundColor="#EEF1F5"
              titleColor="#111827"
            />
          ))}
      </WidgetSection>
    </div>
  );
};

export default MaintenanceInventoryCard;
