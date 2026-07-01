import { BrowserRouter, Route, Routes } from "react-router-dom"
import { GoogleOAuthProvider } from "@react-oauth/google"
import UserRouter from "./Routes/UserRouter"
import UniversalPrintView from './components/PrintFormat/UniversalPrintView';

// ✅ Only client_id used here — client_secret stays in backend (secure)
const GOOGLE_CLIENT_ID = "60408562669-n7he1i1njmee8733kpclhrjv285ak9lo.apps.googleusercontent.com";

function App() {
  return (
    <GoogleOAuthProvider clientId={GOOGLE_CLIENT_ID}>
      <BrowserRouter>
        <Routes>
          <Route path="/*" element={<UserRouter/>}/>
        </Routes>
      </BrowserRouter>
    </GoogleOAuthProvider>
  )
}

export default App
