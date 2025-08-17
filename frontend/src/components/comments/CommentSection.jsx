import React, { useState } from 'react'
import { useQuery } from 'react-query'
import { useAuth } from '../../contexts/AuthContext'
import { commentsAPI } from '../../services/api'
import LoadingSpinner from '../ui/LoadingSpinner'
import CommentForm from './CommentForm'
import CommentItem from './CommentItem'
import { ChatBubbleLeftRightIcon } from '@heroicons/react/24/outline'

const CommentSection = ({ articleId }) => {
  const { isAuthenticated } = useAuth()
  const [sortBy, setSortBy] = useState('-created_at')

  // Récupérer les commentaires
  const {
    data: commentsData,
    isLoading,
    refetch,
  } = useQuery(
    ['comments', articleId, sortBy],
    () => commentsAPI.getArticleComments(articleId, { ordering: sortBy }),
    {
      select: (response) => response.data,
    }
  )

  const sortOptions = [
    { value: '-created_at', label: 'Plus récents' },
    { value: 'created_at', label: 'Plus anciens' },
    { value: '-likes_count', label: 'Plus aimés' },
  ]

  const onCommentAdded = () => {
    refetch()
  }

  return (
    <div className="card p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-semibold text-gray-900 flex items-center">
          <ChatBubbleLeftRightIcon className="h-6 w-6 mr-2" />
          Commentaires ({commentsData?.count || 0})
        </h2>

        {commentsData?.count > 0 && (
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="form-input text-sm"
          >
            {sortOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        )}
      </div>

      {/* Formulaire de commentaire */}
      {isAuthenticated ? (
        <div className="mb-8">
          <CommentForm
            articleId={articleId}
            onCommentAdded={onCommentAdded}
          />
        </div>
      ) : (
        <div className="bg-gray-50 rounded-lg p-4 mb-8 text-center">
          <p className="text-gray-600">
            <a href="/login" className="text-primary-600 hover:text-primary-500 font-medium">
              Connectez-vous
            </a>{' '}
            pour laisser un commentaire
          </p>
        </div>
      )}

      {/* Liste des commentaires */}
      {isLoading ? (
        <div className="flex justify-center py-8">
          <LoadingSpinner size="md" />
        </div>
      ) : commentsData?.results?.length > 0 ? (
        <div className="space-y-6">
          {commentsData.results
            .filter((comment) => !comment.parent) // Commentaires de niveau supérieur uniquement
            .map((comment) => (
              <CommentItem
                key={comment.id}
                comment={comment}
                articleId={articleId}
                onCommentUpdated={refetch}
              />
            ))}
        </div>
      ) : (
        <div className="text-center py-8">
          <ChatBubbleLeftRightIcon className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-600">
            Aucun commentaire pour le moment. Soyez le premier à commenter !
          </p>
        </div>
      )}
    </div>
  )
}

export default CommentSection