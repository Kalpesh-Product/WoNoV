const test = require('node:test');
const assert = require('node:assert/strict');
const catalogue = require('../config/permissionCatalogue.cjs');
const { getDefaultDepartmentAdminPermissions } = require('./defaultDepartmentAdminPermissions');

const admin = {
  selectedDepartments: [{ department: 'dept', admin: 'admin-role' }],
  departments: [{ _id: 'dept', name: 'IT' }],
  roles: ['admin-role'],
};

test('onboarded department admin receives scoped dashboard and requested shared permissions', () => {
  const values = getDefaultDepartmentAdminPermissions(admin);
  for (const key of ['SIDEBAR_DASHBOARD', 'SIDEBAR_IT_DASHBOARD', 'SIDEBAR_ACCESS', 'ACCESS_PERMISSIONS', 'SIDEBAR_ASSETS', 'SIDEBAR_TICKETS', 'SIDEBAR_MEETINGS', 'SIDEBAR_PROFILE', 'IT_INVENTORY', 'ASSETS_MANAGE_ASSETS', 'TICKETS_MANAGE_TICKETS', 'MEETINGS_BOOK_MEETING']) {
    assert.ok(values.includes(catalogue[key].value), key);
  }
  assert.ok(!values.includes(catalogue.SIDEBAR_HR_DASHBOARD.value));
  assert.ok(!values.includes(catalogue.SIDEBAR_TASKS.value));
});

test('manager defaults exclude the specified ticket and meeting access', () => {
  const values = getDefaultDepartmentAdminPermissions(admin);
  for (const key of [
    'TICKETS_OTHERS_SETTINGS', 'MEETINGS_MANAGE_MEETINGS',
    'MEETINGS_MEETINGS_INTERNAL', 'MEETINGS_MEETINGS_EXTERNAL',
    'MEETINGS_SETTINGS', 'MEETINGS_ADD_ROOM', 'MEETINGS_DATA_CARD',
    'MEETINGS_UNIQUE_BOOKINGS', 'MEETINGS_GUEST_BOOKINGS',
    'MEETINGS_EXTERNAL_GUESTS_VISITED', 'MEETINGS_HOUSEKEEPING_STATUS',
  ]) {
    assert.ok(catalogue[key], `Missing catalogue entry: ${key}`);
    assert.ok(!values.includes(catalogue[key].value), key);
  }
  for (const key of ['TICKETS_TICKET_SETTINGS', 'TICKETS_NEW_DEPARTMENT_TICKET_SETTINGS', 'MEETINGS_BOOK_MEETING', 'MEETINGS_HOURS_BOOKED', 'MEETINGS_ROOM_STATUS']) {
    assert.ok(values.includes(catalogue[key].value), key);
  }
});

test('regular employees and admins of a different department get no defaults', () => {
  assert.deepEqual(getDefaultDepartmentAdminPermissions({ ...admin, roles: ['employee-role'] }), []);
  assert.deepEqual(getDefaultDepartmentAdminPermissions({ ...admin, departments: [{ _id: 'other', name: 'HR' }] }), []);
});

test('manager defaults exclude the requested Profile tabs', () => {
  const values = getDefaultDepartmentAdminPermissions(admin);
  for (const key of ['PROFILE_CHANGE_PASSWORD', 'PROFILE_HR', 'PROFILE_PERMISSIONS']) {
    assert.ok(catalogue[key], key);
    assert.ok(!values.includes(catalogue[key].value), key);
  }
  for (const key of ['PROFILE_MY_PROFILE', 'PROFILE_ASSETS', 'PROFILE_MY_MEETINGS', 'PROFILE_TICKETS_HISTORY']) {
    assert.ok(values.includes(catalogue[key].value), key);
  }
});

test('dashboard defaults exclude overall inventory and dashboard settings', () => {
  for (const [departmentName, prefix] of [
    ['Administration', 'ADMIN'], ['IT', 'IT'], ['Maintenance', 'MAINTENANCE'], ['Cafe', 'CAFE'],
  ]) {
    const values = getDefaultDepartmentAdminPermissions({
      ...admin, departments: [{ _id: 'dept', name: departmentName }],
    });
    for (const suffix of ['OVERALL_INVENTORY_CARD', 'OVERALL_INVENTORY_TAB']) {
      const key = `${prefix}_${suffix}`;
      assert.ok(catalogue[key], key);
      assert.ok(!values.includes(catalogue[key].value), key);
    }
    if (catalogue[`${prefix}_SETTINGS`]) {
      assert.ok(!values.includes(catalogue[`${prefix}_SETTINGS`].value), `${prefix}_SETTINGS`);
    }
    for (const suffix of ['INVENTORY', 'OVERALL_ST_INVENTORY_CARD', 'OVERALL_DTC_INVENTORY_CARD', 'INVENTORY_CATEGORY_ITEM_CARD']) {
      const key = `${prefix}_${suffix}`;
      assert.ok(values.includes(catalogue[key].value), key);
    }
  }
});

test('all department dashboard Settings cards are excluded from onboarding defaults', () => {
  for (const [departmentName, settingsKeys] of [
    ['Administration', ['ADMIN_SETTINGS']],
    ['IT', ['IT_SETTINGS']],
    ['Maintenance', ['MAINTENANCE_SETTINGS']],
    ['Tech', ['FRONTEND_SETTINGS']],
    ['HR', ['HR_SETTINGS']],
    ['Finance', ['FINANCE_SETTINGS', 'FINANCE1_SETTINGS']],
    ['Sales', ['SALES_SETTINGS']],
  ]) {
    const values = getDefaultDepartmentAdminPermissions({
      ...admin, departments: [{ _id: 'dept', name: departmentName }],
    });
    for (const key of settingsKeys) {
      assert.ok(catalogue[key], key);
      assert.ok(!values.includes(catalogue[key].value), `${departmentName}: ${key}`);
    }
  }
});

test('Legal Dashboard 2 is not given to new Legal department admins', () => {
  const values = getDefaultDepartmentAdminPermissions({
    ...admin, departments: [{ _id: 'dept', name: 'Legal' }],
  });
  assert.ok(values.includes(catalogue.SIDEBAR_LEGAL_DASHBOARD.value));
  assert.ok(catalogue.SIDEBAR_LEGAL_DASHBOARD2);
  assert.ok(!values.includes(catalogue.SIDEBAR_LEGAL_DASHBOARD2.value));
});

test('multiple assigned department admin roles include both dashboard groups', () => {
  const values = getDefaultDepartmentAdminPermissions({
    selectedDepartments: [...admin.selectedDepartments, { department: 'hr', admin: 'hr-role' }],
    departments: [...admin.departments, { _id: 'hr', name: 'HR' }],
    roles: ['admin-role', 'hr-role'],
  });
  assert.ok(values.includes(catalogue.SIDEBAR_IT_DASHBOARD.value));
  assert.ok(values.includes(catalogue.SIDEBAR_HR_DASHBOARD.value));
  assert.equal(values.filter((value) => value === catalogue.SIDEBAR_DASHBOARD.value).length, 1);
});

test('bulk onboarding matches populated company departments by id', () => {
  const values = getDefaultDepartmentAdminPermissions({ ...admin, selectedDepartments: [{ department: { _id: 'dept' }, admin: 'admin-role' }] });
  assert.ok(values.includes(catalogue.SIDEBAR_IT_DASHBOARD.value));
});
