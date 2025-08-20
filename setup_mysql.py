#!/usr/bin/env python3
"""
Script pour configurer la base de données MySQL pour le projet Django
"""

import mysql.connector
from mysql.connector import Error
import os
from pathlib import Path

def create_database():
    """Créer la base de données et l'utilisateur MySQL"""
    
    # Paramètres de connexion MySQL
    host = 'localhost'
    port = 3306
    root_user = 'root'
    root_password = 'AZERTY@1234'  # Changez selon votre configuration
    
    # Paramètres pour l'application
    db_name = 'blog_db'
    django_user = 'django_user'
    django_password = 'django_password'
    
    try:
        # Connexion à MySQL en tant que root
        connection = mysql.connector.connect(
            host=host,
            port=port,
            user=root_user,
            password=root_password
        )
        
        if connection.is_connected():
            cursor = connection.cursor()
            
            # Créer la base de données
            print(f"🔧 Création de la base de données '{db_name}'...")
            cursor.execute(f"CREATE DATABASE IF NOT EXISTS {db_name} CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci")
            
            # Créer l'utilisateur Django
            print(f"👤 Création de l'utilisateur '{django_user}'...")
            cursor.execute(f"CREATE USER IF NOT EXISTS '{django_user}'@'localhost' IDENTIFIED BY '{django_password}'")
            
            # Donner les permissions à l'utilisateur
            print("🔐 Attribution des permissions...")
            cursor.execute(f"GRANT ALL PRIVILEGES ON {db_name}.* TO '{django_user}'@'localhost'")
            cursor.execute("FLUSH PRIVILEGES")
            
            print("✅ Base de données MySQL configurée avec succès !")
            
    except Error as e:
        print(f"❌ Erreur lors de la configuration MySQL: {e}")
        print("\n📋 Instructions manuelles:")
        print("1. Installez MySQL Server")
        print("2. Connectez-vous à MySQL en tant que root")
        print("3. Exécutez les commandes suivantes:")
        print(f"   CREATE DATABASE {db_name} CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;")
        print(f"   CREATE USER '{django_user}'@'localhost' IDENTIFIED BY '{django_password}';")
        print(f"   GRANT ALL PRIVILEGES ON {db_name}.* TO '{django_user}'@'localhost';")
        print("   FLUSH PRIVILEGES;")
        
    finally:
        if connection.is_connected():
            cursor.close()
            connection.close()

def create_env_file():
    """Créer le fichier .env avec les paramètres MySQL"""
    
    env_content = """# Configuration Django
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
"""
    
    env_file = Path('.env')
    if not env_file.exists():
        with open(env_file, 'w', encoding='utf-8') as f:
            f.write(env_content)
        print("✅ Fichier .env créé avec succès !")
    else:
        print("⚠️ Le fichier .env existe déjà")

if __name__ == "__main__":
    print("🚀 Configuration de MySQL pour le projet Django...")
    print("=" * 50)
    
    create_database()
    print()
    create_env_file()
    
    print("\n" + "=" * 50)
    print("📋 Prochaines étapes:")
    print("1. Assurez-vous que MySQL Server est installé et en cours d'exécution")
    print("2. Modifiez le fichier .env avec vos paramètres MySQL")
    print("3. Exécutez: python manage.py migrate")
    print("4. Exécutez: python manage.py runserver") 