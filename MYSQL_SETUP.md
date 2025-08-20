# 🗄️ Configuration MySQL pour le projet Django

## 📋 Prérequis

### 1. Installation de MySQL Server

#### Option A: Installation via XAMPP (Recommandé pour Windows)
1. Téléchargez XAMPP depuis [https://www.apachefriends.org/](https://www.apachefriends.org/)
2. Installez XAMPP avec MySQL inclus
3. Démarrez le service MySQL via le panneau de contrôle XAMPP

#### Option B: Installation MySQL Server directement
1. Téléchargez MySQL Server depuis [https://dev.mysql.com/downloads/mysql/](https://dev.mysql.com/downloads/mysql/)
2. Installez MySQL Server
3. Configurez le mot de passe root lors de l'installation

### 2. Vérification de l'installation

```bash
# Vérifier que MySQL est installé
mysql --version

# Se connecter à MySQL (remplacez 'password' par votre mot de passe root)
mysql -u root -p
```

## 🔧 Configuration de la base de données

### Méthode 1: Script automatique

```bash
# Exécuter le script de configuration
python setup_mysql.py
```

### Méthode 2: Configuration manuelle

1. **Connectez-vous à MySQL :**
```bash
mysql -u root -p
```

2. **Créez la base de données :**
```sql
CREATE DATABASE blog_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

3. **Créez l'utilisateur Django :**
```sql
CREATE USER 'django_user'@'localhost' IDENTIFIED BY 'django_password';
```

4. **Attribuez les permissions :**
```sql
GRANT ALL PRIVILEGES ON blog_db.* TO 'django_user'@'localhost';
FLUSH PRIVILEGES;
```

5. **Vérifiez la configuration :**
```sql
SHOW DATABASES;
SELECT User, Host FROM mysql.user WHERE User = 'django_user';
```

## 📝 Configuration du fichier .env

Créez un fichier `.env` à la racine du projet avec le contenu suivant :

```env
# Configuration Django
SECRET_KEY=django-insecure-your-secret-key-here-change-in-production
DEBUG=True

# Configuration de la base de données MySQL
DB_NAME=blog_db
DB_USER=django_user
DB_PASSWORD=django_password
DB_HOST=localhost
DB_PORT=3306

# Fallback vers SQLite (pour le développement)
USE_SQLITE=False

# Configuration des emails (pour OTP)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USE_TLS=True
EMAIL_HOST_USER=your-email@gmail.com
EMAIL_HOST_PASSWORD=your-app-password

# Code OTP pour le développement
OTP_CODE_DEV=1234
```

## 🚀 Migration vers MySQL

### 1. Vérifiez la configuration Django

Le fichier `blog_backend/settings.py` doit être configuré pour MySQL :

```python
DATABASES = {
    'default': {
        'ENGINE': 'django.db.backends.mysql',
        'NAME': config('DB_NAME', default='blog_db'),
        'USER': config('DB_USER', default='django_user'),
        'PASSWORD': config('DB_PASSWORD', default='django_password'),
        'HOST': config('DB_HOST', default='127.0.0.1'),
        'PORT': config('DB_PORT', default='3306'),
        'OPTIONS': {
            'charset': 'utf8mb4',
            'init_command': "SET sql_mode='STRICT_TRANS_TABLES'",
            'autocommit': True,
            'connect_timeout': 60,
            'read_timeout': 60,
            'write_timeout': 60,
        },
    }
}
```

### 2. Créez les tables

```bash
# Créer les migrations
python manage.py makemigrations

# Appliquer les migrations
python manage.py migrate
```

### 3. Créez un superutilisateur

```bash
python manage.py createsuperuser
```

### 4. Testez la connexion

```bash
# Démarrer le serveur
python manage.py runserver
```

## 🔍 Vérification

### 1. Vérifiez les tables créées

```sql
USE blog_db;
SHOW TABLES;
```

### 2. Vérifiez les données

```sql
SELECT * FROM users_customuser;
SELECT * FROM articles_article;
SELECT * FROM friends_friendship;
```

## 🛠️ Dépannage

### Erreur de connexion MySQL

**Problème :** `Can't connect to MySQL server`

**Solutions :**
1. Vérifiez que MySQL Server est démarré
2. Vérifiez les paramètres de connexion dans `.env`
3. Testez la connexion : `mysql -u django_user -p`

### Erreur d'authentification

**Problème :** `Access denied for user 'django_user'@'localhost'`

**Solutions :**
1. Vérifiez que l'utilisateur existe : `SELECT User FROM mysql.user;`
2. Réattribuez les permissions :
```sql
GRANT ALL PRIVILEGES ON blog_db.* TO 'django_user'@'localhost';
FLUSH PRIVILEGES;
```

### Erreur de caractères

**Problème :** `Incorrect string value`

**Solutions :**
1. Vérifiez que la base de données utilise `utf8mb4`
2. Vérifiez les options de connexion dans `settings.py`

## 📊 Avantages de MySQL

1. **Performance** : Plus rapide que SQLite pour les applications en production
2. **Concurrence** : Gestion multi-utilisateurs
3. **Sécurité** : Authentification et permissions avancées
4. **Scalabilité** : Support des grandes bases de données
5. **Backup** : Outils de sauvegarde et restauration

## 🔄 Retour à SQLite (si nécessaire)

Si vous voulez revenir à SQLite pour le développement :

1. **Modifiez `settings.py` :**
```python
DATABASES = {
    'default': {
        'ENGINE': 'django.db.backends.sqlite3',
        'NAME': BASE_DIR / 'db.sqlite3',
    }
}
```

2. **Modifiez `.env` :**
```env
USE_SQLITE=True
```

3. **Appliquez les migrations :**
```bash
python manage.py migrate
``` 