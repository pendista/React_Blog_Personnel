from rest_framework import status, generics, permissions, filters
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from rest_framework.views import APIView
from django.shortcuts import get_object_or_404
from django.db.models import Q
from django.utils import timezone

from .models import Article, Category, ArticleLike
from .serializers import (
    ArticleSerializer,
    ArticleCreateSerializer,
    ArticleUpdateSerializer,
    ArticleLikeSerializer,
    ArticleFeedSerializer,
    CategorySerializer
)


class CategoryListView(generics.ListAPIView):
    """
    Vue pour lister toutes les catégories
    """
    queryset = Category.objects.all()
    serializer_class = CategorySerializer
    permission_classes = [permissions.AllowAny]
    
    def list(self, request, *args, **kwargs):
        response = super().list(request, *args, **kwargs)
        print("📂 Catégories envoyées:", response.data)
        return response


class ArticleListView(generics.ListCreateAPIView):
    """
    Vue pour lister et créer des articles
    """
    serializer_class = ArticleSerializer
    permission_classes = [permissions.IsAuthenticated]
    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    search_fields = ['title', 'content', 'tags']
    ordering_fields = ['created_at', 'updated_at', 'published_at', 'likes_count', 'views_count']
    ordering = ['-published_at', '-created_at']
    
    def get_queryset(self):
        user = self.request.user
        
        # Articles de l'utilisateur connecté
        user_articles = Article.objects.filter(author=user)
        
        # Articles publics des amis (non bloqués)
        from friends.models import Friendship, UserBlock
        
        # Obtenir les amis acceptés
        friends = Friendship.objects.filter(
            Q(sender=user, status='accepted') | Q(receiver=user, status='accepted')
        )
        
        friend_ids = []
        for friendship in friends:
            if friendship.sender == user:
                friend_ids.append(friendship.receiver.id)
            else:
                friend_ids.append(friendship.sender.id)
        
        # Obtenir les utilisateurs bloqués
        blocked_users = UserBlock.objects.filter(blocker=user).values_list('blocked_user_id', flat=True)
        
        # Articles publics des amis (non bloqués)
        friend_articles = Article.objects.filter(
            author_id__in=friend_ids,
            visibility='public',
            published_at__isnull=False
        ).exclude(author_id__in=blocked_users)
        
        # Combiner les querysets
        return (user_articles | friend_articles).distinct()


class ArticleDetailView(generics.RetrieveUpdateDestroyAPIView):
    """
    Vue pour afficher, modifier et supprimer un article
    """
    serializer_class = ArticleSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_queryset(self):
        user = self.request.user
        
        # Articles de l'utilisateur connecté
        user_articles = Article.objects.filter(author=user)
        
        # Articles publics des amis (non bloqués)
        from friends.models import Friendship, UserBlock
        
        friends = Friendship.objects.filter(
            Q(sender=user, status='accepted') | Q(receiver=user, status='accepted')
        )
        
        friend_ids = []
        for friendship in friends:
            if friendship.sender == user:
                friend_ids.append(friendship.receiver.id)
            else:
                friend_ids.append(friendship.sender.id)
        
        blocked_users = UserBlock.objects.filter(blocker=user).values_list('blocked_user_id', flat=True)
        
        friend_articles = Article.objects.filter(
            author_id__in=friend_ids,
            visibility='public',
            published_at__isnull=False
        ).exclude(author_id__in=blocked_users)
        
        return (user_articles | friend_articles).distinct()
    
    def retrieve(self, request, *args, **kwargs):
        article = self.get_object()
        # Incrémenter le compteur de vues
        article.increment_views()
        return super().retrieve(request, *args, **kwargs)
    
    def update(self, request, *args, **kwargs):
        # Vérifier que l'utilisateur est l'auteur
        article = self.get_object()
        if article.author != request.user:
            return Response(
                {"detail": "Vous n'êtes pas autorisé à modifier cet article."},
                status=status.HTTP_403_FORBIDDEN
            )
        
        return super().update(request, *args, **kwargs)
    
    def destroy(self, request, *args, **kwargs):
        # Vérifier que l'utilisateur est l'auteur
        article = self.get_object()
        if article.author != request.user:
            return Response(
                {"detail": "Vous n'êtes pas autorisé à supprimer cet article."},
                status=status.HTTP_403_FORBIDDEN
            )
        
        return super().destroy(request, *args, **kwargs)


class ArticleCreateView(generics.CreateAPIView):
    """
    Vue pour créer un nouvel article
    """
    serializer_class = ArticleCreateSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def create(self, request, *args, **kwargs):
        # Debug: afficher les données reçues
        print("📥 Données reçues:", request.data)
        print("📥 Fichiers reçus:", request.FILES)
        print("📥 Content-Type:", request.content_type)
        
        # Fusionner les données POST et FILES
        data = request.data.copy()
        if request.FILES:
            data.update(request.FILES)
        
        serializer = self.get_serializer(data=data)
        if not serializer.is_valid():
            print("❌ Erreurs de validation:", serializer.errors)
            print("❌ Données invalides:", data)
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
        
        print("✅ Validation réussie")
        self.perform_create(serializer)
        headers = self.get_success_headers(serializer.data)
        
        # Debug: afficher la réponse
        print("📤 Réponse envoyée:", serializer.data)
        
        return Response(serializer.data, status=status.HTTP_201_CREATED, headers=headers)
    
    def perform_create(self, serializer):
        serializer.save(author=self.request.user)


class ArticleFeedView(generics.ListAPIView):
    """
    Vue pour le fil d'actualité des articles
    """
    serializer_class = ArticleFeedSerializer
    permission_classes = [permissions.IsAuthenticated]
    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    search_fields = ['title', 'content', 'tags']
    ordering_fields = ['created_at', 'published_at', 'likes_count', 'views_count']
    ordering = ['-published_at', '-created_at']
    
    def get_queryset(self):
        user = self.request.user
        
        # Articles de l'utilisateur connecté
        user_articles = Article.objects.filter(author=user)
        
        # Articles publics des amis (non bloqués)
        from friends.models import Friendship, UserBlock
        
        friends = Friendship.objects.filter(
            Q(sender=user, status='accepted') | Q(receiver=user, status='accepted')
        )
        
        friend_ids = []
        for friendship in friends:
            if friendship.sender == user:
                friend_ids.append(friendship.receiver.id)
            else:
                friend_ids.append(friendship.sender.id)
        
        blocked_users = UserBlock.objects.filter(blocker=user).values_list('blocked_user_id', flat=True)
        
        friend_articles = Article.objects.filter(
            author_id__in=friend_ids,
            visibility='public',
            published_at__isnull=False
        ).exclude(author_id__in=blocked_users)
        
        return (user_articles | friend_articles).distinct()


class ArticleLikeView(APIView):
    """
    Vue pour liker/unliker un article
    """
    permission_classes = [permissions.IsAuthenticated]
    
    def post(self, request, article_id):
        article = get_object_or_404(Article, id=article_id)
        user = request.user
        
        # Vérifier si l'utilisateur peut voir l'article
        if not article.can_be_viewed_by(user):
            return Response(
                {"detail": "Vous n'êtes pas autorisé à voir cet article."},
                status=status.HTTP_403_FORBIDDEN
            )
        
        # Vérifier si l'utilisateur a déjà liké cet article
        like, created = ArticleLike.objects.get_or_create(
            user=user,
            article=article
        )
        
        if created:
            return Response({
                "message": "Article liké avec succès.",
                "liked": True
            }, status=status.HTTP_201_CREATED)
        else:
            # Si déjà liké, supprimer le like
            like.delete()
            return Response({
                "message": "Like supprimé.",
                "liked": False
            }, status=status.HTTP_200_OK)


class UserArticlesView(generics.ListAPIView):
    """
    Vue pour lister les articles d'un utilisateur spécifique
    """
    serializer_class = ArticleFeedSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_queryset(self):
        user = self.request.user
        target_user_id = self.kwargs.get('user_id')
        
        # Vérifier si l'utilisateur peut voir les articles de la cible
        from friends.models import Friendship, UserBlock
        
        # Si c'est l'utilisateur connecté
        if user.id == target_user_id:
            return Article.objects.filter(author=user)
        
        # Vérifier s'ils sont amis
        friendship = Friendship.objects.filter(
            (Q(sender=user, receiver_id=target_user_id) | 
             Q(sender_id=target_user_id, receiver=user)) &
            Q(status='accepted')
        ).first()
        
        if not friendship:
            return Article.objects.none()
        
        # Vérifier s'il y a un blocage
        if UserBlock.objects.filter(
            Q(blocker=user, blocked_user_id=target_user_id) |
            Q(blocker_id=target_user_id, blocked_user=user)
        ).exists():
            return Article.objects.none()
        
        # Retourner les articles publics
        return Article.objects.filter(
            author_id=target_user_id,
            visibility='public',
            published_at__isnull=False
        )


@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated])
def article_stats(request, article_id):
    """
    Vue pour obtenir les statistiques d'un article
    """
    article = get_object_or_404(Article, id=article_id)
    
    # Vérifier les permissions
    if not article.can_be_viewed_by(request.user):
        return Response(
            {"detail": "Vous n'êtes pas autorisé à voir cet article."},
            status=status.HTTP_403_FORBIDDEN
        )
    
    stats = {
        'views_count': article.views_count,
        'likes_count': article.likes_count,
        'comments_count': article.comments.count(),
        'is_liked': ArticleLike.objects.filter(user=request.user, article=article).exists()
    }
    
    return Response(stats, status=status.HTTP_200_OK)
