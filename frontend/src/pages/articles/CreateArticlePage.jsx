import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { useMutation, useQuery } from 'react-query'
import { articlesAPI } from '../../services/api'
import LoadingSpinner from '../../components/ui/LoadingSpinner'
import toast from 'react-hot-toast'
import { ArrowLeftIcon, PhotoIcon } from '@heroicons/react/24/outline'

const CreateArticlePage = () => {
  const [previewMode, setPreviewMode] = useState(false)
  const [featuredImage, setFeaturedImage] = useState(null)
  const navigate = useNavigate()

  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
    setValue,
  } = useForm({
    defaultValues: {
      visibility: 'public',
      allow_comments: true,
    },
  })

  const content = watch('content')

  // Récupérer les catégories
  const { data: categories } = useQuery('categories', articlesAPI.getCategories, {
    select: (response) => {
      console.log('📂 Réponse catégories brute:', response)
      // Gérer différents formats de réponse
      if (response.data?.results) {
        return response.data.results
      } else if (Array.isArray(response.data)) {
        return response.data
      } else if (response.data?.data) {
        return response.data.data
      } else {
        console.warn('⚠️ Format de réponse inattendu pour les catégories:', response)
        return []
      }
    },
  })

  // Mutation pour créer l'article
  const createArticleMutation = useMutation(
    (articleData) => articlesAPI.createArticle(articleData),
    {
      onSuccess: (response) => {
        console.log('✅ Article créé:', response.data)
        if (response.data && response.data.id) {
          toast.success('Article créé avec succès !')
          navigate(`/articles/${response.data.id}`)
        } else {
          console.error('❌ ID manquant dans la réponse:', response.data)
          toast.error('Erreur: ID de l\'article manquant')
          navigate('/articles')
        }
      },
      onError: (error) => {
        console.error('❌ Erreur création article:', error)
        toast.error(error.response?.data?.message || 'Erreur lors de la création')
      },
    }
  )

  const onSubmit = async (data) => {
    const formData = new FormData()
    
    // Debug: afficher les données envoyées
    console.log('📝 Données du formulaire:', data)
    
    // Ajouter tous les champs
    Object.keys(data).forEach((key) => {
      if (data[key] !== null && data[key] !== undefined) {
        formData.append(key, data[key])
        console.log(`📤 Ajouté ${key}:`, data[key])
      }
    })

    // Ajouter l'image si présente
    if (featuredImage) {
      formData.append('featured_image', featuredImage)
      console.log('📤 Ajouté featured_image:', featuredImage.name)
    }

    // Debug: afficher le FormData
    for (let [key, value] of formData.entries()) {
      console.log(`📦 FormData ${key}:`, value)
    }

    createArticleMutation.mutate(formData)
  }

  const handleImageChange = (e) => {
    const file = e.target.files[0]
    if (file) {
      if (file.size > 5 * 1024 * 1024) { // 5MB max
        toast.error('L\'image ne peut pas dépasser 5MB')
        return
      }
      setFeaturedImage(file)
    }
  }

  const generateExcerpt = () => {
    const text = content || ''
    const excerpt = text.slice(0, 200) + (text.length > 200 ? '...' : '')
    setValue('excerpt', excerpt)
    toast.success('Extrait généré automatiquement')
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* En-tête */}
        <div className="flex items-center justify-between mb-8">
          <button
            onClick={() => navigate(-1)}
            className="btn btn-ghost btn-sm"
          >
            <ArrowLeftIcon className="h-4 w-4 mr-2" />
            Retour
          </button>

          <div className="flex items-center space-x-4">
            <button
              type="button"
              onClick={() => setPreviewMode(!previewMode)}
              className="btn btn-outline btn-sm"
            >
              {previewMode ? 'Mode édition' : 'Aperçu'}
            </button>
          </div>
        </div>

        <div className="card p-6 md:p-8">
          <h1 className="text-2xl font-bold text-gray-900 mb-8">
            Créer un nouvel article
          </h1>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            {/* Titre */}
            <div className="form-group">
              <label htmlFor="title" className="form-label">
                Titre de l'article *
              </label>
              <input
                id="title"
                type="text"
                className="form-input"
                placeholder="Donnez un titre accrocheur à votre article"
                {...register('title', {
                  required: 'Le titre est requis',
                  minLength: {
                    value: 5,
                    message: 'Le titre doit contenir au moins 5 caractères'
                  }
                })}
              />
              {errors.title && (
                <p className="form-error">{errors.title.message}</p>
              )}
            </div>

            {/* Catégorie et visibilité */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="form-group">
                <label htmlFor="category" className="form-label">
                  Catégorie
                </label>
                                 <select
                   id="category"
                   className="form-input"
                   {...register('category_id')}
                 >
                  <option value="">Aucune catégorie</option>
                  {Array.isArray(categories) && categories.map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="visibility" className="form-label">
                  Visibilité
                </label>
                <select
                  id="visibility"
                  className="form-input"
                  {...register('visibility')}
                >
                  <option value="public">Public</option>
                  <option value="private">Privé</option>
                </select>
              </div>
            </div>

            {/* Image à la une */}
            <div className="form-group">
              <label className="form-label">
                Image à la une
              </label>
              <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-300 border-dashed rounded-md hover:border-primary-400 transition-colors">
                <div className="space-y-1 text-center">
                  {featuredImage ? (
                    <div className="space-y-2">
                      <img
                        src={URL.createObjectURL(featuredImage)}
                        alt="Aperçu"
                        className="mx-auto h-32 w-auto rounded-lg object-cover"
                      />
                      <button
                        type="button"
                        onClick={() => setFeaturedImage(null)}
                        className="text-sm text-red-600 hover:text-red-500"
                      >
                        Supprimer l'image
                      </button>
                    </div>
                  ) : (
                    <>
                      <PhotoIcon className="mx-auto h-12 w-12 text-gray-400" />
                      <div className="flex text-sm text-gray-600">
                        <label
                          htmlFor="featured_image"
                          className="relative cursor-pointer bg-white rounded-md font-medium text-primary-600 hover:text-primary-500 focus-within:outline-none focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-primary-500"
                        >
                          <span>Télécharger un fichier</span>
                          <input
                            id="featured_image"
                            type="file"
                            accept="image/*"
                            className="sr-only"
                            onChange={handleImageChange}
                          />
                        </label>
                        <p className="pl-1">ou glisser-déposer</p>
                      </div>
                      <p className="text-xs text-gray-500">
                        PNG, JPG, GIF jusqu'à 5MB
                      </p>
                    </>
                  )}
                </div>
              </div>
            </div>

            {/* Extrait */}
            <div className="form-group">
              <label htmlFor="excerpt" className="form-label flex items-center justify-between">
                <span>Extrait</span>
                <button
                  type="button"
                  onClick={generateExcerpt}
                  className="text-sm text-primary-600 hover:text-primary-500 font-medium"
                >
                  Générer automatiquement
                </button>
              </label>
              <textarea
                id="excerpt"
                rows={3}
                className="form-textarea"
                placeholder="Résumé de votre article qui apparaîtra dans les aperçus"
                {...register('excerpt')}
              />
              <p className="text-xs text-gray-500 mt-1">
                Recommandé : 150-300 caractères
              </p>
            </div>

            {/* Contenu */}
            <div className="form-group">
              <label htmlFor="content" className="form-label">
                Contenu de l'article *
              </label>
              {previewMode ? (
                <div className="min-h-[400px] p-4 border border-gray-300 rounded-md bg-gray-50">
                  <div className="prose max-w-none">
                    {content ? (
                      <div className="whitespace-pre-wrap">{content}</div>
                    ) : (
                      <p className="text-gray-500 italic">
                        Commencez à écrire pour voir l'aperçu...
                      </p>
                    )}
                  </div>
                </div>
              ) : (
                <textarea
                  id="content"
                  rows={20}
                  className="form-textarea font-mono"
                  placeholder="Écrivez votre article ici... Vous pouvez utiliser Markdown pour la mise en forme."
                  {...register('content', {
                    required: 'Le contenu est requis',
                    minLength: {
                      value: 100,
                      message: 'Le contenu doit contenir au moins 100 caractères'
                    }
                  })}
                />
              )}
              {errors.content && (
                <p className="form-error">{errors.content.message}</p>
              )}
              <p className="text-xs text-gray-500 mt-1">
                Support Markdown : **gras**, *italique*, # titres, [liens](url), etc.
              </p>
            </div>

            {/* Tags */}
            <div className="form-group">
              <label htmlFor="tags" className="form-label">
                Tags
              </label>
              <input
                id="tags"
                type="text"
                className="form-input"
                placeholder="tag1, tag2, tag3"
                {...register('tags')}
              />
              <p className="text-xs text-gray-500 mt-1">
                Séparez les tags par des virgules
              </p>
            </div>

            {/* Options */}
            <div className="space-y-3">
              <div className="flex items-center">
                <input
                  id="allow_comments"
                  type="checkbox"
                  className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                  {...register('allow_comments')}
                />
                <label htmlFor="allow_comments" className="ml-2 block text-sm text-gray-900">
                  Autoriser les commentaires
                </label>
              </div>
            </div>

            {/* Actions */}
            <div className="flex items-center justify-end space-x-4 pt-6 border-t border-gray-200">
              <button
                type="button"
                onClick={() => navigate(-1)}
                className="btn btn-ghost"
              >
                Annuler
              </button>
              <button
                type="submit"
                disabled={createArticleMutation.isLoading}
                className="btn btn-primary"
              >
                {createArticleMutation.isLoading ? (
                  <>
                    <LoadingSpinner size="sm" className="mr-2" />
                    Publication...
                  </>
                ) : (
                  'Publier l\'article'
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}

export default CreateArticlePage