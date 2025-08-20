from django.urls import path
from . import views

app_name = 'friends'

urlpatterns = [
    # Gestion des amis
    path('list/', views.FriendListView.as_view(), name='friend_list'),
    path('send-request/', views.SendFriendRequestView.as_view(), name='send_request'),
    path('accept-request/', views.AcceptFriendRequestView.as_view(), name='accept_request'),
    path('reject-request/', views.RejectFriendRequestView.as_view(), name='reject_request'),
    path('remove/<int:friend_id>/', views.RemoveFriendView.as_view(), name='remove_friend'),
    
    # Blocage d'utilisateurs
    path('block/', views.BlockUserView.as_view(), name='block_user'),
    path('unblock/', views.UnblockUserView.as_view(), name='unblock_user'),
    
    # Recherche d'utilisateurs
    path('search/', views.SearchUserView.as_view(), name='search_user'),
    
    # Statistiques
    path('requests-count/', views.friend_requests_count, name='requests_count'),
] 