from django.contrib import admin
from .models import Friendship, UserBlock, FriendRequest


@admin.register(Friendship)
class FriendshipAdmin(admin.ModelAdmin):
    """
    Interface d'administration pour le modèle Friendship
    """
    list_display = ['sender', 'receiver', 'status', 'created_at', 'accepted_at']
    list_filter = ['status', 'created_at', 'accepted_at']
    search_fields = ['sender__username', 'sender__full_name', 'receiver__username', 'receiver__full_name']
    ordering = ['-created_at']
    
    fieldsets = (
        ('Utilisateurs', {
            'fields': ('sender', 'receiver')
        }),
        ('Statut', {
            'fields': ('status', 'message')
        }),
        ('Dates', {
            'fields': ('created_at', 'updated_at', 'accepted_at'),
            'classes': ('collapse',)
        }),
    )
    
    readonly_fields = ['created_at', 'updated_at', 'accepted_at']
    
    def get_queryset(self, request):
        return super().get_queryset(request).select_related('sender', 'receiver')


@admin.register(UserBlock)
class UserBlockAdmin(admin.ModelAdmin):
    """
    Interface d'administration pour le modèle UserBlock
    """
    list_display = ['blocker', 'blocked_user', 'reason', 'created_at']
    list_filter = ['created_at']
    search_fields = ['blocker__username', 'blocker__full_name', 'blocked_user__username', 'blocked_user__full_name']
    ordering = ['-created_at']
    
    fieldsets = (
        ('Utilisateurs', {
            'fields': ('blocker', 'blocked_user')
        }),
        ('Détails', {
            'fields': ('reason', 'created_at')
        }),
    )
    
    readonly_fields = ['created_at']
    
    def get_queryset(self, request):
        return super().get_queryset(request).select_related('blocker', 'blocked_user')


@admin.register(FriendRequest)
class FriendRequestAdmin(admin.ModelAdmin):
    """
    Interface d'administration pour le modèle FriendRequest
    """
    list_display = ['sender', 'receiver', 'message', 'is_read', 'created_at']
    list_filter = ['is_read', 'created_at']
    search_fields = ['sender__username', 'sender__full_name', 'receiver__username', 'receiver__full_name']
    ordering = ['-created_at']
    
    fieldsets = (
        ('Utilisateurs', {
            'fields': ('sender', 'receiver')
        }),
        ('Détails', {
            'fields': ('message', 'is_read', 'created_at')
        }),
    )
    
    readonly_fields = ['created_at']
    
    def get_queryset(self, request):
        return super().get_queryset(request).select_related('sender', 'receiver')
