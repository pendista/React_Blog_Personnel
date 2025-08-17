import React, { useState, useEffect } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { useAuth } from '../../contexts/AuthContext'
import { authAPI } from '../../services/api'
import LoadingSpinner from '../../components/ui/LoadingSpinner'
import toast from 'react-hot-toast'

const OTPVerificationPage = () => {
  const [isLoading, setIsLoading] = useState(false)
  const [isResending, setIsResending] = useState(false)
  const [countdown, setCountdown] = useState(60)
  const [canResend, setCanResend] = useState(false)
  const { verifyOTP, resendOTP } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const phoneNumber = location.state?.phone_number
  const username = location.state?.username

  const {
    register,
    handleSubmit,
    formState: { errors },
    setError,
  } = useForm()

  // Rediriger si pas d'informations
  useEffect(() => {
    if (!phoneNumber || !username) {
      navigate('/register')
    }
  }, [phoneNumber, username, navigate])

  // Gestion du countdown
  useEffect(() => {
    if (countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000)
      return () => clearTimeout(timer)
    } else {
      setCanResend(true)
    }
  }, [countdown])

  const onSubmit = async (data) => {
    setIsLoading(true)
    try {
      const result = await verifyOTP({
        phone_number: phoneNumber,
        otp_code: data.otp_code,
      })
      
      if (result.success) {
        navigate('/dashboard')
      } else {
        setError('otp_code', { message: result.error })
      }
    } catch (error) {
      setError('root', { message: 'Une erreur est survenue' })
    } finally {
      setIsLoading(false)
    }
  }

  const handleResendOTP = async () => {
    setIsResending(true)
    try {
      const result = await resendOTP({ phone_number: phoneNumber })
      if (result.success) {
        setCountdown(60)
        setCanResend(false)
      }
    } catch (error) {
      toast.error('Erreur lors de l\'envoi du code')
    } finally {
      setIsResending(false)
    }
  }

  const maskedPhone = phoneNumber 
    ? phoneNumber.slice(0, -4).replace(/./g, '*') + phoneNumber.slice(-4)
    : ''

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        <div>
          <div className="mx-auto h-12 w-12 bg-primary-600 rounded-lg flex items-center justify-center">
            <span className="text-white font-bold text-xl">B</span>
          </div>
          <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
            Vérification OTP
          </h2>
          <p className="mt-2 text-center text-sm text-gray-600">
            Nous avons envoyé un code de vérification à{' '}
            <span className="font-medium">{maskedPhone}</span>
          </p>
        </div>

        <form className="mt-8 space-y-6" onSubmit={handleSubmit(onSubmit)}>
          <div className="space-y-4">
            {/* Code OTP */}
            <div className="form-group">
              <label htmlFor="otp_code" className="form-label">
                Code de vérification
              </label>
              <input
                id="otp_code"
                type="text"
                maxLength="4"
                className="form-input text-center text-2xl tracking-widest font-mono"
                placeholder="0000"
                {...register('otp_code', {
                  required: 'Le code OTP est requis',
                  pattern: {
                    value: /^[0-9]{4}$/,
                    message: 'Le code doit contenir exactement 4 chiffres'
                  }
                })}
              />
              {errors.otp_code && (
                <p className="form-error">{errors.otp_code.message}</p>
              )}
            </div>
          </div>

          {/* Erreur générale */}
          {errors.root && (
            <div className="rounded-md bg-red-50 p-4">
              <p className="text-sm text-red-800">{errors.root.message}</p>
            </div>
          )}

          {/* Bouton de vérification */}
          <div>
            <button
              type="submit"
              disabled={isLoading}
              className="btn btn-primary btn-lg w-full"
            >
              {isLoading ? (
                <>
                  <LoadingSpinner size="sm" className="mr-2" />
                  Vérification en cours...
                </>
              ) : (
                'Vérifier le code'
              )}
            </button>
          </div>

          {/* Renvoyer le code */}
          <div className="text-center">
            <p className="text-sm text-gray-600">
              Vous n'avez pas reçu le code ?{' '}
              {canResend ? (
                <button
                  type="button"
                  onClick={handleResendOTP}
                  disabled={isResending}
                  className="font-medium text-primary-600 hover:text-primary-500"
                >
                  {isResending ? 'Envoi...' : 'Renvoyer le code'}
                </button>
              ) : (
                <span className="text-gray-400">
                  Renvoyer dans {countdown}s
                </span>
              )}
            </p>
          </div>
        </form>
      </div>
    </div>
  )
}

export default OTPVerificationPage