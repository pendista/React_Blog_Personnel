import axios from 'axios'
import Cookies from 'js-cookie'
import toast from 'react-hot-toast'

// Configuration de base d'Axios
const api = axios.create({
  baseURL: 'http://localhost:8000/api',
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true,
})

// Intercepteur pour ajouter le token d'authentification
api.interceptors.request.use(
  (config) => {
    const token = Cookies.get('auth_token')
    if (token) {
      config.headers.Authorization = `Token ${token}`
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// Intercepteur pour gérer les réponses
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token expiré ou invalide
      Cookies.remove('auth_token')
      window.location.href = '/login'
    } else if (error.response?.status === 403) {
      toast.error('Accès refusé')
    } else if (error.response?.status >= 500) {
      toast.error('Erreur serveur, veuillez réessayer plus tard')
    }
    return Promise.reject(error)
  }
)

// Services d'authentification
export const authAPI = {
  register: (userData) => api.post('/auth/register/', userData),
  login: (credentials) => api.post('/auth/login/', credentials),
  logout: () => api.post('/auth/logout/'),
  verifyOTP: (data) => api.post('/auth/verify-otp/', data),
  resendOTP: (data) => api.post('/auth/resend-otp/', data),
  getProfile: () => api.get('/auth/profile/'),
  updateProfile: (data) => api.put('/auth/profile/update/', data),
  changePassword: (data) => api.post('/auth/change-password/', data),
  getDashboard: () => api.get('/auth/dashboard/'),
}

// Services des articles
export const articlesAPI = {
  getArticles: (params) => api.get('/articles/', { params }),
  getArticle: (id) => api.get(`/articles/${id}/`),
  createArticle: (data) => {
    // Si c'est un FormData, ne pas définir le Content-Type pour laisser le navigateur le faire
    if (data instanceof FormData) {
      return api.post('/articles/create/', data, {
        headers: {
          'Content-Type': undefined, // Laisse le navigateur définir le bon Content-Type avec boundary
        },
      })
    }
    return api.post('/articles/create/', data)
  },
  updateArticle: (id, data) => api.put(`/articles/${id}/`, data),
  deleteArticle: (id) => api.delete(`/articles/${id}/`),
  likeArticle: (id) => api.post(`/articles/${id}/like/`),
  getArticleStats: (id) => api.get(`/articles/${id}/stats/`),
  getUserArticles: (userId, params) => api.get(`/articles/user/${userId}/`, { params }),
  getArticleFeed: (params) => api.get('/articles/feed/', { params }),
  getCategories: () => api.get('/articles/categories/'),
}

// Services des commentaires
export const commentsAPI = {
  getArticleComments: (articleId, params) => api.get(`/comments/article/${articleId}/`, { params }),
  createComment: (data) => api.post('/comments/create/', data),
  getComment: (id) => api.get(`/comments/${id}/`),
  updateComment: (id, data) => api.put(`/comments/${id}/`, data),
  deleteComment: (id) => api.delete(`/comments/${id}/delete/`),
  likeComment: (id) => api.post(`/comments/${id}/like/`),
  getCommentReplies: (id, params) => api.get(`/comments/${id}/replies/`, { params }),
  getCommentStats: (id) => api.get(`/comments/${id}/stats/`),
  getUserComments: (userId, params) => api.get(`/comments/user/${userId}/`, { params }),
}

// Services des amis
export const friendsAPI = {
  getFriends: (params) => api.get('/friends/list/', { params }),
  sendFriendRequest: (data) => api.post('/friends/send-request/', data),
  acceptFriendRequest: (data) => api.post('/friends/accept-request/', data),
  rejectFriendRequest: (data) => api.post('/friends/reject-request/', data),
  removeFriend: (friendId) => api.delete(`/friends/remove/${friendId}/`),
  blockUser: (data) => api.post('/friends/block/', data),
  unblockUser: (data) => api.post('/friends/unblock/', data),
  searchUsers: (params) => api.get('/friends/search/', { params }),
  getFriendRequestsCount: () => api.get('/friends/requests-count/'),
}

export default api