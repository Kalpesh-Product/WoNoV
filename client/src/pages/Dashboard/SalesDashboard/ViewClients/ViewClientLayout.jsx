import React, { useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import TabLayout from "../../../../components/Tabs/TabLayout";

const ViewClientLayout = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const isVirtualOfficeClient = location.pathname.includes("/virtual-office/");

  const tabs = [
    { label: "Client Details", path: "client-details" },
    { label: "Desks", path: "desks" },
    { label: "Revenue", path: "revenue" },
    ...(!isVirtualOfficeClient ? [{ label: "Members", path: "members" }] : []),
  ];

  useEffect(() => {
    const subroutes = ["client-details", "desks", "revenue", "members"];
    if (!subroutes.some((subroute) => location.pathname.includes(subroute))) {
      navigate(`${location.pathname}/client-details`, { replace: true });
    }
  }, [location, navigate]);

  const basePath = location.pathname.replace(
    /\/(client-details|desks|revenue|members)(\/.*)?$/,
    "",
  );

  return (
    <TabLayout
      basePath={basePath}
      defaultTabPath="client-details"
      tabs={tabs}
      containerClassName="external-client-tab-layout external-client-tab-layout--plain"
      contentClassName="external-client-tab-content"
    />
  );
};

export default ViewClientLayout;
