# backend/api/views.py
from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from django.views.decorators.http import require_http_methods
from django.contrib.auth.models import User
from rest_framework.authtoken.models import Token
from .decorators import api_login_required
from django.core.files.storage import default_storage
from .models import (
    UserProfile,
    BlacklistRecord,
    AuditApplication,
    Wallet,
    Transaction,
    Notification,
    Conversation,
    Message,
    Announcement,
    UserFeedback,
    OrderCategory,
    RiderSettings,
    RiderGrabRecord,
    Order,
    SecondHandItem,
    School,
    College,
    Major
)
import json
import sys
import io
import logging
import random
import time
import hashlib
import requests
import os
import uuid
import re
from datetime import timedelta
from django.utils import timezone
from django.conf import settings


# 违禁词列表
FORBIDDEN_WORDS = [
    '违禁品', '毒品', '枪支', '弹药', '爆炸物', '管制刀具',
    '假币', '假证', '盗版', '侵权', '赌博', '色情',
    '暴力', '恐怖', '反动', '敏感', '政治', '宗教',
    '诈骗', '传销', '作弊', '代考', '代写', '论文',
    '外挂', '破解', '黑客', '病毒', '木马', '钓鱼'
]

# 检查文本是否包含违禁词
def check_forbidden_words(text):
    if not text:
        return []
    found_words = []
    for word in FORBIDDEN_WORDS:
        if word in text:
            found_words.append(word)
    return found_words


# 以下是身份证和人脸识别相关功能 - 暂时隐藏，后续启用

# # 人脸识别验证辅助函数
# def validate_face_recognition(face_image, id_card_info=None):
#     """验证人脸识别的有效性"""
#     # 实际项目中，这里应该调用第三方人脸识别API
#     # 例如百度AI、腾讯云等的人脸识别服务
#     # 这里仅做模拟验证
#     
#     # 1. 验证人脸照片是否存在
#     if not face_image:
#         return False, '人脸照片不存在'
#     
#     # 2. 模拟人脸识别验证
#     # 实际项目中，这里应该：
#     # - 上传人脸照片到第三方服务
#     # - 调用人脸识别API进行验证
#     # - 获取验证结果
#     
#     # 模拟验证结果（95%的概率通过）
#     import random
#     is_valid = random.random() < 0.95
#     
#     if is_valid:
#         return True, '人脸识别验证通过'
#     else:
#         return False, '人脸识别验证失败，请重试'


# # 身份证验证辅助函数
# def validate_id_card(id_card):
#     """验证身份证号码的有效性"""
#     # 1. 验证长度
#     if len(id_card) != 18:
#         return False, '身份证号码长度错误'
#     
#     # 2. 验证前17位是否为数字
#     if not id_card[:17].isdigit():
#         return False, '身份证号码格式错误'
#     
#     # 3. 验证校验码
#     weights = [7, 9, 10, 5, 8, 4, 2, 1, 6, 3, 7, 9, 10, 5, 8, 4, 2]
#     check_codes = ['1', '0', 'X', '9', '8', '7', '6', '5', '4', '3', '2']
#     
#     sum_value = 0
#     for i in range(17):
#         sum_value += int(id_card[i]) * weights[i]
#     
#     check_code = check_codes[sum_value % 11]
#     if id_card[17].upper() != check_code:
#         return False, '身份证号码校验码错误'
#     
#     # 4. 验证出生日期
#     try:
#         birth_date = id_card[6:14]
#         year = int(birth_date[:4])
#         month = int(birth_date[4:6])
#         day = int(birth_date[6:8])
#         
#         if year < 1900 or year > datetime.now().year:
#             return False, '出生日期无效'
#         if month < 1 or month > 12:
#             return False, '出生日期无效'
#         if day < 1 or day > 31:
#             return False, '出生日期无效'
#     except ValueError:
#         return False, '出生日期格式错误'
#     
#     # 5. 验证地区码（简单验证，实际项目中可能需要更详细的地区码列表）
#     area_code = id_card[:6]
#     if not area_code.isdigit():
#         return False, '地区码格式错误'
#     
#     return True, '身份证号码验证通过'


# 以下是身份证和人脸识别相关API接口 - 暂时隐藏，后续启用

# @csrf_exempt
# @api_login_required
# def submit_id_card_info(request):
#     """提交身份证信息接口"""
#     if request.method == 'POST':
#         try:
#             data = json.loads(request.body)
#             user = request.user
#             profile, created = UserProfile.objects.get_or_create(user=user)
#             
#             # 获取并验证身份证信息
#             real_name = data.get('real_name')
#             id_card_number = data.get('id_card_number')
#             id_card_front = data.get('id_card_front')
#             id_card_back = data.get('id_card_back')
#             
#             # 验证必要字段
#             if not all([real_name, id_card_number, id_card_front, id_card_back]):
#                 return JsonResponse({
#                     'code': 400,
#                     'msg': '请填写完整的身份证信息',
#                     'data': None
#                 })
#             
#             # 验证身份证号格式
#             is_valid, msg = validate_id_card(id_card_number)
#             if not is_valid:
#                 return JsonResponse({
#                     'code': 400,
#                     'msg': msg,
#                     'data': None
#                 })
#             
#             # 保存身份证信息
#             profile.real_name = real_name
#             profile.id_card_number = id_card_number
#             profile.id_card_front = id_card_front
#             profile.id_card_back = id_card_back
#             profile.id_verified = False  # 初始状态为未验证
#             profile.save()
#             
#             # 创建审核申请
#             AuditApplication.objects.create(
#                 user=user,
#                 audit_type='real_name',
#                 status='pending',
#                 application_data={
#                     'real_name': real_name,
#                     'id_card_number': id_card_number,
#                     'id_card_front': id_card_front,
#                     'id_card_back': id_card_back
#                 }
#             )
#             
#             return JsonResponse({
#                 'code': 200,
#                 'msg': '身份证信息提交成功，等待审核',
#                 'data': {
#                     'real_name': real_name,
#                     'id_card_number': id_card_number[:6] + '****' + id_card_number[-4:]
#                 }
#             })
#             
#         except json.JSONDecodeError:
#             return JsonResponse({
#                 'code': 400,
#                 'msg': '无效的JSON数据',
#                 'data': None
#             })
#         except Exception as e:
#             logger.error(f'提交身份证信息失败: {str(e)}')
#             return JsonResponse({
#                 'code': 500,
#                 'msg': f'提交失败: {str(e)}',
#                 'data': None
#             })
#     else:
#         return JsonResponse({
#             'code': 405,
#             'msg': '请使用POST请求',
#             'data': None
#         })


# @csrf_exempt
# @api_login_required
# def submit_face_recognition(request):
#     """提交人脸识别信息接口"""
#     if request.method == 'POST':
#         try:
#             data = json.loads(request.body)
#             user = request.user
#             profile, created = UserProfile.objects.get_or_create(user=user)
#             
#             # 获取人脸照片
#             face_image = data.get('face_image')
#             
#             if not face_image:
#                 return JsonResponse({
#                     'code': 400,
#                     'msg': '请上传人脸照片',
#                     'data': None
#                 })
#             
#             # 验证是否已提交身份证信息
#             if not profile.id_card_number:
#                 return JsonResponse({
#                     'code': 400,
#                     'msg': '请先提交身份证信息',
#                     'data': None
#                 })
#             
#             # 验证人脸识别
#             id_card_info = {
#                 'real_name': profile.real_name,
#                 'id_card_number': profile.id_card_number
#             }
#             is_valid, msg = validate_face_recognition(face_image, id_card_info)
#             if not is_valid:
#                 return JsonResponse({
#                     'code': 400,
#                     'msg': msg,
#                     'data': None
#                 })
#             
#             # 保存人脸照片
#             profile.face_image = face_image
#             profile.face_recognition_status = True  # 标记为人脸识别已完成
#             profile.save()
#             
#             # 更新审核申请状态
#             try:
#                 application = AuditApplication.objects.filter(
#                     user=user,
#                     audit_type='real_name',
#                     status='pending'
#                 ).latest('created_at')
#                 
#                 application_data = application.application_data
#                 application_data['face_image'] = face_image
#                 application.application_data = application_data
#                 application.save()
#             except AuditApplication.DoesNotExist:
#                 # 如果没有待审核的申请，创建一个新的
#                 AuditApplication.objects.create(
#                     user=user,
#                     audit_type='real_name',
#                     status='pending',
#                     application_data={
#                         'real_name': profile.real_name,
#                         'id_card_number': profile.id_card_number,
#                         'id_card_front': profile.id_card_front,
#                         'id_card_back': profile.id_card_back,
#                         'face_image': face_image
#                     }
#                 )
#             
#             return JsonResponse({
#                 'code': 200,
#                 'msg': '人脸识别信息提交成功，等待审核',
#                 'data': {
#                     'face_recognition_status': True
#                 }
#             })
#             
#         except json.JSONDecodeError:
#             return JsonResponse({
#                 'code': 400,
#                 'msg': '无效的JSON数据',
#                 'data': None
#             })
#         except Exception as e:
#             logger.error(f'提交人脸识别信息失败: {str(e)}')
#             return JsonResponse({
#                 'code': 500,
#                 'msg': f'提交失败: {str(e)}',
#                 'data': None
#             })
#     else:
#         return JsonResponse({
#             'code': 405,
#             'msg': '请使用POST请求',
#             'data': None
#         })


# @csrf_exempt
# @api_login_required
# def audit_real_name_application(request):
#     """实名认证审核接口（管理员使用）"""
#     if request.method == 'POST':
#         try:
#             data = json.loads(request.body)
#             application_id = data.get('application_id')
#             status = data.get('status')  # 'approved' 或 'rejected'
#             reject_reason = data.get('reject_reason', '')
#             
#             # 验证必要字段
#             if not application_id or not status:
#                 return JsonResponse({
#                     'code': 400,
#                     'msg': '请提供申请ID和审核状态',
#                     'data': None
#                 })
#             
#             # 验证状态值
#             if status not in ['approved', 'rejected']:
#                 return JsonResponse({
#                     'code': 400,
#                     'msg': '审核状态值错误',
#                     'data': None
#                 })
#             
#             # 获取审核申请
#             try:
#                 application = AuditApplication.objects.get(id=application_id)
#             except AuditApplication.DoesNotExist:
#                 return JsonResponse({
#                     'code': 404,
#                     'msg': '审核申请不存在',
#                     'data': None
#                 })
#             
#             # 更新审核状态
#             application.status = status
#             application.reject_reason = reject_reason
#             application.reviewed_at = timezone.now()
#             application.reviewer = request.user
#             application.save()
#             
#             # 如果审核通过，更新用户状态
#             if status == 'approved':
#                 user = application.user
#                 profile, created = UserProfile.objects.get_or_create(user=user)
#                 
#                 # 更新实名认证状态
#                 profile.is_verified = True
#                 profile.id_verified = True
#                 profile.save()
#                 
#                 # 发送通知
#                 Notification.objects.create(
#                     user=user,
#                     notification_type='system',
#                     title='实名认证审核通过',
#                     content='您的实名认证申请已通过审核，现在可以使用所有功能。',
#                     metadata={'application_id': application_id}
#                 )
#             else:
#                 # 审核拒绝，发送通知
#                 user = application.user
#                 Notification.objects.create(
#                     user=user,
#                     notification_type='system',
#                     title='实名认证审核拒绝',
#                     content=f'您的实名认证申请未通过审核，原因：{reject_reason}',
#                     metadata={'application_id': application_id}
#                 )
#             
#             return JsonResponse({
#                 'code': 200,
#                 'msg': '审核操作成功',
#                 'data': {
#                     'application_id': application_id,
#                     'status': status
#                 }
#             })
#             
#         except json.JSONDecodeError:
#             return JsonResponse({
#                 'code': 400,
#                 'msg': '无效的JSON数据',
#                 'data': None
#             })
#         except Exception as e:
#             logger.error(f'审核实名认证申请失败: {str(e)}')
#             return JsonResponse({
#                 'code': 500,
#                 'msg': f'审核失败: {str(e)}',
#                 'data': None
#             })
#     else:
#         return JsonResponse({
#             'code': 405,
#             'msg': '请使用POST请求',
#             'data': None
#         })


# @csrf_exempt
# @api_login_required
# def get_real_name_status(request):
#     """获取用户实名认证状态接口"""
#     if request.method == 'GET':
#         try:
#             user = request.user
#             profile, created = UserProfile.objects.get_or_create(user=user)
#             
#             # 获取最新的实名认证申请
#             try:
#                 latest_application = AuditApplication.objects.filter(
#                     user=user,
#                     audit_type='real_name'
#                 ).latest('created_at')
#                 application_status = latest_application.status
#                 application_id = latest_application.id
#             except AuditApplication.DoesNotExist:
#                 application_status = None
#                 application_id = None
#             
#             return JsonResponse({
#                 'code': 200,
#                 'msg': '查询成功',
#                 'data': {
#                     'is_verified': profile.is_verified,
#                     'id_verified': profile.id_verified,
#                     'face_recognition_status': profile.face_recognition_status,
#                     'application_status': application_status,
#                     'application_id': application_id,
#                     'id_card_number': profile.id_card_number[:6] + '****' + profile.id_card_number[-4:] if profile.id_card_number else '',
#                     'real_name': profile.real_name
#                 }
#             })
#             
#         except Exception as e:
#             logger.error(f'查询实名认证状态失败: {str(e)}')
#             return JsonResponse({
#                 'code': 500,
#                 'msg': f'查询失败: {str(e)}',
#                 'data': None
#             })
#     else:
#         return JsonResponse({
#             'code': 405,
#             'msg': '请使用GET请求',
#             'data': None
#         })


# 设置标准输出编码
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')

# 配置日志
logger = logging.getLogger(__name__)



@csrf_exempt
def login(request):
    """登录接口 - 使用正确的微信登录流程"""
    if request.method == 'POST':
        try:
            data = json.loads(request.body)
            login_type = data.get('login_type', 'normal')

            if login_type == 'wechat':
                # 微信一键登录
                wx_code = data.get('code')  # wx.login() 获取的code
                phone_code = data.get('phone_code')  # 手机号授权码
                user_info = data.get('userInfo', {})

                # 开发环境：模拟登录
                dev_phone = data.get('dev_phone')
                if dev_phone:
                    logger.info(f'开发环境模拟登录，手机号: {dev_phone}')

                    # 模拟 openid
                    mock_openid = f"dev_openid_{dev_phone}_{int(time.time())}"

                    try:
                        profile_obj = UserProfile.objects.get(openid=mock_openid)
                        user = profile_obj.user
                        logger.info(f'用户已存在: {user.id}')
                    except UserProfile.DoesNotExist:
                        user = User.objects.create_user(
                            username=f"dev_{dev_phone}",
                            password=None
                        )
                        profile_obj = UserProfile.objects.create(
                            user=user,
                            openid=mock_openid,  # 保存 openid
                            phone=dev_phone,
                            real_name=user_info.get('nickName', '开发用户'),
                            student_id=f"dev_{dev_phone[-4:]}",  # 生成默认学号
                            avatar_url=user_info.get('avatarUrl', '/media/default-avatar.png')
                        )
                        logger.info(f'创建新用户: {user.id}')

                    # 使用Django REST Framework的Token模型生成token
                    from rest_framework.authtoken.models import Token
                    try:
                        # 如果已有token，先删除
                        existing_token = Token.objects.get(user=user)
                        existing_token.delete()
                    except Token.DoesNotExist:
                        pass
                    # 创建新token
                    token_obj = Token.objects.create(user=user)
                    token = token_obj.key

                    return JsonResponse({
                        'code': 200,
                        'msg': '登录成功',
                        'data': {
                            'user': {
                                'id': user.id,
                                'username': user.username,
                                'nickname': profile_obj.real_name,
                                'phone': profile_obj.phone or '',
                                'avatar_url': profile_obj.avatar_url,
                                'country_code': '86'
                            },
                            'token': token,
                            'openid': mock_openid
                        }
                    })

                # 真机环境：使用微信 code 换取 openid
                if not wx_code:
                    return JsonResponse({
                        'code': 400,
                        'msg': '缺少微信登录凭证',
                        'data': None
                    })

                # 获取微信配置
                wechat_config = getattr(settings, 'WECHAT_MINIPROGRAM', {})
                appid = wechat_config.get('APPID', '')
                appsecret = wechat_config.get('APPSECRET', '')

                if not appid or not appsecret:
                    logger.error('微信小程序配置缺失')
                    return JsonResponse({
                        'code': 500,
                        'msg': '微信小程序配置缺失',
                        'data': None
                    })

                # 1. 使用 wx.code 换取 openid（这才是正确的微信登录）
                jscode2session_url = f"https://api.weixin.qq.com/sns/jscode2session?appid={appid}&secret={appsecret}&js_code={wx_code}&grant_type=authorization_code"

                try:
                    code_response = requests.get(jscode2session_url, timeout=10)
                    code_data = code_response.json()

                    if 'errcode' in code_data:
                        logger.error(f"获取openid失败: {code_data}")
                        return JsonResponse({
                            'code': 500,
                            'msg': f'获取openid失败: {code_data.get("errmsg")}',
                            'data': None
                        })

                    openid = code_data.get('openid')
                    session_key = code_data.get('session_key')

                    if not openid:
                        logger.error('无法获取openid')
                        return JsonResponse({
                            'code': 500,
                            'msg': '无法获取openid',
                            'data': None
                        })

                    logger.info(f'获取openid成功: {openid[:10]}...')

                except Exception as e:
                    logger.error(f"请求微信接口失败: {str(e)}")
                    return JsonResponse({
                        'code': 500,
                        'msg': f'请求微信接口失败: {str(e)}',
                        'data': None
                    })

                # 2. 获取手机号（如果需要）
                pure_phone = ''
                country_code = '86'

                if phone_code:
                    # 获取 access_token
                    token_url = f"https://api.weixin.qq.com/cgi-bin/token?grant_type=client_credential&appid={appid}&secret={appsecret}"
                    token_response = requests.get(token_url, timeout=10)
                    token_data = token_response.json()

                    if 'errcode' not in token_data:
                        access_token = token_data.get('access_token')

                        # 使用 access_token 获取手机号
                        phone_url = f"https://api.weixin.qq.com/wxa/business/getuserphonenumber?access_token={access_token}"
                        phone_response = requests.post(phone_url, json={'code': phone_code}, timeout=10)
                        phone_data = phone_response.json()

                        if phone_data.get('errcode') == 0:
                            phone_info = phone_data.get('phone_info', {})
                            pure_phone = phone_info.get('purePhoneNumber', '')
                            country_code = phone_info.get('countryCode', '86')
                            logger.info(f'获取手机号成功: {pure_phone}')

                # 3. 使用 openid 查找或创建用户
                try:
                    profile_obj = UserProfile.objects.get(openid=openid)
                    user = profile_obj.user

                    # 更新手机号（如果之前没有绑定）
                    if pure_phone and not profile_obj.phone:
                        profile_obj.phone = pure_phone
                        profile_obj.save()

                    logger.info(f'用户已存在，登录: {user.id}')
                except UserProfile.DoesNotExist:
                    # 创建新用户（使用 openid 作为唯一标识）
                    user = User.objects.create_user(
                        username=f"wx_{openid[:10]}",
                        password=None
                    )
                    logger.info(f'创建新User: {user.id}')

                    profile_obj = UserProfile.objects.create(
                        user=user,
                        openid=openid,  # 保存 openid
                        phone=pure_phone,
                        real_name=user_info.get('nickName', '微信用户'),
                        avatar_url=user_info.get('avatarUrl', '/media/default-avatar.png')
                    )
                    logger.info(f'创建新UserProfile: {profile_obj.id}')

                # 4. 生成 token
                from rest_framework.authtoken.models import Token
                try:
                    # 如果已有token，先删除
                    existing_token = Token.objects.get(user=user)
                    existing_token.delete()
                except Token.DoesNotExist:
                    pass
                # 创建新token
                token_obj = Token.objects.create(user=user)
                token = token_obj.key

                return JsonResponse({
                    'code': 200,
                    'msg': '登录成功',
                    'data': {
                        'user': {
                            'id': user.id,
                            'username': user.username,
                            'nickname': profile_obj.real_name,
                            'phone': profile_obj.phone or '',
                            'avatar_url': profile_obj.avatar_url,
                            'country_code': country_code
                        },
                        'token': token,
                        'openid': openid
                    }
                })

            else:
                # 普通登录（向后兼容）
                username = data.get('username', 'test')

                return JsonResponse({
                    'code': 200,
                    'msg': '登录成功',
                    'data': {
                        'user': {
                            'id': 1,
                            'username': username,
                            'nickname': '测试用户'
                        },
                        'token': 'test_token_123456'
                    }
                })

        except json.JSONDecodeError as e:
            logger.error(f'请求数据格式错误: {str(e)}')
            return JsonResponse({
                'code': 400,
                'msg': '请求数据格式错误',
                'data': None
            })
        except Exception as e:
            logger.error(f'登录错误: {str(e)}')
            return JsonResponse({
                'code': 500,
                'msg': f'服务器错误: {str(e)}',
                'data': None
            })

    return JsonResponse({
        'code': 400,
        'msg': '请使用POST请求',
        'data': None
    })


@csrf_exempt
def upload_image(request):
    """图片上传接口"""
    if request.method == 'POST':
        try:
            # 获取上传的文件
            image_file = request.FILES.get('image')

            if not image_file:
                return JsonResponse({
                    'code': 400,
                    'msg': '请选择要上传的图片',
                    'data': None
                })

            # 验证文件类型
            allowed_types = ['image/jpeg', 'image/png', 'image/gif', 'image/webp']
            if image_file.content_type not in allowed_types:
                return JsonResponse({
                    'code': 400,
                    'msg': '只支持 JPG、PNG、GIF、WEBP 格式的图片',
                    'data': None
                })

            # 验证文件大小（最大 5MB）
            max_size = 5 * 1024 * 1024
            if image_file.size > max_size:
                return JsonResponse({
                    'code': 400,
                    'msg': '图片大小不能超过 5MB',
                    'data': None
                })

            # 生成文件名
            ext = os.path.splitext(image_file.name)[1]
            timestamp = int(time.time())
            filename = f'avatar_{timestamp}_{uuid.uuid4().hex[:8]}{ext}'

            # 保存文件
            upload_path = os.path.join(settings.MEDIA_ROOT, 'avatars')
            os.makedirs(upload_path, exist_ok=True)

            file_path = os.path.join(upload_path, filename)
            with open(file_path, 'wb+') as destination:
                for chunk in image_file.chunks():
                    destination.write(chunk)

            # 生成 URL
            file_url = f'{settings.MEDIA_URL}avatars/{filename}'

            logger.info(f'图片上传成功: {file_url}')

            return JsonResponse({
                'code': 200,
                'msg': '上传成功',
                'data': {
                    'url': file_url,
                    'filename': filename
                }
            })

        except Exception as e:
            logger.error(f'图片上传失败: {str(e)}')
            return JsonResponse({
                'code': 500,
                'msg': f'上传失败: {str(e)}',
                'data': None
            })

    return JsonResponse({
        'code': 400,
        'msg': '请使用 POST 请求',
        'data': None
    })


@csrf_exempt
@api_login_required
def get_user_info(request):
    """获取用户信息 - 需要登录"""
    user_id = request.GET.get('user_id') or request.GET.get('userId')

    if request.method == 'GET':
        try:
            if not user_id:
                # 如果未提供user_id，则返回当前登录用户的信息
                user = request.user
            else:
                # 获取指定用户信息（需要权限检查）
                user = User.objects.get(id=user_id)

                # 检查权限：只能查看自己的信息或管理员可以查看所有
                if user.id != request.user.id and not request.user.is_staff:
                    return JsonResponse({
                        'code': 403,
                        'msg': '权限不足',
                        'data': None
                    }, status=403)

            # 获取用户资料
            try:
                profile = UserProfile.objects.get(user=user)
            except UserProfile.DoesNotExist:
                profile = None

            # 构建返回数据
            user_data = {
                'id': user.id,
                'username': user.username,
                'email': user.email,
                'date_joined': user.date_joined.strftime('%Y-%m-%d %H:%M:%S') if user.date_joined else ''
            }

            if profile:
                user_data.update({
                    'phone': profile.phone,
                    'real_name': profile.real_name,
                    'student_id': profile.student_id,
                    'is_verified': profile.is_verified,
                    'credit_score': profile.credit_score,
                    'is_blacklisted': profile.is_blacklisted,
                    'blacklist_reason': profile.blacklist_reason,
                    'last_login_time': profile.last_login_time.strftime(
                        '%Y-%m-%d %H:%M:%S') if profile.last_login_time else '',
                    'avatar_url': profile.avatar_url,
                    'gender': profile.gender,
                    'school': profile.school,
                    'college': profile.college,
                    'major': profile.major
                })

            return JsonResponse({
                'code': 200,
                'msg': '获取成功',
                'data': user_data
            })

        except User.DoesNotExist:
            return JsonResponse({
                'code': 404,
                'msg': '用户不存在',
                'data': None
            })
        except Exception as e:
            logger.error(f'获取用户信息失败: {str(e)}')
            return JsonResponse({
                'code': 500,
                'msg': f'服务器错误: {str(e)}',
                'data': None
            })

    return JsonResponse({
        'code': 400,
        'msg': '请使用GET请求',
        'data': None
    })


@csrf_exempt
@api_login_required
def update_user_info(request):
    """更新用户信息 - 需要登录"""
    # 从request中获取用户，由@api_login_required装饰器设置
    user = request.user

    if request.method in ['PUT', 'POST', 'PATCH']:
        try:
            # 获取用户资料
            profile_obj, created = UserProfile.objects.get_or_create(user=user)

            # 解析请求数据
            try:
                data = json.loads(request.body)
            except json.JSONDecodeError:
                return JsonResponse({
                    'code': 400,
                    'msg': '请求数据格式错误',
                    'data': None
                }, status=400)

            # 兼容'name'字段（前端可能发送'name'而不是'real_name'）
            if 'name' in data:
                data['real_name'] = data.get('name')

            # 更新用户信息
            if 'avatar_url' in data:
                profile_obj.avatar_url = data.get('avatar_url')
            if 'real_name' in data:
                profile_obj.real_name = data.get('real_name')
                # 同时更新用户名
                user.username = data.get('real_name')
                user.save()
            if 'phone' in data:
                profile_obj.phone = data.get('phone')
            if 'student_id' in data:
                profile_obj.student_id = data.get('student_id')
            if 'gender' in data:
                gender = data.get('gender')
                try:
                    # 确保gender是整数类型
                    if isinstance(gender, str):
                        gender = int(gender)
                    elif isinstance(gender, int):
                        gender = gender
                    else:
                        gender = 0
                    profile_obj.gender = gender
                except (ValueError, TypeError):
                    profile_obj.gender = 0  # 默认值
            if 'school' in data:
                profile_obj.school = data.get('school', '')
            if 'college' in data:
                profile_obj.college = data.get('college', '')
            if 'major' in data:
                profile_obj.major = data.get('major', '')
            if 'bio' in data:
                profile_obj.bio = data.get('bio', '')

            # 保存
            profile_obj.save()

            logger.info(f'用户信息更新成功: user_id={user.id}')

            return JsonResponse({
                'code': 200,
                'msg': '保存成功',
                'data': {
                    'id': user.id,
                    'avatar_url': profile_obj.avatar_url,
                    'real_name': profile_obj.real_name,
                    'phone': profile_obj.phone,
                    'gender': profile_obj.gender,
                    'school': profile_obj.school,
                    'college': profile_obj.college,
                    'major': profile_obj.major,
                    'student_id': profile_obj.student_id
                }
            })

        except User.DoesNotExist:
            return JsonResponse({
                'code': 404,
                'msg': '用户不存在',
                'data': None
            })
        except Exception as e:
            logger.error(f'更新用户信息失败: {str(e)}')
            return JsonResponse({
                'code': 500,
                'msg': f'更新失败: {str(e)}',
                'data': None
            })

    elif request.method == 'GET':
        return JsonResponse({
            'code': 405,
            'msg': '不支持的请求方法',
            'data': None
        }, status=405)

    return JsonResponse({
        'code': 400,
        'msg': '请使用PUT、POST或PATCH请求',
        'data': None
    })


@csrf_exempt
@api_login_required
@require_http_methods(["GET", "POST"])
def blacklist_users(request):
    """黑名单用户管理 - 需要管理员权限"""
    # 检查管理员权限
    if not request.user.is_staff:
        return JsonResponse({
            'code': 403,
            'msg': '权限不足',
            'data': None
        }, status=403)

    if request.method == 'GET':
        try:
            blacklisted_profiles = UserProfile.objects.filter(is_blacklisted=True)
            users_data = []

            for profile in blacklisted_profiles:
                users_data.append({
                    'id': profile.user.id,
                    'username': profile.user.username,
                    'real_name': profile.real_name,
                    'phone': profile.phone,
                    'reason': profile.blacklist_reason,
                    'blacklist_until': profile.blacklist_until.strftime(
                        '%Y-%m-%d %H:%M:%S') if profile.blacklist_until else None,
                    'added_at': profile.blacklisted_at.strftime('%Y-%m-%d %H:%M:%S') if profile.blacklisted_at else None
                })

            return JsonResponse({
                'code': 200,
                'msg': '获取成功',
                'data': users_data
            })
        except Exception as e:
            return JsonResponse({
                'code': 500,
                'msg': f'服务器错误: {str(e)}',
                'data': None
            })

    elif request.method == 'POST':
        try:
            data = json.loads(request.body)
            user_id = data.get('user_id')
            reason = data.get('reason', '违规操作')
            days = data.get('days', 30)  # 默认封禁30天

            if not user_id:
                return JsonResponse({
                    'code': 400,
                    'msg': '缺少用户ID',
                    'data': None
                })

            user = User.objects.get(id=user_id)
            profile, created = UserProfile.objects.get_or_create(user=user)

            profile.is_blacklisted = True
            profile.blacklist_reason = reason
            profile.blacklist_until = timezone.now() + timedelta(days=days)
            profile.blacklisted_at = timezone.now()
            profile.save()

            BlacklistRecord.objects.create(
                user=user,
                reason=reason,
                operator=request.user,
                status='active'
            )

            return JsonResponse({
                'code': 200,
                'msg': '用户已加入黑名单',
                'data': None
            })
        except User.DoesNotExist:
            return JsonResponse({
                'code': 404,
                'msg': '用户不存在',
                'data': None
            })
        except json.JSONDecodeError:
            return JsonResponse({
                'code': 400,
                'msg': '请求数据格式错误',
                'data': None
            })
        except Exception as e:
            return JsonResponse({
                'code': 500,
                'msg': f'服务器错误: {str(e)}',
                'data': None
            })

    return JsonResponse({
        'code': 400,
        'msg': '不支持的请求方法',
        'data': None
    })


@csrf_exempt
@api_login_required
@require_http_methods(["GET", "POST"])
def audit_applications(request):
    """审核功能"""
    # 检查管理员权限
    if not request.user.is_staff:
        return JsonResponse({
            'code': 403,
            'msg': '权限不足',
            'data': None
        }, status=403)

    if request.method == 'GET':
        try:
            status = request.GET.get('status', 'pending')
            if status == 'all':
                applications = AuditApplication.objects.all().order_by('-created_at')
            else:
                applications = AuditApplication.objects.filter(status=status).order_by('-created_at')

            applications_data = []

            for app in applications:
                applications_data.append({
                    'id': app.id,
                    'user_id': app.user.id,
                    'username': app.user.username,
                    'real_name': app.user.userprofile.real_name if hasattr(app.user, 'userprofile') else '',
                    'audit_type': app.audit_type,
                    'audit_type_display': app.get_audit_type_display(),
                    'application_data': app.application_data,
                    'status': app.status,
                    'status_display': app.get_status_display(),
                    'reject_reason': app.reject_reason,
                    'created_at': app.created_at.strftime('%Y-%m-%d %H:%M:%S'),
                    'reviewed_at': app.reviewed_at.strftime('%Y-%m-%d %H:%M:%S') if app.reviewed_at else None,
                    'reviewer': app.reviewer.username if app.reviewer else None
                })

            return JsonResponse({
                'code': 200,
                'msg': '获取成功',
                'data': applications_data
            })
        except Exception as e:
            return JsonResponse({
                'code': 500,
                'msg': f'服务器错误: {str(e)}',
                'data': None
            })

    elif request.method == 'POST':
        try:
            data = json.loads(request.body)
            user_id = data.get('user_id')
            audit_type = data.get('audit_type', 'rider')
            application_data = data.get('application_data', {})

            if not user_id:
                return JsonResponse({
                    'code': 400,
                    'msg': '缺少用户ID',
                    'data': None
                })

            user = User.objects.get(id=user_id)

            # 检查是否已有相同类型的待审核申请
            existing_application = AuditApplication.objects.filter(
                user=user,
                audit_type=audit_type,
                status='pending'
            ).first()

            if existing_application:
                return JsonResponse({
                    'code': 400,
                    'msg': '您已提交过该类型的申请，请等待审核结果',
                    'data': None
                })

            application = AuditApplication.objects.create(
                user=user,
                audit_type=audit_type,
                application_data=application_data
            )

            return JsonResponse({
                'code': 200,
                'msg': '申请提交成功',
                'data': {'application_id': application.id}
            })
        except User.DoesNotExist:
            return JsonResponse({
                'code': 404,
                'msg': '用户不存在',
                'data': None
            })
        except json.JSONDecodeError:
            return JsonResponse({
                'code': 400,
                'msg': '请求数据格式错误',
                'data': None
            })
        except Exception as e:
            return JsonResponse({
                'code': 500,
                'msg': f'服务器错误: {str(e)}',
                'data': None
            })

    return JsonResponse({
        'code': 400,
        'msg': '不支持的请求方法',
        'data': None
    })


@csrf_exempt
@api_login_required
@require_http_methods(["POST"])
def approve_application(request, application_id):
    """审核通过 - 需要管理员权限"""
    # 检查管理员权限
    if not request.user.is_staff:
        return JsonResponse({
            'code': 403,
            'msg': '权限不足',
            'data': None
        }, status=403)

    try:
        application = AuditApplication.objects.get(id=application_id)

        if application.status != 'pending':
            return JsonResponse({
                'code': 400,
                'msg': '该申请已被处理',
                'data': None
            })

        # ✅ 从 application_data JSON 字段中读取学校名称和学号
        app_data = application.application_data or {}
        school_name = app_data.get('schoolName', '')
        student_id = app_data.get('studentId', '')

        logger.info(f'申请数据: school_name={school_name}, student_id={student_id}')

        # ✅ 同步学校名称和学号到用户个人资料
        if application.audit_type == 'real_name' and (school_name or student_id):
            try:
                profile = UserProfile.objects.get(user=application.user)
                # 更新个人资料
                if school_name:
                    profile.school = school_name  # 使用 school 字段
                if student_id:
                    profile.student_id = student_id
                profile.is_verified = True
                profile.save()
                logger.info(f'已同步用户 {application.user.id} 的认证信息')
            except UserProfile.DoesNotExist:
                logger.error(f'用户 {application.user.id} 的个人资料不存在')

        application.status = 'approved'
        application.reviewed_at = timezone.now()
        application.reviewer = request.user
        application.save()

        # 发送通知
        Notification.objects.create(
            user=application.user,
            notification_type='system',
            title='认证通过',
            content=f'恭喜！您的{application.get_audit_type_display()}申请已通过审核。'
        )

        return JsonResponse({
            'code': 200,
            'msg': '审核通过',
            'data': None
        })
    except AuditApplication.DoesNotExist:
        return JsonResponse({
            'code': 404,
            'msg': '申请不存在',
            'data': None
        })
    except Exception as e:
        logger.error(f'审核通过失败: {str(e)}')
        return JsonResponse({
            'code': 500,
            'msg': f'服务器错误: {str(e)}',
            'data': None
        })


@csrf_exempt
@api_login_required
@require_http_methods(["GET"])
def audit_applications(request):
    """获取所有审核申请列表 - 需要管理员权限"""
    # 检查管理员权限
    if not request.user.is_staff:
        return JsonResponse({
            'code': 403,
            'msg': '权限不足',
            'data': None
        }, status=403)

    try:
        # 获取查询参数
        status_filter = request.GET.get('status', 'all')
        type_filter = request.GET.get('type', 'all')

        # 构建查询
        queryset = AuditApplication.objects.select_related('user', 'reviewer').all()

        if status_filter != 'all':
            queryset = queryset.filter(status=status_filter)

        if type_filter != 'all':
            queryset = queryset.filter(audit_type=type_filter)

        # 按时间倒序
        queryset = queryset.order_by('-created_at')

        # 序列化数据
        applications = []
        for app in queryset:
            # 获取用户信息
            try:
                profile = UserProfile.objects.get(user=app.user)
                user_info = {
                    'user_id': app.user.id,
                    'username': app.user.username,
                    'phone': profile.phone,
                    'real_name': profile.real_name,
                    'avatar': profile.avatar_url
                }
            except UserProfile.DoesNotExist:
                user_info = {
                    'user_id': app.user.id,
                    'username': app.user.username,
                    'phone': '',
                    'real_name': '',
                    'avatar': ''
                }

            # 获取申请数据（包含学校名称、学号、学生证图片等）
            app_data = app.application_data or {}

            applications.append({
                'id': app.id,
                'audit_type': app.audit_type,
                'status': app.status,
                'application_data': {
                    'realName': app_data.get('realName', ''),
                    'schoolName': app_data.get('schoolName', ''),
                    'studentId': app_data.get('studentId', ''),
                    'studentCardImage': app_data.get('studentCardImage', '')
                },
                'reject_reason': app.reject_reason,
                'created_at': app.created_at.strftime('%Y-%m-%d %H:%M:%S'),
                'reviewed_at': app.reviewed_at.strftime('%Y-%m-%d %H:%M:%S') if app.reviewed_at else None,
                'reviewer': {
                    'id': app.reviewer.id if app.reviewer else None,
                    'username': app.reviewer.username if app.reviewer else None
                } if app.reviewer else None,
                'user_info': user_info
            })

        return JsonResponse({
            'code': 200,
            'msg': '获取成功',
            'data': {
                'total': len(applications),
                'applications': applications
            }
        })
    except Exception as e:
        logger.error(f'获取审核列表失败: {str(e)}')
        return JsonResponse({
            'code': 500,
            'msg': f'服务器错误: {str(e)}',
            'data': None
        })


@csrf_exempt
@api_login_required
@require_http_methods(["GET"])
def audit_application_detail(request, application_id):
    """获取单个审核申请详情 - 需要管理员权限"""
    # 检查管理员权限
    if not request.user.is_staff:
        return JsonResponse({
            'code': 403,
            'msg': '权限不足',
            'data': None
        }, status=403)

    try:
        application = AuditApplication.objects.select_related('user', 'reviewer').get(id=application_id)

        # 获取用户信息
        try:
            profile = UserProfile.objects.get(user=application.user)
            user_info = {
                'user_id': application.user.id,
                'username': application.user.username,
                'phone': profile.phone,
                'real_name': profile.real_name,
                'avatar': profile.avatar_url,
                'school': profile.school,
                'student_id': profile.student_id,
                'is_verified': profile.is_verified
            }
        except UserProfile.DoesNotExist:
            user_info = {
                'user_id': application.user.id,
                'username': application.user.username,
                'phone': '',
                'real_name': '',
                'avatar': '',
                'school': '',
                'student_id': '',
                'is_verified': False
            }

        # 获取申请数据
        app_data = application.application_data or {}

        return JsonResponse({
            'code': 200,
            'msg': '获取成功',
            'data': {
                'id': application.id,
                'audit_type': application.audit_type,
                'status': application.status,
                'application_data': {
                    'realName': app_data.get('realName', ''),
                    'schoolName': app_data.get('schoolName', ''),
                    'studentId': app_data.get('studentId', ''),
                    'studentCardImage': app_data.get('studentCardImage', '')
                },
                'reject_reason': application.reject_reason,
                'created_at': application.created_at.strftime('%Y-%m-%d %H:%M:%S'),
                'reviewed_at': application.reviewed_at.strftime('%Y-%m-%d %H:%M:%S') if application.reviewed_at else None,
                'reviewer': {
                    'id': application.reviewer.id if application.reviewer else None,
                    'username': application.reviewer.username if application.reviewer else None
                } if application.reviewer else None,
                'user_info': user_info
            }
        })
    except AuditApplication.DoesNotExist:
        return JsonResponse({
            'code': 404,
            'msg': '申请不存在',
            'data': None
        })
    except Exception as e:
        logger.error(f'获取审核详情失败: {str(e)}')
        return JsonResponse({
            'code': 500,
            'msg': f'服务器错误: {str(e)}',
            'data': None
        })


# 学校信息管理API接口
@csrf_exempt
@api_login_required
def school_management(request):
    """学校管理接口"""
    # 检查管理员权限
    if not request.user.is_staff:
        return JsonResponse({
            'code': 403,
            'msg': '权限不足',
            'data': None
        }, status=403)

    if request.method == 'GET':
        # 获取学校列表
        try:
            search = request.GET.get('search', '')
            queryset = School.objects.all()
            
            if search:
                queryset = queryset.filter(name__icontains=search)
            
            schools = []
            for school in queryset:
                schools.append({
                    'id': school.id,
                    'name': school.name,
                    'city': school.city,
                    'province': school.province,
                    'is_985': school.is_985,
                    'is_211': school.is_211,
                    'is_double_first_class': school.is_double_first_class,
                    'created_at': school.created_at.strftime('%Y-%m-%d %H:%M:%S')
                })
            
            return JsonResponse({
                'code': 200,
                'msg': '获取成功',
                'data': schools
            })
        except Exception as e:
            logger.error(f'获取学校列表失败: {str(e)}')
            return JsonResponse({
                'code': 500,
                'msg': f'服务器错误: {str(e)}',
                'data': None
            })
    
    elif request.method == 'POST':
        # 添加学校
        try:
            data = json.loads(request.body)
            name = data.get('name')
            city = data.get('city')
            province = data.get('province')
            is_985 = data.get('is_985', False)
            is_211 = data.get('is_211', False)
            is_double_first_class = data.get('is_double_first_class', False)
            
            if not name:
                return JsonResponse({
                    'code': 400,
                    'msg': '学校名称不能为空',
                    'data': None
                })
            
            # 检查学校是否已存在
            if School.objects.filter(name=name).exists():
                return JsonResponse({
                    'code': 400,
                    'msg': '学校已存在',
                    'data': None
                })
            
            school = School.objects.create(
                name=name,
                city=city,
                province=province,
                is_985=is_985,
                is_211=is_211,
                is_double_first_class=is_double_first_class
            )
            
            return JsonResponse({
                'code': 200,
                'msg': '添加成功',
                'data': {
                    'id': school.id,
                    'name': school.name
                }
            })
        except json.JSONDecodeError:
            return JsonResponse({
                'code': 400,
                'msg': '无效的JSON数据',
                'data': None
            })
        except Exception as e:
            logger.error(f'添加学校失败: {str(e)}')
            return JsonResponse({
                'code': 500,
                'msg': f'服务器错误: {str(e)}',
                'data': None
            })


@csrf_exempt
@api_login_required
def school_detail(request, school_id):
    """学校详情接口"""
    # 检查管理员权限
    if not request.user.is_staff:
        return JsonResponse({
            'code': 403,
            'msg': '权限不足',
            'data': None
        }, status=403)

    try:
        school = School.objects.get(id=school_id)
    except School.DoesNotExist:
        return JsonResponse({
            'code': 404,
            'msg': '学校不存在',
            'data': None
        })

    if request.method == 'GET':
        # 获取学校详情
        try:
            colleges = []
            for college in school.colleges.all():
                majors = []
                for major in college.majors.all():
                    majors.append({
                        'id': major.id,
                        'name': major.name
                    })
                colleges.append({
                    'id': college.id,
                    'name': college.name,
                    'majors': majors
                })
            
            return JsonResponse({
                'code': 200,
                'msg': '获取成功',
                'data': {
                    'id': school.id,
                    'name': school.name,
                    'city': school.city,
                    'province': school.province,
                    'is_985': school.is_985,
                    'is_211': school.is_211,
                    'is_double_first_class': school.is_double_first_class,
                    'colleges': colleges
                }
            })
        except Exception as e:
            logger.error(f'获取学校详情失败: {str(e)}')
            return JsonResponse({
                'code': 500,
                'msg': f'服务器错误: {str(e)}',
                'data': None
            })
    
    elif request.method == 'PUT':
        # 更新学校信息
        try:
            data = json.loads(request.body)
            school.name = data.get('name', school.name)
            school.city = data.get('city', school.city)
            school.province = data.get('province', school.province)
            school.is_985 = data.get('is_985', school.is_985)
            school.is_211 = data.get('is_211', school.is_211)
            school.is_double_first_class = data.get('is_double_first_class', school.is_double_first_class)
            school.save()
            
            return JsonResponse({
                'code': 200,
                'msg': '更新成功',
                'data': {
                    'id': school.id,
                    'name': school.name
                }
            })
        except json.JSONDecodeError:
            return JsonResponse({
                'code': 400,
                'msg': '无效的JSON数据',
                'data': None
            })
        except Exception as e:
            logger.error(f'更新学校失败: {str(e)}')
            return JsonResponse({
                'code': 500,
                'msg': f'服务器错误: {str(e)}',
                'data': None
            })
    
    elif request.method == 'DELETE':
        # 删除学校
        try:
            school.delete()
            return JsonResponse({
                'code': 200,
                'msg': '删除成功',
                'data': None
            })
        except Exception as e:
            logger.error(f'删除学校失败: {str(e)}')
            return JsonResponse({
                'code': 500,
                'msg': f'服务器错误: {str(e)}',
                'data': None
            })


@csrf_exempt
@api_login_required
def college_management(request, school_id):
    """学院管理接口"""
    # 检查管理员权限
    if not request.user.is_staff:
        return JsonResponse({
            'code': 403,
            'msg': '权限不足',
            'data': None
        }, status=403)

    try:
        school = School.objects.get(id=school_id)
    except School.DoesNotExist:
        return JsonResponse({
            'code': 404,
            'msg': '学校不存在',
            'data': None
        })

    if request.method == 'POST':
        # 添加学院
        try:
            data = json.loads(request.body)
            name = data.get('name')
            
            if not name:
                return JsonResponse({
                    'code': 400,
                    'msg': '学院名称不能为空',
                    'data': None
                })
            
            # 检查学院是否已存在
            if College.objects.filter(school=school, name=name).exists():
                return JsonResponse({
                    'code': 400,
                    'msg': '学院已存在',
                    'data': None
                })
            
            college = College.objects.create(
                school=school,
                name=name
            )
            
            return JsonResponse({
                'code': 200,
                'msg': '添加成功',
                'data': {
                    'id': college.id,
                    'name': college.name
                }
            })
        except json.JSONDecodeError:
            return JsonResponse({
                'code': 400,
                'msg': '无效的JSON数据',
                'data': None
            })
        except Exception as e:
            logger.error(f'添加学院失败: {str(e)}')
            return JsonResponse({
                'code': 500,
                'msg': f'服务器错误: {str(e)}',
                'data': None
            })


@csrf_exempt
@api_login_required
def college_detail(request, college_id):
    """学院详情接口"""
    # 检查管理员权限
    if not request.user.is_staff:
        return JsonResponse({
            'code': 403,
            'msg': '权限不足',
            'data': None
        }, status=403)

    try:
        college = College.objects.get(id=college_id)
    except College.DoesNotExist:
        return JsonResponse({
            'code': 404,
            'msg': '学院不存在',
            'data': None
        })

    if request.method == 'PUT':
        # 更新学院信息
        try:
            data = json.loads(request.body)
            college.name = data.get('name', college.name)
            college.save()
            
            return JsonResponse({
                'code': 200,
                'msg': '更新成功',
                'data': {
                    'id': college.id,
                    'name': college.name
                }
            })
        except json.JSONDecodeError:
            return JsonResponse({
                'code': 400,
                'msg': '无效的JSON数据',
                'data': None
            })
        except Exception as e:
            logger.error(f'更新学院失败: {str(e)}')
            return JsonResponse({
                'code': 500,
                'msg': f'服务器错误: {str(e)}',
                'data': None
            })
    
    elif request.method == 'DELETE':
        # 删除学院
        try:
            college.delete()
            return JsonResponse({
                'code': 200,
                'msg': '删除成功',
                'data': None
            })
        except Exception as e:
            logger.error(f'删除学院失败: {str(e)}')
            return JsonResponse({
                'code': 500,
                'msg': f'服务器错误: {str(e)}',
                'data': None
            })


@csrf_exempt
@api_login_required
def major_management(request, college_id):
    """专业管理接口"""
    # 检查管理员权限
    if not request.user.is_staff:
        return JsonResponse({
            'code': 403,
            'msg': '权限不足',
            'data': None
        }, status=403)

    try:
        college = College.objects.get(id=college_id)
    except College.DoesNotExist:
        return JsonResponse({
            'code': 404,
            'msg': '学院不存在',
            'data': None
        })

    if request.method == 'POST':
        # 添加专业
        try:
            data = json.loads(request.body)
            name = data.get('name')
            
            if not name:
                return JsonResponse({
                    'code': 400,
                    'msg': '专业名称不能为空',
                    'data': None
                })
            
            # 检查专业是否已存在
            if Major.objects.filter(college=college, name=name).exists():
                return JsonResponse({
                    'code': 400,
                    'msg': '专业已存在',
                    'data': None
                })
            
            major = Major.objects.create(
                college=college,
                name=name
            )
            
            return JsonResponse({
                'code': 200,
                'msg': '添加成功',
                'data': {
                    'id': major.id,
                    'name': major.name
                }
            })
        except json.JSONDecodeError:
            return JsonResponse({
                'code': 400,
                'msg': '无效的JSON数据',
                'data': None
            })
        except Exception as e:
            logger.error(f'添加专业失败: {str(e)}')
            return JsonResponse({
                'code': 500,
                'msg': f'服务器错误: {str(e)}',
                'data': None
            })


@csrf_exempt
@api_login_required
def major_detail(request, major_id):
    """专业详情接口"""
    # 检查管理员权限
    if not request.user.is_staff:
        return JsonResponse({
            'code': 403,
            'msg': '权限不足',
            'data': None
        }, status=403)

    try:
        major = Major.objects.get(id=major_id)
    except Major.DoesNotExist:
        return JsonResponse({
            'code': 404,
            'msg': '专业不存在',
            'data': None
        })

    if request.method == 'PUT':
        # 更新专业信息
        try:
            data = json.loads(request.body)
            major.name = data.get('name', major.name)
            major.save()
            
            return JsonResponse({
                'code': 200,
                'msg': '更新成功',
                'data': {
                    'id': major.id,
                    'name': major.name
                }
            })
        except json.JSONDecodeError:
            return JsonResponse({
                'code': 400,
                'msg': '无效的JSON数据',
                'data': None
            })
        except Exception as e:
            logger.error(f'更新专业失败: {str(e)}')
            return JsonResponse({
                'code': 500,
                'msg': f'服务器错误: {str(e)}',
                'data': None
            })
    
    elif request.method == 'DELETE':
        # 删除专业
        try:
            major.delete()
            return JsonResponse({
                'code': 200,
                'msg': '删除成功',
                'data': None
            })
        except Exception as e:
            logger.error(f'删除专业失败: {str(e)}')
            return JsonResponse({
                'code': 500,
                'msg': f'服务器错误: {str(e)}',
                'data': None
            })


# 前端获取学校数据接口
@csrf_exempt
def get_schools_for_frontend(request):
    """前端获取学校数据接口"""
    if request.method == 'GET':
        try:
            schools = School.objects.all()
            result = []
            
            for school in schools:
                colleges = []
                for college in school.colleges.all():
                    majors = []
                    for major in college.majors.all():
                        majors.append(major.name)
                    colleges.append({
                        'name': college.name,
                        'majors': majors
                    })
                result.append({
                    'name': school.name,
                    'colleges': colleges
                })
            
            return JsonResponse({
                'code': 200,
                'msg': '获取成功',
                'data': result
            })
        except Exception as e:
            logger.error(f'获取学校数据失败: {str(e)}')
            return JsonResponse({
                'code': 500,
                'msg': f'服务器错误: {str(e)}',
                'data': None
            })


@csrf_exempt
@api_login_required
def user_logout(request):
    """用户登出接口"""
    if request.method == 'POST':
        try:
            user = request.user
            # 删除用户token
            try:
                token = Token.objects.get(user=user)
                token.delete()
            except Token.DoesNotExist:
                pass
            
            return JsonResponse({
                'code': 200,
                'msg': '登出成功',
                'data': None
            })
        except Exception as e:
            logger.error(f'登出失败: {str(e)}')
            return JsonResponse({
                'code': 500,
                'msg': f'登出失败: {str(e)}',
                'data': None
            })
    return JsonResponse({
        'code': 400,
        'msg': '请使用POST请求',
        'data': None
    })


@csrf_exempt
@api_login_required
def user_login_log(request):
    """用户登录日志接口"""
    if request.method == 'GET':
        try:
            user = request.user
            # 这里应该返回用户的登录日志，暂时返回空列表
            return JsonResponse({
                'code': 200,
                'msg': '获取成功',
                'data': []
            })
        except Exception as e:
            logger.error(f'获取登录日志失败: {str(e)}')
            return JsonResponse({
                'code': 500,
                'msg': f'服务器错误: {str(e)}',
                'data': None
            })
    return JsonResponse({
        'code': 400,
        'msg': '请使用GET请求',
        'data': None
    })


@csrf_exempt
@api_login_required
def get_user_list(request):
    """获取用户列表接口 - 需要管理员权限"""
    # 检查管理员权限
    if not request.user.is_staff:
        return JsonResponse({
            'code': 403,
            'msg': '权限不足',
            'data': None
        }, status=403)
    
    if request.method == 'GET':
        try:
            users = User.objects.all()
            user_list = []
            for user in users:
                try:
                    profile = UserProfile.objects.get(user=user)
                    user_info = {
                        'id': user.id,
                        'username': user.username,
                        'real_name': profile.real_name,
                        'phone': profile.phone,
                        'is_verified': profile.is_verified,
                        'is_blacklisted': profile.is_blacklisted
                    }
                except UserProfile.DoesNotExist:
                    user_info = {
                        'id': user.id,
                        'username': user.username,
                        'real_name': '',
                        'phone': '',
                        'is_verified': False,
                        'is_blacklisted': False
                    }
                user_list.append(user_info)
            
            return JsonResponse({
                'code': 200,
                'msg': '获取成功',
                'data': user_list
            })
        except Exception as e:
            logger.error(f'获取用户列表失败: {str(e)}')
            return JsonResponse({
                'code': 500,
                'msg': f'服务器错误: {str(e)}',
                'data': None
            })
    return JsonResponse({
        'code': 400,
        'msg': '请使用GET请求',
        'data': None
    })


@csrf_exempt
def upload_avatar(request):
    """上传头像接口"""
    if request.method == 'POST':
        try:
            # 获取上传的文件
            avatar_file = request.FILES.get('avatar')
            
            if not avatar_file:
                return JsonResponse({
                    'code': 400,
                    'msg': '请选择要上传的头像',
                    'data': None
                })
            
            # 验证文件类型
            allowed_types = ['image/jpeg', 'image/png', 'image/gif', 'image/webp']
            if avatar_file.content_type not in allowed_types:
                return JsonResponse({
                    'code': 400,
                    'msg': '只支持 JPG、PNG、GIF、WEBP 格式的图片',
                    'data': None
                })
            
            # 验证文件大小（最大 5MB）
            max_size = 5 * 1024 * 1024
            if avatar_file.size > max_size:
                return JsonResponse({
                    'code': 400,
                    'msg': '图片大小不能超过 5MB',
                    'data': None
                })
            
            # 生成文件名
            ext = os.path.splitext(avatar_file.name)[1]
            timestamp = int(time.time())
            filename = f'avatar_{timestamp}_{uuid.uuid4().hex[:8]}{ext}'
            
            # 保存文件
            upload_path = os.path.join(settings.MEDIA_ROOT, 'avatars')
            os.makedirs(upload_path, exist_ok=True)
            
            file_path = os.path.join(upload_path, filename)
            with open(file_path, 'wb+') as destination:
                for chunk in avatar_file.chunks():
                    destination.write(chunk)
            
            # 生成 URL
            file_url = f'{settings.MEDIA_URL}avatars/{filename}'
            
            logger.info(f'头像上传成功: {file_url}')
            
            return JsonResponse({
                'code': 200,
                'msg': '上传成功',
                'data': {
                    'url': file_url,
                    'filename': filename
                }
            })
        except Exception as e:
            logger.error(f'头像上传失败: {str(e)}')
            return JsonResponse({
                'code': 500,
                'msg': f'上传失败: {str(e)}',
                'data': None
            })
    return JsonResponse({
        'code': 400,
        'msg': '请使用 POST 请求',
        'data': None
    })


@csrf_exempt
@api_login_required
def order_stats(request):
    """订单统计接口"""
    if request.method == 'GET':
        try:
            # 暂时返回模拟数据
            return JsonResponse({
                'code': 200,
                'msg': '获取成功',
                'data': {
                    'total_orders': 100,
                    'completed_orders': 80,
                    'pending_orders': 20,
                    'revenue': 5000
                }
            })
        except Exception as e:
            logger.error(f'获取订单统计失败: {str(e)}')
            return JsonResponse({
                'code': 500,
                'msg': f'服务器错误: {str(e)}',
                'data': None
            })
    return JsonResponse({
        'code': 400,
        'msg': '请使用GET请求',
        'data': None
    })


@csrf_exempt
@api_login_required
def rider_order_stats(request):
    """骑手订单统计接口"""
    if request.method == 'GET':
        try:
            # 暂时返回模拟数据
            return JsonResponse({
                'code': 200,
                'msg': '获取成功',
                'data': {
                    'total_orders': 50,
                    'completed_orders': 45,
                    'rating': 4.8
                }
            })
        except Exception as e:
            logger.error(f'获取骑手订单统计失败: {str(e)}')
            return JsonResponse({
                'code': 500,
                'msg': f'服务器错误: {str(e)}',
                'data': None
            })
    return JsonResponse({
        'code': 400,
        'msg': '请使用GET请求',
        'data': None
    })


@csrf_exempt
@api_login_required
def detailed_order_stats(request):
    """详细订单统计接口"""
    if request.method == 'GET':
        try:
            # 暂时返回模拟数据
            return JsonResponse({
                'code': 200,
                'msg': '获取成功',
                'data': {
                    'daily_stats': [
                        {'date': '2024-01-01', 'orders': 10, 'revenue': 500},
                        {'date': '2024-01-02', 'orders': 15, 'revenue': 750}
                    ]
                }
            })
        except Exception as e:
            logger.error(f'获取详细订单统计失败: {str(e)}')
            return JsonResponse({
                'code': 500,
                'msg': f'服务器错误: {str(e)}',
                'data': None
            })
    return JsonResponse({
        'code': 400,
        'msg': '请使用GET请求',
        'data': None
    })


@csrf_exempt
@api_login_required
def submit_real_name_auth(request):
    """提交实名认证接口"""
    if request.method == 'POST':
        try:
            data = json.loads(request.body)
            user = request.user
            profile, created = UserProfile.objects.get_or_create(user=user)
            
            # 获取认证信息
            real_name = data.get('real_name')
            student_id = data.get('student_id')
            school = data.get('school')
            student_card_image = data.get('student_card_image')
            
            # 验证必要字段
            if not all([real_name, student_id, school, student_card_image]):
                return JsonResponse({
                    'code': 400,
                    'msg': '请填写完整的认证信息',
                    'data': None
                })
            
            # 保存认证信息
            profile.real_name = real_name
            profile.student_id = student_id
            profile.school = school
            profile.save()
            
            # 创建审核申请
            AuditApplication.objects.create(
                user=user,
                audit_type='real_name',
                status='pending',
                application_data={
                    'realName': real_name,
                    'studentId': student_id,
                    'schoolName': school,
                    'studentCardImage': student_card_image
                }
            )
            
            return JsonResponse({
                'code': 200,
                'msg': '认证信息提交成功，等待审核',
                'data': None
            })
        except json.JSONDecodeError:
            return JsonResponse({
                'code': 400,
                'msg': '无效的JSON数据',
                'data': None
            })
        except Exception as e:
            logger.error(f'提交实名认证失败: {str(e)}')
            return JsonResponse({
                'code': 500,
                'msg': f'提交失败: {str(e)}',
                'data': None
            })
    return JsonResponse({
        'code': 400,
        'msg': '请使用POST请求',
        'data': None
    })


@csrf_exempt
@api_login_required
def bind_phone(request):
    """绑定手机号接口"""
    if request.method == 'POST':
        try:
            data = json.loads(request.body)
            user = request.user
            profile, created = UserProfile.objects.get_or_create(user=user)
            
            # 获取手机号
            phone = data.get('phone')
            
            if not phone:
                return JsonResponse({
                    'code': 400,
                    'msg': '请输入手机号',
                    'data': None
                })
            
            # 验证手机号格式
            if not re.match(r'^1[3-9]\d{9}$', phone):
                return JsonResponse({
                    'code': 400,
                    'msg': '手机号格式错误',
                    'data': None
                })
            
            # 保存手机号
            profile.phone = phone
            profile.save()
            
            return JsonResponse({
                'code': 200,
                'msg': '手机号绑定成功',
                'data': {'phone': phone}
            })
        except json.JSONDecodeError:
            return JsonResponse({
                'code': 400,
                'msg': '无效的JSON数据',
                'data': None
            })
        except Exception as e:
            logger.error(f'绑定手机号失败: {str(e)}')
            return JsonResponse({
                'code': 500,
                'msg': f'绑定失败: {str(e)}',
                'data': None
            })
    return JsonResponse({
        'code': 400,
        'msg': '请使用POST请求',
        'data': None
    })


@csrf_exempt
@api_login_required
def delete_image(request):
    """删除图片接口"""
    if request.method == 'POST':
        try:
            data = json.loads(request.body)
            filename = data.get('filename')
            
            if not filename:
                return JsonResponse({
                    'code': 400,
                    'msg': '请提供文件名',
                    'data': None
                })
            
            # 暂时返回成功，实际项目中应该删除文件
            return JsonResponse({
                'code': 200,
                'msg': '图片删除成功',
                'data': None
            })
        except json.JSONDecodeError:
            return JsonResponse({
                'code': 400,
                'msg': '无效的JSON数据',
                'data': None
            })
        except Exception as e:
            logger.error(f'删除图片失败: {str(e)}')
            return JsonResponse({
                'code': 500,
                'msg': f'删除失败: {str(e)}',
                'data': None
            })
    return JsonResponse({
        'code': 400,
        'msg': '请使用POST请求',
        'data': None
    })


@csrf_exempt
@api_login_required
@require_http_methods(["POST"])
def reject_application(request, application_id):
    """审核拒绝 - 需要管理员权限"""
    # 检查管理员权限
    if not request.user.is_staff:
        return JsonResponse({
            'code': 403,
            'msg': '权限不足',
            'data': None
        }, status=403)
    
    try:
        application = AuditApplication.objects.get(id=application_id)
        
        if application.status != 'pending':
            return JsonResponse({
                'code': 400,
                'msg': '该申请已被处理',
                'data': None
            })
        
        # 获取拒绝原因
        try:
            data = json.loads(request.body)
            reject_reason = data.get('reject_reason', '审核未通过')
        except json.JSONDecodeError:
            reject_reason = '审核未通过'
        
        # 更新审核状态
        application.status = 'rejected'
        application.reject_reason = reject_reason
        application.reviewed_at = timezone.now()
        application.reviewer = request.user
        application.save()
        
        # 发送通知
        Notification.objects.create(
            user=application.user,
            notification_type='system',
            title='认证失败',
            content=f'您的认证申请未通过审核，原因：{reject_reason}'
        )
        
        return JsonResponse({
            'code': 200,
            'msg': '审核拒绝',
            'data': None
        })
    except AuditApplication.DoesNotExist:
        return JsonResponse({
            'code': 404,
            'msg': '申请不存在',
            'data': None
        })
    except Exception as e:
        logger.error(f'审核拒绝失败: {str(e)}')
        return JsonResponse({
            'code': 500,
            'msg': f'服务器错误: {str(e)}',
            'data': None
        })


@csrf_exempt
@api_login_required
def wallet_info(request):
    """钱包信息接口"""
    if request.method == 'GET':
        try:
            user = request.user
            wallet, created = Wallet.objects.get_or_create(user=user)
            
            return JsonResponse({
                'code': 200,
                'msg': '获取成功',
                'data': {
                    'balance': float(wallet.balance),
                    'total_income': float(wallet.total_income),
                    'total_expenditure': float(wallet.total_expenditure)
                }
            })
        except Exception as e:
            logger.error(f'获取钱包信息失败: {str(e)}')
            return JsonResponse({
                'code': 500,
                'msg': f'服务器错误: {str(e)}',
                'data': None
            })
    return JsonResponse({
        'code': 400,
        'msg': '请使用GET请求',
        'data': None
    })


@csrf_exempt
@api_login_required
def wallet_withdraw(request):
    """钱包提现接口"""
    if request.method == 'POST':
        try:
            data = json.loads(request.body)
            user = request.user
            wallet, created = Wallet.objects.get_or_create(user=user)
            
            amount = data.get('amount')
            bank_card = data.get('bank_card')
            
            if not amount or amount <= 0:
                return JsonResponse({
                    'code': 400,
                    'msg': '请输入有效的提现金额',
                    'data': None
                })
            
            if not bank_card:
                return JsonResponse({
                    'code': 400,
                    'msg': '请输入银行卡号',
                    'data': None
                })
            
            if wallet.balance < amount:
                return JsonResponse({
                    'code': 400,
                    'msg': '余额不足',
                    'data': None
                })
            
            # 暂时返回成功，实际项目中应该处理提现逻辑
            return JsonResponse({
                'code': 200,
                'msg': '提现申请提交成功，等待处理',
                'data': None
            })
        except json.JSONDecodeError:
            return JsonResponse({
                'code': 400,
                'msg': '无效的JSON数据',
                'data': None
            })
        except Exception as e:
            logger.error(f'提现失败: {str(e)}')
            return JsonResponse({
                'code': 500,
                'msg': f'提现失败: {str(e)}',
                'data': None
            })
    return JsonResponse({
        'code': 400,
        'msg': '请使用POST请求',
        'data': None
    })


@csrf_exempt
@api_login_required
def wallet_transactions(request):
    """钱包交易记录接口"""
    if request.method == 'GET':
        try:
            user = request.user
            transactions = Transaction.objects.filter(user=user).order_by('-created_at')
            
            transaction_list = []
            for trans in transactions:
                transaction_list.append({
                    'id': trans.id,
                    'amount': trans.amount,
                    'type': trans.transaction_type,
                    'status': trans.status,
                    'created_at': trans.created_at.strftime('%Y-%m-%d %H:%M:%S'),
                    'description': trans.description
                })
            
            return JsonResponse({
                'code': 200,
                'msg': '获取成功',
                'data': transaction_list
            })
        except Exception as e:
            logger.error(f'获取交易记录失败: {str(e)}')
            return JsonResponse({
                'code': 500,
                'msg': f'服务器错误: {str(e)}',
                'data': None
            })
    return JsonResponse({
        'code': 400,
        'msg': '请使用GET请求',
        'data': None
    })


@csrf_exempt
@api_login_required
def notification_list(request):
    """通知列表接口"""
    if request.method == 'GET':
        try:
            user = request.user
            notifications = Notification.objects.filter(user=user).order_by('-created_at')
            
            notification_list = []
            for notification in notifications:
                notification_list.append({
                    'id': notification.id,
                    'title': notification.title,
                    'content': notification.content,
                    'is_read': notification.is_read,
                    'created_at': notification.created_at.strftime('%Y-%m-%d %H:%M:%S'),
                    'type': notification.notification_type
                })
            
            return JsonResponse({
                'code': 200,
                'msg': '获取成功',
                'data': notification_list
            })
        except Exception as e:
            logger.error(f'获取通知列表失败: {str(e)}')
            return JsonResponse({
                'code': 500,
                'msg': f'服务器错误: {str(e)}',
                'data': None
            })
    return JsonResponse({
        'code': 400,
        'msg': '请使用GET请求',
        'data': None
    })


@csrf_exempt
@api_login_required
@require_http_methods(["POST"])
def notification_mark_read(request, notification_id):
    """标记通知为已读"""
    try:
        notification = Notification.objects.get(id=notification_id, user=request.user)
        notification.is_read = True
        notification.save()
        
        return JsonResponse({
            'code': 200,
            'msg': '标记成功',
            'data': None
        })
    except Notification.DoesNotExist:
        return JsonResponse({
            'code': 404,
            'msg': '通知不存在',
            'data': None
        })
    except Exception as e:
        logger.error(f'标记通知失败: {str(e)}')
        return JsonResponse({
            'code': 500,
            'msg': f'服务器错误: {str(e)}',
            'data': None
        })


@csrf_exempt
@api_login_required
def conversation_list(request):
    """会话列表接口"""
    if request.method == 'GET':
        try:
            user = request.user
            conversations = Conversation.objects.filter(participants=user).order_by('-updated_at')
            
            conversation_list = []
            for conversation in conversations:
                conversation_list.append({
                    'id': conversation.id,
                    'name': conversation.name,
                    'updated_at': conversation.updated_at.strftime('%Y-%m-%d %H:%M:%S'),
                    'unread_count': 0  # 暂时返回0
                })
            
            return JsonResponse({
                'code': 200,
                'msg': '获取成功',
                'data': conversation_list
            })
        except Exception as e:
            logger.error(f'获取会话列表失败: {str(e)}')
            return JsonResponse({
                'code': 500,
                'msg': f'服务器错误: {str(e)}',
                'data': None
            })
    return JsonResponse({
        'code': 400,
        'msg': '请使用GET请求',
        'data': None
    })


@csrf_exempt
@api_login_required
def message_list(request, conversation_id):
    """消息列表接口"""
    if request.method == 'GET':
        try:
            messages = Message.objects.filter(conversation_id=conversation_id).order_by('created_at')
            
            message_list = []
            for message in messages:
                message_list.append({
                    'id': message.id,
                    'content': message.content,
                    'sender_id': message.sender.id,
                    'created_at': message.created_at.strftime('%Y-%m-%d %H:%M:%S'),
                    'type': message.message_type
                })
            
            return JsonResponse({
                'code': 200,
                'msg': '获取成功',
                'data': message_list
            })
        except Exception as e:
            logger.error(f'获取消息列表失败: {str(e)}')
            return JsonResponse({
                'code': 500,
                'msg': f'服务器错误: {str(e)}',
                'data': None
            })
    return JsonResponse({
        'code': 400,
        'msg': '请使用GET请求',
        'data': None
    })


@csrf_exempt
def announcement_list(request):
    """公告列表接口"""
    if request.method == 'GET':
        try:
            announcements = Announcement.objects.all().order_by('-created_at')
            
            announcement_list = []
            for announcement in announcements:
                announcement_list.append({
                    'id': announcement.id,
                    'title': announcement.title,
                    'content': announcement.content,
                    'type': announcement.announcement_type,
                    'created_at': announcement.created_at.strftime('%Y-%m-%d %H:%M:%S')
                })
            
            return JsonResponse({
                'code': 200,
                'msg': '获取成功',
                'data': announcement_list
            })
        except Exception as e:
            logger.error(f'获取公告列表失败: {str(e)}')
            return JsonResponse({
                'code': 500,
                'msg': f'服务器错误: {str(e)}',
                'data': None
            })
    return JsonResponse({
        'code': 400,
        'msg': '请使用GET请求',
        'data': None
    })


@csrf_exempt
def announcement_by_type(request, announcement_type):
    """按类型获取公告接口"""
    if request.method == 'GET':
        try:
            announcements = Announcement.objects.filter(announcement_type=announcement_type).order_by('-created_at')
            
            announcement_list = []
            for announcement in announcements:
                announcement_list.append({
                    'id': announcement.id,
                    'title': announcement.title,
                    'content': announcement.content,
                    'created_at': announcement.created_at.strftime('%Y-%m-%d %H:%M:%S')
                })
            
            return JsonResponse({
                'code': 200,
                'msg': '获取成功',
                'data': announcement_list
            })
        except Exception as e:
            logger.error(f'获取公告失败: {str(e)}')
            return JsonResponse({
                'code': 500,
                'msg': f'服务器错误: {str(e)}',
                'data': None
            })
    return JsonResponse({
        'code': 400,
        'msg': '请使用GET请求',
        'data': None
    })


@csrf_exempt
@api_login_required
def user_feedback(request):
    """用户反馈接口"""
    if request.method == 'POST':
        try:
            data = json.loads(request.body)
            user = request.user
            
            content = data.get('content')
            contact = data.get('contact')
            
            if not content:
                return JsonResponse({
                    'code': 400,
                    'msg': '请填写反馈内容',
                    'data': None
                })
            
            UserFeedback.objects.create(
                user=user,
                content=content,
                contact=contact
            )
            
            return JsonResponse({
                'code': 200,
                'msg': '反馈提交成功',
                'data': None
            })
        except json.JSONDecodeError:
            return JsonResponse({
                'code': 400,
                'msg': '无效的JSON数据',
                'data': None
            })
        except Exception as e:
            logger.error(f'提交反馈失败: {str(e)}')
            return JsonResponse({
                'code': 500,
                'msg': f'提交失败: {str(e)}',
                'data': None
            })
    return JsonResponse({
        'code': 400,
        'msg': '请使用POST请求',
        'data': None
    })


@csrf_exempt
@api_login_required
def feedback_detail(request, feedback_id):
    """反馈详情接口"""
    if request.method == 'GET':
        try:
            feedback = UserFeedback.objects.get(id=feedback_id, user=request.user)
            
            return JsonResponse({
                'code': 200,
                'msg': '获取成功',
                'data': {
                    'id': feedback.id,
                    'content': feedback.content,
                    'contact': feedback.contact,
                    'status': feedback.status,
                    'created_at': feedback.created_at.strftime('%Y-%m-%d %H:%M:%S'),
                    'processed_at': feedback.processed_at.strftime('%Y-%m-%d %H:%M:%S') if feedback.processed_at else None,
                    'reply': feedback.reply
                }
            })
        except UserFeedback.DoesNotExist:
            return JsonResponse({
                'code': 404,
                'msg': '反馈不存在',
                'data': None
            })
        except Exception as e:
            logger.error(f'获取反馈详情失败: {str(e)}')
            return JsonResponse({
                'code': 500,
                'msg': f'服务器错误: {str(e)}',
                'data': None
            })
    return JsonResponse({
        'code': 400,
        'msg': '请使用GET请求',
        'data': None
    })


@csrf_exempt
def simple_login(request):
    """简单登录接口"""
    if request.method == 'POST':
        try:
            data = json.loads(request.body)
            username = data.get('username')
            password = data.get('password')
            
            # 暂时返回模拟数据
            return JsonResponse({
                'code': 200,
                'msg': '登录成功',
                'data': {
                    'user': {
                        'id': 1,
                        'username': username,
                        'nickname': '测试用户'
                    },
                    'token': 'test_token_123456'
                }
            })
        except json.JSONDecodeError:
            return JsonResponse({
                'code': 400,
                'msg': '无效的JSON数据',
                'data': None
            })
        except Exception as e:
            logger.error(f'登录失败: {str(e)}')
            return JsonResponse({
                'code': 500,
                'msg': f'登录失败: {str(e)}',
                'data': None
            })
    return JsonResponse({
        'code': 400,
        'msg': '请使用POST请求',
        'data': None
    })


@csrf_exempt
@api_login_required
def rider_settings(request):
    """骑手设置接口"""
    if request.method == 'GET':
        try:
            user = request.user
            settings, created = RiderSettings.objects.get_or_create(user=user)
            
            return JsonResponse({
                'code': 200,
                'msg': '获取成功',
                'data': {
                    'auto_grab': settings.auto_grab,
                    'max_distance': settings.max_distance,
                    'preferred_categories': settings.preferred_categories
                }
            })
        except Exception as e:
            logger.error(f'获取骑手设置失败: {str(e)}')
            return JsonResponse({
                'code': 500,
                'msg': f'服务器错误: {str(e)}',
                'data': None
            })
    elif request.method == 'POST':
        try:
            data = json.loads(request.body)
            user = request.user
            settings, created = RiderSettings.objects.get_or_create(user=user)
            
            settings.auto_grab = data.get('auto_grab', False)
            settings.max_distance = data.get('max_distance', 5)
            settings.preferred_categories = data.get('preferred_categories', [])
            settings.save()
            
            return JsonResponse({
                'code': 200,
                'msg': '设置保存成功',
                'data': None
            })
        except json.JSONDecodeError:
            return JsonResponse({
                'code': 400,
                'msg': '无效的JSON数据',
                'data': None
            })
        except Exception as e:
            logger.error(f'保存骑手设置失败: {str(e)}')
            return JsonResponse({
                'code': 500,
                'msg': f'保存失败: {str(e)}',
                'data': None
            })
    return JsonResponse({
        'code': 400,
        'msg': '请使用GET或POST请求',
        'data': None
    })


@csrf_exempt
@api_login_required
def auto_grab_order(request):
    """自动接单设置接口"""
    if request.method == 'POST':
        try:
            data = json.loads(request.body)
            user = request.user
            settings, created = RiderSettings.objects.get_or_create(user=user)
            
            settings.auto_grab = data.get('auto_grab', False)
            settings.save()
            
            return JsonResponse({
                'code': 200,
                'msg': '设置保存成功',
                'data': None
            })
        except json.JSONDecodeError:
            return JsonResponse({
                'code': 400,
                'msg': '无效的JSON数据',
                'data': None
            })
        except Exception as e:
            logger.error(f'保存自动接单设置失败: {str(e)}')
            return JsonResponse({
                'code': 500,
                'msg': f'保存失败: {str(e)}',
                'data': None
            })
    return JsonResponse({
        'code': 400,
        'msg': '请使用POST请求',
        'data': None
    })


@csrf_exempt
@api_login_required
def rider_grab_stats(request):
    """骑手接单统计接口"""
    if request.method == 'GET':
        try:
            user = request.user
            stats = RiderGrabRecord.objects.filter(rider=user)
            
            # 暂时返回模拟数据
            return JsonResponse({
                'code': 200,
                'msg': '获取成功',
                'data': {
                    'total_grabbed': stats.count(),
                    'success_rate': 0.95
                }
            })
        except Exception as e:
            logger.error(f'获取骑手接单统计失败: {str(e)}')
            return JsonResponse({
                'code': 500,
                'msg': f'服务器错误: {str(e)}',
                'data': None
            })
    return JsonResponse({
        'code': 400,
        'msg': '请使用GET请求',
        'data': None
    })


@csrf_exempt
def order_categories(request):
    """订单分类接口"""
    if request.method == 'GET':
        try:
            categories = OrderCategory.objects.all()
            
            category_list = []
            for category in categories:
                category_list.append({
                    'id': category.id,
                    'name': category.name,
                    'description': category.description,
                    'icon': category.icon
                })
            
            return JsonResponse({
                'code': 200,
                'msg': '获取成功',
                'data': category_list
            })
        except Exception as e:
            logger.error(f'获取订单分类失败: {str(e)}')
            return JsonResponse({
                'code': 500,
                'msg': f'服务器错误: {str(e)}',
                'data': None
            })
    return JsonResponse({
        'code': 400,
        'msg': '请使用GET请求',
        'data': None
    })


@csrf_exempt
@api_login_required
def create_order(request):
    """创建订单接口"""
    if request.method == 'POST':
        try:
            data = json.loads(request.body)
            user = request.user
            
            # 获取订单信息
            title = data.get('title')
            description = data.get('description')
            category_id = data.get('category_id')
            amount = data.get('amount')
            location = data.get('location')
            
            # 验证必要字段
            if not all([title, description, category_id, amount, location]):
                return JsonResponse({
                    'code': 400,
                    'msg': '请填写完整的订单信息',
                    'data': None
                })
            
            # 创建订单
            order = Order.objects.create(
                user=user,
                title=title,
                description=description,
                category_id=category_id,
                amount=amount,
                location=location,
                status='pending'
            )
            
            return JsonResponse({
                'code': 200,
                'msg': '订单创建成功',
                'data': {'order_id': order.id}
            })
        except json.JSONDecodeError:
            return JsonResponse({
                'code': 400,
                'msg': '无效的JSON数据',
                'data': None
            })
        except Exception as e:
            logger.error(f'创建订单失败: {str(e)}')
            return JsonResponse({
                'code': 500,
                'msg': f'创建失败: {str(e)}',
                'data': None
            })
    return JsonResponse({
        'code': 400,
        'msg': '请使用POST请求',
        'data': None
    })


@csrf_exempt
@api_login_required
def get_orders(request):
    """获取订单列表接口"""
    if request.method == 'GET':
        try:
            user = request.user
            orders = Order.objects.filter(user=user).order_by('-created_at')
            
            order_list = []
            for order in orders:
                order_list.append({
                    'id': order.id,
                    'title': order.title,
                    'description': order.description,
                    'amount': order.amount,
                    'status': order.status,
                    'created_at': order.created_at.strftime('%Y-%m-%d %H:%M:%S')
                })
            
            return JsonResponse({
                'code': 200,
                'msg': '获取成功',
                'data': order_list
            })
        except Exception as e:
            logger.error(f'获取订单列表失败: {str(e)}')
            return JsonResponse({
                'code': 500,
                'msg': f'服务器错误: {str(e)}',
                'data': None
            })
    return JsonResponse({
        'code': 400,
        'msg': '请使用GET请求',
        'data': None
    })


@csrf_exempt
@api_login_required
@require_http_methods(["POST"])
def accept_order(request, order_id):
    """接受订单接口"""
    try:
        order = Order.objects.get(id=order_id)
        
        if order.status != 'pending':
            return JsonResponse({
                'code': 400,
                'msg': '该订单已被处理',
                'data': None
            })
        
        order.status = 'accepted'
        order.rider = request.user
        order.save()
        
        return JsonResponse({
            'code': 200,
            'msg': '订单接受成功',
            'data': None
        })
    except Order.DoesNotExist:
        return JsonResponse({
            'code': 404,
            'msg': '订单不存在',
            'data': None
        })
    except Exception as e:
        logger.error(f'接受订单失败: {str(e)}')
        return JsonResponse({
            'code': 500,
            'msg': f'服务器错误: {str(e)}',
            'data': None
        })


@csrf_exempt
@api_login_required
@require_http_methods(["POST"])
def process_order(request, order_id):
    """处理订单接口"""
    try:
        order = Order.objects.get(id=order_id)
        
        if order.status != 'accepted':
            return JsonResponse({
                'code': 400,
                'msg': '订单状态错误',
                'data': None
            })
        
        order.status = 'processing'
        order.save()
        
        return JsonResponse({
            'code': 200,
            'msg': '订单开始处理',
            'data': None
        })
    except Order.DoesNotExist:
        return JsonResponse({
            'code': 404,
            'msg': '订单不存在',
            'data': None
        })
    except Exception as e:
        logger.error(f'处理订单失败: {str(e)}')
        return JsonResponse({
            'code': 500,
            'msg': f'服务器错误: {str(e)}',
            'data': None
        })


@csrf_exempt
@api_login_required
@require_http_methods(["POST"])
def complete_order(request, order_id):
    """完成订单接口"""
    try:
        order = Order.objects.get(id=order_id)
        
        if order.status != 'processing':
            return JsonResponse({
                'code': 400,
                'msg': '订单状态错误',
                'data': None
            })
        
        order.status = 'completed'
        order.completed_at = timezone.now()
        order.save()
        
        return JsonResponse({
            'code': 200,
            'msg': '订单完成成功',
            'data': None
        })
    except Order.DoesNotExist:
        return JsonResponse({
            'code': 404,
            'msg': '订单不存在',
            'data': None
        })
    except Exception as e:
        logger.error(f'完成订单失败: {str(e)}')
        return JsonResponse({
            'code': 500,
            'msg': f'服务器错误: {str(e)}',
            'data': None
        })


@csrf_exempt
@api_login_required
@require_http_methods(["POST"])
def cancel_order(request, order_id):
    """取消订单接口"""
    try:
        order = Order.objects.get(id=order_id)
        
        if order.status not in ['pending', 'accepted']:
            return JsonResponse({
                'code': 400,
                'msg': '订单状态错误，无法取消',
                'data': None
            })
        
        order.status = 'cancelled'
        order.cancelled_at = timezone.now()
        order.save()
        
        return JsonResponse({
            'code': 200,
            'msg': '订单取消成功',
            'data': None
        })
    except Order.DoesNotExist:
        return JsonResponse({
            'code': 404,
            'msg': '订单不存在',
            'data': None
        })
    except Exception as e:
        logger.error(f'取消订单失败: {str(e)}')
        return JsonResponse({
            'code': 500,
            'msg': f'服务器错误: {str(e)}',
            'data': None
        })


@csrf_exempt
@api_login_required
def create_second_hand_item(request):
    """创建二手物品接口"""
    if request.method == 'POST':
        try:
            data = json.loads(request.body)
            user = request.user
            
            # 获取物品信息
            title = data.get('title')
            description = data.get('description')
            price = data.get('price')
            images = data.get('images')
            category = data.get('category')
            
            # 验证必要字段
            if not all([title, description, price, images]):
                return JsonResponse({
                    'code': 400,
                    'msg': '请填写完整的物品信息',
                    'data': None
                })
            
            # 检查违禁词
            forbidden_words = check_forbidden_words(title + ' ' + description)
            if forbidden_words:
                return JsonResponse({
                    'code': 400,
                    'msg': f'标题或描述包含违禁词: {"、".join(forbidden_words)}',
                    'data': None
                })
            
            # 创建物品
            item = SecondHandItem.objects.create(
                user=user,
                title=title,
                description=description,
                price=price,
                images=images,
                category=category,
                status='pending'
            )
            
            return JsonResponse({
                'code': 200,
                'msg': '物品创建成功，等待审核',
                'data': {'item_id': item.id}
            })
        except json.JSONDecodeError:
            return JsonResponse({
                'code': 400,
                'msg': '无效的JSON数据',
                'data': None
            })
        except Exception as e:
            logger.error(f'创建二手物品失败: {str(e)}')
            return JsonResponse({
                'code': 500,
                'msg': f'创建失败: {str(e)}',
                'data': None
            })
    return JsonResponse({
        'code': 400,
        'msg': '请使用POST请求',
        'data': None
    })


@csrf_exempt
def get_second_hand_item_detail(request, item_id):
    """获取二手物品详情接口"""
    if request.method == 'GET':
        try:
            item = SecondHandItem.objects.get(id=item_id)
            
            return JsonResponse({
                'code': 200,
                'msg': '获取成功',
                'data': {
                    'id': item.id,
                    'title': item.title,
                    'description': item.description,
                    'price': item.price,
                    'images': item.images,
                    'category': item.category,
                    'status': item.status,
                    'created_at': item.created_at.strftime('%Y-%m-%d %H:%M:%S'),
                    'user_id': item.user.id,
                    'username': item.user.username
                }
            })
        except SecondHandItem.DoesNotExist:
            return JsonResponse({
                'code': 404,
                'msg': '物品不存在',
                'data': None
            })
        except Exception as e:
            logger.error(f'获取物品详情失败: {str(e)}')
            return JsonResponse({
                'code': 500,
                'msg': f'服务器错误: {str(e)}',
                'data': None
            })
    return JsonResponse({
        'code': 400,
        'msg': '请使用GET请求',
        'data': None
    })


@csrf_exempt
@api_login_required
def purchase_second_hand_item(request, item_id):
    """购买二手物品接口"""
    if request.method == 'POST':
        try:
            item = SecondHandItem.objects.get(id=item_id)
            user = request.user
            
            if item.status != 'approved':
                return JsonResponse({
                    'code': 400,
                    'msg': '物品尚未审核通过',
                    'data': None
                })
            
            if item.user == user:
                return JsonResponse({
                    'code': 400,
                    'msg': '不能购买自己的物品',
                    'data': None
                })
            
            # 暂时返回成功，实际项目中应该处理购买逻辑
            item.status = 'sold'
            item.buyer = user
            item.sold_at = timezone.now()
            item.save()
            
            return JsonResponse({
                'code': 200,
                'msg': '购买成功',
                'data': None
            })
        except SecondHandItem.DoesNotExist:
            return JsonResponse({
                'code': 404,
                'msg': '物品不存在',
                'data': None
            })
        except Exception as e:
            logger.error(f'购买物品失败: {str(e)}')
            return JsonResponse({
                'code': 500,
                'msg': f'购买失败: {str(e)}',
                'data': None
            })
    return JsonResponse({
        'code': 400,
        'msg': '请使用POST请求',
        'data': None
    })


@csrf_exempt
@api_login_required
def audit_second_hand_item(request, item_id):
    """审核二手物品接口"""
    # 检查管理员权限
    if not request.user.is_staff:
        return JsonResponse({
            'code': 403,
            'msg': '权限不足',
            'data': None
        }, status=403)
    
    if request.method == 'POST':
        try:
            item = SecondHandItem.objects.get(id=item_id)
            data = json.loads(request.body)
            status = data.get('status')
            
            if status not in ['approved', 'rejected']:
                return JsonResponse({
                    'code': 400,
                    'msg': '无效的审核状态',
                    'data': None
                })
            
            item.status = status
            item.save()
            
            return JsonResponse({
                'code': 200,
                'msg': '审核成功',
                'data': None
            })
        except SecondHandItem.DoesNotExist:
            return JsonResponse({
                'code': 404,
                'msg': '物品不存在',
                'data': None
            })
        except json.JSONDecodeError:
            return JsonResponse({
                'code': 400,
                'msg': '无效的JSON数据',
                'data': None
            })
        except Exception as e:
            logger.error(f'审核物品失败: {str(e)}')
            return JsonResponse({
                'code': 500,
                'msg': f'审核失败: {str(e)}',
                'data': None
            })
    return JsonResponse({
        'code': 400,
        'msg': '请使用POST请求',
        'data': None
    })


@csrf_exempt
@api_login_required
def get_my_second_hand_items(request):
    """获取我的二手物品接口"""
    if request.method == 'GET':
        try:
            user = request.user
            items = SecondHandItem.objects.filter(user=user).order_by('-created_at')
            
            item_list = []
            for item in items:
                item_list.append({
                    'id': item.id,
                    'title': item.title,
                    'price': item.price,
                    'status': item.status,
                    'created_at': item.created_at.strftime('%Y-%m-%d %H:%M:%S')
                })
            
            return JsonResponse({
                'code': 200,
                'msg': '获取成功',
                'data': item_list
            })
        except Exception as e:
            logger.error(f'获取我的物品失败: {str(e)}')
            return JsonResponse({
                'code': 500,
                'msg': f'服务器错误: {str(e)}',
                'data': None
            })
    return JsonResponse({
        'code': 400,
        'msg': '请使用GET请求',
        'data': None
    })


@csrf_exempt
@api_login_required
def get_second_hand_stats(request):
    """获取二手物品统计接口"""
    if request.method == 'GET':
        try:
            user = request.user
            items = SecondHandItem.objects.filter(user=user)
            
            return JsonResponse({
                'code': 200,
                'msg': '获取成功',
                'data': {
                    'total_items': items.count(),
                    'sold_items': items.filter(status='sold').count(),
                    'pending_items': items.filter(status='pending').count()
                }
            })
        except Exception as e:
            logger.error(f'获取物品统计失败: {str(e)}')
            return JsonResponse({
                'code': 500,
                'msg': f'服务器错误: {str(e)}',
                'data': None
            })
    return JsonResponse({
        'code': 400,
        'msg': '请使用GET请求',
        'data': None
    })


@csrf_exempt
@api_login_required
def get_my_purchased_items(request):
    """获取我购买的二手物品接口"""
    if request.method == 'GET':
        try:
            user = request.user
            items = SecondHandItem.objects.filter(buyer=user).order_by('-sold_at')
            
            item_list = []
            for item in items:
                item_list.append({
                    'id': item.id,
                    'title': item.title,
                    'price': item.price,
                    'sold_at': item.sold_at.strftime('%Y-%m-%d %H:%M:%S') if item.sold_at else None
                })
            
            return JsonResponse({
                'code': 200,
                'msg': '获取成功',
                'data': item_list
            })
        except Exception as e:
            logger.error(f'获取购买物品失败: {str(e)}')
            return JsonResponse({
                'code': 500,
                'msg': f'服务器错误: {str(e)}',
                'data': None
            })
    return JsonResponse({
        'code': 400,
        'msg': '请使用GET请求',
        'data': None
    })


# 用户资料详情接口
@csrf_exempt
@api_login_required
def user_profile_detail(request, user_id):
    """用户资料详情接口"""
    if request.method == 'GET':
        try:
            user = User.objects.get(id=user_id)
            profile, created = UserProfile.objects.get_or_create(user=user)
            
            # 权限检查：只有查看自己的信息或管理员可以查看
            current_user = request.user
            if current_user.id != user.id and not current_user.is_staff:
                return JsonResponse({
                    'code': 403,
                    'msg': '无权限查看其他用户信息',
                    'data': None
                }, status=403)
            
            return JsonResponse({
                'code': 200,
                'msg': '获取成功',
                'data': {
                    'id': user.id,
                    'username': user.username,
                    'real_name': profile.real_name,
                    'phone': profile.phone,
                    'student_id': profile.student_id,
                    'school': profile.school,
                    'college': profile.college,
                    'major': profile.major,
                    'avatar_url': profile.avatar_url,
                    'gender': profile.gender,
                    'is_verified': profile.is_verified
                }
            })
        except User.DoesNotExist:
            return JsonResponse({
                'code': 404,
                'msg': '用户不存在',
                'data': None
            })
        except Exception as e:
            logger.error(f'获取用户资料失败: {str(e)}')
            return JsonResponse({
                'code': 500,
                'msg': f'服务器错误: {str(e)}',
                'data': None
            })
    return JsonResponse({
        'code': 400,
        'msg': '请使用GET请求',
        'data': None
    })
