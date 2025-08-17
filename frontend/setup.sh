#!/bin/bash

echo "Installation des dépendances du frontend..."
echo

echo "Vérification de Node.js..."
if ! command -v node &> /dev/null; then
    echo "ERREUR: Node.js n'est pas installé. Veuillez installer Node.js 16+ depuis https://nodejs.org/"
    exit 1
fi

node --version
echo

echo "Installation des packages npm..."
npm install

if [ $? -ne 0 ]; then
    echo "ERREUR: Échec de l'installation des dépendances"
    exit 1
fi

echo
echo "========================================="
echo "Installation terminée avec succès !"
echo
echo "Pour démarrer le serveur de développement :"
echo "  npm run dev"
echo
echo "L'application sera disponible sur :"
echo "  http://localhost:3000"
echo
echo "Assurez-vous que le backend Django fonctionne sur :"
echo "  http://localhost:8000"
echo "========================================="
echo