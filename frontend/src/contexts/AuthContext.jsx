import React, { createContext, useContext, useReducer, useEffect } from 'react'
import Cookies from 'js-cookie'
import { authAPI } from '../services/api'
import toast from 'react-hot-toast'

const AuthContext = createContext()

const initialState = {
  user: null,
  token: null,
  isLoading: true,
  isAuthenticated: false,
}

const authReducer = (state, action) => {
  switch (action.type) {
    case 'SET_LOADING':
      return { ...state, isLoading: action.payload }
    case 'LOGIN_SUCCESS':
      return {
        ...state,
        user: action.payload.user,
        token: action.payload.token,
        isAuthenticated: true,
        isLoading: false,
      }
    case 'LOGOUT':
      return {
        ...state,
        user: null,
        token: null,
        isAuthenticated: false,
        isLoading: false,
      }
    case 'UPDATE_USER':
      return {
        ...state,
        user: { ...state.user, ...action.payload },
      }
    default:
      return state
  }
}

export const AuthProvider = ({ children }) => {
  const [state, dispatch] = useReducer(authReducer, initialState)

  useEffect(() => {
    const initAuth = async () => {
      const token = Cookies.get('auth_token')
      
      if (token) {
        try {
          const response = await authAPI.getProfile()
          dispatch({
            type: 'LOGIN_SUCCESS',
            payload: {
              user: response.data,
              token,
            },
          })
        } catch (error) {
          Cookies.remove('auth_token')
          dispatch({ type: 'LOGOUT' })
        }
      } else {
        dispatch({ type: 'SET_LOADING', payload: false })
      }
    }

    initAuth()
  }, [])

  const login = async (credentials) => {
    try {
      const response = await authAPI.login(credentials)
      const { token, user } = response.data
      
      Cookies.set('auth_token', token, { expires: 7 }) // 7 jours
      dispatch({
        type: 'LOGIN_SUCCESS',
        payload: { user, token },
      })
      
      toast.success('Connexion réussie !')
      return { success: true }
    } catch (error) {
      const message = error.response?.data?.message || 'Erreur de connexion'
      toast.error(message)
      return { success: false, error: message }
    }
  }

  const register = async (userData) => {
    try {
      console.log('Données envoyées pour inscription:', userData)
      const response = await authAPI.register(userData)
      
      // Afficher le code OTP en mode développement
      if (response.data.debug_otp) {
        console.log('🔐 CODE OTP (DÉVELOPPEMENT):', response.data.debug_otp)
        toast.success(`Inscription réussie ! Code OTP: ${response.data.debug_otp}`, {
          duration: 10000,
        })
      } else {
        toast.success('Inscription réussie ! Vérifiez votre code OTP.')
      }
      
      return { success: true, data: response.data }
    } catch (error) {
      console.error('Erreur d\'inscription:', error.response?.data)
      const message = error.response?.data?.message || 'Erreur d\'inscription'
      toast.error(message)
      return { success: false, error: error.response?.data }
    }
  }

  const verifyOTP = async (otpData) => {
    try {
      const response = await authAPI.verifyOTP(otpData)
      const { token, user } = response.data
      
      Cookies.set('auth_token', token, { expires: 7 })
      dispatch({
        type: 'LOGIN_SUCCESS',
        payload: { user, token },
      })
      
      toast.success('Vérification réussie !')
      return { success: true }
    } catch (error) {
      const message = error.response?.data?.message || 'Code OTP invalide'
      toast.error(message)
      return { success: false, error: message }
    }
  }

  const resendOTP = async (data) => {
    try {
      const response = await authAPI.resendOTP(data)
      
      // Afficher le code OTP en mode développement
      if (response.data.debug_otp) {
        console.log('🔐 NOUVEAU CODE OTP (DÉVELOPPEMENT):', response.data.debug_otp)
        toast.success(`Nouveau code OTP: ${response.data.debug_otp}`, {
          duration: 10000,
        })
      } else {
        toast.success('Nouveau code OTP envoyé.')
      }
      
      return { success: true, data: response.data }
    } catch (error) {
      const message = error.response?.data?.message || 'Erreur lors de l\'envoi'
      toast.error(message)
      return { success: false, error: message }
    }
  }

  const logout = async () => {
    try {
      await authAPI.logout()
    } catch (error) {
      console.error('Erreur lors de la déconnexion:', error)
    } finally {
      Cookies.remove('auth_token')
      dispatch({ type: 'LOGOUT' })
      toast.success('Déconnexion réussie')
    }
  }

  const updateUser = (userData) => {
    dispatch({ type: 'UPDATE_USER', payload: userData })
  }

  const value = {
    ...state,
    login,
    register,
    verifyOTP,
    resendOTP,
    logout,
    updateUser,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth doit être utilisé dans AuthProvider')
  }
  return context
}