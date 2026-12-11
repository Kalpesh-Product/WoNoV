const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

function loadReport(records, capture) {
  const model = { find(filter) { capture.filter = filter; return { populate() { return this; }, sort() { return this; }, async lean() { return records; } }; } };
  const mocks = { '../../models/Departments': { exists: async () => false }, '../../models/performances/KraKpaDailyLog': model, '../../models/performances/KraKpaDueTask': model };
  const sandbox = { module: { exports: {} }, require: (key) => mocks[key], Date, Intl, Map };
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, 'kraKpaReports.js'), 'utf8'), sandbox);
  return sandbox.module.exports.fetchKraKpaReport;
}

test('individual reports are limited to the requester and selected date field', async () => {
  const capture = {};
  const fetch = loadReport([], capture);
  await fetch({ company: 'company', user: 'employee', departments: ['dept'], roles: ['Manager'], dateFilter: { identificationDate: { $gte: new Date('2026-01-01') } } }, { individual: true, kind: 'due-tasks' });
  assert.equal(capture.filter.employee, 'employee');
  assert.equal(capture.filter.company, 'company');
  assert.ok(capture.filter.identificationDate.$gte);
});

test('department daily scores group by employee and day', async () => {
  const capture = {};
  const fetch = loadReport([
    { department: { _id: 'd', name: 'Tech' }, employee: { _id: 'e', firstName: 'A' }, date: new Date('2020-01-01Z'), status: 'Done' },
    { department: { _id: 'd', name: 'Tech' }, employee: { _id: 'e', firstName: 'A' }, date: new Date('2020-01-01Z'), status: 'Due' },
  ], capture);
  const rows = await fetch({ company: 'company', user: 'manager', departments: ['d'], roles: ['Manager'] }, { individual: false, kind: 'daily-score' });
  assert.equal(capture.filter.employee, undefined);
  assert.equal(rows.length, 1);
  assert.equal(rows[0].assigned, 2);
  assert.equal(rows[0].performancePercent, 50);
  assert.equal(rows[0].carriedForward, 1);
});

test('employees cannot request another department', async () => {
  const fetch = loadReport([], {});
  await assert.rejects(fetch({ company: 'company', user: 'employee', departments: ['d'], departmentId: 'other', roles: ['Employee'] }, { individual: false, kind: 'daily-logs' }), /Department access denied/);
});

test('daily log report recognizes both carry-forward indicators used by the UI', async () => {
  const fetch = loadReport([
    { carriedFromDailyLog: 'prior-log', isCarryForward: false },
    { carriedFromDailyLog: null, isCarryForward: true },
    { carriedFromDailyLog: null, isCarryForward: false },
  ], {});
  const rows = await fetch({ company: 'company', user: 'employee', departments: ['d'], roles: ['Employee'] }, { individual: true, kind: 'daily-logs' });
  assert.equal(rows[0].carryForward, true);
  assert.equal(rows[1].carryForward, true);
  assert.equal(rows[2].carryForward, false);
});
