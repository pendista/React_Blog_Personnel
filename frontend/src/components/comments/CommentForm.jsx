import React, { useState } from 'react'
import { useMutation } from 'react-query'
import { useAuth } from '../../contexts/AuthContext'
import { commentsAPI } from '../../services/api'
import LoadingSpinner from '../ui/LoadingSpinner'
import toast from 'react-hot-toast'
import { UserIcon } from '@heroicons/react/24/outline'

const CommentForm = ({ articleId, parentId = null, onCommentAdded, onCancel = null, placeholder = "Écrivez votre commentaire..." }) => {
  const [content, setContent] = useState('')
  const { user } = useAuth()

  const createCommentMutation = useMutation(
    (commentData) => commentsAPI.createComment(commentData),
    {
      onSuccess: () => {
        toast.success('Commentaire ajouté avec succès')
        setContent('')
        onCommentAdded()
        if (onCancel) onCancel()
      },
      onError: (error) => {
        toast.error(error.response?.data?.message || 'Erreur lors de l\'ajout du commentaire')
      },
    }
  )

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!content.trim()) {
      toast.error('Le commentaire ne peut pas être vide')
      return
    }

    createCommentMutation.mutate({
      article: articleId,
      content: content.trim(),
      parent: parentId,
    })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="flex space-x-3">
        {/* Avatar de l'utilisateur */}
        <div className="flex-shrink-0">
          {user?.profile_picture ? (
            <img
              src={user.profile_picture}
              alt={user.full_name}
              className="w-10 h-10 rounded-full object-cover"
            />
          ) : (
            <div className="w-10 h-10 bg-gray-300 rounded-full flex items-center justify-center">
              <UserIcon className="h-5 w-5 text-gray-600" />
            </div>
          )}
        </div>

        {/* Champ de texte */}
        <div className="flex-1">
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder={placeholder}
            rows={parentId ? 3 : 4}
            className="form-textarea w-full resize-none"
            disabled={createCommentMutation.isLoading}
          />
          
          {/* Actions */}
          <div className="flex items-center justify-between mt-3">
            <p className="text-xs text-gray-500">
              Commentaire en tant que <span className="font-medium">{user?.full_name}</span>
            </p>
            
            <div className="flex space-x-2">
              {onCancel && (
                <button
                  type="button"
                  onClick={onCancel}
                  className="btn btn-ghost btn-sm"
                  disabled={createCommentMutation.isLoading}
                >
                  Annuler
                </button>
              )}
              <button
                type="submit"
                disabled={createCommentMutation.isLoading || !content.trim()}
                className="btn btn-primary btn-sm"
              >
                {createCommentMutation.isLoading ? (
                  <>
                    <LoadingSpinner size="sm" className="mr-2" />
                    Publication...
                  </>
                ) : (
                  'Publier'
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </form>
  )
}

export default CommentForm