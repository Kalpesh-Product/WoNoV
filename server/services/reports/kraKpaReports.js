const Department = require('../../models/Departments');
const DailyLog = require('../../models/performances/KraKpaDailyLog');
const DueTask = require('../../models/performances/KraKpaDueTask');

const reportDefinitions = [
  ['individual-daily-logs', 'Individual Daily Logs Report'],
  ['department-daily-logs', 'Department Daily Logs Report'],
  ['individual-due-tasks', 'Individual Due Tasks Report'],
  ['department-due-tasks', 'Department Due Tasks Report'],
  ['individual-daily-score', 'Individual Daily Score Report'],
  ['department-daily-score', 'Department Daily Score Report'],
].map(([reportKey, reportName]) => ({ reportKey, reportName, module: 'Performance', reportType: 'app' }));

const name = (person) => [person?.firstName, person?.middleName, person?.lastName].filter(Boolean).join(' ');

async function buildScope({ company, departments = [], roles = [], user, departmentId }, individual) {
  if (!company || !user) throw new Error('Report user and company are required');
  const departmentIds = departments.map((d) => String(d?._id || d));
  const roleNames = roles.map((r) => String(r).trim().toLowerCase());
  const topDepartment = departmentIds.length && await Department.exists({ _id: { $in: departmentIds }, name: /^top management$/i });
  const global = Boolean(topDepartment) || roleNames.some((r) => /^hr(?:\s|$)/.test(r) || ['top management', 'master admin', 'super admin'].includes(r));
  const manager = global || roleNames.some((r) => r.includes('manager') || r.endsWith('admin'));
  if (departmentId && !global && !departmentIds.includes(String(departmentId))) throw new Error('Department access denied');
  return {
    company,
    isDeleted: { $ne: true },
    ...(departmentId ? { department: departmentId } : !global ? { department: { $in: departmentIds } } : {}),
    ...(individual || !manager ? { employee: user } : {}),
  };
}

async function fetchKraKpaReport(context, { individual, kind }) {
  const scope = await buildScope(context, individual);
  const field = kind === 'due-tasks' ? 'identificationDate' : 'date';
  const range = context.dateFilter?.[field];
  const Model = kind === 'due-tasks' ? DueTask : DailyLog;
  let query = Model.find({ ...scope, ...(range ? { [field]: range } : {}) })
    .populate('department', 'name').populate('employee', 'firstName middleName lastName empId');
  if (kind === 'due-tasks') query = query.populate('lead', 'firstName middleName lastName').populate('taskIdentifier', 'firstName middleName lastName');
  const records = await query.sort({ [field]: 1, _id: 1 }).lean();
  if (kind === 'due-tasks') return records.map((r) => ({ department: r.department?.name || '', employee: name(r.employee), employeeId: r.employee?.empId || '', task: r.dueTaskName, lead: name(r.lead), identifiedBy: name(r.taskIdentifier), identificationDate: r.identificationDate, deadline: r.deadline, status: r.status, closureDate: r.closureDate, delayedDays: r.delayedDays, comments: r.comments }));
  if (kind === 'daily-logs') return records.map((r) => ({ department: r.department?.name || '', employee: name(r.employee), employeeId: r.employee?.empId || '', date: r.date, task: r.dayTaskName, type: r.type, status: r.status, deadline: r.deadline, startTime: r.startTime, endTime: r.endTime, completedAt: r.completedAt, carryForward: Boolean(r.carriedFromDailyLog || r.isCarryForward), reasonForCarryForward: r.reasonForCarryForward, resourceComment: r.resourceComment }));
  const days = new Map();
  const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(new Date());
  for (const r of records) {
    const date = new Date(r.date).toISOString().slice(0, 10);
    const key = `${r.employee?._id}|${r.department?._id}|${date}`;
    if (!days.has(key)) days.set(key, { department: r.department?.name || '', employee: name(r.employee), employeeId: r.employee?.empId || '', date, assigned: 0, closed: 0 });
    const day = days.get(key); day.assigned++; if (r.status === 'Done') day.closed++;
  }
  return [...days.values()].map((day) => {
    const carriedForward = day.date < today ? day.assigned - day.closed : 0;
    return { ...day, carriedForward, performancePercent: Math.round(day.closed / day.assigned * 100), delayedPercent: Math.round(carriedForward / day.assigned * 100), overallPercent: Math.round((day.closed + carriedForward) / day.assigned * 100) };
  });
}

module.exports = { reportDefinitions, fetchKraKpaReport };
