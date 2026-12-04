import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './utils/disableNumberInputScroll'

if (typeof document !== 'undefined') {
  document.addEventListener('click', (e) => {
    const el = e.target;
    if (
      el &&
      el.tagName === 'INPUT' &&
      (el.type === 'date' || el.type === 'datetime-local') &&
      !el.disabled &&
      !el.readOnly &&
      typeof el.showPicker === 'function'
    ) {
      try {
        el.showPicker();
      } catch {
        // Ignore if browser blocks showPicker outside user gesture
      }
    }
  });
}
import App from './App.jsx'
import 'bootstrap/dist/css/bootstrap.min.css';
import './index.css';
import './light-theme.css';


createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
