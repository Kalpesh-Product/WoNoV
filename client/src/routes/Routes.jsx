import { Navigate, Outlet, createBrowserRouter } from "react-router-dom";
import MainLayout from "../layouts/MainLayout";
import AuthLayout from "../layouts/AuthLayout";
import LoginPage from "../pages/LoginPage/LoginPage";
import PersistLogin from "../layouts/PersistLogin";

// Import main pages
import Dashboard from "../pages/Dashboard/Dashboard";
//import Reports from "../pages/Reports";
import Calender from "../pages/Calendar";
import Access from "../pages/Access/Access";
import AccessProfile from "../pages/Access/AccessProfile";
import Notifications from "../pages/Notifications";
import Chat from "../pages/Chat";
import LogAccess from "../pages/Logs/LogAccess";
import LogPermissions from "../pages/Logs/LogPermissions";
import LogModuleLogs from "../pages/Logs/LogModuleLogs";
import Profile from "../pages/Profile/Profile";

//Reports Pages
import ReportsLayout from "../pages/Reports/ReportsLayout";
import ReportsDashboard from "../pages/Reports/ReportsDashboard";
import ReportsSection from "../pages/Reports/ReportsSection";
import DepartmentReportCommon from "../pages/Reports/DepartmentReportCommon";

// Import tickets pages
import TicketDashboard from "../pages/Tickets/TicketDashboard";
import ManageTickets from "../pages/Tickets/ManageTickets";
import TeamMembers from "../pages/Tickets/TeamMembers";
import TicketReports from "../pages/Tickets/TicketReports";
import RaiseTicket from "../pages/Tickets/RaiseTicket";
import TicketSettingsnew from "../pages/Tickets/TicketSettingsnew";
import TicketSettingsHome from "../pages/Tickets/TicketSettingsHome";
import DepartmentTicketSettings from "../pages/Tickets/DepartmentTicketSettings";

// Test page
import TestPage from "../pages/Test/TestPage";
import TicketLayout from "../pages/Tickets/TicketLayout";
import Compliances from "../pages/Dashboard/HrDashboard/Complaince/Compliances";
import DashboardLayout from "../pages/Dashboard/DashboardLayout";
import FrontendDashboard from "../pages/Dashboard/FrontendDashboard/FrontendDashboard";
import HrDashboard from "../pages/Dashboard/HrDashboard/HrDashboard";
import HrLayout from "../pages/Dashboard/HrDashboard/HrLayout";
import ViewEmployees from "../pages/Dashboard/HrDashboard/Complaince/ViewEmployees";
import OnBoarding from "../pages/Dashboard/HrDashboard/OnBoarding/OnBoarding";
import EmployeeOnboard from "../pages/Dashboard/HrDashboard/OnBoarding/EmployeeOnboard";
import MemberOnboard from "../pages/Dashboard/HrDashboard/OnBoarding/MemberOnboard";
import VendorOnboard from "../pages/Dashboard/HrDashboard/OnBoarding/VendorOnboard";
import EmployeeDetail from "../pages/Dashboard/HrDashboard/Complaince/EmployeeDetail/EmployeeDetails";
import EditDetails from "../pages/Dashboard/HrDashboard/Complaince/EmployeeDetail/EditDetails";
import Attendance from "../pages/Dashboard/HrDashboard/Complaince/EmployeeDetail/Attendance";
import Leaves from "../pages/Dashboard/HrDashboard/Complaince/EmployeeDetail/Leaves";
import Agreements from "../pages/Dashboard/HrDashboard/Complaince/EmployeeDetail/Agreements";
import KPI from "../pages/Dashboard/HrDashboard/Complaince/EmployeeDetail/KPI";
import KRA from "../pages/Dashboard/HrDashboard/Complaince/EmployeeDetail/KRA";
import Data from "../pages/Dashboard/HrDashboard/Data/HRData";
import JobApplicationList from "../pages/Dashboard/HrDashboard/Data/JobApplicationList";
import HrFinance from "../pages/Dashboard/HrDashboard/Finance/HrFinance";
import HrBudget from "../pages/Dashboard/HrDashboard/Finance/HrBudget";
import HrPayment from "../pages/Dashboard/HrDashboard/Finance/HrPayment";
import HrSettings from "../pages/Dashboard/HrDashboard/HrSettings/HrSettings";
import CompanyLogo from "../pages/Dashboard/HrDashboard/HrSettings/CompanyLogo";
import HrSettingsDepartments from "../pages/Dashboard/HrDashboard/HrSettings/HrSettingsDepartments";
import WorkLocations from "../pages/Dashboard/HrDashboard/HrSettings/WorkLocations";
import LeaveType from "../pages/Dashboard/HrDashboard/HrSettings/LeaveType";
import HrSettingsPolicies from "../pages/Dashboard/HrDashboard/HrSettings/HrSettingsPolicies";
import HrSOP from "../pages/Dashboard/HrDashboard/HrSettings/HrSOP";
import EmployeeType from "../pages/Dashboard/HrDashboard/HrSettings/EmployeeType";
import Shifts from "../pages/Dashboard/HrDashboard/HrSettings/Shifts";
import Payslip from "../pages/Dashboard/HrDashboard/Complaince/EmployeeDetail/Payslip";
import HolidaysEvents from "../pages/Dashboard/HrDashboard/Complaince/HoildaysEvents";
import ViewVendors from "../pages/Dashboard/HrDashboard/Complaince/ViewVendors";
import HrPayroll from "../pages/Dashboard/HrDashboard/Finance/HrPayroll";
import PayrollSummary from "../pages/Dashboard/HrDashboard/Finance/PayrollSummary";
import PayrollEntry from "../pages/Dashboard/HrDashboard/Finance/PayrollEntry";
import MonthlyAttendanceSummary from "../pages/Dashboard/HrDashboard/Mixbag/MonthlyAttendanceSummary";
import HrReportDirectory from "../pages/Dashboard/HrDashboard/Mixbag/HrReportDirectory";
import PaidUnpaidLeaveReport from "../pages/Dashboard/HrDashboard/Mixbag/PaidUnpaidLeaveReport";
import CurrentLeaveBalanceReport from "../pages/Dashboard/HrDashboard/Mixbag/CurrentLeaveBalanceReport";
import LeaveHistoryReport from "../pages/Dashboard/HrDashboard/Mixbag/LeaveHistoryReport";
import HrPayslips from "../pages/Dashboard/HrDashboard/Mixbag/HrPayslips";
import CompensationStructure from "../pages/Dashboard/HrDashboard/OnBoarding/CompensationStructure";
import HrReports from "../pages/Dashboard/HrDashboard/Data/Reports";
import ComapanyHandbook from "../pages/Dashboard/HrDashboard/Complaince/CompanyHandbook";
import CompanySettings from "../pages/Dashboard/HrDashboard/Complaince/CompanySection/CompanySettings";
import StructureWorkforce from "../pages/Dashboard/HrDashboard/Complaince/CompanySection/StructureWorkforce";
import CalendarActivities from "../pages/Dashboard/HrDashboard/Complaince/CompanySection/CalendarActivities";
import TemplatesConfiguration from "../pages/Dashboard/HrDashboard/Complaince/CompanySection/TemplatesConfiguration";
import MeetingLayout from "../pages/Meetings/MeetingLayout";
import MeetingDashboard from "../pages/Meetings/MeetingDashboard";
import BookMeetings from "../pages/Meetings/BookMeetings";
import ManageMeetings from "../pages/Meetings/ManageMeetings";
import MeetingSettings from "../pages/Meetings/MeetingSettings";
import Reviews from "../pages/Meetings/Reviews";
import MeetingCalendar from "../pages/Meetings/Calendar";
import MeetingReports from "../pages/Meetings/MeetingReports";
import MeetingFormLayout from "../pages/Meetings/MeetingFormLayout";
import FrontendLayout from "../pages/Dashboard/FrontendDashboard/FrontendLayout";
import FrontendData from "../pages/Dashboard/FrontendDashboard/Data/FrontendData";
import FrontendLeads from "../pages/Dashboard/FrontendDashboard/Data/FrontendLeads";
import FrontendWebsiteIssueReports from "../pages/Dashboard/FrontendDashboard/Data/FrontendWebsiteIssueReports";
import FrontendFinLayout from "../pages/Dashboard/FrontendDashboard/FrontendFinance/FrontendFinLayout";
import FrontendBudget from "../pages/Dashboard/FrontendDashboard/FrontendFinance/FrontendBudget";
import FrontendPayment from "../pages/Dashboard/FrontendDashboard/FrontendFinance/FrontendPayment";
import ThemeGrid from "../pages/Dashboard/FrontendDashboard/WebsiteBuilder/ThemeGrid";
import ViewTheme from "../pages/Dashboard/FrontendDashboard/WebsiteBuilder/ViewTheme";
import PageDemo from "../pages/Dashboard/FrontendDashboard/WebsiteBuilder/PageDemo";
import FrontendSettings from "../pages/Dashboard/FrontendDashboard/FrontendSettings/FrontendSettings";
import FrontendBulkUpload from "../pages/Dashboard/FrontendDashboard/FrontendSettings/BulkUpload";
import AssetsLayout from "../pages/Assets/AssetsLayout";
import AssetsDashboard from "../pages/Assets/AssetsDashboard";
import AssetsMixBag from "../pages/Assets/AssetsMixBag";
import AssignAssets from "../pages/Assets/ManageAssets/AssignAssets";
import ManageAssets from "../pages/Assets/ManageAssets/ManageAssets";
import AssignedAssets from "../pages/Assets/ManageAssets/AssignedAssets";
import UnassignedAssets from "../pages/Assets/ManageAssets/UnassignedAssets";
import Approvals from "../pages/Assets/ManageAssets/Approvals";
import AssetReports from "../pages/Assets/Reports/AssetReports";
import AssetsCategoriesLayout from "../pages/Assets/AssetsCategory/AssetsCategoriesLayout";
import AssetsCategories from "../pages/Assets/AssetsCategory/AssetsCategories";
import AssetsSubCategories from "../pages/Assets/AssetsCategory/AssetsSubCategories";
import ListOfAssets from "../pages/Assets/AssetsCategory/ListOfAssets";
import AssetsSettings from "../pages/Assets/AssetsSettings/AssetsSettings";
import AssetsBulkUpload from "../pages/Assets/AssetsSettings/BulkUpload";
import TasksLayout from "../pages/Tasks/TasksLayout";
import TasksDashboard from "../pages/Tasks/TasksDashboard";
import MyTaskListLayout from "../pages/Tasks/My-Tasklist/MyTaskListLayout";
import DailyTasks from "../pages/Tasks/My-Tasklist/DailyTasks";
import TeamMember from "../pages/Tasks/TeamMembers/TeamMember";
import ProjectList from "../pages/Tasks/ProjectList/ProjectList";
import EditProject from "../pages/Tasks/ProjectList/EditProject";
import TaskReportLayout from "../pages/Tasks/TaskReports.jsx/TaskReportLayout";
import MyTaskReports from "../pages/Tasks/TaskReports.jsx/MyTaskReports";
import AssignedTaskReports from "../pages/Tasks/TaskReports.jsx/AssignedTaskReports";
import DepartmentTaskReports from "../pages/Tasks/TaskReports.jsx/DepartmentTaskReports";
import SalesDashboardLayout from "../pages/Dashboard/SalesDashboard/SalesDashboardLayout";
import SalesDashboard from "../pages/Dashboard/SalesDashboard/SalesDashboard";
import SalesDashboard1 from "../pages/Dashboard/SalesDashboard/SalesDashboard1";
import VirtualOfficeDashboard from "../pages/Dashboard/SalesDashboard/VerticalDashboards/VirtualOfficeDashboard";
import CoWorkingDashboard from "../pages/Dashboard/SalesDashboard/VerticalDashboards/CoWorkingDashboard";
import MeetingRoomDashboard from "../pages/Dashboard/SalesDashboard/VerticalDashboards/MeetingRoomDashboard";
import DayPassDashboard from "../pages/Dashboard/SalesDashboard/VerticalDashboards/DayPassDashboard";
import WorkationDashboard from "../pages/Dashboard/SalesDashboard/VerticalDashboards/WorkationDashboard";
import AlternateChannelDashboard from "../pages/Dashboard/SalesDashboard/VerticalDashboards/AlternateChannelDashboard";
import SidebarDropdown from "../components/SidebarDropdown";
import TotalRevenueLayout from "../pages/Dashboard/SalesDashboard/TotalRevenueLayout";
import TotalRevenue from "../pages/Dashboard/SalesDashboard/TotalRevenue";
import ViewTemplate from "../pages/Dashboard/HrDashboard/Data/ViewTemplate";
import CoWorking from "../pages/Dashboard/SalesDashboard/CoWorking";
import MeetingRevenue from "../pages/Dashboard/SalesDashboard/MeetingRevenue";
import VirtualOffice from "../pages/Dashboard/SalesDashboard/VirtualOffice";
import Workations from "../pages/Dashboard/SalesDashboard/Workations";
import AltRevenues from "../pages/Dashboard/SalesDashboard/AltRevenues";
import ClientInvoicingLayout from "../pages/Dashboard/FinanceDashboard/Billing/ClientInvoicingLayout";  
import CentralManagement from "../pages/Dashboard/FinanceDashboard/CentralManagement";
import ClientsLayout from "../pages/Dashboard/SalesDashboard/ClientsLayout";
import ViewClients from "../pages/Dashboard/SalesDashboard/ViewClients";
import ClientOnboarding from "../pages/Dashboard/SalesDashboard/ClientOnboarding";
import ActualBusinessRevenue from "../pages/Dashboard/SalesDashboard/ActualBusiness/ActualBusinessRevenue";
import RevenueTarget from "../pages/Dashboard/SalesDashboard/RevenueTarget/RevenueTarget";
import ViewClientLayout from "../pages/Dashboard/SalesDashboard/ViewClients/ViewClientLayout";
import ClientDetails from "../pages/Dashboard/SalesDashboard/ViewClients/ClientDetails";
import Desks from "../pages/Dashboard/SalesDashboard/ViewClients/Desks";
import ClientRevenue from "../pages/Dashboard/SalesDashboard/ViewClients/ClientRevenue";
import ExternalClientRevenue from "../pages/Dashboard/SalesDashboard/ViewClients/ExternalClientRevenue";
import OpenDeskRevenue from "../pages/Dashboard/SalesDashboard/ViewClients/OpenDeskRevenue";
import ClientMembers from "../pages/Dashboard/SalesDashboard/ViewClients/ClientMembers";
import ExternalClientMembers from "../pages/Dashboard/SalesDashboard/ViewClients/ExternalClientMembers";
import CoWorkingSeats from "../pages/Dashboard/SalesDashboard/CoWorkingSeats/CoWorkingSeats";
import CheckAvailability from "../pages/Dashboard/SalesDashboard/CoWorkingSeats/CheckAvailability";
import ViewAvailability from "../pages/Dashboard/SalesDashboard/CoWorkingSeats/ViewAvailability";
import UniqueLeads from "../pages/Dashboard/SalesDashboard/UniqueLeads";
import SalesFinance from "../pages/Dashboard/SalesDashboard/SalesFinance/SalesFinance";
import SalesBudget from "../pages/Dashboard/SalesDashboard/SalesFinance/SalesBudget";
import SalesPayment from "../pages/Dashboard/SalesDashboard/SalesFinance/SalesPayment";
import UniqueClients from "../pages/Dashboard/SalesDashboard/UniqueClients";
import MemberDetails from "../pages/Dashboard/SalesDashboard/ViewClients/MemberDetails";
import SalesMixBag from "../pages/Dashboard/SalesDashboard/SalesMixBag";
import SalesPartners from "../pages/Dashboard/SalesDashboard/SalesPartners";
import ExternalClient from "../pages/Dashboard/SalesDashboard/ExternalClient";
import InternalMeetingsDashboard from "../pages/Dashboard/SalesDashboard/InternalMeetingsDashboard";
import ExternalClientCompanies from "../pages/Dashboard/SalesDashboard/ExternalClientCompanies";
import VisitorDetails from "../pages/Dashboard/SalesDashboard/ViewClients/VisitorDetails";
import ExternalClientLayout from "../pages/Dashboard/SalesDashboard/ExternalClientLayout";
import ExternalCompanyMeetings from "../pages/Dashboard/SalesDashboard/ExternalCompanyMeetings";
import EarningsLayout from "../pages/Dashboard/SalesDashboard/EarningsLayout";
import FinanceDashboard from "../pages/Dashboard/FinanceDashboard/FinanceDashboard";
import FinanceDashboard1 from "../pages/Dashboard/FinanceDashboard/financeDashboard1";
import FinanceDashboard1Mustaro from "../pages/Dashboard/FinanceDashboard/FinanceDashboard1Mustaro";
import FinanceDashboard1Dempo from "../pages/Dashboard/FinanceDashboard/FinanceDashboard1Dempo";

import InvestorDashboard from "../pages/Dashboard/InvestorDashboard/InvestorDashboard";
import AdminstartionLayout from "../pages/Dashboard/AdminDashboard/AdminstartionLayout";
import AdminDashboard from "../pages/Dashboard/AdminDashboard/AdminDashboard";
import MaintainanceLayout from "../pages/Dashboard/MaintainanceDashboard/MaintainanceLayout";
import MaintainanceDashboard from "../pages/Dashboard/MaintainanceDashboard/MaintainanceDashboard";
import Sops from "../pages/Dashboard/FrontendDashboard/FrontendSettings/Sops";
import Policies from "../pages/Dashboard/FrontendDashboard/FrontendSettings/Policies";
import HrSops from "../pages/Dashboard/HrDashboard/HrSettings/HrSops";
import HrPolicies from "../pages/Dashboard/HrDashboard/HrSettings/HrPolicies";
import SalesSettings from "../pages/Dashboard/SalesDashboard/SalesSettings/SalesSettings";
import SalesSops from "../pages/Dashboard/SalesDashboard/SalesSettings/SalesSops";
import SalesPolicies from "../pages/Dashboard/SalesDashboard/SalesSettings/SalesPolicies";
import BulkUploadSales from "../pages/Dashboard/SalesDashboard/SalesSettings/BulkUploadSales";
import HrCommonLayout from "../pages/HR/HrCommonLayout";
import HrCommonAttendance from "../pages/HR/HrCommonAttendance";
import HrCommonLeaves from "../pages/HR/HrCommonLeaves";
import HrCommonAgreements from "../pages/HR/HrCommonAgreements";
import HrCommonPayslips from "../pages/HR/HrCommonPayslips";
import Unauthorized from "../pages/Unauthorized";
import VisitorLayout from "../pages/Visitors/VisitorLayout";
import VisitorDashboard from "../pages/Visitors/VisitorDashboard";
import AddVisitor from "../pages/Visitors/Forms/AddVisitor";
import ManageVisitors from "../pages/Visitors/ManageVisitors";
import VisitorHistory from "../pages/Visitors/VisitorHistory";
import VisitorTeamMembers from "../pages/Visitors/VisitorTeamMembers";
import VisitorReports from "../pages/Visitors/VisitorReports";
import VisitorReviews from "../pages/Visitors/VisitorReviews";
import VisitorMixBag from "../pages/Visitors/VisitorMixBag";
import RepeatDayPass from "../pages/Visitors/RepeatDayPass";
//import VisitorSettings from "../pages/Visitors/VisitorSettings/VisitorSettings";
import RepeatExternalCompaanies from "../pages/Visitors/RepeatExternalCompaanies";
import ConvertInternalVisitors from "../pages/Visitors/ConvertInternalVisitors";
import RepeatInternalVisitors from "../pages/Visitors/RepeatInternalVisitors";
import VisitorBulkUpload from "../pages/Visitors/VisitorSettings/VisitorBulkUpload";
import PrintoutLayout from "../pages/Printout/PrintoutLayout";
import PrintoutDashboard from "../pages/Printout/PrintoutDashboard";
import AddPrintout from "../pages/Printout/AddPrintout";
import ManagePrintout from "../pages/Printout/ManagePrintout";
import ReportPrintout from "../pages/Printout/ReportPrintout";
import ProfileLayout from "../pages/Profile/ProfileLayout";
import MyProfile from "../pages/Profile/MyProfile";
import ChangePassword from "../pages/Profile/ChangePassword";
import AccessGrant from "../pages/Profile/AccessGrant";
import MyAssets from "../pages/Profile/MyAssets";
import MeetingRoomCredits from "../pages/Profile/MeetingRoomCredits";
import TicketsHistory from "../pages/Profile/TicketsHistory";
import EditTemplate from "../pages/Dashboard/FrontendDashboard/WebsiteBuilder/EditTemplate";
import ItLayout from "../pages/Dashboard/ItDashboard/ItLayout";
import ItDashboard from "../pages/Dashboard/ItDashboard/ItDashboard";
import AdminAnnualExpenses from "../pages/Dashboard/AdminDashboard/AdminAnnualExpenses";
import AdminInventory from "../pages/Dashboard/AdminDashboard/AdminInventory";
import AdminFinance from "../pages/Dashboard/AdminDashboard/AdminFinance/AdminFinance";
import AdminBudget from "../pages/Dashboard/AdminDashboard/AdminFinance/AdminBudget";
import AdminPayment from "../pages/Dashboard/AdminDashboard/AdminFinance/AdminPayment";
import AdminData from "../pages/Dashboard/AdminDashboard/AdminData/AdminData";
import AdminAssetList from "../pages/Dashboard/AdminDashboard/AdminData/AdminAssetList";
import AdminVendorDatabase from "../pages/Dashboard/AdminDashboard/AdminData/AdminVendorDatabase";
import AdminElectricityExpenses from "../pages/Dashboard/AdminDashboard/AdminData/AdminElectricityExpenses";
import AdminMonthlyInvoiceReports from "../pages/Dashboard/AdminDashboard/AdminData/AdminMonthlyInvoiceReports";
import AdminSettings from "../pages/Dashboard/AdminDashboard/AdminSettings/AdminSettings";
import AdminBulkUpload from "../pages/Dashboard/AdminDashboard/AdminSettings/AdminBulkUpload";
import AdminSops from "../pages/Dashboard/AdminDashboard/AdminSettings/AdminSops";
import AdminPolicies from "../pages/Dashboard/AdminDashboard/AdminSettings/AdminPolicies";
import MaintenanceAnnualExpenses from "../pages/Dashboard/MaintainanceDashboard/MaintenanceAnnualExpenses";
import Inventory from "../pages/Dashboard/MaintainanceDashboard/Inventory";
import InventoryRecordHistory from "../pages/Dashboard/MaintainanceDashboard/InventoryRecordHistory";
import MaintenanceFinance from "../pages/Dashboard/MaintainanceDashboard/MaintenanceFinance/MaintenanceFinance";
import MaintenanceInventoryTabs from "../pages/Dashboard/MaintainanceDashboard/MaintenanceInventoryTabs";
import MaintenanceInventoryCard from "../pages/Dashboard/MaintainanceDashboard/MaintenanceInventorycard";
import MaintenanceBudget from "../pages/Dashboard/MaintainanceDashboard/MaintenanceFinance/MaintenanceBudget";
import MaintenancePayment from "../pages/Dashboard/MaintainanceDashboard/MaintenanceFinance/MaintenancePayment";
import MaintenanceData from "../pages/Dashboard/MaintainanceDashboard/MaintenanceData/MaintenanceData";
import MaintenanceAssetList from "../pages/Dashboard/MaintainanceDashboard/MaintenanceData/MaintenanceAssetList";
import MaintenanceVendorReports from "../pages/Dashboard/MaintainanceDashboard/MaintenanceData/MaintenanceVendorReports";
import MaintenanceAmcRecords from "../pages/Dashboard/MaintainanceDashboard/MaintenanceData/MaintenanceAmcRecords";
import MaintenanceMonthlyInvoice from "../pages/Dashboard/MaintainanceDashboard/MaintenanceData/MaintenanceMonthlyInvoice";
import MaintenanceSettings from "../pages/Dashboard/MaintainanceDashboard/MaintenanceSettings/MaintenanceSettings";
import MaintenanceBulkUpload from "../pages/Dashboard/MaintainanceDashboard/MaintenanceSettings/MaintenanceBulkUpload";
import MaintenanceSops from "../pages/Dashboard/MaintainanceDashboard/MaintenanceSettings/MaintenanceSops";
import MaintenancePolicies from "../pages/Dashboard/MaintainanceDashboard/MaintenanceSettings/MaintenancePolicies";
import ItAnnualExpenses from "../pages/Dashboard/ItDashboard/ItAnnualExpenses";
import ItInventory from "../pages/Dashboard/ItDashboard/ItInventory";
import ItFinance from "../pages/Dashboard/ItDashboard/ItFinance/ItFinance";
import ItBudget from "../pages/Dashboard/ItDashboard/ItFinance/ItBudget";
import ItPayment from "../pages/Dashboard/ItDashboard/ItFinance/ItPayment";
import ItData from "../pages/Dashboard/ItDashboard/ItData/ItData";
import ItAssetList from "../pages/Dashboard/ItDashboard/ItData/ItAssetList";
import ItVendorReports from "../pages/Dashboard/ItDashboard/ItData/ItVendorReports";
import ItAmcRecords from "../pages/Dashboard/ItDashboard/ItData/ItAmcRecords";
import ItMonthlyInvoice from "../pages/Dashboard/ItDashboard/ItData/ItMonthlyInvoice";
import ItSettings from "../pages/Dashboard/ItDashboard/ItSettings/ItSettings";
import ItBulkUpload from "../pages/Dashboard/ItDashboard/ItSettings/ItBulkUpload";
import ItSops from "../pages/Dashboard/ItDashboard/ItSettings/ItSops";
import ItPolicies from "../pages/Dashboard/ItDashboard/ItSettings/ItPolicies";
import AdminOffices from "../pages/Dashboard/AdminDashboard/AdminOffices/AdminOffices";
import AdminExpenses from "../pages/Dashboard/AdminDashboard/AdminExpenses/AdminExpenses";
import AdminOfficeLayout from "../pages/Dashboard/AdminDashboard/AdminOffices/AdminOfficesLayout";
import AdminOfficesLayout from "../pages/Dashboard/AdminDashboard/AdminOffices/AdminOfficesLayout";
import AdminOfficesOccupied from "../pages/Dashboard/AdminDashboard/AdminOffices/AdminOfficesOccupied";
import AdminOfficesClear from "../pages/Dashboard/AdminDashboard/AdminOffices/AdminOfficesClear";
import AdminExpensesLayout from "../pages/Dashboard/AdminDashboard/AdminExpenses/AdminExpensesLayout";
import AdminExpensesOccupied from "../pages/Dashboard/AdminDashboard/AdminExpenses/AdminExpensesOccupied";
import AdminExpensesClear from "../pages/Dashboard/AdminDashboard/AdminExpenses/AdminExpensesClear";
import MaintenanceOffices from "./../pages/Dashboard/MaintainanceDashboard/MaintenanceOffices/MaintenanceOffices";
import MaintenanceOfficesLayout from "./../pages/Dashboard/MaintainanceDashboard/MaintenanceOffices/MaintenanceOfficesLayout";
import MaintenanceOfficesOccupied from "./../pages/Dashboard/MaintainanceDashboard/MaintenanceOffices/MaintenanceOfficesOccupied";
import MaintenanceOfficesClear from "./../pages/Dashboard/MaintainanceDashboard/MaintenanceOffices/MaintenanceOfficesClear";
import MaintenanceExpenses from "./../pages/Dashboard/MaintainanceDashboard/MaintenanceExpenses/MaintenanceExpenses";
import MaintenanceExpensesLayout from "./../pages/Dashboard/MaintainanceDashboard/MaintenanceExpenses/MaintenanceExpensesLayout";
import MaintenanceExpensesOccupied from "./../pages/Dashboard/MaintainanceDashboard/MaintenanceExpenses/MaintenanceExpensesOccupied";
import MaintenanceExpensesClear from "./../pages/Dashboard/MaintainanceDashboard/MaintenanceExpenses/MaintenanceExpensesClear";
import ItOffices from "./../pages/Dashboard/ItDashboard/ItOffices/ItOffices";
import ItOfficesLayout from "./../pages/Dashboard/ItDashboard/ItOffices/ItOfficesLayout";
import ItOfficesOccupied from "./../pages/Dashboard/ItDashboard/ItOffices/ItOfficesOccupied";
import ItOfficesClear from "./../pages/Dashboard/ItDashboard/ItOffices/ItOfficesClear";
import ItExpenses from "./../pages/Dashboard/ItDashboard/ItExpenses/ItExpenses";
import ItExpensesLayout from "./../pages/Dashboard/ItDashboard/ItExpenses/ItExpensesLayout";
import ItExpensesOccupied from "./../pages/Dashboard/ItDashboard/ItExpenses/ItExpensesOccupied";
import ItExpensesClear from "./../pages/Dashboard/ItDashboard/ItExpenses/ItExpensesClear";
import ItPerSqExpense from "../pages/Dashboard/ItDashboard/ItPerSqExpense";
import ItPerSqInternetExpense from "../pages/Dashboard/ItDashboard/ItPerSqInternetExpense";
import AdminPerSqFtExpense from "../pages/Dashboard/AdminDashboard/AdminPerSqFtExpense";
import AdminPerSqFtElectricityExpense from "../pages/Dashboard/AdminDashboard/AdminPerSqFtElectricityExpense";
import AdminExecutiveExpenses from "../pages/Dashboard/AdminDashboard/AdminExecutiveExpenses";
import MaintenancePerSqFtExpense from "../pages/Dashboard/MaintainanceDashboard/MaintenancePerSqFtExpense";
import MaintenanceAssets from "../pages/Dashboard/MaintainanceDashboard/MaintenanceAssets";
import NotFoundPage from "../pages/NotFoundPage";
import AdminMixBag from "../pages/Dashboard/AdminDashboard/AdminMixBag";
import AdminTeamMembersSchedule from "../pages/Dashboard/AdminDashboard/AdminTeamMembersSchedule";
import HousekeepingTeamMembersSchedule from "../pages/Dashboard/AdminDashboard/HousekeepingTeamMembersSchedule";
import AdminHolidaysEvents from "../pages/Dashboard/AdminDashboard/AdminHolidaysEvents";
import AdminClientsList from "../pages/Dashboard/AdminDashboard/AdminClientsList";
import AdminTeamMembersCalendar from "../pages/Dashboard/AdminDashboard/AdminTeamMembersCalendar";
import HousekeepingTeamMembersCalendar from "../pages/Dashboard/AdminDashboard/HousekeepingTeamMembersCalendar";
import AdminClientMembersLayout from "../pages/Dashboard/AdminDashboard/AdminClientMembersLayout";
import AdminClientDetails from "../pages/Dashboard/AdminDashboard/AdminClientDetails";
import AdminClientMembers from "../pages/Dashboard/AdminDashboard/AdminClientMembers";
import FinanceLayout from "../pages/Dashboard/FinanceDashboard/FinanceLayout";
import MonthlyProfitLoss from "../pages/Dashboard/FinanceDashboard/MonthyProfitLoss/MonthlyProfitLoss";
import AverageProfitLoss from "../pages/Dashboard/FinanceDashboard/AverageProfitLoss/AverageProfitLoss";
import OverallProfitLoss from "../pages/Dashboard/FinanceDashboard/OverallProfitLoss/OverallProfitLoss";
import SqWiseData from "../pages/Dashboard/FinanceDashboard/SqftWiseData/SqWiseData";
//import InvoiceCreation from "../pages/Dashboard/FinanceDashboard/Billing/InvoiceCreation";
import VoucherCreation from "../pages/Dashboard/FinanceDashboard/Billing/VoucherCreation";
import PendingApprovals from "../pages/Dashboard/FinanceDashboard/Billing/PendingApprovals";
import RejectedVoucher from "../pages/Dashboard/FinanceDashboard/Billing/RejectedVoucher";
import PendingApprovalsBudget from "../pages/Dashboard/FinanceDashboard/Billing/PendingApprovalsBudget";
import DepartmentInvoiceBudget from "../pages/Dashboard/FinanceDashboard/Billing/DepartmentInvoiceBudget";
import BillingsLayout from "../pages/Dashboard/FinanceDashboard/Billing/BillingsLayout";
import VoucherRequest from "../pages/Dashboard/FinanceDashboard/Billing/VoucherRequest";
import BudgetRequest from "../pages/Dashboard/FinanceDashboard/Billing/BudgetRequest";
import BudgetHistory from "../pages/Dashboard/FinanceDashboard/Billing/BudgetHistory";
import ManageBudgets from "../pages/Dashboard/FinanceDashboard/Billing/ManageBudgets";
import FinanceBudgetLayout from "../pages/Dashboard/FinanceDashboard/Finance/FinanceBudgetLayout";
import FinanceBudget from "../pages/Dashboard/FinanceDashboard/Finance/FinanceBudget";
import DeptWiseBudget from "../pages/Dashboard/FinanceDashboard/Finance/DeptWiseBudget";
import PaymentSchedule from "../pages/Dashboard/FinanceDashboard/Finance/PaymentSchedule";
import Collections from "../pages/Dashboard/FinanceDashboard/Finance/Collections";
import StatutoryPayments from "../pages/Dashboard/FinanceDashboard/Finance/StatutoryPayments";
import LandlordPayments from "../pages/Dashboard/FinanceDashboard/Finance/LandlordPayments";
import MonthlyPnl from "../pages/Dashboard/FinanceDashboard/P&L/MonthlyPnl";
import AnnualAveragePnl from "../pages/Dashboard/FinanceDashboard/P&L/AnnualAveragePnl";
import OverallPnl from "../pages/Dashboard/FinanceDashboard/P&L/OverallPnl";
import MonthlyPerSqFtPnl from "../pages/Dashboard/FinanceDashboard/P&L/MonthlyPerSqFtPnl";
import Cashflow from "../pages/Dashboard/FinanceDashboard/Cashflow/Cashflow";
import Projections from "../pages/Dashboard/FinanceDashboard/Cashflow/Projections";
import HistoricalPnl from "../pages/Dashboard/FinanceDashboard/Cashflow/HistoricalPnl";
import FinanceData from "../pages/Dashboard/FinanceDashboard/FinanceData/FinanceData";
import FinanceVendorDatabase from "../pages/Dashboard/FinanceDashboard/FinanceData/FinanceVendorDatabase";
import FinanceAssetList from "../pages/Dashboard/FinanceDashboard/FinanceData/FinanceAssetList";
import FinanceMonthlyInvoices from "../pages/Dashboard/FinanceDashboard/FinanceData/FinanceMonthlyInvoices";
import FinanceMonthlyVouchers from "../pages/Dashboard/FinanceDashboard/FinanceData/FinanceMonthlyVouchers";
import FinanceSettings from "../pages/Dashboard/FinanceDashboard/FinanceSettings/FinanceSettings";
import FinanceBulkUpload from "../pages/Dashboard/FinanceDashboard/FinanceSettings/FinanceBulkUpload";
import FinanceSops from "../pages/Dashboard/FinanceDashboard/FinanceSettings/FinanceSops";
import FinancePolicies from "../pages/Dashboard/FinanceDashboard/FinanceSettings/FinancePolicies";
import MixBag from "../pages/Dashboard/FinanceDashboard/MixBag/MixBag";
import DirectorsCompany from "../pages/Dashboard/FinanceDashboard/MixBag/DirectorsCompany";
import DirectorData from "../pages/Dashboard/FinanceDashboard/MixBag/DirectorData";
import AdminClientLayout from "../pages/Dashboard/AdminDashboard/AdminClientLayout";
import AdminClientsData from "../pages/Dashboard/AdminDashboard/AdminClientsData/AdminClientsData";
import AdminClientOnboard from "../pages/Dashboard/AdminDashboard/AdminClientsData/AdminClientOnboard";
import BiometricAccessClients from "../pages/Dashboard/AdminDashboard/BiometricAccess/BiometricAccessClients";
import BiometricAccessMembers from "../pages/Dashboard/AdminDashboard/BiometricAccess/BiometricAccessMembers";
import FinanceViewVoucher from "../pages/Dashboard/FinanceDashboard/FinanceData/FinanceViewVoucher";
import MonthMeetings from "../pages/MonthMeetings";
import DepartmentWiseTickets from "../pages/Tickets/DepartmentWiseTickets";
import CafeLayout from "../pages/Dashboard/CafeDashboard/CafeLayout";
import CafeDashboard from "../pages/Dashboard/CafeDashboard/CafeDashboard";
import CafeFinance from "../pages/Dashboard/CafeDashboard/CafeFinance";
import CafeDataCard from "../pages/Dashboard/CafeDashboard/CafeDataCard";
import LegalLayout from "../pages/Dashboard/LegalDashboard/LegalLayout";
import LegalDashboard from "../pages/Dashboard/LegalDashboard/LegalDashboard";
import LegalDashboard2 from "../pages/Dashboard/LegalDashboard/LegalDashboard2";
import LegalFinance from "../pages/Dashboard/LegalDashboard/LegalFinance/LegalFinance";
import LegalDataCard from "../pages/Dashboard/LegalDashboard/LegalData/LegalDataCard";
import LegalGeneralAgreements from "../pages/Dashboard/LegalDashboard/LegalGeneralAgreements";
import LegalGeneralAgreementData from "../pages/Dashboard/LegalDashboard/LegalGeneralAgreementData";
import LegalDataLayout from "../pages/Dashboard/LegalDashboard/LegalDataLayout";
import LegalDocuments from "../pages/Dashboard/LegalDashboard/LegalDocuments";
import Templates from "../pages/Dashboard/HrDashboard/Data/Templates";
import DeptWiseBudgetDetails from "../pages/Dashboard/FinanceDashboard/Finance/DeptWiseBudgetDetails";
import LandlordPaymentLocation from "../pages/Dashboard/FinanceDashboard/Finance/LandlordPaymentLocation";
import CollectionsLayout from "../pages/Dashboard/FinanceDashboard/Finance/CollectionsLayout";
import HrAttendance from "../pages/Dashboard/HrDashboard/HrEmployee/HrAttendance";
import HrLeaves from "../pages/Dashboard/HrDashboard/HrEmployee/HrLeaves";
import HrEvents from "../pages/Dashboard/HrDashboard/Complaince/HrEvents";
import HrTasks from "../pages/Dashboard/HrDashboard/HrTasks/HrKPA";
import HrDepartmentTasks from "../pages/Dashboard/HrDashboard/HrTasks/HrDepartmentTasks";
import HrTasksLayout from "../pages/Dashboard/HrDashboard/HrTasks/HrTasksLayout";
import PerformanceLayout from "../pages/Performance/PerformanceLayout";
import PerformanceHome from "../pages/Performance/PerformanceHome";
import PerformanceAssignKraKpa from "../pages/Performance/PerformanceAssignKraKpa";
import PerformanceReportKraKpa from "../pages/Performance/PerformanceReportKraKpa";
import PerformanceDepartmentWiseKraKpa from "../pages/Performance/PerformanceDepartmentWiseKraKpa";
import PerformanceDepartmentWiseKra from "../pages/Performance/PerformanceDepartmentWiseKra";
//import PerformanceDepartmentWiseLayout from "../pages/Performance/PerformanceDepartmentWiseLayout";
import PerformanceMemberWiseKraKpa from "../pages/Performance/PerformanceMemberWiseKraKpa";
import PerformanceMemberWiseKra from "../pages/Performance/PerformanceMemberWiseKra";
//import PerformanceMemberWiseLayout from "../pages/Performance/PerformanceMemberWiseLayout";
import DepartmentPerformanceLayout from "../pages/Performance/DepartmentPerformanceLayout";
import EmployeePerformanceLayout from "../pages/Performance/EmployeePerformanceLayout";
import PerformanceOverallKPA from "../pages/Performance/PerformanceOverallKPA";
import PerformanceDepartmentKPA from "../pages/Performance/PerformanceDepartmentKPA";
import PerformanceKra from "../pages/Performance/DepartmentDetails/PerformanceKra";
import PerformanceIndividualKra from "../pages/Performance/DepartmentDetails/PerformanceIndividualKra";
import PerformanceIndividualKpa from "../pages/Performance/DepartmentDetails/PerformanceIndividualKpa";
import KraKpaIndividualMonthlyKpa from "../pages/Performance/KraKpaIndividualMonthlyKpa";
import KraKpaDueTask from "../pages/Performance/KraKpaDueTask";
import KraKpaDailyLogs from "../pages/Performance/KraKpaDailyLogs";
import KraKpaPendingApprovals from "../pages/Performance/KraKpaPendingApprovals";
import KraKpaRating from "../pages/Performance/KraKpaRating";
import KraKpaDepartmentEntry from "../pages/Performance/KraKpaDepartmentEntry";
import KraKpaIndividualLayout from "../pages/Performance/KraKpaIndividualLayout";
import KraKpaEmployeeDashboard from "../pages/Performance/KraKpaEmployeeDashboard";
import KraKpaMemberDashboardLayout from "../pages/Performance/KraKpaMemberDashboardLayout";
import PerformanceTeamKra from "../pages/Performance/DepartmentDetails/PerformanceTeamKra";
import PerformanceTeamKpa from "../pages/Performance/DepartmentDetails/PerformanceTeamKpa";
import PerformanceAnnual from "../pages/Performance/DepartmentDetails/PerformanceAnnual";
import PerformanceMonthly from "../pages/Performance/DepartmentDetails/PerformanceMonthly";
import DepartmentTasksLayout from "../pages/Tasks/DepartmentTasks/DepartmentTasksLayout";
import DepartmentTasks from "../pages/Tasks/DepartmentTasks/DepartmentTasks";
import TasksDepartmentLayout from "../pages/Tasks/DepartmentTasks/TasksDepartmentLayout";
import TasksViewDepartment from "../pages/Tasks/DepartmentTasks/TasksViewDepartment";
import ManageTicketLayout from "../pages/Tickets/Tables/ManageTicketLayout";
import ManageTicketsHome from "../pages/Tickets/ManageTicketsHome";
import Reimbursement from "../components/Pages/Reimbursement";
import AddClient from "../pages/Visitors/Forms/AddClient";
import IncomeDetails from "../pages/Dashboard/FinanceDashboard/IncomeDetails/IncomeDetails";
import ComplianceDocuments from "../pages/Dashboard/FinanceDashboard/MixBag/ComplianceDocuments";
import LandlordAgreements from "../pages/Dashboard/FinanceDashboard/MixBag/LandlordAgreements";
import ClientAgreements from "../pages/Dashboard/FinanceDashboard/MixBag/ClientAgreements";
import ReviewRequest from "../pages/Dashboard/FinanceDashboard/Billing/ReviewRequest";
import ManageVisitorLayout from "../pages/Visitors/ManageVisitorLayout";
import ExternalClients from "../pages/Visitors/ExternalClients";
import ManageMeetingsLayout from "../pages/Meetings/ManageMeetingsLayout";
import ExternalMeetingClients from "../pages/Meetings/ExternalMeetingClients";
import CoWorkingDetails from "../pages/Dashboard/SalesDashboard/CoWorkingSeats/CoWorkingDetails";
import Vendor from "../components/Vendor";
import ViewVendor from "../components/vendor/ViewVendor";
import SalesDataCard from "../pages/Dashboard/SalesDashboard/SalesData/SalesDataCard";
import DepartmentInvoice from "../pages/Dashboard/FinanceDashboard/Billing/DepartmentInvoice";
import MonthlyInvoiceCommon from "../components/Pages/MonthlyInvoiceCommon";
import CompanyHandbook from "../pages/Dashboard/HrDashboard/Complaince/CompanyHandbook";
import UserDetails from "../pages/Profile/UserDetails";
import LandlordAgreementData from "../pages/Dashboard/FinanceDashboard/MixBag/LandlordAgreementData";
import ClientAgreementData from "../pages/Dashboard/FinanceDashboard/MixBag/ClientAgreementData";
import TeamMembersSchedule from "../components/Pages/TeamMembersSchedule";
import MaintenanceMixBag from "../pages/Dashboard/MaintainanceDashboard/MaintenanceMixBag";
import MaintainanceStEnergyReadingDaily from "../pages/Dashboard/MaintainanceDashboard/MaintenanceMixBag/MaintainanceStEnergyReadingDaily";
import MaintainanceDtcEnergyReadingDaily from "../pages/Dashboard/MaintainanceDashboard/MaintenanceMixBag/MaintainanceDtcEnergyReadingDaily";
import EnergyDailyReadingHistory from "../pages/Dashboard/MaintainanceDashboard/MaintenanceMixBag/EnergyDailyReadingHistory";
import EnergyMonthlyReadingHistory from "../pages/Dashboard/MaintainanceDashboard/MaintenanceMixBag/EnergyMonthlyReadingHistory";
import MaintainanceStEnergyReadingMonthly from "../pages/Dashboard/MaintainanceDashboard/MaintenanceMixBag/MaintainanceStEnergyReadingMonthly";
import MaintainanceDtcEnergyReadingMonthly from "../pages/Dashboard/MaintainanceDashboard/MaintenanceMixBag/MaintainanceDtcEnergyReadingMonthly";
import YearwiseEnergyBilling from "../pages/Dashboard/MaintainanceDashboard/MaintenanceMixBag/YearwiseEnergyBilling";
import ItMixBag from "../pages/Dashboard/ItDashboard/itMixBag/ItMixBag";
import TeamMemberDetails from "../components/Pages/TeamMemberDetails";
import BudgetPage from "../components/Pages/BudgetPage";
import AnnualExpense from "../components/Pages/AnnualExpense";
import MaintenancOfficesNew from "../pages/Dashboard/MaintainanceDashboard/MaintenanceOffices/MaintenanceOfficesNew";
import PaymentScheduleCommon from "../components/Pages/PaymentScheduleCommon";
import DepartmentBudgetHistory from "../components/Pages/DepartmentBudgetHistory";
import DepartmentVoucherHistory from "../components/Pages/DepartmentVoucherHistory";
import DepartmentRejectedVoucher from "../components/Pages/DepartmentRejectedVoucher";
import ItOfficesNew from "../pages/Dashboard/ItDashboard/ItOffices/ItOfficessNew";
import AdminOfficesNew from "../pages/Dashboard/AdminDashboard/AdminOffices/AdminOfficesNew";
import ComplianceData from "../pages/Dashboard/FinanceDashboard/MixBag/ComplianceData";
import HrMixBag from "../pages/Dashboard/HrDashboard/HrMixBag";
import AttendanceRequests from "../pages/Dashboard/HrDashboard/Mixbag/AttendanceRequests";
import AttendanceLayout from "../pages/Dashboard/HrDashboard/Mixbag/AttendanceLayout";
import AttendanceLogsTimeline from "../pages/Dashboard/HrDashboard/Mixbag/AttendanceLogsTimeline";
import LeavesLayout from "../pages/Dashboard/HrDashboard/Mixbag/LeavesLayout";
import PendingLeaveRequests from "../pages/Dashboard/HrDashboard/Mixbag/PendingLeaveRequests";
import CompletedLeaveRequests from "../pages/Dashboard/HrDashboard/Mixbag/CompletedLeaveRequests";
import AttendanceCompleted from "../pages/Dashboard/HrDashboard/Mixbag/AttendanceCompleted";
import DepartmentAssetCommon from "../components/Pages/DepartmentAssetCommon";
import DepartmentSOP from "../pages/Dashboard/HrDashboard/Complaince/DepartmentSOP";
import SopUpload from "../components/Pages/SopUpload";
import ManageUnit from "../pages/Dashboard/SalesDashboard/ManageUnit";
import PolicyUpload from "../components/Pages/PolicyUpload";
import MainDashboard from "../pages/Dashboard/MainDashboard/MainDashboard";
import DepartmentWiseBulkUpload from "../components/Pages/BulkUpload";
import HrCommonAttandenceRequests from "../pages/HR/HrCommonAttandenceRequests";
import PastEmployees from "../pages/Dashboard/HrDashboard/OnBoarding/PastEmployees";
import HrCommonHandbook from "../pages/HR/HrCommonHandbook";
import DepartmentPolicies from "../pages/Dashboard/HrDashboard/Complaince/DepartmentPolicies";
import HrCommonDocuments from "../pages/HR/HrCommonDocuments";
import BuildingUnits from "../pages/Dashboard/SalesDashboard/CoWorkingSeats/BuildingUnits";
import HouseKeepingMembersList from "../pages/Dashboard/AdminDashboard/HouseKeepingMembersList";
import HouseKeepingLayout from "../pages/Dashboard/AdminDashboard/HouseKeepingLayout";
import HouseKeepingOnboard from "../pages/Dashboard/AdminDashboard/HouseKeepingOnboard";
import HrKPA from "../pages/Dashboard/HrDashboard/HrTasks/HrKPA";
import HrKRA from "../pages/Dashboard/HrDashboard/HrTasks/HrKRA";
import HrOverallTasks from "../pages/Dashboard/HrDashboard/HrTasks/HrOverallTasks";
import HrDepartmentKPA from "../pages/Dashboard/HrDashboard/HrTasks/HrDepartmentKPA";
import HrDepartmentKRA from "../pages/Dashboard/HrDashboard/HrTasks/HrDepartmentKRA";
import HrDepartmentKraOverviewLayout from "../pages/Dashboard/HrDashboard/HrTasks/HrDepartmentKraOverviewLayout";
import HrMemberWiseKraOverview from "../pages/Dashboard/HrDashboard/HrTasks/HrMemberWiseKraOverview";
import HrMemberKraDetailsLayout from "../pages/Dashboard/HrDashboard/HrTasks/HrMemberKraDetailsLayout";
import HrCompletedMemberKraDetails from "../pages/Dashboard/HrDashboard/HrTasks/HrCompletedMemberKraDetails";
import HrCompletedMemberKpaDetails from "../pages/Dashboard/HrDashboard/HrTasks/HrCompletedMemberKpaDetails";
import HrDepartmentKpaOverviewLayout from "../pages/Dashboard/HrDashboard/HrTasks/HrDepartmentKpaOverviewLayout";
import HrMemberWiseKpaOverview from "../pages/Dashboard/HrDashboard/HrTasks/HrMemberWiseKpaOverview";
import HrMemberKpaDetailsLayout from "../pages/Dashboard/HrDashboard/HrTasks/HrMemberKpaDetailsLayout";
import VendorTable from "../components/Pages/VendorTable";
import MonthlyBudgetCommon from "../components/Pages/MonthlyBudgetCommon";
import AssetsHome from "../pages/Assets/AssetsHome";
import ManageAssetsHome from "../pages/Assets/ManageAssetsHome";
import ViewClientInfo from "../pages/Dashboard/SalesDashboard/ViewClientInfo";
import CoWorkingClients from "../pages/Dashboard/SalesDashboard/ViewClients/CoWorkingClients";
import CoworkingClientHistory from "../pages/Dashboard/SalesDashboard/ViewClients/CoworkingClientHistory";
import WorkationClients from "../pages/Dashboard/SalesDashboard/ViewClients/WorkationClients";
import AlternateClients from "../pages/Dashboard/SalesDashboard/ViewClients/AlternateClients";
import VirtualOfficeClients from "../pages/Dashboard/SalesDashboard/ViewClients/VirtualOfficeClients";
import VirtualOfficeClientDetails from "../pages/Dashboard/SalesDashboard/ViewClients/VirtualOfficeClientDetails";
import VirtualOfficeClientHistory from "../pages/Dashboard/SalesDashboard/ViewClients/VirtualOfficeClientHistory";
import VirtualOfficeClientDesks from "../pages/Dashboard/SalesDashboard/ViewClients/VirtualOfficeClientDesks";
import VirtualOfficeClientRevenue from "../pages/Dashboard/SalesDashboard/ViewClients/VirtualOfficeClientRevenue";
import VirtualOfficeClientMembers from "../pages/Dashboard/SalesDashboard/ViewClients/VirtualOfficeClientMembers";
import VirtualOfficeForm from "../pages/Dashboard/SalesDashboard/VirtualOfficeForm";
import AccessPages from "../pages/Access/AccessPages";
import ModulePermissions from "../pages/Access/ModulePermissions";
import ManageMeetingsFinanceLayout from "../pages/Dashboard/FinanceDashboard/MixBag/ManageMeetingsFinanceLayout";
import CollectionPaymentsFinanceLayout from "../pages/Dashboard/FinanceDashboard/MixBag/CollectionPaymentsFinanceLayout";
import CreateWebsite from "../pages/Dashboard/FrontendDashboard/WebsiteBuilder/CreateWebsite";
import EditWebsite from "../pages/Dashboard/FrontendDashboard/WebsiteBuilder/EditWebsite";
import Websites from "../pages/Dashboard/FrontendDashboard/WebsiteBuilder/Websites";
import WebsitesLayout from "../pages/Dashboard/FrontendDashboard/WebsiteBuilder/WebsitesLayout";
import InActiveWebsites from "../pages/Dashboard/FrontendDashboard/WebsiteBuilder/InActiveWebsites";
import EditWebsiteTemp from "../pages/Dashboard/FrontendDashboard/WebsiteBuilder/EditWebsiteTemp";
import ProtectedDepartmentRoute from "../components/ProtectedDepartmentRoute";
import PerformancePermissionRoute from "../pages/Performance/PerformancePermissionRoute";
import { PERMISSIONS } from "../constants/permissions";
import FinanceReports from "../pages/Reports/FinanceReports/FinanceReports";

export const routes = createBrowserRouter([
  {
    path: "/",
    element: <LoginPage />,
  },

  {
    element: <PersistLogin />,
    children: [
      {
        element: <AuthLayout />,
        children: [
          {
            path: "/app",
            element: <MainLayout />,
            children: [
              {
                path: "dashboard",
                element: <DashboardLayout />,
                children: [
                  {
                    path: "",
                    element: <MainDashboard />,
                    index: true,
                  },
                  {
                    path: "frontend-dashboard",
                    element: <FrontendLayout />,
                    children: [
                      {
                        path: "",
                        element: <FrontendDashboard />,
                      },
                      {
                        path: "select-theme",
                        element: <ThemeGrid />,
                      },
                      {
                        path: "view-theme",
                        element: <ViewTheme />,
                      },
                      {
                        path: "live-demo",
                        element: <PageDemo />,
                      },
                      // {
                      //   path: "*",
                      //   element: <ThemeGrid />,
                      // },
                      {
                        path: "create-website",
                        element: <CreateWebsite />,
                      },
                      {
                        path: "websites",
                        element: <WebsitesLayout />,
                        children: [
                          { path: "active", element: <Websites /> },
                          { path: "inactive", element: <InActiveWebsites /> },
                          { path: ":website", element: <EditWebsite /> },
                          {
                            path: "inactive/:website",
                            element: <EditWebsiteTemp />,
                          },
                        ],
                      },

                      // {
                      //   path: "select-theme/edit-theme/:templateName/:pageName",
                      //   element: <EditTemplate />,
                      // },
                      {
                        path: "edit-theme/:templateName/:pageName",
                        element: <EditTemplate />,
                      },
                      {
                        path: "data",
                        element: <FrontendData />,
                        children: [
                          {
                            path: "leads",
                            index: true,
                            element: <FrontendLeads />,
                          },
                          {
                            path: "asset-list",
                            element: <DepartmentAssetCommon />,
                          },
                          {
                            path: "website-issue-reports",
                            element: <FrontendWebsiteIssueReports />,
                          },
                          {
                            path: "monthly-budget-report",
                            element: <MonthlyBudgetCommon />,
                          },
                          {
                            path: "monthly-invoice-reports",
                            element: <MonthlyInvoiceCommon />,
                          },
                          {
                            path: "vendor",
                            element: <VendorTable />,
                          },
                          {
                            path: "vendor/vendor-onboard",
                            element: <Vendor />,
                          },
                          {
                            path: "vendor/:id",
                            element: <ViewVendor />,
                          },
                        ],
                      },
                      {
                        path: "settings",
                        element: <FrontendSettings />,
                        children: [
                          {
                            path: "bulk-upload",
                            element: <DepartmentWiseBulkUpload />,
                          },
                          {
                            path: "sops",
                            element: <SopUpload />,
                          },
                          {
                            path: "policies",
                            element: <PolicyUpload />,
                          },
                        ],
                      },
                      {
                        path: "finance",
                        element: <FrontendFinLayout />,
                        children: [
                          {
                            path: "budget",
                            element: <BudgetPage />,
                          },
                          {
                            path: "budget-history",
                            element: <DepartmentBudgetHistory />,
                          },
                          {
                            path: "payment-schedule",
                            element: <PaymentScheduleCommon />,
                          },
                          {
                            path: "voucher",
                            element: <Reimbursement />,
                          },
                          {
                            path: "reject-voucher",
                            element: <DepartmentRejectedVoucher />,
                          },
                          {
                            path: "voucher-history",
                            element: <DepartmentVoucherHistory />,
                          },
                        ],
                      },
                    ],
                  },
                  {
                    path: "investor-dashboard",
                    element: <InvestorDashboard />,
                  },
                  {
                    path: "investor-dashboard/income-expense",
                    element: <InvestorDashboard />,
                  },
                   {
                    path: "investor-dashboard/unique-clients",
                    element: <InvestorDashboard />,
                  },
                     ...[
                    "sector-wise-occupancy",
                    "age-wise-occupancy",
                    "gender-wise-occupancy",
                    "india-wise-occupancy",
                    "real-estate-owned-by-biznest",
                  ].map((path) => ({
                    path: `investor-dashboard/${path}`,
                    element: <InvestorDashboard />,
                  })),
                  
                  
                  
                  
                  
                  
                  
                  
                  
                  
                  
                  
                  {
                    path: "finance-dashboard1",
                    element: <FinanceLayout />,
                    children: [
                      {
                        path: "mustaro",
                        element: <FinanceDashboard1Mustaro />,
                      },
                      {
                        path: "dempo",
                        element: <FinanceDashboard1Dempo />,
                      },
                      {
                        path: ":entity?",
                        element: <Outlet />,
                        children: [
{
                    path: "biznest-3-years-snapshot",
                    element: <FinanceDashboard1 />,
                  },
{
                    path: "monthly-income-breakdown",
                    element: <FinanceDashboard1 />,
                  },
{
                    path: "inventory-vs-occupancy",
                    element: <FinanceDashboard1 />,
                  },
{
                    path: "active-unique-clients",
                    element: <FinanceDashboard1 />,
                  },
{
                    path: "real-estate-owned",
                    element: <FinanceDashboard1 />,
                  },

                      {
                        index: true,
                        element: <FinanceDashboard1 />,
                      },
                      {
                        path: "monthly-P&L",
                        element: <MonthlyPnl />,
                      },
                      {
                        path: "annual-average-P&L",
                        element: <AnnualAveragePnl />,
                      },
                      {
                        path: "overall-P&L",
                        element: <OverallPnl />,
                      },
                      {
                        path: "monthly-per-sq-ft-P&L",
                        element: <MonthlyPerSqFtPnl />,
                      },
                      {
                        path: "mix-bag",
                        element: <MixBag />,
                      },
                      {
                        path: "mix-bag/revenue",
                        element: <TotalRevenueLayout />,
                        children: [
                          {
                            path: "total-revenue",
                            element: <TotalRevenue />,
                          },
                          {
                            path: "co-working",
                            element: <CoWorking clientSegment="coworking" />,
                          },
                          {
                            path: "flexible-desk-clients",
                            element: <CoWorking clientSegment="flexible-desk" />,
                          },
                          {
                            path: "meetings",
                            element: <MeetingRevenue revenueKind="meetings" />,
                          },
                          {
                            path: "day-pass",
                            element: <MeetingRevenue revenueKind="day-pass" />,
                          },
                          {
                            path: "virtual-office",
                            element: <VirtualOffice />,
                          },
                          {
                            path: "workation",
                            element: <Workations />,
                          },
                          {
                            path: "alt-revenue",
                            element: <AltRevenues particularsGroup="exclude-centre-management" />,
                          },
                        ],
                      },
                      {
                        path: "mix-bag/manage-meetings",
                        element: <ManageMeetingsFinanceLayout />,
                        children: [
                          {
                            path: "internal-meetings",
                            element: <ManageMeetings financeView />,
                          },
                          {
                            path: "external-clients",
                            element: <ExternalMeetingClients financeView />,
                          },
                          {
                            path: "day-pass",
                            element: (
                              <ExternalClients
                                tableTitle="Day Pass"
                                filterToDayPass={true}
                                financeStatusMenu={true}
                                financeView={true}
                              />
                            ),
                          },
                        ],
                      },
                      {
                        path: "mix-bag/directors-company-KYC",
                        element: <DirectorsCompany />,
                      },
                      {
                        path: "mix-bag/compliance-documents",
                        // element: <ComplianceDocuments />,
                        element: <ComplianceData />,
                      },
                      {
                        path: "mix-bag/compliance-documents/:name",
                        element: <ComplianceData />,
                      },
                      {
                        path: "mix-bag/landlord-agreements",
                        element: <LandlordAgreements />,
                      },
                      {
                        path: "mix-bag/landlord-agreements/:name",
                        element: <LandlordAgreementData />,
                      },
                      {
                        path: "mix-bag/client-agreements",
                        element: <ClientAgreements />,
                      },
                      {
                        path: "mix-bag/client-agreements/:name",
                        element: <ClientAgreementData />,
                      },
                      {
                        path: "directors-company-KYC",
                        element: <DirectorsCompany />,
                      },
                      {
                        path: "mix-bag/directors-company-KYC/:name",
                        element: <DirectorData />,
                      },
                      {
                        path: "directors-company-KYC/:name",
                        element: <DirectorData />,
                      },
                      {
                        path: "mix-bag/department-wise-budget",
                        element: <DeptWiseBudget />,
                      },
                      {
                        path: "mix-bag/department-wise-budget/:department",
                        element: <DeptWiseBudgetDetails />,
                      },
                      {
                        path: "finance/dept-wise-budget",
                        element: (
                          <Navigate
                            to="/app/dashboard/finance-dashboard1/mix-bag/department-wise-budget"
                            replace
                          />
                        ),
                      },
                      {
                        path: "mix-bag/collection-payments",
                        element: <CollectionPaymentsFinanceLayout />,
                        children: [
                          {
                            path: "collection",
                            element: <Collections />,
                          },
                          {
                            path: "collection/paid",
                            element: <CollectionsLayout />,
                          },
                          {
                            path: "statutory-payments",
                            element: <StatutoryPayments />,
                          },
                          {
                            path: "landlord-payments",
                            element: <LandlordPayments />,
                          },
                          {
                            path: "landlord-payments-unit",
                            element: <LandlordPaymentLocation />,
                          },
                        ],
                      },
                      {
                        path: "cashflow",
                        element: <Cashflow />,
                        children: [
                          {
                            path: "projections",
                            element: <Projections />,
                          },
                          {
                            path: "historical-P&L",
                            element: <HistoricalPnl />,
                          },
                        ],
                      },
                      {
                        path: "data",
                        element: <FinanceData />,
                        children: [
                          {
                            path: "vendor",
                            element: <VendorTable />,
                          },
                          {
                            path: "vendor/vendor-onboard",
                            element: <Vendor />,
                          },
                          {
                            path: "vendor/:id",
                            element: <ViewVendor />,
                          },
                          {
                            path: "asset-list",
                            element: <DepartmentAssetCommon />,
                          },
                          {
                            path: "monthly-budget-report",
                            element: <MonthlyBudgetCommon />,
                          },
                          {
                            path: "monthly-invoice-reports",
                            element: <MonthlyInvoiceCommon />,
                          },
                          {
                            path: "finance-monthly-invoices",
                            element: <FinanceMonthlyInvoices />,
                          },
                          {
                            path: "finance-monthly-vouchers",
                            element: <FinanceMonthlyVouchers />,
                          },
                          {
                            path: "finance-monthly-vouchers/:id",
                            element: <FinanceViewVoucher />,
                          },
                        ],
                      },
                      {
                        path: "settings",
                        element: <FinanceSettings />,
                        children: [
                          {
                            path: "bulk-upload",
                            element: <DepartmentWiseBulkUpload />,
                          },
                          {
                            path: "sops",
                            element: <SopUpload />,
                          },
                          {
                            path: "policies",
                            element: <PolicyUpload />,
                          },
                        ],
                      },
                      {
                        path: "monthly-profit-loss",
                        element: <MonthlyProfitLoss />,
                      },
                      {
                        path: "monthly-profit-loss/income-details",
                        element: <IncomeDetails />,
                      },
                      {
                        path: "annual-average-profit-loss",
                        element: <AverageProfitLoss />,
                      },
                      {
                        path: "annual-average-profit-loss/income-details",
                        element: <IncomeDetails />,
                      },
                      {
                        path: "overall-profit-loss",
                        element: <OverallProfitLoss />,
                      },
                      {
                        path: "overall-profit-loss/income-details",
                        element: <IncomeDetails />,
                      },

                      {
                        path: "sqft-wise-data",
                        element: <SqWiseData />,
                      },
                      {
                        path: "sqft-wise-data/income-details",
                        element: <IncomeDetails />,
                      },
                      {
                        path: "billing",
                        element: <BillingsLayout />,
                        children: [
                          {
                            path: "client-invoicing",
                            // element: <InvoiceCreation />,
                             element: <ClientInvoicingLayout />,
                            children: [
                              {
                                path: "co-working-revenue-invoicing",
                                // element: <CoWorking showChart={false} />,
                                 element: (
                                  <CoWorking
                                    showChart={false}
                                    showInvoiceProjections
                                    clientSegment="coworking"
                                  />
                                ),
                    
                              },
                              {
                                path: "flexible-desk-revenue-invoicing",
                                element: (
                                  <CoWorking
                                    showChart={false}
                                    showInvoiceProjections
                                    clientSegment="flexible-desk"
                                  />
                                ),
                              },
                              {
                                path: "meeting-revenue-invoicing",
                                element: <MeetingRevenue showChart={false} revenueKind="meetings" />,
                              },
                              {
                                path: "day-pass-revenue-invoicing",
                                element: <MeetingRevenue showChart={false} revenueKind="day-pass" />,
                              },
                              {
                                path: "virtual-office-revenue-invoicing",
                               // element: <VirtualOffice showChart={false} />,
                                 element: (
                                  <VirtualOffice
                                    showChart={false}
                                    showInvoiceProjections
                                  />
                                ),
                         
                              },
                              {
                                path: "workation-revenue-invoicing",
                                element: (
                                  <Workations
                                    showChart={false}
                                    showInvoiceProjections
                                  />
                                ),
                          
                              },
                              {
                                path: "alternate-revenue-invoicing",
                                element: <AltRevenues showChart={false} particularsGroup="exclude-centre-management" />,
                              },
                            ],
                          },
                          {
                            path: "voucher-request",
                            element: <VoucherRequest />,
                            children: [
                              {
                                path: "department-invoice-voucher",
                                element: <DepartmentInvoice />,
                              },
                              {
                                path: "pending-approvals-voucher",
                                element: <PendingApprovals />,
                              },
                              {
                                path: "reject-voucher",
                                element: <RejectedVoucher />,
                              },
                              {
                                path: "voucher-history",
                                element: <VoucherCreation />,
                              },
                              {
                                path: "pending-approvals-voucher/review-request",
                                element: <ReviewRequest />,
                              },
                            ],
                          },
                          {
                            path: "budget-request",
                            element: <BudgetRequest />,
                            children: [
                              {
                                path: "department-invoice-budget",
                                element: <DepartmentInvoiceBudget />,
                              },
                              {
                                path: "pending-approvals-budget",
                                element: <PendingApprovalsBudget />,
                              },
                              {
                                path: "budget-history",
                                element: <BudgetHistory />,
                              },
                              {
                                path: "manage-budgets",
                                element: <ManageBudgets />,
                              },
                              {
                                path: "pending-approvals-budget/review-request",
                                element: <ReviewRequest />,
                              },
                              {
                                path: "voucher-history-budget",
                                element: (
                                  <Navigate to="../budget-history" replace />
                                ),
                              },
                            ],
                          },
                          // Legacy billing routes (temporary redirects)
                          {
                            path: "client-invoice",
                            element: (
                              <Navigate to="../client-invoicing" replace />
                            ),
                          },
                          {
                            path: "department-invoice",
                            element: (
                              <Navigate
                                to="../voucher-request/department-invoice-voucher"
                                replace
                              />
                            ),
                          },
                          {
                            path: "voucher-history",
                            element: (
                              <Navigate
                                to="../voucher-request/voucher-history"
                                replace
                              />
                            ),
                          },
                          {
                            path: "pending-approvals",
                            element: (
                              <Navigate
                                to="../voucher-request/pending-approvals-voucher"
                                replace
                              />
                            ),
                          },
                          {
                            path: "pending-approvals/review-request",
                            element: (
                              <Navigate
                                to="../voucher-request/pending-approvals-voucher/review-request"
                                replace
                              />
                            ),
                          },
                        ],
                      },
                      {
                        path: "finance",
                        element: <FinanceBudgetLayout />,
                        children: [
                          {
                            path: "budget",
                            element: <BudgetPage />,
                          },
                          {
                            path: "budget-history",
                            element: <DepartmentBudgetHistory />,
                          },
                          {
                            path: "voucher",
                            element: <Reimbursement />,
                          },
                          {
                            path: "reject-voucher",
                            element: <DepartmentRejectedVoucher />,
                          },
                          {
                            path: "voucher-history",
                            element: <DepartmentVoucherHistory />,
                          },

                          // {
                          //   path: "dept-wise-budget",
                          //   element: <DeptWiseBudget />,
                          // },
                          // {
                          //   path: "dept-wise-budget/:department",
                          //   element: <DeptWiseBudgetDetails />,
                          // },
                          {
                            path: "payment-schedule",
                            element: <PaymentScheduleCommon />,
                          },
                          // {
                          //   path: "collections",
                          //   element: <Collections />,
                          // },
                          // {
                          //   path: "collections/paid",
                          //   element: <CollectionsLayout />,
                          // },
                          // {
                          //   path: "statutory-payments",
                          //   element: <StatutoryPayments />,
                          // },
                          // {
                          //   path: "landlord-payments",
                          //   element: <LandlordPayments />,
                          // },
                          // {
                          //   path: "landlord-payments-unit",
                          //   element: <LandlordPaymentLocation />,
                          // },
                        ],
                      },
                        ],
                      },
                    ],
                  },
{
                    path: "finance-dashboard",
                    element: <FinanceLayout />,
                    children: [
                      {
                        // No entity means the original overall finance view.
                        path: ":entity?",
                        element: <Outlet />,
                        children: [
                          {
                            index: true,
                            element: <FinanceDashboard />,
                          },
                      {
                        path: "monthly-P&L",
                        element: <MonthlyPnl />,
                      },
                      {
                        path: "annual-average-P&L",
                        element: <AnnualAveragePnl />,
                      },
                      {
                        path: "overall-P&L",
                        element: <OverallPnl />,
                      },
                      {
                        path: "monthly-per-sq-ft-P&L",
                        element: <MonthlyPerSqFtPnl />,
                      },
                      {
                        path: "mix-bag",
                        element: <MixBag />,
                      },
                      {
                        path: "mix-bag/revenue",
                        element: <TotalRevenueLayout />,
                        children: [
                          {
                            path: "total-revenue",
                            element: <TotalRevenue />,
                          },
                          {
                            path: "co-working",
                            element: <CoWorking clientSegment="coworking" />,
                          },
                          {
                            path: "flexible-desk-clients",
                            element: <CoWorking clientSegment="flexible-desk" />,
                          },
                          {
                            path: "meetings",
                            element: <MeetingRevenue revenueKind="meetings" />,
                          },
                          {
                            path: "day-pass",
                            element: <MeetingRevenue revenueKind="day-pass" />,
                          },
                          {
                            path: "virtual-office",
                            element: <VirtualOffice />,
                          },
                          {
                            path: "compensation",
                            element: <CentralManagement />,
                          },
                          {
                            path: "workation",
                            element: <Workations />,
                          },
                          {
                            path: "alt-revenue",
                            element: <AltRevenues particularsGroup="exclude-centre-management" />,
                          },
                        ],
                      },
                      {
                        path: "mix-bag/manage-meetings",
                        element: <ManageMeetingsFinanceLayout />,
                        children: [
                          {
                            path: "internal-meetings",
                            element: <ManageMeetings financeView />,
                          },
                          {
                            path: "external-clients",
                            element: <ExternalMeetingClients financeView />,
                          },
                          {
                            path: "day-pass",
                            element: (
                              <ExternalClients
                                tableTitle="Day Pass"
                                filterToDayPass={true}
                                financeStatusMenu={true}
                                financeView={true}
                              />
                            ),
                          },
                        ],
                      },
                      {
                        path: "mix-bag/directors-company-KYC",
                        element: <DirectorsCompany />,
                      },
                      {
                        path: "mix-bag/compliance-documents",
                        // element: <ComplianceDocuments />,
                        element: <ComplianceData />,
                      },
                      {
                        path: "mix-bag/compliance-documents/:name",
                        element: <ComplianceData />,
                      },
                      {
                        path: "mix-bag/landlord-agreements",
                        element: <LandlordAgreements />,
                      },
                      {
                        path: "mix-bag/landlord-agreements/:name",
                        element: <LandlordAgreementData />,
                      },
                      {
                        path: "mix-bag/client-agreements",
                        element: <ClientAgreements />,
                      },
                      {
                        path: "mix-bag/client-agreements/:name",
                        element: <ClientAgreementData />,
                      },
                      {
                        path: "directors-company-KYC",
                        element: <DirectorsCompany />,
                      },
                      {
                        path: "mix-bag/directors-company-KYC/:name",
                        element: <DirectorData />,
                      },
                      {
                        path: "directors-company-KYC/:name",
                        element: <DirectorData />,
                      },
                      {
                        path: "mix-bag/department-wise-budget",
                        element: <DeptWiseBudget />,
                      },
                      {
                        path: "mix-bag/department-wise-budget/:department",
                        element: <DeptWiseBudgetDetails />,
                      },
                      {
                        path: "finance/dept-wise-budget",
                        element: (
                          <Navigate
                            to="../mix-bag/department-wise-budget"
                            replace
                          />
                        ),
                      },
                      {
                        path: "mix-bag/collection-payments",
                        element: <CollectionPaymentsFinanceLayout />,
                        children: [
                          {
                            path: "collection",
                            element: <Collections />,
                          },
                          {
                            path: "collection/paid",
                            element: <CollectionsLayout />,
                          },
                          {
                            path: "statutory-payments",
                            element: <StatutoryPayments />,
                          },
                          {
                            path: "landlord-payments",
                            element: <LandlordPayments />,
                          },
                          {
                            path: "landlord-payments-unit",
                            element: <LandlordPaymentLocation />,
                          },
                        ],
                      },
                      {
                        path: "cashflow",
                        element: <Cashflow />,
                        children: [
                          {
                            path: "projections",
                            element: <Projections />,
                          },
                          {
                            path: "historical-P&L",
                            element: <HistoricalPnl />,
                          },
                        ],
                      },
                      {
                        path: "data",
                        element: <FinanceData />,
                        children: [
                          {
                            path: "vendor",
                            element: <VendorTable />,
                          },
                          {
                            path: "vendor/vendor-onboard",
                            element: <Vendor />,
                          },
                          {
                            path: "vendor/:id",
                            element: <ViewVendor />,
                          },
                          {
                            path: "asset-list",
                            element: <DepartmentAssetCommon />,
                          },
                          {
                            path: "monthly-budget-report",
                            element: <MonthlyBudgetCommon />,
                          },
                          {
                            path: "monthly-invoice-reports",
                            element: <MonthlyInvoiceCommon />,
                          },
                          {
                            path: "finance-monthly-invoices",
                            element: <FinanceMonthlyInvoices />,
                          },
                          {
                            path: "finance-monthly-vouchers",
                            element: <FinanceMonthlyVouchers />,
                          },
                          {
                            path: "finance-monthly-vouchers/:id",
                            element: <FinanceViewVoucher />,
                          },
                        ],
                      },
                      {
                        path: "settings",
                        element: <FinanceSettings />,
                        children: [
                          {
                            path: "bulk-upload",
                            element: <DepartmentWiseBulkUpload />,
                          },
                          {
                            path: "sops",
                            element: <SopUpload />,
                          },
                          {
                            path: "policies",
                            element: <PolicyUpload />,
                          },
                        ],
                      },
                      {
                        path: "monthly-profit-loss",
                        element: <MonthlyProfitLoss />,
                      },
                      {
                        path: "monthly-profit-loss/income-details",
                        element: <IncomeDetails />,
                      },
                      {
                        path: "annual-average-profit-loss",
                        element: <AverageProfitLoss />,
                      },
                      {
                        path: "annual-average-profit-loss/income-details",
                        element: <IncomeDetails />,
                      },
                      {
                        path: "overall-profit-loss",
                        element: <OverallProfitLoss />,
                      },
                      {
                        path: "overall-profit-loss/income-details",
                        element: <IncomeDetails />,
                      },

                      {
                        path: "sqft-wise-data",
                        element: <SqWiseData />,
                      },
                      {
                        path: "sqft-wise-data/income-details",
                        element: <IncomeDetails />,
                      },
                      {
                        path: "billing",
                        element: <BillingsLayout />,
                        children: [
                          {
                            path: "client-invoicing",
                            // element: <InvoiceCreation />,
                             element: <ClientInvoicingLayout />,
                            children: [
                              {
                                path: "co-working-revenue-invoicing",
                                // element: <CoWorking showChart={false} />,
                                 element: (
                                  <CoWorking
                                    showChart={false}
                                    showInvoiceProjections
                                    clientSegment="coworking"
                                  />
                                ),
                    
                              },
                              {
                                path: "flexible-desk-revenue-invoicing",
                                element: (
                                  <CoWorking
                                    showChart={false}
                                    showInvoiceProjections
                                    clientSegment="flexible-desk"
                                  />
                                ),
                              },
                              {
                                path: "meeting-revenue-invoicing",
                                element: <MeetingRevenue showChart={false} revenueKind="meetings" />,
                              },
                              {
                                path: "day-pass-revenue-invoicing",
                                element: <MeetingRevenue showChart={false} revenueKind="day-pass" />,
                              },
                              {
                                path: "virtual-office-revenue-invoicing",
                               // element: <VirtualOffice showChart={false} />,
                                 element: (
                                  <VirtualOffice
                                    showChart={false}
                                    showInvoiceProjections
                                  />
                                ),
                         
                              },
                              {
                                path: "compensation",
                                element: <CentralManagement invoicing />,
                              },
                              {
                                path: "workation-revenue-invoicing",
                                element: (
                                  <Workations
                                    showChart={false}
                                    showInvoiceProjections
                                  />
                                ),
                          
                              },
                              {
                                path: "alternate-revenue-invoicing",
                                element: <AltRevenues showChart={false} particularsGroup="exclude-centre-management" />,
                              },
                            ],
                          },
                          {
                            path: "voucher-request",
                            element: <VoucherRequest />,
                            children: [
                              {
                                path: "department-invoice-voucher",
                                element: <DepartmentInvoice />,
                              },
                              {
                                path: "pending-approvals-voucher",
                                element: <PendingApprovals />,
                              },
                              {
                                path: "reject-voucher",
                                element: <RejectedVoucher />,
                              },
                              {
                                path: "voucher-history",
                                element: <VoucherCreation />,
                              },
                              {
                                path: "pending-approvals-voucher/review-request",
                                element: <ReviewRequest />,
                              },
                            ],
                          },
                          {
                            path: "budget-request",
                            element: <BudgetRequest />,
                            children: [
                              {
                                path: "department-invoice-budget",
                                element: <DepartmentInvoiceBudget />,
                              },
                              {
                                path: "pending-approvals-budget",
                                element: <PendingApprovalsBudget />,
                              },
                              {
                                path: "budget-history",
                                element: <BudgetHistory />,
                              },
                              {
                                path: "manage-budgets",
                                element: <ManageBudgets />,
                              },
                              {
                                path: "pending-approvals-budget/review-request",
                                element: <ReviewRequest />,
                              },
                              {
                                path: "voucher-history-budget",
                                element: (
                                  <Navigate to="../budget-history" replace />
                                ),
                              },
                            ],
                          },
                          // Legacy billing routes (temporary redirects)
                          {
                            path: "client-invoice",
                            element: (
                              <Navigate to="../client-invoicing" replace />
                            ),
                          },
                          {
                            path: "department-invoice",
                            element: (
                              <Navigate
                                to="../voucher-request/department-invoice-voucher"
                                replace
                              />
                            ),
                          },
                          {
                            path: "voucher-history",
                            element: (
                              <Navigate
                                to="../voucher-request/voucher-history"
                                replace
                              />
                            ),
                          },
                          {
                            path: "pending-approvals",
                            element: (
                              <Navigate
                                to="../voucher-request/pending-approvals-voucher"
                                replace
                              />
                            ),
                          },
                          {
                            path: "pending-approvals/review-request",
                            element: (
                              <Navigate
                                to="../voucher-request/pending-approvals-voucher/review-request"
                                replace
                              />
                            ),
                          },
                        ],
                      },
                      {
                        path: "finance",
                        element: <FinanceBudgetLayout />,
                        children: [
                          {
                            path: "budget",
                            element: <BudgetPage />,
                          },
                          {
                            path: "budget-history",
                            element: <DepartmentBudgetHistory />,
                          },
                          {
                            path: "voucher",
                            element: <Reimbursement />,
                          },
                          {
                            path: "reject-voucher",
                            element: <DepartmentRejectedVoucher />,
                          },
                          {
                            path: "voucher-history",
                            element: <DepartmentVoucherHistory />,
                          },

                          // {
                          //   path: "dept-wise-budget",
                          //   element: <DeptWiseBudget />,
                          // },
                          // {
                          //   path: "dept-wise-budget/:department",
                          //   element: <DeptWiseBudgetDetails />,
                          // },
                          {
                            path: "payment-schedule",
                            element: <PaymentScheduleCommon />,
                          },
                          // {
                          //   path: "collections",
                          //   element: <Collections />,
                          // },
                          // {
                          //   path: "collections/paid",
                          //   element: <CollectionsLayout />,
                          // },
                          // {
                          //   path: "statutory-payments",
                          //   element: <StatutoryPayments />,
                          // },
                          // {
                          //   path: "landlord-payments",
                          //   element: <LandlordPayments />,
                          // },
                          // {
                          //   path: "landlord-payments-unit",
                          //   element: <LandlordPaymentLocation />,
                          // },
                        ],
                      },
                        ],
                      },
                    ],
                  },
                  {
                    path: "admin-dashboard",
                    element: <AdminstartionLayout />,
                    children: [
                      {
                        path: "",
                        element: <AdminDashboard />,
                      },
                      {
                        path: "annual-expenses",
                        element: <AnnualExpense />,
                      },
                      {
                        path: "inventory",
                        //element: <Inventory />,
                        element: <MaintenanceInventoryTabs />,
                        children: [
                           {
                            index: true,
                            element: <MaintenanceInventoryCard />,
                          },
                          {
                            path: "overall-inventory",
                            element: <Inventory />,
                          },
                              {
                            path: "overall-st-inventory",
                            element: <Inventory overallBuildingTab="sunteck" />,
                          },
                          {
                            path: "overall-dtc-inventory",
                            element: <Inventory overallBuildingTab="dempo" />,
                          },
                          {
                            path: "overall-st-inventory/sunteck-kanaka-units",
                            element: <Inventory forcedBuildingTab="sunteck" />,
                          },
                          {
                            path: "overall-st-inventory/sunteck-kanaka-units/:unitNo",
                            element: <Inventory forcedBuildingTab="sunteck" />,
                          },
                          {
                            path: "overall-st-inventory/sunteck-kanaka-units/:unitNo/:inventoryItemName",
                            element: <InventoryRecordHistory />,
                          },
                          {
                            path: "overall-dtc-inventory/dempo-trade-center",
                            element: <Inventory forcedBuildingTab="dempo" />,
                          },
                          {
                            path: "overall-dtc-inventory/dempo-trade-center/:unitNo",
                            element: <Inventory forcedBuildingTab="dempo" />,
                          },
                          {
                            path: "overall-dtc-inventory/dempo-trade-center/:unitNo/:inventoryItemName",
                            element: <InventoryRecordHistory />,
                          },
                          {
                            path: "overall-dtc-inventory/:inventoryItemName",
                            element: <InventoryRecordHistory />,
                          },
                          {
                            path: "overall-inventory/:inventoryItemName",
                            element: <InventoryRecordHistory />,
                          },
                          {
                            path: "overall-st-inventory/:inventoryItemName",
                            element: <InventoryRecordHistory />,
                          },
                          {
                            path: "category",
                            element: <Inventory />,
                          },
                          {
                            path: "item",
                            element: <Inventory />,
                          },
                          {
                            path: "sunteck-kanaka-units",
                            element: <Inventory forcedBuildingTab="sunteck" />,
                          },
                          {
                            path: "sunteck-kanaka-units/:unitNo",
                            element: <Inventory forcedBuildingTab="sunteck" />,
                          },
                          {
                            path: "sunteck-kanaka-units/:unitNo/:inventoryItemName",
                            element: <InventoryRecordHistory />,
                          },
                          {
                            path: "dempo-trade-center",
                            element: <Inventory forcedBuildingTab="dempo" />,
                          },
                          {
                            path: "dempo-trade-center/:unitNo",
                            element: <Inventory forcedBuildingTab="dempo" />,
                          },
                          {
                            path: "dempo-trade-center/:unitNo/:inventoryItemName",
                            element: <InventoryRecordHistory />,
                          },
                        ],
                      },
                      {
                        path: "finance",
                        element: <AdminFinance />,
                        children: [
                          {
                            path: "budget",
                            element: <BudgetPage />,
                          },
                          {
                            path: "budget-history",
                            element: <DepartmentBudgetHistory />,
                          },
                          {
                            path: "payment-schedule",
                            element: <PaymentScheduleCommon />,
                          },
                          {
                            path: "voucher",
                            element: <Reimbursement />,
                          },
                          {
                            path: "reject-voucher",
                            element: <DepartmentRejectedVoucher />,
                          },
                          {
                            path: "voucher-history",
                            element: <DepartmentVoucherHistory />,
                          },
                        ],
                      },
                      {
                        path: "mix-bag",
                        element: <AdminMixBag />,
                      },
                      {
                        path: "team-members-schedule",
                        element: <TeamMembersSchedule />,
                      },
                      {
                        path: "mix-bag/team-members-schedule",
                        element: <TeamMembersSchedule />,
                      },
                      {
                        path: "mix-bag/team-members-schedule/:name",
                        element: <TeamMemberDetails />,
                      },
                      {
                        path: "mix-bag/housekeeping-members",
                        element: <HouseKeepingLayout />,
                        children: [
                          {
                            path: "members-list",
                            element: <HouseKeepingMembersList />,
                          },
                          {
                            path: "member-onboard",
                            element: <HouseKeepingOnboard />,
                          },
                          {
                            path: "member-schedule",
                            element: <HousekeepingTeamMembersSchedule />,
                          },
                          {
                            path: "member-schedule/:id",
                            element: <HousekeepingTeamMembersCalendar />,
                          },
                        ],
                      },

                      {
                        path: "mix-bag/holidays-events",
                        element: <AdminHolidaysEvents />,
                      },
                      {
                        path: "mix-bag/client-members",
                        element: <AdminClientLayout />,
                        children: [
                          {
                            path: "client-members-data",
                            element: <AdminClientsData />,
                          },
                          {
                            path: "client-members-onboard",
                            element: <AdminClientOnboard />,
                          },
                          {
                            path: "client-members-data/:clientName",
                            element: <AdminClientMembersLayout />,
                            children: [
                              {
                                path: "client-details",
                                element: <AdminClientDetails />,
                              },
                              {
                                path: "members",
                                element: <AdminClientMembers />,
                              },
                              {
                                path: "members/view-member/:id",
                                element: <MemberDetails />,
                              },
                            ],
                          },
                        ],
                      },

                      {
                        path: "mix-bag/biometric-access",
                        element: <BiometricAccessClients />,
                      },
                      {
                        path: "mix-bag/biometric-access/:clientName",
                        element: <BiometricAccessMembers />,
                      },

                      {
                        path: "data",
                        element: <AdminData />,
                        children: [
                          {
                            path: "asset-list",
                            element: <DepartmentAssetCommon />,
                          },
                          {
                            path: "vendor",
                            element: <VendorTable />,
                          },
                          {
                            path: "vendor/vendor-onboard",
                            element: <Vendor />,
                          },
                          {
                            path: "vendor/:id",
                            element: <ViewVendor />,
                          },
                          {
                            path: "electricity-expenses",
                            element: <AdminElectricityExpenses />,
                          },
                          {
                            path: "monthly-budget-report",
                            element: <MonthlyBudgetCommon />,
                          },
                          {
                            path: "monthly-invoice-reports",
                            element: <MonthlyInvoiceCommon />,
                          },
                        ],
                      },
                      {
                        path: "settings",
                        element: <AdminSettings />,
                        children: [
                          {
                            path: "bulk-upload",
                            element: <DepartmentWiseBulkUpload />,
                          },
                          {
                            path: "sops",
                            element: <SopUpload />,
                          },
                          {
                            path: "policies",
                            element: <PolicyUpload />,
                          },
                        ],
                      },
                      {
                        path: "per-sq-ft-expense",
                        element: <AdminPerSqFtExpense />,
                      },
                      {
                        path: "per-sq-ft-electricity-expense",
                        element: <AdminPerSqFtElectricityExpense />,
                      },
                      {
                        path: "admin-executive-expense",
                        element: <AdminExecutiveExpenses />,
                      },
                      {
                        path: "admin-offices",
                        element: <AdminOfficesNew />,
                      },
                      {
                        path: "admin-offices/:client",
                        element: <AdminOfficesLayout />,
                        children: [
                          {
                            path: "admin-offices-occupied",
                            index: true,
                            element: <AdminOfficesOccupied />,
                          },
                          {
                            path: "admin-offices-clear",
                            element: <AdminOfficesClear />,
                          },
                        ],
                      },
                      {
                        path: "admin-expenses",
                        element: <AdminExpenses />,
                      },
                      {
                        path: "admin-expenses/admin-expenses-layout/:client",
                        element: <AdminExpensesLayout />,
                        children: [
                          {
                            path: "admin-expenses-occupied",
                            index: true,
                            element: <AdminExpensesOccupied />,
                          },
                          {
                            path: "admin-expenses-clear",
                            element: <AdminExpensesClear />,
                          },
                        ],
                      },
                    ],
                  },
                  {
                    path: "maintenance-dashboard",
                    element: <MaintainanceLayout />,
                    children: [
                      {
                        path: "",
                        element: <MaintainanceDashboard />,
                      },
                      {
                        path: "annual-expenses",
                        element: <AnnualExpense />,
                        // element: <MaintenanceAnnualExpenses />,
                      },
                      {
                        path: "inventory",
                        element: <MaintenanceInventoryTabs />,
                        children: [
                           {
                            index: true,
                            element: <MaintenanceInventoryCard />,
                          },
                          {
                            path: "overall-inventory",
                            element: <Inventory />,
                          },
                                                  {
                            path: "overall-st-inventory",
                            element: <Inventory overallBuildingTab="sunteck" />,
                          },
                          {
                            path: "overall-dtc-inventory",
                            element: <Inventory overallBuildingTab="dempo" />,
                          },
                          {
                            path: "overall-st-inventory/sunteck-kanaka-units",
                            element: <Inventory forcedBuildingTab="sunteck" />,
                          },
                          {
                            path: "overall-st-inventory/sunteck-kanaka-units/:unitNo",
                            element: <Inventory forcedBuildingTab="sunteck" />,
                          },
                          {
                            path: "overall-st-inventory/sunteck-kanaka-units/:unitNo/:inventoryItemName",
                            element: <InventoryRecordHistory />,
                          },
                          {
                            path: "overall-dtc-inventory/dempo-trade-center",
                            element: <Inventory forcedBuildingTab="dempo" />,
                          },
                          {
                            path: "overall-dtc-inventory/dempo-trade-center/:unitNo",
                            element: <Inventory forcedBuildingTab="dempo" />,
                          },
                          {
                            path: "overall-dtc-inventory/dempo-trade-center/:unitNo/:inventoryItemName",
                            element: <InventoryRecordHistory />,
                          },
                          {
                            path: "overall-inventory/:inventoryItemName",
                            element: <InventoryRecordHistory />,
                          },
                          {
                            path: "overall-st-inventory/:inventoryItemName",
                            element: <InventoryRecordHistory />,
                          },
                          {
                            path: "overall-dtc-inventory/:inventoryItemName",
                            element: <InventoryRecordHistory />,
                          },
                          {
                            path: "category",
                            element: <Inventory />,
                          },
                          {
                            path: "item",
                            element: <Inventory />,
                          },
                          {
                            path: "sunteck-kanaka-units",
                            element: <Inventory forcedBuildingTab="sunteck" />,
                          },
                          {
                            path: "sunteck-kanaka-units/:unitNo",
                            element: <Inventory forcedBuildingTab="sunteck" />,
                          },
                          {
                            path: "sunteck-kanaka-units/:unitNo/:inventoryItemName",
                            element: <InventoryRecordHistory />,
                          },
                          {
                            path: "dempo-trade-center",
                            element: <Inventory forcedBuildingTab="dempo" />,
                          },
                          {
                            path: "dempo-trade-center/:unitNo",
                            element: <Inventory forcedBuildingTab="dempo" />,
                          },
                          {
                            path: "dempo-trade-center/:unitNo/:inventoryItemName",
                            element: <InventoryRecordHistory />,
                          },
                        ],
                        //   element: <MaintenanceInventoryTabs />,
                        // children: [
                        //   {
                        //     path: "sunteck-kanaka-units",
                        //     element: <Inventory forcedBuildingTab="sunteck" />,
                        //   },
                        //   {
                        //     path: "dempo-trade-center",
                        //     element: <Inventory forcedBuildingTab="dempo" />,
                        //   },
                        // ],
                      },
                      {
                        path: "finance",
                        element: <MaintenanceFinance />,
                        children: [
                          {
                            path: "budget",
                            element: <BudgetPage />,
                          },
                          {
                            path: "budget-history",
                            element: <DepartmentBudgetHistory />,
                          },
                          {
                            path: "payment-schedule",
                            element: <PaymentScheduleCommon />,
                          },
                          {
                            path: "voucher",
                            element: <Reimbursement />,
                          },
                          {
                            path: "reject-voucher",
                            element: <DepartmentRejectedVoucher />,
                          },
                          {
                            path: "voucher-history",
                            element: <DepartmentVoucherHistory />,
                          },
                        ],
                      },
                      {
                        path: "mix-bag",
                        element: <MaintenanceMixBag />,
                      },
                      {
                        path: "mix-bag/st-energy-daily-reading",
                        element: <MaintainanceStEnergyReadingDaily />,
                      },
                      {
                        path: "mix-bag/dtc-energy-daily-reading",
                        element: <MaintainanceDtcEnergyReadingDaily />,
                      },
                      {
                        path: "mix-bag/:module/energy-daily-reading-history",
                        element: <EnergyDailyReadingHistory />,
                      },
                      {
                        path: "mix-bag/st-energy-monthly-reading/energy-monthly-reading-history",
                        element: <EnergyMonthlyReadingHistory />,
                      },
                      {
                        path: "mix-bag/dtc-energy-monthly-reading/energy-monthly-reading-history",
                        element: <EnergyMonthlyReadingHistory />,
                      },
                      {
                        path: "mix-bag/st-energy-monthly-reading/energy-monthly-reading-history/:readingId",
                        element: <EnergyMonthlyReadingHistory />,
                      },
                      {
                        path: "mix-bag/dtc-energy-monthly-reading/energy-monthly-reading-history/:readingId",
                        element: <EnergyMonthlyReadingHistory />,
                      },
                      {
                        path: "mix-bag/energy-monthly-reading-history/:module/:readingId",
                        element: <EnergyMonthlyReadingHistory />,
                      },
                      {
                        path: "mix-bag/st-energy-monthly-reading",
                        element: <MaintainanceStEnergyReadingMonthly />,
                      },
                      {
                        path: "mix-bag/st-energy-monthly-reading/:unitNo",
                        element: <YearwiseEnergyBilling building="st" />,
                      },
                      {
                        path: "mix-bag/st-overall-energy-consumption-billing",
                        element: (
                          <YearwiseEnergyBilling building="st" overall />
                        ),
                      },
                      {
                        path: "mix-bag/dtc-energy-monthly-reading",
                        element: <MaintainanceDtcEnergyReadingMonthly />,
                      },
                      {
                        path: "mix-bag/dtc-energy-monthly-reading/:unitNo",
                        element: <YearwiseEnergyBilling building="dtc" />,
                      },
                      {
                        path: "mix-bag/dtc-overall-energy-consumption-billing",
                        element: (
                          <YearwiseEnergyBilling building="dtc" overall />
                        ),
                      },
                      {
                        path: "team-members-schedule",
                        element: <TeamMembersSchedule />,
                      },
                      {
                        path: "mix-bag/team-members-schedule",
                        element: <TeamMembersSchedule />,
                      },
                      {
                        path: "mix-bag/team-members-schedule/:name",
                        element: <TeamMemberDetails />,
                      },
                      {
                        path: "data",
                        element: <MaintenanceData />,
                        children: [
                          {
                            path: "asset-list",
                            element: <DepartmentAssetCommon />,
                          },
                          {
                            path: "vendor",
                            element: <VendorTable />,
                          },
                          {
                            path: "vendor/vendor-onboard",
                            element: <Vendor />,
                          },
                          {
                            path: "vendor/:id",
                            element: <ViewVendor />,
                          },
                          {
                            path: "amc-records",
                            element: <MaintenanceAmcRecords />,
                          },
                          {
                            path: "monthly-budget-report",
                            element: <MonthlyBudgetCommon />,
                          },
                          {
                            path: "monthly-invoice-reports",
                            element: <MonthlyInvoiceCommon />,
                          },
                          {
                            path: "monthly-invoice-reports",
                            element: <MaintenanceMonthlyInvoice />,
                          },
                        ],
                      },
                      {
                        path: "settings",
                        element: <MaintenanceSettings />,
                        children: [
                          {
                            path: "bulk-upload",
                            element: <DepartmentWiseBulkUpload />,
                          },
                          {
                            path: "sops",
                            element: <SopUpload />,
                          },
                          {
                            path: "policies",
                            element: <PolicyUpload />,
                          },
                        ],
                      },
                      {
                        path: "per-sq-ft-expense",
                        element: <MaintenancePerSqFtExpense />,
                      },
                      {
                        path: "maintenance-assets",
                        element: <MaintenanceAssets />,
                      },
                      {
                        path: "maintenance-offices",
                        element: <MaintenancOfficesNew />,
                      },
                      {
                        path: "maintenance-offices/:client",
                        element: <MaintenanceOfficesLayout />,
                        children: [
                          {
                            path: "maintenance-offices-occupied",
                            index: true,
                            element: <MaintenanceOfficesOccupied />,
                          },
                          {
                            path: "maintenance-offices-clear",
                            element: <MaintenanceOfficesClear />,
                          },
                        ],
                      },
                      {
                        path: "maintenance-expenses",
                        element: <MaintenanceExpenses />,
                      },
                      {
                        path: "maintenance-expenses/maintenance-expenses-layout/:client",
                        element: <MaintenanceExpensesLayout />,
                        children: [
                          {
                            path: "maintenance-expenses-occupied",
                            index: true,
                            element: <MaintenanceExpensesOccupied />,
                          },
                          {
                            path: "maintenance-expenses-clear",
                            element: <MaintenanceExpensesClear />,
                          },
                        ],
                      },
                    ],
                  },
                  {
                    path: "IT-dashboard",
                    element: <ItLayout />,
                    children: [
                      {
                        path: "",
                        element: <ItDashboard />,
                      },
                      {
                        path: "annual-expenses",
                        element: <AnnualExpense />,
                      },
                      {
                        path: "inventory",
                        //element: <Inventory />,
                        element: <MaintenanceInventoryTabs />,
                        children: [
                            {
                            index: true,
                            element: <MaintenanceInventoryCard />,
                          },
                          {
                            path: "overall-inventory",
                            element: <Inventory />,
                          },
                              {
                            path: "overall-st-inventory",
                            element: <Inventory overallBuildingTab="sunteck" />,
                          },
                          {
                            path: "overall-dtc-inventory",
                            element: <Inventory overallBuildingTab="dempo" />,
                          },
                          {
                            path: "overall-st-inventory/sunteck-kanaka-units",
                            element: <Inventory forcedBuildingTab="sunteck" />,
                          },
                          {
                            path: "overall-st-inventory/sunteck-kanaka-units/:unitNo",
                            element: <Inventory forcedBuildingTab="sunteck" />,
                          },
                          {
                            path: "overall-st-inventory/sunteck-kanaka-units/:unitNo/:inventoryItemName",
                            element: <InventoryRecordHistory />,
                          },
                          {
                            path: "overall-dtc-inventory/dempo-trade-center",
                            element: <Inventory forcedBuildingTab="dempo" />,
                          },
                          {
                            path: "overall-dtc-inventory/dempo-trade-center/:unitNo",
                            element: <Inventory forcedBuildingTab="dempo" />,
                          },
                          {
                            path: "overall-dtc-inventory/dempo-trade-center/:unitNo/:inventoryItemName",
                            element: <InventoryRecordHistory />,
                          },
                          {
                            path: "overall-inventory/:inventoryItemName",
                            element: <InventoryRecordHistory />,
                          },
                          {
                            path: "overall-st-inventory/:inventoryItemName",
                            element: <InventoryRecordHistory />,
                          },
                          {
                            path: "overall-dtc-inventory/:inventoryItemName",
                            element: <InventoryRecordHistory />,
                          },
                          {
                            path: "category",
                            element: <Inventory />,
                          },
                          {
                            path: "item",
                            element: <Inventory />,
                          },
                          {
                            path: "sunteck-kanaka-units",
                            element: <Inventory forcedBuildingTab="sunteck" />,
                          },
                          {
                            path: "sunteck-kanaka-units/:unitNo",
                            element: <Inventory forcedBuildingTab="sunteck" />,
                          },
                          {
                            path: "sunteck-kanaka-units/:unitNo/:inventoryItemName",
                            element: <InventoryRecordHistory />,
                          },
                          {
                            path: "dempo-trade-center",
                            element: <Inventory forcedBuildingTab="dempo" />,
                          },
                          {
                            path: "dempo-trade-center/:unitNo",
                            element: <Inventory forcedBuildingTab="dempo" />,
                          },
                          {
                            path: "dempo-trade-center/:unitNo/:inventoryItemName",
                            element: <InventoryRecordHistory />,
                          },
                        ],
                      },
                      {
                        path: "finance",
                        element: <ItFinance />,
                        children: [
                          {
                            path: "budget",
                            element: <BudgetPage />,
                          },
                          {
                            path: "budget-history",
                            element: <DepartmentBudgetHistory />,
                          },
                          {
                            path: "payment-schedule",
                            element: <PaymentScheduleCommon />,
                          },
                          {
                            path: "voucher",
                            element: <Reimbursement />,
                          },
                          {
                            path: "reject-voucher",
                            element: <DepartmentRejectedVoucher />,
                          },
                          {
                            path: "voucher-history",
                            element: <DepartmentVoucherHistory />,
                          },
                        ],
                      },
                      {
                        path: "data",
                        element: <ItData />,
                        children: [
                          {
                            path: "asset-list",
                            element: <DepartmentAssetCommon />,
                          },
                          {
                            path: "vendor",
                            element: <VendorTable />,
                          },
                          {
                            path: "vendor/vendor-onboard",
                            element: <Vendor />,
                          },
                          {
                            path: "vendor/:id",
                            element: <ViewVendor />,
                          },
                          {
                            path: "monthly-budget-report",
                            element: <MonthlyBudgetCommon />,
                          },
                          {
                            path: "monthly-invoice-reports",
                            element: <MonthlyInvoiceCommon />,
                          },

                          {
                            path: "amc-records",
                            element: <ItAmcRecords />,
                          },
                          {
                            path: "monthly-invoice-reports",
                            element: <ItMonthlyInvoice />,
                          },
                        ],
                      },
                      {
                        path: "mix-bag",
                        element: <ItMixBag />,
                      },
                      {
                        path: "team-members-schedule",
                        element: <TeamMembersSchedule />,
                      },
                      {
                        path: "mix-bag/team-members-schedule",
                        element: <TeamMembersSchedule />,
                      },
                      {
                        path: "mix-bag/team-members-schedule/:name",
                        element: <TeamMemberDetails />,
                      },
                      {
                        path: "mix-bag/biometric-access",
                        element: <BiometricAccessClients />,
                      },
                      {
                        path: "mix-bag/biometric-access/:clientName",
                        element: <BiometricAccessMembers />,
                      },
                      {
                        path: "settings",
                        element: <ItSettings />,
                        children: [
                          {
                            path: "bulk-upload",
                            element: <DepartmentWiseBulkUpload />,
                          },
                          {
                            path: "sops",
                            element: <SopUpload />,
                          },
                          {
                            path: "policies",
                            element: <PolicyUpload />,
                          },
                        ],
                      },
                      {
                        path: "per-sq-ft-expense",
                        element: <ItPerSqExpense />,
                      },
                      {
                        path: "per-sq-ft-internet-expense",
                        element: <ItPerSqInternetExpense />,
                      },
                      {
                        path: "IT-offices",
                        element: <ItOfficesNew />,
                      },
                      {
                        path: "IT-offices/:client",
                        element: <ItOfficesLayout />,
                        children: [
                          {
                            path: "IT-offices-occupied",
                            index: true,
                            element: <ItOfficesOccupied />,
                          },
                          {
                            path: "IT-offices-clear",
                            element: <ItOfficesClear />,
                          },
                        ],
                      },
                      {
                        path: "IT-expenses",
                        element: <ItExpenses />,
                      },
                      {
                        path: "IT-expenses/IT-expenses-layout/:client",
                        element: <ItExpensesLayout />,
                        children: [
                          {
                            path: "IT-expenses-occupied",
                            index: true,
                            element: <ItExpensesOccupied />,
                          },
                          {
                            path: "IT-expenses-clear",
                            element: <ItExpensesClear />,
                          },
                        ],
                      },
                    ],
                  },
                  {
                    path: "sales-dashboard1",
                    element: <SalesDashboardLayout />,
                    children: [
                      {
                        path: "",
                        element: <SalesDashboard1 />,
                      },
                      {
                        path: "annual-revenue-target",
                        element: (
                          <SidebarDropdown
                            permissions={[
                              PERMISSIONS.SALES_DASHBOARD1_ACCESS.value,
                              PERMISSIONS.SALES1_ANNUAL_REVENUE_TARGET_CARD.value,
                            ]}
                          >
                            <SalesDashboard1 cardView="annualRevenueTarget" />
                          </SidebarDropdown>
                        ),
                      },
                      {
                        path: "revenue-booked",
                        element: (
                          <SidebarDropdown
                            permissions={[
                              PERMISSIONS.SALES_DASHBOARD1_ACCESS.value,
                              PERMISSIONS.SALES1_REVENUE_BOOKED_CARD.value,
                            ]}
                          >
                            <SalesDashboard1 cardView="revenueBooked" />
                          </SidebarDropdown>
                        ),
                      },
                      {
                        path: "revenue-due",
                        element: (
                          <SidebarDropdown
                            permissions={[
                              PERMISSIONS.SALES_DASHBOARD1_ACCESS.value,
                              PERMISSIONS.SALES1_REVENUE_DUE_CARD.value,
                            ]}
                          >
                            <SalesDashboard1 cardView="revenueDue" />
                          </SidebarDropdown>
                        ),
                      },
                      {
                        path: "average-price",
                        element: (
                          <SidebarDropdown
                            permissions={[
                              PERMISSIONS.SALES_DASHBOARD1_ACCESS.value,
                              PERMISSIONS.SALES1_AVERAGE_PRICE_CARD.value,
                            ]}
                          >
                            <SalesDashboard1 cardView="averagePrice" />
                          </SidebarDropdown>
                        ),
                      },
                      {
                        path: "average-unique-clients",
                        element: (
                          <SidebarDropdown
                            permissions={[
                              PERMISSIONS.SALES_DASHBOARD1_ACCESS.value,
                              PERMISSIONS.SALES1_AVERAGE_UNIQUE_CLIENTS_CARD.value,
                            ]}
                          >
                            <SalesDashboard1 cardView="averageUniqueClients" />
                          </SidebarDropdown>
                        ),
                      },
                      {
                        path: "total-inventory",
                        element: (
                          <SidebarDropdown
                            permissions={[
                              PERMISSIONS.SALES_DASHBOARD1_ACCESS.value,
                              PERMISSIONS.SALES1_TOTAL_INVENTORY_CARD.value,
                            ]}
                          >
                            <SalesDashboard1 cardView="totalInventory" />
                          </SidebarDropdown>
                        ),
                      },
                      {
                        path: "occupied-inventory",
                        element: (
                          <SidebarDropdown
                            permissions={[
                              PERMISSIONS.SALES_DASHBOARD1_ACCESS.value,
                              PERMISSIONS.SALES1_OCCUPIED_INVENTORY_CARD.value,
                            ]}
                          >
                            <SalesDashboard1 cardView="occupiedInventory" />
                          </SidebarDropdown>
                        ),
                      },
                      {
                        path: "per-sq-ft",
                        element: (
                          <SidebarDropdown
                            permissions={[
                              PERMISSIONS.SALES_DASHBOARD1_ACCESS.value,
                              PERMISSIONS.SALES1_PER_SQ_FT_CARD.value,
                            ]}
                          >
                            <SalesDashboard1 cardView="perSqFt" />
                          </SidebarDropdown>
                        ),
                      },
                      {
                        path: "occupied-desks",
                        element: (
                          <SidebarDropdown
                            permissions={[
                              PERMISSIONS.SALES_DASHBOARD1_ACCESS.value,
                              PERMISSIONS.SALES1_OCCUPIED_DESKS_CARD.value,
                            ]}
                          >
                            <SalesDashboard1 cardView="occupiedDesks" />
                          </SidebarDropdown>
                        ),
                      },
                      {
                        path: "current-free-desks",
                        element: (
                          <SidebarDropdown
                            permissions={[
                              PERMISSIONS.SALES_DASHBOARD1_ACCESS.value,
                              PERMISSIONS.SALES1_CURRENT_FREE_DESKS_CARD.value,
                            ]}
                          >
                            <SalesDashboard1 cardView="currentFreeDesks" />
                          </SidebarDropdown>
                        ),
                      },
                      {
                        path: "leads-this-year",
                        element: (
                          <SidebarDropdown
                            permissions={[
                              PERMISSIONS.SALES_DASHBOARD1_ACCESS.value,
                              PERMISSIONS.SALES1_LEADS_THIS_YEAR_CARD.value,
                            ]}
                          >
                            <SalesDashboard1 cardView="leadsThisYear" />
                          </SidebarDropdown>
                        ),
                      },
                      {
                        path: "average-shortfall-surplus",
                        element: (
                          <SidebarDropdown
                            permissions={[
                              PERMISSIONS.SALES_DASHBOARD1_ACCESS.value,
                              PERMISSIONS.SALES1_AVERAGE_SHORTFALL_SURPLUS_CARD.value,
                            ]}
                          >
                            <SalesDashboard1 cardView="averageShortfallSurplus" />
                          </SidebarDropdown>
                        ),
                      },
                      {
                        path: "sales-department-revenues",
                        element: (
                          <SidebarDropdown
                            permissions={[
                              PERMISSIONS.SALES_DASHBOARD1_ACCESS.value,
                              PERMISSIONS.SALES1_SALES_DEPARTMENT_REVENUES_GRAPH.value,
                            ]}
                          >
                            <SalesDashboard1
                              graphOnly
                              graphView="salesDepartmentRevenues"
                            />
                          </SidebarDropdown>
                        ),
                      },
                      {
                        path: "active-unique-clients",
                        element: (
                          <SidebarDropdown
                            permissions={[
                              PERMISSIONS.SALES_DASHBOARD1_ACCESS.value,
                              PERMISSIONS.SALES1_ACTIVE_UNIQUE_CLIENTS_GRAPH.value,
                            ]}
                          >
                            <SalesDashboard1
                              graphOnly
                              graphView="activeUniqueClients"
                            />
                          </SidebarDropdown>
                        ),
                      },
                    ],
                  },
                  {
                    path: "sales-dashboard",
                    element: <SalesDashboardLayout />,
                    children: [
                      {
                        path: "",
                        element: <SalesDashboard />,
                      },
                      {
                        path: "virtual-office",
                        element: (
                          <SidebarDropdown
                            permissions={[
                              PERMISSIONS.SIDEBAR_SALES_DASHBOARD.value,
                              PERMISSIONS.SALES_VERTICAL_VIRTUAL_OFFICE.value,
                            ]}
                          >
                            <VirtualOfficeDashboard />
                          </SidebarDropdown>
                        ),
                      },
                      {
                        path: "virtual-office/client-onboarding",
                        element: (
                          <SidebarDropdown
                            permissions={[
                              PERMISSIONS.SIDEBAR_SALES_DASHBOARD.value,
                              PERMISSIONS.SALES_VERTICAL_VIRTUAL_OFFICE.value,
                              PERMISSIONS
                                .SALES_VERTICAL_VIRTUAL_OFFICE_ADD_CLIENT_CARD
                                .value,
                            ]}
                          >
                            <VirtualOfficeForm />
                          </SidebarDropdown>
                        ),
                      },
                      {
                        path: "virtual-office/revenues",
                        element: (
                          <SidebarDropdown
                            permissions={[
                              PERMISSIONS.SIDEBAR_SALES_DASHBOARD.value,
                              PERMISSIONS.SALES_VERTICAL_VIRTUAL_OFFICE.value,
                              PERMISSIONS
                                .SALES_VERTICAL_VIRTUAL_OFFICE_REVENUES_GRAPH
                                .value,
                            ]}
                          >
                            <VirtualOffice graphOnly dashboardProjectionMode />
                          </SidebarDropdown>
                        ),
                      },
                      {
                        path: "virtual-office/client-details",
                        element: (
                          <SidebarDropdown
                            permissions={[
                              PERMISSIONS.SIDEBAR_SALES_DASHBOARD.value,
                              PERMISSIONS.SALES_VERTICAL_VIRTUAL_OFFICE.value,
                              PERMISSIONS
                                .SALES_VERTICAL_VIRTUAL_OFFICE_CLIENT_DETAILS_CARD
                                .value,
                            ]}
                          >
                            <VirtualOfficeClients />
                          </SidebarDropdown>
                        ),
                      },
                      {
                        path: "virtual-office/mix-bag",
                        element: (
                          <SidebarDropdown
                            permissions={[
                              PERMISSIONS.SIDEBAR_SALES_DASHBOARD.value,
                              PERMISSIONS.SALES_VERTICAL_VIRTUAL_OFFICE.value,
                              PERMISSIONS
                                .SALES_VERTICAL_VIRTUAL_OFFICE_MIX_BAG_CARD
                                .value,
                            ]}
                          >
                            <VirtualOfficeDashboard emptyView />
                          </SidebarDropdown>
                        ),
                      },
                      {
                        path: "virtual-office/data",
                        element: (
                          <SidebarDropdown
                            permissions={[
                              PERMISSIONS.SIDEBAR_SALES_DASHBOARD.value,
                              PERMISSIONS.SALES_VERTICAL_VIRTUAL_OFFICE.value,
                              PERMISSIONS
                                .SALES_VERTICAL_VIRTUAL_OFFICE_DATA_CARD.value,
                            ]}
                          >
                            <VendorTable />
                          </SidebarDropdown>
                        ),
                      },
                      {
                        path: "virtual-office/data/vendor-onboard",
                        element: (
                          <SidebarDropdown
                            permissions={[
                              PERMISSIONS.SIDEBAR_SALES_DASHBOARD.value,
                              PERMISSIONS.SALES_VERTICAL_VIRTUAL_OFFICE.value,
                              PERMISSIONS
                                .SALES_VERTICAL_VIRTUAL_OFFICE_DATA_CARD.value,
                            ]}
                          >
                            <Vendor />
                          </SidebarDropdown>
                        ),
                      },
                      {
                        path: "virtual-office/data/:id",
                        element: (
                          <SidebarDropdown
                            permissions={[
                              PERMISSIONS.SIDEBAR_SALES_DASHBOARD.value,
                              PERMISSIONS.SALES_VERTICAL_VIRTUAL_OFFICE.value,
                              PERMISSIONS
                                .SALES_VERTICAL_VIRTUAL_OFFICE_DATA_CARD.value,
                            ]}
                          >
                            <ViewVendor />
                          </SidebarDropdown>
                        ),
                      },
                      {
                        path: "virtual-office/client/:clientId",
                        element: (
                          <SidebarDropdown
                            permissions={[
                              PERMISSIONS.SIDEBAR_SALES_DASHBOARD.value,
                              PERMISSIONS.SALES_VERTICAL_VIRTUAL_OFFICE.value,
                              PERMISSIONS
                                .SALES_VERTICAL_VIRTUAL_OFFICE_CLIENT_DETAILS_CARD
                                .value,
                            ]}
                          >
                            <ViewClientLayout />
                          </SidebarDropdown>
                        ),
                        children: [
                          {
                            path: "client-details",
                            element: <VirtualOfficeClientDetails />,
                          },
                          {
                            path: "desks",
                            element: <VirtualOfficeClientDesks />,
                          },
                          {
                            path: "revenue",
                            element: <VirtualOfficeClientRevenue />,
                          },
                        ],
                      },
                      {
                        path: "virtual-office/india-wise-occupancy",
                        element: (
                          <SidebarDropdown
                            permissions={[
                              PERMISSIONS.SIDEBAR_SALES_DASHBOARD.value,
                              PERMISSIONS.SALES_VERTICAL_VIRTUAL_OFFICE.value,
                              PERMISSIONS
                                .SALES_VERTICAL_VIRTUAL_OFFICE_INDIA_WISE_OCCUPANCY
                                .value,
                            ]}
                          >
                            <VirtualOfficeDashboard occupancyView="india" />
                          </SidebarDropdown>
                        ),
                      },
                      {
                        path: "virtual-office/sector-wise-occupancy",
                        element: (
                          <SidebarDropdown
                            permissions={[
                              PERMISSIONS.SIDEBAR_SALES_DASHBOARD.value,
                              PERMISSIONS.SALES_VERTICAL_VIRTUAL_OFFICE.value,
                              PERMISSIONS
                                .SALES_VERTICAL_VIRTUAL_OFFICE_SECTOR_WISE_OCCUPANCY
                                .value,
                            ]}
                          >
                            <VirtualOfficeDashboard occupancyView="sector" />
                          </SidebarDropdown>
                        ),
                      },
                      {
                        path: "virtual-office/sourcing-channels",
                        element: (
                          <SidebarDropdown
                            permissions={[
                              PERMISSIONS.SIDEBAR_SALES_DASHBOARD.value,
                              PERMISSIONS.SALES_VERTICAL_VIRTUAL_OFFICE.value,
                              PERMISSIONS
                                .SALES_VERTICAL_VIRTUAL_OFFICE_SOURCING_CHANNELS
                                .value,
                            ]}
                          >
                            <VirtualOfficeDashboard channelView="sourcing" />
                          </SidebarDropdown>
                        ),
                      },
                      {
                        path: "virtual-office/direct-vs-paid",
                        element: (
                          <SidebarDropdown
                            permissions={[
                              PERMISSIONS.SIDEBAR_SALES_DASHBOARD.value,
                              PERMISSIONS.SALES_VERTICAL_VIRTUAL_OFFICE.value,
                              PERMISSIONS
                                .SALES_VERTICAL_VIRTUAL_OFFICE_DIRECT_VS_PAID
                                .value,
                            ]}
                          >
                            <VirtualOfficeDashboard channelView="directPaid" />
                          </SidebarDropdown>
                        ),
                      },
                      {
                        path: "virtual-office/unique-client-count",
                        element: (
                          <SidebarDropdown
                            permissions={[
                              PERMISSIONS.SIDEBAR_SALES_DASHBOARD.value,
                              PERMISSIONS.SALES_VERTICAL_VIRTUAL_OFFICE.value,
                              PERMISSIONS
                                .SALES_VERTICAL_VIRTUAL_OFFICE_UNIQUE_CLIENT_COUNT_GRAPH
                                .value,
                            ]}
                          >
                            <VirtualOfficeDashboard uniqueClientsOnly />
                          </SidebarDropdown>
                        ),
                      },
                      {
                        path: "virtual-office/pipeline-renewal",
                        element: (
                          <SidebarDropdown
                            permissions={[
                              PERMISSIONS.SIDEBAR_SALES_DASHBOARD.value,
                              PERMISSIONS.SALES_VERTICAL_VIRTUAL_OFFICE.value,
                              PERMISSIONS
                                .SALES_VERTICAL_VIRTUAL_OFFICE_PIPELINE_RENEWAL_TABLE
                                .value,
                            ]}
                          >
                            <VirtualOfficeDashboard pipelineRenewalOnly />
                          </SidebarDropdown>
                        ),
                      },
                      {
                        path: "co-working",
                        element: (
                          <SidebarDropdown
                            permissions={[
                              PERMISSIONS.SIDEBAR_SALES_DASHBOARD.value,
                              PERMISSIONS.SALES_VERTICAL_COWORKING.value,
                            ]}
                          >
                            <CoWorkingDashboard />
                          </SidebarDropdown>
                        ),
                      },
                      {
                        path: "co-working/client-onboarding",
                        element: (
                          <SidebarDropdown
                            permissions={[
                              PERMISSIONS.SIDEBAR_SALES_DASHBOARD.value,
                              PERMISSIONS.SALES_VERTICAL_COWORKING.value,
                            ]}
                          >
                            <ClientOnboarding />
                          </SidebarDropdown>
                        ),
                      },
                      {
                        path: "co-working/client-details",
                        element: (
                          <SidebarDropdown
                            permissions={[
                              PERMISSIONS.SIDEBAR_SALES_DASHBOARD.value,
                              PERMISSIONS.SALES_VERTICAL_COWORKING.value,
                            ]}
                          >
                            <CoWorkingClients />
                          </SidebarDropdown>
                        ),
                      },
                      {
                        path: "co-working/client/:clientName",
                        element: (
                          <SidebarDropdown
                            permissions={[
                              PERMISSIONS.SIDEBAR_SALES_DASHBOARD.value,
                              PERMISSIONS.SALES_VERTICAL_COWORKING.value,
                            ]}
                          >
                            <ViewClientLayout />
                          </SidebarDropdown>
                        ),
                        children: [
                          {
                            path: "client-details",
                            element: <ClientDetails />,
                          },
                          {
                            path: "desks",
                            element: <Desks />,
                          },
                          {
                            path: "revenue",
                            element: <ClientRevenue />,
                          },
                          {
                            path: "members",
                            element: <ClientMembers />,
                          },
                          {
                            path: "members/view-member/:id",
                            element: <MemberDetails />,
                          },
                        ],
                      },
                      {
                        path: "co-working/mix-bag",
                        element: (
                          <SidebarDropdown
                            permissions={[
                              PERMISSIONS.SIDEBAR_SALES_DASHBOARD.value,
                              PERMISSIONS.SALES_VERTICAL_COWORKING.value,
                            ]}
                          >
                            <></>
                          </SidebarDropdown>
                        ),
                      },
                      {
                        path: "co-working/data",
                        element: (
                          <SidebarDropdown
                            permissions={[
                              PERMISSIONS.SIDEBAR_SALES_DASHBOARD.value,
                              PERMISSIONS.SALES_VERTICAL_COWORKING.value,
                            ]}
                          >
                            <VendorTable />
                          </SidebarDropdown>
                        ),
                      },
                      {
                        path: "co-working/data/vendor-onboard",
                        element: (
                          <SidebarDropdown
                            permissions={[
                              PERMISSIONS.SIDEBAR_SALES_DASHBOARD.value,
                              PERMISSIONS.SALES_VERTICAL_COWORKING.value,
                            ]}
                          >
                            <Vendor />
                          </SidebarDropdown>
                        ),
                      },
                      {
                        path: "co-working/data/:id",
                        element: (
                          <SidebarDropdown
                            permissions={[
                              PERMISSIONS.SIDEBAR_SALES_DASHBOARD.value,
                              PERMISSIONS.SALES_VERTICAL_COWORKING.value,
                            ]}
                          >
                            <ViewVendor />
                          </SidebarDropdown>
                        ),
                      },
                      {
                        path: "co-working/revenues",
                        element: (
                          <SidebarDropdown
                            permissions={[
                              PERMISSIONS.SIDEBAR_SALES_DASHBOARD.value,
                              PERMISSIONS.SALES_VERTICAL_COWORKING.value,
                              PERMISSIONS.SALES_VERTICAL_COWORKING_REVENUES_GRAPH
                                .value,
                            ]}
                          >
                            <CoWorkingDashboard revenueOnly />
                          </SidebarDropdown>
                        ),
                      },
                      {
                        path: "co-working/unique-client-count",
                        element: (
                          <SidebarDropdown
                            permissions={[
                              PERMISSIONS.SIDEBAR_SALES_DASHBOARD.value,
                              PERMISSIONS.SALES_VERTICAL_COWORKING.value,
                              PERMISSIONS
                                .SALES_VERTICAL_COWORKING_UNIQUE_CLIENT_COUNT_GRAPH
                                .value,
                            ]}
                          >
                            <CoWorkingDashboard uniqueClientsOnly />
                          </SidebarDropdown>
                        ),
                      },
                      {
                        path: "co-working/sector-wise-occupancy",
                        element: (
                          <SidebarDropdown
                            permissions={[
                              PERMISSIONS.SIDEBAR_SALES_DASHBOARD.value,
                              PERMISSIONS.SALES_VERTICAL_COWORKING.value,
                              PERMISSIONS
                                .SALES_VERTICAL_COWORKING_SECTOR_WISE_OCCUPANCY_GRAPH
                                .value,
                            ]}
                          >
                            <CoWorkingDashboard occupancyView="sector" />
                          </SidebarDropdown>
                        ),
                      },
                      {
                        path: "co-working/desk-wise-occupancy",
                        element: (
                          <SidebarDropdown
                            permissions={[
                              PERMISSIONS.SIDEBAR_SALES_DASHBOARD.value,
                              PERMISSIONS.SALES_VERTICAL_COWORKING.value,
                              PERMISSIONS
                                .SALES_VERTICAL_COWORKING_DESK_WISE_OCCUPANCY_GRAPH
                                .value,
                            ]}
                          >
                            <CoWorkingDashboard occupancyView="desk" />
                          </SidebarDropdown>
                        ),
                      },
                      {
                        path: "co-working/active-vs-inactive-client",
                        element: (
                          <SidebarDropdown
                            permissions={[
                              PERMISSIONS.SIDEBAR_SALES_DASHBOARD.value,
                              PERMISSIONS.SALES_VERTICAL_COWORKING.value,
                              PERMISSIONS
                                .SALES_VERTICAL_COWORKING_ACTIVE_VS_INACTIVE_CLIENT_CHART
                                .value,
                            ]}
                          >
                            <CoWorkingDashboard businessView="activeStatus" />
                          </SidebarDropdown>
                        ),
                      },
                      {
                        path: "co-working/client-type",
                        element: (
                          <SidebarDropdown
                            permissions={[
                              PERMISSIONS.SIDEBAR_SALES_DASHBOARD.value,
                              PERMISSIONS.SALES_VERTICAL_COWORKING.value,
                              PERMISSIONS
                                .SALES_VERTICAL_COWORKING_CLIENT_TYPE_CHART
                                .value,
                            ]}
                          >
                            <CoWorkingDashboard businessView="clientType" />
                          </SidebarDropdown>
                        ),
                      },
                      {
                        path: "co-working/pipeline-renewal",
                        element: (
                          <SidebarDropdown
                            permissions={[
                              PERMISSIONS.SIDEBAR_SALES_DASHBOARD.value,
                              PERMISSIONS.SALES_VERTICAL_COWORKING.value,
                              PERMISSIONS
                                .SALES_VERTICAL_COWORKING_PIPELINE_RENEWAL_TABLE
                                .value,
                            ]}
                          >
                            <CoWorkingDashboard pipelineRenewalOnly />
                          </SidebarDropdown>
                        ),
                      },
                      {
                        path: "meeting-room",
                        element: (
                          <SidebarDropdown
                            permissions={[
                              PERMISSIONS.SIDEBAR_SALES_DASHBOARD.value,
                              PERMISSIONS.SALES_VERTICAL_MEETING_ROOM.value,
                            ]}
                          >
                            <MeetingRoomDashboard />
                          </SidebarDropdown>
                        ),
                      },
                      {
                        path: "day-pass",
                        element: (
                          <SidebarDropdown
                            permissions={[
                              PERMISSIONS.SIDEBAR_SALES_DASHBOARD.value,
                              PERMISSIONS.SALES_VERTICAL_DAY_PASS.value,
                            ]}
                          >
                            <DayPassDashboard />
                          </SidebarDropdown>
                        ),
                      },
                      {
                        path: "day-pass/annual-revenue-target",
                        element: (
                          <SidebarDropdown
                            permissions={[
                              PERMISSIONS.SIDEBAR_SALES_DASHBOARD.value,
                              PERMISSIONS.SALES_VERTICAL_DAY_PASS.value,
                              PERMISSIONS
                                .SALES_VERTICAL_DAY_PASS_ANNUAL_REVENUE_TARGET_CARD
                                .value,
                            ]}
                          >
                            <DayPassDashboard cardView="annualRevenueTarget" />
                          </SidebarDropdown>
                        ),
                      },
                      {
                        path: "day-pass/revenues-booked",
                        element: (
                          <SidebarDropdown
                            permissions={[
                              PERMISSIONS.SIDEBAR_SALES_DASHBOARD.value,
                              PERMISSIONS.SALES_VERTICAL_DAY_PASS.value,
                              PERMISSIONS
                                .SALES_VERTICAL_DAY_PASS_REVENUES_BOOKED_CARD
                                .value,
                            ]}
                          >
                            <DayPassDashboard cardView="revenuesBooked" />
                          </SidebarDropdown>
                        ),
                      },
                      {
                        path: "day-pass/revenue-due",
                        element: (
                          <SidebarDropdown
                            permissions={[
                              PERMISSIONS.SIDEBAR_SALES_DASHBOARD.value,
                              PERMISSIONS.SALES_VERTICAL_DAY_PASS.value,
                              PERMISSIONS.SALES_VERTICAL_DAY_PASS_REVENUE_DUE_CARD
                                .value,
                            ]}
                          >
                            <DayPassDashboard cardView="revenueDue" />
                          </SidebarDropdown>
                        ),
                      },
                      {
                        path: "day-pass/average-day-pass-price",
                        element: (
                          <SidebarDropdown
                            permissions={[
                              PERMISSIONS.SIDEBAR_SALES_DASHBOARD.value,
                              PERMISSIONS.SALES_VERTICAL_DAY_PASS.value,
                              PERMISSIONS
                                .SALES_VERTICAL_DAY_PASS_AVERAGE_PRICE_CARD
                                .value,
                            ]}
                          >
                            <DayPassDashboard cardView="averagePrice" />
                          </SidebarDropdown>
                        ),
                      },
                      ...[
                        {
                          path: "active-unique-client",
                          cardView: "activeUniqueClient",
                          permission:
                            PERMISSIONS
                              .SALES_VERTICAL_DAY_PASS_ACTIVE_UNIQUE_CLIENT_CARD
                              .value,
                        },
                        {
                          path: "overall-bookings",
                          cardView: "overallBookings",
                          permission:
                            PERMISSIONS
                              .SALES_VERTICAL_DAY_PASS_OVERALL_BOOKINGS_CARD
                              .value,
                        },
                        {
                          path: "day-pass-bookings",
                          cardView: "dayPassBookings",
                          permission:
                            PERMISSIONS.SALES_VERTICAL_DAY_PASS_MTD_BOOKINGS_CARD
                              .value,
                        },
                        {
                          path: "average-monthly-surplus",
                          cardView: "averageMonthlySurplus",
                          permission:
                            PERMISSIONS
                              .SALES_VERTICAL_DAY_PASS_AVERAGE_MONTHLY_SURPLUS_CARD
                              .value,
                        },
                      ].map(({ path, cardView, permission }) => ({
                        path: `day-pass/${path}`,
                        element: (
                          <SidebarDropdown
                            permissions={[
                              PERMISSIONS.SIDEBAR_SALES_DASHBOARD.value,
                              PERMISSIONS.SALES_VERTICAL_DAY_PASS.value,
                              permission,
                            ]}
                          >
                            <DayPassDashboard cardView={cardView} />
                          </SidebarDropdown>
                        ),
                      })),
                      {
                        path: "day-pass/revenues",
                        element: (
                          <SidebarDropdown
                            permissions={[
                              PERMISSIONS.SIDEBAR_SALES_DASHBOARD.value,
                              PERMISSIONS.SALES_VERTICAL_DAY_PASS.value,
                              PERMISSIONS.SALES_VERTICAL_DAY_PASS_REVENUES_GRAPH
                                .value,
                            ]}
                          >
                            <MeetingRevenue
                              graphOnly
                              dashboardView
                              dashboardTitle="DAY PASS REVENUES"
                            />
                          </SidebarDropdown>
                        ),
                      },
                      {
                        path: "day-pass/unique-client-count",
                        element: (
                          <SidebarDropdown
                            permissions={[
                              PERMISSIONS.SIDEBAR_SALES_DASHBOARD.value,
                              PERMISSIONS.SALES_VERTICAL_DAY_PASS.value,
                              PERMISSIONS
                                .SALES_VERTICAL_DAY_PASS_UNIQUE_CLIENT_COUNT_GRAPH
                                .value,
                            ]}
                          >
                            <DayPassDashboard uniqueClientsOnly />
                          </SidebarDropdown>
                        ),
                      },
                      {
                        path: "day-pass/booking-breakdown",
                        element: (
                          <SidebarDropdown
                            permissions={[
                              PERMISSIONS.SIDEBAR_SALES_DASHBOARD.value,
                              PERMISSIONS.SALES_VERTICAL_DAY_PASS.value,
                              PERMISSIONS
                                .SALES_VERTICAL_DAY_PASS_BOOKING_BREAKDOWN_GRAPH
                                .value,
                            ]}
                          >
                            <DayPassDashboard dayPassChartView="booking" />
                          </SidebarDropdown>
                        ),
                      },
                      {
                        path: "day-pass/paid-vs-unpaid-clients",
                        element: (
                          <SidebarDropdown
                            permissions={[
                              PERMISSIONS.SIDEBAR_SALES_DASHBOARD.value,
                              PERMISSIONS.SALES_VERTICAL_DAY_PASS.value,
                              PERMISSIONS
                                .SALES_VERTICAL_DAY_PASS_PAID_VS_UNPAID_CLIENTS_GRAPH
                                .value,
                            ]}
                          >
                            <DayPassDashboard dayPassChartView="paymentStatus" />
                          </SidebarDropdown>
                        ),
                      },
                      {
                        path: "day-pass/client-details-today",
                        element: (
                          <SidebarDropdown
                            permissions={[
                              PERMISSIONS.SIDEBAR_SALES_DASHBOARD.value,
                              PERMISSIONS.SALES_VERTICAL_DAY_PASS.value,
                              PERMISSIONS
                                .SALES_VERTICAL_DAY_PASS_CLIENT_DETAILS_TODAY_TABLE
                                .value,
                            ]}
                          >
                            <DayPassDashboard clientDetailsTodayOnly />
                          </SidebarDropdown>
                        ),
                      },
                      {
                        path: "day-pass/add-client",
                        element: (
                          <SidebarDropdown
                            permissions={[
                              PERMISSIONS.SIDEBAR_SALES_DASHBOARD.value,
                              PERMISSIONS.SALES_VERTICAL_DAY_PASS.value,
                              PERMISSIONS.SALES_VERTICAL_DAY_PASS_ADD_CLIENT_MENU.value,
                            ]}
                          >
                            <AddClient />
                          </SidebarDropdown>
                        ),
                      },
                      {
                        path: "day-pass/manage-day-pass",
                        element: (
                          <SidebarDropdown
                            permissions={[
                              PERMISSIONS.SIDEBAR_SALES_DASHBOARD.value,
                              PERMISSIONS.SALES_VERTICAL_DAY_PASS.value,
                              PERMISSIONS.SALES_VERTICAL_DAY_PASS_MANAGE_DAY_PASS_MENU.value,
                            ]}
                          >
                            <Navigate
                              to="/app/dashboard/sales-dashboard/day-pass/manage-day-pass/external-clients"
                              replace
                            />
                          </SidebarDropdown>
                        ),
                      },
                      {
                        path: "day-pass/manage-day-pass/external-clients",
                        element: (
                          <SidebarDropdown
                            permissions={[
                              PERMISSIONS.SIDEBAR_SALES_DASHBOARD.value,
                              PERMISSIONS.SALES_VERTICAL_DAY_PASS.value,
                              PERMISSIONS.SALES_VERTICAL_DAY_PASS_MANAGE_DAY_PASS_MENU.value,
                            ]}
                          >
                            <ExternalClients
                              tableTitle="Day Pass External Clients"
                              filterToDayPass={true}
                            />
                          </SidebarDropdown>
                        ),
                      },
                      {
                        path: "day-pass/manage-day-pass/external-clients/visitor-history/:visitorId",
                        element: (
                          <SidebarDropdown
                            permissions={[
                              PERMISSIONS.SIDEBAR_SALES_DASHBOARD.value,
                              PERMISSIONS.SALES_VERTICAL_DAY_PASS.value,
                              PERMISSIONS.SALES_VERTICAL_DAY_PASS_MANAGE_DAY_PASS_MENU.value,
                            ]}
                          >
                            <VisitorHistory />
                          </SidebarDropdown>
                        ),
                      },
                      {
                        path: "day-pass/mix-bag",
                        element: (
                          <SidebarDropdown
                            permissions={[
                              PERMISSIONS.SIDEBAR_SALES_DASHBOARD.value,
                              PERMISSIONS.SALES_VERTICAL_DAY_PASS.value,
                              PERMISSIONS.SALES_VERTICAL_DAY_PASS_MIX_BAG_MENU.value,
                            ]}
                          >
                            <VisitorMixBag
                              basePath="/app/dashboard/sales-dashboard/day-pass/mix-bag"
                              ignoreCardPermissions
                              closeRoute="/app/dashboard/sales-dashboard/day-pass"
                              descriptionColor="#94a3b8"
                              allowedCardTypes={["dayPass", "convert"]}
                            />
                          </SidebarDropdown>
                        ),
                      },
                      {
                        path: "day-pass/mix-bag/repeat-day-pass",
                        element: (
                          <SidebarDropdown
                            permissions={[
                              PERMISSIONS.SIDEBAR_SALES_DASHBOARD.value,
                              PERMISSIONS.SALES_VERTICAL_DAY_PASS.value,
                              PERMISSIONS.SALES_VERTICAL_DAY_PASS_MIX_BAG_MENU.value,
                            ]}
                          >
                            <Navigate
                              to="/app/dashboard/sales-dashboard/day-pass/mix-bag/repeat-day-pass/repeat-external-companies"
                              replace
                            />
                          </SidebarDropdown>
                        ),
                      },
                      {
                        path: "day-pass/mix-bag/repeat-day-pass/*",
                        element: (
                          <SidebarDropdown
                            permissions={[
                              PERMISSIONS.SIDEBAR_SALES_DASHBOARD.value,
                              PERMISSIONS.SALES_VERTICAL_DAY_PASS.value,
                              PERMISSIONS.SALES_VERTICAL_DAY_PASS_MIX_BAG_MENU.value,
                            ]}
                          >
                            <RepeatExternalCompaanies
                              returnRoute="/app/dashboard/sales-dashboard/day-pass/manage-day-pass/external-clients"
                            />
                          </SidebarDropdown>
                        ),
                      },
                      {
                        path: "day-pass/mix-bag/visitors-to-client",
                        element: (
                          <SidebarDropdown
                            permissions={[
                              PERMISSIONS.SIDEBAR_SALES_DASHBOARD.value,
                              PERMISSIONS.SALES_VERTICAL_DAY_PASS.value,
                              PERMISSIONS.SALES_VERTICAL_DAY_PASS_MIX_BAG_MENU.value,
                            ]}
                          >
                            <Navigate
                              to="/app/dashboard/sales-dashboard/day-pass/mix-bag/visitors-to-client/convert-internal-visitors"
                              replace
                            />
                          </SidebarDropdown>
                        ),
                      },
                      {
                        path: "day-pass/mix-bag/visitors-to-client/*",
                        element: (
                          <SidebarDropdown
                            permissions={[
                              PERMISSIONS.SIDEBAR_SALES_DASHBOARD.value,
                              PERMISSIONS.SALES_VERTICAL_DAY_PASS.value,
                              PERMISSIONS.SALES_VERTICAL_DAY_PASS_MIX_BAG_MENU.value,
                            ]}
                          >
                            <ConvertInternalVisitors
                              returnRoute="/app/dashboard/sales-dashboard/day-pass/manage-day-pass/external-clients"
                            />
                          </SidebarDropdown>
                        ),
                      },
                      {
                        path: "day-pass/reports",
                        element: (
                          <SidebarDropdown
                            permissions={[
                              PERMISSIONS.SIDEBAR_SALES_DASHBOARD.value,
                              PERMISSIONS.SALES_VERTICAL_DAY_PASS.value,
                              PERMISSIONS.SALES_VERTICAL_DAY_PASS_REPORTS_MENU.value,
                            ]}
                          >
                            <VisitorReports dayPassOnly />
                          </SidebarDropdown>
                        ),
                      },
                      {
                        path: "meeting-room/revenues",
                        element: (
                          <SidebarDropdown
                            permissions={[
                              PERMISSIONS.SIDEBAR_SALES_DASHBOARD.value,
                              PERMISSIONS.SALES_VERTICAL_MEETING_ROOM.value,
                              PERMISSIONS
                                .SALES_VERTICAL_MEETING_ROOM_REVENUES_GRAPH
                                .value,
                            ]}
                          >
                            <MeetingRevenue graphOnly dashboardView />
                          </SidebarDropdown>
                        ),
                      },
                      {
                        path: "meeting-room/unique-client-count",
                        element: (
                          <SidebarDropdown
                            permissions={[
                              PERMISSIONS.SIDEBAR_SALES_DASHBOARD.value,
                              PERMISSIONS.SALES_VERTICAL_MEETING_ROOM.value,
                              PERMISSIONS
                                .SALES_VERTICAL_MEETING_ROOM_UNIQUE_CLIENT_COUNT_GRAPH
                                .value,
                            ]}
                          >
                            <MeetingRoomDashboard uniqueClientsOnly />
                          </SidebarDropdown>
                        ),
                      },
                      {
                        path: "meeting-room/monthly-clients",
                        element: (
                          <SidebarDropdown
                            permissions={[
                              PERMISSIONS.SIDEBAR_SALES_DASHBOARD.value,
                              PERMISSIONS.SALES_VERTICAL_MEETING_ROOM.value,
                              PERMISSIONS
                                .SALES_VERTICAL_MEETING_ROOM_INTERNAL_COMMITMENT_UTILIZATION_GRAPH
                                .value,
                            ]}
                          >
                            <MeetingRoomDashboard meetingChartView="internalCommitmentUtilization" />
                          </SidebarDropdown>
                        ),
                      },
                      {
                        path: "meeting-room/internal-external-bookings",
                        element: (
                          <SidebarDropdown
                            permissions={[
                              PERMISSIONS.SIDEBAR_SALES_DASHBOARD.value,
                              PERMISSIONS.SALES_VERTICAL_MEETING_ROOM.value,
                              PERMISSIONS
                                .SALES_VERTICAL_MEETING_ROOM_INTERNAL_EXTERNAL_BOOKINGS_GRAPH
                                .value,
                            ]}
                          >
                            <MeetingRoomDashboard meetingChartView="internalExternalBookings" />
                          </SidebarDropdown>
                        ),
                      },
                      {
                        path: "meeting-room/booked-hours-cancelled",
                        element: (
                          <SidebarDropdown
                            permissions={[
                              PERMISSIONS.SIDEBAR_SALES_DASHBOARD.value,
                              PERMISSIONS.SALES_VERTICAL_MEETING_ROOM.value,
                              PERMISSIONS
                                .SALES_VERTICAL_MEETING_ROOM_BOOKED_HOURS_CANCELLED_GRAPH
                                .value,
                            ]}
                          >
                            <MeetingRoomDashboard meetingChartView="bookedHoursCancelled" />
                          </SidebarDropdown>
                        ),
                      },
                      {
                        path: "meeting-room/meeting-duration-breakdown",
                        element: (
                          <SidebarDropdown
                            permissions={[
                              PERMISSIONS.SIDEBAR_SALES_DASHBOARD.value,
                              PERMISSIONS.SALES_VERTICAL_MEETING_ROOM.value,
                              PERMISSIONS
                                .SALES_VERTICAL_MEETING_ROOM_MEETING_DURATION_BREAKDOWN_GRAPH
                                .value,
                            ]}
                          >
                            <MeetingRoomDashboard meetingChartView="meetingDurationBreakdown" />
                          </SidebarDropdown>
                        ),
                      },
                      {
                        path: "meeting-room/external-guests",
                        element: (
                          <SidebarDropdown
                            permissions={[
                              PERMISSIONS.SIDEBAR_SALES_DASHBOARD.value,
                              PERMISSIONS.SALES_VERTICAL_MEETING_ROOM.value,
                              PERMISSIONS
                                .SALES_VERTICAL_MEETING_ROOM_EXTERNAL_GUESTS_GRAPH
                                .value,
                            ]}
                          >
                            <MeetingRoomDashboard operationalChartView="externalGuests" />
                          </SidebarDropdown>
                        ),
                      },
                      {
                        path: "meeting-room/average-occupancy",
                        element: (
                          <SidebarDropdown
                            permissions={[
                              PERMISSIONS.SIDEBAR_SALES_DASHBOARD.value,
                              PERMISSIONS.SALES_VERTICAL_MEETING_ROOM.value,
                              PERMISSIONS
                                .SALES_VERTICAL_MEETING_ROOM_AVERAGE_OCCUPANCY_GRAPH
                                .value,
                            ]}
                          >
                            <MeetingRoomDashboard operationalChartView="averageOccupancy" />
                          </SidebarDropdown>
                        ),
                      },
                      {
                        path: "meeting-room/availability-status",
                        element: (
                          <SidebarDropdown
                            permissions={[
                              PERMISSIONS.SIDEBAR_SALES_DASHBOARD.value,
                              PERMISSIONS.SALES_VERTICAL_MEETING_ROOM.value,
                              PERMISSIONS
                                .SALES_VERTICAL_MEETING_ROOM_AVAILABILITY_STATUS_GRAPH
                                .value,
                            ]}
                          >
                            <MeetingRoomDashboard operationalChartView="availabilityStatus" />
                          </SidebarDropdown>
                        ),
                      },
                      {
                        path: "meeting-room/busy-time-week",
                        element: (
                          <SidebarDropdown
                            permissions={[
                              PERMISSIONS.SIDEBAR_SALES_DASHBOARD.value,
                              PERMISSIONS.SALES_VERTICAL_MEETING_ROOM.value,
                              PERMISSIONS
                                .SALES_VERTICAL_MEETING_ROOM_BUSY_TIME_WEEK_GRAPH
                                .value,
                            ]}
                          >
                            <MeetingRoomDashboard operationalChartView="busyTimeWeek" />
                          </SidebarDropdown>
                        ),
                      },
                      {
                        path: "meeting-room/ongoing-upcoming-meetings",
                        element: (
                          <SidebarDropdown
                            permissions={[
                              PERMISSIONS.SIDEBAR_SALES_DASHBOARD.value,
                              PERMISSIONS.SALES_VERTICAL_MEETING_ROOM.value,
                              PERMISSIONS
                                .SALES_VERTICAL_MEETING_ROOM_ONGOING_UPCOMING_TABLE
                                .value,
                            ]}
                          >
                            <MeetingRoomDashboard meetingsTableOnly />
                          </SidebarDropdown>
                        ),
                      },
                      {
                        path: "meeting-room/book-meeting",
                        element: (
                          <SidebarDropdown
                            permissions={[
                              PERMISSIONS.SIDEBAR_SALES_DASHBOARD.value,
                              PERMISSIONS.SALES_VERTICAL_MEETING_ROOM.value,
                              PERMISSIONS.SALES_VERTICAL_MEETING_ROOM_BOOK_CARD
                                .value,
                            ]}
                          >
                            <BookMeetings
                              bookingBasePath="/app/dashboard/sales-dashboard/meeting-room/book-meeting"
                            />
                          </SidebarDropdown>
                        ),
                      },
                      {
                        path: "meeting-room/book-meeting/schedule-meeting",
                        element: (
                          <SidebarDropdown
                            permissions={[
                              PERMISSIONS.SIDEBAR_SALES_DASHBOARD.value,
                              PERMISSIONS.SALES_VERTICAL_MEETING_ROOM.value,
                              PERMISSIONS.SALES_VERTICAL_MEETING_ROOM_BOOK_CARD
                                .value,
                            ]}
                          >
                            <MeetingFormLayout
                              calendarRoute="/app/dashboard/sales-dashboard/meeting-room/calendar"
                            />
                          </SidebarDropdown>
                        ),
                      },
                      {
                        path: "meeting-room/manage-bookings",
                        element: (
                          <SidebarDropdown
                            permissions={[
                              PERMISSIONS.SIDEBAR_SALES_DASHBOARD.value,
                              PERMISSIONS.SALES_VERTICAL_MEETING_ROOM.value,
                              PERMISSIONS
                                .SALES_VERTICAL_MEETING_ROOM_MANAGE_BOOKINGS_CARD
                                .value,
                            ]}
                          >
                            <ManageMeetingsLayout
                              basePath="/app/dashboard/sales-dashboard/meeting-room/manage-bookings"
                              ignoreTabPermissions
                            />
                          </SidebarDropdown>
                        ),
                        children: [
                          {
                            path: "internal-meetings",
                            element: <ManageMeetings />,
                          },
                          {
                            path: "external-clients",
                            element: <ExternalMeetingClients />,
                          },
                        ],
                      },
                      {
                        path: "meeting-room/calendar",
                        element: (
                          <SidebarDropdown
                            permissions={[
                              PERMISSIONS.SIDEBAR_SALES_DASHBOARD.value,
                              PERMISSIONS.SALES_VERTICAL_MEETING_ROOM.value,
                              PERMISSIONS
                                .SALES_VERTICAL_MEETING_ROOM_CALENDAR_CARD.value,
                            ]}
                          >
                            <MeetingCalendar />
                          </SidebarDropdown>
                        ),
                      },
                      {
                        path: "meeting-room/mix-bag",
                        element: (
                          <SidebarDropdown
                            permissions={[
                              PERMISSIONS.SIDEBAR_SALES_DASHBOARD.value,
                              PERMISSIONS.SALES_VERTICAL_MEETING_ROOM.value,
                              PERMISSIONS
                                .SALES_VERTICAL_MEETING_ROOM_MIX_BAG_CARD.value,
                            ]}
                          >
                            <VisitorMixBag
                              basePath="/app/dashboard/sales-dashboard/meeting-room/mix-bag"
                              ignoreCardPermissions
                              financeCardStyle
                              hideAllCards
                            />
                          </SidebarDropdown>
                        ),
                      },
                      {
                        path: "meeting-room/data/*",
                        element: (
                          <SidebarDropdown
                            permissions={[
                              PERMISSIONS.SIDEBAR_SALES_DASHBOARD.value,
                              PERMISSIONS.SALES_VERTICAL_MEETING_ROOM.value,
                              PERMISSIONS.SALES_VERTICAL_MEETING_ROOM_DATA_CARD
                                .value,
                            ]}
                          >
                            <Reviews
                              basePath="/app/dashboard/sales-dashboard/meeting-room/data"
                              ignoreTabPermissions
                            />
                          </SidebarDropdown>
                        ),
                      },
                      {
                        path: "meeting-room/reports",
                        element: (
                          <SidebarDropdown
                            permissions={[
                              PERMISSIONS.SIDEBAR_SALES_DASHBOARD.value,
                              PERMISSIONS.SALES_VERTICAL_MEETING_ROOM.value,
                              PERMISSIONS
                                .SALES_VERTICAL_MEETING_ROOM_REPORTS_CARD.value,
                            ]}
                          >
                            <MeetingReports />
                          </SidebarDropdown>
                        ),
                      },
                      {
                        path: "meeting-room/setting",
                        element: (
                          <SidebarDropdown
                            permissions={[
                              PERMISSIONS.SIDEBAR_SALES_DASHBOARD.value,
                              PERMISSIONS.SALES_VERTICAL_MEETING_ROOM.value,
                            ]}
                          >
                            <MeetingSettings />
                          </SidebarDropdown>
                        ),
                      },
                      {
                        path: "workation",
                        element: (
                          <SidebarDropdown
                            permissions={[
                              PERMISSIONS.SIDEBAR_SALES_DASHBOARD.value,
                              PERMISSIONS.SALES_VERTICAL_WORKATION.value,
                            ]}
                          >
                            <WorkationDashboard />
                          </SidebarDropdown>
                        ),
                      },
                      ...[
                        {
                          path: "mix-bag",
                          permission:
                            PERMISSIONS.SALES_VERTICAL_WORKATION_MIX_BAG_CARD
                              .value,
                        },
                        {
                          path: "client-onboarding",
                          permission:
                            PERMISSIONS
                              .SALES_VERTICAL_WORKATION_ONBOARD_CUSTOMERS_CARD
                              .value,
                        },
                        {
                          path: "overall-summary",
                          permission:
                            PERMISSIONS
                              .SALES_VERTICAL_WORKATION_OVERALL_SUMMARY_CARD
                              .value,
                        },
                        {
                          path: "client-details",
                          permission:
                            PERMISSIONS
                              .SALES_VERTICAL_WORKATION_OVERALL_SUMMARY_CARD
                              .value,
                        },
                        {
                          path: "data",
                          permission:
                            PERMISSIONS.SALES_VERTICAL_WORKATION_DATA_CARD
                              .value,
                        },
                      ].map(({ path, permission }) => ({
                        path: `workation/${path}`,
                        element: (
                          <SidebarDropdown
                            permissions={[
                              PERMISSIONS.SIDEBAR_SALES_DASHBOARD.value,
                              PERMISSIONS.SALES_VERTICAL_WORKATION.value,
                              permission,
                            ]}
                          >
                            {path === "client-onboarding" ? (
                              <WorkationClients autoOpenCreate />
                            ) : path === "client-details" ? (
                              <WorkationClients />
                            ) : path === "data" ? (
                              <VendorTable />
                            ) : null}
                          </SidebarDropdown>
                        ),
                      })),
                      {
                        path: "workation/data/vendor-onboard",
                        element: (
                          <SidebarDropdown
                            permissions={[
                              PERMISSIONS.SIDEBAR_SALES_DASHBOARD.value,
                              PERMISSIONS.SALES_VERTICAL_WORKATION.value,
                              PERMISSIONS.SALES_VERTICAL_WORKATION_DATA_CARD.value,
                            ]}
                          >
                            <Vendor />
                          </SidebarDropdown>
                        ),
                      },
                      ...[
                        {
                          path: "annual-revenue-target",
                          cardView: "annualRevenueTarget",
                          permission:
                            PERMISSIONS
                              .SALES_VERTICAL_WORKATION_ANNUAL_REVENUE_TARGET_CARD
                              .value,
                        },
                        {
                          path: "revenue-booked",
                          cardView: "revenueBooked",
                          permission:
                            PERMISSIONS
                              .SALES_VERTICAL_WORKATION_REVENUE_BOOKED_CARD
                              .value,
                        },
                        {
                          path: "revenue-due",
                          cardView: "revenueDue",
                          permission:
                            PERMISSIONS
                              .SALES_VERTICAL_WORKATION_REVENUE_DUE_CARD.value,
                        },
                        {
                          path: "average-price",
                          cardView: "averagePrice",
                          permission:
                            PERMISSIONS
                              .SALES_VERTICAL_WORKATION_AVERAGE_PRICE_CARD.value,
                        },
                        {
                          path: "active-unique-customers",
                          cardView: "activeUniqueCustomers",
                          permission:
                            PERMISSIONS
                              .SALES_VERTICAL_WORKATION_ACTIVE_UNIQUE_CUSTOMERS_CARD
                              .value,
                        },
                        {
                          path: "repeat-client",
                          cardView: "repeatClients",
                          permission:
                            PERMISSIONS
                              .SALES_VERTICAL_WORKATION_REPEAT_CLIENT_CARD
                              .value,
                        },
                        {
                          path: "dead-unique-clients",
                          cardView: "deadUniqueClients",
                          permission:
                            PERMISSIONS
                              .SALES_VERTICAL_WORKATION_DEAD_UNIQUE_CLIENTS_CARD
                              .value,
                        },
                        {
                          path: "average-shortfall-surplus",
                          cardView: "averageShortfallSurplus",
                          permission:
                            PERMISSIONS
                              .SALES_VERTICAL_WORKATION_AVERAGE_SHORTFALL_SURPLUS_CARD
                              .value,
                        },
                      ].map(({ path, cardView, permission }) => ({
                        path: `workation/${path}`,
                        element: (
                          <SidebarDropdown
                            permissions={[
                              PERMISSIONS.SIDEBAR_SALES_DASHBOARD.value,
                              PERMISSIONS.SALES_VERTICAL_WORKATION.value,
                              permission,
                            ]}
                          >
                            <WorkationDashboard cardView={cardView} />
                          </SidebarDropdown>
                        ),
                      })),
                      {
                        path: "workation/revenues",
                        element: (
                          <SidebarDropdown
                            permissions={[
                              PERMISSIONS.SIDEBAR_SALES_DASHBOARD.value,
                              PERMISSIONS.SALES_VERTICAL_WORKATION.value,
                              PERMISSIONS
                                .SALES_VERTICAL_WORKATION_REVENUES_GRAPH.value,
                            ]}
                          >
                            <WorkationDashboard revenueOnly />
                          </SidebarDropdown>
                        ),
                      },
                      {
                        path: "workation/unique-client-count",
                        element: (
                          <SidebarDropdown
                            permissions={[
                              PERMISSIONS.SIDEBAR_SALES_DASHBOARD.value,
                              PERMISSIONS.SALES_VERTICAL_WORKATION.value,
                              PERMISSIONS
                                .SALES_VERTICAL_WORKATION_UNIQUE_CLIENT_COUNT_GRAPH
                                .value,
                            ]}
                          >
                            <WorkationDashboard uniqueClientsOnly />
                          </SidebarDropdown>
                        ),
                      },
                      ...[
                        {
                          path: "payment-status",
                          chartView: "paymentStatus",
                          permission:
                            PERMISSIONS
                              .SALES_VERTICAL_WORKATION_PAYMENT_STATUS_GRAPH
                              .value,
                        },
                        {
                          path: "new-vs-repeat-clients",
                          chartView: "newRepeat",
                          permission:
                            PERMISSIONS
                              .SALES_VERTICAL_WORKATION_NEW_VS_REPEAT_CLIENTS_GRAPH
                              .value,
                        },
                        {
                          path: "sector-wise-clients",
                          chartView: "sector",
                          permission:
                            PERMISSIONS
                              .SALES_VERTICAL_WORKATION_SECTOR_WISE_CLIENTS_GRAPH
                              .value,
                        },
                        {
                          path: "booking-source",
                          chartView: "bookingSource",
                          permission:
                            PERMISSIONS
                              .SALES_VERTICAL_WORKATION_BOOKING_SOURCE_GRAPH
                              .value,
                        },
                      ].map(({ path, chartView, permission }) => ({
                        path: `workation/${path}`,
                        element: (
                          <SidebarDropdown
                            permissions={[
                              PERMISSIONS.SIDEBAR_SALES_DASHBOARD.value,
                              PERMISSIONS.SALES_VERTICAL_WORKATION.value,
                              permission,
                            ]}
                          >
                            <WorkationDashboard
                              operationalChartView={chartView}
                            />
                          </SidebarDropdown>
                        ),
                      })),
                      {
                        path: "workation/unpaid-invoices",
                        element: (
                          <SidebarDropdown
                            permissions={[
                              PERMISSIONS.SIDEBAR_SALES_DASHBOARD.value,
                              PERMISSIONS.SALES_VERTICAL_WORKATION.value,
                              PERMISSIONS
                                .SALES_VERTICAL_WORKATION_UNPAID_INVOICES_TABLE
                                .value,
                            ]}
                          >
                            <WorkationDashboard unpaidInvoicesOnly />
                          </SidebarDropdown>
                        ),
                      },
                      {
                        path: "alternate-channel",
                        element: (
                          <SidebarDropdown
                            permissions={[
                              PERMISSIONS.SIDEBAR_SALES_DASHBOARD.value,
                              PERMISSIONS
                                .SALES_VERTICAL_ALTERNATE_CHANNEL.value,
                            ]}
                          >
                            <AlternateChannelDashboard />
                          </SidebarDropdown>
                        ),
                      },
                      ...[
                        {
                          path: "client-onboarding",
                          permission:
                            PERMISSIONS
                              .SALES_VERTICAL_ALTERNATE_ONBOARD_CUSTOMERS_CARD
                              .value,
                        },
                        {
                          path: "overall-summary",
                          permission:
                            PERMISSIONS
                              .SALES_VERTICAL_ALTERNATE_OVERALL_SUMMARY_CARD
                              .value,
                        },
                        {
                          path: "client-details",
                          permission:
                            PERMISSIONS
                              .SALES_VERTICAL_ALTERNATE_OVERALL_SUMMARY_CARD
                              .value,
                        },
                        {
                          path: "mix-bag",
                          permission:
                            PERMISSIONS.SALES_VERTICAL_ALTERNATE_MIX_BAG_CARD
                              .value,
                        },
                        {
                          path: "data",
                          permission:
                            PERMISSIONS.SALES_VERTICAL_ALTERNATE_DATA_CARD
                              .value,
                        },
                      ].map(({ path, permission }) => ({
                        path: `alternate-channel/${path}`,
                        element: (
                          <SidebarDropdown
                            permissions={[
                              PERMISSIONS.SIDEBAR_SALES_DASHBOARD.value,
                              PERMISSIONS
                                .SALES_VERTICAL_ALTERNATE_CHANNEL.value,
                              permission,
                            ]}
                          >
                            {path === "client-onboarding" ? (
                              <AlternateClients autoOpenCreate />
                            ) : path === "client-details" ? (
                              <AlternateClients />
                            ) : path === "data" ? (
                              <VendorTable />
                            ) : null}
                          </SidebarDropdown>
                        ),
                      })),
                      {
                        path: "alternate-channel/data/vendor-onboard",
                        element: (
                          <SidebarDropdown
                            permissions={[
                              PERMISSIONS.SIDEBAR_SALES_DASHBOARD.value,
                              PERMISSIONS.SALES_VERTICAL_ALTERNATE_CHANNEL.value,
                              PERMISSIONS.SALES_VERTICAL_ALTERNATE_DATA_CARD.value,
                            ]}
                          >
                            <Vendor />
                          </SidebarDropdown>
                        ),
                      },
                      ...[
                        {
                          path: "annual-revenue-target",
                          cardView: "annualRevenueTarget",
                          permission:
                            PERMISSIONS
                              .SALES_VERTICAL_ALTERNATE_ANNUAL_REVENUE_TARGET_CARD
                              .value,
                        },
                        {
                          path: "revenue-booked",
                          cardView: "revenueBooked",
                          permission:
                            PERMISSIONS
                              .SALES_VERTICAL_ALTERNATE_REVENUE_BOOKED_CARD
                              .value,
                        },
                        {
                          path: "revenue-due",
                          cardView: "revenueDue",
                          permission:
                            PERMISSIONS
                              .SALES_VERTICAL_ALTERNATE_REVENUE_DUE_CARD.value,
                        },
                        {
                          path: "average-price",
                          cardView: "averagePrice",
                          permission:
                            PERMISSIONS
                              .SALES_VERTICAL_ALTERNATE_AVERAGE_PRICE_CARD
                              .value,
                        },
                        {
                          path: "active-unique-customers",
                          cardView: "activeUniqueCustomers",
                          permission:
                            PERMISSIONS
                              .SALES_VERTICAL_ALTERNATE_ACTIVE_UNIQUE_CUSTOMERS_CARD
                              .value,
                        },
                        {
                          path: "repeat-client",
                          cardView: "repeatClients",
                          permission:
                            PERMISSIONS
                              .SALES_VERTICAL_ALTERNATE_REPEAT_CLIENT_CARD
                              .value,
                        },
                        {
                          path: "dead-unique-clients",
                          cardView: "deadUniqueClients",
                          permission:
                            PERMISSIONS
                              .SALES_VERTICAL_ALTERNATE_DEAD_UNIQUE_CLIENTS_CARD
                              .value,
                        },
                        {
                          path: "average-shortfall-surplus",
                          cardView: "averageShortfallSurplus",
                          permission:
                            PERMISSIONS
                              .SALES_VERTICAL_ALTERNATE_AVERAGE_SHORTFALL_SURPLUS_CARD
                              .value,
                        },
                      ].map(({ path, cardView, permission }) => ({
                        path: `alternate-channel/${path}`,
                        element: (
                          <SidebarDropdown
                            permissions={[
                              PERMISSIONS.SIDEBAR_SALES_DASHBOARD.value,
                              PERMISSIONS
                                .SALES_VERTICAL_ALTERNATE_CHANNEL.value,
                              permission,
                            ]}
                          >
                            <AlternateChannelDashboard cardView={cardView} />
                          </SidebarDropdown>
                        ),
                      })),
                      {
                        path: "alternate-channel/revenues",
                        element: (
                          <SidebarDropdown
                            permissions={[
                              PERMISSIONS.SIDEBAR_SALES_DASHBOARD.value,
                              PERMISSIONS
                                .SALES_VERTICAL_ALTERNATE_CHANNEL.value,
                              PERMISSIONS
                                .SALES_VERTICAL_ALTERNATE_REVENUES_GRAPH.value,
                            ]}
                          >
                            <AlternateChannelDashboard revenueOnly />
                          </SidebarDropdown>
                        ),
                      },
                      {
                        path: "alternate-channel/unique-client-count",
                        element: (
                          <SidebarDropdown
                            permissions={[
                              PERMISSIONS.SIDEBAR_SALES_DASHBOARD.value,
                              PERMISSIONS
                                .SALES_VERTICAL_ALTERNATE_CHANNEL.value,
                              PERMISSIONS
                                .SALES_VERTICAL_ALTERNATE_UNIQUE_CLIENT_COUNT_GRAPH
                                .value,
                            ]}
                          >
                            <AlternateChannelDashboard uniqueClientsOnly />
                          </SidebarDropdown>
                        ),
                      },
                      ...[
                        {
                          path: "new-vs-repeat-clients",
                          chartView: "newRepeat",
                          permission:
                            PERMISSIONS
                              .SALES_VERTICAL_ALTERNATE_NEW_VS_REPEAT_CLIENTS_GRAPH
                              .value,
                        },
                        {
                          path: "sector-wise-clients",
                          chartView: "sector",
                          permission:
                            PERMISSIONS
                              .SALES_VERTICAL_ALTERNATE_SECTOR_WISE_CLIENTS_GRAPH
                              .value,
                        },
                        {
                          path: "payment-status",
                          chartView: "paymentStatus",
                          permission:
                            PERMISSIONS
                              .SALES_VERTICAL_ALTERNATE_PAYMENT_STATUS_GRAPH
                              .value,
                        },
                        {
                          path: "booking-source",
                          chartView: "bookingSource",
                          permission:
                            PERMISSIONS
                              .SALES_VERTICAL_ALTERNATE_BOOKING_SOURCE_GRAPH.value,
                        },
                      ].map(({ path, chartView, permission }) => ({
                        path: `alternate-channel/${path}`,
                        element: (
                          <SidebarDropdown
                            permissions={[
                              PERMISSIONS.SIDEBAR_SALES_DASHBOARD.value,
                              PERMISSIONS
                                .SALES_VERTICAL_ALTERNATE_CHANNEL.value,
                              permission,
                            ]}
                          >
                            <AlternateChannelDashboard
                              operationalChartView={chartView}
                            />
                          </SidebarDropdown>
                        ),
                      })),
                      {
                        path: "alternate-channel/unpaid-invoices",
                        element: (
                          <SidebarDropdown
                            permissions={[
                              PERMISSIONS.SIDEBAR_SALES_DASHBOARD.value,
                              PERMISSIONS
                                .SALES_VERTICAL_ALTERNATE_CHANNEL.value,
                              PERMISSIONS
                                .SALES_VERTICAL_ALTERNATE_UNPAID_INVOICES_TABLE
                                .value,
                            ]}
                          >
                            <AlternateChannelDashboard unpaidInvoicesOnly />
                          </SidebarDropdown>
                        ),
                      },
                      {
                        path: "turnover",
                        element: <ActualBusinessRevenue />,
                      },

                      {
                        path: "unique-leads",
                        element: <UniqueLeads />,
                      },
                      {
                        path: "unique-leads/:client",
                        element: <ViewClientInfo />,
                      },
                      {
                        path: "unique-clients",
                        element: <UniqueClients />,
                      },
                      {
                        path: "finance",
                        element: <SalesFinance />,
                        children: [
                          {
                            path: "budget",
                            element: <BudgetPage />,
                          },
                          {
                            path: "budget-history",
                            element: <DepartmentBudgetHistory />,
                          },
                          {
                            path: "payment-schedule",
                            element: <PaymentScheduleCommon />,
                          },
                          {
                            path: "voucher",
                            element: <Reimbursement />,
                          },
                          {
                            path: "reject-voucher",
                            element: <DepartmentRejectedVoucher />,
                          },
                          {
                            path: "voucher-history",
                            element: <DepartmentVoucherHistory />,
                          },
                        ],
                      },
                      {
                        path: "mix-bag",
                        element: <SalesMixBag />,
                      },
                      {
                        path: "mix-bag/enquiries",
                        element: (
                          <SidebarDropdown permissions={[PERMISSIONS.SALES_PARTNERS_MIX_BAG.value]}>
                            <SalesPartners />
                          </SidebarDropdown>
                        ),
                      },
                      {
                        path: "mix-bag/partners",
                        element: <Navigate to="/app/dashboard/sales-dashboard/mix-bag/enquiries" replace />,
                      },
                      {
                        path: "mix-bag/inventory",
                        // element: <CoWorkingSeats />,
                        element: <CheckAvailability />,
                      },
                      {
                        path: "mix-bag/inventory/:location",
                        element: <BuildingUnits />,
                      },
                      {
                        path: "mix-bag/inventory/:location/:unit",
                        element: <ViewAvailability />,
                      },
                      {
                        path: "inventory",
                        // element: <CoWorkingSeats />,
                        element: <CheckAvailability />,
                      },
                      {
                        path: "inventory/:id",
                        element: <CoWorkingDetails />,
                      },
                      {
                        path: "mix-bag/inventory",
                        element: <CheckAvailability />,
                      },
                      {
                        path: "inventory",
                        element: <CheckAvailability />,
                      },
                      // {
                      //   path: "mix-bag/inventory/check-availability",
                      //   element: <CheckAvailability />,
                      // },
                      // {
                      //   path: "inventory/check-availability",
                      //   element: <CheckAvailability />,
                      // },
                      {
                        path: "mix-bag/inventory/check-availability/view-availability",
                        element: <ViewAvailability />,
                      },
                      {
                        path: "inventory/check-availability/view-availability",
                        element: <ViewAvailability />,
                      },
                      {
                        path: "mix-bag/revenue",
                        element: <TotalRevenueLayout />,
                        children: [
                          {
                            path: "total-revenue",
                            element: <TotalRevenue />,
                          },
                          {
                            path: "co-working",
                            element: <CoWorking clientSegment="coworking" />,
                          },
                          {
                            path: "flexible-desk-clients",
                            element: <CoWorking clientSegment="flexible-desk" />,
                          },
                          {
                            path: "meetings",
                            element: <MeetingRevenue revenueKind="meetings" />,
                          },
                          {
                            path: "day-pass",
                            element: <MeetingRevenue revenueKind="day-pass" />,
                          },
                          {
                            path: "virtual-office",
                            element: <VirtualOffice />,
                          },
                          {
                            path: "workation",
                            element: <Workations />,
                          },
                          {
                            path: "alt-revenue",
                            element: <AltRevenues />,
                          },
                        ],
                      },
                      {
                        path: "revenue",
                        element: <TotalRevenueLayout />,
                        children: [
                          {
                            path: "total-revenue",
                            element: <TotalRevenue />,
                          },
                          {
                            path: "co-working",
                            element: <CoWorking clientSegment="coworking" />,
                          },
                          {
                            path: "flexible-desk-clients",
                            element: <CoWorking clientSegment="flexible-desk" />,
                          },
                          {
                            path: "meetings",
                            element: <MeetingRevenue revenueKind="meetings" />,
                          },
                          {
                            path: "day-pass",
                            element: <MeetingRevenue revenueKind="day-pass" />,
                          },
                          {
                            path: "virtual-office",
                            element: <VirtualOffice />,
                          },
                          {
                            path: "workation",
                            element: <Workations />,
                          },
                          {
                            path: "alt-revenue",
                            element: <AltRevenues />,
                          },
                        ],
                      },
                      {
                        path: "mix-bag/clients",
                        element: <ViewClients />,
                      },
                      {
                        path: "clients",
                        element: <ViewClients />,
                      },
                      {
                        path: "mix-bag/clients/co-working",
                        element: <CoWorkingClients />,
                      },
                      {
                        path: "mix-bag/clients/flexible-desk",
                        element: (
                          <SidebarDropdown
                            permissions={[
                              PERMISSIONS.SALES_FLEXIBLE_DESK_CLIENTS.value,
                            ]}
                          >
                            <CoWorkingClients clientSegment="flexible-desk" />
                          </SidebarDropdown>
                        ),
                      },
                      {
                        path: "mix-bag/clients/co-working/coworking-client-history/:clientId",
                        element: <CoworkingClientHistory />,
                      },
                      {
                        path: "mix-bag/clients/co-working/coworking-client-history",
                        element: (
                          <Navigate
                            to="/app/dashboard/sales-dashboard/mix-bag/clients/co-working"
                            replace
                          />
                        ),
                      },
                      {
                        path: "mix-bag/clients/workation",
                        element: (
                          <SidebarDropdown
                            permissions={[
                              PERMISSIONS.SALES_WORKATION_CLIENTS.value,
                            ]}
                          >
                            <WorkationClients />
                          </SidebarDropdown>
                        ),
                      },
                      {
                        path: "mix-bag/clients/alternate",
                        element: (
                          <SidebarDropdown
                            permissions={[
                              PERMISSIONS.SALES_ALTERNATE_CLIENTS.value,
                            ]}
                          >
                            <AlternateClients />
                          </SidebarDropdown>
                        ),
                      },
                      {
                        path: "mix-bag/clients/day-pass",
                        element: <ExternalClientCompanies />,
                      },
                      {
                        path: "mix-bag/clients/external-meeting",
                        element: <ExternalClientCompanies />,
                      },
                      {
                        path: "mix-bag/clients/external-meeting/:clientName",
                        element: <ExternalClientLayout />,
                        children: [
                          {
                            path: "client-details",
                            element: <VisitorDetails />,
                          },
                          {
                            path: "meetings",
                            element: <ExternalCompanyMeetings />,
                          },
                          {
                            path: "revenue",
                            element: <ExternalClientRevenue />,
                          },
                          {
                            path: "members",
                            element: <ExternalClientMembers />,
                          },
                        ],
                      },
                      {
                        path: "mix-bag/clients/day-pass/:clientName",
                        element: <ExternalClientLayout />,
                        children: [
                          {
                            path: "client-details",
                            element: <VisitorDetails />,
                          },
                          {
                            path: "meetings",
                            element: <ExternalCompanyMeetings />,
                          },
                          {
                            path: "revenue",
                            element: <OpenDeskRevenue />,
                          },
                          {
                            path: "members",
                            element: <ExternalClientMembers />,
                          },
                        ],
                      },
                      {
                        path: "mix-bag/clients/virtual-office",
                        element: <VirtualOfficeClients />,
                      },
                      {
                        path: "mix-bag/clients/virtual-office/client-history/:clientId",
                        element: <VirtualOfficeClientHistory />,
                      },
                      {
                        path: "mix-bag/clients/virtual-office/client-history",
                        element: (
                          <Navigate
                            to="/app/dashboard/sales-dashboard/mix-bag/clients/virtual-office"
                            replace
                          />
                        ),
                      },
                      {
                        path: "mix-bag/clients/virtual-office/:clientId",
                        element: <ViewClientLayout />,
                        children: [
                          {
                            path: "client-details",
                            element: <VirtualOfficeClientDetails />,
                          },
                          {
                            path: "desks",
                            element: <VirtualOfficeClientDesks />,
                          },
                          {
                            path: "revenue",
                            element: <VirtualOfficeClientRevenue />,
                          },
                          {
                            path: "members",
                            element: <VirtualOfficeClientMembers />,
                          },
                        ],
                      },
                      {
                        path: "clients/virtual-office/:clientId",
                        element: <ViewClientLayout />,
                        children: [
                          {
                            path: "client-details",
                            element: <VirtualOfficeClientDetails />,
                          },
                          {
                            path: "desks",
                            element: <VirtualOfficeClientDetails />,
                          },
                          {
                            path: "revenue",
                            element: <VirtualOfficeClientDetails />,
                          },
                          {
                            path: "members",
                            element: <VirtualOfficeClientDetails />,
                          },
                        ],
                      },
                      {
                        path: "mix-bag/clients/co-working/:clientName",
                        element: <ViewClientLayout />,
                        children: [
                          {
                            path: "client-details",
                            element: <ClientDetails />,
                          },
                          {
                            path: "desks",
                            element: <Desks />,
                          },
                          {
                            path: "revenue",
                            element: <ClientRevenue />,
                          },
                          {
                            path: "members",
                            element: <ClientMembers />,
                          },
                          {
                            path: "members/view-member/:id",
                            element: <MemberDetails />,
                          },
                        ],
                      },
                      {
                        path: "mix-bag/clients/flexible-desk/:clientName",
                        element: <ViewClientLayout />,
                        children: [
                          {
                            path: "client-details",
                            element: <ClientDetails />,
                          },
                          {
                            path: "desks",
                            element: <Desks />,
                          },
                          {
                            path: "revenue",
                            element: <ClientRevenue />,
                          },
                          {
                            path: "members",
                            element: <ClientMembers />,
                          },
                          {
                            path: "members/view-member/:id",
                            element: <MemberDetails />,
                          },
                        ],
                      },
                      {
                        path: "mix-bag/clients/co-working/client-onboarding",
                        element: <ClientOnboarding />,
                      },
                      {
                        path: "clients/co-working/client-onboarding",
                        element: <ClientOnboarding />,
                      },
                      {
                        path: "mix-bag/clients/virtual-office/client-onboarding",
                        element: <VirtualOfficeForm />,
                      },
                      {
                        path: "clients/virtual-office/client-onboarding",
                        element: <VirtualOfficeForm />,
                      },
                      {
                        path: "mix-bag/manage-units",
                        element: <ManageUnit />,
                      },
                      {
                        path: "mix-bag/external-client",
                        element: <ExternalClient />,
                      },
                      {
                        path: "mix-bag/clients/internal-meetings",
                        element: <InternalMeetingsDashboard />,
                      },
                      {
                        path: "mix-bag/external-client/meetings/external-companies",
                        element: (
                          <Navigate
                            to="/app/dashboard/sales-dashboard/mix-bag/clients/external-meeting"
                            replace
                          />
                        ),
                      },
                      {
                        path: "mix-bag/external-client/meetings",
                        element: (
                          <Navigate
                            to="/app/dashboard/sales-dashboard/mix-bag/clients/external-meeting"
                            replace
                          />
                        ),
                      },
                      {
                        path: "mix-bag/external-client/open-desk/external-companies",
                        element: <ExternalClientCompanies />,
                      },
                      {
                        path: "mix-bag/external-client/open-desk",
                        element: (
                          <Navigate
                            to="/app/dashboard/sales-dashboard/mix-bag/external-client/open-desk/external-companies"
                            replace
                          />
                        ),
                      },
                      {
                        path: "mix-bag/external-client/meetings/external-companies/:clientName",
                        element: <ExternalClientLayout />,
                        children: [
                          {
                            path: "client-details",
                            element: <VisitorDetails />,
                          },
                          {
                            path: "meetings",
                            element: <ExternalCompanyMeetings />,
                          },
                          {
                            path: "revenue",
                            element: <ExternalClientRevenue />,
                          },
                          {
                            path: "members",
                            element: <ExternalClientMembers />,
                          },
                        ],
                      },
                      {
                        path: "mix-bag/external-client/open-desk/external-companies/:clientName",
                        element: <ExternalClientLayout />,
                        children: [
                          {
                            path: "client-details",
                            element: <VisitorDetails />,
                          },
                          {
                            path: "meetings",
                            element: <ExternalCompanyMeetings />,
                          },
                          {
                            path: "revenue",
                            element: <OpenDeskRevenue />,
                          },
                          {
                            path: "members",
                            element: <ExternalClientMembers />,
                          },
                        ],
                      },
                      {
                        path: "data",
                        element: <SalesDataCard />,
                        children: [
                          {
                            path: "asset-list",
                            element: <DepartmentAssetCommon />,
                          },
                          {
                            path: "monthly-budget-report",
                            element: <MonthlyBudgetCommon />,
                          },
                          {
                            path: "monthly-invoice-reports",
                            element: <MonthlyInvoiceCommon />,
                          },
                          {
                            path: "vendor",
                            element: <VendorTable />,
                          },
                          {
                            path: "vendor/vendor-onboard",
                            element: <Vendor />,
                          },
                          {
                            path: "vendor/:id",
                            element: <ViewVendor />,
                          },
                        ],
                      },
                      {
                        path: "settings",
                        element: <SalesSettings />,
                        children: [
                          {
                            path: "bulk-upload",
                            element: <DepartmentWiseBulkUpload />,
                          },
                          {
                            path: "sops",
                            element: <SopUpload />,
                          },
                          {
                            path: "policies",
                            element: <PolicyUpload />,
                          },
                        ],
                      },
                    ],
                  },
                  {
                    path: "HR-dashboard",
                    element: <HrLayout />,
                    children: [
                      {
                        path: "",
                        element: <HrDashboard />,
                      },
                      {
                        path: "overall-KPA",
                        element: <HrTasksLayout />,
                        children: [
                          {
                            path: "department-KPA",
                            element: <HrKPA />,
                            index: true,
                          },
                          {
                            path: "department-KRA",
                            element: <HrKRA />,
                          },
                          {
                            path: "department-tasks",
                            element: <HrOverallTasks />,
                          },

                          {
                            path: "department-KPA/:department",
                            element: <HrDepartmentKpaOverviewLayout />,
                            children: [
                              {
                                index: true,
                                element: (
                                  <Navigate to="department-wise" replace />
                                ),
                              },
                              {
                                path: "department-wise",
                                element: (
                                  <PerformancePermissionRoute
                                    permissions={[
                                      PERMISSIONS.HR_DEPARTMENT_KPA_DEPARTMENT_WISE_OVERVIEW_TAB,
                                    ]}
                                    element={<HrDepartmentKPA />}
                                  />
                                ),
                              },
                              {
                                path: "member-wise",
                                element: (
                                  <PerformancePermissionRoute
                                    permissions={[
                                      PERMISSIONS.HR_DEPARTMENT_KPA_MEMBER_WISE_OVERVIEW_TAB,
                                    ]}
                                    element={<HrMemberWiseKpaOverview />}
                                  />
                                ),
                              },
                              {
                                path: "member-wise/*",
                                element: (
                                  <PerformancePermissionRoute
                                    permissions={[
                                      PERMISSIONS.HR_DEPARTMENT_KPA_MEMBER_WISE_OVERVIEW_TAB,
                                    ]}
                                    element={<HrMemberKpaDetailsLayout />}
                                  />
                                ),
                                children: [
                                  {
                                    path: "monthly-KPA",
                                    element: (
                                      <HrCompletedMemberKpaDetails
                                        kpaType="KPA"
                                        title="DEPARTMENT MONTHLY KPA"
                                      />
                                    ),
                                  },
                                  {
                                    path: "individual-Monthly-KPA",
                                    element: (
                                      <HrCompletedMemberKpaDetails
                                        kpaType="INDIVIDUALKPA"
                                        title="INDIVIDUAL MONTHLY KPA"
                                      />
                                    ),
                                  },
                                  {
                                    path: "team-Monthly-KPA",
                                    element: (
                                      <HrCompletedMemberKpaDetails
                                        kpaType="TEAMKPA"
                                        title="TEAM MONTHLY KPA"
                                      />
                                    ),
                                  },
                                ],
                              },
                            ],
                          },
                          {
                            path: "department-KRA/:department",
                            element: <HrDepartmentKraOverviewLayout />,
                            children: [
                              {
                                index: true,
                                element: (
                                  <Navigate to="department-wise" replace />
                                ),
                              },
                              {
                                path: "department-wise",
                                element: (
                                  <PerformancePermissionRoute
                                    permissions={[
                                      PERMISSIONS.HR_DEPARTMENT_KRA_DEPARTMENT_WISE_OVERVIEW_TAB,
                                    ]}
                                    element={<HrDepartmentKRA />}
                                  />
                                ),
                              },
                              {
                                path: "member-wise",
                                element: (
                                  <PerformancePermissionRoute
                                    permissions={[
                                      PERMISSIONS.HR_DEPARTMENT_KRA_MEMBER_WISE_OVERVIEW_TAB,
                                    ]}
                                    element={<HrMemberWiseKraOverview />}
                                  />
                                ),
                              },
                              {
                                path: "member-wise/*",
                                element: (
                                  <PerformancePermissionRoute
                                    permissions={[
                                      PERMISSIONS.HR_DEPARTMENT_KRA_MEMBER_WISE_OVERVIEW_TAB,
                                    ]}
                                    element={<HrMemberKraDetailsLayout />}
                                  />
                                ),
                                children: [
                                  {
                                    path: "daily-KRA",
                                    element: (
                                      <HrCompletedMemberKraDetails
                                        kraType="KRA"
                                        title="DEPARTMENT DAILY KRA"
                                      />
                                    ),
                                  },
                                  {
                                    path: "individual-Daily-KRA",
                                    element: (
                                      <HrCompletedMemberKraDetails
                                        kraType="INDIVIDUALKRA"
                                        title="INDIVIDUAL DAILY KRA"
                                      />
                                    ),
                                  },
                                  {
                                    path: "team-Daily-KRA",
                                    element: (
                                      <HrCompletedMemberKraDetails
                                        kraType="TEAMKRA"
                                        title="TEAM DAILY KRA"
                                      />
                                    ),
                                  },
                                ],
                              },
                            ],
                          },
                          {
                            path: "department-tasks/:department",
                            element: <HrDepartmentTasks />,
                          },
                        ],
                      },
                      {
                        path: "mix-bag/department-tasks",
                        element: <HrTasksLayout />,
                        children: [
                          {
                            path: "department-task",
                            element: <HrOverallTasks />,
                            index: true,
                          },
                          {
                            path: "department-task/:department",
                            element: <HrDepartmentTasks />,
                          },
                        ],
                      },
                      {
                        path: "mix-bag",
                        element: <HrMixBag />,
                      },
                       {
                        path: "mix-bag/logs-timeline",
                        element: (
                          <PerformancePermissionRoute
                            permissions={[PERMISSIONS.HR_ATTENDANCE_LOGS_TIMELINE]}
                            element={<AttendanceLogsTimeline />}
                          />
                        ),
                      },
                      {
                        path: "mix-bag/monthly-attendance",
                        element: (
                          <PerformancePermissionRoute
                            permissions={[
                              PERMISSIONS.HR_MONTHLY_ATTENDANCE_SUMMARY_MIX_BAG,
                            ]}
                            element={<MonthlyAttendanceSummary />}
                          />
                        ),
                      },
                      {
                        path: "mix-bag/payroll",
                        element: (
                          <PerformancePermissionRoute
                            permissions={[PERMISSIONS.HR_RUN_PAYROLL_MIX_BAG]}
                            element={<HrPayroll />}
                          />
                        ),
                      },
                      {
                        path: "mix-bag/payroll-summary",
                        element: (
                          <PerformancePermissionRoute
                            permissions={[
                              PERMISSIONS.HR_SUMMARY_PAYROLL_MIX_BAG,
                            ]}
                            element={<PayrollSummary />}
                          />
                        ),
                      },
                      {
                        path: "mix-bag/payroll-summary/:draftId",
                        element: (
                          <PerformancePermissionRoute
                            permissions={[
                              PERMISSIONS.HR_SUMMARY_PAYROLL_MIX_BAG,
                            ]}
                            element={<PayrollEntry />}
                          />
                        ),
                      },
                      {
                        path: "mix-bag/reports",
                        element: (
                          <PerformancePermissionRoute
                            permissions={[PERMISSIONS.HR_REPORTS_MIX_BAG]}
                            element={<HrReportDirectory />}
                          />
                        ),
                      },
                      {
                        path: "mix-bag/reports/paid-unpaid-leaves",
                        element: (
                          <PerformancePermissionRoute
                            permissions={[PERMISSIONS.HR_REPORTS_MIX_BAG]}
                            element={<PaidUnpaidLeaveReport />}
                          />
                        ),
                      },
                      {
                        path: "mix-bag/reports/current-leave-balance",
                        element: (
                          <PerformancePermissionRoute
                            permissions={[PERMISSIONS.HR_REPORTS_MIX_BAG]}
                            element={<CurrentLeaveBalanceReport />}
                          />
                        ),
                      },
                      {
                        path: "mix-bag/reports/leave-history",
                        element: (
                          <PerformancePermissionRoute
                            permissions={[PERMISSIONS.HR_REPORTS_MIX_BAG]}
                            element={<LeaveHistoryReport />}
                          />
                        ),
                      },
                      {
                        path: "mix-bag/payslips",
                        element: (
                          <PerformancePermissionRoute
                            permissions={[PERMISSIONS.HR_PAYSLIPS_MIX_BAG]}
                            element={<HrPayslips />}
                          />
                        ),
                      },
                      {
                        path: "mix-bag/department-kpa-kra",
                        element: <HrTasksLayout />,
                        children: [
                          {
                            path: "department-KPA",
                            element: <HrKPA />,
                            index: true,
                          },
                          {
                            path: "department-KRA",
                            element: <HrKRA />,
                          },
                          {
                            path: "department-KPA/:department",
                            // element: <HrDepartmentKPA />,
                            element: <HrDepartmentKpaOverviewLayout />,
                            children: [
                              {
                                path: "department-wise",
                                element: (
                                  <PerformancePermissionRoute
                                    permissions={[
                                      PERMISSIONS.HR_DEPARTMENT_KPA_DEPARTMENT_WISE_OVERVIEW_TAB,
                                    ]}
                                    element={<HrDepartmentKPA />}
                                  />
                                ),
                              },
                              {
                                path: "member-wise",
                                element: (
                                  <PerformancePermissionRoute
                                    permissions={[
                                      PERMISSIONS.HR_DEPARTMENT_KPA_MEMBER_WISE_OVERVIEW_TAB,
                                    ]}
                                    element={<HrMemberWiseKpaOverview />}
                                  />
                                ),
                              },
                              {
                                path: "member-wise/*",
                                element: (
                                  <PerformancePermissionRoute
                                    permissions={[
                                      PERMISSIONS.HR_DEPARTMENT_KPA_MEMBER_WISE_OVERVIEW_TAB,
                                    ]}
                                    element={<HrMemberKpaDetailsLayout />}
                                  />
                                ),
                                children: [
                                  {
                                    path: "monthly-KPA",
                                    element: (
                                      <HrCompletedMemberKpaDetails
                                        kpaType="KPA"
                                        title="DEPARTMENT MONTHLY KPA"
                                      />
                                    ),
                                  },
                                  {
                                    path: "individual-Monthly-KPA",
                                    element: (
                                      <HrCompletedMemberKpaDetails
                                        kpaType="INDIVIDUALKPA"
                                        title="INDIVIDUAL MONTHLY KPA"
                                      />
                                    ),
                                  },
                                  {
                                    path: "team-Monthly-KPA",
                                    element: (
                                      <HrCompletedMemberKpaDetails
                                        kpaType="TEAMKPA"
                                        title="TEAM MONTHLY KPA"
                                      />
                                    ),
                                  },
                                ],
                              },
                            ],
                          },
                          {
                            path: "department-KRA/:department",
                            element: <HrDepartmentKraOverviewLayout />,
                            children: [
                              {
                                path: "department-wise",
                                element: (
                                  <PerformancePermissionRoute
                                    permissions={[
                                      PERMISSIONS.HR_DEPARTMENT_KRA_DEPARTMENT_WISE_OVERVIEW_TAB,
                                    ]}
                                    element={<HrDepartmentKRA />}
                                  />
                                ),
                              },
                              {
                                path: "member-wise",
                                element: (
                                  <PerformancePermissionRoute
                                    permissions={[
                                      PERMISSIONS.HR_DEPARTMENT_KRA_MEMBER_WISE_OVERVIEW_TAB,
                                    ]}
                                    element={<HrMemberWiseKraOverview />}
                                  />
                                ),
                              },
                              {
                                path: "member-wise/*",
                                element: (
                                  <PerformancePermissionRoute
                                    permissions={[
                                      PERMISSIONS.HR_DEPARTMENT_KRA_MEMBER_WISE_OVERVIEW_TAB,
                                    ]}
                                    element={<HrMemberKraDetailsLayout />}
                                  />
                                ),
                                children: [
                                  {
                                    path: "daily-KRA",
                                    element: (
                                      <HrCompletedMemberKraDetails
                                        kraType="KRA"
                                        title="DEPARTMENT DAILY KRA"
                                      />
                                    ),
                                  },
                                  {
                                    path: "individual-Daily-KRA",
                                    element: (
                                      <HrCompletedMemberKraDetails
                                        kraType="INDIVIDUALKRA"
                                        title="INDIVIDUAL DAILY KRA"
                                      />
                                    ),
                                  },
                                  {
                                    path: "team-Daily-KRA",
                                    element: (
                                      <HrCompletedMemberKraDetails
                                        kraType="TEAMKRA"
                                        title="TEAM DAILY KRA"
                                      />
                                    ),
                                  },
                                ],
                              },
                            ],
                            // element: <HrDepartmentKRA />,
                            //  element: <HrDepartmentKraOverviewLayout />,
                            // children: [
                            //   {
                            //     path: "department-wise",
                            //     element: (
                            //       <PerformancePermissionRoute
                            //         permissions={[
                            //           PERMISSIONS.HR_DEPARTMENT_KRA_DEPARTMENT_WISE_OVERVIEW_TAB,
                            //         ]}
                            //         element={<HrDepartmentKRA />}
                            //       />
                            //     ),
                            //   },
                            //   {
                            //     path: "member-wise",
                            //     element: (
                            //       <PerformancePermissionRoute
                            //         permissions={[
                            //           PERMISSIONS.HR_DEPARTMENT_KRA_MEMBER_WISE_OVERVIEW_TAB,
                            //         ]}
                            //         element={<HrMemberWiseKraOverview />}
                            //       />
                            //     ),
                            //   },
                            // ],
                          },
                        ],
                      },
                      {
                        path: "mix-bag/attendance",
                        element: <AttendanceLayout />,
                        children: [
                          {
                            path: "pending-approvals",
                            element: <AttendanceRequests />,
                            index: true,
                          },
                          {
                            path: "completed",
                            element: <AttendanceCompleted />,
                          },
                        ],
                      },
                      {
                        path: "mix-bag/leaves",
                        element: <LeavesLayout />,
                        children: [
                          {
                            path: "pending-approvals",
                            element: <PendingLeaveRequests />,
                            index: true,
                          },
                          {
                            path: "completed-approvals",
                            element: <CompletedLeaveRequests />,
                          },
                        ],
                      },

                      {
                        path: "company",
                        element: <Compliances />,
                        children: [
                          {
                            //   path: "company-logo",
                            //   element: <CompanyLogo />,
                            // },
                            // {
                            //   path: "departments",
                            //   element: <HrSettingsDepartments />,
                            // },
                            // {
                            //   path: "work-locations",
                            //   element: <WorkLocations />,
                            // },
                            // {
                            //   path: "holidays",
                            //   element: <HolidaysEvents />,
                            // },
                            // {
                            //   path: "events",
                            //   element: <HrEvents />,
                            // },
                            // {
                            //   path: "company-handbook",
                            //   element: <ComapanyHandbook />,
                            // },
                            // {
                            //   path: "company-handbook/:department",
                            //   element: <DepartmentSOP />,
                            // },

                            // {
                            //   path: "policies",
                            //   element: <HrSettingsPolicies />,
                            // },
                            // {
                            //   path: "sops",
                            //   element: <HrSOP />,
                            // },
                            // {
                            //   path: "employee-type",
                            //   element: <EmployeeType />,
                            path: "company-settings",
                            element: <CompanySettings />,
                            children: [
                              {
                                path: "company-logo",
                                element: <CompanyLogo />,
                              },
                              {
                                path: "company-handbook",
                                element: <ComapanyHandbook />,
                              },
                              {
                                path: "company-handbook/:department",
                                element: <DepartmentSOP />,
                              },
                              {
                                path: "policies",
                                element: <HrSettingsPolicies />,
                              },
                              { path: "sops", element: <HrSOP /> },
                            ],
                          },
                          {
                            // path: "shifts",
                            // element: <Shifts />,
                            path: "company-structure-workforce",
                            element: <StructureWorkforce />,
                            children: [
                              {
                                path: "departments",
                                element: <HrSettingsDepartments />,
                              },
                              {
                                path: "work-locations",
                                element: <WorkLocations />,
                              },
                              {
                                path: "employee-type",
                                element: <EmployeeType />,
                              },
                              { path: "shifts", element: <Shifts /> },
                            ],
                          },

                          {
                            // path: "templates",
                            // element: <Templates />,
                            path: "company-calendar-activities",
                            element: <CalendarActivities />,
                            children: [
                              { path: "holidays", element: <HolidaysEvents /> },
                              { path: "events", element: <HrEvents /> },
                            ],
                          },
                          {
                            // path: "templates/:id",
                            // element: <ViewTemplate />,
                            path: "company-templates-configuration",
                            element: <TemplatesConfiguration />,
                            children: [
                              { path: "templates", element: <Templates /> },
                              {
                                path: "templates/:id",
                                element: <ViewTemplate />,
                              },
                            ],
                          },
                        ],
                      },
                      {
                        path: "employee",
                        element: <OnBoarding />,
                        children: [
                          {
                            path: "employee-list",
                            element: <ViewEmployees />,
                            index: true,
                          },
                          {
                            path: "employee-onboarding",

                            element: <EmployeeOnboard />,
                          },
                          {
                            path: "past-employees",
                            element: <PastEmployees />, // 🛠 Make sure this component exists
                          },
                          {
                            path: "attendance",
                            element: <HrAttendance />,
                          },
                          {
                            path: "leaves",
                            element: <HrLeaves />,
                          },
                          {
                            path: "compensation-structure",
                            element: <CompensationStructure />,
                          },

                          {
                            // path: "employee-list/:firstName/",
                            path: "employee-list/",
                            element: <EmployeeDetail />,
                            children: [
                              {
                                path: "edit-details",
                                element: <EditDetails />,
                              },
                              {
                                path: "attendance",
                                element: <Attendance />,
                              },
                              {
                                path: "leaves",
                                element: <Leaves />,
                              },
                              {
                                path: "agreements",
                                element: <Agreements />,
                              },
                              {
                                path: "kpi",
                                element: <KPI />,
                              },
                              {
                                path: "kra",
                                element: <KRA />,
                              },
                              {
                                path: "payslip",
                                element: <Payslip />,
                              },
                            ],
                          },
                          {
                            path: "member-onboarding",
                            element: <MemberOnboard />,
                          },
                        ],
                      },
                      {
                        path: "data",
                        element: <Data />,
                        children: [
                          {
                            path: "job-application-list",
                            index: true,
                            element: <JobApplicationList />,
                          },
                          {
                            path: "asset-list",
                            element: <DepartmentAssetCommon />,
                          },

                          {
                            path: "reports",

                            element: <HrReports />,
                          },
                          {
                            path: "vendor",
                            element: <VendorTable />,
                          },
                          {
                            path: "vendor/vendor-onboard",
                            element: <Vendor />,
                          },
                          {
                            path: "vendor/:id",
                            element: <ViewVendor />,
                          },
                          {
                            path: "monthly-budget-report",
                            element: <MonthlyBudgetCommon />,
                          },
                          {
                            path: "monthly-invoice-reports",
                            element: <MonthlyInvoiceCommon />,
                          },
                        ],
                      },
                      {
                        path: "finance",
                        element: <HrFinance />,
                        children: [
                          {
                            path: "budget",
                            index: true,
                            element: <BudgetPage />,
                          },
                          {
                            path: "budget-history",
                            element: <DepartmentBudgetHistory />,
                          },
                          {
                            path: "payment-schedule",
                            element: <PaymentScheduleCommon />,
                          },
                          {
                            path: "voucher",
                            element: <Reimbursement />,
                          },
                          {
                            path: "reject-voucher",
                            element: <DepartmentRejectedVoucher />,
                          },
                          {
                            path: "voucher-history",
                            element: <DepartmentVoucherHistory />,
                          },
                        ],
                      },
                      {
                        path: "settings",
                        element: <HrSettings />,
                        children: [
                          {
                            path: "bulk-upload",
                            element: <DepartmentWiseBulkUpload />,
                          },
                          {
                            path: "sops",
                            element: <SopUpload />,
                          },
                          {
                            path: "policies",
                            element: <PolicyUpload />,
                          },
                        ],
                      },
                    ],
                  },
                  {
                    path: "cafe-dashboard",
                    element: <CafeLayout />,
                    children: [
                      {
                        path: "",
                        element: <CafeDashboard />,
                        },
                      {
                        path: "inventory",
                        element: <MaintenanceInventoryTabs />,
                        children: [
                          { index: true, element: <MaintenanceInventoryCard /> },
                          { path: "overall-inventory", element: <Inventory /> },
                          { path: "overall-st-inventory", element: <Inventory overallBuildingTab="sunteck" /> },
                          { path: "overall-dtc-inventory", element: <Inventory overallBuildingTab="dempo" /> },
                          { path: "overall-inventory/:inventoryItemName", element: <InventoryRecordHistory /> },
                          { path: "overall-st-inventory/:inventoryItemName", element: <InventoryRecordHistory /> },
                          { path: "overall-dtc-inventory/:inventoryItemName", element: <InventoryRecordHistory /> },
                          { path: "category", element: <Inventory /> },
                          { path: "item", element: <Inventory /> },
                          { path: "sunteck-kanaka-units", element: <Inventory forcedBuildingTab="sunteck" /> },
                          { path: "sunteck-kanaka-units/:unitNo", element: <Inventory forcedBuildingTab="sunteck" /> },
                          { path: "sunteck-kanaka-units/:unitNo/:inventoryItemName", element: <InventoryRecordHistory /> },
                          { path: "dempo-trade-center", element: <Inventory forcedBuildingTab="dempo" /> },
                          { path: "dempo-trade-center/:unitNo", element: <Inventory forcedBuildingTab="dempo" /> },
                          { path: "dempo-trade-center/:unitNo/:inventoryItemName", element: <InventoryRecordHistory /> },
                          { path: "overall-st-inventory/sunteck-kanaka-units", element: <Inventory forcedBuildingTab="sunteck" /> },
                          { path: "overall-st-inventory/sunteck-kanaka-units/:unitNo", element: <Inventory forcedBuildingTab="sunteck" /> },
                          { path: "overall-st-inventory/sunteck-kanaka-units/:unitNo/:inventoryItemName", element: <InventoryRecordHistory /> },
                          { path: "overall-dtc-inventory/dempo-trade-center", element: <Inventory forcedBuildingTab="dempo" /> },
                          { path: "overall-dtc-inventory/dempo-trade-center/:unitNo", element: <Inventory forcedBuildingTab="dempo" /> },
                          { path: "overall-dtc-inventory/dempo-trade-center/:unitNo/:inventoryItemName", element: <InventoryRecordHistory /> },
                        ],
                      },
                      {
                        path: "mix-bag",
                        element: <div />, 
                      },
                       {
                        path: "finance",
                        element: <CafeFinance />,
                        children: [
                          { path: "budget", element: <BudgetPage /> },
                          {
                            path: "budget-history",
                            element: <DepartmentBudgetHistory />,
                          },
                          {
                            path: "payment-schedule",
                            element: <PaymentScheduleCommon />,
                          },
                          { path: "voucher", element: <Reimbursement /> },
                          {
                            path: "reject-voucher",
                            element: <DepartmentRejectedVoucher />,
                          },
                          {
                            path: "voucher-history",
                            element: <DepartmentVoucherHistory />,
                          },
                        ],
                      },
                                            {
                        path: "data",
                        element: <CafeDataCard />,
                        children: [
                          {
                            path: "asset-list",
                            element: <DepartmentAssetCommon />,
                          },
                          {
                            path: "monthly-budget-report",
                            element: <MonthlyBudgetCommon />,
                          },
                          {
                            path: "monthly-invoice-reports",
                            element: <MonthlyInvoiceCommon />,
                          },
                          {
                            path: "vendor",
                            element: <VendorTable />,
                          },
                          {
                            path: "vendor/vendor-onboard",
                            element: <Vendor />,
                          },
                          {
                            path: "vendor/:id",
                            element: <ViewVendor />,
                          },
                        ],
                      },
                    ],
                  },
                  {
                    path: "legal-dashboard2",
                    element: (
                      <PerformancePermissionRoute
                        permissions={[PERMISSIONS.SIDEBAR_LEGAL_DASHBOARD2]}
                        element={<LegalDashboard2 />}
                      />
                    ),
                  },
                  {
                    path: "legal-dashboard2/agreements/landlord-agreements",
                    element: <LandlordAgreements />,
                  },
                  {
                    path: "legal-dashboard2/agreements/landlord-agreements/:name",
                    element: <LandlordAgreementData />,
                  },
                  {
                    path: "legal-dashboard2/agreements",
                    element: <LegalDashboard2 initialMenuCardTitle="Agreements" />,
                  },
                  {
                    path: "legal-dashboard2/agreements/client-agreements",
                    element: <ClientAgreements />,
                  },
                  {
                    path: "legal-dashboard2/agreements/client-agreements/:name",
                    element: <ClientAgreementData />,
                  },
                  {
                    path: "legal-dashboard2/agreements/general-agreements",
                    element: <LegalGeneralAgreements />,
                  },
                  {
                    path: "legal-dashboard2/agreements/general-agreements/:name",
                    element: <LegalGeneralAgreementData />,
                  },
                  {
                    path: "legal-dashboard2/agreements/general-agreements/*",
                    element: <LegalGeneralAgreementData />,
                  },
                  {
                    path: "legal-dashboard2/agreements/compliance-agreements",
                    element: <ComplianceData />,
                  },
                  {
                    path: "legal-dashboard2/finance",
                    element: (
                      <FinanceBudgetLayout basePath="/app/dashboard/legal-dashboard2/finance" />
                    ),
                    children: [
                      { path: "budget", element: <BudgetPage /> },
                      { path: "budget-history", element: <DepartmentBudgetHistory /> },
                      { path: "payment-schedule", element: <PaymentScheduleCommon /> },
                      { path: "voucher", element: <Reimbursement /> },
                      { path: "reject-voucher", element: <DepartmentRejectedVoucher /> },
                      { path: "voucher-history", element: <DepartmentVoucherHistory /> },
                    ],
                  },
                  {
                    path: "legal-dashboard2/mix-bag",
                    element: <LegalDashboard2 initialMenuCardTitle="Mix Bag" />,
                  },
                  {
                    path: "legal-dashboard2/approvals",
                    element: <LegalDashboard2 initialMenuCardTitle="Approvals" />,
                  },
                  {
                    path: "legal-dashboard2/documents",
                    element: <LegalDocuments />,
                  },
                  {
                    path: "legal-dashboard2/documents/add",
                    element: <LegalDocuments />,
                  },
                  {
                    path: "legal-dashboard2/documents/view",
                    element: <LegalDocuments />,
                  },
                  {
                    path: "legal-dashboard2/reports",
                    element: <LegalDashboard2 initialMenuCardTitle="Reports" />,
                  },
                  {
                    path: "legal-dashboard2/data",
                    element: <LegalDashboard2 initialMenuCardTitle="Data" />,
                  },
                  {
                    path: "legal-dashboard2/data/asset-list",
                    element: <LegalDataLayout />,
                  },
                  {
                    path: "legal-dashboard2/data/monthly-budget-report",
                    element: <LegalDataLayout />,
                  },
                  {
                    path: "legal-dashboard2/data/monthly-invoice-reports",
                    element: <LegalDataLayout />,
                  },
                  {
                    path: "legal-dashboard2/data/vendor",
                    element: (
                      <LegalDataLayout />
                    ),
                  },
                  {
                    path: "legal-dashboard2/data/vendor/vendor-onboard",
                    element: (
                      <LegalDataLayout />
                    ),
                  },
                  {
                    path: "legal-dashboard2/data/vendor/:id",
                    element: <LegalDataLayout />,
                  },
                  {
                  path: "legal-dashboard",
                  element: <LegalLayout />,
                  children: [
                    {
                      index: true,
                      element: <LegalDashboard />,
                    },
                    {
                      path: "mix-bag",
                      element: <div />,
                    },
                    {
                      path: "agreements",
                      children: [
                        {
                          index: true,
                          element: <LegalDashboard2 initialMenuCardTitle="Agreements" />,
                        },
                        {
                          path: "landlord-agreements",
                          element: <LandlordAgreements />,
                        },
                        {
                          path: "client-agreements",
                          element: <ClientAgreements />,
                        },
                        {
                          path: "general-agreements",
                          element: <LegalGeneralAgreements />,
                        },
                        {
                          path: "compliance-agreements",
                          element: <ComplianceData />,
                        },
                      ],
                    },
                    {
                      path: "finance",
                      element: <LegalFinance />,
                      children: [
                        {
                          path: "budget",
                          element: <BudgetPage />,
                        },
                        {
                          path: "budget-history",
                          element: <DepartmentBudgetHistory />,
                        },
                        {
                          path: "payment-schedule",
                          element: <PaymentScheduleCommon />,
                        },
                        {
                          path: "voucher",
                          element: <Reimbursement />,
                        },
                        {
                          path: "reject-voucher",
                          element: <DepartmentRejectedVoucher />,
                        },
                        {
                          path: "voucher-history",
                          element: <DepartmentVoucherHistory />,
                        },
                      ],
                    },
                    {
                      path: "data",
                      element: <LegalDataCard />,
                      children: [
                        {
                          path: "asset-list",
                          element: <DepartmentAssetCommon />,
                        },
                        {
                          path: "monthly-budget-report",
                          element: <MonthlyBudgetCommon />,
                        },
                        {
                          path: "monthly-invoice-reports",
                          element: <MonthlyInvoiceCommon />,
                        },
                        {
                          path: "vendor",
                          element: <VendorTable />,
                        },
                        {
                          path: "vendor/vendor-onboard",
                          element: <Vendor />,
                        },
                        {
                          path: "vendor/:id",
                          element: <ViewVendor />,
                        },
                      ],
                    },
                  ],
                },
                ],
              },

              {
                path: "reports",
                element: <ReportsLayout />,
                children: [
                  {
                    path: "",
                    index: true,
                    element: (
                      <PerformancePermissionRoute
                        permissions={[PERMISSIONS.REPORTS_DASHBOARD]}
                        element={<ReportsDashboard />}
                      />
                    ),
                  },
                  {
                    path: "reports-section",
                    element: (
                      <PerformancePermissionRoute
                        permissions={[PERMISSIONS.REPORTS_SECTION]}
                        element={<ReportsSection />}
                      />
                    ),
                  },
                   {
                    path: "reports-section/cafe",
                    element: (
                      <PerformancePermissionRoute
                        permissions={[PERMISSIONS.REPORTS_CAFE]}
                        element={<DepartmentReportCommon />}
                      />
                    ),
                  },
                  {
                    path: "reports-section/legal",
                    element: (
                      <PerformancePermissionRoute
                        permissions={[PERMISSIONS.REPORTS_LEGAL]}
                        element={<DepartmentReportCommon />}
                      />
                    ),
                  },
                  {
                    path: "reports-section/:moduleKey",
                    element: (
                      <PerformancePermissionRoute
                        permissions={[PERMISSIONS.REPORTS_SECTION]}
                        element={<DepartmentReportCommon />}
                      />
                    ),
                  },
                  {
                    path: "department-report-common",
                    element: (
                      <PerformancePermissionRoute
                        permissions={[PERMISSIONS.REPORTS_DASHBOARD]}
                        element={<DepartmentReportCommon />}
                      />
                    ),
                  },
                  // {
                  //   path: "reports-section/:moduleKey",
                  //   element: (
                  //     <PerformancePermissionRoute
                  //       permissions={[PERMISSIONS.REPORTS_SECTION]}
                  //       element={<FinanceReports />}
                  //     />
                  //   ),
                  // },
                  // {
                  //   path: "department-report-common",
                  //   element: (
                  //     <PerformancePermissionRoute
                  //       permissions={[PERMISSIONS.REPORTS_DASHBOARD]}
                  //       element={<FinanceReports />}
                  //     />
                  //   ),
                  // },
                ],
              },
              {
                path: "calendar",
                element: <Calender />,
              },
              {
                path: "access",
                element: <Access />,
              },
              {
                path: "access/permissions/",
                element: <AccessProfile />,
              },
              {
                path: "access/permissions/:module",
                element: <ModulePermissions />,
              },
              {
                path: "access/permissions/pages",
                element: <AccessPages />,
              },
              {
                path: "notifications",
                element: <Notifications />,
              },
              {
                path: "chat",
                element: <Chat />,
              },
              {
                path: "logs",
                element: (
                  <PerformancePermissionRoute
                    element={<Outlet />}
                    permissions={[PERMISSIONS.SIDEBAR_LOGS]}
                  />
                ),
                children: [
                  { index: true, element: <LogAccess /> },
                  { path: "permissions", element: <LogPermissions /> },
                  { path: "permissions/:module", element: <LogModuleLogs /> },
                ],
              },
              {
                path: "profile",
                element: <ProfileLayout />,
                children: [
                  {
                    path: "my-profile",
                    element: <UserDetails />,
                  },
                  {
                    path: "change-password",
                    element: <ChangePassword />,
                  },
                  {
                    path: "permissions",
                    element: <AccessGrant />,
                  },
                  {
                    path: "HR",
                    element: <HrCommonLayout />,
                    children: [
                      {
                        path: "attendance",
                        element: <HrCommonAttendance />,
                      },
                      {
                        path: "attendance-correction-requests",
                        element: <HrCommonAttandenceRequests />,
                      },
                      {
                        path: "leaves",
                        element: <HrCommonLeaves />,
                      },
                      {
                        path: "agreements",
                        element: <HrCommonAgreements />,
                      },
                      {
                        path: "company-handbook",
                        element: <HrCommonHandbook />,
                      },
                      {
                        path: "company-handbook/:department",
                        element: <HrCommonDocuments />,
                      },
                      {
                        path: "payslips",
                        element: <HrCommonPayslips />,
                      },
                    ],
                  },
                  {
                    path: "my-assets",
                    element: <MyAssets />,
                  },
                  {
                    path: "my-meetings",
                    element: <MeetingRoomCredits />,
                  },
                  {
                    path: "tickets-history",
                    element: <TicketsHistory />,
                  },
                ],
              },
              {
                path: "test",
                element: <TestPage />,
              },

              {
                path: "tickets", // Parent path
                element: <TicketLayout />, // Parent component for tickets
                children: [
                  {
                    path: "", // Default route for /app/tickets
                    element: <TicketDashboard />, // Dashboard is rendered by default
                    index: true,
                  },
                  {
                    path: "raise-ticket",
                    element: <RaiseTicket />,
                  },
                  {
                    path: "manage-tickets",
                    element: <ManageTicketLayout />,
                    children: [
                      {
                        path: "",
                        element: <ManageTicketsHome />,
                        index: true,
                      },
                      {
                        path: ":department",
                        element: (
                          <ProtectedDepartmentRoute
                            element={<ManageTickets />}
                          />
                        ),
                      },
                    ],
                  },
                  {
                    path: "ticket-settings",
                     children: [
                      { index: true, element: <TicketSettingsHome /> },
                      {
                        path: "department-wise",
                        element: (
                          <Navigate to="/app/tickets/ticket-settings#departments" replace />
                        ),
                      },
                      {
                        path: "department-wise/:departmentId",
                        element: <DepartmentTicketSettings />,
                      },
                      {
                        path: ":departmentName",
                        element: <DepartmentTicketSettings />,
                      },
                      { path: "others-settings", element: <TicketSettingsnew /> },
                      {
                        path: "others",
                        element: <Navigate to="/app/tickets/ticket-settings/others-settings" replace />,
                      },
                    ],
                  },
                  {
                    path: "team-members",
                    element: <TeamMembers />,
                  },
                  {
                    path: "reports",
                    element: <TicketReports />,
                  },
                  {
                    path: "department-wise-tickets",
                    element: <DepartmentWiseTickets />,
                  },
                ],
              },
              {
                path: "meetings", // Parent path
                element: <MeetingLayout />, // Parent component for tickets
                children: [
                  {
                    path: "", // Default route for /app/tickets
                    element: <MeetingDashboard />, // Dashboard is rendered by default
                    index: true,
                  },
                  {
                    path: ":meetings",
                    element: <MonthMeetings />,
                  },
                  {
                    path: "book-meeting",
                    element: <BookMeetings />, // This is your first page
                  },
                  {
                    path: "book-meeting/schedule-meeting",
                    element: <MeetingFormLayout />, // This is your second page
                  },
                  {
                    path: "manage-meetings",
                    element: <ManageMeetingsLayout />,
                    children: [
                      {
                        path: "internal-meetings",
                        element: <ManageMeetings />,
                      },
                      {
                        path: "external-clients",
                        element: <ExternalMeetingClients />,
                      },
                    ],
                  },

                  {
                    path: "settings",
                    element: <MeetingSettings />,
                  },
                  {
                    path: "calendar",
                    element: <MeetingCalendar />,
                  },
                  {
                    path: "reports",
                    element: <MeetingReports />,
                  },
                  {
                    path: "client-credit",
                    element: <Reviews />,
                  },
                  {
                    path: "client-review",
                    element: <Reviews />,
                  },
                  {
                    path: "reviews",
                    element: <Reviews />,
                  },
                ],
              },
              {
                path: "assets", // Parent path
                element: <AssetsLayout />, // Parent component for tickets
                children: [
                  {
                    path: "",
                    element: <AssetsDashboard />,
                  },
                  {
                    path: "view-assets",
                    element: <AssetsHome />,
                  },
                  {
                    path: "view-assets/list-of-assets/:assetCard",
                    element: <AssetsHome />,
                  },
                  {
                    path: "view-assets/:department",
                    element: <AssetsCategoriesLayout />,
                    children: [
                      {
                        path: "assets-categories",
                        index: true,
                        element: <AssetsCategories />,
                      },
                      {
                        path: "assets-sub-categories",
                        element: <AssetsSubCategories />,
                      },
                      {
                        path: "list-of-assets",
                        // element: <ListOfAssets />,
                        children: [
                          {
                            index: true,
                            element: <ListOfAssets />,
                          },
                          {
                            path: ":assetCard",
                            element: <ListOfAssets />,
                          },
                        ],
                      },
                    ],
                  },
                  {
                    path: "manage-assets",
                    element: <ManageAssetsHome />,
                  },
                  {
                    path: "manage-assets/:department",
                    element: <ManageAssets />,
                    children: [
                      {
                        path: "overall-asset",
                        element: <AssignAssets />,
                      },
                      {
                        path: "unassigned-assets",
                        element: <UnassignedAssets />,
                      },
                      {
                        path: "assigned-assets",
                        element: <AssignedAssets />,
                      },
                      {
                        path: "approvals",
                        element: <Approvals />,
                      },
                    ],
                  },
                  // {
                  //   path: "mix-bag/vendor",
                  //   element: <VendorTable />,
                  // },
                  // {
                  //   path: "mix-bag/vendor/vendor-onboard",
                  //   element: <Vendor />,
                  // },
                  // {
                  //   path: "mix-bag/vendor/:id",
                  //   element: <ViewVendor />,
                  // },
                  {
                    path: "mix-bag",
                    element: <AssetsMixBag />,
                    children: [
                      {
                        path: "vendor",
                        element: <VendorTable />,
                      },
                      {
                        path: "vendor/vendor-onboard",
                        element: <Vendor />,
                      },
                      {
                        path: "vendor/:id",
                        element: <ViewVendor />,
                      },
                    ],
                  },
                  {
                    path: "reports",
                    element: <AssetReports />,
                  },
                  {
                    path: "reviews",
                    element: <Reviews />,
                  },
                  {
                    path: "settings",
                    element: <AssetsSettings />,
                    children: [
                      {
                        path: "bulk-upload",
                        element: <AssetsBulkUpload />,
                      },
                    ],
                  },
                ],
              },
              ...(() => {
                const homePermissions = [
                  PERMISSIONS.PERFORMANCE_ANNUAL_KPA_VS_ACHIEVEMENTS,
                  PERMISSIONS.PERFORMANCE_DEPARTMENT_KPA_CARD,
                  PERMISSIONS.PERFORMANCE_DEPARTMENT_KRA_CARD,
                  PERMISSIONS.PERFORMANCE_ASSIGN_KRA_KPA,
                  PERMISSIONS.PERFORMANCE_REPORT_KRA_KPA,
                  PERMISSIONS.PERFORMANCE_KRA_PENDING_VS_COMPLETED,
                  PERMISSIONS.PERFORMANCE_KPA_PENDING_VS_COMPLETED,
                ];
                const performanceRoute = {
                path: "performance",
                element: <PerformanceLayout />,
                children: [
                  {
                    path: "",
                    element: (
                      <PerformancePermissionRoute
                        permissions={homePermissions}
                        element={<PerformanceHome />}
                      />
                    ),
                    index: true,
                  },
                  {
                    path: "overall-department-kpa",
                    element: (
                      <PerformancePermissionRoute
                        permissions={[
                          PERMISSIONS.PERFORMANCE_ANNUAL_KPA_VS_ACHIEVEMENTS,
                        ]}
                        element={<PerformanceOverallKPA />}
                      />
                    ),
                  },
                  {
                    path: "overall-department-kpa/department-KPA/:department",
                    element: (
                      <PerformancePermissionRoute
                        permissions={[
                          PERMISSIONS.PERFORMANCE_ANNUAL_KPA_VS_ACHIEVEMENTS,
                        ]}
                        element={<PerformanceDepartmentKPA />}
                      />
                    ),
                  },
                  {
                    path: "department-KPA",
                    element: (
                      <PerformancePermissionRoute
                        permissions={[
                          //  PERMISSIONS.PERFORMANCE_DEPARTMENT_KPA_CARD,
                          PERMISSIONS.PERFORMANCE_OVERALL_DEPARTMENT_WISE_KPA,
                        ]}
                        //mode="any"
                        element={<PerformanceDepartmentWiseKraKpa />}
                      />
                    ),
                  },
                  {
                    path: "department-KPA/member-wise-KPA",
                    children: [
                      {
                        index: true,
                        element: (
                          <PerformancePermissionRoute
                            permissions={[
                              PERMISSIONS.PERFORMANCE_MEMBER_WISE_KPA,
                            ]}
                            element={<PerformanceMemberWiseKraKpa />}
                          />
                        ),
                      },
                      {
                        element: (
                          <PerformancePermissionRoute
                            permissions={[
                              PERMISSIONS.PERFORMANCE_DAILY_KRA,
                              PERMISSIONS.PERFORMANCE_MONTHLY_KPA,
                              PERMISSIONS.PERFORMANCE_INDIVIDUAL_KRA,
                              PERMISSIONS.PERFORMANCE_INDIVIDUAL_KPA,
                              PERMISSIONS.PERFORMANCE_TEAM_KRA,
                              PERMISSIONS.PERFORMANCE_TEAM_KPA,
                            ]}
                            mode="any"
                            element={<DepartmentPerformanceLayout />}
                          />
                        ),
                        children: [
                          {
                            path: "daily-KRA",
                            element: <PerformanceKra />,
                          },
                          {
                            path: "monthly-KPA",
                            element: <PerformanceMonthly />,
                          },
                          {
                            path: "individual-Daily-KRA",
                            element: <PerformanceIndividualKra />,
                          },
                          {
                            path: "individual-Monthly-KPA",
                            element: <PerformanceIndividualKpa />,
                          },
                          {
                            path: "team-Daily-KRA",
                            element: <PerformanceTeamKra />,
                          },
                          {
                            path: "team-Monthly-KPA",
                            element: <PerformanceTeamKpa />,
                          },
                        ],
                      },
                    ],
                  },
                  {
                    path: "department-KRA",
                    element: (
                      <PerformancePermissionRoute
                        permissions={[
                          // PERMISSIONS.PERFORMANCE_DEPARTMENT_KRA_CARD,
                          PERMISSIONS.PERFORMANCE_OVERALL_DEPARTMENT_WISE_KRA,
                        ]}
                        // mode="any"
                        element={<PerformanceDepartmentWiseKra />}
                      />
                    ),
                  },
                  {
                    path: "department-KRA/member-wise-KRA",
                    element: (
                      <PerformancePermissionRoute
                        permissions={[PERMISSIONS.PERFORMANCE_MEMBER_WISE_KRA]}
                        element={<PerformanceMemberWiseKra />}
                      />
                    ),
                  },
                  {
                    path: ":overallType/:memberWiseType",
                    // {
                    //   path: "department-wise",
                    //   element: (
                    //     <PerformancePermissionRoute
                    //       permissions={[
                    //         PERMISSIONS.PERFORMANCE_DEPARTMENT_WISE_KRA_KPA,
                    //         PERMISSIONS.PERFORMANCE_OVERALL_DEPARTMENT_WISE_KPA,
                    //         PERMISSIONS.PERFORMANCE_OVERALL_DEPARTMENT_WISE_KRA,
                    //       ]}
                    //       element={<PerformanceDepartmentWiseLayout />}
                    //     />
                    //   ),
                    //   children: [
                    //     {
                    //       path: "overall-department-kpa",
                    //       element: (
                    //         <PerformancePermissionRoute
                    //           permissions={[
                    //             PERMISSIONS.PERFORMANCE_OVERALL_DEPARTMENT_WISE_KPA,
                    //             PERMISSIONS.PERFORMANCE_DEPARTMENT_WISE_KRA_KPA,
                    //           ]}
                    //           mode="any"
                    //           element={<PerformanceDepartmentWiseKraKpa />}
                    //         />
                    //       ),
                    //     },
                    //     {
                    //       path: "overall-department-kra",
                    //       element: (
                    //         <PerformancePermissionRoute
                    //           permissions={[
                    //             PERMISSIONS.PERFORMANCE_OVERALL_DEPARTMENT_WISE_KRA,
                    //             PERMISSIONS.PERFORMANCE_DEPARTMENT_WISE_KRA_KPA,
                    //           ]}
                    //           mode="any"
                    //           element={<PerformanceDepartmentWiseKra />}
                    //         />
                    //       ),
                    //     },
                    //   ],
                    // },
                    // {
                    //   path: "overall-department-kpa",
                    //   element: (
                    //     <PerformancePermissionRoute
                    //       permissions={[
                    //         PERMISSIONS.PERFORMANCE_ANNUAL_KPA_VS_ACHIEVEMENTS,
                    //       ]}
                    //       element={<PerformanceOverallKPA />}
                    //     />
                    //   ),
                    // },
                    // {
                    //   path: "overall-department-kpa/department-KPA/:department",
                    //   element: (
                    //     <PerformancePermissionRoute
                    //       permissions={[
                    //         PERMISSIONS.PERFORMANCE_ANNUAL_KPA_VS_ACHIEVEMENTS,
                    //       ]}
                    //       element={<PerformanceDepartmentKPA />}
                    //     />
                    //   ),
                    // },
                    // {
                    //   path: "department-wise",
                    //   element: (
                    //     <PerformancePermissionRoute
                    //       permissions={[
                    //         PERMISSIONS.PERFORMANCE_DEPARTMENT_WISE_KRA_KPA,
                    //         PERMISSIONS.PERFORMANCE_OVERALL_DEPARTMENT_WISE_KPA,
                    //         PERMISSIONS.PERFORMANCE_OVERALL_DEPARTMENT_WISE_KRA,
                    //       ]}
                    //       element={<PerformanceDepartmentWiseLayout />}
                    //     />
                    //   ),
                    //   children: [
                    //     {
                    //       path: "overall-department-kpa",
                    //       element: (
                    //         <PerformancePermissionRoute
                    //           permissions={[
                    //             PERMISSIONS.PERFORMANCE_OVERALL_DEPARTMENT_WISE_KPA,
                    //             PERMISSIONS.PERFORMANCE_DEPARTMENT_WISE_KRA_KPA,
                    //           ]}
                    //           mode="any"
                    //           element={<PerformanceDepartmentWiseKraKpa />}
                    //         />
                    //       ),
                    //     },
                    //     {
                    //       path: "overall-department-kra",
                    //       element: (
                    //         <PerformancePermissionRoute
                    //           permissions={[
                    //             PERMISSIONS.PERFORMANCE_OVERALL_DEPARTMENT_WISE_KRA,
                    //             PERMISSIONS.PERFORMANCE_DEPARTMENT_WISE_KRA_KPA,
                    //           ]}
                    //           mode="any"
                    //           element={<PerformanceDepartmentWiseKra />}
                    //         />
                    //       ),
                    //     },
                    //   ],
                    // },
                    // {
                    //   path: "department-wise/:overallType",
                    //   element: (
                    //     <PerformancePermissionRoute
                    //       permissions={[
                    //         PERMISSIONS.PERFORMANCE_MEMBER_WISE_KPA,
                    //         PERMISSIONS.PERFORMANCE_MEMBER_WISE_KRA,
                    //       ]}
                    //       mode="any"
                    //       element={<PerformanceMemberWiseLayout />}
                    //     />
                    //   ),
                    //   children: [
                    //     {
                    //       path: "member-wise-kpa",
                    //       element: (
                    //         <PerformancePermissionRoute
                    //           permissions={[PERMISSIONS.PERFORMANCE_MEMBER_WISE_KPA]}
                    //           element={<PerformanceMemberWiseKraKpa />}
                    //         />
                    //       ),
                    //     },
                    //     {
                    //       path: "member-wise-kra",
                    //       element: (
                    //         <PerformancePermissionRoute
                    //           permissions={[PERMISSIONS.PERFORMANCE_MEMBER_WISE_KRA]}
                    //           element={<PerformanceMemberWiseKra />}
                    //         />
                    //       ),
                    //     },
                    //   ],
                    // },
                    // {
                    //   path: "department-wise/:overallType/:memberWiseType",
                    element: (
                      <PerformancePermissionRoute
                        permissions={[
                          PERMISSIONS.PERFORMANCE_DAILY_KRA,
                          PERMISSIONS.PERFORMANCE_MONTHLY_KPA,
                          PERMISSIONS.PERFORMANCE_INDIVIDUAL_KRA,
                          PERMISSIONS.PERFORMANCE_INDIVIDUAL_KPA,
                          PERMISSIONS.PERFORMANCE_TEAM_KRA,
                          PERMISSIONS.PERFORMANCE_TEAM_KPA,
                        ]}
                        mode="any"
                        element={<DepartmentPerformanceLayout />}
                      />
                    ),
                    children: [
                      {
                        path: "daily-KRA",
                        element: <PerformanceKra />,
                      },
                      {
                        path: "monthly-KPA",
                        element: <PerformanceMonthly />,
                      },
                      {
                        path: "individual-Daily-KRA",
                        element: <PerformanceIndividualKra />,
                      },
                      {
                        path: "individual-Monthly-KPA",
                        element: <PerformanceIndividualKpa />,
                      },
                      {
                        path: "team-Daily-KRA",
                        element: <PerformanceTeamKra />,
                      },
                      {
                        path: "team-Monthly-KPA",
                        element: <PerformanceTeamKpa />,
                      },
                      {
                        path: "annual-KPA",
                        element: <PerformanceAnnual />,
                      },
                    ],
                  },
                  {
                    path: "department-KPA/member-wise-KPA/:department",
                    element: (
                      <PerformancePermissionRoute
                        permissions={[PERMISSIONS.PERFORMANCE_MEMBER_WISE_KPA]}
                        element={<PerformanceMemberWiseKraKpa />}
                      />
                    ),
                  },
                  {
                    path: "department-KRA/member-wise-KRA/:department",
                    element: (
                      <PerformancePermissionRoute
                        permissions={[PERMISSIONS.PERFORMANCE_MEMBER_WISE_KRA]}
                        element={<PerformanceMemberWiseKra />}
                      />
                    ),
                  },
                  {
                    path: "department-KRA/member-wise-KRA",
                    children: [
                      {
                        index: true,
                        element: (
                          <PerformancePermissionRoute
                            permissions={[
                              PERMISSIONS.PERFORMANCE_MEMBER_WISE_KRA,
                            ]}
                            element={<PerformanceMemberWiseKra />}
                          />
                        ),
                      },
                      {
                        element: (
                          <PerformancePermissionRoute
                            permissions={[
                              PERMISSIONS.PERFORMANCE_DAILY_KRA,
                              PERMISSIONS.PERFORMANCE_MONTHLY_KPA,
                              PERMISSIONS.PERFORMANCE_INDIVIDUAL_KRA,
                              PERMISSIONS.PERFORMANCE_INDIVIDUAL_KPA,
                              PERMISSIONS.PERFORMANCE_TEAM_KRA,
                              PERMISSIONS.PERFORMANCE_TEAM_KPA,
                            ]}
                            mode="any"
                            element={<DepartmentPerformanceLayout />}
                          />
                        ),
                        children: [
                          {
                            path: "daily-KRA",
                            element: <PerformanceKra />,
                          },
                          {
                            path: "monthly-KPA",
                            element: <PerformanceMonthly />,
                          },
                          {
                            path: "individual-Daily-KRA",
                            element: <PerformanceIndividualKra />,
                          },
                          {
                            path: "individual-Monthly-KPA",
                            element: <PerformanceIndividualKpa />,
                          },
                          {
                            path: "team-Daily-KRA",
                            element: <PerformanceTeamKra />,
                          },
                          {
                            path: "team-Monthly-KPA",
                            element: <PerformanceTeamKpa />,
                          },
                        ],
                      },
                    ],
                  },
                  {
                    path: "overall-KPA/department-KPA",
                    element: (
                      <Navigate to="/app/performance/department-KPA" replace />
                    ),
                  },
                  {
                    path: "overall-KPA/department-KPA/:department",
                    element: (
                      <PerformancePermissionRoute
                        permissions={[
                          PERMISSIONS.PERFORMANCE_ANNUAL_KPA_VS_ACHIEVEMENTS,
                        ]}
                        element={<PerformanceDepartmentKPA />}
                      />
                    ),
                  },
                  {
                    path: "overall-KPA/department-wise-KPA",
                    element: (
                      <Navigate to="/app/performance/department-KPA" replace />
                    ),
                  },
                  {
                    path: "overall-KPA/department-wise-kra-kpa",
                    element: (
                      <Navigate to="/app/performance/department-KPA" replace />
                    ),
                  },

                  {
                    path: "assign-KRA-KPA",
                    children: [
                      {
                        path: "",
                        index: true,
                        element: (
                          <PerformancePermissionRoute
                            permissions={[
                              PERMISSIONS.PERFORMANCE_ASSIGN_KRA_KPA,
                            ]}
                            element={<PerformanceAssignKraKpa />}
                          />
                        ),
                      },
                      {
                        path: "",
                        element: (
                          <ProtectedDepartmentRoute
                            allowHrForPerformance={true}
                            allowAdminForPerformance={true}
                            element={<DepartmentPerformanceLayout />}
                          />
                        ),
                        children: [
                          {
                            path: "daily-KRA",
                            element: <PerformanceKra />,
                          },
                          {
                            path: "monthly-KPA",
                            element: <PerformanceMonthly />,
                          },
                          {
                            path: "individual-Daily-KRA",
                            element: <PerformanceIndividualKra />,
                          },
                          {
                            path: "individual-Monthly-KPA",
                            element: <PerformanceIndividualKpa />,
                          },
                          {
                            path: "team-Daily-KRA",
                            element: <PerformanceTeamKra />,
                          },
                          {
                            path: "team-Monthly-KPA",
                            element: <PerformanceTeamKpa />,
                          },
                          {
                            path: "annual-KPA",
                            element: <PerformanceAnnual />,
                          },
                        ],
                      },
                    ],
                  },

                  {
                    path: "employee-KRA-KPA",
                    element: (
                      <PerformancePermissionRoute
                        permissions={[PERMISSIONS.PERFORMANCE_EMPLOYEE_KRA_KPA]}
                        element={<EmployeePerformanceLayout />}
                      />
                    ),
                    children: [
                      {
                        path: "daily-KRA",
                        element: (
                          <PerformancePermissionRoute
                            permissions={[
                              PERMISSIONS.PERFORMANCE_EMPLOYEE_DEPARTMENT_DAILY_KRA,
                            ]}
                            element={<PerformanceKra />}
                          />
                        ),
                      },
                      {
                        path: "monthly-KPA",
                        element: (
                          <PerformancePermissionRoute
                            permissions={[
                              PERMISSIONS.PERFORMANCE_EMPLOYEE_DEPARTMENT_MONTHLY_KPA,
                            ]}
                            element={<PerformanceMonthly />}
                          />
                        ),
                      },
                      {
                        path: "individual-Daily-KRA",
                        element: (
                          <PerformancePermissionRoute
                            permissions={[
                              PERMISSIONS.PERFORMANCE_EMPLOYEE_INDIVIDUAL_DAILY_KRA,
                            ]}
                            element={<PerformanceIndividualKra />}
                          />
                        ),
                      },
                      {
                        path: "individual-Monthly-KPA",
                        element: (
                          <PerformancePermissionRoute
                            permissions={[
                              PERMISSIONS.PERFORMANCE_EMPLOYEE_INDIVIDUAL_MONTHLY_KPA,
                            ]}
                            element={<PerformanceIndividualKpa />}
                          />
                        ),
                      },
                    ],
                  },

                  {
                    path: "report-KRA-KPA",
                    element: (
                      <PerformancePermissionRoute
                        permissions={[PERMISSIONS.PERFORMANCE_REPORT_KRA_KPA]}
                        element={<PerformanceReportKraKpa />}
                      />
                    ),
                  },
                  {
                    path: "report-KRA-KPA/:departmentName",
                    element: (
                      <PerformancePermissionRoute
                        permissions={[PERMISSIONS.PERFORMANCE_REPORT_KRA_KPA]}
                        element={<PerformanceReportKraKpa />}
                      />
                    ),
                  },
                  {
                    path: "report-KRA-KPA/:departmentName/:reportType",
                    element: (
                      <PerformancePermissionRoute
                        permissions={[PERMISSIONS.PERFORMANCE_REPORT_KRA_KPA]}
                        element={<PerformanceReportKraKpa />}
                      />
                    ),
                  },
                  {
                    path: "report-KRA-KPA/:departmentName/:reportType/:reportStatus",
                    element: (
                      <PerformancePermissionRoute
                        permissions={[PERMISSIONS.PERFORMANCE_REPORT_KRA_KPA]}
                        element={<PerformanceReportKraKpa />}
                      />
                    ),
                  },
                ],
                };
                return [
                  performanceRoute,
                  {
                    path: "kra-kpa",
                    element: (
                      <PerformancePermissionRoute
                        permissions={[PERMISSIONS.KRAKPA_MODULE_ACCESS]}
                        element={<PerformanceLayout />}
                      />
                    ),
                    children: [
                      {
                        index: true,
                        element: (
                          <PerformancePermissionRoute
                            permissions={[PERMISSIONS.KRAKPA_DASHBOARD]}
                            element={<PerformanceHome onlyFirstTwoCards />}
                          />
                        ),
                      },
                      {
                        path: "pending-approvals",
                        element: (
                          <PerformancePermissionRoute
                            permissions={[PERMISSIONS.KRAKPA_PENDING_APPROVALS]}
                            element={<KraKpaPendingApprovals />}
                          />
                        ),
                      },
                      {
                        path: "departments",
                        element: (
                          <PerformancePermissionRoute
                            permissions={[PERMISSIONS.KRAKPA_DEPARTMENTS]}
                            element={<PerformanceAssignKraKpa
                              memberDestination="/app/kra-kpa/department-KPA/member-wise-KPA/employee-dashboard"
                              showAllDepartmentsForHr
                            />}
                          />
                        ),
                      },
                      {
                        path: "individual",
                        children: [
                          {
                            index: true,
                            element: (
                              <Navigate
                                to="kra-kpa/individual-Monthly-KPA"
                                replace
                              />
                            ),
                          },
                          {
                            path: "kra-kpa",
                            element: (
                              <PerformancePermissionRoute
                                permissions={[
                                  PERMISSIONS.KRAKPA_INDIVIDUAL_MONTHLY_KPA,
                                  PERMISSIONS.KRAKPA_SELF_KRA,
                                  PERMISSIONS.KRAKPA_DUE_TASK,
                                  PERMISSIONS.KRAKPA_DAILY_LOGS,
                                  PERMISSIONS.KRAKPA_PENDING_APPROVALS,
                                ]}
                                mode="any"
                                element={
                                  <KraKpaIndividualLayout
                                    section="kra-kpa"
                                  />
                                }
                              />
                            ),
                            children: [
                              {
                                path: "individual-Monthly-KPA",
                                element: (
                                  <PerformancePermissionRoute
                                    permissions={[
                                      PERMISSIONS.KRAKPA_INDIVIDUAL_MONTHLY_KPA,
                                    ]}
                                    element={<KraKpaIndividualMonthlyKpa />}
                                  />
                                ),
                              },
                              {
                                path: "self-KRA",
                                element: (
                                  <PerformancePermissionRoute
                                    permissions={[PERMISSIONS.KRAKPA_SELF_KRA]}
                                    element={<KraKpaIndividualMonthlyKpa />}
                                  />
                                ),
                              },
                              {
                                path: "due-task",
                                element: (
                                  <PerformancePermissionRoute
                                    permissions={[PERMISSIONS.KRAKPA_DUE_TASK]}
                                    element={<KraKpaDueTask />}
                                  />
                                ),
                              },
                              {
                                path: "daily-logs",
                                element: (
                                  <PerformancePermissionRoute
                                    permissions={[PERMISSIONS.KRAKPA_DAILY_LOGS]}
                                    element={<KraKpaDailyLogs />}
                                  />
                                ),
                              },
                              {
                                path: "pending-approvals",
                                element: (
                                  <PerformancePermissionRoute
                                    permissions={[
                                      PERMISSIONS.KRAKPA_PENDING_APPROVALS,
                                    ]}
                                    element={<KraKpaPendingApprovals />}
                                  />
                                ),
                              },
                            ],
                          },
                          {
                            path: "daily-score",
                            element: (
                              <PerformancePermissionRoute
                                permissions={[
                                  PERMISSIONS.KRAKPA_KPA_RATING,
                                  PERMISSIONS.KRAKPA_DAILY_LOGS_RATING,
                                ]}
                                mode="any"
                                element={
                                  <KraKpaIndividualLayout section="daily-score" />
                                }
                              />
                            ),
                            children: [
                              {
                                path: "kpa-rating",
                                element: (
<PerformancePermissionRoute
                                    permissions={[
                                      PERMISSIONS.KRAKPA_KPA_RATING,
                                    ]}
                                    mode="any"
                                    element={<KraKpaRating />}
                                  />
                                ),
                              },
                              {
                                path: "daily-logs-rating",
                                element: (
<PerformancePermissionRoute
                                    permissions={[
                                      PERMISSIONS.KRAKPA_DAILY_LOGS_RATING,
                                    ]}
                                    mode="any"
                                    element={<KraKpaRating />}
                                  />
                                ),
                              },
                            ],
                          },
                        ],
                      },
                      {
                        path: "department-KPA",
                        element: (
                          <PerformancePermissionRoute
                            permissions={[
                              PERMISSIONS.KRAKPA_DEPARTMENT_MONTHLY_KPA,
                            ]}
                            element={<KraKpaDepartmentEntry />}
                          />
                        ),
                      },
                      {
                        path: "department-KPA/member-wise-KPA",
                        children: [
                          {
                            index: true,
                            element: (
                              <PerformancePermissionRoute
                                permissions={[PERMISSIONS.KRAKPA_MEMBER_WISE_KPA]}
                                element={<PerformanceMemberWiseKraKpa />}
                              />
                            ),
                          },
                          {
                            element: <KraKpaMemberDashboardLayout />,
                            children: [
                              {
                                path: "employee-dashboard",
                                element: (
                                  <PerformancePermissionRoute
                                    permissions={[
                                      PERMISSIONS.KRAKPA_EMPLOYEE_DASHBOARD,
                                    ]}
                                    element={<KraKpaEmployeeDashboard />}
                                  />
                                ),
                              },
                              {
                                path: "member-pending-approvals",
                                element: (
                                  <PerformancePermissionRoute
                                    permissions={[
                                      PERMISSIONS.KRAKPA_PENDING_APPROVALS,
                                    ]}
                                    element={<KraKpaPendingApprovals />}
                                  />
                                ),
                              },
                            ],
                          },
                          {
                            path: "employee-dashboard/kra-kpa",
                            element: (
                              <PerformancePermissionRoute
                                permissions={[
                                  PERMISSIONS.KRAKPA_INDIVIDUAL_MONTHLY_KPA,
                                  PERMISSIONS.KRAKPA_SELF_KRA,
                                  PERMISSIONS.KRAKPA_DUE_TASK,
                                  PERMISSIONS.KRAKPA_DAILY_LOGS,
                                ]}
                                mode="any"
                                element={
                                  <KraKpaIndividualLayout
                                    section="kra-kpa"
                                    basePath="/app/kra-kpa/department-KPA/member-wise-KPA/employee-dashboard/kra-kpa"
                                  />
                                }
                              />
                            ),
                            children: [
                              {
                                path: "individual-Monthly-KPA",
                                element: (
                                  <PerformancePermissionRoute
                                    permissions={[
                                      PERMISSIONS.KRAKPA_INDIVIDUAL_MONTHLY_KPA,
                                    ]}
                                    element={<KraKpaIndividualMonthlyKpa />}
                                  />
                                ),
                              },
                              {
                                path: "self-KRA",
                                element: (
                                  <PerformancePermissionRoute
                                    permissions={[PERMISSIONS.KRAKPA_SELF_KRA]}
                                    element={<KraKpaIndividualMonthlyKpa />}
                                  />
                                ),
                              },
                              {
                                path: "due-task",
                                element: (
                                  <PerformancePermissionRoute
                                    permissions={[PERMISSIONS.KRAKPA_DUE_TASK]}
                                    element={<KraKpaDueTask />}
                                  />
                                ),
                              },
                              {
                                path: "daily-logs",
                                element: (
                                  <PerformancePermissionRoute
                                    permissions={[PERMISSIONS.KRAKPA_DAILY_LOGS]}
                                    element={<KraKpaDailyLogs />}
                                  />
                                ),
                              },
                            ],
                          },
                          {
                            path: "employee-dashboard/daily-score",
                            element: (
                              <PerformancePermissionRoute
                                permissions={[
                                  PERMISSIONS.KRAKPA_KPA_RATING,
                                  PERMISSIONS.KRAKPA_DAILY_LOGS_RATING,
                                ]}
                                mode="any"
                                element={
                                  <KraKpaIndividualLayout
                                    section="daily-score"
                                    basePath="/app/kra-kpa/department-KPA/member-wise-KPA/employee-dashboard/daily-score"
                                  />
                                }
                              />
                            ),
                            children: [
                              {
                                path: "kpa-rating",
                                element: (
<PerformancePermissionRoute
                                    permissions={[
                                      PERMISSIONS.KRAKPA_KPA_RATING,
                                    ]}
                                    mode="any"
                                    element={<KraKpaRating />}
                                  />
                                ),
                              },
                              {
                                path: "daily-logs-rating",
                                element: (
<PerformancePermissionRoute
                                    permissions={[
                                      PERMISSIONS.KRAKPA_DAILY_LOGS_RATING,
                                    ]}
                                    mode="any"
                                    element={<KraKpaRating />}
                                  />
                                ),
                              },
                            ],
                          },
                          {
                            element: (
                              <PerformancePermissionRoute
                                permissions={[
                                  PERMISSIONS.KRAKPA_INDIVIDUAL_MONTHLY_KPA,
                                  PERMISSIONS.KRAKPA_SELF_KRA,
                                  PERMISSIONS.KRAKPA_DUE_TASK,
                                  PERMISSIONS.KRAKPA_DAILY_LOGS,
                                  PERMISSIONS.KRAKPA_PENDING_APPROVALS,
                                  PERMISSIONS.KRAKPA_KPA_RATING,
                                  PERMISSIONS.KRAKPA_DAILY_LOGS_RATING,
                                ]}
                                mode="any"
                                element={<DepartmentPerformanceLayout />}
                              />
                            ),
                            children: [
                              {
                                path: "individual-Monthly-KPA",
                                element: (
                                  <PerformancePermissionRoute
                                    permissions={[
                                      PERMISSIONS.KRAKPA_INDIVIDUAL_MONTHLY_KPA,
                                    ]}
                                    element={<KraKpaIndividualMonthlyKpa />}
                                  />
                                ),
                              },
                              {
                                path: "self-KRA",
                                element: (
                                  <PerformancePermissionRoute
                                    permissions={[PERMISSIONS.KRAKPA_SELF_KRA]}
                                    element={<KraKpaIndividualMonthlyKpa />}
                                  />
                                ),
                              },
                              {
                                path: "due-task",
                                element: (
                                  <PerformancePermissionRoute
                                    permissions={[PERMISSIONS.KRAKPA_DUE_TASK]}
                                    element={<KraKpaDueTask />}
                                  />
                                ),
                              },
                              {
                                path: "daily-logs",
                                element: (
                                  <PerformancePermissionRoute
                                    permissions={[PERMISSIONS.KRAKPA_DAILY_LOGS]}
                                    element={<KraKpaDailyLogs />}
                                  />
                                ),
                              },
                              {
                                path: "pending-approvals",
                                element: (
                                  <PerformancePermissionRoute
                                    permissions={[
                                      PERMISSIONS.KRAKPA_PENDING_APPROVALS,
                                    ]}
                                    element={<KraKpaPendingApprovals />}
                                  />
                                ),
                              },
                              {
                                path: "kpa-rating",
                                element: (
<PerformancePermissionRoute
                                    permissions={[
                                      PERMISSIONS.KRAKPA_KPA_RATING,
                                    ]}
                                    mode="any"
                                    element={<KraKpaRating />}
                                  />
                                ),
                              },
                              {
                                path: "daily-logs-rating",
                                element: (
<PerformancePermissionRoute
                                    permissions={[
                                      PERMISSIONS.KRAKPA_DAILY_LOGS_RATING,
                                    ]}
                                    mode="any"
                                    element={<KraKpaRating />}
                                  />
                                ),
                              },
                            ],
                          },
                        ],
                      },
                      {
                        path: "department-KPA/member-wise-KPA/:department",
                        element: (
                          <PerformancePermissionRoute
                            permissions={[PERMISSIONS.KRAKPA_MEMBER_WISE_KPA]}
                            element={<PerformanceMemberWiseKraKpa />}
                          />
                        ),
                      },
                    ],
                  },
                ];
              })(),
              {
                path: "tasks", // Parent path
                element: <TasksLayout />, // Parent component for tasks
                children: [
                  {
                    path: "", // Default route for /app/tasks
                    element: <TasksDashboard />, // Dashboard is rendered by default
                    index: true,
                  },
                  {
                    path: "department-tasks",
                    element: <DepartmentTasksLayout />,
                    children: [
                      {
                        path: "",
                        element: <DepartmentTasks />,
                        index: true,
                      },
                      {
                        path: ":department",
                        element: <TasksDepartmentLayout />,
                        children: [
                          {
                            path: "",
                            element: (
                              <ProtectedDepartmentRoute
                                element={<TasksViewDepartment />}
                              />
                            ),
                            index: true,
                          },
                          {
                            path: "monthly-KPA",
                            element: <PerformanceMonthly />,
                          },
                          {
                            path: "Annual-KRA",
                            element: <PerformanceAnnual />,
                          },
                        ],
                      },
                    ],
                  },
                  {
                    path: "project-list/edit-project",
                    element: <ProjectList />,
                  },
                  {
                    path: "project-list/edit-project/:id",
                    element: <EditProject />,
                  },
                  {
                    path: "my-tasks",
                    element: <MyTaskListLayout />, // This is your first page
                    children: [
                      {
                        path: "",
                        index: true,
                        element: <DailyTasks />,
                      },
                    ],
                  },
                  {
                    path: "team-members",
                    element: <TeamMember />,
                  },
                  {
                    path: "manage-assets",
                    element: <ManageAssets />,
                    children: [
                      {
                        path: "overall-asset",
                        element: <AssignAssets />,
                      },
                      {
                        path: "unassigned-assets",
                        element: <UnassignedAssets />,
                      },
                      {
                        path: "assigned-assets",
                        element: <AssignedAssets />,
                      },
                      {
                        path: "approvals",
                        element: <Approvals />,
                      },
                    ],
                  },

                  {
                    path: "calendar",
                    element: <MeetingCalendar />,
                  },
                  {
                    path: "reports",
                    element: <TaskReportLayout />,
                    children: [
                      {
                        path: "my-task-reports",
                        element: <MyTaskReports />,
                      },
                      {
                        path: "assigned-task-reports",
                        element: <AssignedTaskReports />,
                      },
                      {
                        path: "department-task-reports",
                        element: <DepartmentTaskReports />,
                      },
                    ],
                  },
                  {
                    path: "reviews",
                    element: <Reviews />,
                  },
                  {
                    path: "settings",
                    element: <AssetsSettings />,
                    children: [
                      {
                        path: "bulk-upload",
                        element: <AssetsBulkUpload />,
                      },
                    ],
                  },
                ],
              },
              {
                path: "printouts",
                element: <PrintoutLayout />,
                children: [
                  {
                    path: "",
                    element: <PrintoutDashboard />,
                    // element: (
                    //   <PerformancePermissionRoute
                    //     element={<PrintoutDashboard />}
                    //     permissions={[
                    //       PERMISSIONS.SIDEBAR_PRINTOUTS,
                    //       PERMISSIONS.PRINTOUT_MONTHLY_TOTAL_PRINTOUT,
                    //       PERMISSIONS.PRINTOUT_ADD_PRINTOUT,
                    //       PERMISSIONS.PRINTOUT_MANAGE_PRINTOUT,
                    //       PERMISSIONS.PRINTOUT_REPORT_PRINTOUT,
                    //     ]}
                    //   />
                    // ),
                    index: true,
                  },
                  {
                    path: "add-printout",
                    element: (
                      <PerformancePermissionRoute
                        element={<AddPrintout />}
                        permissions={[PERMISSIONS.PRINTOUT_ADD_PRINTOUT]}
                      />
                    ),
                  },
                  {
                    path: "manage-printout",
                    element: (
                      <PerformancePermissionRoute
                        element={<ManagePrintout />}
                        permissions={[PERMISSIONS.PRINTOUT_MANAGE_PRINTOUT]}
                      />
                    ),
                  },
                  {
                    path: "report-printout",
                    element: (
                      <PerformancePermissionRoute
                        element={<ReportPrintout />}
                        permissions={[PERMISSIONS.PRINTOUT_REPORT_PRINTOUT]}
                      />
                    ),
                  },
                ],
              },
              {
                path: "visitors", // Parent path
                element: <VisitorLayout />, // Parent component for Visitors
                children: [
                  {
                    path: "", // Default route for /app/visitors
                    element: <VisitorDashboard />,
                    index: true,
                  },
                  {
                    path: "add-visitor", // Page with form to Add a new Visitor
                    element: <AddVisitor />,
                  },
                  {
                    path: "add-client", // Page with form to Add a new Visitor
                    element: <AddClient />,
                  },
                  {
                    path: "manage-visitors",
                    element: <ManageVisitorLayout />,
                    children: [
                      {
                        path: "internal-visitors", // Page with table showing a list of all visitors
                        element: <ManageVisitors />,
                        index: true,
                      },
                      {
                        path: "external-clients", // Page with table showing a list of all visitors
                        element: <ExternalClients tableTitle="" showVisitStatusTabs />,
                        index: true,
                      },
                      {
                        path: "visitor-history/:visitorId",
                        element: <VisitorHistory />,
                      },
                    ],
                  },
                  {
                    path: "mix-bag",
                    element: (
                      <PerformancePermissionRoute
                        element={<VisitorMixBag titleColor="#111827" />}
                        permissions={[PERMISSIONS.VISITORS_MIX_BAG]}
                      />
                    ),
                  },
                  {
                    path: "mix-bag/repeat-bookings",
                    element: (
                      <PerformancePermissionRoute
                        element={<RepeatExternalCompaanies />}
                        permissions={[
                          PERMISSIONS.VISITORS_MIX_BAG_REPEAT_DAY_PASS,
                        ]}
                      />
                    ),
                  },
                  {
                    path: "mix-bag/repeat-booking",
                    element: (
                      <Navigate
                        to="/app/visitors/mix-bag/repeat-bookings"
                        replace
                      />
                    ),
                  },
                  {
                    path: "mix-bag/repeat-day-pass",
                    element: (
                      <Navigate
                        to="/app/visitors/mix-bag/repeat-bookings"
                        replace
                      />
                    ),
                  },
                  {
                    path: "mix-bag/repeat-day-pass/repeat-external-companies",
                    element: (
                      <Navigate
                        to="/app/visitors/mix-bag/repeat-bookings"
                        replace
                      />
                    ),
                  },
                  {
                    path: "mix-bag/visitors-to-client",
                    element: (
                      <Navigate
                        to="/app/visitors/mix-bag/visitors-to-client/convert-internal-visitors"
                        replace
                      />
                    ),
                  },
                  {
                    path: "mix-bag/visitors-to-client/convert-internal-visitors",
                    element: (
                      <PerformancePermissionRoute
                        element={<ConvertInternalVisitors />}
                        permissions={[
                          PERMISSIONS.VISITORS_MIX_BAG_VISITORS_TO_CLIENT,
                          PERMISSIONS.VISITORS_MIX_BAG_CONVERT_INTERNAL_VISITORS,
                        ]}
                      />
                    ),
                  },
                  {
                    path: "mix-bag/repeat-visitors",
                    element: (
                      <Navigate
                        to="/app/visitors/mix-bag/repeat-visitors/repeat-internal-visitors"
                        replace
                      />
                    ),
                  },
                  {
                    path: "mix-bag/repeat-visitors/repeat-internal-visitors",
                    element: (
                      <PerformancePermissionRoute
                        element={<RepeatInternalVisitors />}
                        permissions={[
                          PERMISSIONS.VISITORS_MIX_BAG_REPEAT_VISITORS,
                          PERMISSIONS.VISITORS_MIX_BAG_REPEAT_INTERNAL_VISITORS,
                        ]}
                      />
                    ),
                  },

                  {
                    path: "team-members", // Page with table showing a list of all the team members(receptionists)
                    element: <VisitorTeamMembers />,
                  },
                  {
                    path: "reports", // Page with table showing a list of all the visitor reports
                    element: <VisitorReports />,
                  },
                  {
                    path: "reviews", // Page with table showing a list of all the visitor reviews
                    element: <VisitorReviews />,
                  },
                  // {
                  //   path: "settings",
                  //   element: <VisitorSettings />,
                  //   children: [
                  //     {
                  //       path: "bulk-upload",
                  //       element: <VisitorBulkUpload />,
                  //     },
                  //   ],
                  // },
                ],
              },
            ],
          },
        ],
      },
      {
        path: "unauthorized",
        element: <Unauthorized />,
      },
    ],
  },
  {
    path: "*",
    element: <NotFoundPage />,
  },
]);
