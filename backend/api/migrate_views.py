#!/usr/bin/env python3
# -*- coding: utf-8 -*-

import os
import re

# 文件路径
views_file = r'e:\临时工作区7.0\.git\Universal-proxy7\backend\api\views.py'
api_dir = r'e:\临时工作区7.0\.git\Universal-proxy7\backend\api'

# 模块映射：函数名 -> 模块名
module_mapping = {
    # 认证模块
    'login': 'auth',
    'simple_login': 'auth',
    'user_logout': 'auth',
    'user_login_log': 'auth',
    'bind_phone': 'auth',
    
    # 用户模块
    'get_user_info': 'user',
    'update_user_info': 'user',
    'user_profile_detail': 'user',
    'submit_real_name_auth': 'user',
    'get_user_list': 'user',
    
    # 上传模块
    'upload_image': 'upload',
    'delete_image': 'upload',
    'upload_avatar': 'upload',
    
    # 审核模块
    'audit_applications': 'audit',
    'approve_application': 'audit',
    'reject_application': 'audit',
    'audit_application_detail': 'audit',
    
    # 黑名单模块
    'blacklist_users': 'blacklist',
    'remove_from_blacklist': 'blacklist',
    
    # 骑手模块
    'rider_settings': 'rider',
    'order_categories': 'rider',
    'auto_grab_order': 'rider',
    'rider_grab_stats': 'rider',
    'rider_order_stats': 'rider',
    'apply_rider': 'rider',
    
    # 钱包模块
    'wallet_info': 'wallet',
    'wallet_withdraw': 'wallet',
    'wallet_transactions': 'wallet',
    'update_credit_score': 'wallet',
    
    # 通知模块
    'notification_list': 'notification',
    'notification_mark_read': 'notification',
    'conversation_list': 'notification',
    'message_list': 'notification',
    'send_message': 'notification',
    
    # 公告模块
    'announcement_list': 'announcement',
    'announcement_by_type': 'announcement',
    
    # 反馈模块
    'user_feedback': 'feedback',
    'feedback_detail': 'feedback',
    
    # 统计模块
    'system_stats': 'stats',
    'order_stats': 'stats',
    'detailed_order_stats': 'stats',
    'check_user_status': 'stats',
}

# 读取原始views.py文件
with open(views_file, 'r', encoding='utf-8') as f:
    content = f.read()

# 提取所有导入语句
import_pattern = re.compile(r'^from .*|^import .*', re.MULTILINE)
imports = import_pattern.findall(content)

# 提取所有函数定义和它们的代码
function_pattern = re.compile(r'(def \w+\([^)]*\):[\s\S]*?)(?=^def |$)', re.MULTILINE)
functions = function_pattern.findall(content)

# 创建模块目录和文件
module_functions = {}

for func_code in functions:
    # 提取函数名
    func_name_match = re.match(r'def (\w+)\(', func_code)
    if func_name_match:
        func_name = func_name_match.group(1)
        
        # 确定模块
        module = module_mapping.get(func_name, 'default')
        
        # 添加到模块函数列表
        if module not in module_functions:
            module_functions[module] = []
        module_functions[module].append(func_code)

# 为每个模块创建views.py文件
for module, funcs in module_functions.items():
    if module == 'default':
        continue
    
    module_dir = os.path.join(api_dir, module)
    module_views_file = os.path.join(module_dir, 'views.py')
    
    # 创建模块views.py文件
    with open(module_views_file, 'w', encoding='utf-8') as f:
        # 写入导入语句
        for imp in imports:
            f.write(imp + '\n')
        f.write('\n\n')
        
        # 写入函数代码
        for func in funcs:
            f.write(func + '\n\n')

# 创建新的views.py文件，导入并重新导出所有函数
new_views_content = ''

# 写入导入语句
for imp in imports:
    new_views_content += imp + '\n'
new_views_content += '\n\n'

# 写入模块导入和函数重新导出
for module, funcs in module_functions.items():
    if module == 'default':
        # 对于默认模块，直接写入函数
        for func in funcs:
            new_views_content += func + '\n\n'
    else:
        # 对于其他模块，导入并重新导出
        module_import = f'from .{module}.views import ('
        func_names = []
        
        for func in funcs:
            func_name_match = re.match(r'def (\w+)\(', func)
            if func_name_match:
                func_names.append(func_name_match.group(1))
        
        module_import += ', '.join(func_names) + ')'
        new_views_content += module_import + '\n'

# 写回新的views.py文件
with open(views_file, 'w', encoding='utf-8') as f:
    f.write(new_views_content)

print('模块化迁移完成！')
