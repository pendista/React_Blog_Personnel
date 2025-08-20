from django.db import models
from django.conf import settings
from articles.models import Article


class Comment(models.Model):
    """
    Modèle pour les commentaires sur les articles
    """
    # Relations
    article = models.ForeignKey(
        Article,
        on_delete=models.CASCADE,
        related_name='comments',
        verbose_name="Article"
    )
    author = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='comments',
        verbose_name="Auteur"
    )
    parent = models.ForeignKey(
        'self',
        on_delete=models.CASCADE,
        null=True,
        blank=True,
        related_name='replies',
        verbose_name="Commentaire parent"
    )
    
    # Contenu
    content = models.TextField(verbose_name="Contenu")
    
    # Métadonnées
    is_edited = models.BooleanField(default=False, verbose_name="Modifié")
    edited_at = models.DateTimeField(blank=True, null=True, verbose_name="Modifié le")
    
    # Statistiques
    likes_count = models.PositiveIntegerField(default=0, verbose_name="Nombre de likes")
    
    # Dates
    created_at = models.DateTimeField(auto_now_add=True, verbose_name="Créé le")
    updated_at = models.DateTimeField(auto_now=True, verbose_name="Modifié le")
    
    class Meta:
        verbose_name = "Commentaire"
        verbose_name_plural = "Commentaires"
        ordering = ['created_at']
    
    def __str__(self):
        return f"Commentaire de {self.author.username} sur {self.article.title}"
    
    @property
    def is_reply(self):
        """Vérifie si c'est une réponse à un autre commentaire"""
        return self.parent is not None
    
    def can_be_edited_by(self, user):
        """Vérifie si un utilisateur peut modifier le commentaire"""
        return user == self.author
    
    def can_be_deleted_by(self, user):
        """Vérifie si un utilisateur peut supprimer le commentaire"""
        return user == self.author or user == self.article.author
    
    def save(self, *args, **kwargs):
        # Marquer comme modifié si c'est une mise à jour
        if self.pk:
            self.is_edited = True
            from django.utils import timezone
            self.edited_at = timezone.now()
        
        super().save(*args, **kwargs)


class CommentLike(models.Model):
    """
    Modèle pour les likes de commentaires
    """
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='comment_likes',
        verbose_name="Utilisateur"
    )
    comment = models.ForeignKey(
        Comment,
        on_delete=models.CASCADE,
        related_name='likes',
        verbose_name="Commentaire"
    )
    created_at = models.DateTimeField(auto_now_add=True, verbose_name="Créé le")
    
    class Meta:
        verbose_name = "Like de commentaire"
        verbose_name_plural = "Likes de commentaires"
        unique_together = ['user', 'comment']
        ordering = ['-created_at']
    
    def __str__(self):
        return f"{self.user.username} aime le commentaire de {self.comment.author.username}"
    
    def save(self, *args, **kwargs):
        # Incrémenter le compteur de likes du commentaire
        if not self.pk:  # Nouveau like
            self.comment.likes_count += 1
            self.comment.save(update_fields=['likes_count'])
        super().save(*args, **kwargs)
    
    def delete(self, *args, **kwargs):
        # Décrémenter le compteur de likes du commentaire
        self.comment.likes_count = max(0, self.comment.likes_count - 1)
        self.comment.save(update_fields=['likes_count'])
        super().delete(*args, **kwargs)
