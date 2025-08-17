import React, { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from 'react-query'
import { friendsAPI } from '../../services/api'
import LoadingSpinner from '../../components/ui/LoadingSpinner'
import toast from 'react-hot-toast'
import {
  UsersIcon,
  MagnifyingGlassIcon,
  UserPlusIcon,
  CheckIcon,
  XMarkIcon,
  NoSymbolIcon,
} from '@heroicons/react/24/outline'

const FriendsPage = () => {
  const [activeTab, setActiveTab] = useState('friends')
  const [searchTerm, setSearchTerm] = useState('')
  const queryClient = useQueryClient()

  // Récupérer la liste des amis
  const { data: friendsData, isLoading: friendsLoading } = useQuery(
    'friends',
    () => friendsAPI.getFriends(),
    {
      select: (response) => response.data,
    }
  )

  // Rechercher des utilisateurs
  const { data: searchResults, isLoading: searchLoading } = useQuery(
    ['searchUsers', searchTerm],
    () => friendsAPI.searchUsers({ search: searchTerm }),
    {
      enabled: searchTerm.length > 2,
      select: (response) => response.data,
    }
  )

  // Mutations
  const sendRequestMutation = useMutation(
    (userId) => friendsAPI.sendFriendRequest({ receiver: userId }),
    {
      onSuccess: () => {
        toast.success('Demande d\'amitié envoyée')
        queryClient.invalidateQueries('searchUsers')
        queryClient.invalidateQueries('friends')
      },
      onError: () => {
        toast.error('Erreur lors de l\'envoi de la demande')
      },
    }
  )

  const acceptRequestMutation = useMutation(
    (requestId) => friendsAPI.acceptFriendRequest({ request_id: requestId }),
    {
      onSuccess: () => {
        toast.success('Demande d\'amitié acceptée')
        queryClient.invalidateQueries('friends')
      },
      onError: () => {
        toast.error('Erreur lors de l\'acceptation')
      },
    }
  )

  const rejectRequestMutation = useMutation(
    (requestId) => friendsAPI.rejectFriendRequest({ request_id: requestId }),
    {
      onSuccess: () => {
        toast.success('Demande d\'amitié refusée')
        queryClient.invalidateQueries('friends')
      },
      onError: () => {
        toast.error('Erreur lors du refus')
      },
    }
  )

  const removeFriendMutation = useMutation(
    (friendId) => friendsAPI.removeFriend(friendId),
    {
      onSuccess: () => {
        toast.success('Ami retiré de votre liste')
        queryClient.invalidateQueries('friends')
      },
      onError: () => {
        toast.error('Erreur lors de la suppression')
      },
    }
  )

  const blockUserMutation = useMutation(
    (userId) => friendsAPI.blockUser({ blocked_user: userId }),
    {
      onSuccess: () => {
        toast.success('Utilisateur bloqué')
        queryClient.invalidateQueries('friends')
      },
      onError: () => {
        toast.error('Erreur lors du blocage')
      },
    }
  )

  const tabs = [
    { id: 'friends', label: 'Mes amis', count: friendsData?.friends?.length || 0 },
    { id: 'requests', label: 'Demandes reçues', count: friendsData?.pending_requests?.length || 0 },
    { id: 'sent', label: 'Demandes envoyées', count: friendsData?.sent_requests?.length || 0 },
    { id: 'search', label: 'Rechercher' },
  ]

  const handleSendRequest = (userId) => {
    sendRequestMutation.mutate(userId)
  }

  const handleAcceptRequest = (requestId) => {
    acceptRequestMutation.mutate(requestId)
  }

  const handleRejectRequest = (requestId) => {
    rejectRequestMutation.mutate(requestId)
  }

  const handleRemoveFriend = (friendId) => {
    if (window.confirm('Êtes-vous sûr de vouloir retirer cet ami ?')) {
      removeFriendMutation.mutate(friendId)
    }
  }

  const handleBlockUser = (userId) => {
    if (window.confirm('Êtes-vous sûr de vouloir bloquer cet utilisateur ?')) {
      blockUserMutation.mutate(userId)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-gray-900 flex items-center">
            <UsersIcon className="h-8 w-8 mr-3" />
            Mes amis
          </h1>
          <p className="text-gray-600">
            Gérez vos connexions et découvrez de nouveaux amis.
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
                  className={`py-4 px-1 border-b-2 font-medium text-sm flex items-center space-x-2 ${
                    activeTab === tab.id
                      ? 'border-primary-500 text-primary-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  <span>{tab.label}</span>
                  {tab.count !== undefined && tab.count > 0 && (
                    <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-primary-100 text-primary-800">
                      {tab.count}
                    </span>
                  )}
                </button>
              ))}
            </nav>
          </div>

          <div className="p-6">
            {friendsLoading ? (
              <div className="flex justify-center py-12">
                <LoadingSpinner size="lg" />
              </div>
            ) : (
              <>
                {/* Onglet Mes amis */}
                {activeTab === 'friends' && (
                  <div>
                    {friendsData?.friends?.length > 0 ? (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {friendsData.friends.map((friend) => (
                          <div key={friend.id} className="border rounded-lg p-4 hover:bg-gray-50">
                            <div className="flex items-center justify-between">
                              <div className="flex items-center space-x-3">
                                {friend.profile_picture ? (
                                  <img
                                    src={friend.profile_picture}
                                    alt={friend.full_name}
                                    className="w-12 h-12 rounded-full object-cover"
                                  />
                                ) : (
                                  <div className="w-12 h-12 bg-gray-300 rounded-full flex items-center justify-center">
                                    <UsersIcon className="h-6 w-6 text-gray-600" />
                                  </div>
                                )}
                                <div>
                                  <h3 className="font-medium text-gray-900">
                                    {friend.full_name}
                                  </h3>
                                  <p className="text-sm text-gray-600">
                                    @{friend.username}
                                  </p>
                                </div>
                              </div>
                              <div className="flex space-x-2">
                                <button
                                  onClick={() => handleRemoveFriend(friend.id)}
                                  className="btn btn-outline btn-sm text-red-600 border-red-300 hover:bg-red-50"
                                >
                                  Retirer
                                </button>
                                <button
                                  onClick={() => handleBlockUser(friend.id)}
                                  className="btn btn-ghost btn-sm text-red-600"
                                >
                                  <NoSymbolIcon className="h-4 w-4" />
                                </button>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="text-center py-12">
                        <UsersIcon className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                        <p className="text-gray-600">
                          Vous n'avez pas encore d'amis. Utilisez la recherche pour en trouver !
                        </p>
                      </div>
                    )}
                  </div>
                )}

                {/* Onglet Demandes reçues */}
                {activeTab === 'requests' && (
                  <div>
                    {friendsData?.pending_requests?.length > 0 ? (
                      <div className="space-y-4">
                        {friendsData.pending_requests.map((request) => (
                          <div key={request.id} className="border rounded-lg p-4">
                            <div className="flex items-center justify-between">
                              <div className="flex items-center space-x-3">
                                {request.sender.profile_picture ? (
                                  <img
                                    src={request.sender.profile_picture}
                                    alt={request.sender.full_name}
                                    className="w-12 h-12 rounded-full object-cover"
                                  />
                                ) : (
                                  <div className="w-12 h-12 bg-gray-300 rounded-full flex items-center justify-center">
                                    <UsersIcon className="h-6 w-6 text-gray-600" />
                                  </div>
                                )}
                                <div>
                                  <h3 className="font-medium text-gray-900">
                                    {request.sender.full_name}
                                  </h3>
                                  <p className="text-sm text-gray-600">
                                    @{request.sender.username}
                                  </p>
                                  {request.message && (
                                    <p className="text-sm text-gray-500 mt-1">
                                      "{request.message}"
                                    </p>
                                  )}
                                </div>
                              </div>
                              <div className="flex space-x-2">
                                <button
                                  onClick={() => handleAcceptRequest(request.id)}
                                  className="btn btn-primary btn-sm"
                                >
                                  <CheckIcon className="h-4 w-4 mr-1" />
                                  Accepter
                                </button>
                                <button
                                  onClick={() => handleRejectRequest(request.id)}
                                  className="btn btn-outline btn-sm text-red-600"
                                >
                                  <XMarkIcon className="h-4 w-4 mr-1" />
                                  Refuser
                                </button>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="text-center py-12">
                        <UsersIcon className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                        <p className="text-gray-600">
                          Aucune demande d'amitié en attente.
                        </p>
                      </div>
                    )}
                  </div>
                )}

                {/* Onglet Demandes envoyées */}
                {activeTab === 'sent' && (
                  <div>
                    {friendsData?.sent_requests?.length > 0 ? (
                      <div className="space-y-4">
                        {friendsData.sent_requests.map((request) => (
                          <div key={request.id} className="border rounded-lg p-4">
                            <div className="flex items-center justify-between">
                              <div className="flex items-center space-x-3">
                                {request.receiver.profile_picture ? (
                                  <img
                                    src={request.receiver.profile_picture}
                                    alt={request.receiver.full_name}
                                    className="w-12 h-12 rounded-full object-cover"
                                  />
                                ) : (
                                  <div className="w-12 h-12 bg-gray-300 rounded-full flex items-center justify-center">
                                    <UsersIcon className="h-6 w-6 text-gray-600" />
                                  </div>
                                )}
                                <div>
                                  <h3 className="font-medium text-gray-900">
                                    {request.receiver.full_name}
                                  </h3>
                                  <p className="text-sm text-gray-600">
                                    @{request.receiver.username}
                                  </p>
                                </div>
                              </div>
                              <span className="text-sm text-gray-500">
                                En attente
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="text-center py-12">
                        <UsersIcon className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                        <p className="text-gray-600">
                          Aucune demande d'amitié envoyée.
                        </p>
                      </div>
                    )}
                  </div>
                )}

                {/* Onglet Recherche */}
                {activeTab === 'search' && (
                  <div>
                    <div className="mb-6">
                      <div className="relative">
                        <input
                          type="text"
                          placeholder="Rechercher des utilisateurs..."
                          value={searchTerm}
                          onChange={(e) => setSearchTerm(e.target.value)}
                          className="form-input pl-10 w-full"
                        />
                        <MagnifyingGlassIcon className="h-5 w-5 text-gray-400 absolute left-3 top-1/2 transform -translate-y-1/2" />
                      </div>
                    </div>

                    {searchLoading ? (
                      <div className="flex justify-center py-8">
                        <LoadingSpinner size="md" />
                      </div>
                    ) : searchResults?.users?.length > 0 ? (
                      <div className="space-y-4">
                        {searchResults.users.map((user) => (
                          <div key={user.id} className="border rounded-lg p-4">
                            <div className="flex items-center justify-between">
                              <div className="flex items-center space-x-3">
                                {user.profile_picture ? (
                                  <img
                                    src={user.profile_picture}
                                    alt={user.full_name}
                                    className="w-12 h-12 rounded-full object-cover"
                                  />
                                ) : (
                                  <div className="w-12 h-12 bg-gray-300 rounded-full flex items-center justify-center">
                                    <UsersIcon className="h-6 w-6 text-gray-600" />
                                  </div>
                                )}
                                <div>
                                  <h3 className="font-medium text-gray-900">
                                    {user.full_name}
                                  </h3>
                                  <p className="text-sm text-gray-600">
                                    @{user.username}
                                  </p>
                                  {user.bio && (
                                    <p className="text-sm text-gray-500 mt-1">
                                      {user.bio}
                                    </p>
                                  )}
                                </div>
                              </div>
                              <button
                                onClick={() => handleSendRequest(user.id)}
                                disabled={user.friendship_status !== 'none'}
                                className="btn btn-primary btn-sm"
                              >
                                {user.friendship_status === 'none' ? (
                                  <>
                                    <UserPlusIcon className="h-4 w-4 mr-1" />
                                    Ajouter
                                  </>
                                ) : user.friendship_status === 'pending' ? (
                                  'En attente'
                                ) : user.friendship_status === 'friends' ? (
                                  'Déjà ami'
                                ) : (
                                  'Bloqué'
                                )}
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : searchTerm.length > 2 ? (
                      <div className="text-center py-8">
                        <MagnifyingGlassIcon className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                        <p className="text-gray-600">
                          Aucun utilisateur trouvé pour "{searchTerm}".
                        </p>
                      </div>
                    ) : (
                      <div className="text-center py-8">
                        <MagnifyingGlassIcon className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                        <p className="text-gray-600">
                          Tapez au moins 3 caractères pour rechercher des utilisateurs.
                        </p>
                      </div>
                    )}
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default FriendsPage