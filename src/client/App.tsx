import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext.js'
import { LoginPage } from './pages/LoginPage.js'

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  // For now, just render children
  // This would check auth token in a real app
  return <>{children}</>
}

export function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/" element={<Navigate to="/login" replace />} />
          {/* More routes would go here for dashboard, tasks, etc. */}
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  )
}
