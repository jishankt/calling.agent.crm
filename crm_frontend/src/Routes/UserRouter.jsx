import { Route, Routes } from 'react-router-dom'
import LoginPage from '../Pages/LoginPage'

function UserRouter() {
  return (
    <>
    <Routes>
        <Route path='/' element={<LoginPage/>}/>
    </Routes>
    </>
  )
}

export default UserRouter