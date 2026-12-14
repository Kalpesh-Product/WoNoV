const test = require('node:test');
const assert = require('node:assert/strict');
const { createCentralManagementGuard } = require('./centralManagementAccess');
const permissions = require('../config/permissionCatalogue.cjs');

const run = async (query, assignedPermissions, identity = { user: 'user', company: 'company' }) => {
  let lookup = 0;
  const Permission = { findOne: () => {
    lookup += 1;
    return { select: () => ({ lean: () => ({ exec: async () => ({ permissions: assignedPermissions }) }) }) };
  } };
  const result = { lookup: () => lookup };
  const response = { status: (status) => ({ json: (body) => { result.status = status; result.body = body; } }) };
  await createCentralManagementGuard(Permission)({ query, ...identity }, response, (error) => { result.next = true; result.error = error; });
  return result;
};

test('central management checks the permission for each tab and filtered API', async () => {
  const invoice = permissions.FINANCE_BILLING_CENTRAL_MANAGEMENT_INVOICING.value;
  const revenue = permissions.FINANCE_CENTRAL_MANAGEMENT_REVENUE.value;
  for (const group of [{ expenseTypeGroup: 'centre-management' }, { particularsGroup: 'centre-management' }]) {
    assert.equal((await run({ ...group, accessContext: 'invoicing' }, [invoice])).next, true);
    assert.equal((await run({ ...group, accessContext: 'revenue' }, [revenue])).next, true);
    assert.equal((await run({ ...group, accessContext: 'invoicing' }, [revenue])).status, 403);
    assert.equal((await run({ ...group, accessContext: 'revenue' }, [invoice])).status, 403);
    assert.equal((await run(group, [invoice, revenue])).status, 403);
    assert.equal((await run({ ...group, accessContext: 'revenue' }, [])).status, 403);
    assert.equal((await run({ ...group, accessContext: 'revenue' }, [revenue], {})).status, 401);
  }
});

test('other budget and alternate revenue requests continue unchanged', async () => {
  const result = await run({}, []);
  assert.equal(result.next, true);
  assert.equal(result.lookup(), 0);
});
