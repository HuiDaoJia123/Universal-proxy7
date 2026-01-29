#!/usr/bin/env python3
# -*- coding: utf-8 -*-

import http.client
import json
import time

# 测试登录API
def test_login():
    print("\n=== 测试登录API ===")
    
    conn = http.client.HTTPConnection("127.0.0.1", 8000)
    
    # 准备请求数据
    payload = {
        "login_type": "wechat",
        "dev_phone": "13800138000"
    }
    
    # 将数据转换为JSON字符串
    payload_json = json.dumps(payload)
    
    # 设置请求头
    headers = {
        "Content-Type": "application/json",
        "Content-Length": str(len(payload_json))
    }
    
    try:
        # 发送POST请求
        conn.request("POST", "/api/login/", payload_json, headers)
        
        # 获取响应
        response = conn.getresponse()
        
        # 打印响应信息
        print(f"响应状态码: {response.status}")
        print(f"响应原因: {response.reason}")
        
        # 读取响应内容
        response_data = response.read().decode("utf-8")
        print(f"响应内容: {response_data}")
        
        # 关闭连接
        conn.close()
        
        return response.status
    except Exception as e:
        print(f"测试登录API时发生错误: {str(e)}")
        conn.close()
        return None

# 测试订单统计API
def test_order_stats():
    print("\n=== 测试订单统计API ===")
    
    conn = http.client.HTTPConnection("127.0.0.1", 8000)
    
    try:
        # 发送GET请求
        conn.request("GET", "/api/order-stats/")
        
        # 获取响应
        response = conn.getresponse()
        
        # 打印响应信息
        print(f"响应状态码: {response.status}")
        print(f"响应原因: {response.reason}")
        
        # 读取响应内容
        response_data = response.read().decode("utf-8")
        print(f"响应内容: {response_data}")
        
        # 关闭连接
        conn.close()
        
        return response.status
    except Exception as e:
        print(f"测试订单统计API时发生错误: {str(e)}")
        conn.close()
        return None

# 主测试函数
def main():
    print("开始测试API...")
    
    # 1. 测试登录API
    login_status = test_login()
    print(f"登录API测试结果: {login_status}")
    
    # 2. 测试订单统计API
    order_stats_status = test_order_stats()
    print(f"订单统计API测试结果: {order_stats_status}")
    
    print("\nAPI测试完成！")

if __name__ == '__main__':
    main()
