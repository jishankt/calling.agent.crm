// import { Route, Routes, useLocation } from 'react-router-dom'
// import LoginPage from '../Pages/LoginPage'
// import DashboardPage from '../Pages/DashboardPage'
// import LeadListPage from '../Pages/LeadListPage'
// import LeadScreen from '../components/lead/LeadScreen'
// import CreateLeadPage from '../components/lead/CreateLeadPage'
// import OpportunityPage from '../Pages/OpportunityPage'
// import UserListScreen from '../components/user/UserListScreen'
// import OpportunityScreen from '../components/opportunity/OpportunityScreen'
// import UserDetailPage from '../components/user/UserDetailpage'
// import ForgotPassword from '../components/login/ForgotPassword'
// import ResetPassword from '../components/login/ResetPassword'
// import NewGenderPage from '../components/subModals/NewGenderPage'
// import AddSalutation from '../components/subModals/AddSalutation'
// import SalutationDetailPage from '../components/subModals/SalutationDetailPage'
// import NewSourcePage from '../components/subModals/NewSourcePage'
// import Navbar from '../components/navbar/Navbar'
// import CompanyCreationList from '../components/company/CompanyCreationList'
// import CompanyCreationDetails from '../components/company/CompanyCreationDetails'
// import CountryList from '../components/country/CountryList'
// import SalutationListPage from '../components/subModals/SalutationListPage'
// import GenderListPage from '../components/subModals/GenderListPage'
// import GenderDetailPage from '../components/subModals/GenderDetailPage'
// import CurrencyList from '../components/currency/CurrencyList'
// import CurrencyCreateForm from '../components/currency/CurrencyCreateForm'
// import CurrencyDetailsPage from '../components/currency/CurrencyDetailsPage'
// import TerritoryListPage from '../components/territory/TerritoryListPage'
// import NewTerritoryPage from '../components/territory/NewTerritoryPage'
// import TerritoryDetailPage from '../components/territory/TerritoryDetailPage'
// import CountryCreateForm from '../components/country/CountryCreateForm'
// import CountryDetailsPage from '../components/country/CountryDetailsPage'
// import SourceListPage from '../components/subModals/SourceListPage'
// import SourceDetailsPage from '../components/subModals/SourceDetailsPage'
// import MarketSegmentListPage from '../components/marketSegments/MarketSegmentListPage'
// import MarketSegmentDetailPage from '../components/marketSegments/MarketSegmentDetailPage'
// import IndustryModal from '../components/industry/IndustryModal'
// import IndustryList from '../components/industry/IndustryList'
// import IndustryDetails from '../components/industry/IndustryDetails'
// import CampaignModal from '../components/campaign/CampaignModal'
// import CampaignList from '../components/campaign/CampaignList'
// import CampaignDetails from '../components/campaign/CampaignDetails'
// import StatesList from '../components/state/StateList'
// import StateCreatePage from '../components/state/StateCreatePage'
// import StateDetailsPage from '../components/state/StateDetailPage'
// import CalendarPage from '../components/calendar/CalendarPage'
// import EmailLogin from '../components/login/EmailLogin'
// import Onboarding from '../components/login/Onboarding'
// import OpportunityTypeListScreen from '../components/opportunity/OpportunityTypeListScreen'
// import OpportunityTypeDetailPage from '../components/opportunity/OpportunityTypeDetailPage'
// import SalesStageDetailScreen from '../components/salesStage/SalesStageDetailScreen'
// import SalesStageListScreen from '../components/salesStage/SalesStageListScreen'
// import CustomerListScreen from '../components/customer/CustomerListScreen'
// import CustomerDetailScreen from '../components/customer/CustomerDetailScreen'
// import CustomerGroupList from '../components/customer/CustomerGroupList'
// import CustomerGroupDetail from '../components/customer/CustomerGroupDetail'
// import PriceListList from '../components/priceList/PriceListList'
// import PriceListDetail from '../components/priceList/PriceListDetail'
// import PriceListModal from '../components/priceList/PriceListModal'
// import TaxCategoryList from '../components/tax/TaxCategoryList'
// import TaxCategoryDetail from '../components/tax/TaxCategoryDetail'
// import ModeOfPaymentList from '../components/modeOfPayment/ModeOfPaymentList'
// import ModeOfPaymentDetails from '../components/modeOfPayment/ModeOfPaymentDetails'
// import PaymentTermList from '../components/modeOfPayment/PaymentTermList'
// import PaymentTermDetail from '../components/modeOfPayment/PaymentTermDetail'
// import PaymentTermsTemplateList from '../components/modeOfPayment/PaymentTermsTemplateList'
// import PaymentTermsTemplateDetail from '../components/modeOfPayment/PaymentTermsTemplateDetail'
// import AddressList from '../components/addressList/AddressList'
// import AddressDetail from '../components/addressList/AddressDetail'
// import AccountList from '../components/accounts/AccountList'
// import AccountDetail from '../components/accounts/AccountDetail'
// import WarehouseList from '../components/warehouse/WarehouseList'
// import WarehouseDetail from '../components/warehouse/WarehouseDetail'
// import ContactList from '../components/contact/ContactList'
// import CreateContact from '../components/contact/CreateContact'
// import ItemGroupList from '../components/item/ItemGroupList'
// import ItemGroupDetail from '../components/item/ItemGroupDetail'
// import ItemList from '../components/item/ItemList'
// import ItemDetail from '../components/item/ItemDetail'
// import CreateQuotation from '../components/quotation/CreateQuotation'
// import QuotationList from '../components/quotation/QuotationList'
// import QuotationDetail from '../components/quotation/QuotationDetail'
// import AccountModal from '../components/accounts/AccountModal'
// import UOMList from '../components/uom/UOMLIst'
// import UOMModal from '../components/uom/UOMModal'
// import UOMConversion from '../components/uom/UOMConversion'
// import ItemUOMConversion from '../components/uom/ItemUOMConversion'
// import UOMDetail from '../components/uom/UOMDetail'
// import SupplierPage from '../components/supplier/SupplierPage'
// import AddressModal from '../components/addressList/AddressModal'
// import SupplierList from '../components/supplier/SupplierList'
// import SupplierGroup from '../components/supplier/SupplierGroup'
// import SupplierDeatails from '../components/supplier/SupplierDeatails'
// import NamingSeries from '../components/namingSeries/NamingSeries'
// import CreateOpportunityPage from '../components/opportunity/CreateOpportunityPage'
// import OpportunitiesListScreen from '../components/opportunity/OpportunitiesListScreen'
// import DetailOpportunityPage from '../components/opportunity/DetailOppurtunityPage'
// import CompanyCreateModal from '../components/company/CompanyCreateModal'
// import SupplierGroupList from '../components/supplier/SupplierGroupList'
// import SupplierGroupDetailsPage from '../components/supplier/SupplierGroupDetailsPage'
// import ContactDetailsPage from '../components/contact/ContactDetailsPage'

// import CreateUserModal from '../components/user/CreateUserModal'
// import NewMarketSegmentPage from '../components/marketSegments/NewMarketSegmentPage'
// import OpportunityTypeModal from '../components/opportunity/OpportunityTypeModal'
// import SalesStageModal from '../components/salesStage/SalesStageModal'


// import ItemModal from '../components/item/ItemModal'
// import CustomerModal from '../components/customer/CustomerModal'
// import ItemAttributeList from '../components/item/ItemAttributeList'
// import ItemAttributeDetail from '../components/item/ItemAttributeDetail'
// import CostCenterList from '../components/CostCenter/CostCenterList'
// import CostCenterDetail from '../components/CostCenter/CostCenterDetail'
// import CostCenterForm from '../components/CostCenter/CostCenterForm'
// import CreateSalesOrder from '../components/SalesOrder/CreateSalesOrder'
// import ListSalesOrder from '../components/SalesOrder/ListSalesOrder'
// import DetailsSalesOrder from '../components/SalesOrder/DetailsSalesOrder'
// import TaxCategoryModal from '../components/tax/TaxCategoryModal'
// import CreateProject from '../components/Project/CreateProject'
// import ListProject from '../components/Project/ListProject'
// import DetailProject from '../components/Project/DetailsProject'
// import PaymentTermsTemplateModal from '../components/modeOfPayment/PaymentTermsTemplateModal'
// import CreateProjectTemplate from '../components/ProjectTemplate/CreateProjectTemplate'
// import ListProjectTemplate from '../components/ProjectTemplate/ListProjectTemplate'
// import DetailProjectTemplate from '../components/ProjectTemplate/DetailProjectTemplate'
// import CreateTerms from '../components/TermsAndTemplates/CreateTerms'
// import ListTerms from '../components/TermsAndTemplates/ListTerms'
// import DetailTerms from '../components/TermsAndTemplates/DetailTerms'
// import ListSalesTaxesTemplate from '../components/TaxTemplate/ListSalesTaxesTemplate'
// import CreateSalesTaxesTemplate from '../components/TaxTemplate/CreateSalesTaxesTemplate'
// import DetailSalesTaxesTemplate from '../components/TaxTemplate/DetailSalesTaxesTemplate'


// function UserRouter() {
//   const location = useLocation();

//   const authRoutes = ['/', '/onboarding', '/login', '/forgot-password', '/reset-password'];

//   const showNavbar = !authRoutes.includes(location.pathname);
//   return (
//     <>
//       {showNavbar && <Navbar />}
//       <Routes>
//         <Route path='/' element={<EmailLogin />} />
//         <Route path='/login' element={<LoginPage />} />
//         <Route path='/onboarding' element={<Onboarding />} />
//         <Route path='/dashboard' element={<DashboardPage />} />
//         <Route path='/calendar' element={<CalendarPage />} />
//         <Route path='/leadlist' element={<LeadListPage />} />
//         <Route path='/lead/new' element={<CreateLeadPage />} />
//         <Route path='/lead/:id' element={<LeadScreen />} />
//         <Route path="/opportunities/new" element={<CreateOpportunityPage />} />
//         <Route path="/opportunity" element={<OpportunitiesListScreen />} />
//         <Route path="/opportunity/:id" element={<DetailOpportunityPage />} />
//         <Route path="/companies/new" element={<CompanyCreateModal isOpen={true} />} />
//         <Route path="/users" element={<UserListScreen currentModule="users" />} />
//         <Route path="/users/:userId" element={<UserDetailPage />} />
//         <Route path="/forgot-password" element={<ForgotPassword />} />
//         <Route path="/reset-password" element={<ResetPassword />} />
//         <Route path="/salutations/:id" element={<SalutationDetailPage />} />
//         <Route path="/salutations" element={<SalutationListPage />} />
//         <Route path="/sources" element={<SourceListPage />} />
//         <Route path="/sources/:id" element={<SourceDetailsPage />} />
//         <Route path="/companies" element={<CompanyCreationList />} />
//         <Route path="/company/:id" element={<CompanyCreationDetails />} />
//         <Route path="/countries" element={<CountryList />} />
//         <Route path="/countries/:id" element={<CountryDetailsPage />} />
//         <Route path="/genders" element={<GenderListPage />} />
//         <Route path="/genders/:id" element={<GenderDetailPage />} />
//         <Route path="/currencies" element={<CurrencyList />} />
//         <Route path="/currencies/:id" element={<CurrencyDetailsPage />} />
//         <Route path="/territories" element={<TerritoryListPage />} />
//         <Route path="/territories/:id" element={<TerritoryDetailPage />} />
//         <Route path="/market-segments" element={<MarketSegmentListPage />} />
//         <Route path="/market-segments/:id" element={<MarketSegmentDetailPage />} />
//         <Route path="/industries" element={<IndustryList />} />
//         <Route path="/industries/:id" element={<IndustryDetails />} />
//         <Route path="/campaigns/new" element={<CampaignModal />} />
//         <Route path="/campaigns" element={<CampaignList />} />
//         <Route path="/campaigns/:id" element={<CampaignDetails />} />
//         <Route path="/states" element={<StatesList />} />
//         <Route path="/states/:id" element={<StateDetailsPage />} />
//         <Route path="/opportunity-types" element={<OpportunityTypeListScreen />} />
//         <Route path="/opportunity-types/:id" element={<OpportunityTypeDetailPage />} />
//         <Route path="/sales-stages/:id" element={<SalesStageDetailScreen />} />
//         <Route path="/sales-stages" element={<SalesStageListScreen />} />
//         <Route path="/customers" element={<CustomerListScreen />} />
//         <Route path="/customers/:id" element={<CustomerDetailScreen />} />
//         <Route path="/customer-groups" element={<CustomerGroupList />} />
//         <Route path="/customer-groups/:id" element={<CustomerGroupDetail />} />
//         <Route path="/price-lists" element={<PriceListList />} />
//         <Route path="/price-lists/:id" element={<PriceListDetail />} />
//         <Route path="/price-lists/new" element={<PriceListModal isOpen={true} onClose={() => window.history.back()} onSubmit={(data) => {
//           if (data && (data.price_list_name || data.name)) {
//             sessionStorage.setItem('newlyCreatedPriceList', data.price_list_name || data.name);
//           }
//         }} />} />
//         <Route path="/tax-categories" element={<TaxCategoryList />} />
//         <Route path="/tax-categories/:id" element={<TaxCategoryDetail />} />
//         <Route path="/mode-of-payment" element={<ModeOfPaymentList />} />
//         <Route path="/mode-of-payment/:id" element={<ModeOfPaymentDetails />} />
//         <Route path="/payment-terms" element={<PaymentTermList />} />
//         <Route path="/payment-terms/:id" element={<PaymentTermDetail />} />
//         <Route path="/payment-terms-templates" element={<PaymentTermsTemplateList />} />
//         <Route path="/payment-terms-templates/:id" element={<PaymentTermsTemplateDetail />} />
//         <Route path="/address" element={<AddressList />} />
//         <Route path="/address/:id" element={<AddressDetail />} />
//         <Route path="/accounts" element={<AccountList />} />
//         <Route path="/accounts/:id" element={<AccountDetail />} />
//         <Route path="/accounts/new" element={<AccountModal isOpen={true} onClose={() => window.history.back()}/>}/>
//         <Route path="/warehouses" element={<WarehouseList />} />
//         <Route path="/warehouses/:id" element={<WarehouseDetail />} />
//         <Route path='/contact-list' element={<ContactList />} />
//         <Route path='/create-contact' element={<CreateContact />} />
//         <Route path="/items/groups" element={<ItemGroupList />} />
//         <Route path="/items/groups/:id" element={<ItemGroupDetail />} />
//         <Route path="/items" element={<ItemList />} />
//         <Route path="/items/:item_code" element={<ItemDetail />} />
//          <Route path="/quotations/new" element={<CreateQuotation />} />
//         <Route path="/quotations" element={<QuotationList />} />
//         <Route path="/quotations/:id" element={<QuotationDetail />} />
//         <Route path="/uom" element={<UOMList />} />
//         <Route path="/uom/new" element={<UOMModal />} />
//         <Route path="/uom/:id" element={<UOMDetail />} />
//         <Route path="/uom/conversions" element={<UOMConversion />} />
//         <Route path="/uom/items/:itemId" element={<ItemUOMConversion />} />
//         <Route path='/create-supplier' element={<SupplierPage/>}/>
//         <Route path='/suppliers/edit/:id' element={<SupplierPage/>}/>
//         <Route path="/addresses/new" element={<AddressModal isOpen={true} onClose={() => window.history.back()} />} />
//         <Route path="/supplier-list" element={<SupplierList />} />
//         <Route path="/create-supplier-group" element={<SupplierGroup />} />
//         <Route path="/supplier-details/:id" element={<SupplierDeatails/>}/>
//         <Route path="/naming-series" element={<NamingSeries/>}/>
//         <Route path="/supplier-group-list" element={<SupplierGroupList/>}/>
//         <Route path="/supplier-group-list/:id" element={<SupplierGroupDetailsPage/>}/>
//         <Route path="/address" element={<AddressList />} />
//         <Route path="/addresses" element={<AddressList />} />
//         <Route path="/address/:id" element={<AddressDetail />} />
//         <Route path="/addresses/:id" element={<AddressDetail />} />
//         <Route path="/contact-list/:id" element={<ContactDetailsPage />} />
        

//              <Route path="/users/create" element={<CreateUserModal isOpen={true} close={() => window.history.back()} />}/>
//         <Route path="/create-source" element={<NewSourcePage isOpen={true} close={() => window.history.back()} />} />
//         <Route path="/currencies/new" element={<CurrencyCreateForm  isOpen={true} close={() => window.history.back()} />} />
//         <Route path="/territories/new" element={<NewTerritoryPage  isOpen={true} close={() => window.history.back()} />} />
//         <Route path="/market-segments/new" element={<NewMarketSegmentPage isOpen={true} close={() => window.history.back()} />} />
//         <Route path="/industries/new" element={<IndustryModal isOpen={true} close={() => window.history.back()} />} />
//         <Route path="/states/new" element={<StateCreatePage  isOpen={true} close={() => window.history.back()} />} />
//         <Route path="/opportunity-types/new" element={<OpportunityTypeModal isOpen={true} onClose={() => window.history.back()} />} />
//         <Route path="/sales-stages/create" element={<SalesStageModal  isOpen={true} close={() => window.history.back()} />} />
//         <Route path="/create-source" element={<NewSourcePage isOpen={true} onClose={() => window.history.back()} />} />
//         <Route path="/accounts/new" element={<AccountModal isOpen={true} onClose={() => window.history.back()}/>}/>
//         <Route path="/addresses/new" element={<AddressModal isOpen={true} onClose={() => window.history.back()} />} />

//         <Route path="/items/new" element={<ItemModal isOpen={true} onClose={() => window.history.back()}/>}/>
//         <Route path="/customers/new" element={<CustomerModal isOpen={true} onClose={() => window.history.back()}/>}/>
//         <Route path="/quotations/new" element={<CreateQuotation isOpen={true} onClose={() => window.history.back()}/>}/>


//         <Route path="/item-attributes" element={<ItemAttributeList />} />
//         <Route path="/item-attributes/:id" element={<ItemAttributeDetail />} />
//         <Route path="/cost-centers" element={<CostCenterList />} />
//         <Route path="/cost-centers/:id" element={<CostCenterDetail />} />
//         <Route path="/cost-centers/new" element={<CostCenterForm />} />


//         <Route path="/sales-orders/new" element={<CreateSalesOrder />} />
//         <Route path="/sales-orders" element={<ListSalesOrder />} />
//         <Route path="/sales-orders/:id" element={<DetailsSalesOrder />} />
//         <Route path="/create-customer" element={<CustomerModal  />} />
//         {/* <Route path="/create-mop" element={<ModeOfPaymentModal />} /> */}
//         <Route path="/create-tax-category" element={<TaxCategoryModal />} />
//         <Route path="/create-item" element={<ItemModal />} />

//         <Route path="/create-project" element={<CreateProject />} />
//         <Route path="/projects" element={<ListProject />} />
//         <Route path="/projects/:id" element={<DetailProject  />} />
        
//         {/* <Route path="/create-cost-center" element={<CreateCostCenter />} />
//         <Route path="/cost-centers" element={<ListCostCenter />} />
//         <Route path="/cost-centers/:id" element={<DetailsCostCenter />} /> */}
//         <Route path='/create-payment-terms-template' element={<PaymentTermsTemplateModal  isOpen={true} onClose={() => window.history.back()}/>}/>


//         {/* Project Templates Routes */}
//         <Route path="/project-templates/new" element={<CreateProjectTemplate />} />
//         <Route path="/project-templates" element={<ListProjectTemplate />} />
//         <Route path="/project-templates/:id" element={<DetailProjectTemplate />} />

//         {/* Terms and Conditions Routes */}
//         <Route path="/terms/new" element={<CreateTerms />} />
//         <Route path="/terms" element={<ListTerms />} />
//         <Route path="/terms/:id" element={<DetailTerms />} />


//         <Route path="/sales-taxes-templates" element={<ListSalesTaxesTemplate />} />
//         <Route path="/sales-taxes-templates/new" element={<CreateSalesTaxesTemplate />} />

//         <Route path="/sales-taxes-templates/:id" element={<DetailSalesTaxesTemplate />} />



        
//       </Routes>
//     </>
//   )
// }

// export default UserRouter







import { Route, Routes } from 'react-router-dom'
import { Outlet } from 'react-router-dom' // <-- Import Outlet
import LoginPage from '../Pages/LoginPage'
import DashboardPage from '../Pages/DashboardPage'
import LeadListPage from '../Pages/LeadListPage'
import LeadScreen from '../components/lead/LeadScreen'
import CreateLeadPage from '../components/lead/CreateLeadPage'
import OpportunityPage from '../Pages/OpportunityPage'
import UserListScreen from '../components/user/UserListScreen'
import OpportunityScreen from '../components/opportunity/OpportunityScreen'
import UserDetailPage from '../components/user/UserDetailpage'
import ForgotPassword from '../components/login/ForgotPassword'
import ResetPassword from '../components/login/ResetPassword'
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


import ItemModal from '../components/item/ItemModal'
import CustomerModal from '../components/customer/CustomerModal'
import ItemAttributeList from '../components/item/ItemAttributeList'
import ItemAttributeDetail from '../components/item/ItemAttributeDetail'
import CostCenterList from '../components/CostCenter/CostCenterList'
import CostCenterDetail from '../components/CostCenter/CostCenterDetail'
import CostCenterForm from '../components/CostCenter/CostCenterForm'
import CreateSalesOrder from '../components/SalesOrder/CreateSalesOrder'
import ListSalesOrder from '../components/SalesOrder/ListSalesOrder'
import DetailsSalesOrder from '../components/SalesOrder/DetailsSalesOrder'
import TaxCategoryModal from '../components/tax/TaxCategoryModal'
import CreateProject from '../components/Project/CreateProject'
import ListProject from '../components/Project/ListProject'
import DetailProject from '../components/Project/DetailsProject'
import PaymentTermsTemplateModal from '../components/modeOfPayment/PaymentTermsTemplateModal'
import CreateProjectTemplate from '../components/ProjectTemplate/CreateProjectTemplate'
import ListProjectTemplate from '../components/ProjectTemplate/ListProjectTemplate'
import DetailProjectTemplate from '../components/ProjectTemplate/DetailProjectTemplate'
import CreateTerms from '../components/TermsAndTemplates/CreateTerms'
import ListTerms from '../components/TermsAndTemplates/ListTerms'
import DetailTerms from '../components/TermsAndTemplates/DetailTerms'
import ListSalesTaxesTemplate from '../components/TaxTemplate/ListSalesTaxesTemplate'
import CreateSalesTaxesTemplate from '../components/TaxTemplate/CreateSalesTaxesTemplate'
import DetailSalesTaxesTemplate from '../components/TaxTemplate/DetailSalesTaxesTemplate'
import UniversalPrintView from '../components/PrintFormat/UniversalPrintView'


// ... Keep all your existing imports exactly as they are ...


// 1. Create a simple Layout wrapper for pages that NEED the Navbar
function CrmLayout() {
  return (
    <>
      <Navbar />
      <Outlet /> {/* This renders whichever CRM sub-route matches */}
    </>
  );
}

function UserRouter() {
  // You no longer need useLocation() or the manual authRoutes array here!

  return (
    <Routes>
      {/* ========================================================= */}
      {/* PUBLIC AUTH ROUTES (No Navbar)                            */}
      {/* ========================================================= */}
      <Route path='/' element={<EmailLogin />} />
      <Route path='/login' element={<LoginPage />} />
      <Route path='/onboarding' element={<Onboarding />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password" element={<ResetPassword />} />

      {/* ========================================================= */}
      {/* PROTECTED CRM ROUTES (All share the Navbar automatically) */}
      {/* ========================================================= */}
      <Route element={<CrmLayout />}>
        <Route path='/dashboard' element={<DashboardPage />} />
        <Route path='/calendar' element={<CalendarPage />} />
        <Route path='/leadlist' element={<LeadListPage />} />
        <Route path='/lead/new' element={<CreateLeadPage />} />
        <Route path='/lead/:id' element={<LeadScreen />} />
        <Route path="/opportunities/new" element={<CreateOpportunityPage />} />
        <Route path="/opportunity" element={<OpportunitiesListScreen />} />
        <Route path="/opportunity/:id" element={<DetailOpportunityPage />} />
        <Route path="/companies/new" element={<CompanyCreateModal isOpen={true} />} />
        <Route path="/users" element={<UserListScreen currentModule="users" />} />
        <Route path="/users/:userId" element={<UserDetailPage />} />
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
        <Route path="/sales-stages/:id" element={<SalesStageDetailScreen />} />
        <Route path="/sales-stages" element={<SalesStageListScreen />} />
        <Route path="/customers" element={<CustomerListScreen />} />
        <Route path="/customers/:id" element={<CustomerDetailScreen />} />
        <Route path="/customer-groups" element={<CustomerGroupList />} />
        <Route path="/customer-groups/:id" element={<CustomerGroupDetail />} />
        <Route path="/price-lists" element={<PriceListList />} />
        <Route path="/price-lists/:id" element={<PriceListDetail />} />
        <Route path="/price-lists/new" element={<PriceListModal isOpen={true} onClose={() => window.history.back()} onSubmit={(data) => {
          if (data && (data.price_list_name || data.name)) {
            sessionStorage.setItem('newlyCreatedPriceList', data.price_list_name || data.name);
          }
        }} />} />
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
        <Route path="/accounts/:id" element={<AccountDetail />} />
        <Route path="/warehouses" element={<WarehouseList />} />
        <Route path="/warehouses/:id" element={<WarehouseDetail />} />
        <Route path='/contact-list' element={<ContactList />} />
        <Route path='/create-contact' element={<CreateContact />} />
        <Route path="/items/groups" element={<ItemGroupList />} />
        <Route path="/items/groups/:id" element={<ItemGroupDetail />} />
        <Route path="/items" element={<ItemList />} />
        <Route path="/items/:item_code" element={<ItemDetail />} />
        <Route path="/quotations/new" element={<CreateQuotation />} />
        <Route path="/quotations" element={<QuotationList />} />
        <Route path="/quotations/:id" element={<QuotationDetail />} />
        <Route path="/uom" element={<UOMList />} />
        <Route path="/uom/new" element={<UOMModal />} />
        <Route path="/uom/:id" element={<UOMDetail />} />
        <Route path="/uom/conversions" element={<UOMConversion />} />
        <Route path="/uom/items/:itemId" element={<ItemUOMConversion />} />
        <Route path='/create-supplier' element={<SupplierPage/>}/>
        <Route path='/suppliers/edit/:id' element={<SupplierPage/>}/>
        <Route path="/addresses/new" element={<AddressModal isOpen={true} onClose={() => window.history.back()} />} />
        <Route path="/supplier-list" element={<SupplierList />} />
        <Route path="/create-supplier-group" element={<SupplierGroup />} />
        <Route path="/supplier-details/:id" element={<SupplierDeatails/>}/>
        <Route path="/naming-series" element={<NamingSeries/>}/>
        <Route path="/supplier-group-list" element={<SupplierGroupList/>}/>
        <Route path="/supplier-group-list/:id" element={<SupplierGroupDetailsPage/>}/>
        <Route path="/addresses" element={<AddressList />} />
        <Route path="/addresses/:id" element={<AddressDetail />} />
        <Route path="/contact-list/:id" element={<ContactDetailsPage />} />
        <Route path="/users/create" element={<CreateUserModal isOpen={true} close={() => window.history.back()} />}/>
        <Route path="/create-source" element={<NewSourcePage isOpen={true} close={() => window.history.back()} />} />
        <Route path="/currencies/new" element={<CurrencyCreateForm  isOpen={true} close={() => window.history.back()} />} />
        <Route path="/territories/new" element={<NewTerritoryPage   isOpen={true} close={() => window.history.back()} />} />
        <Route path="/market-segments/new" element={<NewMarketSegmentPage isOpen={true} close={() => window.history.back()} />} />
        <Route path="/industries/new" element={<IndustryModal isOpen={true} close={() => window.history.back()} />} />
        <Route path="/states/new" element={<StateCreatePage   isOpen={true} close={() => window.history.back()} />} />
        <Route path="/opportunity-types/new" element={<OpportunityTypeModal isOpen={true} onClose={() => window.history.back()} />} />
        <Route path="/sales-stages/create" element={<SalesStageModal   isOpen={true} close={() => window.history.back()} />} />
        <Route path="/items/new" element={<ItemModal isOpen={true} onClose={() => window.history.back()}/>}/>
        <Route path="/customers/new" element={<CustomerModal isOpen={true} onClose={() => window.history.back()}/>}/>
        <Route path="/item-attributes" element={<ItemAttributeList />} />
        <Route path="/item-attributes/:id" element={<ItemAttributeDetail />} />
        <Route path="/cost-centers" element={<CostCenterList />} />
        <Route path="/cost-centers/:id" element={<CostCenterDetail />} />
        <Route path="/cost-centers/new" element={<CostCenterForm />} />
        <Route path="/sales-orders/new" element={<CreateSalesOrder />} />
        <Route path="/sales-orders" element={<ListSalesOrder />} />
        <Route path="/sales-orders/:id" element={<DetailsSalesOrder />} />
        <Route path="/create-customer" element={<CustomerModal isPage={true} />} />
        <Route path="/create-tax-category" element={<TaxCategoryModal />} />
        <Route path="/create-item" element={<ItemModal />} />
        <Route path="/create-project" element={<CreateProject />} />
        <Route path="/projects" element={<ListProject />} />
        <Route path="/projects/:id" element={<DetailProject   />} />
        <Route path='/create-payment-terms-template' element={<PaymentTermsTemplateModal  isOpen={true} onClose={() => window.history.back()}/>}/>
        <Route path="/project-templates/new" element={<CreateProjectTemplate />} />
        <Route path="/project-templates" element={<ListProjectTemplate />} />
        <Route path="/project-templates/:id" element={<DetailProjectTemplate />} />
        <Route path="/terms/new" element={<CreateTerms />} />
        <Route path="/terms" element={<ListTerms />} />
        <Route path="/terms/:id" element={<DetailTerms />} />
        <Route path="/sales-taxes-templates" element={<ListSalesTaxesTemplate />} />
        <Route path="/sales-taxes-templates/new" element={<CreateSalesTaxesTemplate />} />
        <Route path="/sales-taxes-templates/:id" element={<DetailSalesTaxesTemplate />} />


        <Route path="/print/:lead/:id" element={<UniversalPrintView />} />
      </Route>
    </Routes>
  )
}

export default UserRouter