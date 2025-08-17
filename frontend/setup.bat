@echo off
echo Installation des dependances du frontend...
echo.

echo Verification de Node.js...
node --version
if %errorlevel% neq 0 (
    echo ERREUR: Node.js n'est pas installe. Veuillez installer Node.js 16+ depuis https://nodejs.org/
    pause
    exit /b 1
)

echo.
echo Installation des packages npm...
npm install

if %errorlevel% neq 0 (
    echo ERREUR: Echec de l'installation des dependances
    pause
    exit /b 1
)

echo.
echo =========================================
echo Installation terminee avec succes !
echo.
echo Pour demarrer le serveur de developpement :
echo   npm run dev
echo.
echo L'application sera disponible sur :
echo   http://localhost:3000
echo.
echo Assurez-vous que le backend Django fonctionne sur :
echo   http://localhost:8000
echo =========================================
echo.
pause