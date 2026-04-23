import { Route, Routes } from 'react-router-dom'
import LoginPage from '../Pages/LoginPage'
import DashboardPage from '../Pages/DashboardPage'
import LeadListPage from '../Pages/LeadListPage'
import LeadScreen from '../components/lead/LeadScreen'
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


function UserRouter() {
  return (
    <>
    <Navbar />
    <Routes>
        <Route path='/' element={<LoginPage/>}/>
        <Route path='/dashboard' element={<DashboardPage/>}/>
        <Route path='/leadlist' element={<LeadListPage/>}/>
        <Route path='/lead/:id' element={<LeadScreen/>}/>
        <Route path='/opportunity' element={<OpportunityPage/>}/>
        <Route path="/opportunity/:id" element={<OpportunityScreen/>} />
         <Route path="/users" element={<UserListScreen currentModule="users" />} />
        <Route path="/users/:userId" element={<UserDetailPage />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        <Route path="/genders/new" element={<NewGenderPage />} />
        <Route path="/salutations/new" element={<AddSalutation />} />
        <Route path="/salutations/:id" element={<SalutationDetailPage />} />
        <Route path="/salutations" element={<SalutationListPage />} />
        <Route path="/sources" element={<SourceListPage />} />
        <Route path="/sources/new" element={<NewSourcePage />} />
        <Route path="/companies" element={<CompanyCreationList />} />
        <Route path="/company/:id" element={<CompanyCreationDetails />} />
        <Route path="/countries" element={<CountryList />} />
        <Route path="/countries/new" element={<CountryCreateForm />} />
        <Route path="/countries/:id" element={<CountryDetailsPage />} />
        <Route path="/genders" element={<GenderListPage />} />
        <Route path="/genders/:id" element={<GenderDetailPage />} />
        <Route path="/currencies" element={<CurrencyList />} />
        <Route path="/currencies/new" element={<CurrencyCreateForm />} />
        <Route path="/currencies/:id" element={<CurrencyDetailsPage />} />
        <Route path="/territories" element={<TerritoryListPage />} />
        <Route path="/territories/new" element={<NewTerritoryPage />} />
        <Route path="/territories/:id" element={<TerritoryDetailPage />} />
    </Routes>
    </>
  )
}

export default UserRouter