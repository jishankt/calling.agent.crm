import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './utils/disableNumberInputScroll'
import App from './App.jsx'
import 'bootstrap/dist/css/bootstrap.min.css';
import './index.css';
import './light-theme.css';


createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
