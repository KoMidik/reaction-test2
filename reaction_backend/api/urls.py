from django.urls import path
from . import views

urlpatterns = [
    path('register/', views.register, name='register'),
    path('login/', views.login_view, name='login'),
    path('logout/', views.logout_view, name='logout'),
    path('save_result/', views.save_result, name='save_result'),
    path('leaderboard/', views.leaderboard, name='leaderboard'),
]