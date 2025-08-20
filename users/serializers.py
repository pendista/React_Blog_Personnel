from rest_framework import serializers
from django.contrib.auth import authenticate
from django.utils import timezone
from datetime import timedelta
from .models import CustomUser, UserOTP


class UserRegistrationSerializer(serializers.ModelSerializer):
    """
    Sérialiseur pour l'inscription des utilisateurs
    """
    password = serializers.CharField(write_only=True, min_length=8)
    confirm_password = serializers.CharField(write_only=True)
    
    class Meta:
        model = CustomUser
        fields = [
            'username', 'full_name', 'phone_number', 'email', 
            'password', 'confirm_password'
        ]
        extra_kwargs = {
            'email': {'required': True}
        }
    
    def validate(self, attrs):
        if attrs['password'] != attrs['confirm_password']:
            raise serializers.ValidationError("Les mots de passe ne correspondent pas.")
        
        # Vérifier si le nom d'utilisateur existe déjà
        if CustomUser.objects.filter(username=attrs['username']).exists():
            raise serializers.ValidationError("Ce nom d'utilisateur est déjà pris.")
        
        # Vérifier si le numéro de téléphone existe déjà
        if CustomUser.objects.filter(phone_number=attrs['phone_number']).exists():
            raise serializers.ValidationError("Ce numéro de téléphone est déjà utilisé.")
        
        # Vérifier si l'email existe déjà
        if CustomUser.objects.filter(email=attrs['email']).exists():
            raise serializers.ValidationError("Cet email est déjà utilisé.")
        
        return attrs
    
    def create(self, validated_data):
        validated_data.pop('confirm_password')
        user = CustomUser.objects.create_user(**validated_data)
        return user


class OTPVerificationSerializer(serializers.Serializer):
    """
    Sérialiseur pour la vérification OTP
    """
    phone_number = serializers.CharField()
    otp_code = serializers.CharField(max_length=4)
    
    def validate(self, attrs):
        phone_number = attrs['phone_number']
        otp_code = attrs['otp_code']
        
        try:
            user = CustomUser.objects.get(phone_number=phone_number)
        except CustomUser.DoesNotExist:
            raise serializers.ValidationError("Utilisateur non trouvé.")
        
        # En développement, utiliser le code fixe
        from django.conf import settings
        if settings.DEBUG and otp_code == settings.OTP_CODE_DEV:
            user.is_phone_verified = True
            user.save()
            return attrs
        
        # Vérifier l'OTP en base de données
        try:
            otp = UserOTP.objects.get(
                user=user,
                otp_code=otp_code,
                is_used=False
            )
            
            if otp.is_expired:
                raise serializers.ValidationError("Le code OTP a expiré.")
            
            # Marquer l'OTP comme utilisé
            otp.is_used = True
            otp.save()
            
            # Marquer l'utilisateur comme vérifié
            user.is_phone_verified = True
            user.save()
            
        except UserOTP.DoesNotExist:
            raise serializers.ValidationError("Code OTP invalide.")
        
        return attrs


class ResendOTPSerializer(serializers.Serializer):
    """
    Sérialiseur pour renvoyer un code OTP
    """
    phone_number = serializers.CharField()
    
    def validate_phone_number(self, value):
        try:
            user = CustomUser.objects.get(phone_number=value)
        except CustomUser.DoesNotExist:
            raise serializers.ValidationError("Utilisateur non trouvé.")
        
        if user.is_phone_verified:
            raise serializers.ValidationError("Ce numéro de téléphone est déjà vérifié.")
        
        return value


class UserLoginSerializer(serializers.Serializer):
    """
    Sérialiseur pour la connexion des utilisateurs
    """
    username = serializers.CharField()
    password = serializers.CharField(write_only=True)
    
    def validate(self, attrs):
        username = attrs['username']
        password = attrs['password']
        
        user = authenticate(username=username, password=password)
        
        if not user:
            raise serializers.ValidationError("Nom d'utilisateur ou mot de passe incorrect.")
        
        if not user.is_active:
            raise serializers.ValidationError("Ce compte a été désactivé.")
        
        if not user.is_phone_verified:
            raise serializers.ValidationError("Veuillez vérifier votre numéro de téléphone avant de vous connecter.")
        
        attrs['user'] = user
        return attrs


class UserProfileSerializer(serializers.ModelSerializer):
    """
    Sérialiseur pour le profil utilisateur
    """
    class Meta:
        model = CustomUser
        fields = [
            'id', 'username', 'full_name', 'email', 'phone_number',
            'bio', 'profile_picture', 'date_of_birth', 'is_phone_verified',
            'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'username', 'phone_number', 'is_phone_verified', 'created_at', 'updated_at']


class UserUpdateSerializer(serializers.ModelSerializer):
    """
    Sérialiseur pour la mise à jour du profil utilisateur
    """
    class Meta:
        model = CustomUser
        fields = [
            'full_name', 'email', 'bio', 'profile_picture', 'date_of_birth'
        ]
    
    def validate_email(self, value):
        user = self.context['request'].user
        if CustomUser.objects.exclude(pk=user.pk).filter(email=value).exists():
            raise serializers.ValidationError("Cet email est déjà utilisé.")
        return value


class PasswordChangeSerializer(serializers.Serializer):
    """
    Sérialiseur pour le changement de mot de passe
    """
    current_password = serializers.CharField(write_only=True)
    new_password = serializers.CharField(write_only=True, min_length=8)
    confirm_new_password = serializers.CharField(write_only=True)
    
    def validate(self, attrs):
        user = self.context['request'].user
        
        if not user.check_password(attrs['current_password']):
            raise serializers.ValidationError("Le mot de passe actuel est incorrect.")
        
        if attrs['new_password'] != attrs['confirm_new_password']:
            raise serializers.ValidationError("Les nouveaux mots de passe ne correspondent pas.")
        
        return attrs
    
    def save(self):
        user = self.context['request'].user
        user.set_password(self.validated_data['new_password'])
        user.save()
        return user 