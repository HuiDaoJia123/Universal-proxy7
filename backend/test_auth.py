import os
import django

# 配置Django设置
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'smart_backend.settings')
django.setup()

from django.test import TestCase, Client
from django.contrib.auth.models import User
from rest_framework.authtoken.models import Token
from api.models import UserProfile
import json

class TestAuth(TestCase):
    def setUp(self):
        # 创建测试用户
        self.user = User.objects.create_user(username='testuser', password='testpassword')
        self.profile = UserProfile.objects.create(user=self.user, real_name='Test User', phone='13800138000')
        self.token = Token.objects.create(user=self.user)
        self.client = Client()

    def test_token_auth(self):
        """测试token认证"""
        print(f"Token: {self.token.key}")
        print(f"User ID: {self.user.id}")
        print(f"Username: {self.user.username}")
        
        # 测试未认证的请求
        response = self.client.get('/api/user-info/')
        print(f"未认证请求状态码: {response.status_code}")
        print(f"未认证请求响应: {response.json()}")
        
        # 测试认证的请求
        headers = {'Authorization': f'Bearer {self.token.key}'}
        response = self.client.get('/api/user-info/', **headers)
        print(f"认证请求状态码: {response.status_code}")
        print(f"认证请求响应: {response.json()}")
        
        # 测试所有token
        all_tokens = Token.objects.all()
        print(f"所有token: {[t.key for t in all_tokens]}")

if __name__ == '__main__':
    test = TestAuth()
    test.setUp()
    test.test_token_auth()
