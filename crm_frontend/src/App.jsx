import { BrowserRouter, Route, Routes } from "react-router-dom"
import { GoogleOAuthProvider } from "@react-oauth/google";
import UserRouter from "./Routes/UserRouter"
import UniversalPrintView from './components/PrintFormat/UniversalPrintView';
import { ConfirmDialogProvider } from './components/context/ConfirmDialogContext';
import { GlobalClientScriptProvider } from './clientScriptEngine';
import { PermissionProvider } from './components/context/PermissionContext';

// ✅ Only client_id used here — client_secret stays in backend (secure)
const GOOGLE_CLIENT_ID = "60408562669-n7he1i1njmee8733kpclhrjv285ak9lo.apps.googleusercontent.com";

function App() {
  return (
    <GoogleOAuthProvider clientId={GOOGLE_CLIENT_ID}>
      <PermissionProvider>
        <ConfirmDialogProvider>
          <BrowserRouter basename="/crm">
            <GlobalClientScriptProvider>
              <Routes>
                <Route path="/*" element={<UserRouter />} />
              </Routes>
            </GlobalClientScriptProvider>
          </BrowserRouter>
        </ConfirmDialogProvider>
      </PermissionProvider>
    </GoogleOAuthProvider>
  )
}

export default App
