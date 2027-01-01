import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App'
import { AuthProvider } from './auth'
import { PaletteProvider } from './palette'
import { Theme3DProvider } from './theme3d'
import { ToastProvider } from './components/Toast'
import { I18nProvider } from './i18n'
import './styles.css'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <I18nProvider>
        <PaletteProvider>
          <AuthProvider>
            <Theme3DProvider>
              <ToastProvider>
                <App />
              </ToastProvider>
            </Theme3DProvider>
          </AuthProvider>
        </PaletteProvider>
      </I18nProvider>
    </BrowserRouter>
  </StrictMode>,
)
