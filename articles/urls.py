from django.urls import path
from . import views

app_name = 'articles'

urlpatterns = [
    # Catégories
    path('categories/', views.CategoryListView.as_view(), name='category_list'),
    
    # Articles
    path('', views.ArticleListView.as_view(), name='article_list'),
    path('create/', views.ArticleCreateView.as_view(), name='article_create'),
    path('feed/', views.ArticleFeedView.as_view(), name='article_feed'),
    path('<int:pk>/', views.ArticleDetailView.as_view(), name='article_detail'),
    path('<int:pk>/like/', views.ArticleLikeView.as_view(), name='article_like'),
    path('<int:pk>/stats/', views.article_stats, name='article_stats'),
    
    # Articles d'un utilisateur spécifique
    path('user/<int:user_id>/', views.UserArticlesView.as_view(), name='user_articles'),
] 