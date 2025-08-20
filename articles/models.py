from django.db import models
from django.conf import settings
from django.utils import timezone


class Category(models.Model):
    """
    Modèle pour les catégories d'articles
    """
    name = models.CharField(max_length=100, verbose_name="Nom")
    description = models.TextField(blank=True, verbose_name="Description")
    created_at = models.DateTimeField(auto_now_add=True, verbose_name="Créé le")
    
    class Meta:
        verbose_name = "Catégorie"
        verbose_name_plural = "Catégories"
        ordering = ['name']
    
    def __str__(self):
        return self.name


class Article(models.Model):
    """
    Modèle pour les articles du blog
    """
    VISIBILITY_CHOICES = [
        ('public', 'Public'),
        ('private', 'Privé'),
    ]
    
    # Informations de base
    title = models.CharField(max_length=255, verbose_name="Titre")
    content = models.TextField(verbose_name="Contenu")
    excerpt = models.TextField(blank=True, verbose_name="Extrait")
    
    # Auteur et propriétés
    author = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='articles',
        verbose_name="Auteur"
    )
    category = models.ForeignKey(
        Category,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='articles',
        verbose_name="Catégorie"
    )
    
    # Visibilité et permissions
    visibility = models.CharField(
        max_length=10,
        choices=VISIBILITY_CHOICES,
        default='public',
        verbose_name="Visibilité"
    )
    allow_comments = models.BooleanField(default=True, verbose_name="Autoriser les commentaires")
    
    # Programmation de publication
    is_scheduled = models.BooleanField(default=False, verbose_name="Publication programmée")
    scheduled_publish_date = models.DateTimeField(
        blank=True,
        null=True,
        verbose_name="Date de publication programmée"
    )
    
    # Métadonnées
    featured_image = models.ImageField(
        upload_to='article_images/',
        blank=True,
        null=True,
        verbose_name="Image à la une"
    )
    tags = models.CharField(max_length=500, blank=True, verbose_name="Tags")
    
    # Statistiques
    views_count = models.PositiveIntegerField(default=0, verbose_name="Nombre de vues")
    likes_count = models.PositiveIntegerField(default=0, verbose_name="Nombre de likes")
    
    # Dates
    created_at = models.DateTimeField(auto_now_add=True, verbose_name="Créé le")
    updated_at = models.DateTimeField(auto_now=True, verbose_name="Modifié le")
    published_at = models.DateTimeField(blank=True, null=True, verbose_name="Publié le")
    
    class Meta:
        verbose_name = "Article"
        verbose_name_plural = "Articles"
        ordering = ['-published_at', '-created_at']
    
    def __str__(self):
        return self.title
    
    def save(self, *args, **kwargs):
        # Si l'article n'est pas programmé et n'a pas de date de publication
        if not self.is_scheduled and not self.published_at:
            self.published_at = timezone.now()
        # Si l'article est programmé et que la date est atteinte
        elif self.is_scheduled and self.scheduled_publish_date and self.scheduled_publish_date <= timezone.now():
            self.published_at = self.scheduled_publish_date
            self.is_scheduled = False
        
        super().save(*args, **kwargs)
    
    @property
    def is_published(self):
        """Vérifie si l'article est publié"""
        if self.is_scheduled:
            return self.scheduled_publish_date and self.scheduled_publish_date <= timezone.now()
        return self.published_at is not None
    
    def can_be_viewed_by(self, user):
        """Vérifie si un utilisateur peut voir l'article"""
        if not self.is_published:
            return False
        
        # L'auteur peut toujours voir ses articles
        if user == self.author:
            return True
        
        # Les articles privés ne sont visibles que par l'auteur
        if self.visibility == 'private':
            return False
        
        # Les articles publics sont visibles par tous
        return True
    
    def increment_views(self):
        """Incrémente le compteur de vues"""
        self.views_count += 1
        self.save(update_fields=['views_count'])


class ArticleLike(models.Model):
    """
    Modèle pour les likes d'articles
    """
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='article_likes',
        verbose_name="Utilisateur"
    )
    article = models.ForeignKey(
        Article,
        on_delete=models.CASCADE,
        related_name='likes',
        verbose_name="Article"
    )
    created_at = models.DateTimeField(auto_now_add=True, verbose_name="Créé le")
    
    class Meta:
        verbose_name = "Like d'article"
        verbose_name_plural = "Likes d'articles"
        unique_together = ['user', 'article']
        ordering = ['-created_at']
    
    def __str__(self):
        return f"{self.user.username} aime {self.article.title}"
    
    def save(self, *args, **kwargs):
        # Incrémenter le compteur de likes de l'article
        if not self.pk:  # Nouveau like
            self.article.likes_count += 1
            self.article.save(update_fields=['likes_count'])
        super().save(*args, **kwargs)
    
    def delete(self, *args, **kwargs):
        # Décrémenter le compteur de likes de l'article
        self.article.likes_count = max(0, self.article.likes_count - 1)
        self.article.save(update_fields=['likes_count'])
        super().delete(*args, **kwargs)
