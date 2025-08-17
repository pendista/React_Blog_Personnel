import React, { useState } from 'react'
import { useAuth } from '../../contexts/AuthContext'
import { useForm } from 'react-hook-form'
import { useMutation } from 'react-query'
import { authAPI } from '../../services/api'
import LoadingSpinner from '../../components/ui/LoadingSpinner'
import toast from 'react-hot-toast'
import {
  UserIcon,
  PhotoIcon,
  EyeIcon,
  EyeSlashIcon,
} from '@heroicons/react/24/outline'

const ProfilePage = () => {
  const { user, updateUser } = useAuth()
  const [activeTab, setActiveTab] = useState('profile')
  const [showCurrentPassword, setShowCurrentPassword] = useState(false)
  const [showNewPassword, setShowNewPassword] = useState(false)

  // Formulaire de profil
  const {
    register: registerProfile,
    handleSubmit: handleSubmitProfile,
    formState: { errors: profileErrors },
  } = useForm({
    defaultValues: {
      full_name: user?.full_name || '',
      username: user?.username || '',
      email: user?.email || '',
      phone_number: user?.phone_number || '',
      bio: user?.bio || '',
      date_of_birth: user?.date_of_birth || '',
    },
  })

  // Formulaire de mot de passe
  const {
    register: registerPassword,
    handleSubmit: handleSubmitPassword,
    formState: { errors: passwordErrors },
    reset: resetPassword,
  } = useForm()

  // Mutation pour mettre à jour le profil
  const updateProfileMutation = useMutation(
    (profileData) => authAPI.updateProfile(profileData),
    {
      onSuccess: (response) => {
        updateUser(response.data)
        toast.success('Profil mis à jour avec succès')
      },
      onError: (error) => {
        toast.error(error.response?.data?.message || 'Erreur lors de la mise à jour')
      },
    }
  )

  // Mutation pour changer le mot de passe
  const changePasswordMutation = useMutation(
    (passwordData) => authAPI.changePassword(passwordData),
    {
      onSuccess: () => {
        toast.success('Mot de passe modifié avec succès')
        resetPassword()
      },
      onError: (error) => {
        toast.error(error.response?.data?.message || 'Erreur lors du changement de mot de passe')
      },
    }
  )

  const onSubmitProfile = async (data) => {
    const formData = new FormData()
    
    // Ajouter tous les champs
    Object.keys(data).forEach((key) => {
      if (data[key] !== null && data[key] !== undefined && data[key] !== '') {
        formData.append(key, data[key])
      }
    })

    // Ajouter l'image de profil si elle a été modifiée
    const fileInput = document.getElementById('profile_picture')
    if (fileInput.files[0]) {
      formData.append('profile_picture', fileInput.files[0])
    }

    updateProfileMutation.mutate(formData)
  }

  const onSubmitPassword = (data) => {
    changePasswordMutation.mutate(data)
  }

  const tabs = [
    { id: 'profile', label: 'Informations personnelles' },
    { id: 'password', label: 'Mot de passe' },
  ]

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-gray-900">Mon profil</h1>
          <p className="text-gray-600">
            Gérez vos informations personnelles et vos paramètres de compte.
          </p>
        </div>

        <div className="card overflow-hidden">
          {/* Onglets */}
          <div className="border-b border-gray-200">
            <nav className="-mb-px flex space-x-8 px-6">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`py-4 px-1 border-b-2 font-medium text-sm ${
                    activeTab === tab.id
                      ? 'border-primary-500 text-primary-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </nav>
          </div>

          <div className="p-6">
            {/* Onglet Profil */}
            {activeTab === 'profile' && (
              <form onSubmit={handleSubmitProfile(onSubmitProfile)} className="space-y-6">
                {/* Photo de profil */}
                <div className="flex items-center space-x-6">
                  <div className="flex-shrink-0">
                    {user?.profile_picture ? (
                      <img
                        src={user.profile_picture}
                        alt={user.full_name}
                        className="w-20 h-20 rounded-full object-cover"
                      />
                    ) : (
                      <div className="w-20 h-20 bg-gray-300 rounded-full flex items-center justify-center">
                        <UserIcon className="h-8 w-8 text-gray-600" />
                      </div>
                    )}
                  </div>
                  <div>
                    <label
                      htmlFor="profile_picture"
                      className="btn btn-outline btn-sm cursor-pointer"
                    >
                      <PhotoIcon className="h-4 w-4 mr-2" />
                      Changer la photo
                    </label>
                    <input
                      id="profile_picture"
                      type="file"
                      accept="image/*"
                      className="sr-only"
                    />
                    <p className="text-xs text-gray-500 mt-1">
                      JPG, PNG jusqu'à 2MB
                    </p>
                  </div>
                </div>

                {/* Informations personnelles */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="form-group">
                    <label htmlFor="full_name" className="form-label">
                      Nom complet *
                    </label>
                    <input
                      id="full_name"
                      type="text"
                      className="form-input"
                      {...registerProfile('full_name', {
                        required: 'Le nom complet est requis',
                      })}
                    />
                    {profileErrors.full_name && (
                      <p className="form-error">{profileErrors.full_name.message}</p>
                    )}
                  </div>

                  <div className="form-group">
                    <label htmlFor="username" className="form-label">
                      Nom d'utilisateur *
                    </label>
                    <input
                      id="username"
                      type="text"
                      className="form-input"
                      {...registerProfile('username', {
                        required: 'Le nom d\'utilisateur est requis',
                      })}
                    />
                    {profileErrors.username && (
                      <p className="form-error">{profileErrors.username.message}</p>
                    )}
                  </div>

                  <div className="form-group">
                    <label htmlFor="email" className="form-label">
                      Email *
                    </label>
                    <input
                      id="email"
                      type="email"
                      className="form-input"
                      {...registerProfile('email', {
                        required: 'L\'email est requis',
                        pattern: {
                          value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                          message: 'Adresse email invalide',
                        },
                      })}
                    />
                    {profileErrors.email && (
                      <p className="form-error">{profileErrors.email.message}</p>
                    )}
                  </div>

                  <div className="form-group">
                    <label htmlFor="phone_number" className="form-label">
                      Téléphone *
                    </label>
                    <input
                      id="phone_number"
                      type="tel"
                      className="form-input"
                      {...registerProfile('phone_number', {
                        required: 'Le numéro de téléphone est requis',
                        pattern: {
                          value: /^(\+221[0-9]{9}|[0-9]{9})$/,
                          message: 'Format de téléphone sénégalais requis (ex: +221123456789 ou 123456789)'
                        }
                      })}
                    />
                    {profileErrors.phone_number && (
                      <p className="form-error">{profileErrors.phone_number.message}</p>
                    )}
                  </div>

                  <div className="form-group md:col-span-2">
                    <label htmlFor="date_of_birth" className="form-label">
                      Date de naissance
                    </label>
                    <input
                      id="date_of_birth"
                      type="date"
                      className="form-input"
                      {...registerProfile('date_of_birth')}
                    />
                  </div>
                </div>

                {/* Biographie */}
                <div className="form-group">
                  <label htmlFor="bio" className="form-label">
                    Biographie
                  </label>
                  <textarea
                    id="bio"
                    rows={4}
                    className="form-textarea"
                    placeholder="Parlez-nous de vous..."
                    {...registerProfile('bio')}
                  />
                </div>

                {/* Actions */}
                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={updateProfileMutation.isLoading}
                    className="btn btn-primary"
                  >
                    {updateProfileMutation.isLoading ? (
                      <>
                        <LoadingSpinner size="sm" className="mr-2" />
                        Mise à jour...
                      </>
                    ) : (
                      'Sauvegarder les modifications'
                    )}
                  </button>
                </div>
              </form>
            )}

            {/* Onglet Mot de passe */}
            {activeTab === 'password' && (
              <form onSubmit={handleSubmitPassword(onSubmitPassword)} className="space-y-6">
                <div className="max-w-lg space-y-4">
                  <div className="form-group">
                    <label htmlFor="old_password" className="form-label">
                      Mot de passe actuel *
                    </label>
                    <div className="relative">
                      <input
                        id="old_password"
                        type={showCurrentPassword ? 'text' : 'password'}
                        className="form-input pr-10"
                        {...registerPassword('old_password', {
                          required: 'Le mot de passe actuel est requis',
                        })}
                      />
                      <button
                        type="button"
                        className="absolute inset-y-0 right-0 pr-3 flex items-center"
                        onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                      >
                        {showCurrentPassword ? (
                          <EyeSlashIcon className="h-5 w-5 text-gray-400" />
                        ) : (
                          <EyeIcon className="h-5 w-5 text-gray-400" />
                        )}
                      </button>
                    </div>
                    {passwordErrors.old_password && (
                      <p className="form-error">{passwordErrors.old_password.message}</p>
                    )}
                  </div>

                  <div className="form-group">
                    <label htmlFor="new_password" className="form-label">
                      Nouveau mot de passe *
                    </label>
                    <div className="relative">
                      <input
                        id="new_password"
                        type={showNewPassword ? 'text' : 'password'}
                        className="form-input pr-10"
                        {...registerPassword('new_password', {
                          required: 'Le nouveau mot de passe est requis',
                          minLength: {
                            value: 8,
                            message: 'Le mot de passe doit contenir au moins 8 caractères',
                          },
                        })}
                      />
                      <button
                        type="button"
                        className="absolute inset-y-0 right-0 pr-3 flex items-center"
                        onClick={() => setShowNewPassword(!showNewPassword)}
                      >
                        {showNewPassword ? (
                          <EyeSlashIcon className="h-5 w-5 text-gray-400" />
                        ) : (
                          <EyeIcon className="h-5 w-5 text-gray-400" />
                        )}
                      </button>
                    </div>
                    {passwordErrors.new_password && (
                      <p className="form-error">{passwordErrors.new_password.message}</p>
                    )}
                  </div>
                </div>

                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={changePasswordMutation.isLoading}
                    className="btn btn-primary"
                  >
                    {changePasswordMutation.isLoading ? (
                      <>
                        <LoadingSpinner size="sm" className="mr-2" />
                        Modification...
                      </>
                    ) : (
                      'Changer le mot de passe'
                    )}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default ProfilePage