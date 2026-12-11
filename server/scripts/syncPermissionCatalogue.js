// Run after editing the server catalogue to update the client build-time copy.
const fs = require('fs');
const path = require('path');
const sourcePath = path.join(__dirname, '../config/permissionCatalogue.cjs');
const targetPath = path.join(__dirname, '../../client/src/constants/permissions.js');
const source = fs.readFileSync(sourcePath, 'utf8');
if (!source.startsWith('module.exports = ')) throw new Error('Unexpected permission catalogue format');
const generated = source.replace('module.exports = ', 'export const PERMISSIONS = ');
if (process.argv.includes('--check')) {
  if (fs.readFileSync(targetPath, 'utf8') !== generated) throw new Error('Client permissions are out of date. Run npm run permissions:sync from server.');
  console.log('Permission catalogue is in sync.');
} else {
  fs.writeFileSync(targetPath, generated);
  console.log('Updated the client permission catalogue.');
}
