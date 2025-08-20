#!/usr/bin/env python3

import requests
import json

# Configuration
BASE_URL = "http://localhost:8000/api"
REGISTRATION_URL = f"{BASE_URL}/auth/register/"

# Données de test avec format sénégalais
test_data = {
    "username": "testuser123",
    "full_name": "Test User Sénégal",
    "email": "test@example.com",
    "phone_number": "+221771234567",  # Format sénégalais
    "password": "motdepasse123",
    "confirm_password": "motdepasse123"
}

def test_registration():
    print("🧪 Test d'inscription avec numéro sénégalais...")
    print(f"📤 Données envoyées: {json.dumps(test_data, indent=2)}")
    
    try:
        response = requests.post(
            REGISTRATION_URL,
            json=test_data,
            headers={'Content-Type': 'application/json'}
        )
        
        print(f"\n📊 Code de statut: {response.status_code}")
        print(f"📥 Réponse: {json.dumps(response.json(), indent=2)}")
        
        if response.status_code == 201:
            print("\n✅ Inscription réussie!")
        else:
            print(f"\n❌ Échec de l'inscription (code {response.status_code})")
            
    except requests.exceptions.ConnectionError:
        print("❌ Impossible de se connecter au serveur Django")
        print("💡 Assurez-vous que le serveur fonctionne sur http://localhost:8000")
    except Exception as e:
        print(f"❌ Erreur: {e}")

def test_senegal_formats():
    """Test différents formats de numéros sénégalais"""
    print("\n🧪 Test des différents formats sénégalais...")
    
    formats = [
        "+221771234567",  # Orange avec +221
        "+221781234567",  # Orange avec +221
        "+221761234567",  # Free avec +221
        "+221701234567",  # Expresso avec +221
        "771234567",      # Orange sans +221
        "781234567",      # Orange sans +221
        "761234567",      # Free sans +221
        "701234567",      # Expresso sans +221
    ]
    
    for i, phone in enumerate(formats):
        test_user = test_data.copy()
        test_user["username"] = f"testuser{i}"
        test_user["email"] = f"test{i}@example.com"
        test_user["phone_number"] = phone
        
        print(f"\n📱 Test du format: {phone}")
        
        try:
            response = requests.post(
                REGISTRATION_URL,
                json=test_user,
                headers={'Content-Type': 'application/json'}
            )
            
            if response.status_code == 201:
                print(f"✅ Format {phone} accepté")
            else:
                print(f"❌ Format {phone} rejeté: {response.json()}")
                
        except Exception as e:
            print(f"❌ Erreur pour {phone}: {e}")

if __name__ == "__main__":
    print("🇸🇳 Test d'inscription avec numéros sénégalais")
    print("=" * 50)
    
    # Test basique
    test_registration()
    
    # Test des formats
    test_senegal_formats()
    
    print("\n" + "=" * 50)
    print("✅ Tests terminés!")