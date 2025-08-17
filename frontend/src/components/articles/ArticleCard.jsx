import React from 'react'
import { Link } from 'react-router-dom'
import { format } from 'date-fns'
import { fr } from 'date-fns/locale'
import {
  HeartIcon,
  EyeIcon,
  ChatBubbleLeftRightIcon,
  UserIcon,
} from '@heroicons/react/24/outline'
// eslint-disable-next-line no-unused-vars
import { HeartIcon as HeartSolidIcon } from '@heroicons/react/24/solid'

const ArticleCard = ({ article, showAuthor = true }) => {
  const formattedDate = format(new Date(article.created_at), 'dd MMM yyyy', {
    locale: fr,
  })

  return (
    <div className="card overflow-hidden hover:shadow-lg transition-shadow duration-300">
      {/* Image à la une */}
      {article.featured_image && (
        <div className="aspect-w-16 aspect-h-9">
          <img
            src={article.featured_image}
            alt={article.title}
            className="w-full h-48 object-cover"
          />
        </div>
      )}

      <div className="p-6">
        {/* Catégorie */}
        {article.category && (
          <div className="mb-3">
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-primary-100 text-primary-800">
              {article.category.name}
            </span>
          </div>
        )}

        {/* Titre */}
        <h3 className="text-lg font-semibold text-gray-900 mb-3 line-clamp-2">
          <Link
            to={`/articles/${article.id}`}
            className="hover:text-primary-600 transition-colors"
          >
            {article.title}
          </Link>
        </h3>

        {/* Extrait */}
        {article.excerpt && (
          <p className="text-gray-600 text-sm mb-4 line-clamp-3">
            {article.excerpt}
          </p>
        )}

        {/* Métadonnées */}
        <div className="flex items-center justify-between">
          {/* Auteur et date */}
          {showAuthor && (
            <div className="flex items-center space-x-2">
              {article.author.profile_picture ? (
                <img
                  src={article.author.profile_picture}
                  alt={article.author.full_name}
                  className="w-6 h-6 rounded-full object-cover"
                />
              ) : (
                <div className="w-6 h-6 bg-gray-300 rounded-full flex items-center justify-center">
                  <UserIcon className="h-4 w-4 text-gray-600" />
                </div>
              )}
              <div className="text-xs text-gray-600">
                <p className="font-medium">{article.author.full_name}</p>
                <p>{formattedDate}</p>
              </div>
            </div>
          )}

          {/* Statistiques */}
          <div className="flex items-center space-x-4 text-xs text-gray-500">
            <span className="flex items-center">
              <EyeIcon className="h-4 w-4 mr-1" />
              {article.views_count}
            </span>
            <span className="flex items-center">
              <HeartIcon className="h-4 w-4 mr-1" />
              {article.likes_count}
            </span>
            <span className="flex items-center">
              <ChatBubbleLeftRightIcon className="h-4 w-4 mr-1" />
              {article.comments_count || 0}
            </span>
          </div>
        </div>

        {/* Tags */}
        {article.tags && (
          <div className="mt-4 flex flex-wrap gap-1">
            {article.tags.split(',').slice(0, 3).map((tag, index) => (
              <span
                key={index}
                className="inline-flex items-center px-2 py-1 rounded text-xs font-medium bg-gray-100 text-gray-700"
              >
                #{tag.trim()}
              </span>
            ))}
            {article.tags.split(',').length > 3 && (
              <span className="text-xs text-gray-500">
                +{article.tags.split(',').length - 3} autres
              </span>
            )}
          </div>
        )}

        {/* Actions */}
        <div className="mt-4 pt-4 border-t border-gray-200">
          <Link
            to={`/articles/${article.id}`}
            className="text-sm font-medium text-primary-600 hover:text-primary-500"
          >
            Lire l&apos;article →
          </Link>
        </div>
      </div>
    </div>
  )
}

export default ArticleCard