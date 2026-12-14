const test = require('node:test');
const assert = require('node:assert/strict');
const compensationExpenseType = require('./compensationExpenseType');
const centralManagementParticulars = require('./centralManagementParticulars');
const dempoTradeCentreExpense = require('./dempoTradeCentreExpense');

test('compensation includes only the supported expense type spellings', () => {
  for (const value of ['Centre Management', 'Central Management', ' centre  management ', 'CENTRAL MANAGEMENT']) {
    assert.equal(compensationExpenseType.test(value), true, value);
  }
  for (const value of ['Management', 'Central Management Fees', 'External', '']) {
    assert.equal(compensationExpenseType.test(value), false, value);
  }
});

test('matches Dempo Trade Centre expense names case-insensitively', () => {
  for (const value of ['Dempo Trade Centre', 'DEMPO TRADE CENTRE charges', 'Dempo Trade Center']) {
    assert.equal(dempoTradeCentreExpense.test(value), true, value);
  }
  for (const value of ['Dempo Office', 'Dempo Trade Centres', '']) {
    assert.equal(dempoTradeCentreExpense.test(value), false, value);
  }
});

test('alternate revenue particulars match either spelling within a description', () => {
  for (const value of ['Central Management fees', 'Monthly CENTRE MANAGEMENT income', 'centre  management']) {
    assert.equal(centralManagementParticulars.test(value), true, value);
  }
  for (const value of ['Regional management', 'Central Managements', '']) {
    assert.equal(centralManagementParticulars.test(value), false, value);
  }
});
