import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { BrowserRouter } from 'react-router-dom'
import { AuthProvider, useAuth } from './contexts/AuthContext.jsx'
import { PortalSettingsProvider } from './contexts/PortalSettingsContext.jsx'
import { Toaster } from 'react-hot-toast'

// Wrapper agar PortalSettingsProvider bisa akses useAuth
function AppWithProviders() {
  const { profile } = useAuth()
  return (
    <PortalSettingsProvider activeRole={profile?.role}>
      <App />
      <Toaster position="top-right" toastOptions={{ duration: 3000 }} />
    </PortalSettingsProvider>
  )
}

const root = document.getElementById('root')

if (!root) {
  document.body.innerHTML = '<h1 style="color:red">ERROR: #root element tidak ditemukan!</h1>'
} else {
  createRoot(root).render(
    <StrictMode>
      <BrowserRouter>
        <AuthProvider>
          <AppWithProviders />
        </AuthProvider>
      </BrowserRouter>
    </StrictMode>
  )
}
