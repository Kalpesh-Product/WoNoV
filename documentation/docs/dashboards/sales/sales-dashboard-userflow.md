---
title: Sales Dashboard
---

# Sales Dashboard Userflow

Last updated: 2 December 2026

Use the graph-first **Sales Dashboard** to review sales performance, follow sales verticals, and open the sales areas available to your role. This guide covers **Dashboard > Sales Dashboard** at `/app/dashboard/sales-dashboard`, not the separate card-first **Sales Dashboard 1** page.

:::note

The available cards, tabs, widgets, and actions depend on permissions. Some actions require a Manager or Top Management role.

:::

### Review the dashboard

1. User: Open **Dashboard > Sales Dashboard**. The page begins with the **BIZ Nest Sales Department Revenues** graph.
   - Select the financial year to compare monthly sales revenue for that year.
   - Review the monthly values and trend before opening a sales work area or report.
   - Select a graph value to open the related **Turnover** view.

   ![Sales Dashboard Department Revenues Graph](./images/sales-dashboard-department-revenues-graph.png)

2. User: Review the summary widgets below the graph.
   - **Revenue** shows the selected financial year's revenue, the previous month's revenue, **Closing Desks**, **Active Sq Ft**, and **Per Sq. Ft.**
   - **Key Stats** shows **Opening Desks**, **Occupied Desks**, **Occupancy %**, **Current Free Desks**, and **Unique Clients**.
   - **Average** shows average **Revenue**, **Occupied Desks**, **Occupancy %**, **Total Clients**, and **Provisioned Desks**.
   - Select a value or widget to open the related revenue, inventory, or client details where the action is available.

     ![Sales Dashboard Department Cards](./images/sales-dashboard-department-cards.png)

3. User: Use the dashboard cards to open the available sales areas.
   - **Turnover** opens actual and projected revenue views.
   - **Finance** opens the sales budget, payment schedule, and voucher areas.
   - **Mix Bag** opens inventory, revenue, clients, enquiries, units, and meeting credit records.
   - **Data** opens asset, monthly report, and vendor areas.
   - **Settings** opens bulk upload, SOPs, and policies.
   - Cards that are not available for your role are hidden.

   ![Sales Dashboard Department Cards Vertical Menu](./images/sales-dashboard-cards-vertical-menu.png)

4. User: Review the sales charts and tables below the dashboard cards.
   - **Monthly Unique Leads** and **Sourcing Channels** show lead volume by month and lead source. Select a chart area to open the related lead view.
   - **Sector-wise Occupancy** and **Client-wise Occupancy** show how booked desks are distributed by client sector and by client. Small groups may be grouped as **Other**.
   - **Client Member Gender Wise Data** and **India-wise Members** show member counts by gender and head-office state.
   - **Unit Wise Due Tasks** and **Executive Wise Due Tasks** show pending department tasks by unit and by manager or executive. Select the task view to open the related list.
   - **Category Wise Tickets** and **Due Tickets** show sales ticket counts by category and by pending or completed status.
   - **Client Member Birthday** lists upcoming member birthdays within 15 days. **Current Month Client Anniversary** lists clients with an anniversary in the selected month.
   - Hover over a chart segment to view its value, then use the related view to inspect the underlying records.

### Turnover

Review actual revenue and projected revenue for the selected financial year.

1. User: Open **Turnover** and select the required tab.
   - **Actual** shows collected revenue for the available sales verticals.
   - **Projected** shows the revenue target and projected values.

   ![Sales Dashboard Turnover](./images/sales-dashboard-turnover.png)

### Finance

Manage sales budgets, payment schedules, and reimbursement vouchers.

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

Review sales inventory, revenue, clients, enquiries, units, and meeting credit records.

#### Inventory / Desks

User: Open **Mix Bag > Inventory** or **Mix Bag > Desks**, then select a building or unit to review availability.

- Review the unit's total, open, and cabin desk counts.
- Use the available filters to find the required location or unit.
- Open the unit details to check current occupancy and availability before sharing inventory with a client.

  ![Sales Dashboard Desks Inventory](./images/desks-inventory.png)
  ![Sales Dashboard Desks Inventory Unit](./images/desks-inventory-unit.png)

- Click on the image to upload new image.

  ![Sales Dashboard Desks Inventory Unit Image Upload](./images/occupancy-image-upload.png)

#### Revenue

User: Open **Mix Bag > Revenue**, then select the required tab.

- **Total Revenue** shows the overall revenue summary.
- **Co-Working**, **Flexy Desk**, **Meetings**, **Day Pass**, **Virtual Office**, **Workations**, and **Alt. Revenues** show revenue for their respective verticals.
- Apply the date range and filters before reviewing totals or exporting data.
- Open a vertical or row where the available view action is enabled.

#### Clients

User: Open **Mix Bag > Clients** to review the overall client base.

- The summary cards show **Co-Working**, **Virtual-Office**, **External Meetings**, and **Open Desk** client counts.
  ![Sales Dashboard Clients](./images/clients.png)
- Select a card to open the related client list.
  ![Sales Dashboard Clients](./images/clients-vertical.png)
- Use search, date, and filter controls to find a client.
- Open a client to review the available **Client Details**, **Desks**, **Revenue**, and **Members** tabs.
  ![Sales Dashboard Clients](./images/client-details.png)
  ![Sales Dashboard Clients](./images/client-desks.png)
  ![Sales Dashboard Clients](./images/client-revenue.png)
  ![Sales Dashboard Clients](./images/client-members.png)
- For an external client, review **External Client Details**, **External Meetings** or **Open Desk**, **Revenue**, and **Members** where available.

#### Enquiries

User: Open **Mix Bag > Enquiries**, search or filter the enquiry list, and open the required record.

- **Partnership**: Data fetched from BIZ Nest website (https://biznest-liard.vercel.app/).
- **Startup**, **Subscription**,**Contact**: Data fetched from MeWo website (https://mewo-gamma.vercel.app/)
- Source **local** in the table means the Data was fetched from the WoNoV DB itself.

![Sales Dashboard Enquiries](./images/enquiries.png)

#### Manage Units

User: Open **Mix Bag > Manage Units** to review and maintain unit inventory.

- The table shows **Building**, **Unit Name**, **Unit No**, **Sqft**, **Total Units**, **Open Desks**, and **Cabin Desks**.
- Use the available add or edit action to update the unit record.
- Check the unit details before changing desk inventory or availability.

#### Internal Meetings Credits Report

User: Open **Mix Bag > Internal Meetings Credits Report** to review internal meeting credit usage.

- The report shows **Company**, **Booked By**, **Building**, **Room Name**, **Date**, **Start Time**, **End Time**, **Credit Balance**, **Meeting Status**, and **Participants**.
- Use the available filters to find a company or meeting.
- Review the credit balance and meeting status before following up on an internal booking.

### Sales vertical dashboards

Use the Sales submenu to open the available vertical dashboards: **Virtual Office**, **Meeting Room**, **Day Pass**, **Workation**, **Alternate Channel**, and **Co-Working**. Each dashboard starts with revenue summary cards and charts, followed by the records and actions available for that vertical.

#### Virtual Office

User: Open **Dashboard > Virtual Office**.

- Review **Annual Revenue Target**, **Revenue Booked**, **Revenue Due**, **Average VO Price**, **Active Unique Customers**, **Pipeline Renewal**, **Dead Unique Clients**, and **Average Shortfall / Surplus**.
- Review the unique client, occupancy, sector, and sourcing channel charts.
- Use the pipeline renewal table to review **Customer Name**, **Expiry Date**, **Days Due**, **Channel**, **Revenue**, and **Status**.
- Use **View** to open client details, or **Renew** to start a renewal where available.
- Use the available onboarding and vendor data actions when enabled.

#### Co-Working

User: Open **Dashboard > Co-Working**.

- Review **Annual Revenue Target**, **Revenue Booked**, **Revenue Due**, **Average Co-Working Price**, **Active Unique Customers**, **Pipeline Renewal**, **Dead Unique Clients**, and **Average Shortfall / Surplus**.
- Review **Sector Wise Bookings**, **Desk Wise Bookings**, **Active VS Inactive Client**, and annual or flexy desk client charts.
- Review the pipeline renewal table and the revenue records for client, channel, desks, desk rate, term, rent date, rent status, and next increment.
- Use **Renew**, **Edit**, or the available client detail action when enabled.

#### Meeting Room

User: Open **Dashboard > Meeting Room**.

- Review **Annual Revenue Target**, **Revenues Booked**, **Revenue Due**, **Hourly Meeting Room Price**, **Active Unique Client**, **Total Bookings**, **Average Room Utilisation**, **Average Shortfall / Surplus**, **Total Meeting Room**, **Total Hours Booked**, **Total Hours Cancelled**, and **Occupancy %**.
- Review the internal and external booking, utilisation, booked versus cancelled hours, duration, guest, occupancy, and busy-time charts.
- Review ongoing and upcoming meetings by **Meeting Type**, **Room**, **Date**, **Start Time**, **End Time**, **Hours**, and **Status**.
- Use **Book a Meeting Room**, **Manage Bookings**, **Room Calendar**, **Reports**, and **Settings** as available.
- Use **Update** to change a meeting when the action is enabled.

#### Day Pass

User: Open **Dashboard > Day Pass**.

- Review **Annual Revenue Target**, **Revenues Booked**, **Revenue Due**, **Average Day Pass Price**, **Active Unique Client**, **Overall Day Pass Bookings**, **Day Pass Bookings**, and **Average Shortfall / Surplus**.
- Review the **Day Pass Bookings** and **Day Pass Paid VS Unpaid Clients** charts.
- Review today's client details by visitor type, name, company, purpose, contact details, visit date, check-in, revenue, and payment status.
- Use **Update**, **View History**, **Add Client**, and the available report action when enabled.

#### Workation

User: Open **Dashboard > Workation**.

- Review **Annual Revenue Target**, **Revenue Booked**, **Revenue Due**, **Average Workation Price**, **Active Unique Customers**, **Repeat Client**, **Dead Unique Clients**, and **Average Shortfall / Surplus**.
- Review payment status, new versus repeat clients, sector-wise clients, and booking source charts.
- Review unpaid invoices by client, particulars, taxable amount, GST, total, revenue date, and status.
- Use **Update** for an unpaid invoice or the available onboarding, summary, Mix Bag, and Data actions.

#### Alternate Channel

User: Open **Dashboard > Alternate Channel**.

- Review **Annual Revenue Target**, **Revenue Booked**, **Revenue Due**, **Average Alternate Price**, **Active Unique Customers**, **Repeat Client**, **Dead Unique Clients**, and **Average Shortfall / Surplus**.
- Review payment status, new versus repeat clients, sector-wise clients, and booking source charts.
- Review unpaid invoices by client, particulars, taxable amount, GST, total, revenue date, and status.
- Use **Update** for an unpaid invoice or the available onboarding, summary, Mix Bag, and Data actions.

### Data

Review sales records, monthly reports, and vendor information.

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
