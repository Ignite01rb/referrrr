// src/App.jsx
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './hooks/useAuth'

import Landing from './pages/Landing'
import Login from './pages/Login'
import Register from './pages/Register'
import ResetPassword from './pages/ResetPassword'
import Dashboard from './pages/Dashboard'
import Profile from './pages/Profile'
import Checklist from './pages/Checklist'
import TemplatesBuilder from './pages/TemplateBuilder'
import MessageScorer from './pages/MessageScorer'
import GoalTracker from './pages/GoalTracker'
import Generate from './pages/Generate'

function PrivateRoute({ children }) {
  const { user, loading } = useAuth()
  if (loading) return null
  return user ? children : <Navigate to="/login" replace />
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public */}
          <Route path="/"               element={<Landing />} />
          <Route path="/login"          element={<Login />} />
          <Route path="/register"       element={<Register />} />
          <Route path="/auth"           element={<Navigate to="/login" replace />} />
          <Route path="/reset-password" element={<ResetPassword />} />

          {/* Protected */}
          <Route path="/dashboard"      element={<PrivateRoute><Dashboard /></PrivateRoute>} />
          <Route path="/profile"        element={<PrivateRoute><Profile /></PrivateRoute>} />
          <Route path="/settings"       element={<PrivateRoute><Navigate to="/profile" replace /></PrivateRoute>} />
          <Route path="/checklist"      element={<PrivateRoute><Checklist /></PrivateRoute>} />
          <Route path="/templates"      element={<PrivateRoute><TemplatesBuilder /></PrivateRoute>} />
          <Route path="/scorer"         element={<PrivateRoute><MessageScorer /></PrivateRoute>} />
          <Route path="/goals"          element={<PrivateRoute><GoalTracker /></PrivateRoute>} />
          <Route path="/generate"       element={<PrivateRoute><Generate /></PrivateRoute>} />

          {/* Fallback */}
          <Route path="*"               element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}
