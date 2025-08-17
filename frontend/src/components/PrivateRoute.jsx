import React from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'

const PrivateRoute = ({ children }) => {
  const { isAuthenticated, isLoading } = useAuth()
  const location = useLocation()

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="loading-spinner h-8 w-8" />
      </div>
    )
  }

  if (!isAuthenticated) {
    // Sauvegarder la location actuelle pour rediriger après connexion
    return <Navigate to="/login" state={{ from: location }} replace />
  }

  return children
}

export default PrivateRoute