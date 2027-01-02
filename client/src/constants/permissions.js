export const PERMISSIONS = {
  ASSETS_VIEW_ASSETS: {
    value: "view_assets",
    title: "VIEW ASSETS",
    type: "read",
  },
  ASSETS_MANAGE_ASSETS: {
    value: "manage_assets",
    title: "MANAGE ASSETS",
    type: "read",
  },
  ASSETS_MIX_BAG: {
    value: "mix_bag",
    title: "MIX BAG",
    type: "read",
  },
  ASSETS_REPORTS: {
    value: "reports",
    title: "REPORTS",
    type: "read",
  },
  ASSETS_ASSIGNED_UNASSIGNED: {
    value: "assigned_unassigned",
    title: "ASSIGNED UNASSIGNED",
    type: "read",
  },
  ASSETS_PHYSICAL_DIGITAL: {
    value: "physical_digital",
    title: "PHYSICAL DIGITAL",
    type: "read",
  },
    ASSETS_ASSIGN_ASSETS: {
    value: "assign_assets",
    title: "OVERALL ASSET",
    type: "read",
    route: "/app/assets/manage-assets/overall-asset",
  },
  ASSETS_ASSIGNED_ASSETS: {
    value: "assigned_assets",
    title: "ASSIGNED ASSETS",
    type: "read",
  },
  ASSETS_APPROVALS: {
    value: "approvals",
    title: "APPROVALS",
    type: "read",
  },
  ASSETS_MIX_BAG_VENDOR: {
    value: "mix_bag_vendor",
    title: "MIX BAG VENDOR",
    type: "read",
    route: "/app/assets/mix-bag/vendor",
  },
  ASSETS_ASSET_VALUE_UTILIZATION: {
    value: "asset_value_utilization",
    title: "ASSET VALUE UTILIZATION",
    type: "read",
  },
  ASSETS_DEPARTMENT_WISE_ASSET_USAGE: {
    value: "department_wise_asset_usage",
    title: "DEPARTMENT WISE ASSET USAGE",
    type: "read",
  },
  ASSETS_ASSET_CATEGORIES: {
    value: "asset_categories",
    title: "ASSET CATEGORIES",
    type: "read",
  },
   ASSETS_ASSET_SUB_CATEGORIES: {
    value: "asset_sub_categories",
    title: "ASSET SUB-CATEGORIES",
    type: "read",
    route: "/app/assets",
  },
  ASSETS_RECENTLY_ADDED_ASSETS: {
    value: "recently_added_assets",
    title: "RECENTLY ADDED ASSETS",
    type: "read",
  },
   ASSETS_TOTAL_ASSETS: {
    value: "total_assets",
    title: "TOTAL ASSETS",
    type: "read",
    route: "/app/assets/view-assets",
  },
  ASSETS_ASSETS_OWNED: {
    value: "assets_owned",
    title: "ASSETS OWNED",
    type: "read",
  route: "/app/assets/view-assets",
  },
  ASSETS_ASSETS_RENTAL: {
    value: "assets_rental",
    title: "ASSETS RENTAL",
    type: "read",
    route: "/app/assets/view-assets",
  },
  ASSETS_ASSET_VALUE: {
    value: "asset_value",
    title: "ASSET VALUE",
    type: "read",
  },
  ASSETS_ASSETS_IN_USE: {
    value: "assets_in_use",
    title: "ASSETS IN USE",
    type: "read",
  },
  ASSETS_UNASSIGNED_ASSETS: {
    value: "unassigned_assets",
    title: "UNASSIGNED ASSETS",
    type: "read",
  },
   ASSETS_UNASSIGNED_ASSET_TAB: {
    value: "unassigned_asset_tab",
    title: "UNASSIGNED ASSET",
    type: "read",
    route: "/app/assets/manage-assets/unassigned-assets",
  },
  ASSETS_ASSETS_UNDER_MAINTENANCE: {
    value: "assets_under_maintenance",
    title: "ASSETS UNDER MAINTENANCE",
    type: "read",
  },
   ASSETS_ASSETS_DAMAGED: {
    value: "assets_damaged",
    title: "ASSETS DAMAGED",
    type: "read",
    route: "/app/assets/view-assets",
  },
  ASSETS_ASSETS_EXTRA: {
    value: "assets_extra",
    title: "ASSETS EXTRA",
    type: "read",
    route: "/app/assets/view-assets",
  },

  // Tickets Module
  TICKETS_RAISE_TICKET: {
    value: "raise_ticket",
    title: "RAISE TICKET",
    type: "read",
    route: "/app/tickets/raise-ticket",
  },
  TICKETS_MANAGE_TICKETS: {
    value: "manage_tickets",
    title: "MANAGE TICKETS",
    type: "read",
    route: "/app/tickets/manage-tickets",
  },

  TICKETS_RECIEVED_TICKETS: {
    value: "recieved_tickets",
    title: "RECIEVED TICKETS",
    type: "read",
    route: "/app/tickets/manage-tickets",
  },
  TICKETS_ACCEPTED_TICKETS: {
    value: "accepted_tickets",
    title: "ACCEPTED TICKETS",
    type: "read",
    route: "/app/tickets/manage-tickets",
  },
  TICKETS_ASSIGNED_TICKETS: {
    value: "assigned_tickets",
    title: "ASSIGNED TICKETS",
    type: "read",
    route: "/app/tickets/manage-tickets",
  },
  TICKETS_SUPPORT_TICKETS: {
    value: "support_tickets",
    title: "SUPPORT TICKETS",
    type: "read",
    route: "/app/tickets/manage-tickets",
  },
  TICKETS_ESCALATED_TICKETS: {
    value: "escalated_tickets",
    title: "ESCALATED TICKETS",
    type: "read",
    route: "/app/tickets/manage-tickets",
  },
  TICKETS_CLOSED_TICKETS: {
    value: "closed_tickets",
    title: "CLOSED TICKETS",
    type: "read",
    route: "/app/tickets/manage-tickets",
  },
  TICKETS_REJECTED_TICKETS: {
    value: "rejected_tickets",
    title: "REJECTED TICKETS",
    type: "read",
    route: "/app/tickets/manage-tickets",
  },

  TICKETS_TICKET_SETTINGS: {
    value: "ticket_settings",
    title: "TICKET SETTINGS",
    type: "read",
    route: "/app/tickets/settings",
  },
  TICKETS_NEW_DEPARTMENT_TICKET_SETTINGS: {
    value: "new_department_ticket_settings",
    title: "NEW DEPARTMENT TICKET SETTINGS",
    type: "read",
    route: "/app/tickets/ticket-settings#departments",
  },
  TICKETS_OTHERS_SETTINGS: {
    value: "others_ticket_settings",
    title: "OTHERS SETTINGS",
    type: "read",
    route: "/app/tickets/ticket-settings/others-settings",
  },
  TICKETS_REPORTS: {
    value: "ticket_reports",
    title: "TICKET REPORTS",
    type: "read",
    route: "/app/tickets/reports",
  },
  TICKETS_TEAM_MEMBERS: {
    value: "tickets_team_members",
    title: "TICKETS TEAM MEMBERS",
    type: "read",
    route: "/app/tickets/team-members",
  },
  TICKETS_TOTAL_TICKETS_DONUT: {
    value: "total_tickets_donut",
    title: "TOTAL TICKETS DONUT",
    type: "read",
  },
  TICKETS_DEPARTMENT_TICKETS_DONUT: {
    value: "department_tickets_donut",
    title: "DEPARTMENT TICKETS DONUT",
    type: "read",
  },
  TICKETS_PRIORITY_WISE_TICKETS_DATA_CARD: {
    value: "priority_wise_tickets_data_card",
    title: "PRIORITY WISE TICKETS DATA CARD",
    type: "read",
  },
  TICKETS_DEPARTMENT_TICKETS_DATA_CARD: {
    value: "department_tickets_data_card",
    title: "DEPARTMENT TICKETS DATA CARD",
    type: "read",
  },
  TICKETS_PERSONAL_TICKETS_DATA_CARD: {
    value: "personal_tickets_data_card",
    title: "PERSONAL TICKETS DATA CARD",
    type: "read",
  },
  TICKETS_OVERALL_DEPARTMENT_WISE_TICKETS: {
    value: "overall_department_wise_tickets",
    title: "OVERALL DEPARTMENT WISE TICKETS",
    type: "read",
  },

  // Performance Module

  PERFORMANCE_DAILY_KRA: {
    value: "department_daily_kra_tab",
    title: "DEPARTMENT DAILY KRA",
    type: "read",
    route: "daily-KRA",
  },
  PERFORMANCE_MONTHLY_KPA: {
    value: "department_monthly_kpa_tab",
    title: "DEPARTMENT MONTHLY KPA",
    type: "read",
    route: "monthly-KPA",
  },
  PERFORMANCE_INDIVIDUAL_KRA: {
    value: "individual_daily_kra_tab",
    title: "INDIVIDUAL DAILY KRA",
    type: "read",
    route: "individual-Daily-KRA",
  },
  PERFORMANCE_INDIVIDUAL_KPA: {
    value: "individual_monthly_kpa_tab",
    title: "INDIVIDUAL MONTHLY KPA",
    type: "read",
    route: "individual-Monthly-KPA",
  },
  PERFORMANCE_TEAM_KRA: {
    value: "team_daily_kra_tab",
    title: "TEAM DAILY KRA",
    type: "read",
    route: "team-Daily-KRA",
  },
  PERFORMANCE_TEAM_KPA: {
    value: "team_monthly_kpa_tab",
    title: "TEAM MONTHLY KPA",
    type: "read",
    route: "team-Monthly-KPA",
  },

  PERFORMANCE_ANNUAL_KPA_VS_ACHIEVEMENTS: {
    value: "annual_kpa_vs_achievements_graph",
    title: "ANNUAL KPA VS ACHIEVEMENTS",
    type: "read",
    route: "overall-KPA/department-KPA",
  },
  PERFORMANCE_DEPARTMENT_KPA_CARD: {
    value: "department_wise_kpa_card",
    title: "DEPARTMENT WISE KPA",
    type: "read",
    route: "department-KPA",
  },
  PERFORMANCE_DEPARTMENT_KRA_CARD: {
    value: "department_wise_kra_card",
    title: "DEPARTMENT WISE KRA",
    type: "read",
    route: "department-KRA",
  },
  PERFORMANCE_OVERALL_DEPARTMENT_WISE_KPA: {
    value: "overall_department_wise_kpa_page",
    title: "OVERALL DEPARTMENT WISE KPA",
    type: "read",
    route: "department-KPA",
  },
  PERFORMANCE_OVERALL_DEPARTMENT_WISE_KRA: {
    value: "overall_department_wise_kra_page",
    title: "OVERALL DEPARTMENT WISE KRA",
    type: "read",
    route: "department-KRA",
  },
  PERFORMANCE_MEMBER_WISE_KPA: {
    value: "member_wise_kpa_page",
    title: "MEMBER WISE KPA",
    type: "read",
    route: "department-KPA/member-wise-KPA",
  },
  PERFORMANCE_MEMBER_WISE_KRA: {
    value: "member_wise_kra_page",
    title: "MEMBER WISE KRA",
    type: "read",
    route: "department-KRA/member-wise-KRA",
  },
  PERFORMANCE_ASSIGN_KRA_KPA: {
    value: "assign_kra_kpa_card",
    title: "ASSIGN KRA/KPA",
    type: "read",
    route: "assign-KRA-KPA",
  },
  PERFORMANCE_REPORT_KRA_KPA: {
    value: "report_kra_kpa_card",
    title: "REPORT KRA/KPA",
    type: "read",
    route: "report-KRA-KPA",
  },
  PERFORMANCE_KRA_PENDING_VS_COMPLETED: {
    value: "kra_pending_vs_completed_graph",
    title: "KRA - PENDING VS COMPLETED",
    type: "read",
  },
  PERFORMANCE_KPA_PENDING_VS_COMPLETED: {
    value: "kpa_pending_vs_completed_graph",
    title: "KPA - PENDING VS COMPLETED",
    type: "read",
  },
  PERFORMANCE_EMPLOYEE_KRA_KPA: {
    value: "employee_kra_kpa_card",
    title: "EMPLOYEE KRA/KPA",
    type: "read",
    route: "employee-KRA-KPA",
  },
  PERFORMANCE_EMPLOYEE_DEPARTMENT_DAILY_KRA: {
    value: "employee_department_daily_kra_tab",
    title: "EMPLOYEE DEPARTMENT DAILY KRA",
    type: "read",
    route: "employee-KRA-KPA/daily-KRA",
  },
  PERFORMANCE_EMPLOYEE_DEPARTMENT_MONTHLY_KPA: {
    value: "employee_department_monthly_kpa_tab",
    title: "EMPLOYEE DEPARTMENT MONTHLY KPA",
    type: "read",
    route: "employee-KRA-KPA/monthly-KPA",
  },
  PERFORMANCE_EMPLOYEE_INDIVIDUAL_DAILY_KRA: {
    value: "employee_individual_daily_kra_tab",
    title: "EMPLOYEE INDIVIDUAL DAILY KRA",
    type: "read",
    route: "employee-KRA-KPA/individual-Daily-KRA",
  },
  PERFORMANCE_EMPLOYEE_INDIVIDUAL_MONTHLY_KPA: {
    value: "employee_individual_monthly_kpa_tab",
    title: "EMPLOYEE INDIVIDUAL MONTHLY KPA",
    type: "read",
    route: "employee-KRA-KPA/individual-Monthly-KPA",
  },

  // KRA & KPA Module
  KRAKPA_MODULE_ACCESS: {
    value: "kra_kpa_module_access",
    title: "KRA & KPA MODULE",
    type: "read",
    access: "page",
  },
  KRAKPA_DASHBOARD: {
    value: "kra_kpa_dashboard",
    title: "KRA & KPA DASHBOARD",
    type: "read",
    route: "/app/kra-kpa",
  },
  KRAKPA_DEPARTMENT_MONTHLY_KPA: {
    value: "kra_kpa_department_monthly_kpa",
    title: "DEPARTMENT MONTHLY KPA",
    type: "read",
    route: "/app/kra-kpa/department-KPA",
  },
  KRAKPA_MEMBER_WISE_KPA: {
    value: "kra_kpa_member_wise_kpa",
    title: "MEMBER WISE KPA",
    type: "read",
    route: "/app/kra-kpa/department-KPA/member-wise-KPA",
  },
  KRAKPA_INDIVIDUAL_MONTHLY_KPA: {
    value: "kra_kpa_individual_monthly_kpa",
    title: "SELF KPA",
    type: "read",
    route: "/app/kra-kpa/department-KPA/member-wise-KPA/individual-Monthly-KPA",
  },
  KRAKPA_SELF_KPA_BULK_UPLOAD: {
    value: "kra_kpa_self_kpa_bulk_upload",
    title: "SELF KPA BULK UPLOAD",
    type: "create",
    route: "/app/kra-kpa/individual/kra-kpa/individual-Monthly-KPA",
  },
  KRAKPA_SELF_KRA_BULK_UPLOAD: {
    value: "kra_kpa_self_kra_bulk_upload",
    title: "SELF KRA BULK UPLOAD",
    type: "create",
    route: "/app/kra-kpa/department-KPA/member-wise-KPA/self-KRA",
  },
  KRAKPA_SELF_KRA: {
    value: "kra_kpa_self_kra",
    title: "SELF KRA",
    type: "read",
    route: "/app/kra-kpa/department-KPA/member-wise-KPA/self-KRA",
  },
  KRAKPA_DUE_TASK: {
    value: "kra_kpa_due_task",
    title: "DUE TASK",
    type: "read",
    route: "/app/kra-kpa/individual/kra-kpa/due-task",
  },
  KRAKPA_DAILY_LOGS: {
    value: "kra_kpa_daily_logs",
    title: "DAILY LOGS",
    type: "read",
    route: "/app/kra-kpa/individual/kra-kpa/daily-logs",
  },
  KRAKPA_PENDING_APPROVALS: {
    value: "kra_kpa_pending_approvals",
    title: "PENDING APPROVALS",
    type: "read",
    route: "/app/kra-kpa/pending-approvals",
  },
  KRAKPA_KPA_RATING: {
    value: "kra_kpa_kpa_rating",
    title: "KPA RATING",
    type: "read",
    route: "/app/kra-kpa/individual/daily-score/kpa-rating",
  },
  KRAKPA_DAILY_LOGS_RATING: {
    value: "kra_kpa_daily_logs_rating",
    title: "DAILY LOGS RATING",
    type: "read",
    route: "/app/kra-kpa/individual/daily-score/daily-logs-rating",
  },
  KRAKPA_DEPARTMENTS: {
    value: "kra_kpa_departments",
    title: "DEPARTMENTS",
    type: "read",
    route: "/app/kra-kpa/departments",
  },
  KRAKPA_EMPLOYEE_DASHBOARD: {
    value: "kra_kpa_employee_dashboard",
    title: "EMPLOYEE DASHBOARD",
    type: "read",
  },

  //Tasks Module
  TASKS_OVERALL_AVERAGE_COMPLETION: {
    value: "overall_average_task_completion",
    title: "OVERALL AVERAGE TASK COMPLETION",
    type: "read",
  },
  TASKS_MY_TASKS: { value: "my_tasks", title: "MY TASKS", type: "read" },
  TASKS_DEPARTMENT_TASKS: {
    value: "department_tasks",
    title: "DEPARTMENT TASKS",
    type: "read",
  },
  TASKS_TEAM_MEMBERS: {
    value: "task_team_members",
    title: "TASK TEAM MEMBERS",
    type: "read",
  },
  TASKS_REPORTS: { value: "task_reports", title: "TASK REPORTS", type: "read" },
  TASKS_SETTINGS: {
    value: "task_settings",
    title: "TASK SETTINGS",
    type: "read",
  },
  // Data Cards
  TASKS_TOTAL_DEPARTMENT_TASKS: {
    value: "total_department_tasks",
    title: "TOTAL DEPARTMENT TASKS",
    type: "read",
  },
  TASKS_TOTAL_DEPARTMENT_PENDING_TASKS: {
    value: "total_department_pending_tasks",
    title: "TOTAL DEPARTMENT PENDING TASKS",
    type: "read",
  },
  TASKS_TOTAL_DEPARTMENT_COMPLETED_TASKS: {
    value: "total_department_completed_tasks",
    title: "TOTAL DEPARTMENT COMPLETED TASKS",
    type: "read",
  },

  // Pie Charts
  TASKS_OVERALL_PENDING_VS_COMPLETED: {
    value: "overall_pending_vs_completed",
    title: "OVERALL PENDING VS COMPLETED",
    type: "read",
  },
  TASKS_DEPARTMENT_WISE_PENDING: {
    value: "department_wise_pending",
    title: "DEPARTMENT WISE PENDING",
    type: "read",
  },

  // Tables
  TASKS_HIGH_PRIORITY_DUE: {
    value: "high_priority_due",
    title: "HIGH PRIORITY DUE",
    type: "read",
  },
  TASKS_MY_MEETINGS_TODAY: {
    value: "my_meetings_today",
    title: "MY MEETINGS TODAY",
    type: "read",
  },
  TASKS_RECENTLY_ADDED: {
    value: "recently_added",
    title: "RECENTLY ADDED",
    type: "read",
  },

  // Tabs
  TASKS_MY_TASK_REPORTS: {
    value: "my_task_reports",
    title: "MY TASK REPORTS",
    type: "read",
    route: "/app/tasks/reports/my-task-reports",
  },
  TASKS_ASSIGNED_TASKS_REPORTS: {
    value: "assigned_tasks_reports",
    title: "ASSIGNED TASKS REPORTS",
    type: "read",
    route: "/app/tasks/reports/assigned-task-reports",
  },

  // Visitors Module
  VISITORS_MONTHLY_TOTAL_VISITORS: {
    value: "visitors_monthly_total_visitors",
    title: "VISITORS MONTHLY TOTAL VISITORS",
    type: "read",
  },
  VISITORS_ADD_VISITOR: {
    value: "add_visitor",
    title: "ADD VISITOR",
    type: "read",
    route: "/app/visitors/add-visitor",
  },
  VISITORS_ADD_CLIENT: {
    value: "add_client",
    title: "ADD CLIENT",
    type: "read",
    route: "/app/visitors/add-client",
  },
  VISITORS_MANAGE_VISITORS: {
    value: "manage_visitors",
    title: "MANAGE VISITORS",
    type: "read",
    route: "/app/visitors/manage-visitors",
  },
  VISITORS_MIX_BAG: {
    value: "visitors_mix_bag",
    title: "VISITORS MIX BAG",
    type: "read",
    route: "/app/visitors/mix-bag",
  },
  VISITORS_MIX_BAG_REPEAT_DAY_PASS: {
    value: "visitors_mix_bag_repeat_day_pass",
    title: "VISITORS MIX BAG REPEAT BOOKINGS",
    type: "read",
    route: "/app/visitors/mix-bag/repeat-bookings",
  },
  VISITORS_MIX_BAG_VISITORS_TO_CLIENT: {
    value: "visitors_mix_bag_visitors_to_client",
    title: "VISITORS MIX BAG VISITORS TO CLIENT",
    type: "read",
    route: "/app/visitors/mix-bag/visitors-to-client",
  },
  VISITORS_MIX_BAG_CONVERT_INTERNAL_VISITORS: {
    value: "visitors_mix_bag_convert_internal_visitors",
    title: "VISITORS MIX BAG CONVERT INTERNAL VISITORS",
    type: "read",
    route: "/app/visitors/mix-bag/visitors-to-client/convert-internal-visitors",
  },
  VISITORS_MIX_BAG_REPEAT_CLIENT: {
    value: "visitors_mix_bag_repeat_client",
    title: "VISITORS MIX BAG REPEAT CLIENT",
    type: "edit",
  },
  VISITORS_MIX_BAG_CONVERT_TO_CLIENT: {
    value: "visitors_mix_bag_convert_to_client",
    title: "VISITORS MIX BAG CONVERT TO CLIENT",
    type: "edit",
  },
  VISITORS_MIX_BAG_REPEAT_VISITORS: {
    value: "visitors_mix_bag_repeat_visitors",
    title: "VISITORS MIX BAG REPEAT VISITORS",
    type: "read",
    route: "/app/visitors/mix-bag/repeat-visitors",
  },
  VISITORS_MIX_BAG_REPEAT_INTERNAL_VISITORS: {
    value: "visitors_mix_bag_repeat_internal_visitors",
    title: "VISITORS MIX BAG REPEAT INTERNAL VISITORS",
    type: "read",
    route: "/app/visitors/mix-bag/repeat-visitors/repeat-internal-visitors",
  },
  VISITORS_MIX_BAG_REPEAT_VISITOR: {
    value: "visitors_mix_bag_repeat_visitor",
    title: "VISITORS MIX BAG REPEAT VISITOR",
    type: "edit",
  },
  VISITORS_TEAM_MEMBERS: {
    value: "visitor_team_members",
    title: "VISITOR TEAM MEMBERS",
    type: "read",
    route: "/app/visitors/team-members",
  },
  VISITORS_REPORTS: {
    value: "visitor_reports",
    title: "VISITOR REPORTS",
    type: "read",
    route: "/app/visitors/reports",
  },

  VISITORS_VISITOR_CATEGORIES: {
    value: "visitor_categories",
    title: "VISITOR CATEGORIES",
    type: "read",
  },
  VISITORS_INTERNAL_AND_EXTERNAL_CATEGORIES: {
    value: "visitor_internal_and_external_categories_chart",
    title: "INTERNAL_AND_EXTERNAL_CATEGORIES",
    type: "read",
  },
  VISITORS_CHECKED_IN_VS_YET_TO_CHECK_OUT: {
    value: "visitor_checked_in_vs_yet_to_check_out",
    title: "VISITOR CHECKED IN VS YET TO CHECK OUT",
    type: "read",
  },
  VISITORS_GENDER_DATA_PIE: {
    value: "visitor_gender_data_pie_chart",
    title: "VISITOR GENDER DATA PIE CHART",
    type: "read",
  },
  VISITORS_DEPARTMENT_WISE_VISITS_PIE: {
    value: "visitor_department_wise_visits_pie_chart",
    title: "VISITOR DEPARTMENT WISE VISITS PIE CHART",
    type: "read",
  },
  VISITORS_TODAY: {
    value: "visitor_today",
    title: "VISITOR TODAY",
    type: "read",
  },

  //Visitors Data Cards
  VISITORS_CHECKED_IN_VISITORS_TODAY: {
    value: "checked_in_visitors_today",
    title: "CHECKED IN VISITORS TODAY",
    type: "read",
  },
  VISITORS_CHECKED_OUT_TODAY: {
    value: "checked_out_today",
    title: "CHECKED OUT TODAY",
    type: "read",
  },
  VISITORS_YET_TO_CHECK_OUT: {
    value: "yet_to_check_out",
    title: "YET TO CHECK OUT",
    type: "read",
  },
  VISITORS_WALK_IN_VISITS_TODAY: {
    value: "walk_in_visits_today",
    title: "WALK IN VISITS TODAY",
    type: "read",
  },
  VISITORS_SCHEDULED_VISITS_TODAY: {
    value: "scheduled_visits_today",
    title: "SCHEDULED VISITS TODAY",
    type: "read",
  },
  VISITORS_MEETING_BOOKINGS_TODAY: {
    value: "meeting_bookings_today",
    title: "MEETING BOOKINGS TODAY",
    type: "read",
  },
  VISITORS_FULL_DAY_VISITS_TODAY: {
    value: "full_day_visits_today",
    title: "FULL DAY VISITS TODAY",
    type: "read",
  },
  VISITORS_HALF_DAY_VISITS_TODAY: {
    value: "half_day_visits_today",
    title: "HALF DAY VISITS TODAY",
    type: "read",
  },
  //Visitors Tabs
  VISITORS_MANAGE_INTERNAL_VISITORS: {
    value: "visitors_manage_internal_visitors",
    title: "VISITORS MANAGE INTERNAL VISITORS",
    type: "read",
    access: "page",
    route: "/app/visitors/manage-visitors/internal-visitors",
  },
  VISITORS_MANAGE_EXTERNAL_CLIENTS: {
    value: "visitors_manage_external_clients",
    title: "VISITORS MANAGE EXTERNAL CLIENTS",
    type: "read",
    access: "page",
    route: "/app/visitors/manage-visitors/external-clients",
  },

  //Visitors table
  VISITORS_VISITORS_TODAY: {
    value: "visitors_visitors_today",
    title: "VISITORS VISITORS TODAY",
    type: "read",
  },

   // Printout Module
    PRINTOUT_MONTHLY_TOTAL_PRINTOUT: {
    value: "printout_monthly_total_printout",
    title: "PRINTOUT MONTHLY TOTAL PRINTOUT",
    type: "read",
    //route: "/app/printouts",
   },
  PRINTOUT_UNIT_WISE_PRINTOUT: {
    value: "printout_unit_wise_printout",
    title: "PRINTOUT UNIT WISE PRINTOUT",
    type: "read",
  },
  PRINTOUT_CLIENT_WISE_QUANTITY: {
    value: "printout_client_wise_quantity",
    title: "PRINTOUT CLIENT WISE QUANTITY",
    type: "read",
  },


  PRINTOUT_ADD_PRINTOUT: {
    value: "printout_add_printout",
    title: "ADD PRINTOUT",
    type: "read",
    route: "/app/printouts/add-printout",
  },
  PRINTOUT_MANAGE_PRINTOUT: {
    value: "printout_manage_printout",
    title: "MANAGE PRINTOUT",
    type: "read",
    route: "/app/printouts/manage-printout",
  },
  PRINTOUT_REPORT_PRINTOUT: {
    value: "printout_report_printout",
    title: "REPORT PRINTOUT",
    type: "read",
    route: "/app/printouts/report-printout",
  },

  // Meetings Module

  //Meeting Graphs
  MEETINGS_AVERAGE_ROOM_UTILIZATION: {
    value: "average_room_utilization",
    title: "AVERAGE ROOM UTILIZATION",
    type: "read",
  },
  MEETINGS_EXTERNAL_GUESTS_VISITED: {
    value: "external_guests_visited",
    title: "EXTERNAL GUESTS VISITED",
    type: "read",
  },
  MEETINGS_AVERAGE_OCCUPANCY: {
    value: "average_occupancy",
    title: "AVERAGE OCCUPANCY",
    type: "read",
  },
  MEETINGS_BUSY_TIME_WEEK: {
    value: "busy_time_week",
    title: "BUSY TIME WEEK",
    type: "read",
  },

  // Cards
  MEETINGS_BOOK_MEETING: {
    value: "book_meeting",
    title: "BOOK MEETING",
    type: "read",
    access: "page",
    route: "/app/meetings/book-meeting",
  },
  MEETINGS_MANAGE_MEETINGS: {
    value: "manage_meetings",
    title: "MANAGE MEETINGS",
    type: "read",
  },
  MEETINGS_CALENDAR: {
    value: "calendar",
    title: "CALENDAR",
    type: "read",
  },
  MEETINGS_REPORTS: {
    value: "reports",
    title: "REPORTS",
    type: "read",
  },
  MEETINGS_DATA_CARD: {
    value: "meetings_data_card",
    title: "MEETINGS DATA CARD",
    type: "read",
  },
  MEETINGS_SETTINGS: {
    value: "settings",
    title: "SETTINGS",
    type: "read",
  },

  // Pie Charts
  MEETINGS_ROOM_STATUS: {
    value: "room_status",
    title: "ROOM STATUS",
    type: "read",
  },
  MEETINGS_HOUSEKEEPING_STATUS: {
    value: "housekeeping_status",
    title: "HOUSEKEEPING STATUS",
    type: "read",
  },
  MEETINGS_DURATION_BREAKDOWN: {
    value: "duration_breakdown",
    title: "DURATION BREAKDOWN",
    type: "read",
  },

  // Tabs
  MEETINGS_MEETINGS_INTERNAL: {
    value: "manage_meetings_internal",
    title: "MANAGE MEETINGS INTERNAL",
    type: "read",
    access: "page",
    route: "/app/meetings/manage-meetings/internal-meetings",
  },
  MEETINGS_MEETINGS_EXTERNAL: {
    value: "manage_meetings_external",
    title: "MANAGE MEETINGS EXTERNAL",
    type: "read",
    access: "page",
    route: "/app/meetings/manage-meetings/external-meetings",
  },
  MEETINGS_CLIENT_CREDIT: {
    value: "client_credit",
    title: "CLIENT CREDIT",
    type: "read",
    access: "page",
    route: "/app/meetings/client-credit",
  },
  MEETINGS_CLIENT_REVIEW: {
    value: "client_review",
    title: "CLIENT REVIEW",
    type: "read",
    access: "page",
    route: "/app/meetings/client-review",
  },

  // Data Cards
  MEETINGS_HOURS_BOOKED: {
    value: "hours_booked",
    title: "HOURS BOOKED",
    type: "read",
  },
  MEETINGS_UNIQUE_BOOKINGS: {
    value: "unique_bookings",
    title: "UNIQUE BOOKINGS",
    type: "read",
  },
  MEETINGS_BIZ_NEST_BOOKINGS: {
    value: "biz_nest_bookings",
    title: "BIZ NEST BOOKINGS",
    type: "read",
  },
  MEETINGS_GUEST_BOOKINGS: {
    value: "guest_bookings",
    title: "GUEST BOOKINGS",
    type: "read",
  },
  MEETINGS_AVERAGE_HOURS_BOOKED: {
    value: "average_hours_booked",
    title: "AVERAGE HOURS BOOKED",
    type: "read",
  },
  MEETINGS_HOURS_CANCELLED: {
    value: "hours_cancelled",
    title: "HOURS CANCELLED",
    type: "read",
  },

  // Tables
  MEETINGS_INTERNAL_ONGOING_MEETINGS: {
    value: "internal_ongoing_meetings",
    title: "INTERNAL ONGOING MEETINGS",
    type: "read",
  },
  MEETINGS_EXTERNAL_ONGOING_MEETINGS: {
    value: "external_ongoing_meetings",
    title: "EXTERNAL ONGOING MEETINGS",
    type: "read",
  },

  //Meeting buttons
  MEETINGS_ADD_ROOM: {
    value: "add_room",
    title: "ADD ROOM",
    type: "write",
    access: "button",
  },

  //Reports Module
  REPORTS_DASHBOARD: {
    value: "reports_dashboard",
    title: "REPORTS DASHBOARD",
    type: "read",
  },
  REPORTS_SECTION: {
    value: "reports_section",
    title: "REPORTS SECTION",
    type: "read",
  },
  REPORTS_FINANCE: {
    value: "reports_finance",
    title: "FINANCE",
    type: "read",
  },
   REPORTS_HR: {
    value: "reports_hr",
    title: "HR",
    type: "read",
  },
  REPORTS_ADMINISTRATION: {
    value: "reports_administration",
    title: "ADMIN",
    type: "read",
  },
  REPORTS_SALES: {
    value: "reports_sales",
    title: "SALES",
    type: "read",
  },
  REPORTS_MAINTENANCE: {
    value: "reports_maintenance",
    title: "MAINTENANCE",
    type: "read",
  },
  REPORTS_IT: {
    value: "reports_it",
    title: "IT",
    type: "read",
  },
  REPORTS_TECH: {
    value: "reports_tech",
    title: "TECH",
    type: "read",
  },
   REPORTS_CAFE: {
    value: "reports_cafe",
    title: "CAFE",
    type: "read",
  },
  REPORTS_LEGAL: {
    value: "reports_legal",
    title: "LEGAL",
    type: "read",
  },
  REPORTS_TICKETS: {
    value: "reports_tickets",
    title: "TICKET",
    type: "read",
  },
  REPORTS_MEETINGS: {
    value: "reports_meetings",
    title: "MEETING",
    type: "read",
  },
  REPORTS_VISITORS: {
    value: "reports_visitors",
    title: "VISITOR",
    type: "read",
  },
  REPORTS_ASSETS: {
    value: "reports_assets",
    title: "ASSET",
    type: "read",
  },
  REPORTS_TASKS: {
    value: "reports_tasks",
    title: "TASK",
    type: "read",
  },
  REPORTS_PERFORMANCE: {
    value: "reports_performance",
    title: "PERFORMANCE",
    type: "read",
  },
  REPORTS_PRINTOUT: {
    value: "reports_printout",
    title: "PRINTOUT",
    type: "read",
  },

  FINANCE1_MONTHLY_INCOME_BREAKDOWN: {
    value: "finance1_monthly_income_breakdown",
    title: "MONTHLY INCOME BREAKDOWN DISTRIBUTION",
    type: "read",
    access: "page",
    route: "/app/dashboard/finance-dashboard1/monthly-income-breakdown",
  },
  FINANCE1_INVENTORY_VS_OCCUPANCY: {
    value: "finance1_inventory_vs_occupancy",
    title: "INVENTORY VS OCCUPANCY",
    type: "read",
    access: "page",
    route: "/app/dashboard/finance-dashboard1/inventory-vs-occupancy",
  },
  FINANCE1_ACTIVE_UNIQUE_CLIENTS: {
    value: "finance1_active_unique_clients",
    title: "ACTIVE UNIQUE CLIENTS",
    type: "read",
    access: "page",
    route: "/app/dashboard/finance-dashboard1/active-unique-clients",
  },
  FINANCE1_REAL_ESTATE_OWNED: {
    value: "finance1_real_estate_owned",
    title: "REAL ESTATE OWNED",
    type: "read",
    access: "page",
    route: "/app/dashboard/finance-dashboard1/real-estate-owned",
  },
  FINANCE1_BIZNEST_THREE_YEARS_SNAPSHOT: {
    value: "finance1_biznest_three_years_snapshot",
    title: "BIZNEST 3 YEARS SNAPSHOT",
    type: "read",
    access: "page",
    route: "/app/dashboard/finance-dashboard1/biznest-3-years-snapshot",
  },
  // Finance Dashboard1 widgets (independent from the original dashboard).
  FINANCE1_INCOME_SUMMARY_CARD: {
    value: "finance1_income_summary_card",
    title: "INCOME SUMMARY CARD",
    type: "read",
    access: "widget",
  },
  FINANCE1_EXPENSE_SUMMARY_CARD: {
    value: "finance1_expense_summary_card",
    title: "EXPENSE SUMMARY CARD",
    type: "read",
    access: "widget",
  },
  FINANCE1_PROFIT_LOSS_SUMMARY_CARD: {
    value: "finance1_profit_loss_summary_card",
    title: "PROFIT-LOSS SUMMARY CARD",
    type: "read",
    access: "widget",
  },
  FINANCE1_AVERAGE_UNIQUE_CLIENTS_SUMMARY_CARD: {
    value: "finance1_average_unique_clients_summary_card",
    title: "AVERAGE UNIQUE CLIENTS SUMMARY CARD",
    type: "read",
    access: "widget",
  },
  FINANCE1_TOTAL_INVENTORY_SUMMARY_CARD: {
    value: "finance1_total_inventory_summary_card",
    title: "TOTAL INVENTORY SUMMARY CARD",
    type: "read",
    access: "widget",
  },
  FINANCE1_OCCUPIED_INVENTORY_SUMMARY_CARD: {
    value: "finance1_occupied_inventory_summary_card",
    title: "OCCUPIED INVENTORY SUMMARY CARD",
    type: "read",
    access: "widget",
  },
  FINANCE1_PER_SQ_FT_SUMMARY_CARD: {
    value: "finance1_per_sq_ft_summary_card",
    title: "PER SQ. FT. SUMMARY CARD",
    type: "read",
    access: "widget",
  },
  FINANCE1_ASSET_VALUE_OWNED_SUMMARY_CARD: {
    value: "finance1_asset_value_owned_summary_card",
    title: "ASSET VALUE OWNED SUMMARY CARD",
    type: "read",
    access: "widget",
  },
  FINANCE1_BILLING: {
    value: "finance1_billing_card",
    title: "BILLING",
    type: "read",
  },
  FINANCE1_CASHFLOW: {
    value: "finance1_cashflow_card",
    title: "CASHFLOW",
    type: "read",
  },
  FINANCE1_DATA: {
    value: "finance1_data_card",
    title: "FINANCE DATA",
    type: "read",
  },
  FINANCE1_EXECUTIVE_WISE_DUE_TASKS: {
    value: "finance1_executive_wise_due_tasks_chart",
    title: "EXECUTIVE WISE DUE TASKS",
    type: "read",
  },
  FINANCE1_EXPENSE_DATA_CARD: {
    value: "finance1_expense_data_card",
    title: "FINANCE EXPENSE DATA CARD",
    type: "read",
  },
  FINANCE1_FINANCE: {
    value: "finance1_finance_card",
    title: "FINANCE FINANCE",
    type: "read",
  },
  FINANCE1_INCOME_DATA_CARD: {
    value: "finance1_income_data_card",
    title: "FINANCE INCOME DATA CARD",
    type: "read",
  },
  FINANCE1_CASHFLOW_YEARLY_GRAPH: {
    value: "finance1_cashflow_yearly_graph",
    title: "FINANCE CASHFLOW YEARLY GRAPH",
    type: "read",
  },
  FINANCE1_INCOME_EXPENSE_YEARLY_GRAPH: {
    value: "finance1_income_expense_yearly_graph",
    title: "FINANCE INCOME EXPENSE YEARLY GRAPH",
    type: "read",
  },
  FINANCE1_MIX_BAG: {
    value: "finance1_mix_bag_card",
    title: "FINANCE MIX BAG",
    type: "read",
  },
  FINANCE1_PAYOUTS_MUI_TABLE: {
    value: "finance1_payouts_table",
    title: "FINANCE PAYOUTS TABLE",
    type: "read",
  },
  FINANCE1_PL_DATA_CARD: {
    value: "finance1_pl_data_card",
    title: "FINANCE PL DATA CARD",
    type: "read",
  },
  FINANCE1_RENTAL_PAYMENTS_DONUT: {
    value: "finance1_rental_payments_donut_chart",
    title: "FINANCE RENTAL PAYMENTS DONUT CHART",
    type: "read",
  },
  FINANCE1_SETTINGS: {
    value: "finance1_settings_card",
    title: "FINANCE SETTINGS",
    type: "read",
  },
  FINANCE1_STATUTORY_PAYMENTS_DONUT: {
    value: "finance1_statutory_payments_donut_chart",
    title: "FINANCE STATUTORY PAYMENTS DONUT CHART",
    type: "read",
  },
  SIDEBAR_FINANCE_DASHBOARD1: {
    value: "sidebar_finance_dashboard1",
    title: "FINANCE DASHBOARD1",
    type: "read",
    access: "page",
    route: "/app/dashboard/finance-dashboard1",
  },
  FINANCE1_MUSTARO: {
    value: "finance1_mustaro_dashboard",
    title: "MUSTARO FINANCE DASHBOARD",
    type: "read",
    access: "page",
    route: "/app/dashboard/finance-dashboard1/mustaro",
  },
  FINANCE1_DEMPO: {
    value: "finance1_dempo_dashboard",
    title: "DEMPO FINANCE DASHBOARD",
    type: "read",
    access: "page",
    route: "/app/dashboard/finance-dashboard1/dempo",
  },

  // Finance Module
  FINANCE_CASHFLOW: {
    value: "finance_cashflow_card",
    title: "CASHFLOW",
    type: "read",
  },
  FINANCE_FINANCE: {
    value: "finance_finance_card",
    title: "FINANCE FINANCE",
    type: "read",
  },
  FINANCE_BILLING: {
    value: "finance_billing_card",
    title: "BILLING",
    type: "read",
  },
  FINANCE_MIX_BAG: {
    value: "finance_mix_bag_card",
    title: "FINANCE MIX BAG",
    type: "read",
  },

   FINANCE_REVENUE_MIX_BAG: {
    value: "finance_revenue_mix_bag_card",
    title: "FINANCE REVENUE",
    type: "read",
    route: "/app/dashboard/finance-dashboard/mix-bag/revenue",
  },
  FINANCE_TOTAL_REVENUE: {
    value: "finance_mix_bag_revenue_total_revenue_tab",
    title: "FINANCE TOTAL REVENUE",
    type: "read",
    route: "/app/dashboard/finance-dashboard/mix-bag/revenue/total-revenue",
  },
  FINANCE_COWORKING_REVENUE: {
    value: "finance_mix_bag_revenue_coworking_tab",
    title: "FINANCE COWORKING REVENUE",
    type: "read",
    route: "/app/dashboard/finance-dashboard/mix-bag/revenue/co-working",
  },
  FINANCE_MEETINGS_REVENUE: {
    value: "finance_mix_bag_revenue_meetings_tab",
    title: "FINANCE MEETINGS REVENUE",
    type: "read",
    route: "/app/dashboard/finance-dashboard/mix-bag/revenue/meetings",
  },
  FINANCE_VIRTUAL_OFFICE_REVENUE: {
    value: "finance_mix_bag_revenue_virtual_office_tab",
    title: "FINANCE VIRTUAL OFFICE REVENUE",
    type: "read",
    route: "/app/dashboard/finance-dashboard/mix-bag/revenue/virtual-office",
  },
  FINANCE_CENTRAL_MANAGEMENT_REVENUE: {
    value: "finance_mix_bag_revenue_central_management_tab",
    title: "CENTRAL MANAGEMENT REVENUE",
    type: "read",
    access: "page",
    route: "/app/dashboard/finance-dashboard/mustaro/mix-bag/revenue/compensation",
  },
  FINANCE_WORKATIONS_REVENUE: {
    value: "finance_mix_bag_revenue_workations_tab",
    title: "FINANCE WORKATIONS REVENUE",
    type: "read",
    route: "/app/dashboard/finance-dashboard/mix-bag/revenue/workation",
  },
  FINANCE_ALT_REVENUE: {
    value: "finance_mix_bag_revenue_alt_revenue_tab",
    title: "FINANCE ALT REVENUE",
    type: "read",
    route: "/app/dashboard/finance-dashboard/mix-bag/revenue/alt-revenue",
  },

  FINANCE_DIRECTORS_COMPANY_KYC_MIX_BAG: {
    value: "finance_directors_company_kyc",
    title: "FINANCE DIRECTORS COMPANY KYC",
    type: "read",
    route: "/app/dashboard/finance-dashboard/mix-bag/directors-company-KYC",
  },
  FINANCE_COMPLIANCE_DOCUMENTS_MIX_BAG: {
    value: "finance_compliance_documents",
    title: "FINANCE COMPLIANCE DOCUMENTS",
    type: "read",
    route: "/app/dashboard/finance-dashboard/mix-bag/compliance-documents",
  },
  FINANCE_LANDLORD_AGREEMENTS_MIX_BAG: {
    value: "finance_landlord_agreements",
    title: "FINANCE LANDLORD AGREEMENTS",
    type: "read",
    route: "/app/dashboard/finance-dashboard/mix-bag/landlord-agreements",
  },
  FINANCE_CLIENT_AGREEMENTS_MIX_BAG: {
    value: "finance_client_agreements",
    title: "FINANCE CLIENT AGREEMENTS",
    type: "read",
    route: "/app/dashboard/finance-dashboard/mix-bag/client-agreements",
  },
  FINANCE_MANAGE_MEETINGS_MIX_BAG: {
    value: "finance_manage_meetings",
    title: "FINANCE MANAGE MEETINGS",
    type: "read",
    route: "/app/dashboard/finance-dashboard/mix-bag/manage-meetings",
  },
  FINANCE_DEPARTMENT_WISE_BUDGET_MIX_BAG: {
    value: "finance_department_wise_budget_mix_bag",
    title: "FINANCE DEPARTMENT WISE BUDGET MIX BAG",
    type: "read",
    route: "/app/dashboard/finance-dashboard/mix-bag/department-wise-budget",
  },
  FINANCE_COLLECTION_PAYMENTS_MIX_BAG: {
    value: "finance_collection_payments_mix_bag",
    title: "FINANCE COLLECTION & PAYMENTS MIX BAG",
    type: "read",
    route: "/app/dashboard/finance-dashboard/mix-bag/collection-payments",
  },
  FINANCE_DATA: {
    value: "finance_data_card",
    title: "FINANCE DATA",
    type: "read",
  },
  FINANCE_SETTINGS: {
    value: "finance_settings_card",
    title: "FINANCE SETTINGS",
    type: "read",
  },

  FINANCE_PAYOUTS: {
    value: "finance_payouts_pie_chart",
    title: "FINANCE PAYOUTS PIE CHART",
    type: "read",
  },
  FINANCE_CUSTOMER_COLLECTIONS: {
    value: "finance_customer_collections_pie_chart",
    title: "FINANCE CUSTOMER COLLECTIONS PIE CHART",
    type: "read",
  },
  FINANCE_STATUTORY_PAYMENTS_DONUT: {
    value: "finance_statutory_payments_donut_chart",
    title: "FINANCE STATUTORY PAYMENTS DONUT CHART",
    type: "read",
  },
  FINANCE_RENTAL_PAYMENTS_DONUT: {
    value: "finance_rental_payments_donut_chart",
    title: "FINANCE RENTAL PAYMENTS DONUT CHART",
    type: "read",
  },
  FINANCE_PAYOUTS_MUI_TABLE: {
    value: "finance_payouts_table",
    title: "FINANCE PAYOUTS TABLE",
    type: "read",
  },
  FINANCE_INCOME_EXPENSE_YEARLY_GRAPH: {
    value: "finance_income_expense_yearly_graph",
    title: "FINANCE INCOME EXPENSE YEARLY GRAPH",
    type: "read",
  },
  FINANCE_INCOME_DATA_CARD: {
    value: "finance_income_data_card",
    title: "FINANCE INCOME DATA CARD",
    type: "read",
  },
  FINANCE_EXPENSE_DATA_CARD: {
    value: "finance_expense_data_card",
    title: "FINANCE EXPENSE DATA CARD",
    type: "read",
  },
  FINANCE_PL_DATA_CARD: {
    value: "finance_pl_data_card",
    title: "FINANCE PL DATA CARD",
    type: "read",
  },

  FINANCE_UNIT_WISE_DUE_TASKS: {
    value: "finance_unit_wise_due_tasks_chart",
    title: "UNIT WISE DUE TASKS",
    type: "read",
  },
  FINANCE_EXECUTIVE_WISE_DUE_TASKS: {
    value: "finance_executive_wise_due_tasks_chart",
    title: "EXECUTIVE WISE DUE TASKS",
    type: "read",
  },
  FINANCE_CATEGORY_WISE_TICKETS: {
    value: "finance_category_wise_tickets_chart",
    title: "CATEGORY WISE TICKETS",
    type: "read",
  },
  FINANCE_DUE_TICKETS: {
    value: "finance_due_tickets_chart",
    title: "DUE TICKETS",
    type: "read",
  },

  // Finance Tabs
  FINANCE_CASHFLOW_PROJECTIONS: {
    value: "finance_cashflow_projections_tab",
    title: "CASHFLOW PROJECTIONS",
    type: "read",
    access: "page",
    route: "/app/dashboard/finance-dashboard/cashflow/projections",
  },
  FINANCE_CASHFLOW_HISTORICAL: {
    value: "finance_historical_pnl_tab",
    title: "HISTORICAL PNL",
    type: "read",
    access: "page",
    route: "/app/dashboard/finance-dashboard/cashflow/historical-P&L",
  },

  FINANCE_BUDGET: {
    value: "finance_budget_tab",
    title: "FINANCE BUDGET",
    type: "read",
    access: "page",
    route: "/app/dashboard/finance-dashboard/finance/budget",
  },
  FINANCE_BUDGET_HISTORY: {
    value: "finance_budget_history_tab",
    title: "FINANCE BUDGET HISTORY",
    type: "read",
    access: "page",
    route: "/app/dashboard/finance-dashboard/finance/budget-history",
  },
  FINANCE_REQUEST_BUDGET_BUTTON: {
    value: "finance_request_budget_button",
    title: "FINANCE REQUEST BUDGET BUTTON",
    type: "write",
    access: "button",
    route: "/app/dashboard/finance-dashboard/finance/budget",
  },
  FINANCE_PAYMENT_SCHEDULE: {
    value: "finance_payment_schedule_tab",
    title: "FINANCE PAYMENT SCHEDULE",
    type: "read",
    access: "page",
    route: "/app/dashboard/finance-dashboard/finance/payment-schedule",
  },
  FINANCE_VOUCHER: {
    value: "finance_voucher_tab",
    title: "FINANCE VOUCHER",
    type: "read",
    access: "page",
    route: "/app/dashboard/finance-dashboard/finance/voucher",
  },

  FINANCE_REJECT_VOUCHER: {
    value: "finance_reject_voucher_tab",
    title: "FINANCE REJECT VOUCHER",
    type: "read",
    access: "page",
    route: "/app/dashboard/finance-dashboard/finance/reject-voucher",
  },
  FINANCE_VOUCHER_HISTORY: {
    value: "finance_voucher_history_tab",
    title: "FINANCE VOUCHER HISTORY",
    type: "read",
    access: "page",
    route: "/app/dashboard/finance-dashboard/finance/voucher-history",
  },
  FINANCE_DEPT_WISE_BUDGET: {
    value: "finance_dept_wise_budget_tab",
    title: "DEPT WISE BUDGET",
    type: "read",
    access: "page",
    route: "/app/dashboard/finance-dashboard/finance/dept-wise-budget",
  },
  FINANCE_COLLECTIONS: {
    value: "finance_collections_tab",
    title: "COLLECTIONS",
    type: "read",
    access: "page",
    route: "/app/dashboard/finance-dashboard/finance/collections",
  },
  FINANCE_STATUTORY_PAYMENTS: {
    value: "finance_statutory_payments_tab",
    title: "FINANCE STATUTORY PAYMENTS",
    type: "read",
    access: "page",
    route: "/app/dashboard/finance-dashboard/finance/statutory-payments",
  },
  FINANCE_LANDLORD_PAYMENTS: {
    value: "finance_landlord_payments_tab",
    title: "FINANCE LANDLORD PAYMENTS",
    type: "read",
    access: "page",
    route: "/app/dashboard/finance-dashboard/finance/landlord-payments",
  },
  FINANCE_MEETINGS_EXTERNAL: {
    value: "finance_meetings_external_tab",
    title: "FINANCE MEETINGS EXTERNAL",
    type: "read",
    access: "page",
    route:
      "/app/dashboard/finance-dashboard/mix-bag/manage-meetings/external-meetings",
  },
  FINANCE_MEETINGS_INTERNAL: {
    value: "finance_meetings_internal_tab",
    title: "FINANCE MEETINGS INTERNAL",
    type: "read",
    access: "page",
    route:
      "/app/dashboard/finance-dashboard/mix-bag/manage-meetings/internal-meetings",
  },
  FINANCE_VISITORS_DAY_PASS: {
    value: "finance_visitors_day_pass_tab",
    title: "FINANCE VISITORS DAY PASS",
    type: "read",
    access: "page",
    route: "/app/dashboard/finance-dashboard/mix-bag/manage-meetings/day-pass",
  },

  FINANCE_BILLING_CLIENT_INVOICE: {
    value: "billing_client_invoicing_card",
    title: "BILLING CLIENT INVOICING",
    type: "read",
    access: "page",
    route: "/app/dashboard/finance-dashboard/billing/client-invoicing",
  },
  FINANCE_BILLING_COWORKING_REVENUE_INVOICING: {
    value: "co_working_revenue_invoicing_tab",
    title: "CO-WORKING REVENUE INVOICING",
    type: "read",
    access: "page",
    route:
      "/app/dashboard/finance-dashboard/billing/client-invoicing/co-working-revenue-invoicing",
  },
  FINANCE_BILLING_COWORKING_PAID_UNPAID_GRAPH: {
    value: "finance_billing_coworking_paid_unpaid_graph",
    title: "CO-WORKING INVOICING PAID VS UNPAID GRAPH",
    type: "read",
  },
  FINANCE_BILLING_FLEXIBLE_DESK_PAID_UNPAID_GRAPH: {
    value: "finance_billing_flexible_desk_paid_unpaid_graph",
    title: "FLEXIBLE DESK INVOICING PAID VS UNPAID GRAPH",
    type: "read",
  },
  FINANCE_BILLING_VIRTUAL_OFFICE_PAID_UNPAID_GRAPH: {
    value: "finance_billing_virtual_office_paid_unpaid_graph",
    title: "VIRTUAL OFFICE INVOICING PAID VS UNPAID GRAPH",
    type: "read",
  },
  FINANCE_BILLING_WORKATION_PAID_UNPAID_GRAPH: {
    value: "finance_billing_workation_paid_unpaid_graph",
    title: "WORKATION INVOICING PAID VS UNPAID GRAPH",
    type: "read",
  },
  FINANCE_BILLING_ALTERNATE_PAID_UNPAID_GRAPH: {
    value: "finance_billing_alternate_paid_unpaid_graph",
    title: "ALTERNATE INVOICING PAID VS UNPAID GRAPH",
    type: "read",
  },
  FINANCE_BILLING_CENTRAL_MANAGEMENT_PAID_UNPAID_GRAPH: {
    value: "finance_billing_central_management_paid_unpaid_graph",
    title: "CENTRAL MANAGEMENT INVOICING PAID VS UNPAID GRAPH",
    type: "read",
  },
  FINANCE_BILLING_MEETING_PAID_UNPAID_GRAPH: {
    value: "finance_billing_meeting_paid_unpaid_graph",
    title: "MEETING INVOICING PAID VS UNPAID GRAPH",
    type: "read",
  },
  FINANCE_BILLING_DAY_PASS_PAID_UNPAID_GRAPH: {
    value: "finance_billing_day_pass_paid_unpaid_graph",
    title: "DAY PASS INVOICING PAID VS UNPAID GRAPH",
    type: "read",
  },
  FINANCE_BILLING_MEETING_REVENUE_INVOICING: {
    value: "meeting_revenue_invoicing_tab",
    title: "MEETING REVENUE INVOICING",
    type: "read",
    access: "page",
    route:
      "/app/dashboard/finance-dashboard/billing/client-invoicing/meeting-revenue-invoicing",
  },
  FINANCE_BILLING_VIRTUAL_OFFICE_REVENUE_INVOICING: {
    value: "virtual_office_revenue_invoicing_tab",
    title: "VIRTUAL OFFICE REVENUE INVOICING",
    type: "read",
    access: "page",
    route:
      "/app/dashboard/finance-dashboard/billing/client-invoicing/virtual-office-revenue-invoicing",
  },
  FINANCE_BILLING_CENTRAL_MANAGEMENT_INVOICING: {
    value: "finance_central_management_invoicing_tab",
    title: "CENTRAL MANAGEMENT CLIENT INVOICING",
    type: "read",
    access: "page",
    route: "/app/dashboard/finance-dashboard/mustaro/billing/client-invoicing/compensation",
  },
  FINANCE_BILLING_WORKATION_REVENUE_INVOICING: {
    value: "workation_revenue_invoicing_tab",
    title: "WORKATION REVENUE INVOICING",
    type: "read",
    access: "page",
    route:
      "/app/dashboard/finance-dashboard/billing/client-invoicing/workation-revenue-invoicing",
  },
  FINANCE_BILLING_ALTERNATE_REVENUE_INVOICING: {
    value: "alternate_revenue_invoicing_tab",
    title: "ALTERNATE REVENUE INVOICING",
    type: "read",
    access: "page",
    route:
      "/app/dashboard/finance-dashboard/billing/client-invoicing/alternate-revenue-invoicing",
  },
  FINANCE_BILLING_VOUCHER_REQUEST: {
    value: "billing_voucher_request_card",
    title: "BILLING VOUCHER REQUEST",
    type: "read",
    access: "page",
    route: "/app/dashboard/finance-dashboard/billing/voucher-request",
  },
  FINANCE_BILLING_BUDGET_REQUEST: {
    value: "billing_budget_request_card",
    title: "BILLING BUDGET REQUEST",
    type: "read",
    access: "page",
    route: "/app/dashboard/finance-dashboard/billing/budget-request",
  },
  FINANCE_BILLING_DEPARTMENT_INVOICE: {
    value: "billing_department_invoice_voucher_tab",
    title: "BILLING DEPARTMENT INVOICE VOUCHER",
    type: "read",
    access: "page",
    route:
      "/app/dashboard/finance-dashboard/billing/voucher-request/department-invoice-voucher",
  },
  FINANCE_BILLING_PENDING_APPROVALS: {
    value: "billing_pending_approvals_voucher_tab",
    title: "BILLING PENDING APPROVALS VOUCHER",
    type: "read",
    access: "page",
    route:
      "/app/dashboard/finance-dashboard/billing/voucher-request/pending-approvals-voucher",
  },
  FINANCE_BILLING_REJECT_VOUCHER: {
    value: "billing_reject_voucher_tab",
    title: "BILLING REJECT VOUCHER",
    type: "read",
    access: "page",
    route:
      "/app/dashboard/finance-dashboard/billing/voucher-request/reject-voucher",
  },
  FINANCE_BILLING_VOUCHER_HISTORY: {
    value: "billing_voucher_history_tab",
    title: "BILLING VOUCHER HISTORY",
    type: "read",
    access: "page",
    // route: "/app/dashboard/finance-dashboard/billing/voucher-history",
    route:
      "/app/dashboard/finance-dashboard/billing/voucher-request/voucher-history",
  },

  FINANCE_BILLING_DEPARTMENT_INVOICE_BUDGET: {
    value: "billing_department_invoice_budget_tab",
    title: "BILLING DEPARTMENT INVOICE BUDGET",
    type: "read",
    access: "page",
    route:
      "/app/dashboard/finance-dashboard/billing/budget-request/department-invoice-budget",
  },
  FINANCE_BILLING_PENDING_APPROVALS_BUDGET: {
    value: "billing_pending_approvals_budget_tab",
    title: "BILLING PENDING APPROVALS BUDGET",
    type: "read",
    access: "page",
    route:
      "/app/dashboard/finance-dashboard/billing/budget-request/pending-approvals-budget",
  },
  FINANCE_BILLING_BUDGET_HISTORY: {
    value: "billing_budget_history_tab",
    title: "BILLING BUDGET HISTORY",
    type: "read",
    access: "page",
    route:
      "/app/dashboard/finance-dashboard/billing/budget-request/budget-history",
  },

  FINANCE_DATA_ASSET_LIST: {
    value: "finance_asset_list_tab",
    title: "FINANCE ASSET LIST",
    type: "read",
    access: "page",
    route: "/app/dashboard/finance-dashboard/data/asset-list",
  },
  FINANCE_DATA_MONTHLY_INVOICE_REPORTS: {
    value: "finance_monthly_invoice_reports_tab",
    title: "FINANCE MONTHLY INVOICE REPORTS",
    type: "read",
    access: "page",
    route: "/app/dashboard/finance-dashboard/data/monthly-invoice-reports",
  },
  FINANCE_DATA_MONTHLY_BUDGET_REPORT: {
    value: "finance_data_monthly_budget_report_tab",
    title: "MONTHLY BUDGET REPORT",
    type: "read",
    route: "/app/dashboard/finance-dashboard/data/monthly-budget-report",
  },
  FINANCE_DATA_VENDORS: {
    value: "finance_data_vendors_tab",
    title: "FINANCE DATA VENDORS",
    type: "read",
    access: "page",
    route: "/app/dashboard/finance-dashboard/data/vendor",
  },

  FINANCE_SETTINGS_BULK_UPLOAD: {
    value: "finance_bulk_upload_tab",
    title: "FINANCE BULK UPLOAD",
    type: "read",
    access: "page",
    route: "/app/dashboard/finance-dashboard/settings/bulk-upload",
  },
  FINANCE_SETTINGS_SOPS: {
    value: "finance_sops_tab",
    title: "FINANCE SOPS",
    type: "read",
    access: "page",
    route: "/app/dashboard/finance-dashboard/settings/sops",
  },
  FINANCE_SETTINGS_POLICIES: {
    value: "finance_policies_tab",
    title: "FINANCE POLICIES",
    type: "read",
    access: "page",
    route: "/app/dashboard/finance-dashboard/settings/policies",
  },

  // 🔷 Sales Dashboard

  // Sales Dashboard 1 route access stays in the existing Sales group.
  SALES_DASHBOARD1_ACCESS: {
    value: "sidebar_sales_dashboard1",
    title: "SALES DASHBOARD1",
    type: "read",
    access: "page",
    route: "/app/dashboard/sales-dashboard1",
  },

  // Sales Dashboard 1 summary cards.
  SALES1_ANNUAL_REVENUE_TARGET_CARD: {
    value: "sales1_annual_revenue_target_card",
    title: "ANNUAL REVENUE TARGET CARD",
    type: "read",
    access: "page",
    route: "/app/dashboard/sales-dashboard1/annual-revenue-target",
  },
  SALES1_REVENUE_BOOKED_CARD: {
    value: "sales1_revenue_booked_card",
    title: "REVENUE BOOKED CARD",
    type: "read",
    access: "page",
    route: "/app/dashboard/sales-dashboard1/revenue-booked",
  },
  SALES1_REVENUE_DUE_CARD: {
    value: "sales1_revenue_due_card",
    title: "REVENUE DUE CARD",
    type: "read",
    access: "page",
    route: "/app/dashboard/sales-dashboard1/revenue-due",
  },
  SALES1_AVERAGE_PRICE_CARD: {
    value: "sales1_average_price_card",
    title: "AVERAGE PRICE CARD",
    type: "read",
    access: "page",
    route: "/app/dashboard/sales-dashboard1/average-price",
  },
  SALES1_AVERAGE_UNIQUE_CLIENTS_CARD: {
    value: "sales1_average_unique_clients_card",
    title: "AVERAGE UNIQUE CLIENTS CARD",
    type: "read",
    access: "page",
    route: "/app/dashboard/sales-dashboard1/average-unique-clients",
  },
  SALES1_TOTAL_INVENTORY_CARD: {
    value: "sales1_total_inventory_card",
    title: "TOTAL INVENTORY CARD",
    type: "read",
    access: "page",
    route: "/app/dashboard/sales-dashboard1/total-inventory",
  },
  SALES1_OCCUPIED_INVENTORY_CARD: {
    value: "sales1_occupied_inventory_card",
    title: "OCCUPIED INVENTORY CARD",
    type: "read",
    access: "page",
    route: "/app/dashboard/sales-dashboard1/occupied-inventory",
  },
  SALES1_PER_SQ_FT_CARD: {
    value: "sales1_per_sq_ft_card",
    title: "PER SQ. FT. CARD",
    type: "read",
    access: "page",
    route: "/app/dashboard/sales-dashboard1/per-sq-ft",
  },
  SALES1_OCCUPIED_DESKS_CARD: {
    value: "sales1_occupied_desks_card",
    title: "OCCUPIED DESKS CARD",
    type: "read",
    access: "page",
    route: "/app/dashboard/sales-dashboard1/occupied-desks",
  },
  SALES1_CURRENT_FREE_DESKS_CARD: {
    value: "sales1_current_free_desks_card",
    title: "CURRENT FREE DESKS CARD",
    type: "read",
    access: "page",
    route: "/app/dashboard/sales-dashboard1/current-free-desks",
  },
  SALES1_LEADS_THIS_YEAR_CARD: {
    value: "sales1_leads_this_year_card",
    title: "LEADS THIS YEAR CARD",
    type: "read",
    access: "page",
    route: "/app/dashboard/sales-dashboard1/leads-this-year",
  },
  SALES1_AVERAGE_SHORTFALL_SURPLUS_CARD: {
    value: "sales1_average_shortfall_surplus_card",
    title: "AVERAGE SHORTFALL / SURPLUS CARD",
    type: "read",
    access: "page",
    route: "/app/dashboard/sales-dashboard1/average-shortfall-surplus",
  },
  SALES1_SALES_DEPARTMENT_REVENUES_GRAPH: {
    value: "sales1_sales_department_revenues_graph",
    title: "SALES DEPARTMENT REVENUES GRAPH",
    type: "read",
    access: "page",
    route: "/app/dashboard/sales-dashboard1/sales-department-revenues",
  },
  SALES1_ACTIVE_UNIQUE_CLIENTS_GRAPH: {
    value: "sales1_active_unique_clients_graph",
    title: "ACTIVE UNIQUE CLIENTS GRAPH",
    type: "read",
    access: "page",
    route: "/app/dashboard/sales-dashboard1/active-unique-clients",
  },
  SALES_VERTICAL_VIRTUAL_OFFICE: {
    value: "sales_vertical_virtual_office",
    title: "VIRTUAL OFFICE",
    type: "read",
    access: "page",
    route: "/app/dashboard/sales-dashboard/virtual-office",
  },
  SALES_VERTICAL_VIRTUAL_OFFICE_ANNUAL_REVENUE_TARGET_CARD: {
    value: "sales_vertical_virtual_office_annual_revenue_target_card",
    title: "VIRTUAL OFFICE ANNUAL REVENUE TARGET CARD",
    type: "read",
    access: "page",
    route: "/app/dashboard/sales-dashboard/virtual-office",
  },
  SALES_VERTICAL_VIRTUAL_OFFICE_REVENUE_BOOKED_CARD: {
    value: "sales_vertical_virtual_office_revenue_booked_card",
    title: "VIRTUAL OFFICE REVENUE BOOKED CARD",
    type: "read",
    access: "page",
    route: "/app/dashboard/sales-dashboard/virtual-office",
  },
  SALES_VERTICAL_VIRTUAL_OFFICE_REVENUE_DUE_CARD: {
    value: "sales_vertical_virtual_office_revenue_due_card",
    title: "VIRTUAL OFFICE REVENUE DUE CARD",
    type: "read",
    access: "page",
    route: "/app/dashboard/sales-dashboard/virtual-office",
  },
  SALES_VERTICAL_VIRTUAL_OFFICE_AVERAGE_VO_PRICE_CARD: {
    value: "sales_vertical_virtual_office_average_vo_price_card",
    title: "VIRTUAL OFFICE AVERAGE VO PRICE CARD",
    type: "read",
    access: "page",
    route: "/app/dashboard/sales-dashboard/virtual-office",
  },
  SALES_VERTICAL_VIRTUAL_OFFICE_ACTIVE_UNIQUE_CUSTOMERS_CARD: {
    value: "sales_vertical_virtual_office_active_unique_customers_card",
    title: "VIRTUAL OFFICE ACTIVE UNIQUE CUSTOMERS CARD",
    type: "read",
    access: "page",
    route: "/app/dashboard/sales-dashboard/virtual-office",
  },
  SALES_VERTICAL_VIRTUAL_OFFICE_PIPELINE_RENEWAL_CARD: {
    value: "sales_vertical_virtual_office_pipeline_renewal_card",
    title: "VIRTUAL OFFICE PIPELINE RENEWAL CARD",
    type: "read",
    access: "page",
    route: "/app/dashboard/sales-dashboard/virtual-office",
  },
  SALES_VERTICAL_VIRTUAL_OFFICE_DEAD_UNIQUE_CLIENTS_CARD: {
    value: "sales_vertical_virtual_office_dead_unique_clients_card",
    title: "VIRTUAL OFFICE DEAD UNIQUE CLIENTS CARD",
    type: "read",
    access: "page",
    route: "/app/dashboard/sales-dashboard/virtual-office",
  },
  SALES_VERTICAL_VIRTUAL_OFFICE_AVERAGE_SHORTFALL_SURPLUS_CARD: {
    value: "sales_vertical_virtual_office_average_shortfall_surplus_card",
    title: "VIRTUAL OFFICE AVERAGE SHORTFALL / SURPLUS CARD",
    type: "read",
    access: "page",
    route: "/app/dashboard/sales-dashboard/virtual-office",
  },
  SALES_VERTICAL_VIRTUAL_OFFICE_REVENUES_GRAPH: {
    value: "sales_vertical_virtual_office_revenues_graph",
    title: "VIRTUAL OFFICE REVENUES GRAPH",
    type: "read",
    access: "page",
    route:
      "/app/dashboard/sales-dashboard/virtual-office/revenues",
  },
  SALES_VERTICAL_VIRTUAL_OFFICE_INDIA_WISE_OCCUPANCY: {
    value: "sales_vertical_virtual_office_india_wise_occupancy",
    title: "VIRTUAL OFFICE INDIA-WISE OCCUPANCY",
    type: "read",
    access: "page",
    route:
      "/app/dashboard/sales-dashboard/virtual-office/india-wise-occupancy",
  },
  SALES_VERTICAL_VIRTUAL_OFFICE_SECTOR_WISE_OCCUPANCY: {
    value: "sales_vertical_virtual_office_sector_wise_occupancy",
    title: "VIRTUAL OFFICE SECTOR-WISE OCCUPANCY",
    type: "read",
    access: "page",
    route:
      "/app/dashboard/sales-dashboard/virtual-office/sector-wise-occupancy",
  },
  SALES_VERTICAL_VIRTUAL_OFFICE_SOURCING_CHANNELS: {
    value: "sales_vertical_virtual_office_sourcing_channels",
    title: "VIRTUAL OFFICE SOURCING CHANNELS",
    type: "read",
    access: "page",
    route:
      "/app/dashboard/sales-dashboard/virtual-office/sourcing-channels",
  },
  SALES_VERTICAL_VIRTUAL_OFFICE_DIRECT_VS_PAID: {
    value: "sales_vertical_virtual_office_direct_vs_paid",
    title: "VIRTUAL OFFICE DIRECT VS PAID",
    type: "read",
    access: "page",
    route:
      "/app/dashboard/sales-dashboard/virtual-office/direct-vs-paid",
  },
  SALES_VERTICAL_VIRTUAL_OFFICE_UNIQUE_CLIENT_COUNT_GRAPH: {
    value: "sales_vertical_virtual_office_unique_client_count_graph",
    title: "VIRTUAL OFFICE UNIQUE CLIENT COUNT GRAPH",
    type: "read",
    access: "page",
    route:
      "/app/dashboard/sales-dashboard/virtual-office/unique-client-count",
  },
  SALES_VERTICAL_VIRTUAL_OFFICE_PIPELINE_RENEWAL_TABLE: {
    value: "sales_vertical_virtual_office_pipeline_renewal_table",
    title: "VIRTUAL OFFICE PIPELINE RENEWAL TABLE",
    type: "read",
    access: "page",
    route:
      "/app/dashboard/sales-dashboard/virtual-office/pipeline-renewal",
  },
  SALES_VERTICAL_VIRTUAL_OFFICE_ADD_CLIENT_CARD: {
    value: "sales_vertical_virtual_office_add_client_card",
    title: "VIRTUAL OFFICE ADD CLIENT CARD",
    type: "read",
    access: "page",
    route:
      "/app/dashboard/sales-dashboard/virtual-office/client-onboarding",
  },
  SALES_VERTICAL_VIRTUAL_OFFICE_CLIENT_DETAILS_CARD: {
    value: "sales_vertical_virtual_office_client_details_card",
    title: "VIRTUAL OFFICE CLIENT DETAILS CARD",
    type: "read",
    access: "page",
    route:
      "/app/dashboard/sales-dashboard/virtual-office/client-details",
  },
  SALES_VERTICAL_VIRTUAL_OFFICE_MIX_BAG_CARD: {
    value: "sales_vertical_virtual_office_mix_bag_card",
    title: "VIRTUAL OFFICE MIX BAG CARD",
    type: "read",
    access: "page",
    route:
      "/app/dashboard/sales-dashboard/virtual-office/mix-bag",
  },
  SALES_VERTICAL_VIRTUAL_OFFICE_DATA_CARD: {
    value: "sales_vertical_virtual_office_data_card",
    title: "VIRTUAL OFFICE DATA CARD",
    type: "read",
    access: "page",
    route: "/app/dashboard/sales-dashboard/virtual-office/data",
  },
  SALES_VERTICAL_COWORKING: {
    value: "sales_vertical_coworking",
    title: "CO-WORKING",
    type: "read",
    access: "page",
    route: "/app/dashboard/sales-dashboard/co-working",
  },
  SALES_VERTICAL_COWORKING_ADD_CLIENT_CARD: {
    value: "sales_vertical_coworking_add_client_card",
    title: "CO-WORKING ADD CLIENT CARD",
    type: "read",
    access: "page",
    route: "/app/dashboard/sales-dashboard/co-working/client-onboarding",
  },
  SALES_VERTICAL_COWORKING_OVERALL_SUMMARY_CARD: {
    value: "sales_vertical_coworking_overall_summary_card",
    title: "CO-WORKING OVERALL SUMMARY CARD",
    type: "read",
    access: "page",
    route: "/app/dashboard/sales-dashboard/co-working/client-details",
  },
  SALES_VERTICAL_COWORKING_MIX_BAG_CARD: {
    value: "sales_vertical_coworking_mix_bag_card",
    title: "CO-WORKING MIX-BAG CARD",
    type: "read",
    access: "page",
    route: "/app/dashboard/sales-dashboard/co-working/mix-bag",
  },
  SALES_VERTICAL_COWORKING_DATA_CARD: {
    value: "sales_vertical_coworking_data_card",
    title: "CO-WORKING DATA CARD",
    type: "read",
    access: "page",
    route: "/app/dashboard/sales-dashboard/co-working/data",
  },
  SALES_VERTICAL_COWORKING_ANNUAL_REVENUE_TARGET_CARD: {
    value: "sales_vertical_coworking_annual_revenue_target_card",
    title: "CO-WORKING ANNUAL REVENUE TARGET CARD",
    type: "read",
    access: "page",
    route: "/app/dashboard/sales-dashboard/revenue/co-working",
  },
  SALES_VERTICAL_COWORKING_REVENUE_BOOKED_CARD: {
    value: "sales_vertical_coworking_revenue_booked_card",
    title: "CO-WORKING REVENUE BOOKED CARD",
    type: "read",
    access: "page",
    route: "/app/dashboard/sales-dashboard/revenue/co-working",
  },
  SALES_VERTICAL_COWORKING_REVENUE_DUE_CARD: {
    value: "sales_vertical_coworking_revenue_due_card",
    title: "CO-WORKING REVENUE DUE CARD",
    type: "read",
    access: "page",
    route: "/app/dashboard/sales-dashboard/revenue/co-working",
  },
  SALES_VERTICAL_COWORKING_AVERAGE_PRICE_CARD: {
    value: "sales_vertical_coworking_average_price_card",
    title: "CO-WORKING AVERAGE PRICE CARD",
    type: "read",
    access: "page",
    route: "/app/dashboard/sales-dashboard/revenue/co-working",
  },
  SALES_VERTICAL_COWORKING_ACTIVE_UNIQUE_CUSTOMERS_CARD: {
    value: "sales_vertical_coworking_active_unique_customers_card",
    title: "CO-WORKING ACTIVE UNIQUE CUSTOMERS CARD",
    type: "read",
    access: "page",
    route: "/app/dashboard/sales-dashboard/mix-bag/clients/co-working",
  },
  SALES_VERTICAL_COWORKING_PIPELINE_RENEWAL_CARD: {
    value: "sales_vertical_coworking_pipeline_renewal_card",
    title: "CO-WORKING PIPELINE RENEWAL CARD",
    type: "read",
    access: "page",
    route: "/app/dashboard/sales-dashboard/mix-bag/clients/co-working",
  },
  SALES_VERTICAL_COWORKING_DEAD_UNIQUE_CLIENTS_CARD: {
    value: "sales_vertical_coworking_dead_unique_clients_card",
    title: "CO-WORKING DEAD UNIQUE CLIENTS CARD",
    type: "read",
    access: "page",
    route: "/app/dashboard/sales-dashboard/mix-bag/clients/co-working",
  },
  SALES_VERTICAL_COWORKING_AVERAGE_SHORTFALL_SURPLUS_CARD: {
    value: "sales_vertical_coworking_average_shortfall_surplus_card",
    title: "CO-WORKING AVERAGE SHORTFALL / SURPLUS CARD",
    type: "read",
    access: "page",
    route: "/app/dashboard/sales-dashboard/revenue/co-working",
  },
  SALES_VERTICAL_COWORKING_REVENUES_GRAPH: {
    value: "sales_vertical_coworking_revenues_graph",
    title: "CO-WORKING REVENUES GRAPH",
    type: "read",
    access: "page",
    route: "/app/dashboard/sales-dashboard/co-working/revenues",
  },
  SALES_VERTICAL_COWORKING_UNIQUE_CLIENT_COUNT_GRAPH: {
    value: "sales_vertical_coworking_unique_client_count_graph",
    title: "CO-WORKING UNIQUE CLIENT COUNT GRAPH",
    type: "read",
    access: "page",
    route: "/app/dashboard/sales-dashboard/co-working/unique-client-count",
  },
  SALES_VERTICAL_COWORKING_SECTOR_WISE_OCCUPANCY_GRAPH: {
    value: "sales_vertical_coworking_sector_wise_occupancy_chart",
    title: "CO-WORKING SECTOR WISE BOOKINGS CHART",
    type: "read",
    access: "page",
    route: "/app/dashboard/sales-dashboard/co-working/sector-wise-occupancy",
  },
  SALES_VERTICAL_COWORKING_DESK_WISE_OCCUPANCY_GRAPH: {
    value: "sales_vertical_coworking_desk_wise_occupancy_chart",
    title: "CO-WORKING DESK WISE BOOKINGS CHART",
    type: "read",
    access: "page",
    route: "/app/dashboard/sales-dashboard/co-working/desk-wise-occupancy",
  },
  SALES_VERTICAL_COWORKING_ACTIVE_VS_INACTIVE_CLIENT_CHART: {
    value: "sales_vertical_coworking_active_vs_inactive_client_chart",
    title: "CO-WORKING ACTIVE VS INACTIVE CLIENT CHART",
    type: "read",
    access: "page",
    route: "/app/dashboard/sales-dashboard/co-working/active-vs-inactive-client",
  },
  SALES_VERTICAL_COWORKING_CLIENT_TYPE_CHART: {
    value: "sales_vertical_coworking_client_type_chart",
    title: "CO-WORKING CLIENT TYPE CHART",
    type: "read",
    access: "page",
    route: "/app/dashboard/sales-dashboard/co-working/client-type",
  },
  SALES_VERTICAL_COWORKING_PIPELINE_RENEWAL_TABLE: {
    value: "sales_vertical_coworking_pipeline_renewal_table",
    title: "CO-WORKING PIPELINE RENEWAL TABLE",
    type: "read",
    access: "page",
    route: "/app/dashboard/sales-dashboard/co-working/pipeline-renewal",
  },
  SALES_VERTICAL_MEETING_ROOM: {
    value: "sales_vertical_meeting_room",
    title: "MEETING ROOM",
    type: "read",
    access: "page",
    route: "/app/dashboard/sales-dashboard/meeting-room",
  },
  SALES_VERTICAL_DAY_PASS: {
    value: "sales_vertical_day_pass",
    title: "DAY PASS",
    type: "read",
    access: "page",
    route: "/app/dashboard/sales-dashboard/day-pass",
  },
  SALES_VERTICAL_DAY_PASS_ANNUAL_REVENUE_TARGET_CARD: {
    value: "sales_vertical_day_pass_annual_revenue_target_card",
    title: "DAY PASS ANNUAL REVENUE TARGET CARD",
    type: "read",
    access: "page",
    route:
      "/app/dashboard/sales-dashboard/day-pass/annual-revenue-target",
  },
  SALES_VERTICAL_DAY_PASS_REVENUES_BOOKED_CARD: {
    value: "sales_vertical_day_pass_revenues_booked_card",
    title: "DAY PASS REVENUES BOOKED CARD",
    type: "read",
    access: "page",
    route: "/app/dashboard/sales-dashboard/day-pass/revenues-booked",
  },
  SALES_VERTICAL_DAY_PASS_REVENUE_DUE_CARD: {
    value: "sales_vertical_day_pass_revenue_due_card",
    title: "DAY PASS REVENUE DUE CARD",
    type: "read",
    access: "page",
    route: "/app/dashboard/sales-dashboard/day-pass/revenue-due",
  },
  SALES_VERTICAL_DAY_PASS_AVERAGE_PRICE_CARD: {
    value: "sales_vertical_day_pass_average_price_card",
    title: "DAY PASS AVERAGE PRICE CARD",
    type: "read",
    access: "page",
    route: "/app/dashboard/sales-dashboard/day-pass/average-day-pass-price",
  },
  SALES_VERTICAL_DAY_PASS_ACTIVE_UNIQUE_CLIENT_CARD: {
    value: "sales_vertical_day_pass_active_unique_client_card",
    title: "DAY PASS ACTIVE UNIQUE CLIENT CARD",
    type: "read",
    access: "page",
    route: "/app/dashboard/sales-dashboard/day-pass/active-unique-client",
  },
  SALES_VERTICAL_DAY_PASS_OVERALL_BOOKINGS_CARD: {
    value: "sales_vertical_day_pass_overall_bookings_card",
    title: "DAY PASS OVERALL BOOKINGS CARD",
    type: "read",
    access: "page",
    route: "/app/dashboard/sales-dashboard/day-pass/overall-bookings",
  },
  SALES_VERTICAL_DAY_PASS_MTD_BOOKINGS_CARD: {
    value: "sales_vertical_day_pass_mtd_bookings_card",
    title: "DAY PASS BOOKINGS CARD",
    type: "read",
    access: "page",
    route: "/app/dashboard/sales-dashboard/day-pass/day-pass-bookings",
  },
  SALES_VERTICAL_DAY_PASS_AVERAGE_MONTHLY_SURPLUS_CARD: {
    value: "sales_vertical_day_pass_average_monthly_surplus_card",
    title: "DAY PASS AVERAGE MONTHLY SURPLUS CARD",
    type: "read",
    access: "page",
    route: "/app/dashboard/sales-dashboard/day-pass/average-monthly-surplus",
  },
  SALES_VERTICAL_DAY_PASS_REVENUES_GRAPH: {
    value: "sales_vertical_day_pass_revenues_graph",
    title: "DAY PASS REVENUES GRAPH",
    type: "read",
    access: "page",
    route: "/app/dashboard/sales-dashboard/day-pass/revenues",
  },
  SALES_VERTICAL_DAY_PASS_UNIQUE_CLIENT_COUNT_GRAPH: {
    value: "sales_vertical_day_pass_unique_client_count_graph",
    title: "DAY PASS UNIQUE CLIENT COUNT GRAPH",
    type: "read",
    access: "page",
    route: "/app/dashboard/sales-dashboard/day-pass/unique-client-count",
  },
  SALES_VERTICAL_DAY_PASS_BOOKING_BREAKDOWN_GRAPH: {
    value: "sales_vertical_day_pass_booking_breakdown_graph",
    title: "DAY PASS BOOKING BREAKDOWN GRAPH",
    type: "read",
    access: "page",
    route: "/app/dashboard/sales-dashboard/day-pass/booking-breakdown",
  },
  SALES_VERTICAL_DAY_PASS_PAID_VS_UNPAID_CLIENTS_GRAPH: {
    value: "sales_vertical_day_pass_paid_vs_unpaid_clients_graph",
    title: "DAY PASS PAID VS UNPAID CLIENTS GRAPH",
    type: "read",
    access: "page",
    route:
      "/app/dashboard/sales-dashboard/day-pass/paid-vs-unpaid-clients",
  },
  SALES_VERTICAL_DAY_PASS_CLIENT_DETAILS_TODAY_TABLE: {
    value: "sales_vertical_day_pass_client_details_today_table",
    title: "DAY PASS CLIENT DETAILS TODAY TABLE",
    type: "read",
    access: "page",
    route: "/app/dashboard/sales-dashboard/day-pass/client-details-today",
  },
  SALES_VERTICAL_DAY_PASS_ADD_CLIENT_MENU: {
    value: "sales_vertical_day_pass_add_client_menu",
    title: "DAY PASS ADD CLIENT",
    type: "read",
    access: "page",
    route: "/app/dashboard/sales-dashboard/day-pass/add-client",
  },
  SALES_VERTICAL_DAY_PASS_MANAGE_DAY_PASS_MENU: {
    value: "sales_vertical_day_pass_manage_day_pass_menu",
    title: "DAY PASS MANAGE DAY PASS",
    type: "read",
    access: "page",
    route: "/app/dashboard/sales-dashboard/day-pass/manage-day-pass",
  },
  SALES_VERTICAL_DAY_PASS_MIX_BAG_MENU: {
    value: "sales_vertical_day_pass_mix_bag_menu",
    title: "DAY PASS MIX BAG",
    type: "read",
    access: "page",
    route: "/app/dashboard/sales-dashboard/day-pass/mix-bag",
  },
  SALES_VERTICAL_DAY_PASS_REPORTS_MENU: {
    value: "sales_vertical_day_pass_reports_menu",
    title: "DAY PASS REPORTS",
    type: "read",
    access: "page",
    route: "/app/dashboard/sales-dashboard/day-pass/reports",
  },
  SALES_VERTICAL_MEETING_ROOM_ANNUAL_REVENUE_TARGET_CARD: {
    value: "sales_vertical_meeting_room_annual_revenue_target_card",
    title: "MEETING ROOM ANNUAL REVENUE TARGET CARD",
    type: "read",
    access: "page",
    route: "/app/dashboard/sales-dashboard/meeting-room",
  },
  SALES_VERTICAL_MEETING_ROOM_REVENUES_BOOKED_CARD: {
    value: "sales_vertical_meeting_room_revenues_booked_card",
    title: "MEETING ROOM REVENUES BOOKED CARD",
    type: "read",
    access: "page",
    route: "/app/dashboard/sales-dashboard/meeting-room",
  },
  SALES_VERTICAL_MEETING_ROOM_REVENUE_DUE_CARD: {
    value: "sales_vertical_meeting_room_revenue_due_card",
    title: "MEETING ROOM REVENUE DUE CARD",
    type: "read",
    access: "page",
    route: "/app/dashboard/sales-dashboard/meeting-room",
  },
  SALES_VERTICAL_MEETING_ROOM_AVERAGE_PRICE_CARD: {
    value: "sales_vertical_meeting_room_average_price_card",
    title: "MEETING ROOM AVERAGE PRICE CARD",
    type: "read",
    access: "page",
    route: "/app/dashboard/sales-dashboard/meeting-room",
  },
  SALES_VERTICAL_MEETING_ROOM_ACTIVE_UNIQUE_CLIENT_CARD: {
    value: "sales_vertical_meeting_room_active_unique_client_card",
    title: "MEETING ROOM ACTIVE UNIQUE CLIENT CARD",
    type: "read",
    access: "page",
    route: "/app/dashboard/sales-dashboard/meeting-room",
  },
  SALES_VERTICAL_MEETING_ROOM_TOTAL_BOOKINGS_CARD: {
    value: "sales_vertical_meeting_room_total_bookings_card",
    title: "MEETING ROOM TOTAL BOOKINGS CARD",
    type: "read",
    access: "page",
    route: "/app/dashboard/sales-dashboard/meeting-room",
  },
  SALES_VERTICAL_MEETING_ROOM_NO_OF_MEETING_ROOMS_CARD: {
    value: "sales_vertical_meeting_room_no_of_meeting_rooms_card",
    title: "MEETING ROOM TOTAL MEETING ROOM CARD",
    type: "read",
    access: "page",
    route: "/app/dashboard/sales-dashboard/meeting-room/calendar",
  },
  SALES_VERTICAL_MEETING_ROOM_TOTAL_HOURS_BOOKED_CARD: {
    value: "sales_vertical_meeting_room_total_hours_booked_card",
    title: "MEETING ROOM TOTAL HOURS BOOKED CARD",
    type: "read",
    access: "page",
    route: "/app/dashboard/sales-dashboard/meeting-room/reports",
  },
  SALES_VERTICAL_MEETING_ROOM_TOTAL_HOURS_CANCELLED_CARD: {
    value: "sales_vertical_meeting_room_total_hours_cancelled_card",
    title: "MEETING ROOM TOTAL HOURS CANCELLED CARD",
    type: "read",
    access: "page",
    route: "/app/dashboard/sales-dashboard/meeting-room/reports",
  },
  SALES_VERTICAL_MEETING_ROOM_OCCUPANCY_PERCENT_CARD: {
    value: "sales_vertical_meeting_room_occupancy_percent_card",
    title: "MEETING ROOM OCCUPANCY PERCENT CARD",
    type: "read",
    access: "page",
    route: "/app/dashboard/sales-dashboard/meeting-room/average-occupancy",
  },
  SALES_VERTICAL_MEETING_ROOM_AVERAGE_UTILISATION_CARD: {
    value: "sales_vertical_meeting_room_average_utilisation_card",
    title: "MEETING ROOM AVERAGE UTILISATION CARD",
    type: "read",
    access: "page",
    route: "/app/dashboard/sales-dashboard/meeting-room",
  },
  SALES_VERTICAL_MEETING_ROOM_AVERAGE_SHORTFALL_SURPLUS_CARD: {
    value: "sales_vertical_meeting_room_average_shortfall_surplus_card",
    title: "MEETING ROOM AVERAGE SHORTFALL / SURPLUS CARD",
    type: "read",
    access: "page",
    route: "/app/dashboard/sales-dashboard/meeting-room",
  },
  SALES_VERTICAL_MEETING_ROOM_REVENUES_GRAPH: {
    value: "sales_vertical_meeting_room_revenues_graph",
    title: "MEETING ROOM REVENUES GRAPH",
    type: "read",
    access: "page",
    route: "/app/dashboard/sales-dashboard/meeting-room/revenues",
  },
  SALES_VERTICAL_MEETING_ROOM_UNIQUE_CLIENT_COUNT_GRAPH: {
    value: "sales_vertical_meeting_room_unique_client_count_graph",
    title: "MEETING ROOM UNIQUE CLIENT COUNT GRAPH",
    type: "read",
    access: "page",
    route: "/app/dashboard/sales-dashboard/meeting-room/unique-client-count",
  },
  SALES_VERTICAL_MEETING_ROOM_INTERNAL_COMMITMENT_UTILIZATION_GRAPH: {
    value: "sales_vertical_meeting_room_internal_commitment_utilization_graph",
    title: "MEETING ROOM INTERNAL COMMITMENT UTILIZATION GRAPH",
    type: "read",
    access: "page",
    route: "/app/dashboard/sales-dashboard/meeting-room/monthly-clients",
  },
  SALES_VERTICAL_MEETING_ROOM_INTERNAL_EXTERNAL_BOOKINGS_GRAPH: {
    value: "sales_vertical_meeting_room_internal_external_bookings_graph",
    title: "MEETING ROOM INTERNAL & EXTERNAL CLIENT BOOKINGS GRAPH",
    type: "read",
    access: "page",
    route:
      "/app/dashboard/sales-dashboard/meeting-room/internal-external-bookings",
  },
  SALES_VERTICAL_MEETING_ROOM_BOOKED_HOURS_CANCELLED_GRAPH: {
    value: "sales_vertical_meeting_room_booked_hours_cancelled_graph",
    title: "MEETING ROOM BOOKED HOURS VS CANCELLED GRAPH",
    type: "read",
    access: "page",
    route:
      "/app/dashboard/sales-dashboard/meeting-room/booked-hours-cancelled",
  },
  SALES_VERTICAL_MEETING_ROOM_MEETING_DURATION_BREAKDOWN_GRAPH: {
    value: "sales_vertical_meeting_room_meeting_duration_breakdown_graph",
    title: "MEETING ROOM DURATION BREAKDOWN GRAPH",
    type: "read",
    access: "page",
    route:
      "/app/dashboard/sales-dashboard/meeting-room/meeting-duration-breakdown",
  },
  SALES_VERTICAL_MEETING_ROOM_EXTERNAL_GUESTS_GRAPH: {
    value: "sales_vertical_meeting_room_external_guests_graph",
    title: "MEETING ROOM EXTERNAL GUESTS GRAPH",
    type: "read",
    access: "page",
    route: "/app/dashboard/sales-dashboard/meeting-room/external-guests",
  },
  SALES_VERTICAL_MEETING_ROOM_AVERAGE_OCCUPANCY_GRAPH: {
    value: "sales_vertical_meeting_room_average_occupancy_graph",
    title: "MEETING ROOM AVERAGE OCCUPANCY GRAPH",
    type: "read",
    access: "page",
    route: "/app/dashboard/sales-dashboard/meeting-room/average-occupancy",
  },
  SALES_VERTICAL_MEETING_ROOM_AVAILABILITY_STATUS_GRAPH: {
    value: "sales_vertical_meeting_room_availability_status_graph",
    title: "MEETING ROOM AVAILABILITY STATUS GRAPH",
    type: "read",
    access: "page",
    route: "/app/dashboard/sales-dashboard/meeting-room/availability-status",
  },
  SALES_VERTICAL_MEETING_ROOM_BUSY_TIME_WEEK_GRAPH: {
    value: "sales_vertical_meeting_room_busy_time_week_graph",
    title: "MEETING ROOM BUSY TIME DURING THE WEEK GRAPH",
    type: "read",
    access: "page",
    route: "/app/dashboard/sales-dashboard/meeting-room/busy-time-week",
  },
  SALES_VERTICAL_MEETING_ROOM_ONGOING_UPCOMING_TABLE: {
    value: "sales_vertical_meeting_room_ongoing_upcoming_table",
    title: "MEETING ROOM ONGOING & UPCOMING INTERNAL & EXTERNAL TABLE",
    type: "read",
    access: "page",
    route:
      "/app/dashboard/sales-dashboard/meeting-room/ongoing-upcoming-meetings",
  },
  SALES_VERTICAL_MEETING_ROOM_BOOK_CARD: {
    value: "sales_vertical_meeting_room_book_card",
    title: "MEETING ROOM BOOK A MEETING ROOM CARD",
    type: "read",
    access: "page",
    route: "/app/dashboard/sales-dashboard/meeting-room/book-meeting",
  },
  SALES_VERTICAL_MEETING_ROOM_MANAGE_BOOKINGS_CARD: {
    value: "sales_vertical_meeting_room_manage_bookings_card",
    title: "MEETING ROOM MANAGE BOOKINGS CARD",
    type: "read",
    access: "page",
    route: "/app/dashboard/sales-dashboard/meeting-room/manage-bookings",
  },
  SALES_VERTICAL_MEETING_ROOM_CALENDAR_CARD: {
    value: "sales_vertical_meeting_room_calendar_card",
    title: "MEETING ROOM CALENDAR CARD",
    type: "read",
    access: "page",
    route: "/app/dashboard/sales-dashboard/meeting-room/calendar",
  },
  SALES_VERTICAL_MEETING_ROOM_MIX_BAG_CARD: {
    value: "sales_vertical_meeting_room_mix_bag_card",
    title: "MEETING ROOM MIX BAG CARD",
    type: "read",
    access: "page",
    route: "/app/dashboard/sales-dashboard/meeting-room/mix-bag",
  },
  SALES_VERTICAL_MEETING_ROOM_DATA_CARD: {
    value: "sales_vertical_meeting_room_data_card",
    title: "MEETING ROOM DATA CARD",
    type: "read",
    access: "page",
    route: "/app/dashboard/sales-dashboard/meeting-room/data",
  },
  SALES_VERTICAL_MEETING_ROOM_REPORTS_CARD: {
    value: "sales_vertical_meeting_room_reports_card",
    title: "MEETING ROOM REPORTS CARD",
    type: "read",
    access: "page",
    route: "/app/dashboard/sales-dashboard/meeting-room/reports",
  },
  SALES_VERTICAL_WORKATION: {
    value: "sales_vertical_workation",
    title: "WORKATION",
    type: "read",
    access: "page",
    route: "/app/dashboard/sales-dashboard/workation",
  },
  SALES_VERTICAL_WORKATION_MIX_BAG_CARD: {
    value: "sales_vertical_workation_mix_bag_card",
    title: "WORKATION MIX BAG CARD",
    type: "read",
    access: "page",
    route: "/app/dashboard/sales-dashboard/workation/mix-bag",
  },
  SALES_VERTICAL_WORKATION_ONBOARD_CUSTOMERS_CARD: {
    value: "sales_vertical_workation_onboard_customers_card",
    title: "WORKATION ONBOARD NEW CUSTOMERS CARD",
    type: "read",
    access: "page",
    route: "/app/dashboard/sales-dashboard/workation/onboard-new-customers",
  },
  SALES_VERTICAL_WORKATION_OVERALL_SUMMARY_CARD: {
    value: "sales_vertical_workation_overall_summary_card",
    title: "WORKATION OVERALL SUMMARY CARD",
    type: "read",
    access: "page",
    route: "/app/dashboard/sales-dashboard/workation/overall-summary",
  },
  SALES_VERTICAL_WORKATION_DATA_CARD: {
    value: "sales_vertical_workation_data_card",
    title: "WORKATION DATA CARD",
    type: "read",
    access: "page",
    route: "/app/dashboard/sales-dashboard/workation/data",
  },
  SALES_VERTICAL_WORKATION_ANNUAL_REVENUE_TARGET_CARD: {
    value: "sales_vertical_workation_annual_revenue_target_card",
    title: "WORKATION ANNUAL REVENUE TARGET CARD",
    type: "read",
    access: "page",
    route:
      "/app/dashboard/sales-dashboard/workation/annual-revenue-target",
  },
  SALES_VERTICAL_WORKATION_REVENUE_BOOKED_CARD: {
    value: "sales_vertical_workation_revenue_booked_card",
    title: "WORKATION REVENUE BOOKED CARD",
    type: "read",
    access: "page",
    route: "/app/dashboard/sales-dashboard/workation/revenue-booked",
  },
  SALES_VERTICAL_WORKATION_REVENUE_DUE_CARD: {
    value: "sales_vertical_workation_revenue_due_card",
    title: "WORKATION REVENUE DUE CARD",
    type: "read",
    access: "page",
    route: "/app/dashboard/sales-dashboard/workation/revenue-due",
  },
  SALES_VERTICAL_WORKATION_AVERAGE_PRICE_CARD: {
    value: "sales_vertical_workation_average_price_card",
    title: "WORKATION AVERAGE PRICE CARD",
    type: "read",
    access: "page",
    route: "/app/dashboard/sales-dashboard/workation/average-price",
  },
  SALES_VERTICAL_WORKATION_ACTIVE_UNIQUE_CUSTOMERS_CARD: {
    value: "sales_vertical_workation_active_unique_customers_card",
    title: "WORKATION ACTIVE UNIQUE CUSTOMERS CARD",
    type: "read",
    access: "page",
    route:
      "/app/dashboard/sales-dashboard/workation/active-unique-customers",
  },
  SALES_VERTICAL_WORKATION_REPEAT_CLIENT_CARD: {
    value: "sales_vertical_workation_repeat_client_card",
    title: "WORKATION REPEAT CLIENT CARD",
    type: "read",
    access: "page",
    route: "/app/dashboard/sales-dashboard/workation/repeat-client",
  },
  SALES_VERTICAL_WORKATION_DEAD_UNIQUE_CLIENTS_CARD: {
    value: "sales_vertical_workation_dead_unique_clients_card",
    title: "WORKATION DEAD UNIQUE CLIENTS CARD",
    type: "read",
    access: "page",
    route: "/app/dashboard/sales-dashboard/workation/dead-unique-clients",
  },
  SALES_VERTICAL_WORKATION_AVERAGE_SHORTFALL_SURPLUS_CARD: {
    value: "sales_vertical_workation_average_shortfall_surplus_card",
    title: "WORKATION AVERAGE SHORTFALL / SURPLUS CARD",
    type: "read",
    access: "page",
    route:
      "/app/dashboard/sales-dashboard/workation/average-shortfall-surplus",
  },
  SALES_VERTICAL_WORKATION_REVENUES_GRAPH: {
    value: "sales_vertical_workation_revenues_graph",
    title: "WORKATION REVENUES GRAPH",
    type: "read",
    access: "page",
    route: "/app/dashboard/sales-dashboard/workation/revenues",
  },
  SALES_VERTICAL_WORKATION_UNIQUE_CLIENT_COUNT_GRAPH: {
    value: "sales_vertical_workation_unique_client_count_graph",
    title: "WORKATION UNIQUE CLIENT COUNT GRAPH",
    type: "read",
    access: "page",
    route: "/app/dashboard/sales-dashboard/workation/unique-client-count",
  },
  SALES_VERTICAL_WORKATION_PAYMENT_STATUS_GRAPH: {
    value: "sales_vertical_workation_payment_status_graph",
    title: "WORKATION PAYMENT STATUS GRAPH",
    type: "read",
    access: "page",
    route: "/app/dashboard/sales-dashboard/workation/payment-status",
  },
  SALES_VERTICAL_WORKATION_NEW_VS_REPEAT_CLIENTS_GRAPH: {
    value: "sales_vertical_workation_new_vs_repeat_clients_graph",
    title: "WORKATION NEW VS REPEAT CLIENTS GRAPH",
    type: "read",
    access: "page",
    route:
      "/app/dashboard/sales-dashboard/workation/new-vs-repeat-clients",
  },
  SALES_VERTICAL_WORKATION_SECTOR_WISE_CLIENTS_GRAPH: {
    value: "sales_vertical_workation_sector_wise_clients_graph",
    title: "WORKATION SECTOR-WISE CLIENTS GRAPH",
    type: "read",
    access: "page",
    route: "/app/dashboard/sales-dashboard/workation/sector-wise-clients",
  },
  SALES_VERTICAL_WORKATION_BOOKING_SOURCE_GRAPH: {
    value: "sales_vertical_workation_booking_source_graph",
    title: "WORKATION BOOKING SOURCE GRAPH",
    type: "read",
    access: "page",
    route: "/app/dashboard/sales-dashboard/workation/booking-source",
  },
  SALES_VERTICAL_WORKATION_UNPAID_INVOICES_TABLE: {
    value: "sales_vertical_workation_unpaid_invoices_table",
    title: "WORKATION UNPAID INVOICES TABLE",
    type: "read",
    access: "page",
    route: "/app/dashboard/sales-dashboard/workation/unpaid-invoices",
  },
  SALES_VERTICAL_ALTERNATE_CHANNEL: {
    value: "sales_vertical_alternate_channel",
    title: "ALTERNATE CHANNEL",
    type: "read",
    access: "page",
    route: "/app/dashboard/sales-dashboard/alternate-channel",
  },
  SALES_VERTICAL_ALTERNATE_ONBOARD_CUSTOMERS_CARD: {
    value: "sales_vertical_alternate_onboard_customers_card",
    title: "ALTERNATE ONBOARD NEW CUSTOMERS CARD",
    type: "read",
    access: "page",
    route:
      "/app/dashboard/sales-dashboard/alternate-channel/onboard-new-customers",
  },
  SALES_VERTICAL_ALTERNATE_OVERALL_SUMMARY_CARD: {
    value: "sales_vertical_alternate_overall_summary_card",
    title: "ALTERNATE OVERALL SUMMARY CARD",
    type: "read",
    access: "page",
    route: "/app/dashboard/sales-dashboard/alternate-channel/overall-summary",
  },
  SALES_VERTICAL_ALTERNATE_MIX_BAG_CARD: {
    value: "sales_vertical_alternate_mix_bag_card",
    title: "ALTERNATE MIX BAG CARD",
    type: "read",
    access: "page",
    route: "/app/dashboard/sales-dashboard/alternate-channel/mix-bag",
  },
  SALES_VERTICAL_ALTERNATE_DATA_CARD: {
    value: "sales_vertical_alternate_data_card",
    title: "ALTERNATE DATA CARD",
    type: "read",
    access: "page",
    route: "/app/dashboard/sales-dashboard/alternate-channel/data",
  },
  SALES_VERTICAL_ALTERNATE_ANNUAL_REVENUE_TARGET_CARD: {
    value: "sales_vertical_alternate_annual_revenue_target_card",
    title: "ALTERNATE ANNUAL REVENUE TARGET CARD",
    type: "read",
    access: "page",
    route:
      "/app/dashboard/sales-dashboard/alternate-channel/annual-revenue-target",
  },
  SALES_VERTICAL_ALTERNATE_REVENUE_BOOKED_CARD: {
    value: "sales_vertical_alternate_revenue_booked_card",
    title: "ALTERNATE REVENUE BOOKED CARD",
    type: "read",
    access: "page",
    route: "/app/dashboard/sales-dashboard/alternate-channel/revenue-booked",
  },
  SALES_VERTICAL_ALTERNATE_REVENUE_DUE_CARD: {
    value: "sales_vertical_alternate_revenue_due_card",
    title: "ALTERNATE REVENUE DUE CARD",
    type: "read",
    access: "page",
    route: "/app/dashboard/sales-dashboard/alternate-channel/revenue-due",
  },
  SALES_VERTICAL_ALTERNATE_AVERAGE_PRICE_CARD: {
    value: "sales_vertical_alternate_average_price_card",
    title: "ALTERNATE AVERAGE PRICE CARD",
    type: "read",
    access: "page",
    route: "/app/dashboard/sales-dashboard/alternate-channel/average-price",
  },
  SALES_VERTICAL_ALTERNATE_ACTIVE_UNIQUE_CUSTOMERS_CARD: {
    value: "sales_vertical_alternate_active_unique_customers_card",
    title: "ALTERNATE ACTIVE UNIQUE CUSTOMERS CARD",
    type: "read",
    access: "page",
    route:
      "/app/dashboard/sales-dashboard/alternate-channel/active-unique-customers",
  },
  SALES_VERTICAL_ALTERNATE_REPEAT_CLIENT_CARD: {
    value: "sales_vertical_alternate_repeat_client_card",
    title: "ALTERNATE REPEAT CLIENT CARD",
    type: "read",
    access: "page",
    route: "/app/dashboard/sales-dashboard/alternate-channel/repeat-client",
  },
  SALES_VERTICAL_ALTERNATE_DEAD_UNIQUE_CLIENTS_CARD: {
    value: "sales_vertical_alternate_dead_unique_clients_card",
    title: "ALTERNATE DEAD UNIQUE CLIENTS CARD",
    type: "read",
    access: "page",
    route:
      "/app/dashboard/sales-dashboard/alternate-channel/dead-unique-clients",
  },
  SALES_VERTICAL_ALTERNATE_AVERAGE_SHORTFALL_SURPLUS_CARD: {
    value: "sales_vertical_alternate_average_shortfall_surplus_card",
    title: "ALTERNATE AVERAGE SHORTFALL / SURPLUS CARD",
    type: "read",
    access: "page",
    route:
      "/app/dashboard/sales-dashboard/alternate-channel/average-shortfall-surplus",
  },
  SALES_VERTICAL_ALTERNATE_REVENUES_GRAPH: {
    value: "sales_vertical_alternate_revenues_graph",
    title: "ALTERNATE REVENUES GRAPH",
    type: "read",
    access: "page",
    route: "/app/dashboard/sales-dashboard/alternate-channel/revenues",
  },
  SALES_VERTICAL_ALTERNATE_UNIQUE_CLIENT_COUNT_GRAPH: {
    value: "sales_vertical_alternate_unique_client_count_graph",
    title: "ALTERNATE UNIQUE CLIENT COUNT GRAPH",
    type: "read",
    access: "page",
    route:
      "/app/dashboard/sales-dashboard/alternate-channel/unique-client-count",
  },
  SALES_VERTICAL_ALTERNATE_NEW_VS_REPEAT_CLIENTS_GRAPH: {
    value: "sales_vertical_alternate_new_vs_repeat_clients_graph",
    title: "ALTERNATE NEW VS REPEAT CLIENTS GRAPH",
    type: "read",
    access: "page",
    route:
      "/app/dashboard/sales-dashboard/alternate-channel/new-vs-repeat-clients",
  },
  SALES_VERTICAL_ALTERNATE_PAYMENT_STATUS_GRAPH: {
    value: "sales_vertical_alternate_payment_status_graph",
    title: "ALTERNATE PAYMENT STATUS GRAPH",
    type: "read",
    access: "page",
    route: "/app/dashboard/sales-dashboard/alternate-channel/payment-status",
  },
  SALES_VERTICAL_ALTERNATE_SECTOR_WISE_CLIENTS_GRAPH: {
    value: "sales_vertical_alternate_sector_wise_clients_graph",
    title: "ALTERNATE SECTOR-WISE CLIENTS GRAPH",
    type: "read",
    access: "page",
    route:
      "/app/dashboard/sales-dashboard/alternate-channel/sector-wise-clients",
  },
  SALES_VERTICAL_ALTERNATE_BOOKING_SOURCE_GRAPH: {
    value: "sales_vertical_alternate_booking_source_graph",
    title: "ALTERNATE BOOKING SOURCE GRAPH",
    type: "read",
    access: "page",
    route: "/app/dashboard/sales-dashboard/alternate-channel/booking-source",
  },
  SALES_VERTICAL_ALTERNATE_UNPAID_INVOICES_TABLE: {
    value: "sales_vertical_alternate_unpaid_invoices_table",
    title: "ALTERNATE UNPAID INVOICES TABLE",
    type: "read",
    access: "page",
    route: "/app/dashboard/sales-dashboard/alternate-channel/unpaid-invoices",
  },

  SALES_TURNOVER: {
    value: "sales_turnover_card",
    title: "TURNOVER",
    type: "read",
  },
  SALES_FINANCE: {
    value: "sales_finance_card",
    title: "FINANCE",
    type: "read",
  },
  SALES_MIX_BAG: {
    value: "sales_mix_bag_card",
    title: "MIX BAG",
    type: "read",
  },

  SALES_INVENTORY_MIX_BAG: {
    value: "sales_inventory_mix_bag_card",
    title: "INVENTORY",
    type: "read",
    route: "/app/dashboard/sales-dashboard/mix-bag/inventory",
  },
  SALES_REVENUE_MIX_BAG: {
    value: "sales_revenue_mix_bag_card",
    title: "REVENUE",
    type: "read",
    route: "/app/dashboard/sales-dashboard/mix-bag/revenue",
  },
  SALES_CLIENTS_MIX_BAG: {
    value: "sales_clients_mix_bag_card",
    title: "CLIENTS",
    type: "read",
    route: "/app/dashboard/sales-dashboard/mix-bag/clients",
  },
  SALES_FLEXIBLE_DESK_CLIENTS: {
    value: "sales_flexible_desk_clients",
    title: "FLEXIBLE DESK CLIENTS",
    type: "read",
    route: "/app/dashboard/sales-dashboard/mix-bag/clients/flexible-desk",
  },
  SALES_WORKATION_CLIENTS: {
    value: "sales_workation_clients",
    title: "WORKATION CLIENTS",
    type: "read",
    access: "page",
    route: "/app/dashboard/sales-dashboard/mix-bag/clients/workation",
  },
  SALES_ALTERNATE_CLIENTS: {
    value: "sales_alternate_clients",
    title: "ALTERNATE CLIENTS",
    type: "read",
    access: "page",
    route: "/app/dashboard/sales-dashboard/mix-bag/clients/alternate",
  },
  SALES_PARTNERS_MIX_BAG: {
    value: "sales_partners_mix_bag_card",
    title: "ENQUIRIES",
    type: "read",
    route: "/app/dashboard/sales-dashboard/mix-bag/enquiries",
  },
  SALES_DESKS_MIX_BAG: {
    value: "sales_desks_mix_bag_card",
    title: "DESKS",
    type: "read",
    route: "/app/dashboard/sales-dashboard/mix-bag/desks",
  },
  SALES_MANAGE_UNITS_MIX_BAG: {
    value: "sales_manage_units_mix_bag_card",
    title: "MANAGE UNITS",
    type: "read",
    route: "/app/dashboard/sales-dashboard/mix-bag/manage-units",
  },
  SALES_EXTERNAL_CLIENT_MIX_BAG: {
    value: "sales_external_client_mix_bag_card",
    title: "EXTERNAL CLIENT",
    type: "read",
    route: "/app/dashboard/sales-dashboard/mix-bag/external-client",
  },
  SALES_EXTERNAL_CLIENT_MEETINGS_COMPANIES: {
    value: "sales_external_client_meetings_companies_card",
    title: "EXTERNAL CLIENT MEETINGS COMPANIES",
    type: "read",
    access: "page",
    route:
      "/app/dashboard/sales-dashboard/mix-bag/clients/external-meeting",
  },
  SALES_EXTERNAL_COMPANY_CLIENT_DETAILS: {
    value: "sales_external_company_client_details_tab",
    title: "CLIENT DETAILS",
    type: "read",
    access: "page",
    route:
      "/app/dashboard/sales-dashboard/mix-bag/clients/external-meeting/:clientName/client-details",
  },
  SALES_EXTERNAL_COMPANY_MEETINGS: {
    value: "sales_external_company_meetings_tab",
    title: "MEETINGS",
    type: "read",
    access: "page",
    route:
      "/app/dashboard/sales-dashboard/mix-bag/clients/external-meeting/:clientName/meetings",
  },
  SALES_EXTERNAL_COMPANY_REVENUE: {
    value: "sales_external_company_revenue_tab",
    title: "REVENUE",
    type: "read",
    access: "page",
    route:
      "/app/dashboard/sales-dashboard/mix-bag/clients/external-meeting/:clientName/revenue",
  },
  SALES_EXTERNAL_COMPANY_MEMBERS: {
    value: "sales_external_company_members_tab",
    title: "MEMBERS",
    type: "read",
    access: "page",
    route:
      "/app/dashboard/sales-dashboard/mix-bag/clients/external-meeting/:clientName/members",
  },
  SALES_EXTERNAL_CLIENT_OPEN_DESK_COMPANIES: {
    value: "sales_external_client_open_desk_companies_card",
    title: "EXTERNAL CLIENT OPEN DESK COMPANIES",
    type: "read",
    access: "page",
    route:
      "/app/dashboard/sales-dashboard/mix-bag/external-client/open-desk/external-companies",
  },
  SALES_EXTERNAL_OPEN_DESK_COMPANY_CLIENT_DETAILS: {
    value: "sales_external_open_desk_company_client_details_tab",
    title: "CLIENT DETAILS",
    type: "read",
    access: "page",
    route:
      "/app/dashboard/sales-dashboard/mix-bag/external-client/open-desk/external-companies/:clientName/client-details",
  },
  SALES_EXTERNAL_OPEN_DESK_COMPANY_MEETINGS: {
    value: "sales_external_open_desk_company_meetings_tab",
    title: "MEETINGS",
    type: "read",
    access: "page",
    route:
      "/app/dashboard/sales-dashboard/mix-bag/external-client/open-desk/external-companies/:clientName/meetings",
  },
  SALES_EXTERNAL_OPEN_DESK_COMPANY_REVENUE: {
    value: "sales_external_open_desk_company_revenue_tab",
    title: "REVENUE",
    type: "read",
    access: "page",
    route:
      "/app/dashboard/sales-dashboard/mix-bag/external-client/open-desk/external-companies/:clientName/revenue",
  },
  SALES_EXTERNAL_OPEN_DESK_COMPANY_MEMBERS: {
    value: "sales_external_open_desk_company_members_tab",
    title: "MEMBERS",
    type: "read",
    access: "page",
    route:
      "/app/dashboard/sales-dashboard/mix-bag/external-client/open-desk/external-companies/:clientName/members",
  },

  SALES_DATA: { value: "sales_data_card", title: "DATA", type: "read" },
  SALES_SETTINGS: {
    value: "sales_settings_card",
    title: "SETTINGS",
    type: "read",
  },

  // 🔷 Sales Nav Cards
  SALES_REVENUE: {
    value: "sales_revenue_card",
    title: "REVENUE",
    type: "read",
  },
  SALES_KEY_STATS: {
    value: "sales_key_stats_card",
    title: "KEY STATS",
    type: "read",
  },
  SALES_AVERAGE: {
    value: "sales_average_card",
    title: "AVERAGE",
    type: "read",
  },

  // 🔷 Sales graphs
  SALES_DEPARTMENT_REVENUES: {
    value: "sales_department_revenues_Chart",
    title: "DEPARTMENT REVENUES",
    type: "read",
  },
  SALES_MONTHLY_UNIQUE_LEADS: {
    value: "sales_monthly_unique_leads_chart",
    title: "MONTHLY UNIQUE LEADS",
    type: "read",
  },
  SALES_SOURCING_CHANNELS: {
    value: "sales_sourcing_channels_chart",
    title: "SOURCING CHANNELS",
    type: "read",
  },

  // 🔷 Sales Chart Permissions
  SALES_SECTOR_WISE_OCCUPANCY: {
    value: "sales_sector_wise_occupancy_chart",
    title: "SECTOR WISE OCCUPANCY",
    type: "read",
  },
  SALES_CLIENT_WISE_OCCUPANCY: {
    value: "sales_client_wise_occupancy_chart",
    title: "CLIENT WISE OCCUPANCY",
    type: "read",
  },
  SALES_CLIENT_MEMBER_GENDER_WISE_DATA: {
    value: "sales_client_member_gender_wise_data_chart",
    title: "CLIENT MEMBER GENDER WISE DATA",
    type: "read",
  },
  SALES_INDIA_WISE_MEMBERS: {
    value: "sales_india_wise_members_chart",
    title: "INDIA WISE MEMBERS",
    type: "read",
  },
  SALES_CURRENT_MONTH_CLIENT_ANNIVERSARY: {
    value: "sales_current_month_client_anniversary_chart",
    title: "CURRENT MONTH CLIENT ANNIVERSARY",
    type: "read",
  },
  SALES_CLIENT_MEMBER_BIRTHDAY: {
    value: "sales_client_member_birthday_chart",
    title: "CLIENT MEMBER BIRTHDAY",
    type: "read",
  },
  SALES_UNIT_WISE_DUE_TASKS: {
    value: "sales_unit_wise_due_tasks_chart",
    title: "UNIT WISE DUE TASKS",
    type: "read",
  },
  SALES_EXECUTIVE_WISE_DUE_TASKS: {
    value: "sales_executive_wise_due_tasks_chart",
    title: "EXECUTIVE WISE DUE TASKS",
    type: "read",
  },
  SALES_CATEGORY_WISE_TICKETS: {
    value: "sales_category_wise_tickets_chart",
    title: "CATEGORY WISE TICKETS",
    type: "read",
  },
  SALES_DUE_TICKETS: {
    value: "sales_due_tickets_chart",
    title: "DUE TICKETS",
    type: "read",
  },

  //Finance
  SALES_BUDGET: {
    value: "sales_budget_finance_tab",
    title: "BUDGET",
    type: "read",
    route: "/app/dashboard/sales-dashboard/finance/budget",
  },
  SALES_BUDGET_HISTORY: {
    value: "sales_budget_history_finance_tab",
    title: "BUDGET HISTORY",
    type: "read",
    route: "/app/dashboard/sales-dashboard/finance/budget-history",
  },
  SALES_REQUEST_BUDGET_BUTTON: {
    value: "sales_request_budget_button",
    title: "REQUEST BUDGET BUTTON",
    type: "write",
    access: "button",
    route: "/app/dashboard/sales-dashboard/finance/budget",
  },
  SALES_PAYMENT_SCHEDULE: {
    value: "sales_payment_schedule_finance_tab",
    title: "PAYMENT SCHEDULE",
    type: "read",
    route: "/app/dashboard/sales-dashboard/finance/payment-schedule",
  },
  SALES_VOUCHER: {
    value: "sales_voucher_finance_tab",
    title: "VOUCHER",
    type: "read",
    route: "/app/dashboard/sales-dashboard/finance/voucher",
  },
  SALES_REJECT_VOUCHER: {
    value: "sales_reject_voucher_finance_tab",
    title: "REJECT VOUCHER",
    type: "read",
    route: "/app/dashboard/sales-dashboard/finance/reject-voucher",
  },
  SALES_VOUCHER_HISTORY: {
    value: "sales_voucher_history_finance_tab",
    title: "VOUCHER HISTORY",
    type: "read",
    route: "/app/dashboard/sales-dashboard/finance/voucher-history",
  },
  // Revenue
  SALES_TOTAL_REVENUE: {
    value: "sales_mix_bag_revenue_total_revenue_tab",
    title: "TOTAL REVENUE",
    type: "read",
    route: "/app/dashboard/sales-dashboard/revenue/total-revenue",
  },
  SALES_COWORKING: {
    value: "sales_mix_bag_revenue_coworking_tab",
    title: "COWORKING",
    type: "read",
    route: "/app/dashboard/sales-dashboard/revenue/co-working",
  },
  SALES_FLEXY_DESK_REVENUE: {
    value: "sales_mix_bag_revenue_flexy_desk_tab",
    title: "FLEXY DESK",
    type: "read",
    route: "/app/dashboard/sales-dashboard/revenue/flexible-desk-clients",
  },
  SALES_MEETINGS: {
    value: "sales_mix_bag_revenue_meetings_tab",
    title: "MEETINGS",
    type: "read",
    route: "/app/dashboard/sales-dashboard/revenue/meetings",
  },
  SALES_VIRTUAL_OFFICE: {
    value: "sales_mix_bag_revenue_virtual_office_tab",
    title: "VIRTUAL OFFICE",
    type: "read",
    route: "/app/dashboard/sales-dashboard/revenue/virtual-office",
  },
  SALES_WORKATIONS: {
    value: "sales_mix_bag_revenue_workations_tab",
    title: "WORKATIONS",
    type: "read",
    route: "/app/dashboard/sales-dashboard/revenue/workation",
  },
  SALES_ALT_REVENUE: {
    value: "sales_mix_bag_revenue_alt_revenue_tab",
    title: "ALT REVENUE",
    type: "read",
    route: "/app/dashboard/sales-dashboard/revenue/alt-revenue",
  },

  //Data
  SALES_ASSET_LIST: {
    value: "sales_asset_list_data_tab",
    title: "ASSET LIST",
    type: "read",
    route: "/app/dashboard/sales-dashboard/data/asset-list",
  },
  SALES_MONTHLY_INVOICE_REPORTS: {
    value: "sales_monthly_invoice_reports_data_tab",
    title: "MONTHLY INVOICE REPORTS",
    type: "read",
    route: "/app/dashboard/sales-dashboard/data/monthly-invoice-reports",
  },
  SALES_MONTHLY_BUDGET_REPORT: {
    value: "sales_monthly_budget_report_tab",
    title: "MONTHLY BUDGET REPORT",
    type: "read",
    route: "/app/dashboard/sales-dashboard/data/monthly-budget-report",
  },
  SALES_VENDOR: {
    value: "sales_vendor_data_tab",
    title: "VENDOR",
    type: "read",
    route: "/app/dashboard/sales-dashboard/data/vendor",
  },
  //Settings
  SALES_BULK_UPLOAD: {
    value: "sales_bulk_upload_settings_tab",
    title: "BULK UPLOAD",
    type: "read",
    route: "/app/dashboard/sales-dashboard/settings/bulk-upload",
  },
  SALES_SOPS: {
    value: "sales_sops_settings_tab",
    title: "SOPS",
    type: "read",
    route: "/app/dashboard/sales-dashboard/settings/sops",
  },
  SALES_POLICIES: {
    value: "sales_policies_settings_tab",
    title: "POLICIES",
    type: "read",
    route: "/app/dashboard/sales-dashboard/settings/policies",
  },

  // HR Module

  //Graphs
  HR_DEPARTMENT_EXPENSE: {
    value: "hr_department_expense_chart",
    title: "HR DEPARTMENT EXPENSE",
    type: "read",
  },
  // cards
  HR_EMPLOYEE: { value: "hr_employee_card", title: "EMPLOYEE", type: "read" },
  HR_COMPANY: { value: "hr_company_card", title: "COMPANY", type: "read" },
  HR_COMPANY_SETTINGS_CARD: {
    value: "hr_company_settings_card",
    title: "COMPANY SETTINGS",
    type: "read",
    route: "/app/dashboard/HR-dashboard/company/company-settings/company-logo",
  },
  HR_COMPANY_STRUCTURE_WORKFORCE_CARD: {
    value: "hr_company_structure_workforce_card",
    title: "STRUCTURE & WORKFORCE",
    type: "read",
    route:
      "/app/dashboard/HR-dashboard/company/company-structure-workforce/departments",
  },
  HR_COMPANY_CALENDAR_ACTIVITIES_CARD: {
    value: "hr_company_calendar_activities_card",
    title: "CALENDAR & ACTIVITIES",
    type: "read",
    route:
      "/app/dashboard/HR-dashboard/company/company-calendar-activities/holidays",
  },
  HR_COMPANY_TEMPLATES_CONFIGURATION_CARD: {
    value: "hr_company_templates_configuration_card",
    title: "TEMPLATES CONFIGURATION",
    type: "read",
    route:
      "/app/dashboard/HR-dashboard/company/company-templates-configuration/templates",
  },
  HR_FINANCE: { value: "hr_finance_card", title: "HR FINANCE", type: "read" },
  HR_MIX_BAG: { value: "hr_mix_bag_card", title: "HR MIX BAG", type: "read" },
  HR_ATTENDANCE_REQUESTS_MIX_BAG: {
    value: "hr_attendance_requests_tab",
    title: "Attendance Requests",
    type: "read",
    route: "/app/dashboard/HR-dashboard/mix-bag/attendance/pending-approvals",
  },
  HR_MONTHLY_ATTENDANCE_SUMMARY_MIX_BAG: {
    value: "hr_monthly_attendance_summary_card",
    title: "Monthly Attendance Summary",
    type: "read",
    route: "/app/dashboard/HR-dashboard/mix-bag/monthly-attendance",
  },
  HR_RUN_PAYROLL_MIX_BAG: {
    value: "hr_run_payroll_card",
    title: "Run Payroll",
    type: "read",
    route: "/app/dashboard/HR-dashboard/mix-bag/payroll",
  },
  HR_SUMMARY_PAYROLL_MIX_BAG: {
    value: "hr_summary_payroll_card",
    title: "Summary Payroll",
    type: "read",
    route: "/app/dashboard/HR-dashboard/mix-bag/payroll-summary",
  },
  HR_REPORTS_MIX_BAG: {
    value: "hr_reports_card",
    title: "Reports",
    type: "read",
    route: "/app/dashboard/HR-dashboard/mix-bag/reports",
  },
  HR_PAYSLIPS_MIX_BAG: {
    value: "hr_payslips_card",
    title: "Payslips",
    type: "read",
    route: "/app/dashboard/HR-dashboard/mix-bag/payslips",
  },
  HR_LEAVE_REQUESTS_MIX_BAG: {
    value: "hr_leave_requests_tab",
    title: "Leave Requests",
    type: "read",
    route: "/app/dashboard/HR-dashboard/mix-bag/leaves/pending-approvals",
  },

  HR_DEPARTMENT_KPA_KRA_MIX_BAG: {
    value: "hr_department_kpa_kra_card",
    title: "Department KPA/KRA",
    type: "read",
    route:
      "/app/dashboard/HR-dashboard/mix-bag/department-kpa-kra/department-KPA",
  },
  HR_DEPARTMENT_KPA_KRA_MIX_BAG_TAB: {
    value: "hr_department_kpa_tab",
    title: "DEPARTMENT KPA",
    type: "read",
    route:
      "/app/dashboard/HR-dashboard/mix-bag/department-kpa-kra/department-KPA",
  },
  HR_DEPARTMENT_KPA_KRA_MIX_BAG_KRA_TAB: {
    value: "hr_department_kra_mix_bag_tab",
    title: "DEPARTMENT KRA",
    type: "read",
    route:
      "/app/dashboard/HR-dashboard/mix-bag/department-kpa-kra/department-KRA",
  },
  HR_DEPARTMENT_KPA_DEPARTMENT_WISE_OVERVIEW_TAB: {
    value: "hr_department_kpa_department_wise_overview_tab",
    title: "DEPARTMENT WISE KPA OVERVIEW",
    type: "read",
    route:
      "/app/dashboard/HR-dashboard/mix-bag/department-kpa-kra/department-KPA/:department/department-wise",
  },
  HR_DEPARTMENT_KPA_MEMBER_WISE_OVERVIEW_TAB: {
    value: "hr_department_kpa_member_wise_overview_tab",
    title: "MEMBER WISE KPA OVERVIEW",
    type: "read",
    route:
      "/app/dashboard/HR-dashboard/mix-bag/department-kpa-kra/department-KPA/:department/member-wise",
  },

HR_DEPARTMENT_KRA_DEPARTMENT_WISE_OVERVIEW_TAB: {
    value: "hr_department_kra_department_wise_overview_tab",
    title: "DEPARTMENT WISE KRA OVERVIEW",
    type: "read",
    route:
      "/app/dashboard/HR-dashboard/mix-bag/department-kpa-kra/department-KRA/:department/department-wise",
  },
  HR_DEPARTMENT_KRA_MEMBER_WISE_OVERVIEW_TAB: {
    value: "hr_department_kra_member_wise_overview_tab",
    title: "MEMBER WISE KRA OVERVIEW",
    type: "read",
    route:
      "/app/dashboard/HR-dashboard/mix-bag/department-kpa-kra/department-KRA/:department/member-wise",
  },
  HR_DEPARTMENT_TASK_MIX_BAG: {
    value: "hr_department_tasks_card",
    title: "Department Tasks",
    type: "read",
    route:
      "/app/dashboard/HR-dashboard/mix-bag/department-tasks/department-task",
  },
  HR_DEPARTMENT_TASK_MIX_BAG_TASK_TAB: {
    value: "hr_department_task[task]_tab",
    title: "DEPARTMENT TASK[TASK]",
    type: "read",
    route:
      "/app/dashboard/HR-dashboard/mix-bag/department-tasks/department-task",
  },

   HR_ATTENDANCE_LOGS_TIMELINE: {
    value: "hr_attendance_logs_timeline_card",
    title: "Logs Timeline",
    type: "read",
    route: "/app/dashboard/HR-dashboard/mix-bag/logs-timeline",
  },

  //inside dashboard of mix bag
  HR_PENDING_APPROVALS_LEAVES: {
    value: "hr_pending_approvals_leaves_tab",
    title: "Pending Approvals Leaves",
    type: "read",
    route: "/app/dashboard/HR-dashboard/mix-bag/leaves/pending-approvals",
  },
  HR_COMPLETED_LEAVES: {
    value: "hr_completed_leaves_tab",
    title: "Completed Leaves",
    type: "read",
    route: "/app/dashboard/HR-dashboard/mix-bag/leaves/completed",
  },
  HR_PENDING_APPROVALS_ATTENDANCE: {
    value: "hr_pending_approvals_attendance_tab",
    title: "Pending Approvals Attendance",
    type: "read",
    route: "/app/dashboard/HR-dashboard/mix-bag/attendance/pending-approvals",
  },
  HR_COMPLETED_ATTENDANCE: {
    value: "hr_completed_attendance_tab",
    title: "Completed Attendance",
    type: "read",
    route: "/app/dashboard/HR-dashboard/mix-bag/attendance/completed",
  },

  HR_DATA: { value: "hr_data_card", title: "HR DATA", type: "read" },
  HR_SETTINGS: {
    value: "hr_settings_card",
    title: "HR SETTINGS",
    type: "read",
  },

  //Data Card
  HR_EXPENSES: { value: "hr_expenses_chart", title: "EXPENSES", type: "read" },
  HR_AVERAGES: { value: "hr_averages_chart", title: "AVERAGES", type: "read" },

  //Tables
  HR_ANNUAL_KPA_VS_ACHIEVEMENTS: {
    value: "hr_annual_kpa_vs_achievements_chart",
    title: "ANNUAL KPA VS ACHIEVEMENTS",
    type: "read",
  },
  HR_ANNUAL_TASKS_VS_ACHIEVEMENTS: {
    value: "hr_annual_tasks_vs_achievements_chart",
    title: "ANNUAL TASKS VS ACHIEVEMENTS",
    type: "read",
  },
  HR_CURRENT_MONTH_BIRTHDAY_LIST: {
    value: "hr_current_month_birthday_list_chart",
    title: "CURRENT MONTH BIRTHDAY LIST",
    type: "read",
  },
  HR_CURRENT_MONTH_HOLIDAY_LIST: {
    value: "hr_current_month_holiday_list_chart",
    title: "CURRENT MONTH HOLIDAY LIST",
    type: "read",
  },
  HR_UNIT_WISE_DUE_TASKS: {
    value: "hr_unit_wise_due_tasks_chart",
    title: "UNIT WISE DUE TASKS",
    type: "read",
  },
  HR_EXECUTIVE_WISE_DUE_TASKS: {
    value: "hr_executive_wise_due_tasks_chart",
    title: "EXECUTIVE WISE DUE TASKS",
    type: "read",
  },
  HR_CATEGORY_WISE_TICKETS: {
    value: "hr_category_wise_tickets_chart",
    title: "CATEGORY WISE TICKETS",
    type: "read",
  },
  HR_DUE_TICKETS: {
    value: "hr_due_tickets_chart",
    title: "DUE TICKETS",
    type: "read",
  },

  // edit button
  HR_EMPLOYEE_EDIT: {
    value: "hr_employee_edit_button",
    title: "HR EMPLOYEE EDIT",
    type: "write",
    access: "button",
  },

  // correction request
  HR_CORRECTION_REQUEST: {
    value: "hr_correction_request_button",
    title: "HR CORRECTION REQUEST",
    type: "write",
    access: "button",
  },

  HR_LEAVE_REQUEST: {
    value: "hr_leave_request_button",
    title: "HR LEAVE REQUEST",
    type: "write",
    access: "button",
  },

  HR_AGREEMENT_REQUEST: {
    value: "hr_agreement_request_button",
    title: "HR AGREEMENT REQUEST",
    type: "write",
    access: "button",
  },

  HR_ADD_DEPARTMENT: {
    value: "hr_add_department_button",
    title: "HR ADD DEPARTMENT",
    type: "write",
    access: "button",
  },

  HR_ADD_WORK_LOCATION: {
    value: "hr_add_work_location_button",
    title: "HR ADD WORK LOCATION",
    type: "write",
    access: "button",
  },

  HR_ADD_HOLIDAY: {
    value: "hr_add_holiday_button",
    title: "HR ADD HOLIDAY",
    type: "write",
    access: "button",
  },

  HR_ADD_EVENT: {
    value: "hr_add_event_button",
    title: "HR ADD EVENT",
    type: "write",
    access: "button",
  },

  HR_ADD_POLICY: {
    value: "hr_add_policy_button",
    title: "HR ADD POLICY",
    type: "write",
    access: "button",
  },

  HR_ADD_SOP: {
    value: "hr_add_sop_button",
    title: "HR ADD SOP",
    type: "write",
    access: "button",
  },

  HR_ADD_EMPLOYEE_TYPE: {
    value: "hr_add_employee_type_button",
    title: "HR ADD EMPLOYEE TYPE",
    type: "write",
    access: "button",
  },

  HR_ADD_SHIFT: {
    value: "hr_add_shift_button",
    title: "HR ADD SHIFT",
    type: "write",
    access: "button",
  },

  HR_ADD_TEMPLATE: {
    value: "hr_add_template_button",
    title: "HR ADD TEMPLATE",
    type: "write",
    access: "button",
  },

  // Pie charts
  HR_EMPLOYEE_GENDER_DISTRIBUTION_PIE: {
    value: "hr_gender_distribution_pie_chart",
    title: "GENDER DISTRIBUTION PIE CHART",
    type: "read",
  },
  HR_CITY_WISE_EMPLOYEES_PIE: {
    value: "hr_city_wise_employees_pie_chart",
    title: "CITY WISE EMPLOYEES PIE CHART",
    type: "read",
  },

  //Employee
  HR_EMPLOYEE_LIST: {
    value: "hr_employee_list_tab",
    title: "EMPLOYEE LIST",
    type: "read",
    route: "/app/dashboard/HR-dashboard/employee/employee-list",
  },

  HR_PAST_EMPLOYEES: {
    value: "hr_past_employees_tab",
    title: "PAST EMPLOYEES",
    type: "read",
    route: "/app/dashboard/HR-dashboard/employees/past-employees",
  },

  HR_ATTENDANCE: {
    value: "hr_attendance_tab",
    title: "ATTENDANCE",
    type: "read",
    route: "/app/dashboard/HR-dashboard/attendance",
  },

  HR_LEAVES: {
    value: "hr_leaves_tab",
    title: "LEAVES",
    type: "read",
    route: "/app/dashboard/HR-dashboard/leaves",
  },

  HR_EMPLOYEE_EDIT_DETAILS: {
    value: "hr_employee_edit_details_tab",
    title: "EDIT EMPLOYEE DETAILS",
    type: "read",
    route:
      "/app/dashboard/HR-dashboard/employee/employee-list/:id/edit-details",
  },

  HR_EMPLOYEE_ATTENDANCE_DETAILS: {
    value: "hr_employee_attendance_tab",
    title: "EMPLOYEE ATTENDANCE",
    type: "read",
    route: "/app/dashboard/HR-dashboard/employee/employee-list/:id/attendance",
  },

  HR_EMPLOYEE_LEAVES_DETAILS: {
    value: "hr_employee_leaves_tab",
    title: "EMPLOYEE LEAVES",
    type: "read",
    route: "/app/dashboard/HR-dashboard/employee/employee-list/:id/leaves",
  },

  HR_EMPLOYEE_AGREEMENTS_DETAILS: {
    value: "hr_employee_agreements_tab",
    title: "EMPLOYEE AGREEMENTS",
    type: "read",
    route: "/app/dashboard/HR-dashboard/employee/employee-list/:id/agreements",
  },

  HR_EMPLOYEE_PAYSLIP_DETAILS: {
    value: "hr_employee_payslip_tab",
    title: "EMPLOYEE PAYSLIP",
    type: "read",
    route: "/app/dashboard/HR-dashboard/employee/employee-list/:id/payslip",
  },

  HR_EMPLOYEE_ONBOARDING: {
    value: "hr_employee_onboarding_tab",
    title: "EMPLOYEE ONBOARDING",
    type: "read",
    route: "/app/dashboard/HR-dashboard/employees/employee-onboarding",
  },

  //Company
  HR_COMPANY_LOGO: {
    value: "hr_company_logo_tab",
    title: "COMPANY LOGO",
    type: "read",
    //route: "/app/dashboard/HR-dashboard/company/company-logo",
    route: "/app/dashboard/HR-dashboard/company/company-settings/company-logo",
  },
  HR_COMPANY_HANDBOOK: {
    value: "hr_company_handbook_tab",
    title: "COMPANY HANDBOOK",
    type: "read",
    // route: "/app/dashboard/HR-dashboard/company/company-handbook",
    route:
      "/app/dashboard/HR-dashboard/company/company-settings/company-handbook",
  },
  HR_DEPARTMENTS: {
    value: "hr_departments_tab",
    title: "DEPARTMENTS",
    type: "read",
    //route: "/app/dashboard/HR-dashboard/company/departments",
    route:
      "/app/dashboard/HR-dashboard/company/company-structure-workforce/departments",
  },
  HR_WORK_LOCATIONS: {
    value: "hr_work_locations_tab",
    title: "WORK LOCATIONS",
    type: "read",
    //route: "/app/dashboard/HR-dashboard/company/work-locations",
    route:
      "/app/dashboard/HR-dashboard/company/company-structure-workforce/work-locations",
  },
  HR_HOLIDAYS: {
    value: "hr_holidays_tab",
    title: "HOLIDAYS",
    type: "read",
    //route: "/app/dashboard/HR-dashboard/company/holidays",
    route:
      "/app/dashboard/HR-dashboard/company/company-calendar-activities/holidays",
  },
  HR_EVENTS: {
    value: "hr_events_tab",
    title: "EVENTS",
    type: "read",
    //route: "/app/dashboard/HR-dashboard/company/events",
    route:
      "/app/dashboard/HR-dashboard/company/company-calendar-activities/events",
  },
  HR_COMPANY_POLICIES: {
    value: "hr_company_policies_tab",
    title: "COMPANY POLICIES",
    type: "read",
    //route: "/app/dashboard/HR-dashboard/company/policies",
    route: "/app/dashboard/HR-dashboard/company/company-settings/policies",
  },
  HR_COMPANY_SOPS: {
    value: "hr_company_sops_tab",
    title: "COMPANY SOPS",
    type: "read",
    // route: "/app/dashboard/HR-dashboard/company/sops",
    route: "/app/dashboard/HR-dashboard/company/company-settings/sops",
  },
  HR_EMPLOYEE_TYPES: {
    value: "hr_employee_types_tab",
    title: "EMPLOYEE TYPES",
    type: "read",
    //route: "/app/dashboard/HR-dashboard/company/employee-type",
    route:
      "/app/dashboard/HR-dashboard/company/company-structure-workforce/employee-type",
  },
  HR_SHIFTS: {
    value: "hr_shifts_tab",
    title: "SHIFTS",
    type: "read",
    //route: "/app/dashboard/HR-dashboard/company/shifts",
    route:
      "/app/dashboard/HR-dashboard/company/company-structure-workforce/shifts",
  },
  HR_TEMPLATES: {
    value: "hr_templates_tab",
    title: "TEMPLATES",
    type: "read",
    //route: "/app/dashboard/HR-dashboard/company/templates",
    route:
      "/app/dashboard/HR-dashboard/company/company-templates-configuration/templates",
  },

  //Finance
  HR_BUDGET: {
    value: "hr_budget_tab",
    title: "BUDGET",
    type: "read",
    route: "/app/dashboard/HR-dashboard/finance/budget",
  },
  HR_BUDGET_HISTORY: {
    value: "hr_budget_history_tab",
    title: "BUDGET HISTORY",
    type: "read",
    route: "/app/dashboard/HR-dashboard/finance/budget-history",
  },
  HR_REQUEST_BUDGET_BUTTON: {
    value: "hr_request_budget_button",
    title: "REQUEST BUDGET BUTTON",
    type: "write",
    access: "button",
    route: "/app/dashboard/HR-dashboard/finance/budget",
  },
  HR_PAYMENT_SCHEDULE: {
    value: "hr_payment_schedule_tab",
    title: "PAYMENT SCHEDULE",
    type: "read",
    route: "/app/dashboard/HR-dashboard/finance/payment-schedule",
  },

  HR_VOUCHER: {
    value: "hr_voucher_tab",
    title: "VOUCHER",
    type: "read",
    route: "/app/dashboard/HR-dashboard/finance/voucher",
  },
  HR_REJECT_VOUCHER: {
    value: "hr_reject_voucher_tab",
    title: "REJECT VOUCHER",
    type: "read",
    route: "/app/dashboard/HR-dashboard/finance/reject-voucher",
  },
  HR_VOUCHER_HISTORY: {
    value: "hr_voucher_history_tab",
    title: "VOUCHER HISTORY",
    type: "read",
    route: "/app/dashboard/HR-dashboard/finance/voucher-history",
  },
  HR_PAYROLL: {
    value: "hr_payroll_tab",
    title: "PAYROLL",
    type: "read",
    route: "/app/dashboard/HR-dashboard/finance/payroll",
  },

  //Data
  HR_JOB_APPLICATION_LIST: {
    value: "hr_job_application_list_tab",
    title: "JOB APPLICATION LIST",
    type: "read",
    route: "/app/dashboard/HR-dashboard/data/job-application-list",
  },

  HR_ASSET_LIST: {
    value: "hr_asset_list_tab",
    title: "ASSET LIST",
    type: "read",
    route: "/app/dashboard/HR-dashboard/data/asset-list",
  },

  HR_MONTHLY_INVOICE_REPORTS: {
    value: "hr_monthly_invoice_reports_tab",
    title: "MONTHLY INVOICE REPORTS",
    type: "read",
    route: "/app/dashboard/HR-dashboard/data/monthly-invoice-reports",
  },

  HR_VENDOR: {
    value: "hr_vendor_tab",
    title: "VENDOR",
    type: "read",
    route: "/app/dashboard/HR-dashboard/data/vendor",
  },
  HR_MONTHLY_BUDGET_REPORT: {
    value: "hr_monthly_budget_report_tab",
    title: "MONTHLY BUDGET REPORT",
    type: "read",
    route: "/app/dashboard/HR-dashboard/data/monthly-budget-report",
  },
  //Settings
  HR_BULK_UPLOAD: {
    value: "hr_bulk_upload_tab",
    title: "BULK UPLOAD",
    type: "read",
    route: "/app/dashboard/hr-dashboard/settings/bulk-upload",
  },
  HR_SOPS: {
    value: "hr_sops_tab",
    title: "SOPS",
    type: "read",
    route: "/app/dashboard/hr-dashboard/settings/sops",
  },
  HR_POLICIES: {
    value: "hr_policies_tab",
    title: "POLICIES",
    type: "read",
    route: "/app/dashboard/hr-dashboard/settings/policies",
  },

  // 🟡 Admin Dashboard
  ADMIN_ANNUAL_EXPENSES: {
    value: "admin_annual_expenses_page",
    title: "ANNUAL EXPENSES",
    type: "read",
  },
  ADMIN_INVENTORY: {
    value: "admin_inventory_page",
    title: "INVENTORY",
    type: "read",
  },
 ADMIN_OVERALL_INVENTORY_CARD: {
    value: "admin_overall_inventory_card",
    title: "OVERALL INVENTORY",
    type: "read",
    route: "/app/dashboard/admin-dashboard/inventory/overall-inventory",
  },
  ADMIN_OVERALL_ST_INVENTORY_CARD: {
    value: "admin_overall_st_inventory_card",
    title: "OVERALL ST INVENTORY",
    type: "read",
   route: "/app/dashboard/admin-dashboard/inventory/overall-st-inventory",
  },
  ADMIN_OVERALL_DTC_INVENTORY_CARD: {
    value: "admin_overall_dtc_inventory_card",
    title: "OVERALL DTC INVENTORY",
    type: "read",
    route: "/app/dashboard/admin-dashboard/inventory/overall-dtc-inventory",
  },
  ADMIN_INVENTORY_CATEGORY_ITEM_CARD: {
    value: "admin_inventory_category_item_card",
    title: "CATEGORY & ITEM",
    type: "read",
    route: "/app/dashboard/admin-dashboard/inventory/category",
  },
  ADMIN_INVENTORY_SUNTECK_UNITS_TABS: {
    value: "admin_inventory_sunteck_units_tabs",
    title: "SUNTECK KANAKA UNITS",
    type: "read",
    route: "/app/dashboard/admin-dashboard/inventory",
  },
  ADMIN_INVENTORY_DEMPO_TRADE_CENTRE_UNITS_TABS: {
    value: "admin_inventory_dempo_trade_centre_units_tabs",
    title: "DEMPO TRADE CENTRE UNITS",
    type: "read",
    route: "/app/dashboard/admin-dashboard/inventory",
  },
  ADMIN_INVENTORY_CATEGORY_TAB: {
    value: "admin_inventory_category_tab",
    title: "INVENTORY CATEGORY TAB",
    type: "read",
    route: "/app/dashboard/admin-dashboard/inventory",
  },
  ADMIN_INVENTORY_ITEM_TAB: {
    value: "admin_inventory_item_tab",
    title: "INVENTORY ITEM TAB",
    type: "read",
    route: "/app/dashboard/admin-dashboard/inventory",
  },
  ADMIN_OVERALL_INVENTORY_TAB: {
    value: "admin_overall_inventory_tab",
    title: "OVERALL INVENTORY",
    type: "read",
    route: "/app/dashboard/admin-dashboard/inventory",
  },
  ADMIN_OVERALL_ST_INVENTORY_TAB: {
    value: "admin_overall_st_inventory_tab",
    title: "OVERALL ST INVENTORY",
    type: "read",
    route: "/app/dashboard/admin-dashboard/inventory/overall-st-inventory",
  },
  ADMIN_OVERALL_DTC_INVENTORY_TAB: {
    value: "admin_overall_dtc_inventory_tab",
    title: "OVERALL DTC INVENTORY",
    type: "read",
    route: "/app/dashboard/admin-dashboard/inventory/overall-dtc-inventory",
  },
   ADMIN_OVERALL_ST_INVENTORY_ST_UNIT_TAB: {
    value: "admin_overall_st_unit_tab",
    title: "ST UNIT",
    type: "read",
    route: "/app/dashboard/admin-dashboard/inventory/overall-st-inventory/sunteck-kanaka-units",
  },
  ADMIN_OVERALL_DTC_INVENTORY_DEMPO_UNIT_TAB: {
    value: "admin_overall_dtc_unit_tab",
    title: "DEMPO UNIT",
    type: "read",
    route: "/app/dashboard/admin-dashboard/inventory/overall-dtc-inventory/dempo-trade-center",
  },
  ADMIN_FINANCE: {
    value: "admin_finance_card",
    title: "FINANCE",
    type: "read",
  },
  ADMIN_MIX_BAG: {
    value: "admin_mix_bag_card",
    title: "MIX BAG",
    type: "read",
  },
  ADMIN_TEAM_MEMBERS_SCHEDULE_MIX_BAG: {
    value: "admin_team_members_schedule_card",
    title: "TEAM MEMBERS SCHEDULE",
    type: "read",
    route: "/app/dashboard/admin-dashboard/mix-bag/team-members-schedule",
  },
  ADMIN_HOUSEKEEPING_MEMBERS_MIX_BAG: {
    value: "admin_housekeeping_members_card",
    title: "HOUSEKEEPING MEMBERS",
    type: "read",
    route: "/app/dashboard/admin-dashboard/mix-bag/housekeeping-members",
  },
  ADMIN_HOLIDAYS_EVENTS_MIX_BAG: {
    value: "admin_holidays_events_card",
    title: "HOLIDAYS & EVENTS",
    type: "read",
    route: "/app/dashboard/admin-dashboard/mix-bag/holidays-events",
  },
  ADMIN_CLIENT_MEMBERS_MIX_BAG: {
    value: "admin_client_members_card",
    title: "CLIENT MEMBERS",
    type: "read",
    route: "/app/dashboard/admin-dashboard/mix-bag/client-members",
  },
  ADMIN_BIOMETRIC_ACCESS_MIX_BAG: {
    value: "admin_biometric_access_card",
    title: "BIOMETRIC ACCESS",
    type: "read",
    route: "/app/dashboard/admin-dashboard/mix-bag/biometric-access",
  },
  ADMIN_CLIENT_DETAILS: {
    value: "admin_client_details_tab",
    title: "CLIENT DETAILS",
    type: "read",
    route:
      "/app/dashboard/admin-dashboard/mix-bag/client-members/client-members-data/client-details",
  },
  ADMIN_MEMBERS: {
    value: "admin_members_tab",
    title: "MEMBERS",
    type: "read",
    route:
      "/app/dashboard/admin-dashboard/mix-bag/client-members/client-members-data/members",
  },
  ADMIN_DATA: { value: "admin_data_card", title: "DATA", type: "read" },
  ADMIN_SETTINGS: {
    value: "admin_settings_card",
    title: "SETTINGS",
    type: "read",
  },
  // 🟡 Admin Graphs
  ADMIN_DEPARTMENT_EXPENSE: {
    value: "admin_department_expense_chart",
    title: "DEPARTMENT EXPENSE",
    type: "read",
  },
  // 🟡 Admin Data Cards
  ADMIN_TOTAL_ADMIN_OFFICES: {
    value: "admin_total_admin_offices_card",
    title: "TOTAL ADMIN OFFICES",
    type: "read",
  },
  ADMIN_MONTHLY_DUE_TASKS: {
    value: "admin_monthly_due_tasks_card",
    title: "MONTHLY DUE TASKS",
    type: "read",
  },
  ADMIN_MONTHLY_EXPENSE: {
    value: "admin_monthly_expense_card",
    title: "MONTHLY EXPENSE",
    type: "read",
  },
  ADMIN_TOP_EXECUTIVE: {
    value: "admin_top_executive_card",
    title: "TOP EXECUTIVE",
    type: "read",
  },
  ADMIN_EXPENSE_PER_SQFT: {
    value: "admin_expense_per_sqft_card",
    title: "EXPENSE PER SQFT",
    type: "read",
  },
  ADMIN_ELECTRICITY_EXPENSE_PER_SQFT: {
    value: "admin_electricity_expense_per_sqft_card",
    title: "ELECTRICITY EXPENSE PER SQFT",
    type: "read",
  },
  // 🟡 Admin Tables
  ADMIN_WEEKLY_EXECUTIVE_SHIFT_TIMING: {
    value: "admin_weekly_executive_shift_timing_chart",
    title: "WEEKLY EXECUTIVE SHIFT TIMING",
    type: "read",
  },
  ADMIN_UPCOMING_EVENTS_LIST: {
    value: "admin_upcoming_events_list_chart",
    title: "UPCOMING EVENTS LIST",
    type: "read",
  },
  ADMIN_UPCOMING_CLIENT_MEMBER_BIRTHDAYS: {
    value: "admin_upcoming_client_member_birthdays_chart",
    title: "UPCOMING CLIENT MEMBER BIRTHDAYS",
    type: "read",
  },
  ADMIN_UPCOMING_CLIENT_ANNIVERSARIES: {
    value: "admin_upcoming_client_anniversaries_chart",
    title: "UPCOMING CLIENT ANNIVERSARIES",
    type: "read",
  },
  ADMIN_NEWLY_JOINED_HOUSE_KEEPING_MEMBERS: {
    value: "admin_newly_joined_house_keeping_members_chart",
    title: "NEWLY JOINED HOUSE KEEPING MEMBERS",
    type: "read",
  },
  // 🟡 Admin Pie Charts
  ADMIN_UNIT_WISE_DUE_TASKS: {
    value: "admin_unit_wise_due_tasks_chart",
    title: "UNIT WISE DUE TASKS",
    type: "read",
  },
  ADMIN_EXECUTIVE_WISE_DUE_TASKS: {
    value: "admin_executive_wise_due_tasks_chart",
    title: "EXECUTIVE WISE DUE TASKS",
    type: "read",
  },
  ADMIN_CATEGORY_WISE_TICKETS: {
    value: "admin_category_wise_tickets_chart",
    title: "CATEGORY WISE TICKETS",
    type: "read",
  },
  ADMIN_DUE_TICKETS: {
    value: "admin_due_tickets_chart",
    title: "DUE TICKETS",
    type: "read",
  },
  ADMIN_TOTAL_DESKS_COMPANY_WISE: {
    value: "admin_total_desks_company_wise_chart",
    title: "TOTAL DESKS COMPANY WISE",
    type: "read",
  },
  ADMIN_BIOMETRICS_ACTIVATION_DATA: {
    value: "admin_biometrics_activation_data_chart",
    title: "BIOMETRICS ACTIVATION DATA",
    type: "read",
  },
  ADMIN_CLIENT_MEMBER_GENDER_WISE_DATA: {
    value: "admin_client_member_gender_wise_data_chart",
    title: "CLIENT MEMBER GENDER WISE DATA",
    type: "read",
  },
  ADMIN_INDIA_WISE_MEMBERS: {
    value: "admin_india_wise_members_chart",
    title: "INDIA WISE MEMBERS",
    type: "read",
  },
  // Finance
  ADMIN_BUDGET: {
    value: "admin_budget_tab",
    title: "BUDGET",
    type: "read",
    route: "/app/dashboard/admin-dashboard/finance/budget",
  },
  ADMIN_BUDGET_HISTORY: {
    value: "admin_budget_history_tab",
    title: "BUDGET HISTORY",
    type: "read",
    route: "/app/dashboard/admin-dashboard/finance/budget-history",
  },
  ADMIN_REQUEST_BUDGET_BUTTON: {
    value: "admin_request_budget_button",
    title: "REQUEST BUDGET BUTTON",
    type: "write",
    access: "button",
    route: "/app/dashboard/admin-dashboard/finance/budget",
  },

  ADMIN_PAYMENT_SCHEDULE: {
    value: "admin_payment_schedule_tab",
    title: "PAYMENT SCHEDULE",
    type: "read",
    route: "/app/dashboard/admin-dashboard/finance/payment-schedule",
  },

  ADMIN_VOUCHER: {
    value: "admin_voucher_tab",
    title: "VOUCHER",
    type: "read",
    route: "/app/dashboard/admin-dashboard/finance/voucher",
  },
  ADMIN_REJECT_VOUCHER: {
    value: "admin_reject_voucher_tab",
    title: "REJECT VOUCHER",
    type: "read",
    route: "/app/dashboard/admin-dashboard/finance/reject-voucher",
  },
  ADMIN_VOUCHER_HISTORY: {
    value: "admin_voucher_history_tab",
    title: "VOUCHER HISTORY",
    type: "read",
    route: "/app/dashboard/admin-dashboard/finance/voucher-history",
  },

  // Housekeeping Members
  ADMIN_HOUSEKEEPING_MEMBERS_LIST: {
    value: "admin_housekeeping_members_list_tab",
    title: "HOUSEKEEPING MEMBERS LIST",
    type: "read",
    route:
      "/app/dashboard/admin-dashboard/mix-bag/housekeeping-members/members-list",
  },
  ADMIN_HOUSEKEEPING_MEMBER_ONBOARD: {
    value: "admin_housekeeping_member_onboard_tab",
    title: "HOUSEKEEPING MEMBER ONBOARD",
    type: "read",
    route:
      "/app/dashboard/admin-dashboard/mix-bag/housekeeping-members/member-onboard",
  },
  ADMIN_HOUSEKEEPING_ASSIGN_ROTATION: {
    value: "admin_housekeeping_assign_rotation_tab",
    title: "HOUSEKEEPING ASSIGN ROTATION",
    type: "read",
    route:
      "/app/dashboard/admin-dashboard/mix-bag/housekeeping-members/member-schedule",
  },

  // Clients Members Data
  ADMIN_CLIENT_MEMBERS_DATA: {
    value: "admin_client_members_data_tab",
    title: "CLIENT MEMBERS DATA",
    type: "read",
    route:
      "/app/dashboard/admin-dashboard/mix-bag/client-members/client-members-data",
  },
  ADMIN_CLIENT_MEMBERS_ONBOARD: {
    value: "admin_client_members_onboard_tab",
    title: "CLIENT MEMBERS ONBOARD",
    type: "read",
    route:
      "/app/dashboard/admin-dashboard/mix-bag/client-members/client-members-onboard",
  },

  // Data
  ADMIN_ELECTRICITY_EXPENSES: {
    value: "admin_electricity_expenses_tab",
    title: "ELECTRICITY EXPENSES",
    type: "read",
    route:
      "/app/dashboard/admin-dashboard/mix-bag/infra-expenses/electricity-expenses",
  },
  ADMIN_ASSET_LIST: {
    value: "admin_asset_list_tab",
    title: "ASSET LIST",
    type: "read",
    route: "/app/dashboard/admin-dashboard/mix-bag/infra-expenses/asset-list",
  },
  ADMIN_MONTHLY_INVOICE_REPORTS: {
    value: "admin_monthly_invoice_reports_tab",
    title: "MONTHLY INVOICE REPORTS",
    type: "read",
    route:
      "/app/dashboard/admin-dashboard/mix-bag/infra-expenses/monthly-invoice-reports",
  },
  ADMIN_MONTHLY_BUDGET_REPORT: {
    value: "admin_monthly_budget_report_tab",
    title: "MONTHLY BUDGET REPORT",
    type: "read",
    route: "/app/dashboard/admin-dashboard/data/monthly-budget-report",
  },

  ADMIN_VENDOR: {
    value: "admin_vendor_tab",
    title: "VENDOR",
    type: "read",
    route: "/app/dashboard/admin-dashboard/mix-bag/infra-expenses/vendor",
  },
  //Settings
  ADMIN_MODULE_BULK_UPLOAD: {
    value: "admin_bulk_upload_tab",
    title: "BULK UPLOAD",
    type: "read",
    route: "/app/dashboard/admin-dashboard/settings/bulk-upload",
  },
  ADMIN_MODULE_SOPS: {
    value: "admin_sops_tab",
    title: "SOPS",
    type: "read",
    route: "/app/dashboard/admin-dashboard/settings/sops",
  },
  ADMIN_MODULE_POLICIES: {
    value: "admin_policies_tab",
    title: "POLICIES",
    type: "read",
    route: "/app/dashboard/admin-dashboard/settings/policies",
  },

  // 🟢 Maintenance Dashboard

  // 🟢 Maintenance Graphs
  MAINTENANCE_DEPARTMENT_EXPENSES: {
    value: "maintenance_department_expenses_chart",
    title: "DEPARTMENT EXPENSES",
    type: "read",
  },
  MAINTENANCE_ST_OVERALL_ENERGY_CONSUMPTION_BILLING: {
    value: "maintenance_st_overall_energy_consumption_billing_graph",
    title: "SUNTECK BUILDING - OVERALL ENERGY CONSUMPTION & BILLING",
    type: "read",
    route:
      "/app/dashboard/maintenance-dashboard/mix-bag/st-overall-energy-consumption-billing",
  },
  MAINTENANCE_DTC_OVERALL_ENERGY_CONSUMPTION_BILLING: {
    value: "maintenance_dtc_overall_energy_consumption_billing_graph",
    title: "DEMPO TRADE CENTRE - OVERALL ENERGY CONSUMPTION & BILLING",
    type: "read",
    route:
      "/app/dashboard/maintenance-dashboard/mix-bag/dtc-overall-energy-consumption-billing",
  },

  // 🟢 Maintenance Nav Cards
  MAINTENANCE_ANNUAL_EXPENSES: {
    value: "maintenance_annual_expenses_card",
    title: "ANNUAL EXPENSES",
    type: "read",
  },
  MAINTENANCE_INVENTORY: {
    value: "maintenance_inventory_card",
    title: "INVENTORY",
    type: "read",
     route: "/app/dashboard/maintenance-dashboard/inventory",
  },
  MAINTENANCE_OVERALL_INVENTORY_CARD: {
    value: "maintenance_overall_inventory_card",
    title: "OVERALL INVENTORY",
    type: "read",
    route: "/app/dashboard/maintenance-dashboard/inventory/overall-inventory",
  },
  MAINTENANCE_OVERALL_ST_INVENTORY_CARD: {
    value: "maintenance_overall_st_inventory_card",
    title: "OVERALL ST INVENTORY",
    type: "read",
    route: "/app/dashboard/maintenance-dashboard/inventory/overall-st-inventory",
  },
  MAINTENANCE_OVERALL_DTC_INVENTORY_CARD: {
    value: "maintenance_overall_dtc_inventory_card",
    title: "OVERALL DTC INVENTORY",
    type: "read",
     route: "/app/dashboard/maintenance-dashboard/inventory/overall-dtc-inventory",
  },
  MAINTENANCE_INVENTORY_CATEGORY_ITEM_CARD: {
    value: "maintenance_inventory_category_item_card",
    title: "CATEGORY & ITEM",
    type: "read",
    route: "/app/dashboard/maintenance-dashboard/inventory/category",
  },

  MAINTENANCE_INVENTORY_SUNTECK_UNITS_TABS: {
    value: "maintenance_inventory_sunteck_units_tabs",
    title: "SUNTECK KANAKA UNITS",
    type: "read",
    route: "/app/dashboard/maintenance-dashboard/inventory",
  },
  MAINTENANCE_INVENTORY_DEMPO_TRADE_CENTRE_UNITS_TABS: {
    value: "maintenance_inventory_dempo_trade_centre_units_tabs",
    title: "DEMPO TRADE CENTRE UNITS",
    type: "read",
    route: "/app/dashboard/maintenance-dashboard/inventory",
  },

  MAINTENANCE_INVENTORY_CATEGORY_TAB: {
    value: "maintenance_inventory_category_tab",
    title: "INVENTORY CATEGORY TAB",
    type: "read",
    route: "/app/dashboard/maintenance-dashboard/inventory",
  },
  MAINTENANCE_INVENTORY_ITEM_TAB: {
    value: "maintenance_inventory_item_tab",
    title: "INVENTORY ITEM TAB",
    type: "read",
    route: "/app/dashboard/maintenance-dashboard/inventory",
  },
  MAINTENANCE_OVERALL_INVENTORY_TAB: {
    value: "maintenance_overall_inventory_tab",
    title: "OVERALL INVENTORY",
    type: "read",
    route: "/app/dashboard/maintenance-dashboard/inventory",
  },
MAINTENANCE_OVERALL_ST_INVENTORY_TAB: {
    value: "maintenance_overall_st_inventory_tab",
    title: "OVERALL ST INVENTORY",
    type: "read",
    route: "/app/dashboard/maintenance-dashboard/inventory/overall-st-inventory",
  },
  MAINTENANCE_OVERALL_DTC_INVENTORY_TAB: {
    value: "maintenance_overall_dtc_inventory_tab",
    title: "OVERALL DTC INVENTORY",
    type: "read",
    route: "/app/dashboard/maintenance-dashboard/inventory/overall-dtc-inventory",
  },
  MAINTENANCE_OVERALL_ST_INVENTORY_ST_UNIT_TAB: {
    value: "maintenance_overall_st_unit_tab",
    title: "ST UNIT",
    type: "read",
    route: "/app/dashboard/maintenance-dashboard/inventory/overall-st-inventory/sunteck-kanaka-units",
  },
  MAINTENANCE_OVERALL_DTC_INVENTORY_DEMPO_UNIT_TAB: {
    value: "maintenance_overall_dtc_unit_tab",
    title: "DEMPO UNIT",
    type: "read",
    route: "/app/dashboard/maintenance-dashboard/inventory/overall-dtc-inventory/dempo-trade-center",
  },
  MAINTENANCE_FINANCE: {
    value: "maintenance_finance_card",
    title: "FINANCE",
    type: "read",
  },
  MAINTENANCE_MIX_BAG: {
    value: "maintenance_mix_bag_card",
    title: "MIX BAG",
    type: "read",
  },
  MAINTENANCE_TEAM_MEMBERS_SCHEDULE: {
    value: "maintenance_team_members_schedule_card",
    title: "TEAM MEMBERS SCHEDULE",
    type: "read",
    route: "/app/dashboard/maintenance-dashboard/mix-bag/team-members-schedule",
  },
  MAINTENANCE_ST_ENERGY_DAILY_READING: {
    value: "maintenance_st_energy_daily_reading_card",
    title: "ST ENERGY – DAILY READING",
    type: "read",
    route: "/app/dashboard/maintenance-dashboard/mix-bag/st-energy-daily-reading",
  },
  MAINTENANCE_DTC_ENERGY_DAILY_READING: {
    value: "maintenance_dtc_energy_daily_reading_card",
    title: "DTC ENERGY – DAILY READING",
    type: "read",
    route: "/app/dashboard/maintenance-dashboard/mix-bag/dtc-energy-daily-reading",
  },
  MAINTENANCE_ST_ENERGY_MONTHLY_READING: {
    value: "maintenance_st_energy_monthly_reading_card",
    title: "ST ENERGY – MONTHLY READING",
    type: "read",
    route: "/app/dashboard/maintenance-dashboard/mix-bag/st-energy-monthly-reading",
  },
  MAINTENANCE_DTC_ENERGY_MONTHLY_READING: {
    value: "maintenance_dtc_energy_monthly_reading_card",
    title: "DTC ENERGY – MONTHLY READING",
    type: "read",
    route: "/app/dashboard/maintenance-dashboard/mix-bag/dtc-energy-monthly-reading",
  },
  MAINTENANCE_DATA: {
    value: "maintenance_data_card",
    title: "DATA",
    type: "read",
  },
  MAINTENANCE_SETTINGS: {
    value: "maintenance_settings_card",
    title: "SETTINGS",
    type: "read",
  },
  // 🟢 Maintenance Data Cards
  MAINTENANCE_OFFICES_UNDER_MANAGEMENT: {
    value: "maintenance_offices_under_management_card",
    title: "OFFICES UNDER MANAGEMENT",
    type: "read",
  },
  MAINTENANCE_MONTHLY_DUE_TASKS: {
    value: "maintenance_monthly_due_tasks_card",
    title: "MONTHLY DUE TASKS",
    type: "read",
  },
  MAINTENANCE_MONTHLY_EXPENSE: {
    value: "maintenance_monthly_expense_card",
    title: "MONTHLY EXPENSE",
    type: "read",
  },
  MAINTENANCE_EXPENSE_PER_SQFT: {
    value: "maintenance_expense_per_sqft_card",
    title: "EXPENSE PER SQFT",
    type: "read",
  },
  MAINTENANCE_ASSETS_UNDER_MANAGEMENT: {
    value: "maintenance_assets_under_management_card",
    title: "ASSETS UNDER MANAGEMENT",
    type: "read",
  },
  MAINTENANCE_MONTHLY_KPA: {
    value: "maintenance_monthly_kpa_card",
    title: "MONTHLY KPA",
    type: "read",
  },

  //Tables
  MAINTENANCE_TOP_HIGH_PRIORITY_TASKS: {
    value: "maintenance_top_high_priority_tasks_chart",
    title: "TOP HIGH PRIORITY TASKS",
    type: "read",
  },
  MAINTENANCE_WEEKLY_EXECUTIVE_SHIFT_TIMING: {
    value: "maintenance_weekly_executive_shift_timing_chart",
    title: "WEEKLY EXECUTIVE SHIFT TIMING",
    type: "read",
  },

  //Pie Charts
  MAINTENANCE_CATEGORY_WISE_MAINTENANCE: {
    value: "maintenance_category_wise_tickets_chart",
    title: "CATEGORY WISE TICKETS",
    type: "read",
  },
  MAINTENANCE_DUE_MAINTENANCE: {
    value: "maintenance_due_tickets_chart",
    title: "DUE TICKETS",
    type: "read",
  },
  MAINTENANCE_UNIT_WISE_MAINTENANCE: {
    value: "maintenance_unit_wise_maintenance_chart",
    title: "UNIT WISE MAINTENANCE",
    type: "read",
  },
  MAINTENANCE_EXECUTION_CHANNEL: {
    value: "maintenance_execution_channel_chart",
    title: "EXECUTION CHANNEL",
    type: "read",
  },
  MAINTENANCE_AVERAGE_MONTHLY_DUE: {
    value: "maintenance_average_monthly_due_chart",
    title: "AVERAGE MONTHLY DUE",
    type: "read",
  },
  MAINTENANCE_AVERAGE_YEARLY_DUE: {
    value: "maintenance_average_yearly_due_chart",
    title: "AVERAGE YEARLY DUE",
    type: "read",
  },
  MAINTENANCE_UNIT_WISE_DUE_TASKS: {
    value: "maintenance_unit_wise_due_tasks_chart",
    title: "UNIT WISE DUE TASKS",
    type: "read",
  },
  MAINTENANCE_EXECUTIVE_WISE_DUE_TASKS: {
    value: "maintenance_executive_wise_due_tasks_chart",
    title: "EXECUTIVE WISE DUE TASKS",
    type: "read",
  },

  //Finance
  MAINTENANCE_BUDGET: {
    value: "maintenance_budget_tab",
    title: "BUDGET",
    type: "read",
    route: "/app/dashboard/maintenance-dashboard/finance/budget",
  },
  MAINTENANCE_BUDGET_HISTORY: {
    value: "maintenance_budget_history_tab",
    title: "BUDGET HISTORY",
    type: "read",
    route: "/app/dashboard/maintenance-dashboard/finance/budget-history",
  },
  MAINTENANCE_REQUEST_BUDGET_BUTTON: {
    value: "maintenance_request_budget_button",
    title: "REQUEST BUDGET BUTTON",
    type: "write",
    access: "button",
    route: "/app/dashboard/maintenance-dashboard/finance/budget",
  },
  MAINTENANCE_PAYMENT_SCHEDULE: {
    value: "maintenance_payment_schedule_tab",
    title: "PAYMENT SCHEDULE",
    type: "read",
    route: "/app/dashboard/maintenance-dashboard/finance/payment-schedule",
  },

  MAINTENANCE_VOUCHER: {
    value: "maintenance_voucher_tab",
    title: "VOUCHER",
    type: "read",
    route: "/app/dashboard/maintenance-dashboard/finance/voucher",
  },
  MAINTENANCE_REJECT_VOUCHER: {
    value: "maintenance_reject_voucher_tab",
    title: "REJECT VOUCHER",
    type: "read",
    route: "/app/dashboard/maintenance-dashboard/finance/reject-voucher",
  },
  MAINTENANCE_VOUCHER_HISTORY: {
    value: "maintenance_voucher_history_tab",
    title: "VOUCHER HISTORY",
    type: "read",
    route: "/app/dashboard/maintenance-dashboard/finance/voucher-history",
  },
  //Data
  MAINTENANCE_AMC_RECORDS: {
    value: "maintenance_amc_records_tab",
    title: "AMC RECORDS",
    type: "read",
    route: "/app/dashboard/maintenance-dashboard/data/amc-records",
  },

  MAINTENANCE_ASSET_LIST: {
    value: "maintenance_asset_list_tab",
    title: "ASSET LIST",
    type: "read",
    route: "/app/dashboard/maintenance-dashboard/data/asset-list",
  },

  MAINTENANCE_MONTHLY_INVOICE_REPORTS: {
    value: "maintenance_monthly_invoice_reports_tab",
    title: "MONTHLY INVOICE REPORTS",
    type: "read",
    route: "/app/dashboard/maintenance-dashboard/data/monthly-invoice-reports",
  },
  MAINTENANCE_MONTHLY_BUDGET_REPORT: {
    value: "maintenance_monthly_budget_report_tab",
    title: "MONTHLY BUDGET REPORT",
    type: "read",
    route: "/app/dashboard/maintenance-dashboard/data/monthly-budget-report",
  },
  MAINTENANCE_VENDOR: {
    value: "maintenance_vendor_tab",
    title: "VENDOR",
    type: "read",
    route: "/app/dashboard/maintenance-dashboard/data/vendor",
  },

  //Settings
  MAINTENANCE_BULK_UPLOAD: {
    value: "maintenance_bulk_upload_tab",
    title: "BULK UPLOAD",
    type: "read",
    route: "/app/dashboard/maintenance-dashboard/settings/bulk-upload",
  },

  MAINTENANCE_SOPS: {
    value: "maintenance_sops_tab",
    title: "SOPS",
    type: "read",
    route: "/app/dashboard/maintenance-dashboard/settings/sops",
  },

  MAINTENANCE_POLICIES: {
    value: "maintenance_policies_tab",
    title: "POLICIES",
    type: "read",
    route: "/app/dashboard/maintenance-dashboard/settings/policies",
  },

  // 🔵 IT Dashboard

  // 🔵 IT Graphs
  IT_DEPARTMENT_EXPENSES: {
    value: "it_department_expenses_chart",
    title: "IT DEPARTMENT EXPENSES",

    type: "read",
    access: "page",
  },

  // 🔵 IT Nav Cards
  IT_ANNUAL_EXPENSES: {
    value: "it_annual_expenses_card",
    title: "IT ANNUAL EXPENSES",

    type: "read",
    access: "page",
  },
  IT_INVENTORY: {
    value: "it_inventory_card",
    title: "IT INVENTORY",
    type: "read",
    access: "page",
  },
  IT_OVERALL_INVENTORY_CARD: {
    value: "it_overall_inventory_card",
    title: "OVERALL INVENTORY",
    type: "read",
    route: "/app/dashboard/IT-dashboard/inventory/overall-inventory",
  },
  IT_OVERALL_ST_INVENTORY_CARD: {
    value: "it_overall_st_inventory_card",
    title: "OVERALL ST INVENTORY",
    type: "read",
      route: "/app/dashboard/IT-dashboard/inventory/overall-st-inventory",
  },
  IT_OVERALL_DTC_INVENTORY_CARD: {
    value: "it_overall_dtc_inventory_card",
    title: "OVERALL DTC INVENTORY",
    type: "read",
      route: "/app/dashboard/IT-dashboard/inventory/overall-dtc-inventory",
  },
  IT_INVENTORY_CATEGORY_ITEM_CARD: {
    value: "it_inventory_category_item_card",
    title: "CATEGORY & ITEM",
    type: "read",
    route: "/app/dashboard/IT-dashboard/inventory/category",
  },
  IT_INVENTORY_SUNTECK_UNITS_TABS: {
    value: "it_inventory_sunteck_units_tabs",
    title: "SUNTECK KANAKA UNITS",
    type: "read",
    route: "/app/dashboard/IT-dashboard/inventory",
  },
  IT_INVENTORY_DEMPO_TRADE_CENTRE_UNITS_TABS: {
    value: "it_inventory_dempo_trade_centre_units_tabs",
    title: "DEMPO TRADE CENTRE UNITS",
    type: "read",
    route: "/app/dashboard/IT-dashboard/inventory",
  },

  IT_INVENTORY_CATEGORY_TAB: {
    value: "it_inventory_category_tab",
    title: "INVENTORY CATEGORY TAB",
    type: "read",
    route: "/app/dashboard/IT-dashboard/inventory",
  },
  IT_INVENTORY_ITEM_TAB: {
    value: "it_inventory_item_tab",
    title: "INVENTORY ITEM TAB",
    type: "read",
    route: "/app/dashboard/IT-dashboard/inventory",
  },
  IT_OVERALL_INVENTORY_TAB: {
    value: "it_overall_inventory_tab",
    title: "OVERALL INVENTORY",
    type: "read",
    route: "/app/dashboard/IT-dashboard/inventory",
  },
  
  IT_OVERALL_ST_INVENTORY_ST_UNIT_TAB: {
    value: "it_overall_st_unit_tab",
    title: "ST UNIT",
    type: "read",
    route: "/app/dashboard/IT-dashboard/inventory/overall-st-inventory/sunteck-kanaka-units",
  },
  IT_OVERALL_DTC_INVENTORY_DEMPO_UNIT_TAB: {
    value: "it_overall_dtc_unit_tab",
    title: "DEMPO UNIT",
    type: "read",
    route: "/app/dashboard/IT-dashboard/inventory/overall-dtc-inventory/dempo-trade-center",
  },
   IT_OVERALL_ST_INVENTORY_TAB: {
    value: "it_overall_st_inventory_tab",
    title: "OVERALL ST INVENTORY",
    type: "read",
    route: "/app/dashboard/IT-dashboard/inventory/overall-st-inventory",
  },
  IT_OVERALL_DTC_INVENTORY_TAB: {
    value: "it_overall_dtc_inventory_tab",
    title: "OVERALL DTC INVENTORY",
    type: "read",
    route: "/app/dashboard/IT-dashboard/inventory/overall-dtc-inventory",
  },
  IT_FINANCE: {
    value: "it_finance_card",
    title: "IT FINANCE",
    type: "read",
    access: "page",
  },
  IT_MIX_BAG: {
    value: "it_mix_bag_card",
    title: "IT MIX BAG",
    type: "read",
    access: "page",
  },

  IT_TEAM_MEMBERS_SCHEDULE_MIX_BAG: {
    value: "it_team_members_schedule_mix_bag_card",
    title: "IT TEAM MEMBERS SCHEDULE MIX BAG",
    type: "read",
    route: "/app/dashboard/it-dashboard/mix-bag/team-members-schedule",
  },
  IT_BIOMETRIC_ACCESS_MIX_BAG: {
    value: "it_biometric_access_mix_bag_card",
    title: "IT BIOMETRIC ACCESS MIX BAG",
    type: "read",
    route: "/app/dashboard/it-dashboard/mix-bag/biometric-access",
  },
  IT_DATA: {
    value: "it_data_card",
    title: "IT DATA",
    type: "read",
    access: "page",
  },
  IT_SETTINGS: {
    value: "it_settings_card",
    title: "IT SETTINGS",
    type: "write",
    access: "page",
  },

  // 🔵 IT Data Cards
  IT_OFFICES_UNDER_MANAGEMENT: {
    value: "it_offices_under_management_card",
    title: "OFFICES UNDER MANAGEMENT",
    type: "read",
  },
  IT_DUE_TASKS_THIS_MONTH: {
    value: "it_due_tasks_this_month_card",
    title: "DUE TASKS THIS MONTH",
    type: "read",
  },
  IT_INTERNET_EXPENSE_PER_SQFT: {
    value: "it_internet_expense_per_sqft_card",
    title: "INTERNET EXPENSE PER SQFT",
    type: "read",
  },
  IT_EXPENSE_PER_SQFT: {
    value: "it_expense_per_sqft_card",
    title: "EXPENSE PER SQFT",
    type: "read",
  },
  IT_MONTHLY_EXPENSE: {
    value: "it_monthly_expense_card",
    title: "MONTHLY EXPENSE",
    type: "read",
  },
  IT_MONTHLY_KPA: {
    value: "it_monthly_kpa_card",
    title: "MONTHLY KPA",
    type: "read",
  },

  // 🔵 IT Tables
  IT_TOP_10_HIGH_PRIORITY_DUE_TASKS: {
    value: "it_top_10_high_priority_due_tasks_chart",
    title: "TOP 10 HIGH PRIORITY DUE TASKS",
    type: "read",
  },
  IT_WEEKLY_EXECUTIVE_SHIFT_TIMING: {
    value: "it_weekly_executive_shift_timing_chart",
    title: "WEEKLY EXECUTIVE SHIFT TIMING",
    type: "read",
  },

  // 🔵 IT Pie Charts

  IT_UNIT_WISE_DUE_TASKS: {
    value: "it_unit_wise_due_tasks_chart",
    title: "UNIT WISE DUE TASKS",
    type: "read",
  },
  IT_EXECUTIVE_WISE_DUE_TASKS: {
    value: "it_executive_wise_due_tasks_chart",
    title: "EXECUTIVE WISE DUE TASKS",
    type: "read",
  },
  IT_CATEGORY_WISE_TICKETS: {
    value: "it_category_wise_tickets_chart",
    title: "CATEGORY WISE TICKETS",
    type: "read",
  },
  IT_DUE_TICKETS: {
    value: "it_due_tickets_chart",
    title: "DUE TICKETS",
    type: "read",
  },
  IT_UNIT_WISE_IT_EXPENSES: {
    value: "it_unit_wise_it_expenses_chart",
    title: "UNIT WISE IT EXPENSES",
    type: "read",
  },
  IT_BIOMETRICS_ACTIVATION_DATA: {
    value: "it_biometrics_activation_data_chart",
    title: "BIOMETRICS ACTIVATION DATA",
    type: "read",
  },
  IT_DEPARTMENT_WISE_COMPLAINTS: {
    value: "it_department_wise_complaints_chart",
    title: "DEPARTMENT WISE COMPLAINTS",
    type: "read",
  },
  IT_TYPE_OF_IT_COMPLAINTS: {
    value: "it_type_of_it_complaints_chart",
    title: "TYPE OF IT COMPLAINTS",
    type: "read",
  },

  //Finance
  IT_BUDGET: {
    value: "it_budget_tab",
    title: "BUDGET",
    type: "read",
    route: "/app/dashboard/IT-dashboard/finance/budget",
  },
  IT_BUDGET_HISTORY: {
    value: "it_budget_history_tab",
    title: "BUDGET HISTORY",
    type: "read",
    route: "/app/dashboard/IT-dashboard/finance/budget-history",
  },
  IT_REQUEST_BUDGET_BUTTON: {
    value: "it_request_budget_button",
    title: "REQUEST BUDGET",
    type: "write",
    access: "button",
    route: "/app/dashboard/IT-dashboard/finance/budget",
  },

  IT_PAYMENT_SCHEDULE: {
    value: "it_payment_schedule_tab",
    title: "PAYMENT SCHEDULE",
    type: "read",
    route: "/app/dashboard/IT-dashboard/finance/payment-schedule",
  },

  IT_VOUCHER: {
    value: "it_voucher_tab",
    title: "VOUCHER",
    type: "read",
    route: "/app/dashboard/IT-dashboard/finance/voucher",
  },
  IT_REJECT_VOUCHER: {
    value: "it_reject_voucher_tab",
    title: "REJECT VOUCHER",
    type: "read",
    route: "/app/dashboard/IT-dashboard/finance/reject-voucher",
  },
  IT_VOUCHER_HISTORY: {
    value: "it_voucher_history_tab",
    title: "VOUCHER HISTORY",
    type: "read",
    route: "/app/dashboard/IT-dashboard/finance/voucher-history",
  },
  //Data
  IT_AMC_RECORDS: {
    value: "it_amc_records_tab",
    title: "AMC RECORDS",
    type: "read",
    route: "/app/dashboard/IT-dashboard/data/amc-records",
  },
  IT_ASSET_LIST: {
    value: "it_asset_list_tab",
    title: "ASSET LIST",
    type: "read",
    route: "/app/dashboard/IT-dashboard/data/asset-list",
  },
  IT_MONTHLY_INVOICE_REPORTS: {
    value: "it_monthly_invoice_reports_tab",
    title: "MONTHLY INVOICE REPORTS",
    type: "read",
    route: "/app/dashboard/IT-dashboard/data/monthly-invoice-reports",
  },
  IT_MONTHLY_BUDGET_REPORT: {
    value: "it_monthly_budget_report_tab",
    title: "MONTHLY BUDGET REPORT",
    type: "read",
    route: "/app/dashboard/IT-dashboard/data/monthly-budget-report",
  },
  IT_VENDOR: {
    value: "it_vendor_tab",
    title: "VENDOR",
    type: "read",
    route: "/app/dashboard/IT-dashboard/data/vendor",
  },
  //Settings
  IT_BULK_UPLOAD: {
    value: "it_bulk_upload_tab",
    title: "BULK UPLOAD",
    type: "read",
    route: "/app/dashboard/IT-dashboard/settings/bulk-upload",
  },

  IT_SOPS: {
    value: "it_sops_tab",
    title: "SOPS",
    type: "read",
    route: "/app/dashboard/IT-dashboard/settings/sops",
  },

  IT_POLICIES: {
    value: "it_policies_tab",
    title: "POLICIES",
    type: "read",
    route: "/app/dashboard/IT-dashboard/settings/policies",
  },

  // 🟣 Frontend Dashboard

  //Graphs
  FRONTEND_SITE_VISITORS: {
    value: "frontend_site_visitors_chart",
    title: "SITE VISITORS",
    type: "read",
  },
  FRONTEND_DEPARTMENT_EXPENSE: {
    value: "frontend_department_expense_chart",
    title: "DEPARTMENT EXPENSE",
    type: "read",
  },
  FRONTEND_WEBSITE_ISSUES_RAISED: {
    value: "frontend_website_issues_raised_chart",
    title: "WEBSITE ISSUES RAISED",
    type: "read",
  },

  FRONTEND_DEPARTMENT_WISE_COMPLAINTS: {
    value: "frontend_department_wise_complaints_chart",
    title: "DEPARTMENT-WISE COMPLAINTS",
    type: "read",
  },
  FRONTEND_DEPARTMENT_WISE_COMPLAINTS_1: {
    value: "frontend_department_wise_complaints_1_chart",
    title: "DEPARTMENT-WISE COMPLAINTS-1",
    type: "read",
  },
  FRONTEND_UNIT_WISE_DUE_TASKS: {
    value: "frontend_unit_wise_due_tasks_chart",
    title: "UNIT WISE DUE TASKS",
    type: "read",
  },
  FRONTEND_EXECUTIVE_WISE_DUE_TASKS: {
    value: "frontend_executive_wise_due_tasks_chart",
    title: "EXECUTIVE WISE DUE TASKS",
    type: "read",
  },
  FRONTEND_CATEGORY_WISE_TICKETS: {
    value: "frontend_category_wise_tickets_chart",
    title: "CATEGORY WISE TICKETS",
    type: "read",
  },
  FRONTEND_DUE_TICKETS: {
    value: "frontend_due_tickets_chart",
    title: "DUE TICKETS",
    type: "read",
  },

  //Nav cards
  FRONTEND_CREATE_WEBSITE: {
    value: "frontend_create_website_card",
    title: "CREATE WEBSITE",
    type: "read",
    access: "page",
  },
  FRONTEND_EDIT_WEBSITE: {
    value: "frontend_edit_website_card",
    title: "EDIT WEBSITE",
    type: "read",
    access: "page",
  },
  FRONTEND_ACTIVE_WEBSITES: {
    value: "frontend_active_websites_tab",
    title: "ACTIVE WEBSITES",
    type: "read",
    route: "/app/dashboard/frontend-dashboard/websites/active",
  },
  FRONTEND_INACTIVE_WEBSITES: {
    value: "frontend_inactive_websites_tab",
    title: "INACTIVE WEBSITES",
    type: "read",
    route: "/app/dashboard/frontend-dashboard/websites/inactive",
  },
  FRONTEND_NEW_THEMES: {
    value: "frontend_new_themes_card",
    title: "NEW THEMES",
    type: "read",
    access: "page",
  },
  FRONTEND_FINANCE: {
    value: "frontend_finance_card",
    title: "FINANCE",
    type: "read",
    access: "page",
  },
  FRONTEND_DATA: {
    value: "frontend_data_card",
    title: "DATA",
    type: "read",
    access: "page",
  },
  FRONTEND_SETTINGS: {
    value: "frontend_settings_card",
    title: "SETTINGS",
    type: "write",
    access: "page",
  },

  //Pie charts
  FRONTEND_NATION_WISE_SITE_VISITORS: {
    value: "frontend_nation_wise_site_visitors_chart",
    title: "NATION WISE SITE VISITORS",
    type: "read",
  },
  FRONTEND_STATE_WISE_SITE_VISITORS: {
    value: "frontend_state_wise_site_visitors_chart",
    title: "STATE WISE SITE VISITORS",
    type: "read",
  },
  //finance
  FRONTEND_BUDGET: {
    value: "frontend_budget_tab",
    title: "BUDGET",
    type: "read",
    route: "/app/dashboard/frontend-dashboard/finance/budget",
  },
  FRONTEND_BUDGET_HISTORY: {
    value: "frontend_budget_history_tab",
    title: "BUDGET HISTORY",
    type: "read",
    route: "/app/dashboard/frontend-dashboard/finance/budget-history",
  },
  FRONTEND_REQUEST_BUDGET_BUTTON: {
    value: "frontend_request_budget_button",
    title: "REQUEST BUDGET BUTTON",
    type: "write",
    access: "button",
    route: "/app/dashboard/frontend-dashboard/finance/budget",
  },

  FRONTEND_PAYMENT_SCHEDULE: {
    value: "frontend_payment_schedule_tab",
    title: "PAYMENT SCHEDULE",
    type: "read",
    route: "/app/dashboard/frontend-dashboard/finance/payment-schedule",
  },

  FRONTEND_VOUCHER: {
    value: "frontend_voucher_tab",
    title: "VOUCHER",
    type: "read",
    route: "/app/dashboard/frontend-dashboard/finance/voucher",
  },
  FRONTEND_REJECT_VOUCHER: {
    value: "frontend_reject_voucher_tab",
    title: "REJECT VOUCHER",
    type: "read",
    route: "/app/dashboard/frontend-dashboard/finance/reject-voucher",
  },
  FRONTEND_VOUCHER_HISTORY: {
    value: "frontend_voucher_history_tab",
    title: "VOUCHER HISTORY",
    type: "read",
    route: "/app/dashboard/frontend-dashboard/finance/voucher-history",
  },
  //Data
  FRONTEND_LEADS: {
    value: "frontend_leads_tab",
    title: "LEADS",
    type: "read",
    route: "/app/dashboard/frontend-dashboard/data/leads",
  },
  FRONTEND_WEBSITE_ISSUE_REPORTS: {
    value: "frontend_website_issue_reports_tab",
    title: "WEBSITE ISSUE REPORTS",
    type: "read",
    route: "/app/dashboard/frontend-dashboard/data/website-issue-reports",
  },
  FRONTEND_ASSET_LIST: {
    value: "frontend_asset_list_tab",
    title: "ASSET LIST",
    type: "read",
    route: "/app/dashboard/frontend-dashboard/data/asset-list",
  },
  FRONTEND_MONTHLY_INVOICE_REPORTS: {
    value: "frontend_monthly_invoice_reports_tab",
    title: "MONTHLY INVOICE REPORTS",
    type: "read",
    route: "/app/dashboard/frontend-dashboard/data/monthly-invoice-reports",
  },
  FRONTEND_MONTHLY_BUDGET_REPORT: {
    value: "frontend_monthly_budget_report_tab",
    title: "MONTHLY BUDGET REPORT",
    type: "read",
    route: "/app/dashboard/frontend-dashboard/data/monthly-budget-report",
  },

  FRONTEND_VENDOR: {
    value: "frontend_vendor_tab",
    title: "VENDOR",
    type: "read",
    route: "/app/dashboard/frontend-dashboard/data/vendor",
  },

  //Settings
  FRONTEND_BULK_UPLOAD: {
    value: "frontend_bulk_upload_tab",
    title: "BULK UPLOAD",
    type: "read",
    route: "/app/dashboard/frontend-dashboard/settings/bulk-upload",
  },

  FRONTEND_SOPS: {
    value: "frontend_sops_tab",
    title: "SOPS",
    type: "read",
    route: "/app/dashboard/frontend-dashboard/settings/sops",
  },

  FRONTEND_POLICIES: {
    value: "frontend_policies_tab",
    title: "POLICIES",
    type: "read",
    route: "/app/dashboard/frontend-dashboard/settings/policies",
  },

  // Sidebar
  SIDEBAR_DASHBOARD: {
    value: "sidebar_dashboard",
    title: "DASHBOARD",
    type: "read",
    access: "page",
  },
  SIDEBAR_FINANCE_DASHBOARD: {
    value: "sidebar_finance_dashboard",
    title: "FINANCE DASHBOARD",
    type: "read",
    access: "page",
  },
  SIDEBAR_SALES_DASHBOARD: {
    value: "sidebar_sales_dashboard",
    title: "SALES DASHBOARD",
    type: "read",
    access: "page",
  },
  SIDEBAR_HR_DASHBOARD: {
    value: "sidebar_hr_dashboard",
    title: "HR DASHBOARD",
    type: "read",
    access: "page",
  },
  SIDEBAR_FRONTEND_DASHBOARD: {
    value: "sidebar_frontend_dashboard",
    title: "FRONTEND DASHBOARD",
    type: "read",
    access: "page",
  },
  SIDEBAR_ADMIN_DASHBOARD: {
    value: "sidebar_admin_dashboard",
    title: "ADMIN DASHBOARD",
    type: "read",
    access: "page",
  },
  SIDEBAR_MAINTENANCE_DASHBOARD: {
    value: "sidebar_maintenance_dashboard",
    title: "MAINTENANCE DASHBOARD",
    type: "read",
    access: "page",
  },
  SIDEBAR_IT_DASHBOARD: {
    value: "sidebar_it_dashboard",
    title: "IT DASHBOARD",
    type: "read",
    access: "page",
  },
  //Invenstor
 SIDEBAR_INVESTOR_DASHBOARD: {
    value: "sidebar_investor_dashboard",
    title: "INVESTOR DASHBOARD",
    type: "read",
    access: "page",
  },
   INVESTOR_INCOME_EXPENSE_GRAPH: {
    value: "investor_income_expense_graph",
    title: "INVESTOR INCOME V/S EXPENSE GRAPH",
    type: "read",
    access: "page",
    route: "/app/dashboard/investor-dashboard/income-expense",
  },
  INVESTOR_PROJECTED_REVENUE_CARD: {
    value: "investor_projected_revenue_card",
    title: "INVESTOR PROJECTED REVENUE CARD",
    type: "read",
    access: "page",
    route: "/app/dashboard/investor-dashboard/income-expense",
  },
  INVESTOR_PROJECTED_EXPENSE_CARD: {
    value: "investor_projected_expense_card",
    title: "INVESTOR PROJECTED EXPENSE CARD",
    type: "read",
    access: "page",
    route: "/app/dashboard/investor-dashboard/income-expense",
  },
  INVESTOR_PROJECTED_PROFIT_CARD: {
    value: "investor_projected_profit_card",
    title: "INVESTOR PROJECTED PROFIT CARD",
    type: "read",
    access: "page",
    route: "/app/dashboard/investor-dashboard/income-expense",
  },
  INVESTOR_AVERAGE_UNIQUE_CLIENTS_CARD: {
    value: "investor_average_unique_clients_card",
    title: "INVESTOR AVERAGE UNIQUE CLIENTS CARD",
    type: "read",
    access: "page",
    route: "/app/dashboard/investor-dashboard/unique-clients",
  },
  INVESTOR_TOTAL_INVENTORY_CARD: {
    value: "investor_total_inventory_card",
    title: "INVESTOR TOTAL INVENTORY CARD",
    type: "read",
    access: "page",
    route: "/app/dashboard/investor-dashboard",
  },
  INVESTOR_OCCUPIED_INVENTORY_CARD: {
    value: "investor_occupied_inventory_card",
    title: "INVESTOR OCCUPIED INVENTORY CARD",
    type: "read",
    access: "page",
    route: "/app/dashboard/investor-dashboard",
  },
  INVESTOR_PER_SQ_FT_CARD: {
    value: "investor_per_sq_ft_card",
    title: "INVESTOR PER SQ. FT. CARD",
    type: "read",
    access: "page",
    route: "/app/dashboard/investor-dashboard",
  },
  INVESTOR_ASSET_VALUE_OWNED_CARD: {
    value: "investor_asset_value_owned_card",
    title: "INVESTOR ASSET VALUE OWNED CARD",
    type: "read",
    access: "page",
    route: "/app/dashboard/investor-dashboard/real-estate-owned-by-biznest",
  },
  INVESTOR_BIZNEST_3_YEARS_SNAPSHOT: {
    value: "investor_biznest_3_years_snapshot",
    title: "BIZ Nest 3 YEARS SNAPSHOT",
    type: "read",
    access: "page",
    route: "/app/dashboard/investor-dashboard/income-expense",
  },
  INVESTOR_ANNUAL_MONTHLY_MIX_INCOME: {
    value: "investor_annual_monthly_mix_income",
    title: "BIZNEST ANNUAL MONTHLY MIX INCOME FY 2026-27",
    type: "read",
    access: "page",
    route: "/app/dashboard/investor-dashboard/income-expense",
  },
   INVESTOR_UNIQUE_CLIENTS_GRAPH: {
    value: "investor_unique_clients_graph",
    title: "INVESTOR UNIQUE CLIENTS GRAPH",
    type: "read",
    access: "page",
    route: "/app/dashboard/investor-dashboard/unique-clients",
  },
   INVESTOR_SECTOR_WISE_OCCUPANCY: {
    value: "investor_sector_wise_occupancy",
    title: "INVESTOR SECTOR-WISE OCCUPANCY",
    type: "read",
    access: "page",
    route: "/app/dashboard/investor-dashboard/sector-wise-occupancy",
  },
  INVESTOR_AGE_WISE_OCCUPANCY: {
    value: "investor_age_wise_occupancy",
    title: "INVESTOR AGE-WISE OCCUPANCY",
    type: "read",
    access: "page",
    route: "/app/dashboard/investor-dashboard/age-wise-occupancy",
  },
  INVESTOR_GENDER_WISE_OCCUPANCY: {
    value: "investor_gender_wise_occupancy",
    title: "INVESTOR GENDER-WISE OCCUPANCY",
    type: "read",
    access: "page",
    route: "/app/dashboard/investor-dashboard/gender-wise-occupancy",
  },
  INVESTOR_INDIA_WISE_OCCUPANCY: {
    value: "investor_india_wise_occupancy",
    title: "INVESTOR INDIA-WISE OCCUPANCY",
    type: "read",
    access: "page",
    route: "/app/dashboard/investor-dashboard/india-wise-occupancy",
  },
  INVESTOR_REAL_ESTATE_OWNED_BY_BIZNEST_GRAPH: {
    value: "investor_real_estate_owned_by_biznest_graph",
    title: "INVESTOR REAL ESTATE OWNED BY BIZNEST GRAPH",
    type: "read",
    access: "page",
    route: "/app/dashboard/investor-dashboard/real-estate-owned-by-biznest",
  },
  
  // Cafe Finance
  SIDEBAR_CAFE_DASHBOARD: {
    value: "sidebar_cafe_dashboard",
    title: "CAFE DASHBOARD",
    type: "read",
    access: "page",
  },
 CAFE_FINANCE: {
    value: "cafe_finance_card",
    title: "FINANCE",
    type: "read",
    access: "page",
    route: "/app/dashboard/cafe-dashboard/finance",
  },
  CAFE_INVENTORY: {
    value: "cafe_inventory_card",
    title: "INVENTORY",
    type: "read",
    access: "page",
    route: "/app/dashboard/cafe-dashboard/inventory",
  },
  CAFE_OVERALL_INVENTORY_CARD: {
    value: "cafe_overall_inventory_card",
    title: "OVERALL INVENTORY",
    type: "read",
    access: "page",
    route: "/app/dashboard/cafe-dashboard/inventory/overall-inventory",
  },
  CAFE_OVERALL_ST_INVENTORY_CARD: {
    value: "cafe_overall_st_inventory_card",
    title: "OVERALL ST INVENTORY",
    type: "read",
    access: "page",
    route: "/app/dashboard/cafe-dashboard/inventory/overall-st-inventory",
  },
  CAFE_OVERALL_DTC_INVENTORY_CARD: {
    value: "cafe_overall_dtc_inventory_card",
    title: "OVERALL DTC INVENTORY",
    type: "read",
    access: "page",
    route: "/app/dashboard/cafe-dashboard/inventory/overall-dtc-inventory",
  },
  CAFE_INVENTORY_CATEGORY_ITEM_CARD: {
    value: "cafe_inventory_category_item_card",
    title: "CATEGORY & ITEM",
    type: "read",
    access: "page",
    route: "/app/dashboard/cafe-dashboard/inventory/category",
  },
  CAFE_INVENTORY_SUNTECK_UNITS_TABS: {
    value: "cafe_inventory_sunteck_units_tabs",
    title: "SUNTECK KANAKA UNITS",
    type: "read",
    access: "page",
    route: "/app/dashboard/cafe-dashboard/inventory/sunteck-kanaka-units",
  },
  CAFE_INVENTORY_DEMPO_TRADE_CENTRE_UNITS_TABS: {
    value: "cafe_inventory_dempo_trade_centre_units_tabs",
    title: "DEMPO TRADE CENTRE UNITS",
    type: "read",
    access: "page",
    route: "/app/dashboard/cafe-dashboard/inventory/dempo-trade-center",
  },
  CAFE_INVENTORY_CATEGORY_TAB: {
    value: "cafe_inventory_category_tab",
    title: "INVENTORY CATEGORY TAB",
    type: "read",
    access: "page",
    route: "/app/dashboard/cafe-dashboard/inventory/category",
  },
  CAFE_INVENTORY_ITEM_TAB: {
    value: "cafe_inventory_item_tab",
    title: "INVENTORY ITEM TAB",
    type: "read",
    access: "page",
    route: "/app/dashboard/cafe-dashboard/inventory/item",
  },
  CAFE_OVERALL_INVENTORY_TAB: {
    value: "cafe_overall_inventory_tab",
    title: "OVERALL INVENTORY",
    type: "read",
    access: "page",
    route: "/app/dashboard/cafe-dashboard/inventory/overall-inventory",
  },
  CAFE_OVERALL_ST_INVENTORY_TAB: {
    value: "cafe_overall_st_inventory_tab",
    title: "OVERALL ST INVENTORY",
    type: "read",
    access: "page",
    route: "/app/dashboard/cafe-dashboard/inventory/overall-st-inventory",
  },
  CAFE_OVERALL_DTC_INVENTORY_TAB: {
    value: "cafe_overall_dtc_inventory_tab",
    title: "OVERALL DTC INVENTORY",
    type: "read",
    access: "page",
    route: "/app/dashboard/cafe-dashboard/inventory/overall-dtc-inventory",
  },
  CAFE_OVERALL_ST_INVENTORY_ST_UNIT_TAB: {
    value: "cafe_overall_st_unit_tab",
    title: "ST UNIT",
    type: "read",
    access: "page",
    route: "/app/dashboard/cafe-dashboard/inventory/overall-st-inventory/sunteck-kanaka-units",
  },
  CAFE_OVERALL_DTC_INVENTORY_DEMPO_UNIT_TAB: {
    value: "cafe_overall_dtc_unit_tab",
    title: "DEMPO UNIT",
    type: "read",
    access: "page",
    route: "/app/dashboard/cafe-dashboard/inventory/overall-dtc-inventory/dempo-trade-center",
  },
  CAFE_MIX_BAG: {
    value: "cafe_mix_bag_card",
    title: "MIX BAG",
    type: "read",
    access: "page",
    route: "/app/dashboard/cafe-dashboard/mix-bag",
  },
  CAFE_DATA: {
    value: "cafe_data_card",
    title: "DATA",
    type: "read",
    access: "page",
    route: "/app/dashboard/cafe-dashboard/data",
  },
  CAFE_ASSET_LIST: {
    value: "cafe_asset_list_data_tab",
    title: "ASSET LIST",
    type: "read",
    access: "page",
    route: "/app/dashboard/cafe-dashboard/data/asset-list",
  },
  CAFE_MONTHLY_BUDGET_REPORT: {
    value: "cafe_monthly_budget_report_data_tab",
    title: "MONTHLY BUDGET REPORT",
    type: "read",
    access: "page",
    route: "/app/dashboard/cafe-dashboard/data/monthly-budget-report",
  },
  CAFE_MONTHLY_INVOICE_REPORTS: {
    value: "cafe_monthly_invoice_reports_data_tab",
    title: "MONTHLY INVOICE REPORTS",
    type: "read",
    access: "page",
    route: "/app/dashboard/cafe-dashboard/data/monthly-invoice-reports",
  },
  CAFE_VENDOR: {
    value: "cafe_vendor_data_tab",
    title: "VENDOR",
    type: "read",
    access: "page",
    route: "/app/dashboard/cafe-dashboard/data/vendor",
  },
  CAFE_DEPARTMENT_EXPENSE: {
    value: "cafe_department_expense_graph",
    title: "CAFE DEPARTMENT EXPENSE",
    type: "read",
    access: "page",
  },
  CAFE_BUDGET: {
    value: "cafe_budget_tab",
    title: "BUDGET",
    type: "read",
    access: "page",
    route: "/app/dashboard/cafe-dashboard/finance/budget",
  },
  CAFE_BUDGET_HISTORY: {
    value: "cafe_budget_history_tab",
    title: "BUDGET HISTORY",
    type: "read",
    access: "page",
    route: "/app/dashboard/cafe-dashboard/finance/budget-history",
  },
  CAFE_REQUEST_BUDGET_BUTTON: {
    value: "cafe_request_budget_button",
    title: "REQUEST BUDGET BUTTON",
    type: "write",
    access: "button",
    route: "/app/dashboard/cafe-dashboard/finance/budget",
  },
  CAFE_PAYMENT_SCHEDULE: {
    value: "cafe_payment_schedule_tab",
    title: "PAYMENT SCHEDULE",
    type: "read",
    access: "page",
    route: "/app/dashboard/cafe-dashboard/finance/payment-schedule",
  },
  CAFE_VOUCHER: {
    value: "cafe_voucher_tab",
    title: "VOUCHER",
    type: "read",
    access: "page",
    route: "/app/dashboard/cafe-dashboard/finance/voucher",
  },
  CAFE_REJECT_VOUCHER: {
    value: "cafe_reject_voucher_tab",
    title: "REJECT VOUCHER",
    type: "read",
    access: "page",
    route: "/app/dashboard/cafe-dashboard/finance/reject-voucher",
  },
  CAFE_VOUCHER_HISTORY: {
    value: "cafe_voucher_history_tab",
    title: "VOUCHER HISTORY",
    type: "read",
    access: "page",
    route: "/app/dashboard/cafe-dashboard/finance/voucher-history",
  },
  
// LEGAL DASHBOARD
SIDEBAR_LEGAL_DASHBOARD: {
  value: "sidebar_legal_dashboard",
  title: "LEGAL DASHBOARD",
  type: "read",
  access: "page",
},

// Given person by person in Access. Keep the SIDEBAR_ prefix: every LEGAL_ key
// is given to new Legal department admins automatically.
SIDEBAR_LEGAL_DASHBOARD2: {
  value: "sidebar_legal_dashboard2",
  title: "LEGAL DASHBOARD 2",
  type: "read",
  access: "page",
  route: "/app/dashboard/legal-dashboard2",
},

LEGAL_DEPARTMENT_EXPENSE: {
  value: "legal_department_expense_graph",
  title: "LEGAL DEPARTMENT EXPENSE",
  type: "read",
  access: "page",
},

LEGAL_FINANCE: {
  value: "legal_finance_card",
  title: "FINANCE",
  type: "read",
  access: "page",
  route: "/app/dashboard/legal-dashboard/finance",
},

LEGAL_AGREEMENTS: {
  value: "legal_agreements_card",
  title: "AGREEMENTS",
  type: "read",
  access: "page",
  route: "/app/dashboard/legal-dashboard2",
},

LEGAL_LANDLORD_AGREEMENTS: {
  value: "legal_landlord_agreements_tab",
  title: "LANDLORD AGREEMENTS",
  type: "read",
  access: "page",
  route: "/app/dashboard/legal-dashboard/agreements/landlord-agreements",
},

LEGAL_CLIENT_AGREEMENTS: {
  value: "legal_client_agreements_tab",
  title: "CLIENT AGREEMENTS",
  type: "read",
  access: "page",
  route: "/app/dashboard/legal-dashboard/agreements/client-agreements",
},

LEGAL_GENERAL_AGREEMENTS: {
  value: "legal_general_agreements_tab",
  title: "GENERAL AGREEMENTS",
  type: "read",
  access: "page",
  route: "/app/dashboard/legal-dashboard/agreements/general-agreements",
},

LEGAL_COMPLIANCE_AGREEMENTS: {
  value: "legal_compliance_agreements_tab",
  title: "COMPLIANCE AGREEMENTS",
  type: "read",
  access: "page",
  route: "/app/dashboard/legal-dashboard/agreements/compliance-agreements",
},

LEGAL_MIX_BAG: {
  value: "legal_mix_bag_card",
  title: "MIX BAG",
  type: "read",
  access: "page",
  route: "/app/dashboard/legal-dashboard/mix-bag",
},

LEGAL_MIX_BAG_APPROVAL: {
  value: "legal_mix_bag_approval_tab",
  title: "APPROVAL",
  type: "read",
  access: "page",
  route: "/app/dashboard/legal-dashboard/finance",
},

LEGAL_MIX_BAG_DOCUMENTS: {
  value: "legal_mix_bag_documents_tab",
  title: "DOCUMENTS",
  type: "read",
  access: "page",
  route: "/app/dashboard/legal-dashboard/data",
},

LEGAL_MIX_BAG_REPORT: {
  value: "legal_mix_bag_report_tab",
  title: "REPORT",
  type: "read",
  access: "page",
  route: "/app/dashboard/legal-dashboard/data/monthly-budget-report",
},

LEGAL_DATA: {
  value: "legal_data_card",
  title: "DATA",
  type: "read",
  access: "page",
  route: "/app/dashboard/legal-dashboard/data",
},

LEGAL_BUDGET: {
  value: "legal_budget_tab",
  title: "BUDGET",
  type: "read",
  access: "page",
  route: "/app/dashboard/legal-dashboard/finance/budget",
},

LEGAL_BUDGET_HISTORY: {
  value: "legal_budget_history_tab",
  title: "BUDGET HISTORY",
  type: "read",
  access: "page",
  route: "/app/dashboard/legal-dashboard/finance/budget-history",
},

LEGAL_REQUEST_BUDGET_BUTTON: {
  value: "legal_request_budget_button",
  title: "REQUEST BUDGET BUTTON",
  type: "write",
  access: "button",
  route: "/app/dashboard/legal-dashboard/finance/budget",
},

LEGAL_PAYMENT_SCHEDULE: {
  value: "legal_payment_schedule_tab",
  title: "PAYMENT SCHEDULE",
  type: "read",
  access: "page",
  route: "/app/dashboard/legal-dashboard/finance/payment-schedule",
},

LEGAL_VOUCHER: {
  value: "legal_voucher_tab",
  title: "VOUCHER",
  type: "read",
  access: "page",
  route: "/app/dashboard/legal-dashboard/finance/voucher",
},

LEGAL_REJECT_VOUCHER: {
  value: "legal_reject_voucher_tab",
  title: "REJECT VOUCHER",
  type: "read",
  access: "page",
  route: "/app/dashboard/legal-dashboard/finance/reject-voucher",
},

LEGAL_VOUCHER_HISTORY: {
  value: "legal_voucher_history_tab",
  title: "VOUCHER HISTORY",
  type: "read",
  access: "page",
  route: "/app/dashboard/legal-dashboard/finance/voucher-history",
},

LEGAL_ASSET_LIST: {
  value: "legal_asset_list_data_tab",
  title: "ASSET LIST",
  type: "read",
  access: "page",
  route: "/app/dashboard/legal-dashboard/data/asset-list",
},

LEGAL_MONTHLY_BUDGET_REPORT: {
  value: "legal_monthly_budget_report_data_tab",
  title: "MONTHLY BUDGET REPORT",
  type: "read",
  access: "page",
  route: "/app/dashboard/legal-dashboard/data/monthly-budget-report",
},

LEGAL_MONTHLY_INVOICE_REPORTS: {
  value: "legal_monthly_invoice_reports_data_tab",
  title: "MONTHLY INVOICE REPORTS",
  type: "read",
  access: "page",
  route: "/app/dashboard/legal-dashboard/data/monthly-invoice-reports",
},

LEGAL_VENDOR: {
  value: "legal_vendor_data_tab",
  title: "VENDOR",
  type: "read",
  access: "page",
  route: "/app/dashboard/legal-dashboard/data/vendor",
},

  SIDEBAR_TICKETS: {
    value: "sidebar_tickets",
    title: "TICKETS",
    type: "read",
    access: "page",
  },
  SIDEBAR_MEETINGS: {
    value: "sidebar_meetings",
    title: "MEETINGS",
    type: "read",
    access: "page",
  },
  SIDEBAR_TASKS: {
    value: "sidebar_tasks",
    title: "TASKS",
    type: "read",
    access: "page",
  },
  SIDEBAR_PERFORMANCE: {
    value: "sidebar_performance",
    title: "PERFORMANCE",
    type: "read",
    access: "page",
  },
  SIDEBAR_VISITORS: {
    value: "sidebar_visitors",
    title: "VISITORS",
    type: "read",
    access: "page",
  },
  SIDEBAR_CALENDAR: {
    value: "sidebar_calendar",
    title: "CALENDAR",
    type: "read",
    access: "page",
  },
  SIDEBAR_ACCESS: {
    value: "sidebar_access",
    title: "ACCESS",
    type: "read",
    access: "page",
  },
  SIDEBAR_NOTIFICATIONS: {
    value: "sidebar_notifications",
    title: "NOTIFICATIONS",
    type: "read",
    access: "page",
  },
  SIDEBAR_PROFILE: {
    value: "sidebar_profile",
    title: "PROFILE",
    type: "read",
    access: "page",
  },
  SIDEBAR_REPORTS: {
    value: "sidebar_reports",
    title: "REPORTS",
    type: "read",
    access: "page",
  },
  SIDEBAR_PRINTOUTS: {
    value: "sidebar_printouts",
    title: "PRINTOUT",
    type: "read",
    access: "page",
  },
  SIDEBAR_ASSETS: {
    value: "sidebar_assets",
    title: "ASSETS",
    type: "read",
    access: "page",
  },
  SIDEBAR_CHAT: {
    value: "sidebar_chat",
    title: "CHAT",
    type: "read",
    access: "page",
  },
  SIDEBAR_LOGS: {
    value: "sidebar_logs",
    title: "LOGS",
    type: "read",
    access: "page",
  },

  ACCESS_PERMISSIONS: {
    value: "access_permissions",
    title: "ACCESS PERMISSIONS",
    access: "page",
    type: "write",
  },

  //PROFILE
  PROFILE_MY_PROFILE: {
    value: "my_profile",
    title: "MY PROFILE",
    route: "/app/profile/my-profile",
    type: "read",
  },

  PROFILE_CHANGE_PASSWORD: {
    value: "change_password",
    title: "CHANGE PASSWORD",
    route: "/app/profile/change-password",
    type: "read",
  },

  PROFILE_PERMISSIONS: {
    value: "permissions",
    title: "PERMISSIONS",
    route: "/app/profile/permissions",
    type: "read",
  },
  PROFILE_HR: {
    value: "hr",
    title: "HR",
    route: "/app/profile/hr",
    type: "read",
  },
  PROFILE_ASSETS: {
    value: "assets",
    title: "ASSETS",
    route: "/app/profile/assets",
    type: "read",
  },

  PROFILE_MY_MEETINGS: {
    value: "my_meetings",
    title: "MY MEETINGS",
    route: "/app/profile/my-meetings",
    type: "read",
  },

  PROFILE_TICKETS_HISTORY: {
    value: "tickets_history",
    title: "TICKETS HISTORY",
    route: "/app/profile/tickets-history",
    type: "read",
  },
};
