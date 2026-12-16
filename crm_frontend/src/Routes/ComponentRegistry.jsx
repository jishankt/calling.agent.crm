import React from 'react';

// === IMPORT ALL EXISTING LEGACY COMPONENTS ===

import LeadListPage from '../Pages/LeadListPage';
import LeadScreen from '../components/lead/LeadScreen';
import OpportunitiesListScreen from '../components/opportunity/OpportunitiesListScreen';
import DetailOpportunityPage from '../components/opportunity/DetailOppurtunityPage';
import UserListScreen from '../components/user/UserListScreen';
import UserDetailPage from '../components/user/UserDetailpage';
import SalutationListPage from '../components/subModals/SalutationListPage';
import SalutationDetailPage from '../components/subModals/SalutationDetailPage';
import SourceListPage from '../components/subModals/SourceListPage';
import SourceDetailsPage from '../components/subModals/SourceDetailsPage';
import CompanyCreationList from '../components/company/CompanyCreationList';
import CompanyCreationDetails from '../components/company/CompanyCreationDetails';
import CountryList from '../components/country/CountryList';
import CountryDetailsPage from '../components/country/CountryDetailsPage';
import GenderListPage from '../components/subModals/GenderListPage';
import GenderDetailPage from '../components/subModals/GenderDetailPage';
import CurrencyList from '../components/currency/CurrencyList';
import CurrencyDetailsPage from '../components/currency/CurrencyDetailsPage';
import TerritoryListPage from '../components/territory/TerritoryListPage';
import TerritoryDetailPage from '../components/territory/TerritoryDetailPage';
import MarketSegmentListPage from '../components/marketSegments/MarketSegmentListPage';
import MarketSegmentDetailPage from '../components/marketSegments/MarketSegmentDetailPage';
import IndustryList from '../components/industry/IndustryList';
import IndustryDetails from '../components/industry/IndustryDetails';
import CampaignList from '../components/campaign/CampaignList';
import CampaignDetails from '../components/campaign/CampaignDetails';
import StatesList from '../components/state/StateList';
import StateDetailsPage from '../components/state/StateDetailPage';
import OpportunityTypeListScreen from '../components/opportunity/OpportunityTypeListScreen';
import OpportunityTypeDetailPage from '../components/opportunity/OpportunityTypeDetailPage';
import SalesStageListScreen from '../components/salesStage/SalesStageListScreen';
import SalesStageDetailScreen from '../components/salesStage/SalesStageDetailScreen';
import CustomerListScreen from '../components/customer/CustomerListScreen';
import CustomerDetailScreen from '../components/customer/CustomerDetailScreen';
import CustomerGroupList from '../components/customer/CustomerGroupList';
import CustomerGroupDetail from '../components/customer/CustomerGroupDetail';
import PriceListList from '../components/priceList/PriceListList';
import PriceListDetail from '../components/priceList/PriceListDetail';
import TaxCategoryList from '../components/tax/TaxCategoryList';
import TaxCategoryDetail from '../components/tax/TaxCategoryDetail';
import ModeOfPaymentList from '../components/modeOfPayment/ModeOfPaymentList';
import ModeOfPaymentDetails from '../components/modeOfPayment/ModeOfPaymentDetails';
import PaymentTermList from '../components/modeOfPayment/PaymentTermList';
import PaymentTermDetail from '../components/modeOfPayment/PaymentTermDetail';
import PaymentTermsTemplateList from '../components/modeOfPayment/PaymentTermsTemplateList';
import PaymentTermsTemplateDetail from '../components/modeOfPayment/PaymentTermsTemplateDetail';
import AddressList from '../components/addressList/AddressList';
import AddressDetail from '../components/addressList/AddressDetail';
import AccountList from '../components/accounts/AccountList';
import AccountDetail from '../components/accounts/AccountDetail';
import WarehouseList from '../components/warehouse/WarehouseList';
import WarehouseDetail from '../components/warehouse/WarehouseDetail';
import ContactList from '../components/contact/ContactList';
import ContactDetailsPage from '../components/contact/ContactDetailsPage';
import ItemGroupList from '../components/item/ItemGroupList';
import ItemGroupDetail from '../components/item/ItemGroupDetail';
import ItemList from '../components/item/ItemList';
import ItemDetail from '../components/item/ItemDetail';
import QuotationList from '../components/quotation/QuotationList';
import QuotationDetail from '../components/quotation/QuotationDetail';
import UOMList from '../components/uom/UOMLIst';
import UOMDetail from '../components/uom/UOMDetail';
import SupplierList from '../components/supplier/SupplierList';
import SupplierDeatails from '../components/supplier/SupplierDeatails';
import SupplierGroupList from '../components/supplier/SupplierGroupList';
import SupplierGroupDetailsPage from '../components/supplier/SupplierGroupDetailsPage';
import ItemAttributeList from '../components/item/ItemAttributeList';
import ItemAttributeDetail from '../components/item/ItemAttributeDetail';
import CostCenterList from '../components/CostCenter/CostCenterList';
import CostCenterDetail from '../components/CostCenter/CostCenterDetail';
import ListSalesOrder from '../components/SalesOrder/ListSalesOrder';
import DetailsSalesOrder from '../components/SalesOrder/DetailsSalesOrder';
import ListProject from '../components/Project/ListProject';
import DetailProject from '../components/Project/DetailsProject';
import ListProjectTemplate from '../components/ProjectTemplate/ListProjectTemplate';
import DetailProjectTemplate from '../components/ProjectTemplate/DetailProjectTemplate';
import ListTerms from '../components/TermsAndTemplates/ListTerms';
import DetailTerms from '../components/TermsAndTemplates/DetailTerms';
import ListSalesTaxesTemplate from '../components/TaxTemplate/ListSalesTaxesTemplate';
import DetailSalesTaxesTemplate from '../components/TaxTemplate/DetailSalesTaxesTemplate';
import ListProjectType from '../components/Project/ListProjectType';
import DetailProjectType from '../components/Project/DetailProjectType';
import ListDepartment from '../components/Department/ListDepartment';
import DetailDepartment from '../components/Department/DetailDepartment';
import ListLeaveBlockList from '../components/LeaveBlock/ListLeaveBlockList';
import DetailLeaveBlockList from '../components/LeaveBlock/DetailLeaveBlockList';
import SalesPersonList from '../components/salesperson/SalesPersonList';
import SalesPersonDetail from '../components/salesperson/SalesPersonDetail';
import FiscalYearList from '../components/fiscalyear/FiscalYearList';
import DetailFiscalYear from '../components/fiscalyear/DetailFiscalYear';
import ListSalesInvoice from '../components/salesInvoice/ListSalesInvoice';
import DetailsSalesInvoice from '../components/salesInvoice/DetailsSalesInvoice';
import ListDeliveryNote from '../components/deliveryNote/ListDeliveryNote';
import DetailsDeliveryNote from '../components/deliveryNote/DetailsDeliveryNote';

import ListPaymentEntry from '../components/PaymentEntry/ListPaymentEntry';
import DetailsPaymentEntry from '../components/PaymentEntry/DetailsPaymentEntry';
import ListPurchaseChargeTemplate from '../components/PurchaseTaxTemplate/ListPurchaseChargeTemplate';
import DetailPurchaseChargeTemplate from '../components/PurchaseTaxTemplate/DetailPurchaseChargeTemplate';
import ListBankAccount from '../components/bankAccount/ListBankAccount';
import DetailsBankAccount from '../components/bankAccount/DetailsBankAccount';
import ListBank from '../components/bank/ListBank';
import DetailsBank from '../components/bank/DetailsBank';
import ListBankAccountType from '../components/bankAccountType/ListBankAccountType';
import DetailsBankAccountType from '../components/bankAccountType/DetailsBankAccountType';
import ListBankAccountSubtype from '../components/bankAccountSubtype/ListBankAccountSubtype';
import DetailsBankAccountSubtype from '../components/bankAccountSubtype/DetailsBankAccountSubtype';
import ListEmployee from '../components/employee/ListEmployee';
import DetailsEmployee from '../components/employee/DetailsEmployee';

import StockEntryList from '../components/StockEntry/StockEntryList';
import CreateStockEntry from '../components/StockEntry/CreateStockEntry';
import StockReconciliationList from '../components/StockReconciliation/StockReconciliationList';
import CreateStockReconciliation from '../components/StockReconciliation/CreateStockReconciliation';
import PickListList from '../components/PickList/PickListList';
import CreatePickList from '../components/PickList/CreatePickList';
import PickListDetail from '../components/PickList/PickListDetail';
import LandedCostVoucherList from '../components/LandedCostVoucher/LandedCostVoucherList';
import CreateLandedCostVoucher from '../components/LandedCostVoucher/CreateLandedCostVoucher';
import DetailsLandedCostVoucher from '../components/LandedCostVoucher/DetailsLandedCostVoucher';
import StockSettings from '../components/Settings/StockSettings';
import SystemSettings from '../components/Settings/SystemSettings';
import RolePermissionsManager from '../components/rolePermissions/RolePermissionsManager';

import BOMList from '../components/BOM/BOMList';
import BrandList from '../components/brand/BrandList';  // [BRAND_DOCTYPE_EDIT]
import BrandForm from '../components/brand/BrandForm';  // [BRAND_DOCTYPE_EDIT]
import CreateBOM from '../components/BOM/CreateBOM';
import BOMDetail from '../components/BOM/BOMDetail';
import { UniversalNotificationsPage } from '../components/notifications/UniversalNotificationCenter';
import ShippingRuleList from '../components/ShippingRule/ShippingRuleList';
import CreateShippingRule from '../components/ShippingRule/CreateShippingRule';
import ShippingRuleDetail from '../components/ShippingRule/ShippingRuleDetail';
import IncotermList from '../components/Incoterm/IncotermList';
import CreateIncoterm from '../components/Incoterm/CreateIncoterm';
import IncotermDetail from '../components/Incoterm/IncotermDetail';
import ClientScriptList from '../components/ClientScript/ClientScriptList';
import ClientScriptEditor from '../components/ClientScript/ClientScriptEditor';

const LandedCostVoucherFormWrapper = (props) => {
    const docId = props.docId;
    if (!docId || docId === 'new') {
        return <CreateLandedCostVoucher {...props} />;
    }
    return <DetailsLandedCostVoucher {...props} />;
};

/**
 * ComponentRegistry maps DocType names (from the Database) to React Components.
 * This allows the Dynamic Router to know which page to load when a user visits /app/:module/:doctype
 */
export const ComponentRegistry = {
    // ----------------------------------------------------
    // LIST VIEWS (Mapped to keys without 'Form' suffix)
    // ----------------------------------------------------
    "Lead": LeadListPage,
    "Opportunity": OpportunitiesListScreen,
    "Quotation": QuotationList,
    "SalesOrder": ListSalesOrder,
    "SalesInvoice": ListSalesInvoice,
    "DeliveryNote": ListDeliveryNote,

    "Customer": CustomerListScreen,
    "CustomerGroup": CustomerGroupList,
    "Contact": ContactList,
    "Address": AddressList,

    "User": UserListScreen,
    "Employee": ListEmployee,
    "SalesPerson": SalesPersonList,
    "Department": ListDepartment,

    "Item": ItemList,
    "ItemGroup": ItemGroupList,
    "Uom": UOMList,
    "Warehouse": WarehouseList,
    "ItemAttribute": ItemAttributeList,
    "StockEntry": StockEntryList,
    "StockEntryItem": StockEntryList,
    "StockEntryType": StockEntryList,
    "WorkOrder": StockEntryList,
    "SubcontractingOrder": StockEntryList,

    "Supplier": SupplierList,
    "SupplierGroup": SupplierGroupList,

    "Company": CompanyCreationList,
    "Country": CountryList,
    "State": StatesList,
    "Territory": TerritoryListPage,
    "Currency": CurrencyList,
    "Industry": IndustryList,
    "Salutation": SalutationListPage,
    "Gender": GenderListPage,
    "Source": SourceListPage,
    "MarketSegment": MarketSegmentListPage,
    "Campaign": CampaignList,
    "OpportunityType": OpportunityTypeListScreen,
    "SalesStage": SalesStageListScreen,
    "PriceList": PriceListList,
    "PaymentTerm": PaymentTermList,
    "PaymentTermsTemplate": PaymentTermsTemplateList,
    "ProjectTemplate": ListProjectTemplate,
    "SalesTaxesTemplate": ListSalesTaxesTemplate,
    "ProjectType": ListProjectType,
    "PurchaseTaxesTemplate": ListPurchaseChargeTemplate,

    "Account": AccountList,
    "PaymentEntry": ListPaymentEntry,
    "Bank": ListBank,
    "BankAccount": ListBankAccount,
    "BankAccountType": ListBankAccountType,
    "BankAccountSubtype": ListBankAccountSubtype,
    "CostCenter": CostCenterList,
    "TaxCategory": TaxCategoryList,
    "ModeOfPayment": ModeOfPaymentList,
    "FiscalYear": FiscalYearList,

    "Project": ListProject,
    "Term": ListTerms,
    "LeaveBlockList": ListLeaveBlockList,

    // ----------------------------------------------------
    // FORM VIEWS (Mapped to keys with 'Form' suffix)
    // ----------------------------------------------------
    "LeadForm": LeadScreen,
    "OpportunityForm": DetailOpportunityPage,
    "QuotationForm": QuotationDetail,
    "SalesOrderForm": DetailsSalesOrder,
    "SalesInvoiceForm": DetailsSalesInvoice,
    "DeliveryNoteForm": DetailsDeliveryNote,


    "CustomerForm": CustomerDetailScreen,
    "CustomerGroupForm": CustomerGroupDetail,
    "ContactForm": ContactDetailsPage,
    "AddressForm": AddressDetail,

    "UserForm": UserDetailPage,
    "EmployeeForm": DetailsEmployee,
    "SalesPersonForm": SalesPersonDetail,
    "DepartmentForm": DetailDepartment,

    "ItemForm": ItemDetail,
    "ItemGroupForm": ItemGroupDetail,
    "UomForm": UOMDetail,
    "WarehouseForm": WarehouseDetail,
    "ItemAttributeForm": ItemAttributeDetail,
    "StockEntryForm": CreateStockEntry,

    "SupplierForm": SupplierDeatails,
    "SupplierGroupForm": SupplierGroupDetailsPage,

    "CompanyForm": CompanyCreationDetails,
    "CountryForm": CountryDetailsPage,
    "StateForm": StateDetailsPage,
    "TerritoryForm": TerritoryDetailPage,
    "CurrencyForm": CurrencyDetailsPage,
    "IndustryForm": IndustryDetails,
    "SalutationForm": SalutationDetailPage,
    "GenderForm": GenderDetailPage,
    "SourceForm": SourceDetailsPage,
    "MarketSegmentForm": MarketSegmentDetailPage,
    "CampaignForm": CampaignDetails,
    "OpportunityTypeForm": OpportunityTypeDetailPage,
    "SalesStageForm": SalesStageDetailScreen,
    "PriceListForm": PriceListDetail,
    "PaymentTermForm": PaymentTermDetail,
    "PaymentTermsTemplateForm": PaymentTermsTemplateDetail,
    "ProjectTemplateForm": DetailProjectTemplate,
    "SalesTaxesTemplateForm": DetailSalesTaxesTemplate,
    "ProjectTypeForm": DetailProjectType,
    "PurchaseTaxesTemplateForm": DetailPurchaseChargeTemplate,

    "AccountForm": AccountDetail,
    "PaymentEntryForm": DetailsPaymentEntry,
    "BankForm": DetailsBank,
    "BankAccountForm": DetailsBankAccount,
    "BankAccountTypeForm": DetailsBankAccountType,
    "BankAccountSubtypeForm": DetailsBankAccountSubtype,
    "CostCenterForm": CostCenterDetail,
    "TaxCategoryForm": TaxCategoryDetail,
    "ModeOfPaymentForm": ModeOfPaymentDetails,
    "FiscalYearForm": DetailFiscalYear,

    "ProjectForm": DetailProject,
    "TermForm": DetailTerms,
    "LeaveBlockListForm": DetailLeaveBlockList,

    "StockReconciliation": StockReconciliationList,

    "StockReconciliationForm": CreateStockReconciliation,
    "PickList": PickListList,
    "PickListForm": CreatePickList,
    "PickListDetail": PickListDetail,

    "LandedCostVoucher": LandedCostVoucherList,
    "LandedCostVouchers": LandedCostVoucherList,
    "LandedCostVoucherForm": LandedCostVoucherFormWrapper,
    "LandedCostVouchersForm": LandedCostVoucherFormWrapper,

    "StockSettings": StockSettings,
    "StockSetting": StockSettings,
    "StockSettingsForm": StockSettings,

    "SystemSettings": SystemSettings,
    "SystemSetting": SystemSettings,
    "SystemSettingsForm": SystemSettings,

    "RolePermission": RolePermissionsManager,
    "RolePermissions": RolePermissionsManager,
    "RolePermissionsManager": RolePermissionsManager,
    "RolePermissionForm": RolePermissionsManager,
    "RolePermissionsManagerForm": RolePermissionsManager,

    "BOM": BOMList,
    "Brand": BrandList,  // [BRAND_DOCTYPE_EDIT]
    "BrandForm": BrandForm,  // [BRAND_DOCTYPE_EDIT]
    "BOMForm": CreateBOM,
    "BOMDetail": BOMDetail,
    "BillOfMaterials": BOMList,
    "BillOfMaterialsForm": CreateBOM,
    "BillOfMaterialsDetail": BOMDetail,

    "Notification": UniversalNotificationsPage,
    "Notifications": UniversalNotificationsPage,
    "Reminder": UniversalNotificationsPage,
    "Reminders": UniversalNotificationsPage,

    "ShippingRule": ShippingRuleList,
    "ShippingRuleForm": CreateShippingRule,
    "ShippingRuleDetail": ShippingRuleDetail,
    "ShippingRules": ShippingRuleList,

    "Incoterm": IncotermList,
    "IncotermForm": CreateIncoterm,
    "IncotermDetail": IncotermDetail,
    "Incoterms": IncotermList,

    "ClientScript": ClientScriptList,
    "ClientScripts": ClientScriptList,
    "ClientScriptList": ClientScriptList,
    "ClientScriptForm": ClientScriptEditor,
    "ClientScriptEditor": ClientScriptEditor,
};

// Fallback component if a DocType is clicked but not yet registered in this file
export const FallbackComponent = ({ moduleName, docType }) => (
    <div style={{ padding: '2rem', textAlign: 'center', color: '#fff' }}>
        <h2>{docType} ({moduleName})</h2>
        <p style={{ color: '#9ca3af' }}>
            This page is under construction or has not been registered in the ComponentRegistry yet.
        </p>
    </div>
);

