import { Route, Routes } from 'react-router-dom'
import LoginPage from '../Pages/LoginPage'
import DashboardPage from '../Pages/DashboardPage'
import LeadListPage from '../Pages/LeadListPage'
import LeadScreen from '../components/lead/LeadScreen'
import OpportunityPage from '../Pages/OpportunityPage'
import UserListScreen from '../components/user/UserListScreen'


function UserRouter() {
  return (
    <>
    <Routes>
        <Route path='/' element={<LoginPage/>}/>
        <Route path='/dashboard' element={<DashboardPage/>}/>
        <Route path='/leadlist' element={<LeadListPage/>}/>
        <Route path='/lead/:id' element={<LeadScreen/>}/>
        <Route path='/opportunity' element={<OpportunityPage/>}/>
        <Route path="/users" element={<UserListScreen currentModule="users" />} />
    </Routes>
    </>
  )
}

export default UserRouter