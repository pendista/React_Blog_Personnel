import React, { useState } from 'react'
import { useMutation, useQuery } from 'react-query'
import { useAuth } from '../../contexts/AuthContext'
import { commentsAPI } from '../../services/api'
import CommentForm from './CommentForm'
import { format } from 'date-fns'
import { fr } from 'date-fns/locale'
import toast from 'react-hot-toast'
import {
  HeartIcon,
  ChatBubbleLeftRightIcon,
  UserIcon,
  EllipsisHorizontalIcon,
  PencilIcon,
  TrashIcon,
} from '@heroicons/react/24/outline'
import { HeartIcon as HeartSolidIcon } from '@heroicons/react/24/solid'
import { Menu, Transition } from '@headlessui/react'

const CommentItem = ({ comment, articleId, onCommentUpdated, level = 0 }) => {
  const { user, isAuthenticated } = useAuth()
  const [showReplyForm, setShowReplyForm] = useState(false)
  const [showReplies, setShowReplies] = useState(false)
  const [isLiked, setIsLiked] = useState(comment.user_has_liked || false)
  const [isEditing, setIsEditing] = useState(false)
  const [editContent, setEditContent] = useState(comment.content)

  const isAuthor = user?.id === comment.author.id
  const canEdit = isAuthor
  const canDelete = isAuthor // ou admin

  // Récupérer les réponses si nécessaire
  const { data: replies } = useQuery(
    ['commentReplies', comment.id],
    () => commentsAPI.getCommentReplies(comment.id),
    {
      enabled: showReplies && comment.replies_count > 0,
      select: (response) => response.data,
    }
  )

  // Mutation pour liker/unliker
  const likeMutation = useMutation(
    () => commentsAPI.likeComment(comment.id),
    {
      onSuccess: () => {
        setIsLiked(!isLiked)
        onCommentUpdated()
        toast.success(isLiked ? 'Like retiré' : 'Commentaire liké !')
      },
      onError: () => {
        toast.error('Erreur lors du like')
      },
    }
  )

  // Mutation pour supprimer
  const deleteMutation = useMutation(
    () => commentsAPI.deleteComment(comment.id),
    {
      onSuccess: () => {
        toast.success('Commentaire supprimé')
        onCommentUpdated()
      },
      onError: () => {
        toast.error('Erreur lors de la suppression')
      },
    }
  )

  // Mutation pour modifier
  const updateMutation = useMutation(
    (content) => commentsAPI.updateComment(comment.id, { content }),
    {
      onSuccess: () => {
        toast.success('Commentaire modifié')
        setIsEditing(false)
        onCommentUpdated()
      },
      onError: () => {
        toast.error('Erreur lors de la modification')
      },
    }
  )

  const handleLike = () => {
    if (!isAuthenticated) {
      toast.error('Connectez-vous pour liker ce commentaire')
      return
    }
    likeMutation.mutate()
  }

  const handleReply = () => {
    if (!isAuthenticated) {
      toast.error('Connectez-vous pour répondre')
      return
    }
    setShowReplyForm(!showReplyForm)
  }

  const handleEdit = () => {
    setIsEditing(true)
  }

  const handleSaveEdit = () => {
    if (!editContent.trim()) {
      toast.error('Le commentaire ne peut pas être vide')
      return
    }
    updateMutation.mutate(editContent.trim())
  }

  const handleCancelEdit = () => {
    setEditContent(comment.content)
    setIsEditing(false)
  }

  const handleDelete = () => {
    if (window.confirm('Êtes-vous sûr de vouloir supprimer ce commentaire ?')) {
      deleteMutation.mutate()
    }
  }

  const formattedDate = format(new Date(comment.created_at), 'dd MMM yyyy à HH:mm', {
    locale: fr,
  })

  return (
    <div className={`${level > 0 ? 'ml-8 border-l-2 border-gray-200 pl-4' : ''}`}>
      <div className="flex space-x-3">
        {/* Avatar */}
        <div className="flex-shrink-0">
          {comment.author.profile_picture ? (
            <img
              src={comment.author.profile_picture}
              alt={comment.author.full_name}
              className="w-10 h-10 rounded-full object-cover"
            />
          ) : (
            <div className="w-10 h-10 bg-gray-300 rounded-full flex items-center justify-center">
              <UserIcon className="h-5 w-5 text-gray-600" />
            </div>
          )}
        </div>

        {/* Contenu */}
        <div className="flex-1 min-w-0">
          {/* En-tête */}
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <p className="text-sm font-semibold text-gray-900">
                {comment.author.full_name}
              </p>
              <p className="text-xs text-gray-500">{formattedDate}</p>
              {comment.is_edited && (
                <span className="text-xs text-gray-400">(modifié)</span>
              )}
            </div>

            {/* Menu d'actions */}
            {(canEdit || canDelete) && (
              <Menu as="div" className="relative">
                <Menu.Button className="p-1 rounded-full hover:bg-gray-100">
                  <EllipsisHorizontalIcon className="h-4 w-4 text-gray-400" />
                </Menu.Button>
                <Transition
                  enter="transition ease-out duration-100"
                  enterFrom="transform opacity-0 scale-95"
                  enterTo="transform opacity-100 scale-100"
                  leave="transition ease-in duration-75"
                  leaveFrom="transform opacity-100 scale-100"
                  leaveTo="transform opacity-0 scale-95"
                >
                  <Menu.Items className="origin-top-right absolute right-0 mt-2 w-32 rounded-md shadow-lg bg-white ring-1 ring-black ring-opacity-5 focus:outline-none z-10">
                    {canEdit && (
                      <Menu.Item>
                        {({ active }) => (
                          <button
                            onClick={handleEdit}
                            className={`${
                              active ? 'bg-gray-100' : ''
                            } flex items-center space-x-2 w-full text-left px-4 py-2 text-sm text-gray-700`}
                          >
                            <PencilIcon className="h-4 w-4" />
                            <span>Modifier</span>
                          </button>
                        )}
                      </Menu.Item>
                    )}
                    {canDelete && (
                      <Menu.Item>
                        {({ active }) => (
                          <button
                            onClick={handleDelete}
                            className={`${
                              active ? 'bg-gray-100' : ''
                            } flex items-center space-x-2 w-full text-left px-4 py-2 text-sm text-red-700`}
                          >
                            <TrashIcon className="h-4 w-4" />
                            <span>Supprimer</span>
                          </button>
                        )}
                      </Menu.Item>
                    )}
                  </Menu.Items>
                </Transition>
              </Menu>
            )}
          </div>

          {/* Contenu du commentaire */}
          <div className="mt-2">
            {isEditing ? (
              <div className="space-y-2">
                <textarea
                  value={editContent}
                  onChange={(e) => setEditContent(e.target.value)}
                  className="form-textarea w-full"
                  rows={3}
                />
                <div className="flex space-x-2">
                  <button
                    onClick={handleSaveEdit}
                    disabled={updateMutation.isLoading}
                    className="btn btn-primary btn-sm"
                  >
                    Sauvegarder
                  </button>
                  <button
                    onClick={handleCancelEdit}
                    className="btn btn-ghost btn-sm"
                  >
                    Annuler
                  </button>
                </div>
              </div>
            ) : (
              <p className="text-sm text-gray-800 whitespace-pre-wrap">
                {comment.content}
              </p>
            )}
          </div>

          {/* Actions */}
          {!isEditing && (
            <div className="mt-3 flex items-center space-x-4">
              <button
                onClick={handleLike}
                disabled={likeMutation.isLoading}
                className={`flex items-center space-x-1 text-xs hover:text-red-600 transition-colors ${
                  isLiked ? 'text-red-600' : 'text-gray-500'
                }`}
              >
                {isLiked ? (
                  <HeartSolidIcon className="h-4 w-4" />
                ) : (
                  <HeartIcon className="h-4 w-4" />
                )}
                <span>{comment.likes_count}</span>
              </button>

              <button
                onClick={handleReply}
                className="flex items-center space-x-1 text-xs text-gray-500 hover:text-primary-600 transition-colors"
              >
                <ChatBubbleLeftRightIcon className="h-4 w-4" />
                <span>Répondre</span>
              </button>

              {comment.replies_count > 0 && (
                <button
                  onClick={() => setShowReplies(!showReplies)}
                  className="text-xs text-primary-600 hover:text-primary-500"
                >
                  {showReplies ? 'Masquer' : 'Voir'} les réponses ({comment.replies_count})
                </button>
              )}
            </div>
          )}

          {/* Formulaire de réponse */}
          {showReplyForm && (
            <div className="mt-4">
              <CommentForm
                articleId={articleId}
                parentId={comment.id}
                onCommentAdded={() => {
                  setShowReplyForm(false)
                  onCommentUpdated()
                }}
                onCancel={() => setShowReplyForm(false)}
                placeholder="Répondre à ce commentaire..."
              />
            </div>
          )}

          {/* Réponses */}
          {showReplies && replies?.results?.length > 0 && (
            <div className="mt-4 space-y-4">
              {replies.results.map((reply) => (
                <CommentItem
                  key={reply.id}
                  comment={reply}
                  articleId={articleId}
                  onCommentUpdated={onCommentUpdated}
                  level={level + 1}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default CommentItem