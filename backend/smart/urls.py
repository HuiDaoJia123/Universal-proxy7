# smart/urls.py
from django.urls import path
from . import views

urlpatterns = [
    # 基础接口
    path('welcome/', views.welcome, name='welcome_api'),
    path('login/', views.login_page, name='login_page'),

    # 欢迎页图片接口
    path('welcome/images/', views.get_welcome_images, name='get_welcome_images'),
    path('welcome/<str:image_name>/', views.get_default_welcome, name='get_default_welcome'),
]