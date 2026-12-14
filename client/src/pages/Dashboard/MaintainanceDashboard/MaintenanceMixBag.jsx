import WidgetSection from "../../../components/WidgetSection";
import Card from "../../../components/Card";
import useAuth from "../../../hooks/useAuth";
import { PERMISSIONS } from "../../../constants/permissions";
import {
  MdCalendarMonth,
  MdElectricBolt,
  MdEvent,
} from "react-icons/md";

const MaintenanceMixBag = () => {
  const { auth } = useAuth();
  const userPermissions = auth?.user?.permissions?.permissions || [];

  const routes = [
    {
      title: "ST Energy – Daily Reading",
      description: "View and manage daily ST energy readings.",
      icon: <MdElectricBolt />,
      route: "/app/dashboard/maintenance-dashboard/mix-bag/st-energy-daily-reading",
      permission: PERMISSIONS.MAINTENANCE_ST_ENERGY_DAILY_READING.value,
    },
    {
      title: "DTC Energy – Daily Reading",
      description: "View and manage daily DTC energy readings.",
      icon: <MdElectricBolt />,
      route: "/app/dashboard/maintenance-dashboard/mix-bag/dtc-energy-daily-reading",
      permission: PERMISSIONS.MAINTENANCE_DTC_ENERGY_DAILY_READING.value,
    },
    {
      title: "ST Energy – Monthly Reading",
      description: "Review and manage monthly ST energy readings.",
      icon: <MdCalendarMonth />,
      route: "/app/dashboard/maintenance-dashboard/mix-bag/st-energy-monthly-reading",
      permission: PERMISSIONS.MAINTENANCE_ST_ENERGY_MONTHLY_READING.value,
    },
    {
      title: "DTC Energy – Monthly Reading",
      description: "Review and manage monthly DTC energy readings.",
      icon: <MdCalendarMonth />,
      route: "/app/dashboard/maintenance-dashboard/mix-bag/dtc-energy-monthly-reading",
      permission: PERMISSIONS.MAINTENANCE_DTC_ENERGY_MONTHLY_READING.value,
    },
    {
      title: "Team Members Schedule",
      description: "View and manage team member schedules.",
      icon: <MdEvent />,
      route: "/app/dashboard/maintenance-dashboard/mix-bag/team-members-schedule",
      permission: PERMISSIONS.MAINTENANCE_TEAM_MEMBERS_SCHEDULE.value,
    },
  ];

  const filteredRoutes = routes.filter((route) => {
    const hasPermission =
      !route.permission || userPermissions.includes(route.permission);
    return hasPermission;
  });

  return (
    <div className="p-4 flex flex-col gap-4">
      <div className="min-h-[50vh] uppercase">
        <WidgetSection key={filteredRoutes.length} layout={3} padding>
          {filteredRoutes.map((route, index) => (
            <Card
              key={index}
              fullHeight
              modernDesign
              iconBackgroundColor="#EEF1F5"
              titleColor="#111827"
              titleFontSize="1.25rem"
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

export default MaintenanceMixBag;
