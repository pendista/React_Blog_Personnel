from rest_framework import serializers
from .models import Article, Category, ArticleLike
from users.serializers import UserProfileSerializer


class CategorySerializer(serializers.ModelSerializer):
    """
    Sérialiseur pour les catégories
    """
    class Meta:
        model = Category
        fields = ['id', 'name', 'description', 'created_at']


class ArticleSerializer(serializers.ModelSerializer):
    """
    Sérialiseur pour les articles
    """
    author = UserProfileSerializer(read_only=True)
    category = CategorySerializer(read_only=True)
    category_id = serializers.IntegerField(write_only=True, required=False)
    is_liked = serializers.SerializerMethodField()
    likes_count = serializers.ReadOnlyField()
    views_count = serializers.ReadOnlyField()
    
    class Meta:
        model = Article
        fields = [
            'id', 'title', 'content', 'excerpt', 'author', 'category', 'category_id',
            'visibility', 'allow_comments', 'is_scheduled', 'scheduled_publish_date',
            'featured_image', 'tags', 'views_count', 'likes_count', 'is_liked',
            'created_at', 'updated_at', 'published_at'
        ]
        read_only_fields = ['author', 'views_count', 'likes_count', 'created_at', 'updated_at', 'published_at']
    
    def get_is_liked(self, obj):
        request = self.context.get('request')
        if request and request.user.is_authenticated:
            return ArticleLike.objects.filter(user=request.user, article=obj).exists()
        return False
    
    def create(self, validated_data):
        validated_data['author'] = self.context['request'].user
        return super().create(validated_data)


class ArticleCreateSerializer(serializers.ModelSerializer):
    """
    Sérialiseur pour la création d'articles
    """
    category_id = serializers.IntegerField(write_only=True, required=False, allow_null=True)
    
    class Meta:
        model = Article
        fields = [
            'id', 'title', 'content', 'excerpt', 'category_id', 'visibility', 
            'allow_comments', 'is_scheduled', 'scheduled_publish_date',
            'featured_image', 'tags', 'created_at', 'published_at'
        ]
        read_only_fields = ['id', 'created_at', 'published_at']
    
    def validate_allow_comments(self, value):
        """Convertir la valeur en booléen si nécessaire"""
        if isinstance(value, str):
            return value.lower() in ['true', '1', 'on']
        return bool(value)
    
    def validate_is_scheduled(self, value):
        """Convertir la valeur en booléen si nécessaire"""
        if isinstance(value, str):
            return value.lower() in ['true', '1', 'on']
        return bool(value)
    
    def validate(self, attrs):
        """Validation globale"""
        # Convertir les champs booléens si nécessaire
        for field in ['allow_comments', 'is_scheduled']:
            if field in attrs and isinstance(attrs[field], str):
                attrs[field] = attrs[field].lower() in ['true', '1', 'on']
        
        return attrs
    
    def create(self, validated_data):
        # Gérer category_id si fourni
        category_id = validated_data.pop('category_id', None)
        if category_id:
            try:
                from .models import Category
                validated_data['category'] = Category.objects.get(id=category_id)
            except Category.DoesNotExist:
                raise serializers.ValidationError({"category_id": "Catégorie introuvable."})
        
        validated_data['author'] = self.context['request'].user
        return super().create(validated_data)


class ArticleUpdateSerializer(serializers.ModelSerializer):
    """
    Sérialiseur pour la mise à jour d'articles
    """
    class Meta:
        model = Article
        fields = [
            'title', 'content', 'excerpt', 'category', 'visibility', 
            'allow_comments', 'is_scheduled', 'scheduled_publish_date',
            'featured_image', 'tags'
        ]
    
    def validate(self, attrs):
        # Vérifier que l'utilisateur est l'auteur de l'article
        article = self.instance
        if article.author != self.context['request'].user:
            raise serializers.ValidationError("Vous n'êtes pas autorisé à modifier cet article.")
        
        return attrs


class ArticleLikeSerializer(serializers.ModelSerializer):
    """
    Sérialiseur pour les likes d'articles
    """
    user = UserProfileSerializer(read_only=True)
    article = ArticleSerializer(read_only=True)
    
    class Meta:
        model = ArticleLike
        fields = ['id', 'user', 'article', 'created_at']
        read_only_fields = ['user', 'article', 'created_at']
    
    def create(self, validated_data):
        user = self.context['request'].user
        article = self.context['article']
        
        # Vérifier si l'utilisateur a déjà liké cet article
        if ArticleLike.objects.filter(user=user, article=article).exists():
            raise serializers.ValidationError("Vous avez déjà liké cet article.")
        
        return ArticleLike.objects.create(user=user, article=article)


class ArticleFeedSerializer(serializers.ModelSerializer):
    """
    Sérialiseur pour le fil d'actualité des articles
    """
    author = UserProfileSerializer(read_only=True)
    category = CategorySerializer(read_only=True)
    is_liked = serializers.SerializerMethodField()
    excerpt = serializers.SerializerMethodField()
    
    class Meta:
        model = Article
        fields = [
            'id', 'title', 'excerpt', 'author', 'category', 'visibility',
            'allow_comments', 'featured_image', 'tags', 'likes_count',
            'views_count', 'is_liked', 'created_at', 'published_at'
        ]
    
    def get_is_liked(self, obj):
        request = self.context.get('request')
        if request and request.user.is_authenticated:
            return ArticleLike.objects.filter(user=request.user, article=obj).exists()
        return False
    
    def get_excerpt(self, obj):
        if obj.excerpt:
            return obj.excerpt
        # Générer un extrait automatique si aucun n'est fourni
        return obj.content[:200] + '...' if len(obj.content) > 200 else obj.content 