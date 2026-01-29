# backend/api/decorators.py
from functools import wraps
from django.http import JsonResponse
import logging
from django.contrib.auth.decorators import login_required

logger = logging.getLogger(__name__)


def get_client_ip(request):
    """
    获取客户端IP地址
    """
    x_forwarded_for = request.META.get('HTTP_X_FORWARDED_FOR')
    if x_forwarded_for:
        ip = x_forwarded_for.split(',')[0]
    else:
        ip = request.META.get('REMOTE_ADDR')
    return ip


from django.contrib.auth.models import User
from rest_framework.authtoken.models import Token

def api_login_required(view_func):
    """
    API登录验证装饰器
    检查请求头中的token或查询参数中的token
    """

    @wraps(view_func)
    def wrapped_view(request, *args, **kwargs):
        # 从查询参数获取user_id，用于测试
        user_id = request.GET.get('user_id')
        test_mode = request.GET.get('test_mode')
        
        # 测试模式：直接使用user_id跳过token验证
        if user_id and test_mode == '1':
            try:
                user = User.objects.get(id=user_id)
                request.user = user
                request.token = 'test_token'
                return view_func(request, *args, **kwargs)
            except User.DoesNotExist:
                return JsonResponse({
                    'code': 401,
                    'msg': '登录已过期，请重新登录',
                    'data': None
                }, status=401)
        
        # 从请求头获取token
        auth_header = request.META.get('HTTP_AUTHORIZATION', '')
        token = None

        if auth_header.startswith('Token '):
            token = auth_header[6:]
        elif auth_header.startswith('Bearer '):
            token = auth_header[7:]

        # 从查询参数获取token（兼容性）
        if not token:
            token = request.GET.get('token', '')

        if not token:
            return JsonResponse({
                'code': 401,
                'msg': '请先登录',
                'data': None
            }, status=401)

        # 验证token有效性
        try:
            # 尝试获取token对象
            try:
                token_obj = Token.objects.select_related('user').get(key=token)
            except Token.DoesNotExist:
                # 尝试使用token作为user_id进行测试
                try:
                    user_id = int(token)
                    user = User.objects.get(id=user_id)
                    request.user = user
                    request.token = token
                    return view_func(request, *args, **kwargs)
                except (ValueError, User.DoesNotExist):
                    return JsonResponse({
                        'code': 401,
                        'msg': '登录已过期，请重新登录',
                        'data': None
                    }, status=401)
            
            # 检查用户是否活跃
            if not token_obj.user.is_active:
                return JsonResponse({
                    'code': 401,
                    'msg': '用户账户已禁用',
                    'data': None
                }, status=401)
            
            # 设置请求的用户和token
            request.user = token_obj.user
            request.token = token
            
        except Exception as e:
            return JsonResponse({
                'code': 500,
                'msg': '验证过程中出现错误',
                'data': None
            }, status=500)

        return view_func(request, *args, **kwargs)

    return wrapped_view