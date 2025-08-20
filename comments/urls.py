from django.urls import path
from . import views

app_name = 'comments'

urlpatterns = [
    # Commentaires d'un article
    path('article/<int:article_id>/', views.CommentListView.as_view(), name='article_comments'),
    path('create/', views.CommentCreateView.as_view(), name='comment_create'),
    
    # Gestion des commentaires
    path('<int:pk>/', views.CommentDetailView.as_view(), name='comment_detail'),
    path('<int:comment_id>/like/', views.CommentLikeView.as_view(), name='comment_like'),
    path('<int:comment_id>/replies/', views.CommentRepliesView.as_view(), name='comment_replies'),
    path('<int:comment_id>/stats/', views.comment_stats, name='comment_stats'),
    path('<int:comment_id>/delete/', views.delete_comment, name='delete_comment'),
    
    # Commentaires d'un utilisateur
    path('user/<int:user_id>/', views.UserCommentsView.as_view(), name='user_comments'),
] 