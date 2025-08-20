from django.shortcuts import render
from rest_framework import status, generics, permissions
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from rest_framework.authtoken.models import Token
from rest_framework.views import APIView
from django.contrib.auth import authenticate
from django.utils import timezone
from datetime import timedelta
import random
import string

from .models import CustomUser, UserOTP
from .serializers import (
    UserRegistrationSerializer,
    OTPVerificationSerializer,
    ResendOTPSerializer,
    UserLoginSerializer,
    UserProfileSerializer,
    UserUpdateSerializer,
    PasswordChangeSerializer
)


class UserRegistrationView(APIView):
    """
    Vue pour l'inscription des utilisateurs
    """
    permission_classes = [permissions.AllowAny]
    
    def post(self, request):
        serializer = UserRegistrationSerializer(data=request.data)
        if serializer.is_valid():
            user = serializer.save()
            
            # Générer un code OTP (en développement: 1111)
            from django.conf import settings
            if settings.DEBUG:
                otp_code = settings.OTP_CODE_DEV
            else:
                otp_code = ''.join(random.choices(string.digits, k=4))
            
            # Créer l'OTP en base de données
            expires_at = timezone.now() + timedelta(minutes=10)
            UserOTP.objects.create(
                user=user,
                otp_code=otp_code,
                expires_at=expires_at
            )
            
            # En mode développement, afficher le code OTP dans la console
            if settings.DEBUG:
                print(f"🔐 CODE OTP POUR {user.phone_number}: {otp_code}")
                print(f"📱 Utilisez ce code pour vérifier votre numéro: {user.phone_number}")
            
            return Response({
                'message': 'Inscription réussie. Veuillez vérifier votre numéro de téléphone.',
                'user_id': user.id,
                'phone_number': user.phone_number,
                'debug_otp': otp_code if settings.DEBUG else None
            }, status=status.HTTP_201_CREATED)
        
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class OTPVerificationView(APIView):
    """
    Vue pour la vérification OTP
    """
    permission_classes = [permissions.AllowAny]
    
    def post(self, request):
        serializer = OTPVerificationSerializer(data=request.data)
        if serializer.is_valid():
            # Récupérer l'utilisateur depuis le sérialiseur
            phone_number = serializer.validated_data['phone_number']
            user = CustomUser.objects.get(phone_number=phone_number)
            
            # Créer ou récupérer le token d'authentification
            token, created = Token.objects.get_or_create(user=user)
            
            return Response({
                'message': 'Numéro de téléphone vérifié avec succès.',
                'token': token.key,
                'user': UserProfileSerializer(user).data
            }, status=status.HTTP_200_OK)
        
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class ResendOTPView(APIView):
    """
    Vue pour renvoyer un code OTP
    """
    permission_classes = [permissions.AllowAny]
    
    def post(self, request):
        serializer = ResendOTPSerializer(data=request.data)
        if serializer.is_valid():
            phone_number = serializer.validated_data['phone_number']
            user = CustomUser.objects.get(phone_number=phone_number)
            
            # Supprimer les anciens OTP
            UserOTP.objects.filter(user=user, is_used=False).delete()
            
            # Générer un nouveau code OTP
            from django.conf import settings
            if settings.DEBUG:
                otp_code = settings.OTP_CODE_DEV
            else:
                otp_code = ''.join(random.choices(string.digits, k=4))
            
            # Créer le nouvel OTP
            expires_at = timezone.now() + timedelta(minutes=10)
            UserOTP.objects.create(
                user=user,
                otp_code=otp_code,
                expires_at=expires_at
            )
            
            # En mode développement, afficher le code OTP dans la console
            if settings.DEBUG:
                print(f"🔐 NOUVEAU CODE OTP POUR {user.phone_number}: {otp_code}")
                print(f"📱 Utilisez ce code pour vérifier votre numéro: {user.phone_number}")
            
            return Response({
                'message': 'Nouveau code OTP envoyé.',
                'debug_otp': otp_code if settings.DEBUG else None
            }, status=status.HTTP_200_OK)
        
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class UserLoginView(APIView):
    """
    Vue pour la connexion des utilisateurs
    """
    permission_classes = [permissions.AllowAny]
    
    def post(self, request):
        serializer = UserLoginSerializer(data=request.data)
        if serializer.is_valid():
            user = serializer.validated_data['user']
            token, created = Token.objects.get_or_create(user=user)
            
            return Response({
                'token': token.key,
                'user': UserProfileSerializer(user).data
            }, status=status.HTTP_200_OK)
        
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class UserLogoutView(APIView):
    """
    Vue pour la déconnexion des utilisateurs
    """
    permission_classes = [permissions.IsAuthenticated]
    
    def post(self, request):
        try:
            request.user.auth_token.delete()
        except:
            pass
        
        return Response({
            'message': 'Déconnexion réussie.'
        }, status=status.HTTP_200_OK)


class UserProfileView(generics.RetrieveUpdateAPIView):
    """
    Vue pour afficher et modifier le profil utilisateur
    """
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = UserProfileSerializer
    
    def get_object(self):
        return self.request.user


class UserUpdateView(generics.UpdateAPIView):
    """
    Vue pour mettre à jour le profil utilisateur
    """
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = UserUpdateSerializer
    
    def get_object(self):
        return self.request.user


class PasswordChangeView(APIView):
    """
    Vue pour changer le mot de passe
    """
    permission_classes = [permissions.IsAuthenticated]
    
    def post(self, request):
        serializer = PasswordChangeSerializer(data=request.data, context={'request': request})
        if serializer.is_valid():
            serializer.save()
            return Response({
                'message': 'Mot de passe modifié avec succès.'
            }, status=status.HTTP_200_OK)
        
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated])
def user_dashboard(request):
    """
    Vue pour le tableau de bord utilisateur
    """
    user = request.user
    
    # Statistiques de base
    stats = {
        'total_articles': user.articles.count(),
        'public_articles': user.articles.filter(visibility='public').count(),
        'private_articles': user.articles.filter(visibility='private').count(),
        'total_friends': user.sent_friendships.filter(status='accepted').count() + 
                        user.received_friendships.filter(status='accepted').count(),
        'pending_friend_requests': user.received_friendships.filter(status='pending').count(),
    }
    
    return Response({
        'user': UserProfileSerializer(user).data,
        'stats': stats
    }, status=status.HTTP_200_OK)
