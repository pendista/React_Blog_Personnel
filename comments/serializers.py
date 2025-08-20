from rest_framework import serializers
from .models import Comment, CommentLike
from users.serializers import UserProfileSerializer


class CommentSerializer(serializers.ModelSerializer):
    """
    Sérialiseur pour les commentaires
    """
    author = UserProfileSerializer(read_only=True)
    is_liked = serializers.SerializerMethodField()
    likes_count = serializers.ReadOnlyField()
    replies_count = serializers.SerializerMethodField()
    
    class Meta:
        model = Comment
        fields = [
            'id', 'article', 'author', 'content', 'parent', 'is_edited',
            'edited_at', 'likes_count', 'is_liked', 'replies_count',
            'created_at', 'updated_at'
        ]
        read_only_fields = ['author', 'is_edited', 'edited_at', 'likes_count', 'created_at', 'updated_at']
    
    def get_is_liked(self, obj):
        request = self.context.get('request')
        if request and request.user.is_authenticated:
            return CommentLike.objects.filter(user=request.user, comment=obj).exists()
        return False
    
    def get_replies_count(self, obj):
        return obj.replies.count()
    
    def create(self, validated_data):
        validated_data['author'] = self.context['request'].user
        return super().create(validated_data)


class CommentCreateSerializer(serializers.ModelSerializer):
    """
    Sérialiseur pour créer un commentaire
    """
    class Meta:
        model = Comment
        fields = ['article', 'content', 'parent']
    
    def validate(self, attrs):
        article = attrs['article']
        user = self.context['request'].user
        
        # Vérifier que l'article autorise les commentaires
        if not article.allow_comments:
            raise serializers.ValidationError("Cet article n'autorise pas les commentaires.")
        
        # Vérifier que l'utilisateur peut voir l'article
        if not article.can_be_viewed_by(user):
            raise serializers.ValidationError("Vous n'êtes pas autorisé à commenter cet article.")
        
        # Si c'est une réponse, vérifier que le commentaire parent existe
        parent = attrs.get('parent')
        if parent:
            if parent.article != article:
                raise serializers.ValidationError("Le commentaire parent doit appartenir au même article.")
        
        return attrs
    
    def create(self, validated_data):
        validated_data['author'] = self.context['request'].user
        return super().create(validated_data)


class CommentUpdateSerializer(serializers.ModelSerializer):
    """
    Sérialiseur pour mettre à jour un commentaire
    """
    class Meta:
        model = Comment
        fields = ['content']
    
    def validate(self, attrs):
        comment = self.instance
        user = self.context['request'].user
        
        # Vérifier que l'utilisateur peut modifier le commentaire
        if not comment.can_be_edited_by(user):
            raise serializers.ValidationError("Vous n'êtes pas autorisé à modifier ce commentaire.")
        
        return attrs


class CommentLikeSerializer(serializers.ModelSerializer):
    """
    Sérialiseur pour les likes de commentaires
    """
    user = UserProfileSerializer(read_only=True)
    comment = CommentSerializer(read_only=True)
    
    class Meta:
        model = CommentLike
        fields = ['id', 'user', 'comment', 'created_at']
        read_only_fields = ['user', 'comment', 'created_at']
    
    def create(self, validated_data):
        user = self.context['request'].user
        comment = self.context['comment']
        
        # Vérifier si l'utilisateur a déjà liké ce commentaire
        if CommentLike.objects.filter(user=user, comment=comment).exists():
            raise serializers.ValidationError("Vous avez déjà liké ce commentaire.")
        
        return CommentLike.objects.create(user=user, comment=comment)


class CommentListSerializer(serializers.ModelSerializer):
    """
    Sérialiseur pour lister les commentaires d'un article
    """
    author = UserProfileSerializer(read_only=True)
    is_liked = serializers.SerializerMethodField()
    replies = serializers.SerializerMethodField()
    
    class Meta:
        model = Comment
        fields = [
            'id', 'author', 'content', 'parent', 'is_edited', 'edited_at',
            'likes_count', 'is_liked', 'replies', 'created_at', 'updated_at'
        ]
    
    def get_is_liked(self, obj):
        request = self.context.get('request')
        if request and request.user.is_authenticated:
            return CommentLike.objects.filter(user=request.user, comment=obj).exists()
        return False
    
    def get_replies(self, obj):
        # Récupérer les réponses directes
        replies = obj.replies.all().order_by('created_at')
        return CommentListSerializer(replies, many=True, context=self.context).data 