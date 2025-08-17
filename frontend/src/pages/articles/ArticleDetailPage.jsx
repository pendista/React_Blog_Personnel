import React, { useState } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from 'react-query'
import { useAuth } from '../../contexts/AuthContext'
import { articlesAPI, commentsAPI } from '../../services/api'
import LoadingSpinner from '../../components/ui/LoadingSpinner'
import CommentSection from '../../components/comments/CommentSection'
import ReactMarkdown from 'react-markdown'
import { format } from 'date-fns'
import { fr } from 'date-fns/locale'
import toast from 'react-hot-toast'
import {
  HeartIcon,
  EyeIcon,
  ChatBubbleLeftRightIcon,
  UserIcon,
  ArrowLeftIcon,
  ShareIcon,
} from '@heroicons/react/24/outline'
import { HeartIcon as HeartSolidIcon } from '@heroicons/react/24/solid'

const ArticleDetailPage = () => {
  const { id } = useParams()
  const { user, isAuthenticated } = useAuth()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [isLiked, setIsLiked] = useState(false)

  // Vérifier que l'ID est valide
  if (!id || id === 'undefined') {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">
            ID d'article invalide
          </h1>
          <p className="text-gray-600 mb-4">
            L'ID de l'article n'est pas valide.
          </p>
          <button
            onClick={() => navigate('/articles')}
            className="btn btn-primary"
          >
            Retour aux articles
          </button>
        </div>
      </div>
    )
  }

  // Récupérer l'article
  const {
    data: article,
    isLoading,
    error,
  } = useQuery(
    ['article', id],
    () => articlesAPI.getArticle(id),
    {
      select: (response) => response.data,
      onSuccess: (data) => {
        // Vérifier si l'utilisateur a déjà liké
        setIsLiked(data.user_has_liked || false)
      },
      enabled: !!id && id !== 'undefined', // Ne pas exécuter si l'ID n'est pas valide
    }
  )

  // Mutation pour liker/unliker l'article
  const likeMutation = useMutation(
    () => articlesAPI.likeArticle(id),
    {
      onSuccess: () => {
        setIsLiked(!isLiked)
        queryClient.invalidateQueries(['article', id])
        toast.success(isLiked ? 'Like retiré' : 'Article liké !')
      },
      onError: () => {
        toast.error('Erreur lors du like')
      },
    }
  )

  const handleLike = () => {
    if (!isAuthenticated) {
      toast.error('Connectez-vous pour liker cet article')
      return
    }
    if (!id || id === 'undefined') {
      toast.error('ID d\'article invalide')
      return
    }
    likeMutation.mutate()
  }

  const handleShare = async () => {
    const url = window.location.href
    if (navigator.share) {
      try {
        await navigator.share({
          title: article.title,
          text: article.excerpt,
          url: url,
        })
      } catch (error) {
        // Fallback vers le presse-papiers
        await navigator.clipboard.writeText(url)
        toast.success('Lien copié dans le presse-papiers')
      }
    } else {
      // Fallback vers le presse-papiers
      await navigator.clipboard.writeText(url)
      toast.success('Lien copié dans le presse-papiers')
    }
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">
            Article introuvable
          </h1>
          <p className="text-gray-600 mb-4">
            L'article que vous recherchez n'existe pas ou a été supprimé.
          </p>
          <Link to="/articles" className="btn btn-primary">
            Retour aux articles
          </Link>
        </div>
      </div>
    )
  }

  const formattedDate = format(new Date(article.created_at), 'dd MMMM yyyy', {
    locale: fr,
  })

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Bouton retour */}
        <div className="mb-6">
          <button
            onClick={() => navigate(-1)}
            className="btn btn-ghost btn-sm"
          >
            <ArrowLeftIcon className="h-4 w-4 mr-2" />
            Retour
          </button>
        </div>

        {/* Article */}
        <article className="card overflow-hidden">
          {/* Image à la une */}
          {article.featured_image && (
            <div className="aspect-w-16 aspect-h-9">
              <img
                src={article.featured_image}
                alt={article.title}
                className="w-full h-64 md:h-96 object-cover"
              />
            </div>
          )}

          <div className="p-6 md:p-8">
            {/* Catégorie */}
            {article.category && (
              <div className="mb-4">
                <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-primary-100 text-primary-800">
                  {article.category.name}
                </span>
              </div>
            )}

            {/* Titre */}
            <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-6">
              {article.title}
            </h1>

            {/* Métadonnées de l'auteur */}
            <div className="flex items-center justify-between mb-8 pb-6 border-b border-gray-200">
              <div className="flex items-center space-x-4">
                {article.author.profile_picture ? (
                  <img
                    src={article.author.profile_picture}
                    alt={article.author.full_name}
                    className="w-12 h-12 rounded-full object-cover"
                  />
                ) : (
                  <div className="w-12 h-12 bg-gray-300 rounded-full flex items-center justify-center">
                    <UserIcon className="h-6 w-6 text-gray-600" />
                  </div>
                )}
                <div>
                  <p className="font-semibold text-gray-900">
                    {article.author.full_name}
                  </p>
                  <p className="text-sm text-gray-600">
                    Publié le {formattedDate}
                  </p>
                </div>
              </div>

              {/* Actions */}
              <div className="flex items-center space-x-4">
                <button
                  onClick={handleLike}
                  disabled={likeMutation.isLoading}
                  className={`flex items-center space-x-1 px-4 py-2 rounded-lg transition-colors ${
                    isLiked
                      ? 'bg-red-100 text-red-600 hover:bg-red-200'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  {isLiked ? (
                    <HeartSolidIcon className="h-5 w-5" />
                  ) : (
                    <HeartIcon className="h-5 w-5" />
                  )}
                  <span>{article.likes_count}</span>
                </button>

                <button
                  onClick={handleShare}
                  className="flex items-center space-x-1 px-4 py-2 rounded-lg bg-gray-100 text-gray-600 hover:bg-gray-200 transition-colors"
                >
                  <ShareIcon className="h-5 w-5" />
                  <span>Partager</span>
                </button>
              </div>
            </div>

            {/* Statistiques */}
            <div className="flex items-center space-x-6 mb-8 text-sm text-gray-600">
              <span className="flex items-center">
                <EyeIcon className="h-4 w-4 mr-1" />
                {article.views_count} vues
              </span>
              <span className="flex items-center">
                <HeartIcon className="h-4 w-4 mr-1" />
                {article.likes_count} likes
              </span>
              <span className="flex items-center">
                <ChatBubbleLeftRightIcon className="h-4 w-4 mr-1" />
                {article.comments_count || 0} commentaires
              </span>
            </div>

            {/* Contenu de l'article */}
            <div className="prose prose-lg max-w-none mb-8">
              <ReactMarkdown>{article.content}</ReactMarkdown>
            </div>

            {/* Tags */}
            {article.tags && (
              <div className="mb-8">
                <h3 className="text-sm font-medium text-gray-900 mb-3">Tags</h3>
                <div className="flex flex-wrap gap-2">
                  {article.tags.split(',').map((tag, index) => (
                    <span
                      key={index}
                      className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-gray-100 text-gray-700"
                    >
                      #{tag.trim()}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </article>

        {/* Section commentaires */}
        {article.allow_comments && (
          <div className="mt-8">
            <CommentSection articleId={article.id} />
          </div>
        )}
      </div>
    </div>
  )
}

export default ArticleDetailPage