# backend/api/urls.py
from django.urls import path
from . import views
# from . import payment_views

urlpatterns = [
    # 用户管理
    path('user/logout/', views.user_logout, name='user_logout'),
    path('user/login-log/', views.user_login_log, name='user_login_log'),
    path('user/list/', views.get_user_list, name='get_user_list'),

    # 文件上传
    path('upload/', views.upload_avatar, name='upload_avatar'),

    #订单统计
    path('order-stats/', views.order_stats, name='order_stats'),
    path('rider-order-stats/', views.rider_order_stats, name='rider_order_stats'),
    path('detailed-order-stats/', views.detailed_order_stats, name='detailed_order_stats'),

    # 基础认证功能
    path('login/', views.login, name='api_login'),
    path('user-info/', views.get_user_info, name='get_user_info'),
    path('user/<int:user_id>/', views.user_profile_detail, name='user_profile'),
    path('auth/real-name/', views.submit_real_name_auth, name='submit_real_name_auth'),
    path('auth/bind-phone/', views.bind_phone, name='bind_phone'),

    #更新个人资料
    path('user/update/', views.update_user_info, name='update_user_info'),

    #图片上传相关接口
    path('upload/image/', views.upload_image, name='upload_image'),
    path('delete/image/', views.delete_image, name='delete_image'),

    #黑名单功能
    path('blacklist/', views.blacklist_users, name='blacklist_users'),

    # 审核功能
    path('audit/', views.audit_applications, name='audit_applications'),
    path('audit/<int:application_id>/approve/', views.approve_application, name='approve_application'),
    path('audit/<int:application_id>/reject/', views.reject_application, name='reject_application'),

    path('audit/applications/', views.audit_applications, name='audit_applications'),
    path('audit/<int:application_id>/detail/', views.audit_application_detail, name='audit_application_detail'),

    # 钱包功能
    path('wallet/', views.wallet_info, name='wallet_info'),
    path('wallet/withdraw/', views.wallet_withdraw, name='wallet_withdraw'),
    path('wallet/transactions/', views.wallet_transactions, name='wallet_transactions'),

    # 通知功能
    path('notifications/', views.notification_list, name='notification_list'),
    path('notifications/<int:notification_id>/read/', views.notification_mark_read, name='notification_mark_read'),

    # 消息功能
    path('conversations/', views.conversation_list, name='conversation_list'),
    path('conversations/<int:conversation_id>/messages/', views.message_list, name='message_list'),

    # 公告功能
    path('announcements/', views.announcement_list, name='announcement_list'),
    path('announcements/<str:announcement_type>/', views.announcement_by_type, name='announcement_by_type'),

    # 用户反馈功能
    path('feedback/', views.user_feedback, name='user_feedback'),
    path('feedback/<int:feedback_id>/', views.feedback_detail, name='feedback_detail'),
    path('simple_login/', views.simple_login, name='simple_login'),
    path('rider/settings/', views.rider_settings, name='rider_settings'),
    path('rider/auto-grab/', views.auto_grab_order, name='auto_grab_order'),
    path('rider/stats/', views.rider_grab_stats, name='rider_grab_stats'),
    path('order-categories/', views.order_categories, name='order_categories'),
    
    # 订单相关接口
    path('orders/', views.create_order, name='create_order'),
    path('orders/', views.get_orders, name='get_orders'),
    path('orders/<int:order_id>/accept/', views.accept_order, name='accept_order'),
    path('orders/<int:order_id>/process/', views.process_order, name='process_order'),
    path('orders/<int:order_id>/complete/', views.complete_order, name='complete_order'),
    path('orders/<int:order_id>/cancel/', views.cancel_order, name='cancel_order'),

    # 支付相关（暂时注释）
    # path('payment/notify/', payment_views.payment_notify, name='payment_notify'),
    
    # 身份证认证和人脸识别相关路由 - 暂时隐藏，后续启用
    # path('auth/id-card/', views.submit_id_card_info, name='submit_id_card_info'),
    # path('auth/face-recognition/', views.submit_face_recognition, name='submit_face_recognition'),
    # path('auth/audit-real-name/', views.audit_real_name_application, name='audit_real_name_application'),
    # path('auth/real-name-status/', views.get_real_name_status, name='get_real_name_status'),
    
    # 二手物品相关
    path('second-hand-items/', views.create_second_hand_item, name='create_second_hand_item'),
    path('second-hand-items/<int:item_id>/', views.get_second_hand_item_detail, name='get_second_hand_item_detail'),
    path('second-hand-items/<int:item_id>/purchase/', views.purchase_second_hand_item, name='purchase_second_hand_item'),
    path('second-hand-items/<int:item_id>/audit/', views.audit_second_hand_item, name='audit_second_hand_item'),
    path('second-hand-items/my/', views.get_my_second_hand_items, name='get_my_second_hand_items'),
    path('second-hand-stats/', views.get_second_hand_stats, name='get_second_hand_stats'),
    path('second-hand/my-purchases/', views.get_my_purchased_items, name='get_my_purchased_items'),
    
    # 学校信息管理
    path('schools/', views.school_management, name='school_management'),
    path('schools/<int:school_id>/', views.school_detail, name='school_detail'),
    path('schools/<int:school_id>/colleges/', views.college_management, name='college_management'),
    path('colleges/<int:college_id>/', views.college_detail, name='college_detail'),
    path('colleges/<int:college_id>/majors/', views.major_management, name='major_management'),
    path('majors/<int:major_id>/', views.major_detail, name='major_detail'),
    
    # 前端获取学校数据
    path('schools/frontend/', views.get_schools_for_frontend, name='get_schools_for_frontend'),
]