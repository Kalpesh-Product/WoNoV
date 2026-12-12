import { useEffect } from "react";
import { useSelector } from "react-redux";
import { Navigate, useLocation, useNavigate, useParams } from "react-router-dom";
import TabLayout from "../../../components/Tabs/TabLayout";
import { PERMISSIONS } from "../../../constants/permissions";
import useAuth from "../../../hooks/useAuth";

const ManageAssets = () => {
  const { department: urlDept } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { auth } = useAuth();
  const reduxDeptName = useSelector(
    (state) => state.assets.selectedDepartmentName
  );
  const departmentName = reduxDeptName || urlDept;
  const basePath = `/app/assets/manage-assets/${departmentName}`;
  const userPermissions = auth?.user?.permissions?.permissions || [];

  const tabs = [
    {
      label: "Overall Asset",
      path: "overall-asset",
      permission: PERMISSIONS.ASSETS_ASSIGN_ASSETS.value,
    },
    {
      label: "Unassigned Asset",
      path: "unassigned-assets",
      permission: PERMISSIONS.ASSETS_UNASSIGNED_ASSET_TAB.value,
    },
    { label: "Assigned Assets", path: "assigned-assets", permission: PERMISSIONS.ASSETS_ASSIGNED_ASSETS.value },
    { label: "Approvals", path: "approvals", permission: PERMISSIONS.ASSETS_APPROVALS.value },
  ];

  const isUnassignedAssetsCardAccessDenied =
    location.state?.assetViewFilter === "available" &&
    !userPermissions.includes(PERMISSIONS.ASSETS_UNASSIGNED_ASSET_TAB.value);

  useEffect(() => {
    const assetViewFilter = location.state?.assetViewFilter;

    if (!assetViewFilter || isUnassignedAssetsCardAccessDenied) return;

    const expectedPath =
      assetViewFilter === "inUse"
        ? `${basePath}/assigned-assets`
        : assetViewFilter === "available"
             ? `${basePath}/unassigned-assets`
          : null;

    if (expectedPath && location.pathname !== expectedPath) {
      navigate(location.pathname, { replace: true, state: null });
    }
  }, [basePath, isUnassignedAssetsCardAccessDenied, location.pathname, location.state, navigate]);

  if (isUnassignedAssetsCardAccessDenied) {
    return <Navigate to="/unauthorized" replace state={{ from: location }} />;
  }

  return (
     <TabLayout basePath={basePath} tabs={tabs} defaultTabPath="overall-asset" contentClassName="pt-8 pb-4" />
  );
};

export default ManageAssets;
