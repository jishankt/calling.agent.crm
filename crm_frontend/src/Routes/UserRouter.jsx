import { useRef } from 'react'
import { Route, Routes, useLocation, useNavigate, Outlet, Navigate } from 'react-router-dom'
import GLEntryList from '../components/accounting/GLEntryList'
import GLEntryDetail from '../components/accounting/GLEntryDetail'
import PaymentReconciliation from '../components/accounting/PaymentReconciliation'
import LoginPage from '../Pages/LoginPage'
import SsoCallback from '../Pages/SsoCallback'
import DashboardPage from '../Pages/DashboardPage'
import UserDocumentation from '../Pages/UserDocumentation'
import LeadListPage from '../Pages/LeadListPage'
import AiVoiceCallPage from '../Pages/AiVoiceCallPage'
import LeadScreen from '../components/lead/LeadScreen'
import CreateLeadPage from '../components/lead/CreateLeadPage'
import OpportunityPage from '../Pages/OpportunityPage'
import UserListScreen from '../components/user/UserListScreen'
import OpportunityScreen from '../components/opportunity/OpportunityScreen'
import UserDetailPage from '../components/user/UserDetailpage'
import ForgotPassword from '../components/login/ForgotPassword'
import ResetPassword from '../components/login/ResetPassword'
import RoleFieldPermissionPage from '../components/rolePermissions/RoleFieldPermissionPage'
import RolePermissionsManager from '../components/rolePermissions/RolePermissionsManager'
import NewGenderPage from '../components/subModals/NewGenderPage'
import AddSalutation from '../components/subModals/AddSalutation'
import SalutationDetailPage from '../components/subModals/SalutationDetailPage'
import NewSourcePage from '../components/subModals/NewSourcePage'
import Navbar from '../components/navbar/Navbar'
import CompanyCreationList from '../components/company/CompanyCreationList'
import CompanyCreationDetails from '../components/company/CompanyCreationDetails'
import CountryList from '../components/country/CountryList'
import SalutationListPage from '../components/subModals/SalutationListPage'
import GenderListPage from '../components/subModals/GenderListPage'
import GenderDetailPage from '../components/subModals/GenderDetailPage'
import CurrencyList from '../components/currency/CurrencyList'
import CurrencyCreateForm from '../components/currency/CurrencyCreateForm'
import CurrencyDetailsPage from '../components/currency/CurrencyDetailsPage'
import TerritoryListPage from '../components/territory/TerritoryListPage'
import RegionListPage from '../components/territory/RegionListPage'
import NewRegionPage from '../components/territory/NewRegionPage'
import RegionDetailPage from '../components/territory/RegionDetailPage'
import AdministrativeDivisionListPage from '../components/territory/AdministrativeDivisionListPage'
import NewAdministrativeDivisionPage from '../components/territory/NewAdministrativeDivisionPage'
import AdministrativeDivisionDetailPage from '../components/territory/AdministrativeDivisionDetailPage'
import NewTerritoryPage from '../components/territory/NewTerritoryPage'
import TerritoryDetailPage from '../components/territory/TerritoryDetailPage'
import CountryCreateForm from '../components/country/CountryCreateForm'
import CountryDetailsPage from '../components/country/CountryDetailsPage'
import SourceListPage from '../components/subModals/SourceListPage'
import SourceDetailsPage from '../components/subModals/SourceDetailsPage'
import MarketSegmentListPage from '../components/marketSegments/MarketSegmentListPage'
import MarketSegmentDetailPage from '../components/marketSegments/MarketSegmentDetailPage'
import IndustryModal from '../components/industry/IndustryModal'
import IndustryList from '../components/industry/IndustryList'
import IndustryDetails from '../components/industry/IndustryDetails'
import CampaignModal from '../components/campaign/CampaignModal'
import CampaignList from '../components/campaign/CampaignList'
import CampaignDetails from '../components/campaign/CampaignDetails'
import StatesList from '../components/state/StateList'
import StateCreatePage from '../components/state/StateCreatePage'
import StateDetailsPage from '../components/state/StateDetailPage'
import CalendarPage from '../components/calendar/CalendarPage'
import EmailLogin from '../components/login/EmailLogin'
import Onboarding from '../components/login/Onboarding'
import OpportunityTypeListScreen from '../components/opportunity/OpportunityTypeListScreen'
import OpportunityTypeDetailPage from '../components/opportunity/OpportunityTypeDetailPage'
import SalesStageDetailScreen from '../components/salesStage/SalesStageDetailScreen'
import SalesStageListScreen from '../components/salesStage/SalesStageListScreen'
import CustomerListScreen from '../components/customer/CustomerListScreen'
import CustomerDetailScreen from '../components/customer/CustomerDetailScreen'
import CustomerGroupList from '../components/customer/CustomerGroupList'
import CustomerGroupDetail from '../components/customer/CustomerGroupDetail'
import PriceListList from '../components/priceList/PriceListList'
import PriceListDetail from '../components/priceList/PriceListDetail'
import PriceListModal from '../components/priceList/PriceListModal'
import TaxCategoryList from '../components/tax/TaxCategoryList'
import TaxCategoryDetail from '../components/tax/TaxCategoryDetail'
import ModeOfPaymentList from '../components/modeOfPayment/ModeOfPaymentList'
import ModeOfPaymentDetails from '../components/modeOfPayment/ModeOfPaymentDetails'
import PaymentTermList from '../components/modeOfPayment/PaymentTermList'
import PaymentTermDetail from '../components/modeOfPayment/PaymentTermDetail'
import PaymentTermsTemplateList from '../components/modeOfPayment/PaymentTermsTemplateList'
import PaymentTermsTemplateDetail from '../components/modeOfPayment/PaymentTermsTemplateDetail'
import AddressList from '../components/addressList/AddressList'
import AddressDetail from '../components/addressList/AddressDetail'
import AccountList from '../components/accounts/AccountList'
import AccountDetail from '../components/accounts/AccountDetail'
import WarehouseList from '../components/warehouse/WarehouseList'
import WarehouseDetail from '../components/warehouse/WarehouseDetail'
import WarehouseModal from '../components/warehouse/WarehouseModal'
import WarehouseTypeList from '../components/warehouse/WarehouseTypeList'
import WarehouseTypeDetail from '../components/warehouse/WarehouseTypeDetail'
import PDCList from '../components/pdc/PDCList'
import CreatePDC from '../components/pdc/CreatePDC'
import DetailPDC from '../components/pdc/DetailPDC'
import PDCDashboard from '../components/pdc/PDCDashboard'
import ContactList from '../components/contact/ContactList'
import CreateContact from '../components/contact/CreateContact'
import ItemGroupList from '../components/item/ItemGroupList'
import ItemGroupDetail from '../components/item/ItemGroupDetail'
import ItemList from '../components/item/ItemList'
import ItemDetail from '../components/item/ItemDetail'
import CreateQuotation from '../components/quotation/CreateQuotation'
import QuotationList from '../components/quotation/QuotationList'
import QuotationDetail from '../components/quotation/QuotationDetail'
import AccountModal from '../components/accounts/AccountModal'
import UOMList from '../components/uom/UOMLIst'
import UOMModal from '../components/uom/UOMModal'
import UOMConversion from '../components/uom/UOMConversion'
import ItemUOMConversion from '../components/uom/ItemUOMConversion'
import UOMDetail from '../components/uom/UOMDetail'
import SupplierPage from '../components/supplier/SupplierPage'
import AddressModal from '../components/addressList/AddressModal'
import SupplierList from '../components/supplier/SupplierList'
import SupplierGroup from '../components/supplier/SupplierGroup'
import SupplierDeatails from '../components/supplier/SupplierDeatails'
import NamingSeries from '../components/namingSeries/NamingSeries'
import CreateOpportunityPage from '../components/opportunity/CreateOpportunityPage'
import OpportunitiesListScreen from '../components/opportunity/OpportunitiesListScreen'
import DetailOpportunityPage from '../components/opportunity/DetailOppurtunityPage'
import CompanyCreateModal from '../components/company/CompanyCreateModal'
import SupplierGroupList from '../components/supplier/SupplierGroupList'
import SupplierGroupDetailsPage from '../components/supplier/SupplierGroupDetailsPage'
import ContactDetailsPage from '../components/contact/ContactDetailsPage'

import CreateUserModal from '../components/user/CreateUserModal'
import NewMarketSegmentPage from '../components/marketSegments/NewMarketSegmentPage'
import OpportunityTypeModal from '../components/opportunity/OpportunityTypeModal'
import SalesStageModal from '../components/salesStage/SalesStageModal'

import StockEntryList from '../components/StockEntry/StockEntryList'
import CreateStockEntry from '../components/StockEntry/CreateStockEntry'
import StockEntryDetails from '../components/StockEntry/StockEntryDetails'
import ListStockLedger from '../components/StockLedger/ListStockLedger'
import DetailStockLedger from '../components/StockLedger/DetailStockLedger'
import WorkOrderList from '../components/StockEntry/WorkOrderList'
import WorkOrderForm from '../components/StockEntry/WorkOrderForm'
import SubcontractingOrderList from '../components/StockEntry/SubcontractingOrderList'
import SubcontractingOrderForm from '../components/StockEntry/SubcontractingOrderForm'
import StockEntryTypeList from '../components/StockEntry/StockEntryTypeList'
import StockEntryTypeForm from '../components/StockEntry/StockEntryTypeForm'
import BatchList from '../components/Batch/BatchList'
import BatchForm from '../components/Batch/BatchForm'



import ItemModal from '../components/item/ItemModal'
import ItemGroupCreate from '../components/item/ItemGroupCreate'
import CustomerModal from '../components/customer/CustomerModal'
import CustomerGroupModal from '../components/customer/CustomerGroupModal'
import ItemAttributeModal from '../components/item/ItemAttributeModal'
import ItemAttributeList from '../components/item/ItemAttributeList'
import ItemAttributeDetail from '../components/item/ItemAttributeDetail'
import CostCenterList from '../components/CostCenter/CostCenterList'
import CostCenterDetail from '../components/CostCenter/CostCenterDetail'
import CostCenterForm from '../components/CostCenter/CostCenterForm'
import CreateSalesOrder from '../components/SalesOrder/CreateSalesOrder'
import ListSalesOrder from '../components/SalesOrder/ListSalesOrder'
import DetailsSalesOrder from '../components/SalesOrder/DetailsSalesOrder'
import CreatePurchaseOrder from '../components/purchaseOrder/CreatePurchaseOrder'
import ListPurchaseOrder from '../components/purchaseOrder/ListPurchaseOrder'
import DetailPurchaseOrder from '../components/purchaseOrder/DetailPurchaseOrder'
import CreatePurchaseReceipt from '../components/PurchaseReceipt/CreatePurchaseReceipt'
import ListPurchaseReceipt from '../components/PurchaseReceipt/ListPurchaseReceipt'
import DetailsPurchaseReceipt from '../components/PurchaseReceipt/DetailsPurchaseReceipt'
import CreatePurchaseInvoice from '../components/PurchaseInvoice/CreatePurchaseInvoice'
import PurchaseInvoiceList from '../components/PurchaseInvoice/PurchaseInvoiceList'
import PurchaseInvoiceDetail from '../components/PurchaseInvoice/PurchaseInvoiceDetail'
import TaxCategoryModal from '../components/tax/TaxCategoryModal'
import TaxTemplateModal from '../components/tax/TaxTemplateModal'
import CreateProject from '../components/Project/CreateProject'
import ListProject from '../components/Project/ListProject'
import ProjectDashboard from '../components/Project/ProjectDashboard'
import EmployeeActivityLog from '../components/ActivityLog/EmployeeActivityLog'
import DetailProject from '../components/Project/DetailsProject'
import PaymentTermsTemplateModal from '../components/modeOfPayment/PaymentTermsTemplateModal'
import PaymentTermModal from '../components/modeOfPayment/PaymentTermModal'
import CreateProjectTemplate from '../components/ProjectTemplate/CreateProjectTemplate'
import ListProjectTemplate from '../components/ProjectTemplate/ListProjectTemplate'
import ListTask from '../components/Task/ListTask'
import CreateTask from '../components/Task/CreateTask'
import DetailTask from '../components/Task/DetailTask'
import DetailProjectTemplate from '../components/ProjectTemplate/DetailProjectTemplate'
import CreateTerms from '../components/TermsAndTemplates/CreateTerms'
import ListTerms from '../components/TermsAndTemplates/ListTerms'
import DetailTerms from '../components/TermsAndTemplates/DetailTerms'
import ListSalesTaxesTemplate from '../components/TaxTemplate/ListSalesTaxesTemplate'
import CreateSalesTaxesTemplate from '../components/TaxTemplate/CreateSalesTaxesTemplate'
import DetailSalesTaxesTemplate from '../components/TaxTemplate/DetailSalesTaxesTemplate'
import CreatePurchaseChargeTemplate from '../components/PurchaseTaxTemplate/CreatePurchaseChargeTemplate'
import ListPurchaseChargeTemplate from '../components/PurchaseTaxTemplate/ListPurchaseChargeTemplate'
import DetailPurchaseChargeTemplate from '../components/PurchaseTaxTemplate/DetailPurchaseChargeTemplate'
import UniversalPrintView from '../components/PrintFormat/UniversalPrintView'
import PrintFormatSetup from '../components/PrintFormat/PrintFormatSetup'
import PrintFormatList from '../components/PrintFormat/PrintFormatList'
import LetterHeadList from '../components/LetterHead/LetterHeadList'
import LetterHeadForm from '../components/LetterHead/LetterHeadForm'
import FileList from '../components/File/FileList'
import Estimation from '../components/quotation/Estimation'
import ListEstimation from '../components/quotation/ListEstimation'
import EstimationDetail from '../components/quotation/EstimationDetail'
import BasedOn from '../components/quotation/BasedOn'
import ListEstimationBasedOn from '../components/quotation/ListEstimationBasedOn'
import DetailEstimationBasedOn from '../components/quotation/DetailEstimationBasedOn'

import PrintFormatEdit from '../components/PrintFormat/PrintFormatEdit'
import CreateProjectType from '../components/Project/CreateProjectType'
import ListProjectType from '../components/Project/ListProjectType'
import DetailProjectType from '../components/Project/DetailProjectType'
import CreateDepartment from '../components/Department/CreateDepartment'
import ListDepartment from '../components/Department/ListDepartment'
import DetailDepartment from '../components/Department/DetailDepartment'
import CreateLeaveBlockList from '../components/LeaveBlock/CreateLeaveBlockList'
import ListLeaveBlockList from '../components/LeaveBlock/ListLeaveBlockList'
import DetailLeaveBlockList from '../components/LeaveBlock/DetailLeaveBlockList'
import ItemTable from '../components/item/ItemTable'
import ItemTableModal from '../components/item/ItemTableModal'
import SalesPersonForm from '../components/salesperson/SalesPersonForm'
import SalesPersonDetail from '../components/salesperson/SalesPersonDetail'
import SalesPersonList from '../components/salesperson/SalesPersonList'
import FiscalYearForm from '../components/fiscalyear/FiscalYearForm'
import FiscalYearList from '../components/fiscalyear/FiscalYearList'
import DetailFiscalYear from '../components/fiscalyear/DetailFiscalYear'
import SystemSettings from '../components/Settings/SystemSettings'
import CreateSalesInvoice from '../components/salesInvoice/CreateSalesInvoice'
// [BRAND_DOCTYPE_EDIT] Brand imports
import BrandList from '../components/brand/BrandList'
import BrandForm from '../components/brand/BrandForm'
import ListSalesInvoice from '../components/salesInvoice/ListSalesInvoice'
import DetailsSalesInvoice from '../components/salesInvoice/DetailsSalesInvoice'
import CreateDeliveryNote from '../components/deliveryNote/CreateDeliveryNote'

import ListDeliveryNote from '../components/deliveryNote/ListDeliveryNote'
import DetailsDeliveryNote from '../components/deliveryNote/DetailsDeliveryNote'
import Sidebar from '../components/Sidebar'


import CreatePaymentEntry from '../components/PaymentEntry/CreatePaymentEntry'
import ListPaymentEntry from '../components/PaymentEntry/ListPaymentEntry'
import DetailsPaymentEntry from '../components/PaymentEntry/DetailsPaymentEntry'
import TaxTableComponent from '../components/taxTable/TaxTableComponent'

import CreateBankAccount from '../components/bankAccount/CreateBankAccount'
import ListBankAccount from '../components/bankAccount/ListBankAccount'
import DetailsBankAccount from '../components/bankAccount/DetailsBankAccount'
import CreateBank from '../components/bank/CreateBank'
import ListBank from '../components/bank/ListBank'
import DetailsBank from '../components/bank/DetailsBank'
import CreateBankAccountType from '../components/bankAccountType/CreateBankAccountType'
import ListBankAccountType from '../components/bankAccountType/ListBankAccountType'
import DetailsBankAccountType from '../components/bankAccountType/DetailsBankAccountType'
import CreateBankAccountSubtype from '../components/bankAccountSubtype/CreateBankAccountSubtype'
import ListBankAccountSubtype from '../components/bankAccountSubtype/ListBankAccountSubtype'
import DetailsBankAccountSubtype from '../components/bankAccountSubtype/DetailsBankAccountSubtype'
import ChartOfAccountsTreeView from '../components/accounting/ChartOfAccountsTreeView'

import CreateEmployee from '../components/employee/CreateEmployee'
import ListEmployee from '../components/employee/ListEmployee';
import DetailsEmployee from '../components/employee/DetailsEmployee';
import ListJournalEntry from '../components/JournalEntry/ListJournalEntry';
import DetailsJournalEntry from '../components/JournalEntry/DetailsJournalEntry';
import CreateJournalEntry from '../components/JournalEntry/CreateJournalEntry';
import CreateEmail from '../components/email/createEmail';
import DetailEmailPage from '../components/email/DetailEmailPage';
import ListEmail from '../components/email/listEmail';
import CreateEmailDomain from '../components/email/CreateEmailDomain';
import ListEmailDomain from '../components/email/ListEmailDomain';
import DetailEmailDomain from '../components/email/DetailEmailDomain';
import CreateJournalEntryTemplate from '../components/JournalEntry/CreateJournalEntryTemplate';
import DetailsJournalEntryTemplate from '../components/JournalEntry/DetailsJournalEntryTemplate';
import ListJournalEntryTemplate from '../components/JournalEntry/ListJournalEntryTemplate';

import CreateDataImport from '../components/dataimport/Createdataimport';
import ListDataImport from '../components/dataimport/Listdataimport';
import DetailDataImport from '../components/dataimport/Detaildataimport';
import LeadSettings from '../components/lead/LeadSettings'



import DynamicRouterComponent from "./DynamicRouterComponent";
import AdminSettings from '../Pages/AdminSettings'
import UserPermissionList from '../components/userPermissions/UserPermissionList'
import UserPermissionForm from '../components/userPermissions/UserPermissionForm'
import EmployeeFootprintList from '../components/employeeFootprint/EmployeeFootprintList'

import TrialBlocker from '../components/common/TrialBlocker'

import CreateDeliveryTrip from '../components/deliveryTrip/CreateDeliveryTrip'
import ListDeliveryTrip from '../components/deliveryTrip/ListDeliveryTrip'
import DetailsDeliveryTrip from '../components/deliveryTrip/DetailsDeliveryTrip'

import CreateDriver from '../components/driver/CreateDriver'
import ListDriver from '../components/driver/ListDriver'
import DetailsDriver from '../components/driver/DetailsDriver'

import CreateVehicle from '../components/vehicle/CreateVehicle'
import ListVehicle from '../components/vehicle/ListVehicle'
import DetailsVehicle from '../components/vehicle/DetailsVehicle'

import CreateSupplierQuotation from '../components/supplierQuotation/CreateSupplierQuotation'
import ListSupplierQuotation from '../components/supplierQuotation/ListSupplierQuotation'
import DetailsSupplierQuotation from '../components/supplierQuotation/DetailsSupplierQuotation'

import CreateUserGroup from '../components/userGroup/CreateUserGroup'
import UserGroupList from '../components/userGroup/UserGroupList'
import DetailsUserGroup from '../components/userGroup/DetailsUserGroup'

import CreateReport from '../components/report/CreateReport'
import ListReport from '../components/report/ListReport'
import DetailsReport from '../components/report/DetailsReport'
import ReportViewer from '../components/report/ReportViewer'
import AccountingReportDetails from '../components/report/AccountingReportDetails'
import DoctypeList from '../components/doctypes/DoctypeList'
import CreateModule from '../components/modules/CreateModule'
import ListModules from '../components/modules/ListModules'
import DetailModule from '../components/modules/DetailModule'
import CreateExchangeRate from '../components/ExchangeRate/CreateExchangeRate'
import DetailExchangeRate from '../components/ExchangeRate/DetailExchangeRate'
import ListExchangeRate from '../components/ExchangeRate/ListExchangeRate'
// ... Keep all your existing imports exactly as they are ...
import { useDoctypes } from '../components/doctypes/Doctypes';
import CustomDashboardList from '../components/dashboard/CustomDashboardList';
import DashboardChartList from '../components/dashboard/DashboardChartList';
import NumbercardList from '../components/dashboard/NumbercardList';
import CustomDashboard from '../components/dashboard/Customdashboard';
import DashboardChart from '../components/dashboard/Dashboardchart';
import NumberCard from '../components/dashboard/Numbercard';
import CustomDashboardDetail from '../components/dashboard/CustomDashboardDetail';
import DashboardChartDetail from '../components/dashboard/DashboardChartDetail';
import NumbercardDetail from '../components/dashboard/NumbercardDetail';
import DashboardViewer from '../components/dashboard/DashboardViewer';
import IntegrationList from '../components/integration/IntegrationList'
import IntegrationDetailsPage from '../components/integration/IntegrationDetailsPage'
import CreateIntegration from '../components/integration/CreateIntegration'

import MaterialRequestList from '../components/MaterialRequest/MaterialRequestList'
import CreateMaterialRequest from '../components/MaterialRequest/CreateMaterialRequest'
import DetailsMaterialRequest from '../components/MaterialRequest/DetailsMaterialRequest'
import StockReconciliationList from '../components/StockReconciliation/StockReconciliationList'
import CreateStockReconciliation from '../components/StockReconciliation/CreateStockReconciliation'
import StockReconciliationDetails from '../components/StockReconciliation/StockReconciliationDetails'

import CouponList from '../components/coupon/CouponList'
import CouponModal from '../components/coupon/CouponModal'
import CouponDetail from '../components/coupon/CouponDetail'

import PickListList from '../components/PickList/PickListList'
import CreatePickList from '../components/PickList/CreatePickList'
import PickListDetail from '../components/PickList/PickListDetail'


import RoleList from '../components/role/RoleList'
import CreateRole from '../components/role/CreateRole'
import RoleDetail from '../components/role/RoleDetail'
import StockSettings from '../components/Settings/StockSettings'
import LandedCostVoucherList from '../components/LandedCostVoucher/LandedCostVoucherList'
import CreateLandedCostVoucher from '../components/LandedCostVoucher/CreateLandedCostVoucher'
import DetailsLandedCostVoucher from '../components/LandedCostVoucher/DetailsLandedCostVoucher'

import BOMList from '../components/BOM/BOMList'
import CreateBOM from '../components/BOM/CreateBOM'
import BOMDetail from '../components/BOM/BOMDetail'
import UniversalCustomizeColumns from '../components/common/UniversalCustomizeColumns'
import GlobalCreateCustomizeForm from '../components/common/GlobalCreateCustomizeForm'
import { UniversalNotificationsPage } from '../components/notifications/UniversalNotificationCenter'
import ShippingRuleList from '../components/ShippingRule/ShippingRuleList'
import CreateShippingRule from '../components/ShippingRule/CreateShippingRule'
import ShippingRuleDetail from '../components/ShippingRule/ShippingRuleDetail'
import IncotermList from '../components/Incoterm/IncotermList'
import CreateIncoterm from '../components/Incoterm/CreateIncoterm'
import IncotermDetail from '../components/Incoterm/IncotermDetail'
import ClientScriptList from '../components/ClientScript/ClientScriptList'
import ClientScriptEditor from '../components/ClientScript/ClientScriptEditor'
import { DocTypeRoute, PermissionGuard } from '../components/PermissionGuard'
import { usePermissions } from '../hooks/usePermissions'

const ROUTE_DOCTYPE_RULES = [
  // Leads & Opportunities
  { pattern: /^\/drivers\/new(?:\/|$)/, doctype: "Driver", action: "create" },
  { pattern: /^\/drivers(?:\/|$)/, doctype: "Driver", action: "read" },
  { pattern: /^\/vehicles\/new(?:\/|$)/, doctype: "Vehicle", action: "create" },
  { pattern: /^\/vehicles(?:\/|$)/, doctype: "Vehicle", action: "read" },
  { pattern: /^\/delivery-trips\/new(?:\/|$)/, doctype: "DeliveryTrip", action: "create" },
  { pattern: /^\/delivery-trips(?:\/|$)/, doctype: "DeliveryTrip", action: "read" },
  { pattern: /^\/lead\/new(?:\/|$)/, doctype: "Lead", action: "create" },
  { pattern: /^\/(?:leadlist|lead)(?:\/|$)/, doctype: "Lead", action: "read" },
  { pattern: /^\/opportunities\/new(?:\/|$)/, doctype: "Opportunity", action: "create" },
  { pattern: /^\/opportunity(?:\/|$)/, doctype: "Opportunity", action: "read" },
  { pattern: /^\/opportunity-types\/new(?:\/|$)/, doctype: "OpportunityType", action: "create" },
  { pattern: /^\/opportunity-types(?:\/|$)/, doctype: "OpportunityType", action: "read" },
  { pattern: /^\/sales-stages\/(?:create|new)(?:\/|$)/, doctype: "SalesStage", action: "create" },
  { pattern: /^\/sales-stages(?:\/|$)/, doctype: "SalesStage", action: "read" },
  { pattern: /^\/estimations\/new(?:\/|$)/, doctype: "Estimation", action: "create" },
  { pattern: /^\/estimations(?:\/|$)/, doctype: "Estimation", action: "read" },

  // Inventory & Stock
  { pattern: /^\/items\/groups\/new(?:\/|$)/, doctype: "ItemGroup", action: "create" },
  { pattern: /^\/items\/groups(?:\/|$)/, doctype: "ItemGroup", action: "read" },
  { pattern: /^\/items\/new(?:\/|$)|^\/create-item(?:\/|$)/, doctype: "Item", action: "create" },
  { pattern: /^\/items(?:\/|$)/, doctype: "Item", action: "read" },
  { pattern: /^\/brands\/new(?:\/|$)/, doctype: "Brand", action: "create" },
  { pattern: /^\/brands(?:\/|$)/, doctype: "Brand", action: "read" },
  { pattern: /^\/item-attributes\/new(?:\/|$)/, doctype: "ItemAttribute", action: "create" },
  { pattern: /^\/item-attributes(?:\/|$)/, doctype: "ItemAttribute", action: "read" },
  { pattern: /^\/warehouses\/new(?:\/|$)/, doctype: "Warehouse", action: "create" },
  { pattern: /^\/warehouses(?:\/|$)/, doctype: "Warehouse", action: "read" },
  { pattern: /^\/(?:warehouse-types|app\/Dynamic\/warehousetype)(?:\/|$)/, doctype: "WarehouseType", action: "read" },
  { pattern: /^\/stock-entry-types\/new(?:\/|$)/, doctype: "StockEntryType", action: "create" },
  { pattern: /^\/stock-entry-types(?:\/|$)/, doctype: "StockEntryType", action: "read" },
  { pattern: /^\/batches\/new(?:\/|$)/, doctype: "Batch", action: "create" },
  { pattern: /^\/batches(?:\/|$)/, doctype: "Batch", action: "read" },
  { pattern: /^\/stock-entries\/new(?:\/|$)/, doctype: "StockEntry", action: "create" },
  { pattern: /^\/stock-entries\/edit(?:\/|$)/, doctype: "StockEntry", action: "write" },
  { pattern: /^\/stock-entries(?:\/|$)/, doctype: "StockEntry", action: "read" },
  { pattern: /^\/(?:stock-ledger|app\/stock-ledger)(?:\/|$)/, doctype: "StockLedgerEntry", action: "read" },
  { pattern: /^\/stock-reconciliation\/new(?:\/|$)/, doctype: "StockReconciliation", action: "create" },
  { pattern: /^\/stock-reconciliation\/edit(?:\/|$)/, doctype: "StockReconciliation", action: "write" },
  { pattern: /^\/stock-reconciliation(?:\/|$)/, doctype: "StockReconciliation", action: "read" },
  { pattern: /^\/bom(?:s)?\/new(?:\/|$)/, doctype: "BOM", action: "create" },
  { pattern: /^\/bom(?:s)?\/edit(?:\/|$)/, doctype: "BOM", action: "write" },
  { pattern: /^\/(?:bom(?:s)?|bill-of-materials)(?:\/|$)/, doctype: "BOM", action: "read" },
  { pattern: /^\/work-orders\/new(?:\/|$)/, doctype: "WorkOrder", action: "create" },
  { pattern: /^\/work-orders(?:\/|$)/, doctype: "WorkOrder", action: "read" },
  { pattern: /^\/subcontracting-orders\/new(?:\/|$)/, doctype: "SubcontractingOrder", action: "create" },
  { pattern: /^\/subcontracting-orders(?:\/|$)/, doctype: "SubcontractingOrder", action: "read" },
  { pattern: /^\/pick(?:-|_)?lists\/new(?:\/|$)/, doctype: "PickList", action: "create" },
  { pattern: /^\/pick(?:-|_)?lists\/edit(?:\/|$)/, doctype: "PickList", action: "write" },
  { pattern: /^\/pick(?:-|_)?lists(?:\/|$)/, doctype: "PickList", action: "read" },
  { pattern: /^\/landed-cost-vouchers\/new(?:\/|$)/, doctype: "LandedCostVoucher", action: "create" },
  { pattern: /^\/landed-cost-vouchers(?:\/|$)/, doctype: "LandedCostVoucher", action: "read" },
  { pattern: /^\/material-requests\/new(?:\/|$)/, doctype: "MaterialRequest", action: "create" },
  { pattern: /^\/material-requests(?:\/|$)/, doctype: "MaterialRequest", action: "read" },
  { pattern: /^\/uom\/new(?:\/|$)/, doctype: "UOM", action: "create" },
  { pattern: /^\/uom(?:\/|$)/, doctype: "UOM", action: "read" },

  // Accounting
  { pattern: /^\/payment-entries\/new(?:\/|$)/, doctype: "PaymentEntry", action: "create" },
  { pattern: /^\/payment-entries(?:\/|$)/, doctype: "PaymentEntry", action: "read" },
  { pattern: /^\/journal-entries\/new(?:\/|$)/, doctype: "JournalEntry", action: "create" },
  { pattern: /^\/journal-entries(?:\/|$)/, doctype: "JournalEntry", action: "read" },
  { pattern: /^\/journal-entry-templates\/new(?:\/|$)/, doctype: "JournalEntryTemplate", action: "create" },
  { pattern: /^\/journal-entry-templates(?:\/|$)/, doctype: "JournalEntryTemplate", action: "read" },
  { pattern: /^\/cost-centers\/new(?:\/|$)/, doctype: "CostCenter", action: "create" },
  { pattern: /^\/cost-centers(?:\/|$)/, doctype: "CostCenter", action: "read" },
  { pattern: /^\/banks\/new(?:\/|$)/, doctype: "Bank", action: "create" },
  { pattern: /^\/banks(?:\/|$)/, doctype: "Bank", action: "read" },
  { pattern: /^\/bank-accounts\/new(?:\/|$)/, doctype: "BankAccount", action: "create" },
  { pattern: /^\/bank-accounts(?:\/|$)/, doctype: "BankAccount", action: "read" },
  { pattern: /^\/bank-account-types\/new(?:\/|$)/, doctype: "BankAccountType", action: "create" },
  { pattern: /^\/bank-account-types(?:\/|$)/, doctype: "BankAccountType", action: "read" },
  { pattern: /^\/bank-account-subtypes\/new(?:\/|$)/, doctype: "BankAccountSubtype", action: "create" },
  { pattern: /^\/bank-account-subtypes(?:\/|$)/, doctype: "BankAccountSubtype", action: "read" },
  { pattern: /^\/(?:accounting\/gl-entry|app\/Dynamic\/gl-?entry)(?:\/|$)/, doctype: "GLEntry", action: "read" },
  { pattern: /^\/fiscal-year\/new(?:\/|$)/, doctype: "FiscalYear", action: "create" },
  { pattern: /^\/fiscal-year(?:\/|$)/, doctype: "FiscalYear", action: "read" },

  // Sales & Purchase
  { pattern: /^\/quotations\/new(?:\/|$)/, doctype: "Quotation", action: "create" },
  { pattern: /^\/quotations(?:\/|$)/, doctype: "Quotation", action: "read" },
  { pattern: /^\/sales-orders\/new(?:\/|$)/, doctype: "SalesOrder", action: "create" },
  { pattern: /^\/sales-orders(?:\/|$)/, doctype: "SalesOrder", action: "read" },
  { pattern: /^\/sales-invoices\/new(?:\/|$)/, doctype: "SalesInvoice", action: "create" },
  { pattern: /^\/sales-invoices(?:\/|$)/, doctype: "SalesInvoice", action: "read" },
  { pattern: /^\/delivery-notes\/new(?:\/|$)/, doctype: "DeliveryNote", action: "create" },
  { pattern: /^\/delivery-notes(?:\/|$)/, doctype: "DeliveryNote", action: "read" },
  { pattern: /^\/purchase-orders\/new(?:\/|$)/, doctype: "PurchaseOrder", action: "create" },
  { pattern: /^\/purchase-orders(?:\/|$)/, doctype: "PurchaseOrder", action: "read" },
  { pattern: /^\/purchase-invoices\/new(?:\/|$)/, doctype: "PurchaseInvoice", action: "create" },
  { pattern: /^\/purchase-invoices(?:\/|$)/, doctype: "PurchaseInvoice", action: "read" },
  { pattern: /^\/purchase-receipts\/new(?:\/|$)/, doctype: "PurchaseReceipt", action: "create" },
  { pattern: /^\/purchase-receipts(?:\/|$)/, doctype: "PurchaseReceipt", action: "read" },
  { pattern: /^\/sales-returns\/new(?:\/|$)/, doctype: "SalesReturn", action: "create" },
  { pattern: /^\/sales-returns(?:\/|$)/, doctype: "SalesReturn", action: "read" },
  { pattern: /^\/supplier-quotations\/new(?:\/|$)/, doctype: "SupplierQuotation", action: "create" },
  { pattern: /^\/supplier-quotations(?:\/|$)/, doctype: "SupplierQuotation", action: "read" },

  // Business & HR Masters
  { pattern: /^\/customers\/new(?:\/|$)|^\/create-customer(?:\/|$)/, doctype: "Customer", action: "create" },
  { pattern: /^\/customers(?:\/|$)/, doctype: "Customer", action: "read" },
  { pattern: /^\/customer-groups\/new(?:\/|$)/, doctype: "CustomerGroup", action: "create" },
  { pattern: /^\/customer-groups(?:\/|$)/, doctype: "CustomerGroup", action: "read" },
  { pattern: /^\/suppliers\/edit(?:\/|$)/, doctype: "Supplier", action: "write" },
  { pattern: /^\/create-supplier(?:\/|$)/, doctype: "Supplier", action: "create" },
  { pattern: /^\/(?:supplier-list|supplier-details)(?:\/|$)/, doctype: "Supplier", action: "read" },
  { pattern: /^\/create-supplier-group(?:\/|$)/, doctype: "SupplierGroup", action: "create" },
  { pattern: /^\/supplier-group-list(?:\/|$)/, doctype: "SupplierGroup", action: "read" },
  { pattern: /^\/addresses\/new(?:\/|$)/, doctype: "Address", action: "create" },
  { pattern: /^\/(?:address|addresses)(?:\/|$)/, doctype: "Address", action: "read" },
  { pattern: /^\/create-contact(?:\/|$)/, doctype: "Contact", action: "create" },
  { pattern: /^\/contact-list(?:\/|$)/, doctype: "Contact", action: "read" },
  { pattern: /^\/employee-create(?:\/|$)|^\/employees\/new(?:\/|$)/, doctype: "Employee", action: "create" },
  { pattern: /^\/(?:employee-list|employee-details|employees)(?:\/|$)/, doctype: "Employee", action: "read" },
  { pattern: /^\/departments\/new(?:\/|$)/, doctype: "Department", action: "create" },
  { pattern: /^\/departments(?:\/|$)/, doctype: "Department", action: "read" },
  { pattern: /^\/projects\/new(?:\/|$)|^\/create-project(?:\/|$)/, doctype: "Project", action: "create" },
  { pattern: /^\/projects(?:\/|$)/, doctype: "Project", action: "read" },
  { pattern: /^\/project-types\/new(?:\/|$)/, doctype: "ProjectType", action: "create" },
  { pattern: /^\/project-types(?:\/|$)/, doctype: "ProjectType", action: "read" },
  { pattern: /^\/project-templates\/new(?:\/|$)/, doctype: "ProjectTemplate", action: "create" },
  { pattern: /^\/project-templates(?:\/|$)/, doctype: "ProjectTemplate", action: "read" },
  { pattern: /^\/salesperson\/new(?:\/|$)/, doctype: "SalesPerson", action: "create" },
  { pattern: /^\/salesperson(?:\/|$)/, doctype: "SalesPerson", action: "read" },
  { pattern: /^\/territories\/new(?:\/|$)/, doctype: "Territory", action: "create" },
  { pattern: /^\/territories(?:\/|$)/, doctype: "Territory", action: "read" },
  { pattern: /^\/price-lists\/new(?:\/|$)/, doctype: "PriceList", action: "create" },
  { pattern: /^\/price-lists(?:\/|$)/, doctype: "PriceList", action: "read" },
  { pattern: /^\/create-tax-category(?:\/|$)/, doctype: "TaxCategory", action: "create" },
  { pattern: /^\/tax-categories(?:\/|$)/, doctype: "TaxCategory", action: "read" },
  { pattern: /^\/mode-of-payment(?:\/|$)/, doctype: "ModeOfPayment", action: "read" },
  { pattern: /^\/create-payment-terms(?:\/|$)/, doctype: "PaymentTerm", action: "create" },
  { pattern: /^\/payment-terms(?:\/|$)/, doctype: "PaymentTerm", action: "read" },
  { pattern: /^\/create-payment-terms-template(?:\/|$)/, doctype: "PaymentTermsTemplate", action: "create" },
  { pattern: /^\/payment-terms-templates(?:\/|$)/, doctype: "PaymentTermsTemplate", action: "read" },
  { pattern: /^\/sales-taxes-templates\/new(?:\/|$)/, doctype: "SalesTaxesTemplate", action: "create" },
  { pattern: /^\/sales-taxes-templates(?:\/|$)/, doctype: "SalesTaxesTemplate", action: "read" },
  { pattern: /^\/purchase-taxes-templates\/new(?:\/|$)/, doctype: "PurchaseTaxesTemplate", action: "create" },
  { pattern: /^\/purchase-taxes-templates(?:\/|$)/, doctype: "PurchaseTaxesTemplate", action: "read" },
  { pattern: /^\/terms\/new(?:\/|$)/, doctype: "TermsAndConditions", action: "create" },
  { pattern: /^\/terms(?:\/|$)/, doctype: "TermsAndConditions", action: "read" },
  { pattern: /^\/currencies\/new(?:\/|$)/, doctype: "Currency", action: "create" },
  { pattern: /^\/currencies(?:\/|$)/, doctype: "Currency", action: "read" },
  { pattern: /^\/create-exchange-rate(?:\/|$)/, doctype: "ExchangeRate", action: "create" },
  { pattern: /^\/exchange-rates(?:\/|$)/, doctype: "ExchangeRate", action: "read" },

  // System Masters
  { pattern: /^\/companies\/new(?:\/|$)/, doctype: "Company", action: "create" },
  { pattern: /^\/(?:companies|company)(?:\/|$)/, doctype: "Company", action: "read" },
  { pattern: /^\/coupons\/new(?:\/|$)/, doctype: "CouponCode", action: "create" },
  { pattern: /^\/coupons(?:\/|$)/, doctype: "CouponCode", action: "read" },
  { pattern: /^\/incoterms\/new(?:\/|$)/, doctype: "Incoterm", action: "create" },
  { pattern: /^\/incoterms\/edit(?:\/|$)/, doctype: "Incoterm", action: "write" },
  { pattern: /^\/incoterms(?:\/|$)/, doctype: "Incoterm", action: "read" },
  { pattern: /^\/(?:shipping-rules|shipping_rules)\/new(?:\/|$)/, doctype: "ShippingRule", action: "create" },
  { pattern: /^\/(?:shipping-rules|shipping_rules)\/edit(?:\/|$)/, doctype: "ShippingRule", action: "write" },
  { pattern: /^\/(?:shipping-rules|shipping_rules)(?:\/|$)/, doctype: "ShippingRule", action: "read" },
  { pattern: /^\/leave-block-lists\/new(?:\/|$)/, doctype: "LeaveBlockList", action: "create" },
  { pattern: /^\/leave-block-lists(?:\/|$)/, doctype: "LeaveBlockList", action: "read" },
  { pattern: /^\/countries(?:\/|$)/, doctype: "Country", action: "read" },
  { pattern: /^\/genders(?:\/|$)/, doctype: "Gender", action: "read" },
  { pattern: /^\/salutations(?:\/|$)/, doctype: "Salutation", action: "read" },
  { pattern: /^\/create-source(?:\/|$)/, doctype: "Source", action: "create" },
  { pattern: /^\/sources(?:\/|$)/, doctype: "Source", action: "read" },
  { pattern: /^\/market-segments\/new(?:\/|$)/, doctype: "MarketSegment", action: "create" },
  { pattern: /^\/market-segments(?:\/|$)/, doctype: "MarketSegment", action: "read" },
  { pattern: /^\/industries\/new(?:\/|$)/, doctype: "Industry", action: "create" },
  { pattern: /^\/industries(?:\/|$)/, doctype: "Industry", action: "read" },
  { pattern: /^\/campaigns\/new(?:\/|$)/, doctype: "Campaign", action: "create" },
  { pattern: /^\/campaigns(?:\/|$)/, doctype: "Campaign", action: "read" },
  { pattern: /^\/states\/new(?:\/|$)/, doctype: "State", action: "create" },
  { pattern: /^\/states(?:\/|$)/, doctype: "State", action: "read" },
  { pattern: /^\/user-groups\/new(?:\/|$)/, doctype: "UserGroup", action: "create" },
  { pattern: /^\/user-groups(?:\/|$)/, doctype: "UserGroup", action: "read" },
  { pattern: /^\/users\/create(?:\/|$)/, doctype: "User", action: "create", adminOnly: true },
  { pattern: /^\/users(?:\/|$)/, doctype: "User", action: "read" },
  { pattern: /^\/roles\/new(?:\/|$)/, doctype: "Role", action: "create", adminOnly: true },
  { pattern: /^\/roles\/permissions(?:\/|$)/, doctype: "RolePermission", action: "read", adminOnly: true },
  { pattern: /^\/roles(?:\/|$)/, doctype: "Role", action: "read", adminOnly: true },
  { pattern: /^\/settings\/role-permissions(?:\/|$)/, doctype: "RolePermission", action: "read", adminOnly: true },
  { pattern: /^\/settings\/permissions(?:\/|$)/, doctype: "RolePermission", action: "read", adminOnly: true },

  // Batch E Remaining Business DocTypes & Admin Settings
  { pattern: /^\/email-accounts\/new(?:\/|$)/, doctype: "EmailAccount", action: "create" },
  { pattern: /^\/email-accounts(?:\/|$)/, doctype: "EmailAccount", action: "read" },
  { pattern: /^\/email-domain\/new(?:\/|$)/, doctype: "EmailDomain", action: "create" },
  { pattern: /^\/email-domain(?:\/|$)/, doctype: "EmailDomain", action: "read" },
  { pattern: /^\/estimation-based-on\/new(?:\/|$)/, doctype: "EstimationBasedOn", action: "create" },
  { pattern: /^\/estimation-based-on(?:\/|$)/, doctype: "EstimationBasedOn", action: "read" },
  { pattern: /^\/tasks\/new(?:\/|$)/, doctype: "Task", action: "create" },
  { pattern: /^\/(?:tasks|app\/Dynamic\/tasks?)(?:\/|$)/, doctype: "Task", action: "read" },
  { pattern: /^\/accounts\/new(?:\/|$)/, doctype: "Account", action: "create" },
  { pattern: /^\/(?:accounts|chart-of-accounts)(?:\/|$)/, doctype: "Account", action: "read" },
  { pattern: /^\/pdc\/new(?:\/|$)/, doctype: "PDC", action: "create" },
  { pattern: /^\/pdc(?:\/|$)/, doctype: "PDC", action: "read" },
  { pattern: /^\/letter-head\/new(?:\/|$)/, doctype: "LetterHead", action: "create" },
  { pattern: /^\/letter-head\/edit(?:\/|$)/, doctype: "LetterHead", action: "write" },
  { pattern: /^\/(?:letter-head|app\/Dynamic\/letterhead)(?:\/|$)/, doctype: "LetterHead", action: "read" },
  { pattern: /^\/(?:files|app\/Dynamic\/file)(?:\/|$)/, doctype: "File", action: "read" },
  { pattern: /^\/print-format\/edit(?:\/|$)/, doctype: "PrintFormat", action: "write" },
  { pattern: /^\/print-format(?:\/|$)/, doctype: "PrintFormat", action: "create" },
  { pattern: /^\/print-format-list(?:\/|$)/, doctype: "PrintFormat", action: "read" },
  { pattern: /^\/tax-templates\/new(?:\/|$)/, doctype: "TaxTemplate", action: "create" },
  { pattern: /^\/(?:accounting\/payment-reconciliation|app\/Dynamic\/paymentreconciliationlog)(?:\/|$)/, doctype: "PaymentReconciliation", action: "read" },
  { pattern: /^\/reports\/new(?:\/|$)/, doctype: "Report", action: "create", adminOnly: true },
  { pattern: /^\/reports(?:\/|$)/, doctype: "Report", action: "read" },
  { pattern: /^\/stock-settings(?:\/|$)/, doctype: "StockSettings", action: "write", adminOnly: true },
  { pattern: /^\/system-settings(?:\/|$)/, doctype: "SystemSettings", action: "write", adminOnly: true },
  { pattern: /^\/data-import\/new(?:\/|$)/, doctype: "DataImport", action: "create" },
  { pattern: /^\/data-import(?:\/|$)/, doctype: "DataImport", action: "read" },
  { pattern: /^\/naming-series(?:\/|$)/, doctype: "NamingSeries", action: "write", adminOnly: true },
  { pattern: /^\/(?:app\/admin\/settings|admin\/settings)(?:\/|$)/, doctype: "SystemSettings", action: "write", adminOnly: true },
  { pattern: /^\/client(?:_|\s|%20|-)scripts(?:\/|$)/, doctype: "ClientScript", action: "read", adminOnly: true },
  { pattern: /^\/doctypes(?:\/|$)/, doctype: "DocType", action: "read", adminOnly: true },
  { pattern: /^\/(?:modules|create-module)(?:\/|$)/, doctype: "ModuleDef", action: "read", adminOnly: true },
  { pattern: /^\/(?:settings\/)?user-permissions\/new(?:\/|$)/, doctype: "UserPermission", action: "create" },
  { pattern: /^\/(?:settings\/)?user-permissions(?:\/|$)/, doctype: "UserPermission", action: "read" },
  { pattern: /^\/(?:settings\/)?employee-footprints(?:\/|$)/, doctype: "EmployeeFootprint", action: "read" },
];

function RoutePermissionGuard({ children }) {
  const location = useLocation();
  const path = location.pathname;
  const { userId } = usePermissions();

  // Preserve self-profile access (/users/:userId or /users/me) even without general User:read
  const userDetailMatch = path.match(/^\/users\/([^/]+)(?:\/|$)/);
  if (userDetailMatch && userDetailMatch[1] !== "create") {
    const targetParam = userDetailMatch[1];
    if (targetParam === "me" || (userId !== null && userId !== undefined && String(userId) === String(targetParam))) {
      return children;
    }
  }

  const matched = ROUTE_DOCTYPE_RULES.find(rule => rule.pattern.test(path));
  if (!matched) {
    return children;
  }

  return (
    <DocTypeRoute doctype={matched.doctype} action={matched.action} adminOnly={Boolean(matched.adminOnly)}>
      {children}
    </DocTypeRoute>
  );
}
// 1. Create a simple Layout wrapper for pages that NEED the Navbar
function CrmLayout() {
  const location = useLocation();
  const path = location.pathname;

  // Call useDoctypes so it fetches and sets aliases on startup
  useDoctypes();

  // Authentication Check: Redirect to login if no token is found in localStorage
  const token = localStorage.getItem("access_token") || localStorage.getItem("token");
  if (!token) {
    return <Navigate to="/" replace state={{ from: location }} />;
  }

  const pathParts = path.split('/').filter(Boolean);

  // A list page typically has only 1 path segment (e.g. /customers, /sales-orders)
  // Multi-segment list pages that should SHOW sidebar:
  const isMultiSegmentList =
    path === '/items/groups' ||
    path === '/uom/conversions' ||
    (pathParts[0] === 'app' && pathParts.length === 3); // dynamic list pages like /app/sales/sales-order

  // Specific 1-segment paths that are NOT lists and should HIDE sidebar:
  const hideSidebarExplicitly =
    path === '/system-settings' ||
    path === '/item-details' ||
    path === '/item-table-details' ||
    path === '/employee-create' ||
    path.startsWith('/print') ||
    path.startsWith('/create-');

  // We hide the sidebar if the path has more than 1 segment (unless it's a known multi-segment list).
  // Also hide if explicitly marked above.
  const isFormOrDetail = (pathParts.length > 1 && !isMultiSegmentList) || hideSidebarExplicitly;

  const showSidebar = !isFormOrDetail;

  if (showSidebar) {
    return (
      <TrialBlocker>
        <div className="crm-layout-root" style={{ display: 'flex', flexDirection: 'column', height: '100vh', overflow: 'hidden' }}>
          <Navbar />
          <div className="crm-layout-body" style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
            <Sidebar />
            <div className="crm-layout-content" style={{ flex: 1, overflowX: 'hidden', overflowY: 'auto', backgroundColor: '#f9fafb' }}>
              <RoutePermissionGuard>
                <Outlet />
              </RoutePermissionGuard>
              <UniversalCustomizeColumns />
            </div>
          </div>
        </div>
      </TrialBlocker>
    );
  }

  const isLeadDetail = path.startsWith('/lead/') && path !== '/lead/new';

  return (
    <TrialBlocker>
      <div className="crm-layout-root" style={{ display: 'flex', flexDirection: 'column', height: '100vh', overflow: 'hidden' }}>
        <Navbar />
        <div className="crm-layout-content" style={{
          flex: 1,
          overflowX: 'hidden',
          overflowY: isLeadDetail ? 'hidden' : 'auto',
          backgroundColor: '#f9fafb',
          height: 'calc(100vh - 64px)'
        }}>
          <RoutePermissionGuard>
            <Outlet />
          </RoutePermissionGuard>
          <GlobalCreateCustomizeForm routeRules={ROUTE_DOCTYPE_RULES} />
        </div>
      </div>
    </TrialBlocker>
  );
}

const resolveReturnDestination = (location, defaultPath = null) => {
  return location.state?.returnTo ||
    location.state?.returnUrl ||
    location.state?.itemReturnUrl ||
    sessionStorage.getItem('itemModalReturnPath') ||
    sessionStorage.getItem('itemReturnUrl') ||
    (sessionStorage.getItem('navigatingFromItemModal') === 'true' ? '/items' : null) ||
    defaultPath;
};

function PriceListRouteWrapper() {
  const navigate = useNavigate();
  const location = useLocation();
  const handleClose = () => {
    const returnTo = resolveReturnDestination(location);
    if (returnTo) {
      navigate(returnTo, { state: { ...location.state, returnTo, returnUrl: returnTo }, replace: true });
    } else if (window.history.length > 1) {
      window.history.back();
    } else {
      navigate('/price-lists');
    }
  };
  const handleSubmit = (data) => {
    if (data && (data.price_list_name || data.name)) {
      sessionStorage.setItem('newlyCreatedPriceList', data.price_list_name || data.name);
    }
    handleClose();
  };
  return <PriceListModal isOpen={true} onClose={handleClose} onSubmit={handleSubmit} />;
}

function TaxCategoryRouteWrapper() {
  const navigate = useNavigate();
  const location = useLocation();
  const handleClose = () => {
    const returnTo = resolveReturnDestination(location);
    if (returnTo) {
      navigate(returnTo, { state: { ...location.state, returnTo, returnUrl: returnTo }, replace: true });
    } else if (window.history.length > 1) {
      window.history.back();
    } else {
      navigate('/tax-categories');
    }
  };
  const handleSubmit = (data) => {
    if (data && (data.title || data.name)) {
      sessionStorage.setItem('newlyCreatedTaxCategory', data.title || data.name);
    }
    handleClose();
  };
  return <TaxCategoryModal isOpen={true} onClose={handleClose} onSubmit={handleSubmit} />;
}

function ItemGroupCreateRouteWrapper() {
  const navigate = useNavigate();
  const location = useLocation();
  const hasClosedRef = useRef(false);
  const handleClose = () => {
    if (hasClosedRef.current) return;
    hasClosedRef.current = true;
    const returnTo = resolveReturnDestination(location);
    if (returnTo && returnTo !== location.pathname) {
      navigate(returnTo, { state: { ...location.state, returnTo, returnUrl: returnTo }, replace: true });
    } else if (window.history.length > 1) {
      window.history.back();
    } else {
      navigate('/items/groups');
    }
  };
  const handleSuccess = (newGroup) => {
    if (newGroup) {
      sessionStorage.setItem('newlyCreatedItemGroup', JSON.stringify(newGroup));
    }
  };
  return <ItemGroupCreate isOpen={true} onClose={handleClose} onSuccess={handleSuccess} />;
}

const UOMModalWrapper = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const handleClose = () => {
    const returnTo = resolveReturnDestination(location);
    if (returnTo) {
      navigate(returnTo, { state: { ...location.state, returnTo, returnUrl: returnTo }, replace: true });
    } else if (window.history.length > 1) {
      window.history.back();
    } else {
      navigate('/uom');
    }
  };
  const handleSuccess = (newUom) => {
    const serialized = typeof newUom === 'string'
      ? newUom
      : (newUom && (newUom.id || newUom.uom_name || newUom.name))
        ? JSON.stringify(newUom)
        : null;
    if (serialized) {
      sessionStorage.setItem('newlyCreatedUom', serialized);
      sessionStorage.setItem('newlyCreatedUOM', serialized);
    }
    handleClose();
  };
  return <UOMModal isOpen={true} onClose={handleClose} onSuccess={handleSuccess} />;
};

function WarehouseRouteWrapper() {
  const navigate = useNavigate();
  const location = useLocation();
  const handleClose = () => {
    const returnTo = resolveReturnDestination(location);
    if (returnTo) {
      navigate(returnTo, { state: { ...location.state, returnTo, returnUrl: returnTo }, replace: true });
    } else if (window.history.length > 1) {
      window.history.back();
    } else {
      navigate('/warehouses');
    }
  };
  const handleSubmit = (data) => {
    if (data && (data.warehouse_name || data.name)) {
      sessionStorage.setItem('newlyCreatedWarehouse', data.warehouse_name || data.name);
    }
    handleClose();
  };
  return <WarehouseModal isOpen={true} onClose={handleClose} onSubmit={handleSubmit} />;
}

function CompanyCreateRouteWrapper() {
  const navigate = useNavigate();
  const location = useLocation();
  const handleClose = () => {
    const returnTo = resolveReturnDestination(location);
    if (returnTo) {
      navigate(returnTo, { state: { ...location.state, returnTo, returnUrl: returnTo }, replace: true });
    } else if (window.history.length > 1) {
      window.history.back();
    } else {
      navigate('/companies');
    }
  };
  const handleSubmit = (data) => {
    if (data && (data.company_name || data.name)) {
      sessionStorage.setItem('newlyCreatedCompany', data.company_name || data.name);
    }
    handleClose();
  };
  return <CompanyCreateModal isOpen={true} onClose={handleClose} onSubmit={handleSubmit} />;
}

function AccountModalPageWrapper() {
  const navigate = useNavigate();
  const location = useLocation();
  const token = localStorage.getItem('access_token') || localStorage.getItem('token');
  if (!token) return <Navigate to="/" replace />;
  const handleClose = () => {
    const returnTo = resolveReturnDestination(location);
    if (returnTo) {
      navigate(returnTo, { state: { ...location.state, returnTo, returnUrl: returnTo }, replace: true });
    } else {
      navigate('/accounts');
    }
  };
  const handleSubmit = (data) => {
    const accName = data?.account_name || data?.name;
    if (accName) {
      sessionStorage.setItem('newlyCreatedAccount', accName);
    }
    handleClose();
  };
  return <AccountModal isOpen={true} onClose={handleClose} onSubmit={handleSubmit} onSuccess={handleSubmit} asPage={true} />;
}

function CustomerRouteWrapper() {
  const navigate = useNavigate();
  const location = useLocation();
  const handleClose = () => {
    const returnTo = resolveReturnDestination(location);
    if (returnTo) {
      navigate(returnTo, { state: { ...location.state, returnTo, returnUrl: returnTo }, replace: true });
    } else {
      navigate('/customers', { replace: true });
    }
  };
  const handleSuccess = (data) => {
    const name = data?.customer_name || data?.name;
    if (name) {
      sessionStorage.setItem('newlyCreatedCustomer', name);
    }
    const returnTo = resolveReturnDestination(location);
    if (returnTo && returnTo !== '/customers') {
      navigate(returnTo, { state: { ...location.state, newCustomer: name, newCustomerId: data?.id }, replace: true });
    } else if (data?.id) {
      navigate(`/customers/${data.id}`, { replace: true });
    } else {
      navigate('/customers', { replace: true });
    }
  };
  return <CustomerModal isOpen={true} isPage={true} onClose={handleClose} onSuccess={handleSuccess} />;
}

function CustomerGroupRouteWrapper() {
  const navigate = useNavigate();
  const location = useLocation();
  const handleClose = () => {
    const returnTo = resolveReturnDestination(location);
    if (returnTo) {
      navigate(returnTo, { state: { ...location.state, returnTo, returnUrl: returnTo }, replace: true });
    } else if (window.history.length > 1) {
      window.history.back();
    } else {
      navigate('/customer-groups');
    }
  };
  const handleSubmit = (data) => {
    const name = data?.group_name || data?.name;
    if (name) {
      sessionStorage.setItem('newlyCreatedCustomerGroup', name);
    }
    handleClose();
  };
  return <CustomerGroupModal isOpen={true} onClose={handleClose} onSubmit={handleSubmit} />;
}

function ItemAttributeRouteWrapper() {
  const navigate = useNavigate();
  const location = useLocation();
  const handleClose = () => {
    const returnTo = resolveReturnDestination(location);
    if (returnTo) {
      navigate(returnTo, { state: { ...location.state, returnTo, returnUrl: returnTo }, replace: true });
    } else if (window.history.length > 1) {
      window.history.back();
    } else {
      navigate('/item-attributes');
    }
  };
  const handleSuccess = (data) => {
    const name = data?.attribute_name || data?.name;
    if (name) {
      sessionStorage.setItem('newlyCreatedItemAttribute', name);
    }
    handleClose();
  };
  return <ItemAttributeModal isOpen={true} onClose={handleClose} onSuccess={handleSuccess} />;
}
function isTokenValid(token) {
  if (!token) return false;
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return false;
    const payload = JSON.parse(atob(parts[1]));
    if (payload.exp && payload.exp * 1000 < Date.now()) {
      return false;
    }
    return true;
  } catch (e) {
    return false;
  }
}

function UserRouter() {
  const location = useLocation();
  const navigate = useNavigate();

  const rawToken = localStorage.getItem('token') || localStorage.getItem('access_token');
  const validToken = isTokenValid(rawToken);

  // If token exists in storage but is invalid or expired, clean it up
  if (rawToken && !validToken) {
    localStorage.removeItem('token');
    localStorage.removeItem('access_token');
  }

  const token = validToken ? rawToken : null;

  return (
    <Routes>
      {/* ========================================================= */}
      {/* PUBLIC AUTH ROUTES (No Navbar)                            */}
      {/* ========================================================= */}
      <Route path='/' element={token ? <Navigate to="/dashboard" replace /> : <LoginPage />} />
      <Route path='/login' element={token ? <Navigate to="/dashboard" replace /> : <LoginPage />} />
      <Route path='/sso/callback' element={<SsoCallback />} />
      <Route path='/sso' element={<SsoCallback />} />
      <Route path='/signup' element={<EmailLogin />} />
      <Route path='/onboarding' element={<Onboarding />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password" element={<ResetPassword />} />
      <Route path='/docs' element={<UserDocumentation />} />

      {/* ========================================================= */}
      {/* PROTECTED CRM ROUTES (All share the Navbar automatically) */}
      {/* ========================================================= */}
      <Route element={<CrmLayout />}>
        {/* Shipping Rule Routes */}
        <Route path="/shipping-rules" element={<ShippingRuleList />} />
        <Route path="/shipping-rules/new" element={<CreateShippingRule />} />
        <Route path="/shipping-rules/edit/:id" element={<CreateShippingRule />} />
        <Route path="/shipping-rules/:id" element={<ShippingRuleDetail />} />
        <Route path="/shipping_rules" element={<ShippingRuleList />} />
        <Route path="/shipping_rules/new" element={<CreateShippingRule />} />
        <Route path="/shipping_rules/edit/:id" element={<CreateShippingRule />} />
        <Route path="/shipping_rules/:id" element={<ShippingRuleDetail />} />

        {/* Incoterm Routes */}
        <Route path="/incoterms" element={<IncotermList />} />
        <Route path="/incoterms/new" element={<CreateIncoterm />} />
        <Route path="/incoterms/edit/:id" element={<CreateIncoterm />} />
        <Route path="/incoterms/:id" element={<IncotermDetail />} />

        <Route path='/notifications' element={<UniversalNotificationsPage />} />
        <Route path='/reminders' element={<UniversalNotificationsPage defaultTab="reminders" />} />
        <Route path='/dashboard' element={<DashboardPage />} />
        <Route path='/docs' element={<UserDocumentation />} />
        <Route path='/calendar' element={<CalendarPage />} />
        <Route path='/data-import' element={<ListDataImport />} />
        <Route path='/data-import/new' element={<CreateDataImport />} />
        <Route path='/data-import/:id' element={<DetailDataImport />} />
        <Route path='/leadlist' element={<LeadListPage />} />
        <Route path='/ai-calls' element={<AiVoiceCallPage />} />
        <Route path='/lead/new' element={<CreateLeadPage />} />
        <Route path='/lead/:id' element={<LeadScreen />} />
        <Route path="/opportunities/new" element={<CreateOpportunityPage />} />
        <Route path="/opportunity" element={<OpportunitiesListScreen />} />
        <Route path="/opportunity/:id" element={<DetailOpportunityPage />} />
        <Route path="/stock-entries" element={<StockEntryList />} />
        <Route path="/stock-entries/new" element={<CreateStockEntry />} />
        <Route path="/stock-entries/edit/:id" element={<CreateStockEntry />} />
        <Route path="/stock-entries/:id" element={<StockEntryDetails />} />

        <Route path="/stock-ledger" element={<ListStockLedger />} />
        <Route path="/app/stock-ledger/:id" element={<DetailStockLedger />} />
        <Route path="/stock-ledger/:id" element={<DetailStockLedger />} />
        <Route path="/work-orders" element={<WorkOrderList />} />
        <Route path="/work-orders/new" element={<WorkOrderForm />} />
        <Route path="/work-orders/:id" element={<WorkOrderForm />} />
        <Route path="/subcontracting-orders" element={<SubcontractingOrderList />} />
        <Route path="/subcontracting-orders/new" element={<SubcontractingOrderForm />} />
        <Route path="/subcontracting-orders/:id" element={<SubcontractingOrderForm />} />
        <Route path="/stock-entry-types" element={<StockEntryTypeList />} />
        <Route path="/stock-entry-types/new" element={<StockEntryTypeForm />} />
        <Route path="/stock-entry-types/:id" element={<StockEntryTypeForm />} />
        <Route path="/batches" element={<BatchList />} />
        <Route path="/batches/new" element={<BatchForm />} />
        <Route path="/batches/:id" element={<BatchForm />} />

        <Route path="/companies/new" element={<CompanyCreateRouteWrapper />} />
        <Route path="/users" element={<UserListScreen currentModule="users" />} />
        <Route path="/users/:userId" element={<UserDetailPage />} />

        {/* Role DocType Routes */}
        <Route path="/roles" element={<RoleList />} />
        <Route path="/roles/permissions" element={<RolePermissionsManager />} />
        <Route path="/roles/new" element={<CreateRole />} />
        <Route path="/roles/:id" element={<RoleDetail />} />
        <Route path="/salutations/:id" element={<SalutationDetailPage />} />
        <Route path="/salutations" element={<SalutationListPage />} />
        <Route path="/sources" element={<SourceListPage />} />
        <Route path="/sources/:id" element={<SourceDetailsPage />} />
        <Route path="/companies" element={<CompanyCreationList />} />
        <Route path="/company/:id" element={<CompanyCreationDetails />} />
        <Route path="/countries" element={<CountryList />} />
        <Route path="/countries/:id" element={<CountryDetailsPage />} />
        <Route path="/genders" element={<GenderListPage />} />
        <Route path="/genders/:id" element={<GenderDetailPage />} />
        <Route path="/currencies" element={<CurrencyList />} />
        <Route path="/currencies/:id" element={<CurrencyDetailsPage />} />
        <Route path="/territories" element={<TerritoryListPage />} />
        <Route path="/territories/:id" element={<TerritoryDetailPage />} />
        <Route path="/regions" element={<RegionListPage />} />
        <Route path="/regions/new" element={<NewRegionPage />} />
        <Route path="/regions/:id" element={<RegionDetailPage />} />
        <Route path="/administrative-divisions" element={<AdministrativeDivisionListPage />} />
        <Route path="/administrative-divisions/new" element={<NewAdministrativeDivisionPage />} />
        <Route path="/administrative-divisions/:id" element={<AdministrativeDivisionDetailPage />} />
        <Route path="/market-segments" element={<MarketSegmentListPage />} />
        <Route path="/market-segments/:id" element={<MarketSegmentDetailPage />} />
        <Route path="/industries" element={<IndustryList />} />
        <Route path="/industries/:id" element={<IndustryDetails />} />
        <Route path="/campaigns/new" element={<CampaignModal />} />
        <Route path="/campaigns" element={<CampaignList />} />
        <Route path="/campaigns/:id" element={<CampaignDetails />} />
        <Route path="/states" element={<StatesList />} />
        <Route path="/states/:id" element={<StateDetailsPage />} />
        <Route path="/opportunity-types" element={<OpportunityTypeListScreen />} />
        <Route path="/opportunity-types/:id" element={<OpportunityTypeDetailPage />} />
        <Route path="/sales-stages/new" element={<SalesStageModal isOpen={true} close={() => window.history.back()} />} />
        <Route path="/sales-stages/create" element={<SalesStageModal isOpen={true} close={() => window.history.back()} />} />
        <Route path="/sales-stages/:id" element={<SalesStageDetailScreen />} />
        <Route path="/sales-stages" element={<SalesStageListScreen />} />
        <Route path="/customers" element={<CustomerListScreen />} />
        <Route path="/customers/:id" element={<CustomerDetailScreen />} />
        <Route path="/customer-groups" element={<CustomerGroupList />} />
        <Route path="/customer-groups/:id" element={<CustomerGroupDetail />} />
        <Route path="/price-lists" element={<PriceListList />} />
        <Route path="/price-lists/:id" element={<PriceListDetail />} />
        <Route path="/price-lists/new" element={<PriceListRouteWrapper />} />
        <Route path="/tax-categories" element={<TaxCategoryList />} />
        <Route path="/tax-categories/:id" element={<TaxCategoryDetail />} />
        <Route path="/mode-of-payment" element={<ModeOfPaymentList />} />
        <Route path="/mode-of-payment/:id" element={<ModeOfPaymentDetails />} />
        <Route path="/payment-terms" element={<PaymentTermList />} />
        <Route path="/payment-terms/:id" element={<PaymentTermDetail />} />
        <Route path="/payment-terms-templates" element={<PaymentTermsTemplateList />} />
        <Route path="/payment-terms-templates/:id" element={<PaymentTermsTemplateDetail />} />
        <Route path="/address" element={<AddressList />} />
        <Route path="/address/:id" element={<AddressDetail />} />
        <Route path="/accounts" element={<AccountList />} />
        <Route path="/accounts/new" element={<AccountModalPageWrapper />} />
        <Route path="/accounts/:id" element={<AccountDetail />} />
        <Route path="/email-accounts" element={<ListEmail />} />
        <Route path="/email-accounts/new" element={<CreateEmail />} />
        <Route path="/email-accounts/:id" element={<DetailEmailPage />} />
        <Route path="/email-domain" element={<ListEmailDomain />} />
        <Route path="/email-domain/new" element={<CreateEmailDomain />} />
        <Route path="/email-domain/:id" element={<DetailEmailDomain />} />
        <Route path="/journal-entries" element={<ListJournalEntry />} />
        <Route path="/journal-entries/new" element={<CreateJournalEntry />} />
        <Route path="/journal-entries/:id" element={<DetailsJournalEntry />} />

        <Route path="/journal-entry-templates" element={<ListJournalEntryTemplate />} />
        <Route path="/journal-entry-templates/new" element={<CreateJournalEntryTemplate />} />
        <Route path="/journal-entry-templates/:id" element={<DetailsJournalEntryTemplate />} />
        <Route path="/warehouses" element={<WarehouseList />} />
        <Route path="/warehouses/new" element={<WarehouseRouteWrapper />} />
        <Route path="/warehouses/:id" element={<WarehouseDetail />} />
        <Route path='/contact-list' element={<ContactList />} />
        <Route path="/warehouse-types" element={<WarehouseTypeList />} />
        <Route path="/warehouse-types/:id" element={<WarehouseTypeDetail />} />
        <Route path="/app/Dynamic/warehousetype" element={<WarehouseTypeList />} />
        <Route path='/create-contact' element={<CreateContact />} />
        <Route path="/items/groups" element={<ItemGroupList />} />
        <Route path="/items/groups/new" element={<ItemGroupCreateRouteWrapper />} />
        <Route path="/items/groups/:id" element={<ItemGroupDetail />} />
        <Route path="/items" element={<ItemList />} />
        <Route path="/items/:item_code" element={<ItemDetail />} />
        <Route path="/quotations/new" element={<CreateQuotation />} />
        <Route path="/quotations" element={<QuotationList />} />
        <Route path="/quotations/:id" element={<QuotationDetail />} />
        <Route path="/uom" element={<UOMList />} />
        <Route path="/uom/new" element={<UOMModalWrapper />} />
        <Route path="/uom/:id" element={<UOMDetail />} />
        <Route path="/uom/conversions" element={<UOMConversion />} />
        <Route path="/uom/items/:itemId" element={<ItemUOMConversion />} />
        <Route path='/create-supplier' element={<SupplierPage />} />
        <Route path='/suppliers/edit/:id' element={<SupplierPage />} />
        <Route path="/addresses/new" element={<AddressModal isOpen={true} onClose={() => window.history.back()} />} />
        <Route path="/supplier-list" element={<SupplierList />} />
        <Route path="/create-supplier-group" element={<SupplierGroup />} />
        <Route path="/supplier-details/:id" element={<SupplierDeatails />} />
        <Route path="/naming-series" element={<NamingSeries />} />
        <Route path="/supplier-group-list" element={<SupplierGroupList />} />
        <Route path="/supplier-group-list/:id" element={<SupplierGroupDetailsPage />} />
        <Route path="/addresses" element={<AddressList />} />
        <Route path="/addresses/:id" element={<AddressDetail />} />
        <Route path="/contact-list/:id" element={<ContactDetailsPage />} />
        <Route path="/users/create" element={<CreateUserModal isOpen={true} close={() => window.history.back()} />} />
        <Route path="/create-source" element={<NewSourcePage isOpen={true} close={() => window.history.back()} />} />
        <Route path="/currencies/new" element={<CurrencyCreateForm isOpen={true} close={() => window.history.back()} />} />
        <Route path="/territories/new" element={<NewTerritoryPage isOpen={true} close={() => window.history.back()} />} />
        <Route path="/market-segments/new" element={<NewMarketSegmentPage isOpen={true} close={() => window.history.back()} />} />
        <Route path="/industries/new" element={<IndustryModal isOpen={true} close={() => window.history.back()} />} />
        <Route path="/states/new" element={<StateCreatePage isOpen={true} close={() => window.history.back()} />} />
        <Route path="/opportunity-types/new" element={<OpportunityTypeModal isOpen={true} onClose={() => window.history.back()} />} />
        <Route path="/accounts/new" element={<AccountModalPageWrapper />} />
        <Route path="/addresses/new" element={<AddressModal isOpen={true} onClose={() => window.history.back()} />} />
        <Route path="/items/new" element={<ItemModal isOpen={true} onClose={() => {
          const returnUrl = sessionStorage.getItem('itemTableReturnUrl') || sessionStorage.getItem('itemReturnUrl') || sessionStorage.getItem('returnUrl');
          if (returnUrl) {
            sessionStorage.removeItem('itemTableReturnUrl');
            sessionStorage.removeItem('itemReturnUrl');
            sessionStorage.removeItem('returnUrl');
            navigate(returnUrl);
          } else if (window.history.length > 1) {
            window.history.back();
          } else {
            navigate('/items');
          }
        }} onSubmit={(createdItem) => {
          const itemObj = createdItem?.data || createdItem;
          const returnUrl = sessionStorage.getItem('itemTableReturnUrl') || sessionStorage.getItem('itemReturnUrl') || sessionStorage.getItem('returnUrl');
          if (itemObj) {
            sessionStorage.setItem('itemTableCreatedItem', JSON.stringify(itemObj));
            if (itemObj.item_code || itemObj.name) {
              sessionStorage.setItem('newlyCreatedItemCode', itemObj.item_code || itemObj.name);
            }
          }
          if (returnUrl) {
            sessionStorage.removeItem('itemTableReturnUrl');
            sessionStorage.removeItem('itemReturnUrl');
            sessionStorage.removeItem('returnUrl');
            navigate(returnUrl, { replace: true });
          } else {
            navigate('/items');
          }
        }} />} />
        <Route path="/customers/new" element={<CustomerRouteWrapper />} />
        <Route path="/customer-groups/new" element={<CustomerGroupRouteWrapper />} />
        <Route path="/item-attributes/new" element={<ItemAttributeRouteWrapper />} />
        <Route path="/quotations/new" element={<CreateQuotation isOpen={true} onClose={() => window.history.back()} />} />
        <Route path="/item-attributes" element={<ItemAttributeList />} />
        <Route path="/item-attributes/:id" element={<ItemAttributeDetail />} />
        <Route path="/cost-centers" element={<CostCenterList />} />
        <Route path="/cost-centers/:id" element={<CostCenterDetail />} />
        <Route path="/cost-centers/new" element={<CostCenterForm />} />
        <Route path="/sales-orders/new" element={<CreateSalesOrder />} />
        <Route path="/sales-orders" element={<ListSalesOrder />} />
        <Route path="/sales-orders/:id" element={<DetailsSalesOrder />} />

        {/* Purchase Order Routes */}
        <Route path="/purchase-orders/new" element={<CreatePurchaseOrder />} />
        <Route path="/purchase-orders" element={<ListPurchaseOrder />} />
        <Route path="/purchase-orders/:id" element={<DetailPurchaseOrder />} />

        <Route path="/purchase-receipts/new" element={<CreatePurchaseReceipt />} />
        <Route path="/purchase-receipts" element={<ListPurchaseReceipt />} />
        <Route path="/purchase-receipts/:id" element={<DetailsPurchaseReceipt />} />

        {/* Purchase Invoice Routes */}
        <Route path="/purchase-invoices/new" element={<CreatePurchaseInvoice />} />
        <Route path="/purchase-invoices" element={<PurchaseInvoiceList />} />
        <Route path="/purchase-invoices/:id" element={<PurchaseInvoiceDetail />} />

        {/* Sales Person Routes */}
        <Route path="/salesperson" element={<SalesPersonList />} />
        <Route path="/salesperson/new" element={<SalesPersonForm />} />
        <Route path="/salesperson/:id" element={<SalesPersonDetail />} />
        <Route path="/create-customer" element={<CustomerRouteWrapper />} />
        <Route path="/create-tax-category" element={<TaxCategoryRouteWrapper />} />
        <Route path="/create-item" element={<ItemModal />} />
        <Route path="/create-project" element={<CreateProject />} />
        <Route path="/projects/dashboard" element={<ProjectDashboard />} />
        <Route path="/activity-logs" element={<EmployeeActivityLog />} />
        <Route path="/app/Dynamic/activitylog" element={<EmployeeActivityLog />} />
        <Route path="/app/Dynamic/activity-log" element={<EmployeeActivityLog />} />
        <Route path="/projects/new" element={<CreateProject />} />
        <Route path="/projects" element={<ListProject />} />
        <Route path="/projects/:id" element={<DetailProject />} />
        <Route path='/create-payment-terms' element={<PaymentTermModal isOpen={true} onClose={() => window.history.back()} />} />
        <Route path='/create-payment-terms-template' element={<PaymentTermsTemplateModal isOpen={true} onClose={() => window.history.back()} />} />
        <Route path="/project-templates/new" element={<CreateProjectTemplate />} />
        <Route path="/project-templates" element={<ListProjectTemplate />} />
        <Route path="/project-templates/:id" element={<DetailProjectTemplate />} />
        <Route path="/tasks/new" element={<CreateTask />} />
        <Route path="/tasks" element={<ListTask />} />
        <Route path="/app/Dynamic/task" element={<ListTask />} />
        <Route path="/app/Dynamic/tasks" element={<ListTask />} />
        <Route path="/tasks/:id" element={<DetailTask />} />
        <Route path="/terms/new" element={<CreateTerms />} />
        <Route path="/terms" element={<ListTerms />} />
        <Route path="/terms/:id" element={<DetailTerms />} />
        <Route path="/sales-taxes-templates" element={<ListSalesTaxesTemplate />} />
        <Route path="/sales-taxes-templates/new" element={<CreateSalesTaxesTemplate />} />
        <Route path="/sales-taxes-templates/:id" element={<DetailSalesTaxesTemplate />} />
        <Route path="/tax-templates/new" element={<TaxTemplateModal isOpen={true} isPage={true} />} />


        <Route path="/print/:doctype/:id" element={<UniversalPrintView />} />
        <Route path="/print-format" element={<PrintFormatSetup />} />
        <Route path="/print-format-list" element={<PrintFormatList />} />
        <Route path="/print-format/edit/:id" element={<PrintFormatEdit />} />
        <Route path="/letter-head" element={<LetterHeadList />} />
        <Route path="/app/Dynamic/letterhead" element={<LetterHeadList />} />
        <Route path="/letter-head/new" element={<LetterHeadForm />} />
        <Route path="/letter-head/edit/:id" element={<LetterHeadForm />} />
        <Route path="/files" element={<FileList />} />
        <Route path="/app/Dynamic/file" element={<FileList />} />

        {/* Project Type Routes */}
        <Route path="/project-types/new" element={<CreateProjectType />} />
        <Route path="/project-types" element={<ListProjectType />} />
        <Route path="/project-types/:id" element={<DetailProjectType />} />

        {/* Department Routes */}
        <Route path="/departments/new" element={<CreateDepartment />} />
        <Route path="/departments" element={<ListDepartment />} />
        <Route path="/departments/:id" element={<DetailDepartment />} />


        {/* Leave Block List Routes */}
        <Route path="/leave-block-lists/new" element={<CreateLeaveBlockList />} />
        <Route path="/leave-block-lists" element={<ListLeaveBlockList />} />
        <Route path="/leave-block-lists/:id" element={<DetailLeaveBlockList />} />

        <Route path="/item-details" element={<ItemTable />} />
        <Route path="/item-table-details" element={<ItemTableModal />} />

        <Route path="/salesperson/new" element={<SalesPersonForm />} />
        <Route path="/salesperson/:id" element={<SalesPersonDetail />} />
        <Route path="/salesperson" element={<SalesPersonList />} />
        <Route path="/fiscal-year/new" element={<FiscalYearForm />} />
        <Route path="/fiscal-year/:id" element={<DetailFiscalYear />} />
        <Route path="/fiscal-year" element={<FiscalYearList />} />
        <Route path="/system-settings" element={<SystemSettings />} />

        <Route path="/sales-invoices/new" element={<CreateSalesInvoice />} />
        <Route path="/sales-invoices" element={<ListSalesInvoice />} />
        <Route path="/sales-invoices/:id" element={<DetailsSalesInvoice />} />

        <Route path="/delivery-notes" element={<ListDeliveryNote />} />
        <Route path="/delivery-notes/new" element={<CreateDeliveryNote />} />

        <Route path="/delivery-notes/:id" element={<DetailsDeliveryNote />} />


        <Route path="/payment-entries" element={<ListPaymentEntry />} />
        <Route path="/payment-entries/new" element={<CreatePaymentEntry />} />
        <Route path="/payment-entries/:id" element={<DetailsPaymentEntry />} />

        <Route path="/tax-table" element={<TaxTableComponent />} />
        <Route path="/purchase-taxes-templates" element={<ListPurchaseChargeTemplate />} />
        <Route path="/purchase-taxes-templates/new" element={<CreatePurchaseChargeTemplate />} />
        <Route path="/purchase-taxes-templates/:id" element={<DetailPurchaseChargeTemplate />} />

        <Route path="/bank-accounts/new" element={<CreateBankAccount />} />
        <Route path="/bank-accounts" element={<ListBankAccount />} />
        <Route path="/bank-accounts/:id" element={<DetailsBankAccount />} />

        <Route path="/banks/new" element={<CreateBank />} />
        <Route path="/banks" element={<ListBank />} />
        <Route path="/banks/:id" element={<DetailsBank />} />

        <Route path="/bank-account-types/new" element={<CreateBankAccountType />} />
        <Route path="/bank-account-types" element={<ListBankAccountType />} />
        <Route path="/bank-account-types/:id" element={<DetailsBankAccountType />} />

        <Route path="/bank-account-subtypes/new" element={<CreateBankAccountSubtype />} />
        <Route path="/bank-account-subtypes" element={<ListBankAccountSubtype />} />
        <Route path="/bank-account-subtypes/:id" element={<DetailsBankAccountSubtype />} />
        <Route path="/chart-of-accounts" element={<ChartOfAccountsTreeView />} />

        <Route path='/employee-list' element={<ListEmployee />} />
        <Route path='/employee-create' element={<CreateEmployee />} />
        <Route path='/employee-details/:id' element={<DetailsEmployee />} />

        <Route path='/lead-settings' element={<LeadSettings />} />

        {/* --- ADMIN SETTINGS --- */}
        <Route path="/app/admin/settings" element={<AdminSettings />} />

        {/* --- DYNAMIC ROUTES (Metadata Driven Architecture) --- */}
        <Route path="/app/:moduleName/:docType" element={<DynamicRouterComponent />} />
        <Route path="/app/:moduleName/:docType/:id" element={<DynamicRouterComponent />} />

        <Route path="/delivery-trips" element={<ListDeliveryTrip />} />
        <Route path="/delivery-trips/new" element={<CreateDeliveryTrip />} />
        <Route path="/delivery-trips/:id" element={<DetailsDeliveryTrip />} />

        {/* Driver Routes */}
        <Route path="/drivers/new" element={<CreateDriver />} />
        <Route path="/drivers" element={<ListDriver />} />
        <Route path="/drivers/:id" element={<DetailsDriver />} />

        {/* Vehicle Routes */}
        <Route path="/vehicles/new" element={<CreateVehicle />} />
        <Route path="/vehicles" element={<ListVehicle />} />
        <Route path="/vehicles/:id" element={<DetailsVehicle />} />


        {/* --- Supplier Quotation --- */}
        <Route path="/supplier-quotations/new" element={<CreateSupplierQuotation />} />
        <Route path="/supplier-quotations" element={<ListSupplierQuotation />} />
        <Route path="/supplier-quotations/:id" element={<DetailsSupplierQuotation />} />

        <Route path="/user-groups" element={<UserGroupList />} />
        <Route path="/user-groups/new" element={<CreateUserGroup />} />
        <Route path="/user-groups/:id" element={<DetailsUserGroup />} />

        {/* --- Estimations --- */}
        <Route path="/estimations" element={<ListEstimation />} />
        <Route path="/estimations/new" element={<Estimation />} />
        <Route path="/estimations/view/:id" element={<EstimationDetail />} />
        <Route path="/estimations/:id" element={<Estimation />} />
        <Route path="/estimation-based-on" element={<ListEstimationBasedOn />} />
        <Route path="/estimation-based-on/new" element={<BasedOn />} />
        <Route path="/estimation-based-on/:id" element={<DetailEstimationBasedOn />} />


        {/* Report Routes */}
        <Route path="/reports/new" element={<CreateReport />} />
        <Route path="/reports" element={<ListReport />} />
        <Route path="/reports/:id" element={<DetailsReport />} />

        <Route path="/reports/view/:reportName" element={<ReportViewer />} />
        <Route path="/reports/accounts-payable/details" element={<AccountingReportDetails reportType="AP" />} />
        <Route path="/reports/accounts-receivable/details" element={<AccountingReportDetails reportType="AR" />} />
        <Route path="/reports/balance-sheet/details" element={<AccountingReportDetails reportType="BS" />} />
        <Route path="/reports/general-ledger/details" element={<AccountingReportDetails reportType="GL" />} />
        <Route path="/reports/profit-and-loss/details" element={<AccountingReportDetails reportType="PL" />} />
        <Route path="/reports/cash-flow/details" element={<AccountingReportDetails reportType="CF" />} />
        <Route path="/reports/trial-balance/details" element={<AccountingReportDetails reportType="TB" />} />
        <Route path="/accounting/gl-entry" element={<GLEntryList />} />
        <Route path="/accounting/gl-entry/:id" element={<GLEntryDetail />} />
        <Route path="/accounting/payment-reconciliation" element={<PaymentReconciliation />} />
        <Route path="/app/Dynamic/paymentreconciliationlog" element={<PaymentReconciliation />} />
        <Route path="/app/Dynamic/glentry" element={<GLEntryList />} />
        <Route path="/app/Dynamic/gl-entry" element={<GLEntryList />} />
        <Route path="/doctypes" element={<DoctypeList />} />
        <Route path="/pdc" element={<PDCList />} />
        <Route path="/pdc/dashboard" element={<PDCDashboard />} />
        <Route path="/pdc/new" element={<CreatePDC />} />
        <Route path="/pdc/:id" element={<DetailPDC />} />
        <Route path="/modules" element={<ListModules />} />
        <Route path="/modules/:id" element={<DetailModule />} />
        <Route path="/create-module" element={<CreateModule />} />

        <Route path="/custom-dashboards" element={<CustomDashboardList />} />
        <Route path="/custom-dashboards/new" element={<CustomDashboard />} />
        <Route path="/custom-dashboards/:id" element={<CustomDashboardDetail />} />
        <Route path="/custom-dashboards/:id/view" element={<DashboardViewer />} />

        <Route path="/dashboard-charts" element={<DashboardChartList />} />
        <Route path="/dashboard-charts/new" element={<DashboardChart />} />
        <Route path="/dashboard-charts/:id" element={<DashboardChartDetail />} />

        <Route path="/number-cards" element={<NumbercardList />} />
        <Route path="/number-cards/new" element={<NumberCard />} />
        <Route path="/number-cards/:id" element={<NumbercardDetail />} />

        <Route path="/create-exchange-rate" element={<CreateExchangeRate />} />
        <Route path="/exchange-rates" element={<ListExchangeRate />} />
        <Route path="/exchange-rates/:id" element={<DetailExchangeRate />} />
        <Route path="/admin/settings" element={<AdminSettings />} />
        <Route path="/settings/role-permissions" element={<RolePermissionsManager />} />
        <Route path="/settings/user-permissions" element={<UserPermissionList />} />
        <Route path="/settings/user-permissions/new" element={<UserPermissionForm />} />
        <Route path="/settings/user-permissions/:id" element={<UserPermissionForm />} />
        <Route path="/user-permissions" element={<UserPermissionList />} />
        <Route path="/user-permissions/new" element={<UserPermissionForm />} />
        <Route path="/user-permissions/:id" element={<UserPermissionForm />} />
        <Route path="/employee-footprints" element={<EmployeeFootprintList />} />
        <Route path="/settings/employee-footprints" element={<EmployeeFootprintList />} />
        <Route path="/settings/permissions/:doctype" element={<RoleFieldPermissionPage />} />
        <Route path="/integrations" element={<IntegrationList />} />
        <Route path="/integration/new" element={<CreateIntegration />} />
        <Route path="/integration/:id" element={<IntegrationDetailsPage />} />

        <Route path="/material-requests" element={<MaterialRequestList />} />
        <Route path="/material-requests/new" element={<CreateMaterialRequest />} />
        <Route path="/material-requests/:id" element={<DetailsMaterialRequest />} />

        <Route path="/stock-reconciliation" element={<StockReconciliationList />} />
        <Route path="/stock-reconciliation/new" element={<CreateStockReconciliation />} />
        <Route path="/stock-reconciliation/edit/:id" element={<CreateStockReconciliation />} />
        <Route path="/stock-reconciliation/:id" element={<StockReconciliationDetails />} />

        {/* Coupon Routes */}
        <Route path="/coupons" element={<CouponList />} />
        <Route path="/coupons/new" element={<CouponModal />} />
        <Route path="/coupons/:id" element={<CouponDetail />} />

        {/* Pick List Routes */}
        <Route path="/pick-lists" element={<PickListList />} />
        <Route path="/pick-lists/new" element={<CreatePickList />} />
        <Route path="/pick-lists/edit/:id" element={<CreatePickList />} />
        <Route path="/pick-lists/:id" element={<PickListDetail />} />
        <Route path="/pick_lists" element={<PickListList />} />
        <Route path="/pick_lists/new" element={<CreatePickList />} />
        <Route path="/pick_lists/edit/:id" element={<CreatePickList />} />
        <Route path="/pick_lists/:id" element={<PickListDetail />} />
        <Route path="/stock-settings" element={<StockSettings />} />

        {/* Landed Cost Voucher Routes */}
        <Route path="/landed-cost-vouchers" element={<LandedCostVoucherList />} />
        <Route path="/landed-cost-vouchers/new" element={<CreateLandedCostVoucher />} />
        <Route path="/landed-cost-vouchers/:id" element={<DetailsLandedCostVoucher />} />

        {/* Bill of Materials (BOM) Routes */}
        <Route path="/bom" element={<BOMList />} />
        <Route path="/bom/new" element={<CreateBOM />} />
        <Route path="/bom/edit/:id" element={<CreateBOM />} />
        <Route path="/bom/:id" element={<BOMDetail />} />
        <Route path="/boms" element={<BOMList />} />
        <Route path="/boms/new" element={<CreateBOM />} />
        <Route path="/boms/edit/:id" element={<CreateBOM />} />
        <Route path="/boms/:id" element={<BOMDetail />} />
        <Route path="/bill-of-materials" element={<BOMList />} />

        {/* [BRAND_DOCTYPE_EDIT] Brand routes */}
        <Route path="/brands" element={<BrandList />} />
        <Route path="/brands/new" element={<BrandForm />} />
        <Route path="/brands/:id" element={<BrandForm />} />

        {/* Client Script Routes */}
        <Route path="/client-scripts" element={<ClientScriptList />} />
        <Route path="/client scripts" element={<ClientScriptList />} />
        <Route path="/client-scripts/new" element={<ClientScriptEditor />} />
        <Route path="/client scripts/new" element={<ClientScriptEditor />} />
        <Route path="/client-scripts/edit/:id" element={<ClientScriptEditor />} />
        <Route path="/client scripts/edit/:id" element={<ClientScriptEditor />} />
        <Route path="/client-scripts/:id" element={<ClientScriptEditor />} />
        <Route path="/client scripts/:id" element={<ClientScriptEditor />} />
        <Route path="/client_scripts" element={<ClientScriptList />} />
        <Route path="/client_scripts/new" element={<ClientScriptEditor />} />
        <Route path="/client_scripts/edit/:id" element={<ClientScriptEditor />} />
        <Route path="/client_scripts/:id" element={<ClientScriptEditor />} />

      </Route>
    </Routes>
  );
}

export default UserRouter