# Formats de Téléphone Sénégalais

## Formats Acceptés

La plateforme accepte les numéros de téléphone sénégalais dans les formats suivants :

### Format International
- **+221** suivi de 9 chiffres
- Exemple : `+221123456789`

### Format National
- 9 chiffres sans indicatif pays
- Exemple : `123456789`

## Opérateurs Sénégalais

### Orange Sénégal
- Préfixes : 77, 78, 70
- Exemples : 
  - `+221771234567`
  - `771234567`

### Free (Tigo)
- Préfixes : 76
- Exemples :
  - `+221761234567`
  - `761234567`

### Expresso
- Préfixes : 70
- Exemples :
  - `+221701234567` 
  - `701234567`

## Validation

Le système vérifie automatiquement que :
- Le numéro contient exactement 9 chiffres (format national)
- Ou commence par +221 suivi de 9 chiffres (format international)
- Aucun espace ou caractère spécial n'est autorisé

## Exemples Valides

✅ **Formats acceptés :**
- `+221771234567`
- `+221781234567`
- `+221701234567`
- `+221761234567`
- `771234567`
- `781234567`
- `701234567`
- `761234567`

❌ **Formats refusés :**
- `77 123 45 67` (espaces)
- `+221 77 123 45 67` (espaces)
- `0771234567` (commence par 0)
- `221771234567` (sans +)
- `77123456` (trop court)
- `7712345678` (trop long)

## Code OTP

Après inscription avec un numéro valide, vous recevrez un code OTP :
- En développement : utilisez le code `1111`
- En production : le code sera envoyé par SMS