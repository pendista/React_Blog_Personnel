from django.contrib import admin
from .models import Category, Article, ArticleLike


@admin.register(Category)
class CategoryAdmin(admin.ModelAdmin):
    """
    Interface d'administration pour le modèle Category
    """
    list_display = ['name', 'description', 'created_at', 'articles_count']
    search_fields = ['name', 'description']
    ordering = ['name']
    
    def articles_count(self, obj):
        return obj.articles.count()
    articles_count.short_description = 'Nombre d\'articles'


@admin.register(Article)
class ArticleAdmin(admin.ModelAdmin):
    """
    Interface d'administration pour le modèle Article
    """
    list_display = ['title', 'author', 'category', 'visibility', 'allow_comments', 'is_scheduled', 'published_at', 'views_count', 'likes_count']
    list_filter = ['visibility', 'allow_comments', 'is_scheduled', 'category', 'created_at', 'published_at']
    search_fields = ['title', 'content', 'author__username', 'author__full_name']
    ordering = ['-published_at', '-created_at']
    
    fieldsets = (
        ('Informations de base', {
            'fields': ('title', 'content', 'excerpt', 'author', 'category')
        }),
        ('Visibilité et permissions', {
            'fields': ('visibility', 'allow_comments')
        }),
        ('Programmation', {
            'fields': ('is_scheduled', 'scheduled_publish_date')
        }),
        ('Métadonnées', {
            'fields': ('featured_image', 'tags')
        }),
        ('Statistiques', {
            'fields': ('views_count', 'likes_count'),
            'classes': ('collapse',)
        }),
        ('Dates', {
            'fields': ('created_at', 'updated_at', 'published_at'),
            'classes': ('collapse',)
        }),
    )
    
    readonly_fields = ['views_count', 'likes_count', 'created_at', 'updated_at', 'published_at']
    
    def get_queryset(self, request):
        return super().get_queryset(request).select_related('author', 'category')


@admin.register(ArticleLike)
class ArticleLikeAdmin(admin.ModelAdmin):
    """
    Interface d'administration pour le modèle ArticleLike
    """
    list_display = ['user', 'article', 'created_at']
    list_filter = ['created_at']
    search_fields = ['user__username', 'user__full_name', 'article__title']
    ordering = ['-created_at']
    
    readonly_fields = ['created_at']
