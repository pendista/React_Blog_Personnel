# Blog Platform Frontend

Interface utilisateur moderne et dynamique pour la plateforme de blog, construite avec React et Tailwind CSS.

## ✨ Fonctionnalités

### 🔐 Authentification
- Inscription avec vérification OTP
- Connexion sécurisée
- Gestion de profil utilisateur
- Changement de mot de passe

### 📝 Gestion des Articles
- Création d'articles avec éditeur Markdown
- Aperçu en temps réel
- Upload d'images à la une
- Système de catégories et tags
- Articles publics/privés
- Système de likes et vues
- Programmation de publication

### 💬 Système de Commentaires
- Commentaires hiérarchiques (réponses)
- Likes sur les commentaires
- Modification et suppression
- Interface en temps réel

### 👥 Système d'Amis
- Recherche d'utilisateurs
- Demandes d'amitié
- Gestion des connexions
- Système de blocage

### 🎨 Interface Utilisateur
- Design moderne et responsive
- Thème cohérent avec Tailwind CSS
- Animations fluides
- Mode sombre/clair (configurable)
- Navigation intuitive

## 🚀 Installation

### Prérequis
- Node.js 16+
- npm ou yarn

### Étapes d'installation

1. **Installer les dépendances**
   ```bash
   cd frontend
   npm install
   ```

2. **Configuration**
   
   Vérifiez que le backend Django fonctionne sur `http://localhost:8000`
   
   Le frontend est configuré pour se connecter automatiquement à l'API backend.

3. **Lancer le serveur de développement**
   ```bash
   npm run dev
   ```

   L'application sera disponible sur `http://localhost:3000`

## 📁 Structure du Projet

```
frontend/
├── public/                 # Fichiers publics
├── src/
│   ├── components/        # Composants réutilisables
│   │   ├── Layout/       # Layout principal (Navbar, Footer)
│   │   ├── articles/     # Composants liés aux articles
│   │   ├── comments/     # Système de commentaires
│   │   └── ui/           # Composants UI génériques
│   ├── contexts/         # Contextes React (Auth, etc.)
│   ├── pages/            # Pages principales
│   │   ├── auth/         # Authentification
│   │   ├── articles/     # Gestion des articles
│   │   ├── profile/      # Profil utilisateur
│   │   └── friends/      # Système d'amis
│   ├── services/         # Services API
│   └── styles/           # Styles CSS
├── package.json
└── README.md
```

## 🛠️ Technologies Utilisées

### Frontend Core
- **React 18** - Bibliothèque UI
- **Vite** - Build tool moderne
- **React Router** - Routage côté client

### UI/UX
- **Tailwind CSS** - Framework CSS utilitaire
- **Headless UI** - Composants accessibles
- **Heroicons** - Icônes SVG

### Gestion d'État
- **React Query** - Gestion des données serveur
- **React Context** - État global de l'application
- **React Hook Form** - Gestion des formulaires

### Utilitaires
- **Axios** - Client HTTP
- **date-fns** - Manipulation des dates
- **React Hot Toast** - Notifications
- **React Markdown** - Rendu Markdown
- **js-cookie** - Gestion des cookies

## 🎯 Fonctionnalités Détaillées

### Authentification Sécurisée
- Inscription en plusieurs étapes avec vérification OTP
- Connexion avec gestion automatique des tokens
- Protection des routes privées
- Déconnexion sécurisée

### Éditeur d'Articles Avancé
- Éditeur Markdown avec aperçu en temps réel
- Upload d'images avec prévisualisation
- Génération automatique d'extraits
- Système de brouillons
- Programmation de publication

### Système Social Complet
- Profils utilisateurs détaillés
- Système d'amitié avec notifications
- Commentaires imbriqués
- Système de likes en temps réel

### Interface Responsive
- Design adaptatif pour tous les écrans
- Navigation optimisée mobile
- Chargement progressif des images
- Animations fluides

## 🔧 Configuration

### Variables d'Environnement

Créez un fichier `.env.local` si nécessaire :

```env
VITE_API_BASE_URL=http://localhost:8000
```

### Personnalisation du Thème

Modifiez `tailwind.config.js` pour personnaliser les couleurs et styles :

```javascript
theme: {
  extend: {
    colors: {
      primary: {
        // Vos couleurs personnalisées
      }
    }
  }
}
```

## 📱 Fonctionnalités Mobiles

- Interface 100% responsive
- Navigation optimisée tactile
- Gestes intuitifs
- Performance optimisée

## 🔍 SEO et Performance

- Lazy loading des images
- Code splitting automatique
- Optimisation des bundles
- Meta tags dynamiques

## 🚀 Déploiement

### Build de Production
```bash
npm run build
```

### Prévisualisation
```bash
npm run preview
```

## 🤝 Intégration Backend

Le frontend communique avec l'API Django via :

- **Authentication** : `/api/auth/`
- **Articles** : `/api/articles/`
- **Commentaires** : `/api/comments/`
- **Amis** : `/api/friends/`

Toutes les requêtes sont automatiquement authentifiées avec des tokens JWT.

## 🎨 Guide de Style

### Composants
- Utilisez les classes Tailwind pour le styling
- Suivez les conventions de nommage React
- Composants fonctionnels avec hooks

### Structure des Fichiers
- Un composant par fichier
- Import/export cohérents
- Documentation des props complexes

## 🐛 Debugging

### Outils de Développement
- React DevTools
- Redux DevTools (si utilisé)
- Network tab pour les API calls

### Logs Utiles
```javascript
// Activation des logs en développement
localStorage.debug = 'app:*'
```

## 📄 Licence

Ce projet est sous licence MIT. Voir le fichier LICENSE pour plus de détails.

## 🤝 Contribution

1. Fork le projet
2. Créez une branche feature (`git checkout -b feature/AmazingFeature`)
3. Commit vos changements (`git commit -m 'Add some AmazingFeature'`)
4. Push vers la branche (`git push origin feature/AmazingFeature`)
5. Ouvrez une Pull Request

## 📞 Support

Pour toute question ou problème :
- Ouvrez une issue sur GitHub
- Consultez la documentation de l'API backend
- Vérifiez les logs de la console

---

Développé avec ❤️ pour une expérience utilisateur moderne et intuitive.