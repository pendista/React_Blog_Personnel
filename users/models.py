from django.contrib.auth.models import AbstractUser
from django.db import models
from django.core.validators import RegexValidator
import uuid


class CustomUser(AbstractUser):
    """
    Modèle utilisateur personnalisé avec nom complet, nom d'utilisateur, 
    numéro de téléphone et validation OTP
    """
    
    # Champs personnalisés
    full_name = models.CharField(max_length=255, verbose_name="Nom complet")
    phone_regex = RegexValidator(
        regex=r'^\+221[0-9]{9}$|^[0-9]{9}$',
        message="Le numéro de téléphone doit être au format sénégalais: '+221123456789' ou '123456789'."
    )
    phone_number = models.CharField(
        validators=[phone_regex], 
        max_length=17, 
        unique=True,
        verbose_name="Numéro de téléphone"
    )
    
    # Champs pour la validation OTP
    is_phone_verified = models.BooleanField(default=False, verbose_name="Téléphone vérifié")
    otp_code = models.CharField(max_length=6, blank=True, null=True, verbose_name="Code OTP")
    otp_created_at = models.DateTimeField(blank=True, null=True, verbose_name="OTP créé à")
    
    # Champs pour le profil
    bio = models.TextField(blank=True, verbose_name="Biographie")
    profile_picture = models.ImageField(
        upload_to='profile_pictures/', 
        blank=True, 
        null=True,
        verbose_name="Photo de profil"
    )
    date_of_birth = models.DateField(blank=True, null=True, verbose_name="Date de naissance")
    
    # Champs de date
    created_at = models.DateTimeField(auto_now_add=True, verbose_name="Créé le")
    updated_at = models.DateTimeField(auto_now=True, verbose_name="Modifié le")
    
    # Configuration
    USERNAME_FIELD = 'username'
    REQUIRED_FIELDS = ['full_name', 'phone_number', 'email']
    
    class Meta:
        verbose_name = "Utilisateur"
        verbose_name_plural = "Utilisateurs"
        ordering = ['-created_at']
    
    def __str__(self):
        return f"{self.full_name} (@{self.username})"
    
    def get_full_name(self):
        return self.full_name
    
    def get_short_name(self):
        return self.username
    
    @property
    def is_verified(self):
        return self.is_phone_verified


class UserOTP(models.Model):
    """
    Modèle pour gérer les codes OTP de manière sécurisée
    """
    user = models.ForeignKey(CustomUser, on_delete=models.CASCADE, related_name='otps')
    otp_code = models.CharField(max_length=4)
    created_at = models.DateTimeField(auto_now_add=True)
    expires_at = models.DateTimeField()
    is_used = models.BooleanField(default=False)
    
    class Meta:
        verbose_name = "Code OTP"
        verbose_name_plural = "Codes OTP"
        ordering = ['-created_at']
    
    def __str__(self):
        return f"OTP pour {self.user.username} - {self.created_at}"
    
    @property
    def is_expired(self):
        from django.utils import timezone
        return timezone.now() > self.expires_at
