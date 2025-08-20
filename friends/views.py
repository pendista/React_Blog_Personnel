from rest_framework import status, generics, permissions, filters
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from rest_framework.views import APIView
from django.shortcuts import get_object_or_404
from django.db.models import Q
from django.utils import timezone

from .models import Friendship, UserBlock, FriendRequest
from .serializers import (
    FriendshipSerializer,
    FriendRequestSerializer,
    UserBlockSerializer,
    SendFriendRequestSerializer,
    AcceptFriendRequestSerializer,
    RejectFriendRequestSerializer,
    BlockUserSerializer,
    UnblockUserSerializer,
    SearchUserSerializer
)
from users.models import CustomUser
from users.serializers import UserProfileSerializer


class SendFriendRequestView(APIView):
    """
    Vue pour envoyer une demande d'amitié
    """
    permission_classes = [permissions.IsAuthenticated]
    
    def post(self, request):
        print(f"📥 Demande d'amitié reçue: {request.data}")
        serializer = SendFriendRequestSerializer(data=request.data)
        if serializer.is_valid():
            sender = request.user
            receiver = serializer.validated_data['receiver']
            message = serializer.validated_data.get('message', '')
            
            # Vérifier que l'utilisateur ne s'envoie pas une demande à lui-même
            if sender == receiver:
                return Response(
                    {"detail": "Vous ne pouvez pas vous envoyer une demande d'amitié à vous-même."},
                    status=status.HTTP_400_BAD_REQUEST
                )
            
            # Vérifier s'il existe déjà une relation d'amitié
            existing_friendship = Friendship.objects.filter(
                (Q(sender=sender, receiver=receiver) | Q(sender=receiver, receiver=sender))
            ).first()
            
            if existing_friendship:
                if existing_friendship.status == 'accepted':
                    return Response(
                        {"detail": "Vous êtes déjà amis avec cet utilisateur."},
                        status=status.HTTP_400_BAD_REQUEST
                    )
                elif existing_friendship.status == 'pending':
                    return Response(
                        {"detail": "Une demande d'amitié est déjà en attente."},
                        status=status.HTTP_400_BAD_REQUEST
                    )
                elif existing_friendship.status == 'blocked':
                    return Response(
                        {"detail": "Vous ne pouvez pas envoyer de demande d'amitié à cet utilisateur."},
                        status=status.HTTP_400_BAD_REQUEST
                    )
            
            # Vérifier s'il y a un blocage
            if UserBlock.objects.filter(
                Q(blocker=sender, blocked_user=receiver) | Q(blocker=receiver, blocked_user=sender)
            ).exists():
                return Response(
                    {"detail": "Vous ne pouvez pas envoyer de demande d'amitié à cet utilisateur."},
                    status=status.HTTP_400_BAD_REQUEST
                )
            
            # Créer la demande d'amitié
            friendship = Friendship.objects.create(
                sender=sender,
                receiver=receiver,
                message=message,
                status='pending'
            )
            
            # Créer aussi une demande d'amitié détaillée
            FriendRequest.objects.create(
                sender=sender,
                receiver=receiver,
                message=message
            )
            
            return Response({
                "message": "Demande d'amitié envoyée avec succès.",
                "friendship": FriendshipSerializer(friendship).data
            }, status=status.HTTP_201_CREATED)
        
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class AcceptFriendRequestView(APIView):
    """
    Vue pour accepter une demande d'amitié
    """
    permission_classes = [permissions.IsAuthenticated]
    
    def post(self, request):
        serializer = AcceptFriendRequestSerializer(data=request.data)
        if serializer.is_valid():
            request_id = serializer.validated_data['request_id']
            
            try:
                friend_request = FriendRequest.objects.get(
                    id=request_id,
                    receiver=request.user
                )
            except FriendRequest.DoesNotExist:
                return Response(
                    {"detail": "Demande d'amitié non trouvée."},
                    status=status.HTTP_404_NOT_FOUND
                )
            
            # Accepter la demande
            friendship = friend_request.accept()
            friendship.accepted_at = timezone.now()
            friendship.save()
            
            return Response({
                "message": "Demande d'amitié acceptée.",
                "friendship": FriendshipSerializer(friendship).data
            }, status=status.HTTP_200_OK)
        
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class RejectFriendRequestView(APIView):
    """
    Vue pour refuser une demande d'amitié
    """
    permission_classes = [permissions.IsAuthenticated]
    
    def post(self, request):
        serializer = RejectFriendRequestSerializer(data=request.data)
        if serializer.is_valid():
            request_id = serializer.validated_data['request_id']
            
            try:
                friend_request = FriendRequest.objects.get(
                    id=request_id,
                    receiver=request.user
                )
            except FriendRequest.DoesNotExist:
                return Response(
                    {"detail": "Demande d'amitié non trouvée."},
                    status=status.HTTP_404_NOT_FOUND
                )
            
            # Refuser la demande
            friendship = friend_request.reject()
            
            return Response({
                "message": "Demande d'amitié refusée."
            }, status=status.HTTP_200_OK)
        
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class FriendListView(APIView):
    """
    Vue pour lister les amis, demandes en attente et utilisateurs bloqués
    """
    permission_classes = [permissions.IsAuthenticated]
    
    def get(self, request):
        user = request.user
        
        # Amis acceptés
        friendships = Friendship.objects.filter(
            (Q(sender=user, status='accepted') | Q(receiver=user, status='accepted'))
        )
        
        friends = []
        for friendship in friendships:
            if friendship.sender == user:
                friends.append(friendship.receiver)
            else:
                friends.append(friendship.sender)
        
        # Demandes en attente reçues
        pending_requests = FriendRequest.objects.filter(
            receiver=user,
            is_read=False
        )
        
        # Utilisateurs bloqués
        blocked_users = UserBlock.objects.filter(blocker=user)
        blocked_users_list = [block.blocked_user for block in blocked_users]
        
        return Response({
            'friends': UserProfileSerializer(friends, many=True).data,
            'pending_requests': FriendRequestSerializer(pending_requests, many=True).data,
            'blocked_users': UserProfileSerializer(blocked_users_list, many=True).data
        }, status=status.HTTP_200_OK)


class BlockUserView(APIView):
    """
    Vue pour bloquer un utilisateur
    """
    permission_classes = [permissions.IsAuthenticated]
    
    def post(self, request):
        serializer = BlockUserSerializer(data=request.data)
        if serializer.is_valid():
            blocker = request.user
            blocked_user_id = serializer.validated_data['blocked_user_id']
            reason = serializer.validated_data.get('reason', '')
            
            try:
                blocked_user = CustomUser.objects.get(id=blocked_user_id)
            except CustomUser.DoesNotExist:
                return Response(
                    {"detail": "Utilisateur non trouvé."},
                    status=status.HTTP_404_NOT_FOUND
                )
            
            # Vérifier que l'utilisateur ne se bloque pas lui-même
            if blocker == blocked_user:
                return Response(
                    {"detail": "Vous ne pouvez pas vous bloquer vous-même."},
                    status=status.HTTP_400_BAD_REQUEST
                )
            
            # Créer le blocage
            block, created = UserBlock.objects.get_or_create(
                blocker=blocker,
                blocked_user=blocked_user,
                defaults={'reason': reason}
            )
            
            if not created:
                return Response(
                    {"detail": "Cet utilisateur est déjà bloqué."},
                    status=status.HTTP_400_BAD_REQUEST
                )
            
            return Response({
                "message": "Utilisateur bloqué avec succès.",
                "block": UserBlockSerializer(block).data
            }, status=status.HTTP_201_CREATED)
        
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class UnblockUserView(APIView):
    """
    Vue pour débloquer un utilisateur
    """
    permission_classes = [permissions.IsAuthenticated]
    
    def post(self, request):
        serializer = UnblockUserSerializer(data=request.data)
        if serializer.is_valid():
            blocker = request.user
            blocked_user_id = serializer.validated_data['blocked_user_id']
            
            try:
                block = UserBlock.objects.get(
                    blocker=blocker,
                    blocked_user_id=blocked_user_id
                )
            except UserBlock.DoesNotExist:
                return Response(
                    {"detail": "Blocage non trouvé."},
                    status=status.HTTP_404_NOT_FOUND
                )
            
            block.delete()
            
            return Response({
                "message": "Utilisateur débloqué avec succès."
            }, status=status.HTTP_200_OK)
        
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class SearchUserView(APIView):
    """
    Vue pour rechercher des utilisateurs
    """
    permission_classes = [permissions.IsAuthenticated]
    
    def get(self, request):
        """Recherche d'utilisateurs via GET avec paramètre 'search'"""
        query = request.GET.get('search', '')
        print(f"🔍 Recherche d'utilisateurs: '{query}'")
        
        if not query:
            print("⚠️ Aucun terme de recherche fourni")
            return Response({
                'users': []
            }, status=status.HTTP_200_OK)
        
        user = request.user
        print(f"👤 Utilisateur connecté: {user.username}")
        
        # Rechercher par nom d'utilisateur ou nom complet
        users = CustomUser.objects.filter(
            Q(username__icontains=query) |
            Q(full_name__icontains=query) |
            Q(phone_number__icontains=query)
        ).exclude(id=user.id)
        
        print(f"📊 Utilisateurs trouvés avant exclusion: {users.count()}")
        
        # Exclure les utilisateurs bloqués
        blocked_users = UserBlock.objects.filter(blocker=user).values_list('blocked_user_id', flat=True)
        users = users.exclude(id__in=blocked_users)
        
        print(f"📊 Utilisateurs trouvés après exclusion: {users.count()}")
        
        # Limiter les résultats
        users = users[:20]
        
        # Debug: afficher les utilisateurs trouvés
        for u in users:
            print(f"👤 Utilisateur trouvé: {u.username} - {u.full_name}")
            
            # Debug: vérifier le statut d'amitié
            friendship = Friendship.objects.filter(
                (Q(sender=request.user, receiver=u) | Q(sender=u, receiver=request.user))
            ).first()
            
            if friendship:
                print(f"   🤝 Statut d'amitié: {friendship.status}")
            else:
                print(f"   🤝 Pas d'amitié")
        
        # Ajouter le statut d'amitié pour chaque utilisateur
        users_data = []
        for user in users:
            user_data = UserProfileSerializer(user).data
            
            # Vérifier le statut d'amitié
            friendship = Friendship.objects.filter(
                (Q(sender=request.user, receiver=user) | Q(sender=user, receiver=request.user))
            ).first()
            
            if friendship:
                if friendship.status == 'accepted':
                    user_data['friendship_status'] = 'friends'
                elif friendship.status == 'pending':
                    user_data['friendship_status'] = 'pending'
                elif friendship.status == 'blocked':
                    user_data['friendship_status'] = 'blocked'
                else:
                    user_data['friendship_status'] = 'none'
            else:
                user_data['friendship_status'] = 'none'
            
            users_data.append(user_data)
        
        response_data = {
            'users': users_data
        }
        
        print(f"📤 Réponse envoyée: {len(response_data['users'])} utilisateurs")
        
        return Response(response_data, status=status.HTTP_200_OK)
    
    def post(self, request):
        """Recherche d'utilisateurs via POST avec données JSON"""
        serializer = SearchUserSerializer(data=request.data)
        if serializer.is_valid():
            query = serializer.validated_data['query']
            user = request.user
            
            # Rechercher par nom d'utilisateur ou nom complet
            users = CustomUser.objects.filter(
                Q(username__icontains=query) |
                Q(full_name__icontains=query) |
                Q(phone_number__icontains=query)
            ).exclude(id=user.id)
            
            # Exclure les utilisateurs bloqués
            blocked_users = UserBlock.objects.filter(blocker=user).values_list('blocked_user_id', flat=True)
            users = users.exclude(id__in=blocked_users)
            
            # Limiter les résultats
            users = users[:20]
            
            # Ajouter le statut d'amitié pour chaque utilisateur
            users_data = []
            for user in users:
                user_data = UserProfileSerializer(user).data
                
                # Vérifier le statut d'amitié
                friendship = Friendship.objects.filter(
                    (Q(sender=request.user, receiver=user) | Q(sender=user, receiver=request.user))
                ).first()
                
                if friendship:
                    if friendship.status == 'accepted':
                        user_data['friendship_status'] = 'friends'
                    elif friendship.status == 'pending':
                        user_data['friendship_status'] = 'pending'
                    elif friendship.status == 'blocked':
                        user_data['friendship_status'] = 'blocked'
                    else:
                        user_data['friendship_status'] = 'none'
                else:
                    user_data['friendship_status'] = 'none'
                
                users_data.append(user_data)
            
            return Response({
                'users': users_data
            }, status=status.HTTP_200_OK)
        
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class RemoveFriendView(APIView):
    """
    Vue pour supprimer un ami
    """
    permission_classes = [permissions.IsAuthenticated]
    
    def post(self, request, friend_id):
        user = request.user
        
        try:
            friendship = Friendship.objects.get(
                (Q(sender=user, receiver_id=friend_id) | Q(sender_id=friend_id, receiver=user)) &
                Q(status='accepted')
            )
        except Friendship.DoesNotExist:
            return Response(
                {"detail": "Relation d'amitié non trouvée."},
                status=status.HTTP_404_NOT_FOUND
            )
        
        friendship.delete()
        
        return Response({
            "message": "Ami supprimé avec succès."
        }, status=status.HTTP_200_OK)


@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated])
def friend_requests_count(request):
    """
    Vue pour obtenir le nombre de demandes d'amitié en attente
    """
    count = FriendRequest.objects.filter(
        receiver=request.user,
        is_read=False
    ).count()
    
    return Response({
        'count': count
    }, status=status.HTTP_200_OK)
