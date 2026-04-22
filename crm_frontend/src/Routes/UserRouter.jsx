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
        <Route path="/sources/new" element={<NewSourcePage />} />
        <Route path="/companies" element={<CompanyCreationList />} />
        <Route path="/company/:id" element={<CompanyCreationDetails />} />
        <Route path="/countries" element={<CountryList />} />
    </Routes>
    </>
  )
}

export default UserRouter