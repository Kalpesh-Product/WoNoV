---
title: Admin Dashboard
---

# Admin Dashboard Userflow

Last updated: 5 December 2026

Use the **Admin Dashboard** to review administration expenses, inventory, schedules, housekeeping, and client-member information.

:::note

The available cards, tabs, widgets, and actions depend on permissions. Some actions require a Manager or Top Management role.

:::

### Review the dashboard

1. User: Open **Dashboard > Admin Dashboard** and review the **Department Expense** graph.
   - Select the financial year to review the expense values for that period.

   ![Admin department expense graph](./images/admin-dashboard-department-expense-graph.png)

2. User: Review the summary widgets below the graph.
   - Check offices under management, monthly due tasks, average monthly expense, expense per square foot, electricity expense per square foot, and the top executive.
   - Select an available widget to open its related details.

3. User: Use the dashboard cards to open **Annual Expenses**, **Inventory**, **Finance**, **Mix Bag**, **Data**, or **Settings**
   - Review the summary values before opening a detailed expense view.

![Admin dashboard navigation cards](./images/admin-dashboard-navigation-cards.png)

4. User: Review the charts and tables below the cards.
   - Check unit-wise and executive-wise due tasks, category-wise and due tickets, company-wise desks, member locations and gender, and biometric activation data.
   - Review available shift timings, upcoming events, birthdays, and client information. Hover over a chart segment to inspect its value.

### Annual Expenses

1. User: Open **Annual Expenses**, select the required financial year, and review the administration expense figures and available details.

   ![Admin annual expenses](./images/admin-annual-expenses.png)

### Inventory

1. User: Open **Inventory** and select one of the four cards: **Overall Inventory**, **Category & Item**, **Overall ST Inventory**, or **Overall DTC Inventory**. Available cards and actions depend on permissions.

   ![Admin inventory cards](./images/admin-inventory-cards.png)

#### Overall Inventory

1. User: Open **Overall Inventory** to review stock across buildings. Use search, date filters, and export to find or download records.
   - Select **Add Inventory**, choose the building, category, and item, enter the required purchase details, and save the form. Opening and purchase values are calculated from the quantities and unit prices.

![Admin inventory cards](./images/add-inventory.png)

:::note
**Opening units** starts with last month's closing(remaining) units and then every new purchase gets added to the opening units.
:::

- Select **Edit** from a row's three-dot menu to correct inventory details and save the changes.

![Admin inventory cards](./images/edit-inventory.png)

- Select **Assign**, choose the destination unit, enter the assigned quantity, and submit the form.

![Admin inventory cards](./images/assign-inventory.png)

- Select **View Records** to open the item's inventory history.
  - Use **Delete** to remove a record.
    ![Admin inventory cards](./images/history-inventory.png)

2. User: Select **Sunteck Kanaka Units** to see inventory grouped by unit. Choose a unit number to open **List of Assigned Inventory**.
   - Review assigned, consumed, and remaining units. Use search, date filters, or export to find records.
   - Select **Edit** on an item to update its unit inventory figures, or **View Records** to open its history.
   - In the history, use the available **Delete**, **Restore**, or **Delete permanently** action on a record.

   ![Admin Sunteck unit inventory actions](./images/admin-overall-inventory-sunteck-unit-actions.png)

3. User: Select **Dempo Trade Center** to follow the same unit-list, item-edit, and record-history flow.

   ![Admin Dempo unit inventory](./images/admin-overall-inventory-dempo-units.png)

#### Category & Item

1. User: Open **Category & Item** and select the **Category** tab.
   - Select **Add Category**, enter the category name, and submit the form.
   - Use **Edit** to change a category's name or status. Use **Delete** or **Restore** where available.
   - Search or export the category list when needed.

   ![Admin inventory category actions](./images/inventory-category.png)

2. User: Select the **Item** tab.
   - Select **Add Item**, choose the category, enter the item name, and submit the form.
   - Use **Edit** to change the category, item name, or status. Use **Delete** or **Restore** where available.
   - Search or export the item list. An item's category must be active before the item can be deleted.

   ![Admin inventory item actions](./images/inventory-item.png)

   :::note
   **Overall Inventory** and **Category & Item** access is currently restricted to Tech Team only.
   :::

#### Overall ST Inventory

1. User: Open **Overall ST Inventory** to review Sunteck stock. Use search, date filters, or export, and select **Add Inventory** to record a purchase.
   - From an item row, select **Assign** to choose a unit and submit an assigned quantity.
   - Select **View Records** to review its history and use the available delete or restore actions.
   - Use the shared **Category** and **Item** tabs to manage inventory categories and items as described above.

   ![Admin overall Sunteck inventory actions](./images/admin-overall-st-inventory-actions.png)

2. User: Select the **Sunteck Kanaka Units** tab, then select a unit number to open its assigned-inventory table.
   - Select **Edit** on an item to update its unit inventory figures.
   - Select **View Records** to inspect the item's history, then use **Delete**, **Restore**, or **Delete permanently** where available.
   - Use search, date filters, and export on the unit list, item table, or history as available.

   ![Admin overall Sunteck inventory actions](./images/admin-overall-st-inventory-units.png)

#### Overall DTC Inventory

1. User: Open **Overall DTC Inventory** to review Dempo stock. Use **Add Inventory**, **Assign**, and **View Records** as described for Sunteck. The shared **Category** and **Item** tabs provide the same category and item actions.

2. User: Select the **Dempo Trade Center** tab and choose a unit. The unit table follows the same Sunteck flow: use **Edit** to update an item and **View Records** to review its history and available delete or restore actions.

### Finance

Manage administration budgets, payment schedules, and reimbursement vouchers.

See the [Finance Dashboard guide](../finance/finance-dashboard-userflow.md#finance) for the shared Finance workflow.

#### Budget

1. Manager/Top Management: Open **Finance > Budget**, select the available add or edit action, enter the required budget details, and save the record.
   - **Request Budget**: create a budget request and submit it to the Finance Team for approval.
   - **Approved Budget**: upload the invoice once the budget is approved, where available.

#### Budget History

1. Manager/Top Management: Open **Finance > Budget History**, search or filter the list, then select the view action to review past budget records and changes.

#### Payment Schedule

1. User: Open **Finance > Payment Schedule**, select the required date range, and review upcoming scheduled payments and their statuses.

#### Voucher

1. User: Open **Finance > Voucher**, select the available action to create or process a reimbursement voucher, complete the required details, and submit it to the Finance Team for review and approval.

#### Reject Voucher

1. User: Open **Finance > Reject Voucher**, review the rejected voucher and its reason, then take the available follow-up action when needed.

#### Voucher History

1. User: Open **Finance > Voucher History**, filter the records, and use the view action to check completed voucher details.


### Mix Bag

#### Team Members Schedule

1. User: Open **Mix Bag > Team Members Schedule** to see the unit list, including the unit name, building, and primary lead. Use search to find a unit.

   ![Admin team members schedule](./images/admin-team-members-schedule.png)

2. User: Select **Assign Member** to create a schedule.
   - Select the unit and team member, choose the date range, and submit the form.
   - Review existing assignments shown for the unit when choosing dates.

![Admin assign team member schedule](./images/admin-team-schedule-assign-member.png)

3. User: Use the row actions to manage a unit's schedule.
   - Select the eye icon to review the schedule and its existing substitutes.
   - Select the edit icon to assign or change the unit's primary lead, then save the selection.

![Admin team schedule row actions](./images/admin-team-schedule-row-actions.png)

4. User: Select a **Unit No** to open its schedule calendar. Use the previous and next controls and the month, week, or day view to navigate the schedule.

![Admin team schedule unit calendar](./images/admin-team-schedule-unit-calendar.png)

5. User: Select an event in the calendar to review its schedule details. To assign a substitute, select **Assign Substitute**, choose the substitute and date range, then select **Assign**.

![Admin team schedule assign substitute](./images/assign-substitute.png)

![Admin team schedule assign substitute](./images/assigned-substitute.png)

#### Housekeeping Members

1. User: Open **Mix Bag > Housekeeping Members** and select **Housekeeping Members List** to find and review a member.

![Admin housekeeping members list](./images/admin-housekeeping-members-list.png)

2. User: Select **Housekeeping Member Onboard** to add a member.
   - Complete the required member and contact details in the form.
   - Add any requested information and submit the form.

![Admin housekeeping onboarding form](./images/admin-housekeeping-onboarding-form.png)

3. User: Select **Housekeeping Assign Rotation** to review the housekeeping unit schedule. The assignment, unit calendar, and substitute flow follows the same steps as **Team Members Schedule** above.
   - Select **Assign Housekeeping Member** to choose the unit, member, and dates, then submit the form.
   - Select the eye icon to review a unit schedule, or select its **Unit No** to open the calendar and assign a substitute to an event.
   - The housekeeping list currently has no edit icon for changing the primary lead.

![Admin housekeeping assign rotation](./images/admin-housekeeping-assign-rotation.png)

#### Holidays & Events

1. User: Open **Mix Bag > Holidays & Events** to review the calendar. Use the available add action to enter the event title and date, then save the event.

![Admin holidays and events](./images/admin-holidays-events.png)

#### Client Members

1. User: Open **Mix Bag > Client Members > Clients**, find a client, and open the client details or members list.

![Admin client members list](./images/admin-client-members-list.png)

:::note

- **Clients** are onboarded and details are updated by **Sales Team**.
- **Client Members** are onboarded and details are updated by **Administration Team**.
  :::

2. User: Select **Client-Member Onboarding** to add a client member.
   - Select the client and enter the required member details.
   - Complete the remaining fields and submit the form.

![Admin client member onboarding form](./images/admin-client-member-onboarding-form.png)

### Data

Review administration records, electricity expenses, monthly reports, and vendor information.

#### Electricity Consumption & Expenses

User: Open **Data > Electricity Consumption & Expenses**, use the available filters to find an electricity expense, then open its details or export the current view where available.

#### Asset List

User: Open **Data > Asset List**, use the available filters to find an asset, then open its details or export the current view where available.

#### Monthly Budget Reports

User: Open **Data > Monthly Budget Reports**, select the required period, review the report, and export it where available.

#### Monthly Invoice Reports

User: Open **Data > Monthly Invoice Reports**, select the required period, review the invoice records, and export the report where available.

#### Vendor

User: Open **Data > Vendor**, search the vendor list, then use the available add, view, or edit action to manage vendor details.

### Settings

Maintain administration imports and reference documents.

#### Bulk Upload

User: Open Settings > Bulk Upload, select the required upload type, attach the prepared file, validate the data, and submit the upload.

#### SOPs

User: Open Settings > SOPs, then use the available upload, view, edit, or download action to manage the selected SOP document.

#### Policies

User: Open Settings > Policies, then use the available upload, view, edit, or download action to manage the selected policy document.
