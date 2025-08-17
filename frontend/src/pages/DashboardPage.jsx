import React from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { useQuery } from 'react-query'
import { authAPI, articlesAPI, friendsAPI } from '../services/api'
import LoadingSpinner from '../components/ui/LoadingSpinner'
import {
  PencilIcon,
  UsersIcon,
  DocumentTextIcon,
  HeartIcon,
  EyeIcon,
  ChatBubbleLeftRightIcon,
} from '@heroicons/react/24/outline'

const DashboardPage = () => {
  const { user, isAuthenticated } = useAuth()

  // Récupérer les données du tableau de bord
  const { data: dashboardData, isLoading } = useQuery(
    'dashboard',
    authAPI.getDashboard,
    {
      select: (response) => response.data,
    }
  )

  // Récupérer les derniers articles de l'utilisateur
  const { data: userArticles } = useQuery(
    ['userArticles', user?.id],
    () => articlesAPI.getUserArticles(user.id, { limit: 5 }),
    {
      enabled: !!user?.id,
      select: (response) => response.data,
    }
  )

  // Récupérer les demandes d'amitié en attente
  const { data: friendRequestsCount } = useQuery(
    'friendRequestsCount',
    friendsAPI.getFriendRequestsCount,
    {
      select: (response) => response.data,
    }
  )

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    )
  }

  const stats = [
    {
      label: 'Articles publiés',
      value: dashboardData?.articles_count || 0,
      icon: DocumentTextIcon,
      color: 'text-blue-600',
      bgColor: 'bg-blue-100',
      href: '/articles',
    },
    {
      label: 'Amis',
      value: dashboardData?.friends_count || 0,
      icon: UsersIcon,
      color: 'text-green-600',
      bgColor: 'bg-green-100',
      href: '/friends',
    },
    {
      label: 'Likes reçus',
      value: dashboardData?.total_likes || 0,
      icon: HeartIcon,
      color: 'text-red-600',
      bgColor: 'bg-red-100',
    },
    {
      label: 'Vues totales',
      value: dashboardData?.total_views || 0,
      icon: EyeIcon,
      color: 'text-purple-600',
      bgColor: 'bg-purple-100',
    },
  ]

  const quickActions = [
    {
      label: 'Écrire un article',
      description: 'Partagez une nouvelle idée',
      href: '/create-article',
      icon: PencilIcon,
      color: 'text-blue-600',
      bgColor: 'bg-blue-100',
    },
    {
      label: 'Voir mes amis',
      description: 'Gérer vos connexions',
      href: '/friends',
      icon: UsersIcon,
      color: 'text-green-600',
      bgColor: 'bg-green-100',
      badge: friendRequestsCount?.pending_requests > 0 ? friendRequestsCount.pending_requests : null,
    },
    {
      label: 'Mon profil',
      description: 'Modifier vos informations',
      href: '/profile',
      icon: UsersIcon,
      color: 'text-purple-600',
      bgColor: 'bg-purple-100',
    },
  ]

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* En-tête */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">
            Bonjour, {user?.full_name || user?.username} ! 👋
          </h1>
          <p className="mt-2 text-gray-600">
            Voici un aperçu de votre activité sur la plateforme.
          </p>
          <p className="mt-1 text-sm text-gray-500">
            Statut: {isAuthenticated ? '✅ Connecté' : '❌ Non connecté'}
          </p>
        </div>

        {/* Statistiques */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {stats.map((stat, index) => (
            <div key={index} className="card p-6">
              <div className="flex items-center">
                <div className={`p-2 rounded-lg ${stat.bgColor}`}>
                  <stat.icon className={`h-6 w-6 ${stat.color}`} />
                </div>
                <div className="ml-4 flex-1">
                  <p className="text-sm font-medium text-gray-600">{stat.label}</p>
                  <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
                </div>
              </div>
              {stat.href && (
                <div className="mt-4">
                  <Link
                    to={stat.href}
                    className="text-sm text-primary-600 hover:text-primary-500 font-medium"
                  >
                    Voir plus →
                  </Link>
                </div>
              )}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Actions rapides */}
          <div className="lg:col-span-1">
            <div className="card p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">
                Actions rapides
              </h2>
              <div className="space-y-3">
                {quickActions.map((action, index) => (
                  <Link
                    key={index}
                    to={action.href}
                    className="flex items-center p-3 rounded-lg hover:bg-gray-50 transition-colors relative"
                    onClick={() => console.log('Clic sur:', action.label, '->', action.href)}
                  >
                    <div className={`p-2 rounded-lg ${action.bgColor}`}>
                      <action.icon className={`h-5 w-5 ${action.color}`} />
                    </div>
                    <div className="ml-3 flex-1">
                      <p className="text-sm font-medium text-gray-900">
                        {action.label}
                      </p>
                      <p className="text-xs text-gray-600">
                        {action.description}
                      </p>
                    </div>
                    {action.badge && (
                      <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-red-100 text-red-800">
                        {action.badge}
                      </span>
                    )}
                  </Link>
                ))}
              </div>
            </div>
          </div>

          {/* Derniers articles */}
          <div className="lg:col-span-2">
            <div className="card p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold text-gray-900">
                  Vos derniers articles
                </h2>
                <Link
                  to="/articles"
                  className="text-sm text-primary-600 hover:text-primary-500 font-medium"
                >
                  Voir tous
                </Link>
              </div>
              
              {userArticles?.results?.length > 0 ? (
                <div className="space-y-4">
                  {userArticles.results.map((article) => (
                    <div
                      key={article.id}
                      className="flex items-start space-x-3 p-3 rounded-lg hover:bg-gray-50"
                    >
                      {article.featured_image && (
                        <img
                          src={article.featured_image}
                          alt={article.title}
                          className="w-12 h-12 rounded-lg object-cover"
                        />
                      )}
                      <div className="flex-1 min-w-0">
                        <Link
                          to={`/articles/${article.id}`}
                          className="text-sm font-medium text-gray-900 hover:text-primary-600 line-clamp-1"
                        >
                          {article.title}
                        </Link>
                        <p className="text-xs text-gray-600 mt-1">
                          {new Date(article.created_at).toLocaleDateString('fr-FR')}
                        </p>
                        <div className="flex items-center space-x-4 mt-2 text-xs text-gray-500">
                          <span className="flex items-center">
                            <EyeIcon className="h-3 w-3 mr-1" />
                            {article.views_count}
                          </span>
                          <span className="flex items-center">
                            <HeartIcon className="h-3 w-3 mr-1" />
                            {article.likes_count}
                          </span>
                          <span className="flex items-center">
                            <ChatBubbleLeftRightIcon className="h-3 w-3 mr-1" />
                            {article.comments_count || 0}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <DocumentTextIcon className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-600 mb-4">
                    Vous n&apos;avez pas encore publié d&apos;article.
                  </p>
                  <Link
                    to="/create-article"
                    className="btn btn-primary btn-sm"
                  >
                    <PencilIcon className="h-4 w-4 mr-2" />
                    Écrire votre premier article
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default DashboardPage