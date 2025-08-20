from django.contrib import admin
from .models import Comment, CommentLike


@admin.register(Comment)
class CommentAdmin(admin.ModelAdmin):
    """
    Interface d'administration pour le modèle Comment
    """
    list_display = ['author', 'article', 'content_preview', 'parent', 'is_edited', 'likes_count', 'created_at']
    list_filter = ['is_edited', 'created_at', 'edited_at']
    search_fields = ['content', 'author__username', 'author__full_name', 'article__title']
    ordering = ['-created_at']
    
    fieldsets = (
        ('Contenu', {
            'fields': ('content', 'article', 'author', 'parent')
        }),
        ('Métadonnées', {
            'fields': ('is_edited', 'edited_at', 'likes_count'),
            'classes': ('collapse',)
        }),
        ('Dates', {
            'fields': ('created_at', 'updated_at'),
            'classes': ('collapse',)
        }),
    )
    
    readonly_fields = ['is_edited', 'edited_at', 'likes_count', 'created_at', 'updated_at']
    
    def content_preview(self, obj):
        return obj.content[:100] + '...' if len(obj.content) > 100 else obj.content
    content_preview.short_description = 'Aperçu du contenu'
    
    def get_queryset(self, request):
        return super().get_queryset(request).select_related('author', 'article', 'parent')


@admin.register(CommentLike)
class CommentLikeAdmin(admin.ModelAdmin):
    """
    Interface d'administration pour le modèle CommentLike
    """
    list_display = ['user', 'comment', 'created_at']
    list_filter = ['created_at']
    search_fields = ['user__username', 'user__full_name', 'comment__content']
    ordering = ['-created_at']
    
    readonly_fields = ['created_at']
    
    def get_queryset(self, request):
        return super().get_queryset(request).select_related('user', 'comment')
