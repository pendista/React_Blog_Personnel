from rest_framework import status, generics, permissions
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from rest_framework.views import APIView
from django.shortcuts import get_object_or_404
from django.db.models import Q

from .models import Comment, CommentLike
from .serializers import (
    CommentSerializer,
    CommentCreateSerializer,
    CommentUpdateSerializer,
    CommentLikeSerializer,
    CommentListSerializer
)
from articles.models import Article


class CommentListView(generics.ListCreateAPIView):
    """
    Vue pour lister et créer des commentaires pour un article
    """
    serializer_class = CommentListSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_queryset(self):
        article_id = self.kwargs.get('article_id')
        article = get_object_or_404(Article, id=article_id)
        
        # Vérifier que l'utilisateur peut voir l'article
        if not article.can_be_viewed_by(self.request.user):
            return Comment.objects.none()
        
        # Retourner seulement les commentaires de premier niveau (pas les réponses)
        return Comment.objects.filter(article=article, parent=None).order_by('-created_at')
    
    def get_serializer_class(self):
        if self.request.method == 'POST':
            return CommentCreateSerializer
        return CommentListSerializer
    
    def perform_create(self, serializer):
        article_id = self.kwargs.get('article_id')
        article = get_object_or_404(Article, id=article_id)
        serializer.save(author=self.request.user, article=article)


class CommentDetailView(generics.RetrieveUpdateDestroyAPIView):
    """
    Vue pour afficher, modifier et supprimer un commentaire
    """
    serializer_class = CommentSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_queryset(self):
        return Comment.objects.all()
    
    def update(self, request, *args, **kwargs):
        comment = self.get_object()
        
        # Vérifier que l'utilisateur peut modifier le commentaire
        if not comment.can_be_edited_by(request.user):
            return Response(
                {"detail": "Vous n'êtes pas autorisé à modifier ce commentaire."},
                status=status.HTTP_403_FORBIDDEN
            )
        
        return super().update(request, *args, **kwargs)
    
    def destroy(self, request, *args, **kwargs):
        comment = self.get_object()
        
        # Vérifier que l'utilisateur peut supprimer le commentaire
        if not comment.can_be_deleted_by(request.user):
            return Response(
                {"detail": "Vous n'êtes pas autorisé à supprimer ce commentaire."},
                status=status.HTTP_403_FORBIDDEN
            )
        
        return super().destroy(request, *args, **kwargs)


class CommentCreateView(generics.CreateAPIView):
    """
    Vue pour créer un nouveau commentaire
    """
    serializer_class = CommentCreateSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def perform_create(self, serializer):
        serializer.save(author=self.request.user)


class CommentLikeView(APIView):
    """
    Vue pour liker/unliker un commentaire
    """
    permission_classes = [permissions.IsAuthenticated]
    
    def post(self, request, comment_id):
        comment = get_object_or_404(Comment, id=comment_id)
        user = request.user
        
        # Vérifier si l'utilisateur peut voir le commentaire
        if not comment.article.can_be_viewed_by(user):
            return Response(
                {"detail": "Vous n'êtes pas autorisé à voir ce commentaire."},
                status=status.HTTP_403_FORBIDDEN
            )
        
        # Vérifier si l'utilisateur a déjà liké ce commentaire
        like, created = CommentLike.objects.get_or_create(
            user=user,
            comment=comment
        )
        
        if created:
            return Response({
                "message": "Commentaire liké avec succès.",
                "liked": True
            }, status=status.HTTP_201_CREATED)
        else:
            # Si déjà liké, supprimer le like
            like.delete()
            return Response({
                "message": "Like supprimé.",
                "liked": False
            }, status=status.HTTP_200_OK)


class CommentRepliesView(generics.ListAPIView):
    """
    Vue pour lister les réponses à un commentaire
    """
    serializer_class = CommentListSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_queryset(self):
        comment_id = self.kwargs.get('comment_id')
        comment = get_object_or_404(Comment, id=comment_id)
        
        # Vérifier que l'utilisateur peut voir le commentaire parent
        if not comment.article.can_be_viewed_by(self.request.user):
            return Comment.objects.none()
        
        return Comment.objects.filter(parent=comment).order_by('created_at')


@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated])
def comment_stats(request, comment_id):
    """
    Vue pour obtenir les statistiques d'un commentaire
    """
    comment = get_object_or_404(Comment, id=comment_id)
    
    # Vérifier les permissions
    if not comment.article.can_be_viewed_by(request.user):
        return Response(
            {"detail": "Vous n'êtes pas autorisé à voir ce commentaire."},
            status=status.HTTP_403_FORBIDDEN
        )
    
    stats = {
        'likes_count': comment.likes_count,
        'replies_count': comment.replies.count(),
        'is_liked': CommentLike.objects.filter(user=request.user, comment=comment).exists()
    }
    
    return Response(stats, status=status.HTTP_200_OK)


class UserCommentsView(generics.ListAPIView):
    """
    Vue pour lister les commentaires d'un utilisateur
    """
    serializer_class = CommentListSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_queryset(self):
        user = self.request.user
        target_user_id = self.kwargs.get('user_id')
        
        # Si c'est l'utilisateur connecté, montrer tous ses commentaires
        if user.id == target_user_id:
            return Comment.objects.filter(author=user).order_by('-created_at')
        
        # Pour les autres utilisateurs, montrer seulement les commentaires sur des articles publics
        from friends.models import Friendship, UserBlock
        
        # Vérifier s'ils sont amis
        friendship = Friendship.objects.filter(
            (Q(sender=user, receiver_id=target_user_id) | 
             Q(sender_id=target_user_id, receiver=user)) &
            Q(status='accepted')
        ).first()
        
        if not friendship:
            return Comment.objects.none()
        
        # Vérifier s'il y a un blocage
        if UserBlock.objects.filter(
            Q(blocker=user, blocked_user_id=target_user_id) |
            Q(blocker_id=target_user_id, blocked_user=user)
        ).exists():
            return Comment.objects.none()
        
        # Retourner les commentaires sur des articles publics
        return Comment.objects.filter(
            author_id=target_user_id,
            article__visibility='public',
            article__published_at__isnull=False
        ).order_by('-created_at')


@api_view(['DELETE'])
@permission_classes([permissions.IsAuthenticated])
def delete_comment(request, comment_id):
    """
    Vue pour supprimer un commentaire
    """
    comment = get_object_or_404(Comment, id=comment_id)
    
    # Vérifier que l'utilisateur peut supprimer le commentaire
    if not comment.can_be_deleted_by(request.user):
        return Response(
            {"detail": "Vous n'êtes pas autorisé à supprimer ce commentaire."},
            status=status.HTTP_403_FORBIDDEN
        )
    
    comment.delete()
    
    return Response({
        "message": "Commentaire supprimé avec succès."
    }, status=status.HTTP_200_OK)
