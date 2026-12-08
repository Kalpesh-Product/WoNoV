---
title: Finance Dashboard
---

# Finance Dashboard Userflow

Last updated: 2 December 2026

Use the **Finance Dashboard** to review financial performance, operational figures, and finance-related work areas available to your role. This guide covers **Dashboard > Finance Dashboard** at `/app/dashboard/finance-dashboard`, not the separate card-first Finance Dashboard 1 page.

:::note

The available cards, tabs, and actions depend on permissions. Some actions require a Manager or Top Management role.

:::

### Review the dashboard

1. User: Open **Dashboard > Finance Dashboard**. The page begins with the **BIZNest Finance Income v/s Expense** graph.
   - Select the financial year in the graph to compare monthly income and expense values for that year.
   - Select a month in the graph to open its detailed profit and loss view.

   ![Finance Dashboard Income Expense Graph](./images/finance-dashboard-income-expense-graph.png)

2. User: Review the next three widgets below the graph.
   - **Income** shows the selected month's income, annual average, overall income, and income per square foot.
   - **Expense** shows the same four measures for expenses.
   - **Profit & Loss** shows income minus expense for the selected month, annual average, overall total, and per square foot.

   ![Finance Dashboard Income Expense Summary Widgets](./images/finance-dashboard-income-expense-summary-widgets.png)

3. User: Select a value in an Income, Expense, or Profit & Loss widget to open its detailed report.
   - Use the available financial year and report filters before comparing values or exporting data.

   ![Finance Dashboard Widget Detail Navigation](./images/finance-dashboard-widget-detail-navigation.png)

4. User: Review the first four circular charts below the dashboard cards.
   - **Payouts**: shows the previous month's approved and pending expenses amounts. Select a segment to open the Finance area.
     (Derived from all expense types from budget collection)
   - **Customer Collections**: shows the previous month's paid and unpaid revenue across the available revenue verticals.
     (Derived from revenue collections of different verticals)
   - **Statutory Payments Due**: shows approved and pending statutory payment amounts for the previous month.
     (Derived from expense type **statutory** in budgets collection)
   - **Rental Payments Due**: shows paid and unpaid monthly rent amounts for the previous month.
     (Derived from expense type **monthly rent** in budget collection)

5. User: Hover over a chart segment to view its exact amount and use the related finance tab to investigate the underlying records.

### Cashflow

Review projected cash movement and historical profit and loss.

#### Projections

User: Open **Cashflow > Projections**, select the required period, and review expected income, expenses, and cash movement.

![Cashflow Projections](./images/cashflow-projections.png)

#### Historical P&L

User: Open **Cashflow > Historical P&L**, select the required reporting period, and review historical income, expenses, and profit or loss.

![Cashflow Historical Profit Loss](./images/cashflow-historical-profit-loss.png)

### Finance

Manage budgets, payment schedules, and reimbursement vouchers.

#### Budget

Manager/Top Management: Open **Finance > Budget**, select the available add or edit action, enter the required budget details, and save the record.

More on the budget request procedure will be discussed in **Budget Request**

![Budget](./images/budget.png)
![Request Budget](./images/request-budget.png)

#### Budget History

Manager/Top Management: Open **Finance > Budget History**, search or filter the list, then select the view action to review past budget records and changes.

![Budget History](./images/budget-history.png)

#### Payment Schedule

User: Open **Finance > Payment Schedule**, select the required date range, and review upcoming scheduled payments and their statuses.

![Payment Schedule](./images/payment-schedule.png)

#### Voucher

User: Open **Finance > Voucher**, select the available action to create or process a reimbursement voucher, complete the required payment details, and submit it.

More on the voucher procedure will be discussed in **Voucher Request**

![Finance Voucher](./images/finance-voucher.png)

#### Reject Voucher

User: Open **Finance > Reject Voucher**, review the rejected voucher and its reason, then take the available follow-up action when needed.

![Reject Voucher](./images/reject-voucher.png)

#### Voucher History

User: Open **Finance > Voucher History**, filter the voucher records and use the view action to check completed voucher details.

![Voucher History](./images/voucher-history.png)

### Billing

Create, review, approve, and track client invoices, voucher requests, and budget requests.

#### Client Invoicing

User: Open **Billing > Client Invoicing**, then select the required revenue tab.

- **Co-working**, **Flexible Desk**, **Meeting**, **Day Pass**, **Virtual Office**, **Workation**, and **Alternate Revenue** show invoices for their respective revenue verticals.
- Use the Edit action in the row menu to edit details.
- Use the view action to check invoice details and payment information.
- Apply the date range and filters before exporting or reviewing totals.

![Client Invoicing](./images/client-invoicing.png)

- **Meeting/Day Pass**: Click on the **Manage Meeting** to verify the payment for meetings

More on the finance payment verification procedure will be discussed in **Manage Meetings**

#### Voucher Request

Manager/Top Management: Open **Billing > Voucher Request**, then select the required tab.
The vouchers requests created from **Finance > Voucer Request** needs to be approved/rejected accordingly.

- **Pending Approvals Voucher**: open a request, review its details, and use the available review, approve, or reject action.
  - **Review**: In the review form finance invoice and finance related details needs to be filled.
- **Reject Voucher** and **Voucher History**: review rejected vouchers or completed voucher records.
- **Department Invoice Voucher**: review a department invoice voucher.

![Voucher Request](./images/voucher-request.png)

#### Budget Request

User: Open **Billing > Budget Request**, then select the required tab.
The budgets requests created from **Finance > Budget** needs to be approved/rejected accordingly.

- **Pending Approvals Budget**: open the request and use the available approve, or reject action.
  - Level 1: Can approve budget above 15L (Master Admin)
  - Level 2: Can approve budget from 3L - 15L (Super Admin)
  - Level 3: Can approve budget upto 3L (Finance Team)

![Pending Budget](./images/pending-budget.png)

- Once the Budget is approved you can upload the invoice in **Finance>Budget**

- **Manage Budgets**: add amount to be paid in the edit form as per the cashflow and add the remaining balance. Check the edit history for audit purpose.

![Manage Budget](./images/manage-budget.png)

- **Department Invoice Budget**: create or review a department budget request.

![Invoice Budget](./images/invoice-budget.png)

- **Budget History**: Available Approved/Rejected budget records.

![Budget History1](./images/budget-history1.png)

### Mix-Bag

Review finance operations, records, agreements, and payment-related work areas.

#### Revenue

User: Open **Mix-Bag > Revenue**, then select the required tab to review total revenue or revenue for Co-working, Flexible Desk, Meetings, Day Pass, Virtual Office, Workation, or Alternate Revenue.

![Mix Bag Revenue](./images/mix-bag-revenue.png)

#### Manage Meetings

User: Open **Mix-Bag > Manage Meetings**, select **Internal Meetings**, **External Clients**, or **Day Pass**

- **Unpaid Meetings**: the **wait for payment** status appears for unpaid meetings.
- **Paid Meetings**: complete the actions in following order
  Review -> Verify -> Complete
- Once meeting payment is approved you can go back to **Meeting Revenue tab** to upload the invoice.

![Mix Bag Manage Meetings](./images/mix-bag-manage-meetings.png)

#### Department Wise Budget

User: Open **Mix-Bag > Department Wise Budget**, select a department, and review its budget totals and detailed entries.

![Department Wise Budget](./images/department-wise-budget.png)

#### Collection & Payments

User: Open **Mix-Bag > Collection & Payments**, then select the required tab.

- **Collection**: review client revenue collections and payment status.
- **Statutory Payments**: review statutory payment records and their status.
- **Landlord Payments**: review monthly rent expanse type budget payment records, then open a location where available for its details.

![Collection And Payments](./images/collection-and-payments.png)

#### Directors & Company KYC

User: Open **Mix-Bag > Directors & Company KYC**, search the list, and use the available add, view, or edit action to manage KYC records.

![Directors Company Kyc](./images/directors-company-kyc.png)

#### Compliance Documents

User: Open **Mix-Bag > Compliance Documents**, search the records, and use the available add, view, edit, or download action to manage a document.

![Compliance Documents](./images/compliance-documents.png)

#### Landlord Agreements

User: Open **Mix-Bag > Landlord Agreements**, search the records, and use the available add, view, edit, or download action to manage an agreement.

(Derived from expanse type Monthly Rent in budget collection)

![Landlord Agreements](./images/landlord-agreements.png)

#### Client Agreements

User: Open **Mix-Bag > Client Agreements**, search the records, and use the available add, view, edit, or download action to manage an agreement.

![Client Agreements](./images/client-agreements.png)

### Data

Review operational finance records and vendor information.

#### Asset List

User: Open **Data > Asset List**, use the available filters to find an asset, then open its details or export the current view where available.

#### Monthly Budget Reports

User: Open **Data > Monthly Budget Reports**, select the required period, review the report, and export it where available.

#### Monthly Invoice Reports

User: Open **Data > Monthly Invoice Reports**, select the required period, review the invoice records, and export the report where available.

#### Vendor

User: Open **Data > Vendor**, search the vendor list, then use the available add, view, or edit action to manage vendor details.

### Settings

Maintain finance imports and reference documents.

#### Bulk Upload

User: Open **Settings > Bulk Upload**, select the required upload type, attach the prepared file, validate the data, and submit the upload.

#### SOPs

User: Open **Settings > SOPs**, then use the available upload, view, edit, or download action to manage the selected SOP document.

#### Policies

User: Open **Settings > Policies**, then use the available upload, view, edit, or download action to manage the selected policy document.
