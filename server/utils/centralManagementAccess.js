const catalogue = require('../config/permissionCatalogue.cjs');

const permissionByContext = {
  invoicing: catalogue.FINANCE_BILLING_CENTRAL_MANAGEMENT_INVOICING.value,
  revenue: catalogue.FINANCE_CENTRAL_MANAGEMENT_REVENUE.value,
};

const createCentralManagementGuard = (Permission) => async (req, res, next) => {
  if (req.query.expenseTypeGroup !== 'centre-management' &&
      req.query.particularsGroup !== 'centre-management') return next();
  if (!req.user || !req.company) return res.status(401).json({ message: 'Unauthorized' });
  const required = permissionByContext[req.query.accessContext];
  if (!required) return res.status(403).json({ message: 'Central management access denied' });
  try {
    const assigned = await Permission.findOne({ user: req.user }).select('permissions').lean().exec();
    if (!assigned?.permissions?.includes(required)) {
      return res.status(403).json({ message: 'Central management access denied' });
    }
    return next();
  } catch (error) {
    return next(error);
  }
};

module.exports = { createCentralManagementGuard };
