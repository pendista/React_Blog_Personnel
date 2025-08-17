import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { useAuth } from '../../contexts/AuthContext'
import LoadingSpinner from '../../components/ui/LoadingSpinner'
import { EyeIcon, EyeSlashIcon } from '@heroicons/react/24/outline'

const RegisterPage = () => {
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const { register: registerUser } = useAuth()
  const navigate = useNavigate()

  const {
    register,
    handleSubmit,
    formState: { errors },
    setError,
    watch,
  } = useForm()

  const password = watch('password')

  const onSubmit = async (data) => {
    setIsLoading(true)
    try {
      // Inclure confirm_password pour la validation côté serveur
      const result = await registerUser(data)
      
      if (result.success) {
        navigate('/verify-otp', { 
          state: { 
            phone_number: data.phone_number,
            username: data.username 
          } 
        })
      } else {
        // Gérer les erreurs spécifiques du backend
        if (result.error) {
          console.error('Erreurs de validation:', result.error)
          
          // Si c'est un objet d'erreurs de champs
          if (typeof result.error === 'object' && !Array.isArray(result.error)) {
            Object.keys(result.error).forEach(field => {
              const errorMessage = Array.isArray(result.error[field]) 
                ? result.error[field][0] 
                : result.error[field]
              
              setError(field, { message: errorMessage })
            })
          } else {
            // Erreur générale
            setError('root', { 
              message: typeof result.error === 'string' 
                ? result.error 
                : 'Erreur lors de l\'inscription' 
            })
          }
        }
      }
    } catch (error) {
      setError('root', { message: 'Une erreur est survenue' })
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        <div>
          <div className="mx-auto h-12 w-12 bg-primary-600 rounded-lg flex items-center justify-center">
            <span className="text-white font-bold text-xl">B</span>
          </div>
          <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
            Créer votre compte
          </h2>
          <p className="mt-2 text-center text-sm text-gray-600">
            Ou{' '}
            <Link
              to="/login"
              className="font-medium text-primary-600 hover:text-primary-500"
            >
              connectez-vous à votre compte existant
            </Link>
          </p>
        </div>

        <form className="mt-8 space-y-6" onSubmit={handleSubmit(onSubmit)}>
          <div className="space-y-4">
            {/* Nom complet */}
            <div className="form-group">
              <label htmlFor="full_name" className="form-label">
                Nom complet
              </label>
              <input
                id="full_name"
                type="text"
                autoComplete="name"
                className="form-input"
                placeholder="Votre nom complet"
                {...register('full_name', {
                  required: 'Le nom complet est requis',
                  minLength: {
                    value: 2,
                    message: 'Le nom doit contenir au moins 2 caractères'
                  }
                })}
              />
              {errors.full_name && (
                <p className="form-error">{errors.full_name.message}</p>
              )}
            </div>

            {/* Nom d'utilisateur */}
            <div className="form-group">
              <label htmlFor="username" className="form-label">
                Nom d'utilisateur
              </label>
              <input
                id="username"
                type="text"
                autoComplete="username"
                className="form-input"
                placeholder="Choisissez un nom d'utilisateur"
                {...register('username', {
                  required: 'Le nom d\'utilisateur est requis',
                  minLength: {
                    value: 3,
                    message: 'Le nom d\'utilisateur doit contenir au moins 3 caractères'
                  },
                  pattern: {
                    value: /^[a-zA-Z0-9_]+$/,
                    message: 'Seules les lettres, chiffres et underscores sont autorisés'
                  }
                })}
              />
              {errors.username && (
                <p className="form-error">{errors.username.message}</p>
              )}
            </div>

            {/* Email */}
            <div className="form-group">
              <label htmlFor="email" className="form-label">
                Adresse email
              </label>
              <input
                id="email"
                type="email"
                autoComplete="email"
                className="form-input"
                placeholder="votre@email.com"
                {...register('email', {
                  required: 'L\'email est requis',
                  pattern: {
                    value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                    message: 'Adresse email invalide'
                  }
                })}
              />
              {errors.email && (
                <p className="form-error">{errors.email.message}</p>
              )}
            </div>

            {/* Numéro de téléphone */}
            <div className="form-group">
              <label htmlFor="phone_number" className="form-label">
                Numéro de téléphone
              </label>
              <input
                id="phone_number"
                type="tel"
                autoComplete="tel"
                className="form-input"
                placeholder="+221123456789"
                {...register('phone_number', {
                  required: 'Le numéro de téléphone est requis',
                  pattern: {
                    value: /^(\+221[0-9]{9}|[0-9]{9})$/,
                    message: 'Format de téléphone sénégalais requis (ex: +221123456789 ou 123456789)'
                  }
                })}
              />
              {errors.phone_number && (
                <p className="form-error">{errors.phone_number.message}</p>
              )}
              <p className="text-xs text-gray-500 mt-1">
                Formats acceptés : +221771234567 ou 771234567 (Sénégal)
              </p>
            </div>

            {/* Mot de passe */}
            <div className="form-group">
              <label htmlFor="password" className="form-label">
                Mot de passe
              </label>
              <div className="relative">
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  className="form-input pr-10"
                  placeholder="Choisissez un mot de passe"
                  {...register('password', {
                    required: 'Le mot de passe est requis',
                    minLength: {
                      value: 8,
                      message: 'Le mot de passe doit contenir au moins 8 caractères'
                    }
                  })}
                />
                <button
                  type="button"
                  className="absolute inset-y-0 right-0 pr-3 flex items-center"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? (
                    <EyeSlashIcon className="h-5 w-5 text-gray-400" />
                  ) : (
                    <EyeIcon className="h-5 w-5 text-gray-400" />
                  )}
                </button>
              </div>
              {errors.password && (
                <p className="form-error">{errors.password.message}</p>
              )}
            </div>

            {/* Confirmation mot de passe */}
            <div className="form-group">
              <label htmlFor="confirm_password" className="form-label">
                Confirmer le mot de passe
              </label>
              <div className="relative">
                <input
                  id="confirm_password"
                  type={showConfirmPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  className="form-input pr-10"
                  placeholder="Confirmez votre mot de passe"
                  {...register('confirm_password', {
                    required: 'La confirmation du mot de passe est requise',
                    validate: (value) =>
                      value === password || 'Les mots de passe ne correspondent pas'
                  })}
                />
                <button
                  type="button"
                  className="absolute inset-y-0 right-0 pr-3 flex items-center"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                >
                  {showConfirmPassword ? (
                    <EyeSlashIcon className="h-5 w-5 text-gray-400" />
                  ) : (
                    <EyeIcon className="h-5 w-5 text-gray-400" />
                  )}
                </button>
              </div>
              {errors.confirm_password && (
                <p className="form-error">{errors.confirm_password.message}</p>
              )}
            </div>
          </div>

          {/* Erreur générale */}
          {errors.root && (
            <div className="rounded-md bg-red-50 p-4">
              <p className="text-sm text-red-800">{errors.root.message}</p>
            </div>
          )}

          {/* Bouton d'inscription */}
          <div>
            <button
              type="submit"
              disabled={isLoading}
              className="btn btn-primary btn-lg w-full"
            >
              {isLoading ? (
                <>
                  <LoadingSpinner size="sm" className="mr-2" />
                  Inscription en cours...
                </>
              ) : (
                'S\'inscrire'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default RegisterPage