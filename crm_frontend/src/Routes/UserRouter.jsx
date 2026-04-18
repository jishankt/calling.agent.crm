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


function UserRouter() {
  return (
    <>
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
    </Routes>
    </>
  )
}

export default UserRouter