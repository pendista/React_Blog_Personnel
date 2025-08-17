/* eslint-disable no-unused-vars */
import React from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { 
  PencilIcon, 
  UsersIcon, 
  DocumentTextIcon,
  ChatBubbleLeftRightIcon,
  HeartIcon,
  EyeIcon
} from '@heroicons/react/24/outline'

const HomePage = () => {
  const { isAuthenticated, user } = useAuth()

  const features = [
    {
      icon: PencilIcon,
      title: 'Créer des articles',
      description: 'Partagez vos idées et expériences avec la communauté',
      color: 'text-blue-600',
      bgColor: 'bg-blue-100',
    },
    {
      icon: UsersIcon,
      title: 'Connecter avec des amis',
      description: 'Ajoutez des amis et suivez leurs publications',
      color: 'text-green-600',
      bgColor: 'bg-green-100',
    },
    {
      icon: ChatBubbleLeftRightIcon,
      title: 'Commenter et discuter',
      description: 'Participez aux discussions et échangez vos opinions',
      color: 'text-purple-600',
      bgColor: 'bg-purple-100',
    },
    {
      icon: HeartIcon,
      title: 'Aimer et soutenir',
      description: 'Montrez votre appréciation avec des likes',
      color: 'text-red-600',
      bgColor: 'bg-red-100',
    },
  ]

  const stats = [
    { label: 'Articles publiés', value: '1,234' },
    { label: 'Utilisateurs actifs', value: '567' },
    { label: 'Commentaires', value: '8,910' },
    { label: 'Likes donnés', value: '15,234' },
  ]

  return (
    <div className="bg-white">
      {/* Hero Section */}
      <div className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary-50 to-primary-100" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
          <div className="text-center">
            <h1 className="text-4xl font-extrabold text-gray-900 sm:text-5xl md:text-6xl">
              Bienvenue sur{' '}
              <span className="text-primary-600">Blog Platform</span>
            </h1>
            <p className="mt-6 max-w-2xl mx-auto text-xl text-gray-600">
              Une plateforme moderne pour partager vos idées, connecter avec des amis 
              et découvrir du contenu passionnant. Rejoignez notre communauté créative !
            </p>
            <div className="mt-10 flex flex-col sm:flex-row gap-4 justify-center">
              {isAuthenticated ? (
                <>
                  <Link
                    to="/dashboard"
                    className="btn btn-primary btn-lg"
                  >
                    Mon tableau de bord
                  </Link>
                  <Link
                    to="/create-article"
                    className="btn btn-outline btn-lg"
                  >
                    <PencilIcon className="h-5 w-5 mr-2" />
                    Écrire un article
                  </Link>
                </>
              ) : (
                <>
                  <Link
                    to="/register"
                    className="btn btn-primary btn-lg"
                  >
                    Commencer gratuitement
                  </Link>
                  <Link
                    to="/login"
                    className="btn btn-outline btn-lg"
                  >
                    Se connecter
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Stats Section */}
      <div className="bg-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat, index) => (
              <div key={index} className="text-center">
                <p className="text-3xl font-bold text-primary-600">{stat.value}</p>
                <p className="text-sm text-gray-600 mt-1">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div className="py-24 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h2 className="text-3xl font-extrabold text-gray-900 sm:text-4xl">
              Tout ce dont vous avez besoin
            </h2>
            <p className="mt-4 max-w-2xl mx-auto text-xl text-gray-600">
              Découvrez toutes les fonctionnalités qui font de notre plateforme 
              l&apos;endroit idéal pour partager et découvrir du contenu.
            </p>
          </div>

          <div className="mt-20 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => (
              <div
                key={index}
                className="card p-6 text-center hover:shadow-lg transition-shadow duration-300"
              >
                <div className={`inline-flex p-3 rounded-lg ${feature.bgColor} mb-4`}>
                  <feature.icon className={`h-6 w-6 ${feature.color}`} />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  {feature.title}
                </h3>
                <p className="text-gray-600">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      
      {/* Latest Articles Preview */}
      <div className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h2 className="text-3xl font-extrabold text-gray-900 sm:text-4xl">
              Articles récents
            </h2>
            <p className="mt-4 max-w-2xl mx-auto text-xl text-gray-600">
              Découvrez les dernières publications de notre communauté.
            </p>
          </div>
          
          <div className="mt-12 text-center">
            <Link
              to="/articles"
              className="btn btn-primary btn-lg"
            >
              <DocumentTextIcon className="h-5 w-5 mr-2" />
              Voir tous les articles
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}

export default HomePage