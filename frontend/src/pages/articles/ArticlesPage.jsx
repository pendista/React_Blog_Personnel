import React, { useState } from 'react'
import { useQuery } from 'react-query'
import { Link } from 'react-router-dom'
import { articlesAPI } from '../../services/api'
import LoadingSpinner from '../../components/ui/LoadingSpinner'
import ArticleCard from '../../components/articles/ArticleCard'
import { MagnifyingGlassIcon, FunnelIcon } from '@heroicons/react/24/outline'

const ArticlesPage = () => {
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('')
  const [sortBy, setSortBy] = useState('-created_at')
  const [currentPage, setCurrentPage] = useState(1)

  // Récupérer les catégories
  const { data: categories } = useQuery(
    'categories',
    articlesAPI.getCategories,
    {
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
    }
  )

  // Récupérer les articles avec filtres
  const {
    data: articlesData,
    isLoading,
    error,
  } = useQuery(
    ['articles', searchTerm, selectedCategory, sortBy, currentPage],
    () =>
      articlesAPI.getArticles({
        search: searchTerm,
        category: selectedCategory,
        ordering: sortBy,
        page: currentPage,
      }),
    {
      select: (response) => response.data,
      keepPreviousData: true,
    }
  )

  const sortOptions = [
    { value: '-created_at', label: 'Plus récents' },
    { value: 'created_at', label: 'Plus anciens' },
    { value: '-likes_count', label: 'Plus aimés' },
    { value: '-views_count', label: 'Plus vus' },
    { value: 'title', label: 'Titre A-Z' },
  ]

  const handleSearch = (e) => {
    e.preventDefault()
    setCurrentPage(1)
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-600 mb-4">Erreur lors du chargement des articles</p>
          <button
            onClick={() => window.location.reload()}
            className="btn btn-primary"
          >
            Réessayer
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* En-tête */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-4">
            Découvrez nos articles
          </h1>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Explorez une collection d'articles passionnants écrits par notre communauté.
          </p>
        </div>

        {/* Filtres et recherche */}
        <div className="card p-6 mb-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {/* Recherche */}
            <div className="md:col-span-2">
              <form onSubmit={handleSearch} className="relative">
                <input
                  type="text"
                  placeholder="Rechercher des articles..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="form-input pl-10 w-full"
                />
                <MagnifyingGlassIcon className="h-5 w-5 text-gray-400 absolute left-3 top-1/2 transform -translate-y-1/2" />
              </form>
            </div>

            {/* Catégorie */}
            <div>
              <select
                value={selectedCategory}
                onChange={(e) => {
                  setSelectedCategory(e.target.value)
                  setCurrentPage(1)
                }}
                className="form-input w-full"
              >
                <option value="">Toutes les catégories</option>
                {Array.isArray(categories) && categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Tri */}
            <div>
              <select
                value={sortBy}
                onChange={(e) => {
                  setSortBy(e.target.value)
                  setCurrentPage(1)
                }}
                className="form-input w-full"
              >
                {sortOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Contenu principal */}
        {isLoading ? (
          <div className="flex justify-center py-12">
            <LoadingSpinner size="lg" />
          </div>
        ) : (
          <>
            {/* Résultats */}
            <div className="mb-6">
              <p className="text-gray-600">
                {articlesData?.count || 0} article(s) trouvé(s)
                {searchTerm && ` pour "${searchTerm}"`}
              </p>
            </div>

            {/* Liste des articles */}
            {articlesData?.results?.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
                {articlesData.results.map((article) => (
                  <ArticleCard key={article.id} article={article} />
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <FunnelIcon className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  Aucun article trouvé
                </h3>
                <p className="text-gray-600 mb-4">
                  Essayez de modifier vos critères de recherche ou{' '}
                  <button
                    onClick={() => {
                      setSearchTerm('')
                      setSelectedCategory('')
                      setSortBy('-created_at')
                      setCurrentPage(1)
                    }}
                    className="text-primary-600 hover:text-primary-500 font-medium"
                  >
                    réinitialisez les filtres
                  </button>
                </p>
              </div>
            )}

            {/* Pagination */}
            {articlesData?.count > 0 && (
              <div className="flex justify-center">
                <nav className="flex items-center space-x-2">
                  <button
                    onClick={() => setCurrentPage(currentPage - 1)}
                    disabled={!articlesData.previous}
                    className="btn btn-outline btn-sm disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Précédent
                  </button>
                  
                  <span className="px-4 py-2 text-sm text-gray-700">
                    Page {currentPage} sur {Math.ceil(articlesData.count / 20)}
                  </span>
                  
                  <button
                    onClick={() => setCurrentPage(currentPage + 1)}
                    disabled={!articlesData.next}
                    className="btn btn-outline btn-sm disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Suivant
                  </button>
                </nav>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}

export default ArticlesPage