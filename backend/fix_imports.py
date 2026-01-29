#!/usr/bin/env python3
# -*- coding: utf-8 -*-

import os
import re

# 定义完整的模型导入语句
complete_import = '''from .models import (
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
    Order
)'''

# 定义需要修复的文件列表
api_dir = r'e:\临时工作区7.0\.git\Universal-proxy7\backend\api'

# 需要修复的文件
files_to_fix = [
    os.path.join(api_dir, 'views.py'),
    os.path.join(api_dir, 'auth', 'views.py'),
    os.path.join(api_dir, 'user', 'views.py'),
    os.path.join(api_dir, 'upload', 'views.py'),
    os.path.join(api_dir, 'audit', 'views.py'),
    os.path.join(api_dir, 'blacklist', 'views.py'),
    os.path.join(api_dir, 'rider', 'views.py'),
    os.path.join(api_dir, 'wallet', 'views.py'),
    os.path.join(api_dir, 'notification', 'views.py'),
    os.path.join(api_dir, 'announcement', 'views.py'),
    os.path.join(api_dir, 'feedback', 'views.py'),
    os.path.join(api_dir, 'stats', 'views.py'),
]

# 修复每个文件
for file_path in files_to_fix:
    if os.path.exists(file_path):
        # 读取文件内容
        with open(file_path, 'r', encoding='utf-8') as f:
            content = f.read()
        
        # 修复导入语句
        # 找到不完整的导入语句并替换为完整版本
        fixed_content = re.sub(r'from \.models import \(.*?import json', f'{complete_import}\nimport json', content, flags=re.DOTALL)
        
        # 写回修复后的内容
        with open(file_path, 'w', encoding='utf-8') as f:
            f.write(fixed_content)
        
        print(f'已修复文件: {file_path}')

print('所有文件修复完成！')
