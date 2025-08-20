from django.db import models
from django.conf import settings


class Friendship(models.Model):
    """
    Modèle pour gérer les relations d'amitié entre utilisateurs
    """
    STATUS_CHOICES = [
        ('pending', 'En attente'),
        ('accepted', 'Acceptée'),
        ('rejected', 'Refusée'),
        ('blocked', 'Bloquée'),
    ]
    
    # Utilisateurs
    sender = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='sent_friendships',
        verbose_name="Expéditeur"
    )
    receiver = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='received_friendships',
        verbose_name="Destinataire"
    )
    
    # Statut de la relation
    status = models.CharField(
        max_length=10,
        choices=STATUS_CHOICES,
        default='pending',
        verbose_name="Statut"
    )
    
    # Métadonnées
    message = models.TextField(blank=True, verbose_name="Message d'invitation")
    created_at = models.DateTimeField(auto_now_add=True, verbose_name="Créé le")
    updated_at = models.DateTimeField(auto_now=True, verbose_name="Modifié le")
    accepted_at = models.DateTimeField(blank=True, null=True, verbose_name="Accepté le")
    
    class Meta:
        verbose_name = "Relation d'amitié"
        verbose_name_plural = "Relations d'amitié"
        unique_together = ['sender', 'receiver']
        ordering = ['-created_at']
    
    def __str__(self):
        return f"{self.sender.username} → {self.receiver.username} ({self.get_status_display()})"
    
    @property
    def is_accepted(self):
        return self.status == 'accepted'
    
    @property
    def is_pending(self):
        return self.status == 'pending'
    
    @property
    def is_blocked(self):
        return self.status == 'blocked'


class UserBlock(models.Model):
    """
    Modèle pour gérer les blocages entre utilisateurs
    """
    blocker = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='blocked_users',
        verbose_name="Utilisateur qui bloque"
    )
    blocked_user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='blocked_by_users',
        verbose_name="Utilisateur bloqué"
    )
    reason = models.TextField(blank=True, verbose_name="Raison du blocage")
    created_at = models.DateTimeField(auto_now_add=True, verbose_name="Créé le")
    
    class Meta:
        verbose_name = "Blocage d'utilisateur"
        verbose_name_plural = "Blocages d'utilisateurs"
        unique_together = ['blocker', 'blocked_user']
        ordering = ['-created_at']
    
    def __str__(self):
        return f"{self.blocker.username} bloque {self.blocked_user.username}"
    
    def save(self, *args, **kwargs):
        # Mettre à jour le statut de l'amitié si elle existe
        friendship = Friendship.objects.filter(
            sender=self.blocker,
            receiver=self.blocked_user
        ).first()
        
        if not friendship:
            friendship = Friendship.objects.filter(
                sender=self.blocked_user,
                receiver=self.blocker
            ).first()
        
        if friendship:
            friendship.status = 'blocked'
            friendship.save()
        
        super().save(*args, **kwargs)


class FriendRequest(models.Model):
    """
    Modèle pour gérer les demandes d'amitié de manière plus détaillée
    """
    sender = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='sent_requests',
        verbose_name="Expéditeur"
    )
    receiver = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='received_requests',
        verbose_name="Destinataire"
    )
    message = models.TextField(blank=True, verbose_name="Message")
    created_at = models.DateTimeField(auto_now_add=True, verbose_name="Créé le")
    is_read = models.BooleanField(default=False, verbose_name="Lu")
    
    class Meta:
        verbose_name = "Demande d'amitié"
        verbose_name_plural = "Demandes d'amitié"
        unique_together = ['sender', 'receiver']
        ordering = ['-created_at']
    
    def __str__(self):
        return f"Demande de {self.sender.username} à {self.receiver.username}"
    
    def accept(self):
        """Accepter la demande d'amitié"""
        friendship, created = Friendship.objects.get_or_create(
            sender=self.sender,
            receiver=self.receiver,
            defaults={'status': 'accepted'}
        )
        if not created:
            friendship.status = 'accepted'
            friendship.save()
        
        # Supprimer la demande
        self.delete()
        return friendship
    
    def reject(self):
        """Refuser la demande d'amitié"""
        friendship, created = Friendship.objects.get_or_create(
            sender=self.sender,
            receiver=self.receiver,
            defaults={'status': 'rejected'}
        )
        if not created:
            friendship.status = 'rejected'
            friendship.save()
        
        # Supprimer la demande
        self.delete()
        return friendship
