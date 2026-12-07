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

   ![HR company information](./images/hr-company-information.png)

### Finance

Manage HR budgets, payment schedules, and reimbursement vouchers.

See the [Finance Dashboard guide](../finance/finance-dashboard-userflow.md#finance) for the shared Finance workflow.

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

### Mix Bag

1. Manager/Top Management: Open **Mix Bag > Attendance Requests** and select **Pending Approvals Attendance**.

- Review the request and use the available action. Check processed records in **Completed Attendance**.

:::note
Currently all the attendances are approved by default hence there's no manual approvals accept for attendance correction requests.
:::
![HR attendance requests and approvals](./images/hr-attendance-requests-approvals.png)`

2. Manager/Top Management: Open **Mix Bag > Leave Requests** and select **Pending Approvals Leaves**.

- Review the leave dates and request details, then use the available action in three dot menu to approve/reject. Check processed requests in **Completed Leaves**.

![HR leave requests and approvals](./images/hr-leave-requests-approvals.png)

3. User: Open **Logs Timeline**, choose the date range and employee filters, and review attendance log details.

![HR monthly logs timeline](./images/logs-timeline.png)

4. User: Open **Monthly Attendance Summary**, choose the date range and employee filters, and review attendance or log details.

![HR monthly attendance](./images/hr-monthly-attendance.png)

:::note
For a working day to be counted, user must mark their attendance in the platform.
Hence, any missed day or WFH will not be considered as a working day.
However, you can use the **Manage attendance** to update the working days manually.
:::

- Click on the Manage Attendance to add the working days if needed.
- **Time off**: refers to the leaves taken by the employees.
- **Weekly off**: refers to the sundays.
- **Holidays**: refers to the designated holidays by the company.
- **LOP**: refers to the Loss Of Pay when assigned leaves are exceeded.

![HR monthly manage attendance](./images/hr-monthly-attendance-manage.png)

5. Manager/Top Management: Open **Department KPA/KRA** to review department or member progress. Select the relevant tab, department, and period to open the details.

![HR department KPA KRA](./images/hr-department-kpa-kra.png)

6. Manager/Top Management: Open **Department Tasks** to review department or member progress. Select the relevant tab, department, and period to open the details.

![HR department Tasks](./images/hr-department-tasks.png)

#### Run Payroll

1. Manager/Top Management: Open **HR Dashboard > Mix Bag > Run Payroll**.
   - Select the employee **Batch** and **Pay Period**.
   - Check the number of employees and select **Start Payroll**. If you have already started this batch and period, select **Resume Payroll**.

   Screenshot: `![Run Payroll batch and pay period](./images/hr-run-payroll-batch-period.png)`

2. Manager/Top Management: Review the payroll stages in order, selecting **Continue** after each stage or **Back** to return to a previous stage.
   - **Compensation**: check each employee's basic pay, gross pay, and CTC.

   Screenshot: `![Run Payroll Compensation](./images/hr-run-payroll-compensation.png)
`
   - **Time & Attendance**: check attendance and approve the required records. All attendance must be approved before you can continue.

   Screenshot: `![Run Payroll Time & Attendance](./images/hr-run-payroll-time-attendance.png)`
   - Once Approved, you can undo all the approvals/selected ones.
   - Although the undo option is available, currently you can proceeed to next step after approving all the attendances.

   Screenshot: `![Run Payroll Undo Attendance](./images/hr-run-payroll-time-attendance-undo.png)`
   - **IT Declarations** and **Leave Encashment**: review the displayed tables. Currently, declaration amounts are shown as zero and the leave encashment table is empty; do not treat them as verified values.
   - In the current payroll process both the tabs aren't included.

   Screenshot: `![Run Payroll IT Declarations](./images/hr-run-payroll-it-declaration.png)`

   Screenshot: `![Run Payroll Leave Encashment](./images/hr-run-payroll-leave-encashment.png)`
   - **Review**: check the indicators for compensation, bank details, address, PAN, and PF information.
   - Hover to see the exact missing details.

   Screenshot: `![Run Payroll Review](./images/hr-run-payroll-review.png)`

3. Manager/Top Management: On **Review**, select **Submit** to save the payroll draft. The application opens **Summary Payroll**, where you can check the draft before processing it.

   Screenshot: `![Run Payroll submit draft](./images/hr-run-payroll-submit-draft.png)`

#### Summary Payroll

1. Manager/Top Management: Open **HR Dashboard > Mix Bag > Summary Payroll**. Find the required batch and period, then select its **Payroll Type** to open the payroll details.
   - Check the status, employee count, gross amount, tax, and net amount in the list.

   Screenshot: `![Payroll Summary batch list](./images/hr-payroll-summary-batch-list.png)`

2. Manager/Top Management: Review the payroll details and employee summary before processing.
   - Check the payroll, TDS, PF, and ESI summaries and the individual employee amounts.
   - While the payroll is a draft, use **Edit** to correct an employee entry.
   - Use **Undo** for an available saved change, or select employees and use **Delete** to remove them from the draft.
   - Use **Payroll Detailed Export** to download the details.
   - **Void Payroll** permanently removes the draft and its saved changes.

   ![Payroll Summary draft and employee actions](./images/hr-payroll-summary-draft-actions.png)

   ![Payroll Summary draft and employee edit](./images/hr-payroll-summary-draft-edit.png)

3. Manager/Top Management: When the draft is ready, select **Submit Payroll** and confirm to process it.

4. Manager/Top Management: After processing, select **Release Payslips** under **Post Payroll Checklist** section. Choose whether to email employees, then select **Release**. If emails fail, review the status and use **Retry Emails** where available.

- Under **Post Payroll Checklist** only **Release Payslips** option is available.

  ![Payroll Summary release payslips](./images/hr-payroll-summary-release-payslips.png)

  ![Payroll Summary release payslips modal](./images/hr-payroll-summary-release-payslips-modal.png)

  ![Payroll Summary release payslips modal error](./images/hr-payroll-summary-release-payslips-modal-error.png)

  ![Payroll Summary release payslips email](./images/hr-payroll-summary-release-payslips-email.png)

#### Payslips

1. User: Open **Mix Bag > Payslips**, select the required period, and use the available view, download, or export action.

   Screenshot: `![HR payslips](./images/hr-payslips.png)`

#### Reports

1. User: Open **Mix Bag > Reports**, select the required period, and use the available view, download, or export action.

- Currently only the leave management reports are available.
- For more HR reports, visit the [Reports Module](../../apps/reports/reports-userflow).

  Screenshot: `![HR reports](./images/hr-reports.png)`

### Data

Review sales records, monthly reports, and vendor information.

#### Job Application

User: Open **Data > Job Application List** to search applications and review a candidate's details. Use the available record actions when needed.

:::note

- Job Application includes data fetched from BIZ Nest website (https://biznest-liard.vercel.app/).
- Source **local** in the table means the Data was fetched from the WoNoV DB itself.
  :::

#### Asset List

User: Open **Data > Asset List**, use the available filters to find an asset, then open its details or export the current view where available.

#### Monthly Budget Reports

User: Open **Data > Monthly Budget Reports**, select the required period, review the report, and export it where available.

#### Monthly Invoice Reports

User: Open **Data > Monthly Invoice Reports**, select the required period, review the invoice records, and export the report where available.

#### Vendor

User: Open **Data > Vendor**, search the vendor list, then use the available add, view, or edit action to manage vendor details.

### Settings

Maintain sales imports and reference documents.

#### Bulk Upload

User: Open **Settings > Bulk Upload**, select the required upload type, attach the prepared file, validate the data, and submit the upload.

#### SOPs

User: Open **Settings > SOPs**, then use the available upload, view, edit, or download action to manage the selected SOP document.

#### Policies

User: Open **Settings > Policies**, then use the available upload, view, edit, or download action to manage the selected policy document.
