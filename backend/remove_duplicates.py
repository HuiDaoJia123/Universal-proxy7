#!/usr/bin/env python3
# -*- coding: utf-8 -*-

import os

# 文件路径
file_path = r'e:\临时工作区7.0\.git\Universal-proxy7\backend\api\views.py'

# 读取文件内容
with open(file_path, 'r', encoding='utf-8') as f:
    content = f.read()

# 移除第二个 audit_applications 函数
audit_apps_pattern = 'def audit_applications(request):'
audit_apps_count = 0
result = []
lines = content.split('\n')
skip = False  # 初始化skip变量

for line in lines:
    if audit_apps_pattern in line:
        audit_apps_count += 1
        if audit_apps_count == 2:
            # 跳过第二个函数的所有行，直到找到下一个函数定义
            skip = True
            result.append(line)  # 先添加函数定义行，后面再移除
            continue
    
    if skip:
        # 检查是否到达下一个函数定义
        if line.strip().startswith('def '):
            skip = False
            # 移除之前添加的函数定义行
            result.pop()
        continue
    
    result.append(line)

# 移除第一个 upload_image 函数
upload_image_pattern = 'def upload_image(request):'
upload_image_count = 0
skip = False
final_result = []

for line in result:
    if upload_image_pattern in line:
        upload_image_count += 1
        if upload_image_count == 1:
            # 跳过第一个函数的所有行，直到找到下一个函数定义
            skip = True
            continue
    
    if skip:
        # 检查是否到达下一个函数定义
        if line.strip().startswith('def '):
            skip = False
        continue
    
    final_result.append(line)

# 移除第一个 update_user_info 函数
update_user_info_pattern = 'def update_user_info(request, user_id=None):'
update_user_info_count = 0
skip = False
ultimate_result = []

for line in final_result:
    if update_user_info_pattern in line:
        update_user_info_count += 1
        if update_user_info_count == 1:
            # 跳过第一个函数的所有行，直到找到下一个函数定义
            skip = True
            continue
    
    if skip:
        # 检查是否到达下一个函数定义
        if line.strip().startswith('def '):
            skip = False
        continue
    
    ultimate_result.append(line)

# 写回文件
with open(file_path, 'w', encoding='utf-8') as f:
    f.write('\n'.join(ultimate_result))

print('成功移除重复函数！')
