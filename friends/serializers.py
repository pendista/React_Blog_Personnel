from rest_framework import serializers
from .models import Friendship, UserBlock, FriendRequest
from users.serializers import UserProfileSerializer


class FriendshipSerializer(serializers.ModelSerializer):
    """
    Sérialiseur pour les relations d'amitié
    """
    sender = UserProfileSerializer(read_only=True)
    receiver = UserProfileSerializer(read_only=True)
    
    class Meta:
        model = Friendship
        fields = [
            'id', 'sender', 'receiver', 'status', 'message',
            'created_at', 'updated_at', 'accepted_at'
        ]
        read_only_fields = ['sender', 'receiver', 'created_at', 'updated_at', 'accepted_at']


class FriendRequestSerializer(serializers.ModelSerializer):
    """
    Sérialiseur pour les demandes d'amitié
    """
    sender = UserProfileSerializer(read_only=True)
    receiver = UserProfileSerializer(read_only=True)
    
    class Meta:
        model = FriendRequest
        fields = [
            'id', 'sender', 'receiver', 'message', 'created_at', 'is_read'
        ]
        read_only_fields = ['sender', 'receiver', 'created_at', 'is_read']


class UserBlockSerializer(serializers.ModelSerializer):
    """
    Sérialiseur pour les blocages d'utilisateurs
    """
    blocker = UserProfileSerializer(read_only=True)
    blocked_user = UserProfileSerializer(read_only=True)
    
    class Meta:
        model = UserBlock
        fields = ['id', 'blocker', 'blocked_user', 'reason', 'created_at']
        read_only_fields = ['blocker', 'blocked_user', 'created_at']


class SendFriendRequestSerializer(serializers.Serializer):
    """
    Sérialiseur pour envoyer une demande d'amitié
    """
    receiver = serializers.IntegerField(required=False)
    receiver_username = serializers.CharField(required=False)
    receiver_phone = serializers.CharField(required=False)
    message = serializers.CharField(required=False, max_length=500)
    
    def validate(self, attrs):
        receiver_id = attrs.get('receiver')
        receiver_username = attrs.get('receiver_username')
        receiver_phone = attrs.get('receiver_phone')
        
        # Compter le nombre d'identifiants fournis
        identifiers = [receiver_id, receiver_username, receiver_phone]
        provided_identifiers = [id for id in identifiers if id is not None]
        
        if len(provided_identifiers) == 0:
            raise serializers.ValidationError(
                "Vous devez fournir un identifiant (ID, nom d'utilisateur ou numéro de téléphone)."
            )
        
        if len(provided_identifiers) > 1:
            raise serializers.ValidationError(
                "Vous ne pouvez fournir qu'un seul identifiant."
            )
        
        # Trouver l'utilisateur
        from users.models import CustomUser
        
        try:
            if receiver_id:
                receiver = CustomUser.objects.get(id=receiver_id)
            elif receiver_username:
                receiver = CustomUser.objects.get(username=receiver_username)
            else:
                receiver = CustomUser.objects.get(phone_number=receiver_phone)
        except CustomUser.DoesNotExist:
            raise serializers.ValidationError("Utilisateur non trouvé.")
        
        attrs['receiver'] = receiver
        return attrs


class AcceptFriendRequestSerializer(serializers.Serializer):
    """
    Sérialiseur pour accepter une demande d'amitié
    """
    request_id = serializers.IntegerField()
    
    def validate_request_id(self, value):
        try:
            request = FriendRequest.objects.get(id=value)
        except FriendRequest.DoesNotExist:
            raise serializers.ValidationError("Demande d'amitié non trouvée.")
        
        return value


class RejectFriendRequestSerializer(serializers.Serializer):
    """
    Sérialiseur pour refuser une demande d'amitié
    """
    request_id = serializers.IntegerField()
    
    def validate_request_id(self, value):
        try:
            request = FriendRequest.objects.get(id=value)
        except FriendRequest.DoesNotExist:
            raise serializers.ValidationError("Demande d'amitié non trouvée.")
        
        return value


class BlockUserSerializer(serializers.Serializer):
    """
    Sérialiseur pour bloquer un utilisateur
    """
    blocked_user_id = serializers.IntegerField()
    reason = serializers.CharField(required=False, max_length=500)
    
    def validate_blocked_user_id(self, value):
        from users.models import CustomUser
        
        try:
            blocked_user = CustomUser.objects.get(id=value)
        except CustomUser.DoesNotExist:
            raise serializers.ValidationError("Utilisateur non trouvé.")
        
        return value


class UnblockUserSerializer(serializers.Serializer):
    """
    Sérialiseur pour débloquer un utilisateur
    """
    blocked_user_id = serializers.IntegerField()
    
    def validate_blocked_user_id(self, value):
        from users.models import CustomUser
        
        try:
            blocked_user = CustomUser.objects.get(id=value)
        except CustomUser.DoesNotExist:
            raise serializers.ValidationError("Utilisateur non trouvé.")
        
        return value


class FriendListSerializer(serializers.Serializer):
    """
    Sérialiseur pour la liste des amis
    """
    friends = UserProfileSerializer(many=True)
    pending_requests = FriendRequestSerializer(many=True)
    blocked_users = UserProfileSerializer(many=True)
    
    class Meta:
        fields = ['friends', 'pending_requests', 'blocked_users']


class SearchUserSerializer(serializers.Serializer):
    """
    Sérialiseur pour la recherche d'utilisateurs
    """
    query = serializers.CharField(max_length=100)
    
    def validate_query(self, value):
        if len(value.strip()) < 2:
            raise serializers.ValidationError("La recherche doit contenir au moins 2 caractères.")
        
        return value.strip() 