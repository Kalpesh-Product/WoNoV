const Permission = require('../models/Permissions');
const { createCentralManagementGuard } = require('../utils/centralManagementAccess');

module.exports = createCentralManagementGuard(Permission);
