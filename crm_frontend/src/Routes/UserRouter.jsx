import { Route, Routes } from 'react-router-dom'
import LoginPage from '../Pages/LoginPage'
import DashboardPage from '../Pages/DashboardPage'
import LeadListPage from '../Pages/LeadListPage'
import OpportunityPage from '../Pages/OpportunityPage'


function UserRouter() {
  return (
    <>
    <Routes>
        <Route path='/' element={<LoginPage/>}/>
        <Route path='/dashboard' element={<DashboardPage/>}/>
        <Route path='/leadlist' element={<LeadListPage/>}/>
        <Route path='/opportunity' element={<OpportunityPage/>}/>
    </Routes>
    </>
  )
}

export default UserRouter