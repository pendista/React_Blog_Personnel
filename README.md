# Blog Personnel - Backend Django



## 🚀 Fonctionnalités

### 1. Authentification et Gestion des Utilisateurs
- **Inscription** avec nom complet, nom d'utilisateur, numéro de téléphone et mot de passe
- **Validation OTP** du numéro de téléphone (code "1111" en développement)
- **Connexion** avec nom d'utilisateur et mot de passe
- **Gestion de profil** utilisateur avec photo de profil et biographie

### 2. Gestion des Articles
- **Création d'articles** avec titre, contenu, visibilité (public/privé)
- **Programmation de publication** à une date et heure choisies
- **Gestion des commentaires** (activer/désactiver)
- **Likes et statistiques** (vues, likes)
- **Catégorisation** des articles

### 3. Système d'Amis
- **Recherche d'utilisateurs** par nom d'utilisateur ou numéro de téléphone
- **Demandes d'amitié** avec messages personnalisés
- **Gestion des amis** (accepter, refuser, supprimer)
- **Blocage d'utilisateurs** avec raison

### 4. Commentaires
- **Commentaires sur les articles** avec système de réponses
- **Likes sur les commentaires**
- **Modération** (auteur peut supprimer ses commentaires, propriétaire de l'article peut supprimer tous les commentaires)

### 5. Fil d'Actualité
- **Articles personnels** de l'utilisateur connecté
- **Articles publics des amis** (non bloqués)
- **Filtrage et recherche** des articles


## 📋 Prérequis

- Python 3.8+
- PostgreSQL (optionnel, SQLite par défaut)
- pip


```

2. **Créer un environnement virtuel**
```bash
python -m venv venv
# Windows
venv\Scripts\activate
# Linux/Mac
source venv/bin/activate
```

3. **Installer les dépendances**
```bash
pip install -r requirements.txt
```



6. **Appliquer les migrations**
```bash
python manage.py makemigrations
python manage.py migrate
```

7. **Créer un superutilisateur**
```bash
python manage.py createsuperuser
```

8. **Lancer le serveur**
```bash
python manage.py runserver
```

## 📁 Structure du Projet

```
blog/
├── blog_backend/          # Configuration principale Django
├── users/                 # Gestion des utilisateurs et OTP
├── articles/              # Gestion des articles et catégories
├── friends/               # Système d'amis et blocages
├── comments/              # Système de commentaires
├── media/                 # Fichiers uploadés
├── staticfiles/           # Fichiers statiques
├── requirements.txt       # Dépendances Python
├── env.example           # Variables d'environnement
└── README.md             # Documentation
```

## 🔌 API Endpoints

### Authentification (`/api/auth/`)
- `POST /register/` - Inscription utilisateur
- `POST /login/` - Connexion
- `POST /logout/` - Déconnexion
- `POST /verify-otp/` - Vérification OTP
- `POST /resend-otp/` - Renvoi OTP
- `GET /profile/` - Profil utilisateur
- `PUT /profile/update/` - Mise à jour profil
- `POST /change-password/` - Changement mot de passe
- `GET /dashboard/` - Tableau de bord

### Articles (`/api/articles/`)
- `GET /` - Liste des articles
- `POST /create/` - Créer un article
- `GET /feed/` - Fil d'actualité
- `GET /<id>/` - Détail article
- `PUT /<id>/` - Modifier article
- `DELETE /<id>/` - Supprimer article
- `POST /<id>/like/` - Liker/unliker article
- `GET /<id>/stats/` - Statistiques article
- `GET /categories/` - Liste catégories
- `GET /user/<user_id>/` - Articles d'un utilisateur

### Amis (`/api/friends/`)
- `GET /list/` - Liste des amis
- `POST /send-request/` - Envoyer demande d'amitié
- `POST /accept-request/` - Accepter demande
- `POST /reject-request/` - Refuser demande
- `POST /remove/<friend_id>/` - Supprimer ami
- `POST /block/` - Bloquer utilisateur
- `POST /unblock/` - Débloquer utilisateur
- `POST /search/` - Rechercher utilisateurs
- `GET /requests-count/` - Nombre de demandes

### Commentaires (`/api/comments/`)
- `GET /article/<article_id>/` - Commentaires d'un article
- `POST /create/` - Créer commentaire
- `GET /<id>/` - Détail commentaire
- `PUT /<id>/` - Modifier commentaire
- `DELETE /<id>/` - Supprimer commentaire
- `POST /<id>/like/` - Liker/unliker commentaire
- `GET /<id>/replies/` - Réponses à un commentaire
- `GET /<id>/stats/` - Statistiques commentaire
- `GET /user/<user_id>/` - Commentaires d'un utilisateur

## 🔐 Sécurité

- **Validation OTP** pour les numéros de téléphone
- **Authentification par token** pour l'API
- **Permissions granulaires** sur les ressources
- **Validation des données** côté serveur
- **Protection CORS** configurée

