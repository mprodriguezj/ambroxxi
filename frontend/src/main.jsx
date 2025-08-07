import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import './contexts/LanguageContext'; // importa para inicializar i18next

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)