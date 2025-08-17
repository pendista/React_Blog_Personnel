import React from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from './contexts/AuthContext'
import Layout from './components/Layout/Layout'
import PrivateRoute from './components/PrivateRoute'
import LoadingSpinner from './components/ui/LoadingSpinner'

// Pages d'authentification
import LoginPage from './pages/auth/LoginPage'
import RegisterPage from './pages/auth/RegisterPage'
import OTPVerificationPage from './pages/auth/OTPVerificationPage'

// Pages principales
import HomePage from './pages/HomePage'
import ArticlesPage from './pages/articles/ArticlesPage'
import ArticleDetailPage from './pages/articles/ArticleDetailPage'
import CreateArticlePage from './pages/articles/CreateArticlePage'
import ProfilePage from './pages/profile/ProfilePage'
import DashboardPage from './pages/DashboardPage'
import FriendsPage from './pages/friends/FriendsPage'
import NotFoundPage from './pages/NotFoundPage'

function App() {
  const { isLoading, isAuthenticated } = useAuth()

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    )
  }

  return (
    <Routes>
      {/* Routes publiques */}
      <Route path="/login" element={
        !isAuthenticated ? <LoginPage /> : <Navigate to="/dashboard" replace />
      } />
      <Route path="/register" element={
        !isAuthenticated ? <RegisterPage /> : <Navigate to="/dashboard" replace />
      } />
      <Route path="/verify-otp" element={<OTPVerificationPage />} />

      {/* Routes avec layout */}
      <Route path="/" element={<Layout />}>
        <Route index element={<HomePage />} />
        
        {/* Articles */}
        <Route path="articles" element={<ArticlesPage />} />
        <Route path="articles/:id" element={<ArticleDetailPage />} />
        
        {/* Routes privées */}
        <Route path="dashboard" element={
          <PrivateRoute>
            <DashboardPage />
          </PrivateRoute>
        } />
        <Route path="create-article" element={
          <PrivateRoute>
            <CreateArticlePage />
          </PrivateRoute>
        } />
        <Route path="profile" element={
          <PrivateRoute>
            <ProfilePage />
          </PrivateRoute>
        } />
        <Route path="friends" element={
          <PrivateRoute>
            <FriendsPage />
          </PrivateRoute>
        } />
        
        {/* Page 404 */}
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  )
}

export default App