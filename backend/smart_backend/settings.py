import os
import warnings
import logging
from pathlib import Path
from dotenv import load_dotenv
from rest_framework import authentication, exceptions
from rest_framework.permissions import BasePermission

# 加载环境变量（保留，以防其他地方需要）
load_dotenv()

# Build paths inside the project like this: BASE_DIR / 'subdir'.
BASE_DIR = Path(__file__).resolve().parent.parent

# 配置日志
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# SECURITY WARNING: keep the secret key used in production secret!
# 生产环境使用固定密钥（请确保在真实环境中更换为随机密钥）
SECRET_KEY = 'django-insecure-your-secret-key-here-change-in-production'
# 或者从环境变量读取（如果设置了）
if os.environ.get('SECRET_KEY'):
    SECRET_KEY = os.environ.get('SECRET_KEY')

# SECURITY WARNING: don't run with debug turned on in production!
# 开发环境设置为True以启用调试功能
DEBUG = True  # 开发环境开启DEBUG模式

# 生产环境强制检查DEBUG状态
if DEBUG:
    warnings.warn(
        "DEBUG模式已开启！请确保在生产环境中设置DEBUG=False",
        RuntimeWarning
    )

# 固定ALLOWED_HOSTS配置，不再从环境变量读取
ALLOWED_HOSTS = [
    '127.0.0.1',
    'localhost',
    'xwydservice.cn',
    'www.xwydservice.cn',
    '122.51.163.108',  # 您的服务器IP地址
]

# Application definition
INSTALLED_APPS = [
    'simpleui',  # 添加SimpleUI主题
    'corsheaders',
    'rest_framework',
    'rest_framework.authtoken',  # 添加token认证应用
    'django.contrib.admin',
    'django.contrib.auth',
    'django.contrib.contenttypes',
    'django.contrib.sessions',
    'django.contrib.messages',
    'django.contrib.staticfiles',
    'smart',
    'api',
]

MIDDLEWARE = [
    'corsheaders.middleware.CorsMiddleware',
    'django.middleware.security.SecurityMiddleware',
    'django.contrib.sessions.middleware.SessionMiddleware',
    'django.middleware.common.CommonMiddleware',
    'django.middleware.csrf.CsrfViewMiddleware',
    'django.contrib.auth.middleware.AuthenticationMiddleware',
    'django.contrib.messages.middleware.MessageMiddleware',
    'django.middleware.clickjacking.XFrameOptionsMiddleware',
]

ROOT_URLCONF = 'smart_backend.urls'

TEMPLATES = [
    {
        'BACKEND': 'django.template.backends.django.DjangoTemplates',
        'DIRS': [BASE_DIR / 'templates'],
        'APP_DIRS': True,
        'OPTIONS': {
            'context_processors': [
                'django.template.context_processors.debug',
                'django.template.context_processors.request',
                'django.contrib.auth.context_processors.auth',
                'django.contrib.messages.context_processors.messages',
            ],
        },
    },
]

WSGI_APPLICATION = 'smart_backend.wsgi.application'

# Database
# 生产环境建议使用PostgreSQL，这里使用SQLite作为示例
DATABASES = {
    'default': {
        'ENGINE': 'django.db.backends.sqlite3',
        'NAME': BASE_DIR / 'db.sqlite3',
    }
}

# 如果您想使用PostgreSQL，可以取消注释以下配置并填写您的数据库信息
# DATABASES = {
#     'default': {
#         'ENGINE': 'django.db.backends.postgresql',
#         'NAME': 'your_database_name',
#         'USER': 'your_database_user',
#         'PASSWORD': 'your_database_password',
#         'HOST': 'localhost',
#         'PORT': '5432',
#     }
# }

# Password validation
AUTH_PASSWORD_VALIDATORS = [
    {
        'NAME': 'django.contrib.auth.password_validation.UserAttributeSimilarityValidator',
    },
    {
        'NAME': 'django.contrib.auth.password_validation.MinimumLengthValidator',
        'OPTIONS': {
            'min_length': 8,  # 最小密码长度设置为8
        }
    },
    {
        'NAME': 'django.contrib.auth.password_validation.CommonPasswordValidator',
    },
    {
        'NAME': 'django.contrib.auth.password_validation.NumericPasswordValidator',
    },
]

# Internationalization
LANGUAGE_CODE = 'zh-hans'
TIME_ZONE = 'Asia/Shanghai'
USE_I18N = True
USE_TZ = True

# Static files (CSS, JavaScript, Images)
STATIC_URL = '/static/'
STATIC_ROOT = os.path.join(BASE_DIR, 'staticfiles')
STATICFILES_DIRS = [
    os.path.join(BASE_DIR, 'static'),
]

# Media files
MEDIA_URL = '/media/'
MEDIA_ROOT = os.path.join(BASE_DIR, 'media')

# Default primary key field type
DEFAULT_AUTO_FIELD = 'django.db.models.BigAutoField'

# CORS settings
# 生产环境CORS配置
CORS_ALLOW_ALL_ORIGINS = False  # 生产环境不要设置为True
CORS_ALLOW_CREDENTIALS = True

# 允许的源列表（根据您的实际域名修改）
CORS_ALLOWED_ORIGINS = [
    'https://xwydservice.cn',
    'https://www.xwydservice.cn',
    # 可以添加小程序的域名或IP
]

CORS_ALLOW_METHODS = [
    'DELETE',
    'GET',
    'OPTIONS',
    'PATCH',
    'POST',
    'PUT',
]

CORS_ALLOW_HEADERS = [
    'accept',
    'accept-encoding',
    'authorization',
    'content-type',
    'dnt',
    'origin',
    'user-agent',
    'x-csrftoken',
    'x-requested-with',
]

# CSRF可信源配置
CSRF_TRUSTED_ORIGINS = [
    'https://xwydservice.cn',
    'https://www.xwydservice.cn',
]


# 自定义权限类
class IsAdminOrReadOnly(BasePermission):
    """
    自定义权限：管理员可以读写，其他用户只读
    """

    def has_permission(self, request, view):
        # 允许GET、HEAD、OPTIONS请求
        if request.method in ['GET', 'HEAD', 'OPTIONS']:
            return True
        # 其他请求需要管理员权限
        return request.user and request.user.is_staff


class IsAuthenticatedOrReadOnlyForSafeMethods(BasePermission):
    """
    自定义权限：安全方法（GET、HEAD、OPTIONS）允许所有人访问，
    其他方法需要认证
    """

    def has_permission(self, request, view):
        if request.method in ['GET', 'HEAD', 'OPTIONS']:
            return True
        return request.user and request.user.is_authenticated


# 自定义认证类 - 检查token
class TokenAuthentication(authentication.BaseAuthentication):
    """
    自定义Token认证类
    从请求头或查询参数中获取token并验证
    """

    def authenticate(self, request):
        # 从Authorization header获取token
        auth_header = request.META.get('HTTP_AUTHORIZATION', '')

        # 从查询参数获取token（兼容旧版本）
        token_param = request.GET.get('token', '')

        token = None

        # 优先从Authorization header获取
        if auth_header.startswith('Token '):
            token = auth_header[6:].strip()
        elif auth_header.startswith('Bearer '):
            token = auth_header[7:].strip()
        elif token_param:
            token = token_param.strip()

        if not token:
            # 如果没有token，尝试从cookie获取
            token = request.COOKIES.get('auth_token')

        if not token:
            # 如果没有提供token，尝试使用session认证
            if request.user and request.user.is_authenticated:
                return request.user, None
            return None

        # 这里应该验证token的有效性
        # 简化版本：只检查token格式
        if not isinstance(token, str) or len(token) < 10:
            raise exceptions.AuthenticationFailed('无效的token格式')

        # TODO: 实际应该查询数据库验证token
        # 示例：使用DRF的Token认证
        try:
            # 在try块内部导入Token，确保作用域正确
            from rest_framework.authtoken.models import Token
            token_obj = Token.objects.select_related('user').get(key=token)
            user = token_obj.user

            # 检查用户是否活跃
            if not user.is_active:
                raise exceptions.AuthenticationFailed('用户账户已禁用')

            return user, token_obj
        except Token.DoesNotExist:
            # 如果使用自定义用户模型
            try:
                from django.contrib.auth import get_user_model
                _ = get_user_model()  # 重命名为下划线，避免未使用变量警告
                # 这里可以添加自定义的token验证逻辑
                # 例如：验证JWT token或其他自定义token
                raise exceptions.AuthenticationFailed('无效的token')
            except Exception:
                raise exceptions.AuthenticationFailed('无效的token')

        return None  # 如果所有验证都失败


# Django REST Framework settings
REST_FRAMEWORK = {
    'DEFAULT_AUTHENTICATION_CLASSES': [
        'smart_backend.settings.TokenAuthentication',  # 使用自定义Token认证
        'rest_framework.authentication.SessionAuthentication',  # 保留Session认证用于admin
        'rest_framework.authentication.BasicAuthentication',  # 保留Basic认证用于测试
    ],
    'DEFAULT_PERMISSION_CLASSES': [
        'rest_framework.permissions.IsAuthenticatedOrReadOnly',  # 默认要求认证，但允许读取
        # 'smart_backend.settings.IsAuthenticatedOrReadOnlyForSafeMethods',  # 可选：使用自定义权限
    ],
    'DEFAULT_PAGINATION_CLASS': 'rest_framework.pagination.PageNumberPagination',
    'PAGE_SIZE': 20,
    'DEFAULT_RENDERER_CLASSES': [
        'rest_framework.renderers.JSONRenderer',
    ],
    'DEFAULT_PARSER_CLASSES': [
        'rest_framework.parsers.JSONParser',
        'rest_framework.parsers.FormParser',
        'rest_framework.parsers.MultiPartParser',
    ],
    'DEFAULT_THROTTLE_CLASSES': [
        'rest_framework.throttling.AnonRateThrottle',
        'rest_framework.throttling.UserRateThrottle'
    ],
    'DEFAULT_THROTTLE_RATES': {
        'anon': '100/day',  # 匿名用户每天100次
        'user': '1000/day'  # 认证用户每天1000次
    },
    'DEFAULT_SCHEMA_CLASS': 'rest_framework.schemas.coreapi.AutoSchema',
    'DATETIME_FORMAT': '%Y-%m-%d %H:%M:%S',
    'DATE_FORMAT': '%Y-%m-%d',
    'TIME_FORMAT': '%H:%M:%S',
    'TEST_REQUEST_DEFAULT_FORMAT': 'json',
}

# 生产环境：禁用浏览API和Session认证
REST_FRAMEWORK.update({
    'DEFAULT_AUTHENTICATION_CLASSES': [
        'smart_backend.settings.TokenAuthentication',  # 仅使用Token认证
    ],
    'DEFAULT_RENDERER_CLASSES': [
        'rest_framework.renderers.JSONRenderer',  # 仅返回JSON
    ],
})

# SimpleUI settings
SIMPLEUI_HOME_INFO = False
SIMPLEUI_ANALYSIS = False
SIMPLEUI_HOME_TITLE = '智能后台管理'
SIMPLEUI_HOME_ICON = 'fa fa-home'
SIMPLEUI_DEFAULT_THEME = 'admin.lte.css'  # 固定主题

# 微信小程序配置 - 请填写您的真实配置
WECHAT_MINIPROGRAM_APPID = 'wx673d65c7713a9573'  # 您的微信小程序APPID
WECHAT_MINIPROGRAM_APPSECRET = '661d983003325c10318c9cf06c45609c'  # 您的微信小程序APPSECRET

# 检查微信配置
if not WECHAT_MINIPROGRAM_APPID or not WECHAT_MINIPROGRAM_APPSECRET:
    raise ValueError("微信小程序配置未设置！请填写WECHAT_MINIPROGRAM_APPID和WECHAT_MINIPROGRAM_APPSECRET。")

WECHAT_MINIPROGRAM = {
    'APPID': WECHAT_MINIPROGRAM_APPID,
    'APPSECRET': WECHAT_MINIPROGRAM_APPSECRET,
}

# 微信支付配置 - 请填写您的真实配置
WECHAT_PAY_APPID = 'wx673d65c7713a9573'  # 微信支付APPID
WECHAT_PAY_MCHID = '1734677375'  # 商户号
WECHAT_PAY_API_V3_KEY = 'WHAT0C2SJ3G5aXRPqgp3Et2sdqeVEmK45PCqKevQPCg='  # API v3密钥
WECHAT_PAY_NOTIFY_URL = 'https://xwydservice.cn/api/payment/notify/'  # 支付通知URL

# 检查微信支付配置
if not WECHAT_PAY_APPID or not WECHAT_PAY_MCHID or not WECHAT_PAY_API_V3_KEY:
    raise ValueError("微信支付配置不完整！请填写必要的微信支付参数。")

WECHAT_PAY_CONFIG = {
    'APPID': WECHAT_PAY_APPID,
    'MCHID': WECHAT_PAY_MCHID,
    'API_V3_KEY': WECHAT_PAY_API_V3_KEY,
    'NOTIFY_URL': WECHAT_PAY_NOTIFY_URL,
    'SERIAL_NO': '',  # 如果需要请填写
    'PRIVATE_KEY': '',  # 如果需要请填写
    'APIV3_KEY': '',  # 如果需要请填写
    'BASE_URL': 'https://api.mch.weixin.qq.com',
}

# 生产环境安全检查
# 检查必要的生产环境配置
required_production_settings = [
    ('SECRET_KEY', SECRET_KEY),
    ('ALLOWED_HOSTS', ALLOWED_HOSTS),
    ('WECHAT_MINIPROGRAM_APPID', WECHAT_MINIPROGRAM_APPID),
    ('WECHAT_MINIPROGRAM_APPSECRET', WECHAT_MINIPROGRAM_APPSECRET),
    ('WECHAT_PAY_APPID', WECHAT_PAY_APPID),
    ('WECHAT_PAY_MCHID', WECHAT_PAY_MCHID),
    ('WECHAT_PAY_API_V3_KEY', WECHAT_PAY_API_V3_KEY),
]

for setting_name, setting_value in required_production_settings:
    if not setting_value:
        raise ValueError(f"生产环境必须设置{setting_name}！请检查配置。")

# HTTPS settings (生产环境必须启用)
SECURE_SSL_REDIRECT = DEBUG is False  # 仅在生产环境中启用HTTPS重定向
SESSION_COOKIE_SECURE = DEBUG is False  # 仅在生产环境中通过HTTPS传输session cookie
CSRF_COOKIE_SECURE = DEBUG is False  # 仅在生产环境中通过HTTPS传输CSRF cookie
SECURE_HSTS_SECONDS = 0 if DEBUG else 31536000  # 仅在生产环境中启用HSTS
SECURE_HSTS_INCLUDE_SUBDOMAINS = DEBUG is False
SECURE_HSTS_PRELOAD = DEBUG is False

# Other security settings
SECURE_BROWSER_XSS_FILTER = True
SECURE_CONTENT_TYPE_NOSNIFF = True
X_FRAME_OPTIONS = 'DENY'  # 防止点击劫持

# 设置安全代理（如果使用反向代理如Nginx）
USE_X_FORWARDED_HOST = True
SECURE_PROXY_SSL_HEADER = ('HTTP_X_FORWARDED_PROTO', 'https')

# 会话安全设置
SESSION_COOKIE_AGE = 1209600  # 2周，单位秒
SESSION_EXPIRE_AT_BROWSER_CLOSE = False  # 浏览器关闭后保留session

# 首先创建logs目录
logs_dir = os.path.join(BASE_DIR, 'logs')
if not os.path.exists(logs_dir):
    os.makedirs(logs_dir)

# 日志配置
LOGGING = {
    'version': 1,
    'disable_existing_loggers': False,
    'formatters': {
        'verbose': {
            'format': '{levelname} {asctime} {module} {process:d} {thread:d} {message}',
            'style': '{',
        },
        'simple': {
            'format': '{levelname} {message}',
            'style': '{',
        },
        'api': {
            'format': '{asctime} {levelname} {message} - User: {user} - IP: {ip}',
            'style': '{',
        },
    },
    'handlers': {
        'console': {
            'class': 'logging.StreamHandler',
            'formatter': 'simple',
        },
        'file': {
            'class': 'logging.FileHandler',
            'filename': os.path.join(BASE_DIR, 'logs/django.log'),
            'formatter': 'verbose',
        },
        'api_file': {
            'class': 'logging.FileHandler',
            'filename': os.path.join(BASE_DIR, 'logs/api.log'),
            'formatter': 'api',
        },
    },
    'loggers': {
        'django': {
            'handlers': ['console', 'file'],
            'level': 'INFO',
            'propagate': True,
        },
        'api': {
            'handlers': ['console', 'api_file'],
            'level': 'INFO',
            'propagate': False,
        },
        'rest_framework': {
            'handlers': ['console', 'file'],
            'level': 'WARNING',
            'propagate': False,
        },
    },
}

# 缓存配置
CACHES = {
    'default': {
        'BACKEND': 'django.core.cache.backends.locmem.LocMemCache',
        'LOCATION': 'unique-snowflake',
        'TIMEOUT': 300,  # 5分钟
    }
}

# 邮件配置（生产环境需要配置）
EMAIL_BACKEND = 'django.core.mail.backends.smtp.EmailBackend'
EMAIL_HOST = 'smtp.gmail.com'  # 根据您的邮件服务商修改
EMAIL_PORT = 587
EMAIL_USE_TLS = True
EMAIL_HOST_USER = 'your-email@gmail.com'  # 您的邮箱
EMAIL_HOST_PASSWORD = 'your-email-password'  # 您的邮箱密码或应用专用密码
DEFAULT_FROM_EMAIL = EMAIL_HOST_USER

# API速率限制配置（生产环境更严格）
REST_FRAMEWORK['DEFAULT_THROTTLE_RATES'] = {
    'anon': '50/day',  # 匿名用户每天50次
    'user': '500/day'  # 认证用户每天500次
}

# 数据库连接池配置（如果使用PostgreSQL/MySQL）
# 取消注释以下行以启用连接池
# DATABASES['default']['CONN_MAX_AGE'] = 600  # 连接池，10分钟
# DATABASES['default']['ATOMIC_REQUESTS'] = True  # 自动事务

# 安全警告：请在生产环境中修改以下敏感信息
# 1. SECRET_KEY - 应该是一个随机字符串，不要使用示例中的值
# 2. 微信小程序和支付配置 - 填写您的真实配置
# 3. 数据库配置 - 如果使用PostgreSQL/MySQL，填写真实连接信息
# 4. 邮件配置 - 填写您的邮件服务商信息