const catalogue = require('../config/permissionCatalogue.cjs');

const departmentGroups = {
  administration: { groups: ['ADMIN'], sidebar: ['SIDEBAR_ADMIN_DASHBOARD'] },
  admin: { groups: ['ADMIN'], sidebar: ['SIDEBAR_ADMIN_DASHBOARD'] },
  tech: { groups: ['FRONTEND'], sidebar: ['SIDEBAR_FRONTEND_DASHBOARD'] },
  frontend: { groups: ['FRONTEND'], sidebar: ['SIDEBAR_FRONTEND_DASHBOARD'] },
  hr: { groups: ['HR'], sidebar: ['SIDEBAR_HR_DASHBOARD'] },
  'human resources': { groups: ['HR'], sidebar: ['SIDEBAR_HR_DASHBOARD'] },
  finance: { groups: ['FINANCE', 'FINANCE1'], sidebar: ['SIDEBAR_FINANCE_DASHBOARD', 'SIDEBAR_FINANCE_DASHBOARD1'] },
  sales: { groups: ['SALES', 'SALES1'], sidebar: ['SIDEBAR_SALES_DASHBOARD'] },
  maintenance: { groups: ['MAINTENANCE'], sidebar: ['SIDEBAR_MAINTENANCE_DASHBOARD'] },
  it: { groups: ['IT'], sidebar: ['SIDEBAR_IT_DASHBOARD'] },
  cafe: { groups: ['CAFE'], sidebar: ['SIDEBAR_CAFE_DASHBOARD'] },
  legal: { groups: ['LEGAL'], sidebar: ['SIDEBAR_LEGAL_DASHBOARD'] },
};

const commonSidebar = ['SIDEBAR_DASHBOARD', 'SIDEBAR_CALENDAR', 'SIDEBAR_ACCESS', 'SIDEBAR_NOTIFICATIONS', 'SIDEBAR_PROFILE', 'SIDEBAR_ASSETS', 'SIDEBAR_TICKETS', 'SIDEBAR_MEETINGS'];
const commonGroups = ['ASSETS', 'TICKETS', 'MEETINGS', 'PROFILE', 'ACCESS', 'CALENDAR', 'NOTIFICATIONS'];
const excludedDefaultPermissions = new Set([
  'PROFILE_CHANGE_PASSWORD',
  'PROFILE_HR',
  'PROFILE_PERMISSIONS',
  'TICKETS_OTHERS_SETTINGS',
  'MEETINGS_MANAGE_MEETINGS',
  'MEETINGS_MEETINGS_INTERNAL',
  'MEETINGS_MEETINGS_EXTERNAL',
  'MEETINGS_SETTINGS',
  'MEETINGS_ADD_ROOM',
  'MEETINGS_DATA_CARD',
  'MEETINGS_UNIQUE_BOOKINGS',
  'MEETINGS_GUEST_BOOKINGS',
  'MEETINGS_EXTERNAL_GUESTS_VISITED',
  'MEETINGS_HOUSEKEEPING_STATUS',
  'ADMIN_OVERALL_INVENTORY_CARD',
  'ADMIN_OVERALL_INVENTORY_TAB',
  'ADMIN_SETTINGS',
  'IT_OVERALL_INVENTORY_CARD',
  'IT_OVERALL_INVENTORY_TAB',
  'IT_SETTINGS',
  'MAINTENANCE_OVERALL_INVENTORY_CARD',
  'MAINTENANCE_OVERALL_INVENTORY_TAB',
  'MAINTENANCE_SETTINGS',
  'CAFE_OVERALL_INVENTORY_CARD',
  'CAFE_OVERALL_INVENTORY_TAB',
  'FRONTEND_SETTINGS',
  'HR_SETTINGS',
  'FINANCE_SETTINGS',
  'FINANCE1_SETTINGS',
  'SALES_SETTINGS',
]);

function getDefaultDepartmentAdminPermissions({ selectedDepartments = [], departments = [], roles = [] }) {
  const idOf = (value) => String(value?._id || value);
  const roleIds = new Set(roles.map(String));
  const departmentIds = new Set(departments.map(idOf));
  const names = new Map(departments.filter((department) => department?._id).map((department) => [String(department._id), department.name]));
  const applicable = selectedDepartments.filter((entry) => departmentIds.has(idOf(entry.department)) && entry.admin && roleIds.has(idOf(entry.admin)));
  if (!applicable.length) return [];
  const groups = new Set(commonGroups);
  const sidebar = new Set(commonSidebar);
  for (const entry of applicable) {
    const mapping = departmentGroups[String(names.get(idOf(entry.department)) || '').trim().toLowerCase()];
    if (!mapping) throw new Error('No dashboard permission group is configured for this department.');
    mapping.groups.forEach((group) => groups.add(group));
    mapping.sidebar.forEach((key) => sidebar.add(key));
  }
  return [...new Set(Object.entries(catalogue)
    .filter(([key]) => !excludedDefaultPermissions.has(key) && (groups.has(key.split('_')[0]) || sidebar.has(key)))
    .map(([, permission]) => permission.value)
    .filter(Boolean))];
}

module.exports = { getDefaultDepartmentAdminPermissions };
