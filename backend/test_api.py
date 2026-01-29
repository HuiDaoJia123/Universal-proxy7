#!/usr/bin/env python3
# -*- coding: utf-8 -*-

import requests
import json
import time

# API基础URL
BASE_URL = 'http://127.0.0.1:8000/api/'

# 测试登录API
def test_login():
    print("\n=== 测试登录API ===")
    url = BASE_URL + 'login/'
    
    # 开发环境模拟登录数据
    data = {
        'login_type': 'wechat',
        'dev_phone': '13800138000'  # 开发环境测试手机号
    }
    
    try:
        response = requests.post(url, json=data, verify=False, allow_redirects=False)
        print(f"请求URL: {url}")
        print(f"请求数据: {json.dumps(data, ensure_ascii=False)}")
        print(f"响应状态码: {response.status_code}")
        print(f"响应内容: {json.dumps(response.json(), ensure_ascii=False)}")
        
        if response.status_code == 200:
            return response.json().get('data', {}).get('token')
        else:
            print("登录失败")
            return None
    except Exception as e:
        print(f"测试登录API时发生错误: {str(e)}")
        return None

# 测试获取用户信息API
def test_get_user_info(token):
    print("\n=== 测试获取用户信息API ===")
    url = BASE_URL + 'user-info/'
    
    headers = {
        'Authorization': f'Token {token}'
    }
    
    try:
        response = requests.get(url, headers=headers, verify=False, allow_redirects=False)
        print(f"请求URL: {url}")
        print(f"请求头: {headers}")
        print(f"响应状态码: {response.status_code}")
        print(f"响应内容: {json.dumps(response.json(), ensure_ascii=False)}")
        
        return response.status_code == 200
    except Exception as e:
        print(f"测试获取用户信息API时发生错误: {str(e)}")
        return False

# 测试订单统计API
def test_order_stats():
    print("\n=== 测试订单统计API ===")
    url = BASE_URL + 'order-stats/'
    
    try:
        response = requests.get(url, verify=False, allow_redirects=False)
        print(f"请求URL: {url}")
        print(f"响应状态码: {response.status_code}")
        print(f"响应内容: {json.dumps(response.json(), ensure_ascii=False)}")
        
        return response.status_code == 200
    except Exception as e:
        print(f"测试订单统计API时发生错误: {str(e)}")
        return False

# 测试图片上传API
def test_upload_image(token):
    print("\n=== 测试图片上传API ===")
    url = BASE_URL + 'upload/image/'
    
    headers = {
        'Authorization': f'Token {token}'
    }
    
    # 创建一个简单的文本文件作为测试图片
    with open('test_image.txt', 'w') as f:
        f.write('This is a test image file')
    
    files = {
        'image': open('test_image.txt', 'rb')
    }
    
    try:
        response = requests.post(url, headers=headers, files=files, verify=False, allow_redirects=False)
        print(f"请求URL: {url}")
        print(f"响应状态码: {response.status_code}")
        print(f"响应内容: {json.dumps(response.json(), ensure_ascii=False)}")
        
        return response.status_code == 200
    except Exception as e:
        print(f"测试图片上传API时发生错误: {str(e)}")
        return False
    finally:
        # 清理测试文件
        import os
        if os.path.exists('test_image.txt'):
            os.remove('test_image.txt')

# 主测试函数
def main():
    print("开始测试API...")
    
    # 1. 测试登录API
    token = test_login()
    
    if token:
        # 2. 测试获取用户信息API
        test_get_user_info(token)
        
        # 3. 测试图片上传API
        test_upload_image(token)
    
    # 4. 测试公开的订单统计API
    test_order_stats()
    
    print("\nAPI测试完成！")

if __name__ == '__main__':
    main()
