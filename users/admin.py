from django.contrib import admin
from django.contrib.auth.admin import UserAdmin
from .models import CustomUser, UserOTP


@admin.register(CustomUser)
class CustomUserAdmin(UserAdmin):
    """
    Interface d'administration pour le modèle CustomUser
    """
    list_display = ['username', 'full_name', 'email', 'phone_number', 'is_phone_verified', 'is_active', 'created_at']
    list_filter = ['is_phone_verified', 'is_active', 'is_staff', 'is_superuser', 'created_at']
    search_fields = ['username', 'full_name', 'email', 'phone_number']
    ordering = ['-created_at']
    
    fieldsets = (
        (None, {'fields': ('username', 'password')}),
        ('Informations personnelles', {'fields': ('full_name', 'email', 'phone_number', 'bio', 'profile_picture', 'date_of_birth')}),
        ('Vérification', {'fields': ('is_phone_verified', 'otp_code', 'otp_created_at')}),
        ('Permissions', {'fields': ('is_active', 'is_staff', 'is_superuser', 'groups', 'user_permissions')}),
        ('Dates importantes', {'fields': ('last_login', 'created_at', 'updated_at')}),
    )
    
    add_fieldsets = (
        (None, {
            'classes': ('wide',),
            'fields': ('username', 'full_name', 'email', 'phone_number', 'password1', 'password2'),
        }),
    )
    
    readonly_fields = ['created_at', 'updated_at', 'otp_created_at']
    
    def get_queryset(self, request):
        return super().get_queryset(request).select_related()


@admin.register(UserOTP)
class UserOTPAdmin(admin.ModelAdmin):
    """
    Interface d'administration pour le modèle UserOTP
    """
    list_display = ['user', 'otp_code', 'created_at', 'expires_at', 'is_used', 'is_expired']
    list_filter = ['is_used', 'created_at', 'expires_at']
    search_fields = ['user__username', 'user__full_name', 'user__phone_number']
    ordering = ['-created_at']
    
    readonly_fields = ['created_at', 'expires_at', 'is_expired']
    
    def is_expired(self, obj):
        return obj.is_expired
    is_expired.boolean = True
    is_expired.short_description = 'Expiré'
