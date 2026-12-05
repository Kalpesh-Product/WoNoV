---
title: HR Dashboard
---

# HR Dashboard Userflow

Last updated: 4 December 2026

Use the HR Dashboard to review employee information, attendance, leave, payroll, and HR department activity.

:::note

Cards, tabs, and actions depend on your permissions. Some actions require a Manager or Top Management role.

:::

### Review the dashboard

1. User: Open **Dashboard > HR Dashboard** and review the expense graph and summary widgets.
   - Select a financial year where available to compare projected and actual expenses.
   - Review the **Expenses** and **Averages** widgets for expense amounts, active and exited headcount, attendance, and average hours.

   - **Head Count**: Refers to the number of active employees.
   - **Average Hours**: Refers to the attendance hours/month.

   ![HR Dashboard expense graph and summary](./images/hr-dashboard-expense-summary.png)

2. User: Review the available charts and tables below the dashboard cards.
   - Check **Annual KPA VS Achievements** and **Annual Tasks VS Achievements** for the KPA and Tasks breakdown.
   - Check **Employee Gender Distribution** and **City Wise Employees** for the employee breakdown.
   - Review unit-wise and executive-wise due tasks, category-wise and due tickets, employee birthdays, and holidays or events.
   - Hover over a chart segment to inspect its value and open the related view where available.

### Employee

1. User: Open **Employee > Employee-List** to search and review employee records. Use the available view or edit action to inspect or update an employee.

   ![HR employee list and actions](./images/hr-employee-list-actions.png)

2. User: Open **Employee > Past-Employees** to review employees who have left. Use search, filters, and the available view action to find a record.

3. User: Open **Employee > Attendance** or **Leaves** to find an employee's records.
   - Choose the date range and filters, then select the available view or manage action.
   - Check the record and complete the required fields in the same form before saving any changes.

   ![HR attendance and leave records](./images/hr-employee-attendance.png)

   ![HR attendance and leave records](./images/hr-employee-leaves.png)

4. User: Open **Employee > Employee On-Boarding** and start an employee record.
   - Complete the required employee, employment, and contact details shown in the form.
   - In **Payroll Information I and II**, select the payroll batch, PF, ESI, and HRA options that apply to the employee.
   - **Include In Payroll** records whether the employee is included in payroll. **Payroll Batch** identifies their batch. The compensation deduction options depend on employment type: interns and consultants use TDS; other employees use PF and ESI.
   - Set **Include PF** to Yes to enable PF calculations. PF contribution choices are recorded during onboarding, but Compensation Structure currently uses the fixed PF rule below.
   - Set **Include ESI** to Yes for an eligible employee. Compensation Structure currently requires annual CTC divided by 12 to be less than ₹21,000. Exactly ₹21,000 does not qualify under this calculation.
   - Choose an **HRA** type. Metropolitan and Non-Metropolitan make calculated HRA available in Compensation Structure. Custom displays an HRA Percentage field during onboarding, but does not currently make HRA available in Compensation Structure.
   - Add the requested documents and submit the form when complete.

   ![HR employee onboarding form](./images/hr-employee-onboarding-form.png)

5. Manager/Top Management: Open **Employee > Compensation Structure**, find the employee, and review or update the available compensation details.
   - Select edit, enter the monthly **Basic Pay**, add applicable allowances and deductions, and save. Basic Pay is entered by the user; the screen does not calculate it from CTC.
   - **Allowances** can include Special, Conveyance, Medical, Children Education, Dearness, Other Allowance, and Arrears. Enter the amount for each selected item. The same allowance cannot be added twice.
   - **House Rent Allowance (HRA)** is currently calculated as 50% of Basic Pay for both Metropolitan and Non-Metropolitan selections. For example, ₹10,000 Basic Pay gives ₹5,000 HRA. Although onboarding labels Non-Metropolitan as 40%, the current compensation calculation uses 50%.
   - **Gross Pay** is Basic Pay plus selected allowances. For example, ₹10,000 Basic Pay, ₹5,000 HRA, and ₹2,000 Special Allowance give ₹17,000 Gross Pay per month.
   - **Provident Fund (PF)**, when enabled, is 12% of Basic Pay below ₹15,000; at ₹15,000 or more it is ₹1,800 per month. For example, ₹10,000 Basic Pay gives ₹1,200 PF.
   - **ESI**, when enabled and eligible, is 0.75% of Gross Pay. For example, ₹17,000 Gross Pay gives ₹127.50 ESI.
   - **TDS** is available for interns and consultants and is calculated as 10% of Basic Pay. For example, ₹10,000 Basic Pay gives ₹1,000 TDS.
   - **Net Pay** is Gross Pay minus deductions, with a minimum of ₹0. **CTC** is 12 times monthly Gross Pay plus applicable monthly employer PF and ESI contributions.
   - Variable Pay, Gratuity, Appraisal/Offered Date, Effective Pay Period, and Payment Method can also be entered. **Bank Deposit** displays bank details and requires a bank name and account number.

   :::note

   The deduction list also offers Adjustments, Voluntary Provident Fund, LWF, Employer LWF, and Recovery. The current save process retains only calculated PF, ESI, or TDS deductions, so confirm these additional items before relying on them in a saved structure.

   :::

   ![HR compensation structure](./images/hr-compensation-structure.png)

### Company

1. User: Open **Company** to review the company information available to your role. Open a record or section to see its details.

   Screenshot: `![HR company information](./images/hr-company-information.png)`

### Finance

Manage HR budgets, payment schedules, and reimbursement vouchers.

#### Budget

Manager/Top Management: Open **Finance > Budget**, select the available add or edit action, enter the required budget details, and save the record.

- **Request Budget**: Click on the button to newly create budget and submit for approval to the Finance Team.
- **Approved Budget**: Once the Budget is approved user can upload invoice.

#### Budget History

Manager/Top Management: Open **Finance > Budget History**, search or filter the list, then select the view action to review past budget records and changes.

#### Payment Schedule

User: Open **Finance > Payment Schedule**, select the required date range, and review upcoming scheduled payments and their statuses.

#### Voucher

User: Open **Finance > Voucher**, select the available action to create or process a reimbursement voucher, complete the required payment details, and submit it for review and approval to the Finance Team.

#### Reject Voucher

User: Open **Finance > Reject Voucher**, review the rejected voucher and its reason, then take the available follow-up action when needed.

#### Voucher History

User: Open **Finance > Voucher History**, filter the voucher records, and use the view action to check completed voucher details.

Refer to [Finance Dashboard](dashboards\finance\finance-dashboard-userflow.md) for more details on Finance.

### Mix Bag

1. Manager/Top Management: Open **Mix Bag > Attendance Requests** and select **Pending Approvals Attendance**. Review the request and use the available decision action. Check processed records in **Completed Attendance**.

   Screenshot: `![HR attendance requests and approvals](./images/hr-attendance-requests-approvals.png)`

2. Manager/Top Management: Open **Mix Bag > Leave Requests** and select **Pending Approvals Leaves**. Review the leave dates and request details, then use the available decision action. Check processed requests in **Completed Leaves**.

   Screenshot: `![HR leave requests and approvals](./images/hr-leave-requests-approvals.png)`

3. User: Open **Monthly Attendance Summary** or **Logs Timeline**, choose the date range and employee filters, and review attendance or log details.

   Screenshot: `![HR monthly attendance and logs timeline](./images/hr-monthly-attendance-logs-timeline.png)`

4. Manager/Top Management: Open **Run Payroll**, select the relevant period and employee records, and review the payroll information before using the available processing action.
   - Check compensation, attendance, declarations, and leave information shown in the payroll flow.
   - Review the calculated amounts and complete the required details before submitting.

   Screenshot: `![HR run payroll review](./images/hr-run-payroll-review.png)`

5. User: Open **Summary Payroll**, **Payslips**, or **Reports** to review the required payroll summary, payslip, or HR report. Select the period and use the available view, download, or export action.

   Screenshot: `![HR payroll summary payslips and reports](./images/hr-payroll-summary-payslips-reports.png)`

6. Manager/Top Management: Open **Department KPA/KRA** or **Department Tasks** to review department or member progress. Select the relevant tab, department, and period to open the details.

   Screenshot: `![HR department KPA KRA and tasks](./images/hr-department-kpa-kra-tasks.png)`

### Data

1. User: Open **Data > Job Application List** to search applications and review a candidate's details. Use the available record actions when needed.

   Screenshot: `![HR job application list](./images/hr-job-application-list.png)`

2. User: Open **Asset List**, **Monthly Budget Reports**, **Monthly Invoice Reports**, or **Vendor**. Filter the list and use the available view or export action to review the required records.

   Screenshot: `![HR data reports and vendors](./images/hr-data-reports-vendors.png)`

### Settings

1. User: Open **Settings > Bulk Upload**, select the relevant upload option, provide the required file, and submit it using the available controls.

   Screenshot: `![HR bulk upload](./images/hr-settings-bulk-upload.png)`

2. User: Open **Settings > SOPs** or **Policies** to review the available documents. Use the upload, view, or download action if it is enabled for your role.

   Screenshot: `![HR SOPs and policies](./images/hr-settings-sops-policies.png)`
