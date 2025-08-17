import React from 'react'
import { Link } from 'react-router-dom'
import { HomeIcon, ArrowLeftIcon } from '@heroicons/react/24/outline'

const NotFoundPage = () => {
  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full text-center">
        {/* Illustration 404 */}
        <div className="mb-8">
          <h1 className="text-9xl font-bold text-primary-600 mb-4">404</h1>
          <div className="w-24 h-1 bg-primary-600 mx-auto mb-8"></div>
        </div>

        {/* Message d'erreur */}
        <h2 className="text-3xl font-bold text-gray-900 mb-4">
          Page introuvable
        </h2>
        <p className="text-lg text-gray-600 mb-8">
          Désolé, la page que vous recherchez n'existe pas ou a été déplacée.
        </p>

        {/* Actions */}
        <div className="space-y-4 sm:space-y-0 sm:space-x-4 sm:flex sm:justify-center">
          <button
            onClick={() => window.history.back()}
            className="btn btn-outline btn-lg w-full sm:w-auto"
          >
            <ArrowLeftIcon className="h-5 w-5 mr-2" />
            Retour
          </button>
          <Link
            to="/"
            className="btn btn-primary btn-lg w-full sm:w-auto"
          >
            <HomeIcon className="h-5 w-5 mr-2" />
            Accueil
          </Link>
        </div>

        {/* Liens utiles */}
        <div className="mt-12 pt-8 border-t border-gray-200">
          <p className="text-sm text-gray-600 mb-4">
            Vous pourriez être intéressé par :
          </p>
          <div className="space-y-2">
            <Link
              to="/articles"
              className="block text-sm text-primary-600 hover:text-primary-500"
            >
              Découvrir nos articles
            </Link>
            <Link
              to="/register"
              className="block text-sm text-primary-600 hover:text-primary-500"
            >
              Créer un compte
            </Link>
            <Link
              to="/login"
              className="block text-sm text-primary-600 hover:text-primary-500"
            >
              Se connecter
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}

export default NotFoundPage