from django.urls import path
from main import views
from django.contrib import admin  # 1. Импортируем модуль админки

urlpatterns = [
    path('', views.index, name='home'),
    path('contact/', views.contact_view, name='contact'),
    path('privacy-policy/', views.privacy_policy, name='privacy'),
    path('admin/', admin.site.urls),  # 2. Добавляем этот маршрут
    path('subscribe/', views.subscribe_view, name='subscribe'),
]