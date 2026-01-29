# Universal-proxy 项目编码规范

## 1. 概述

本编码规范旨在确保Universal-proxy项目的代码风格统一、可读性强、易于维护。所有开发人员在参与项目开发时，应严格遵守本规范。

## 2. 代码风格

### 2.1 Python代码规范

项目Python代码严格遵循[PEP 8](https://www.python.org/dev/peps/pep-0008/)规范。

#### 2.1.1 缩进与换行

- 使用4个空格进行缩进（不要使用Tab）
- 每行长度不超过79个字符
- 函数定义、类定义等之间空两行
- 同一函数内的逻辑块之间空一行

#### 2.1.2 命名规则

- **变量名**：使用小写字母和下划线组合（snake_case）
  ```python
  # 推荐
  user_name = "testuser"
  
  # 不推荐
  userName = "testuser"
  UserName = "testuser"
  ```

- **函数名**：使用小写字母和下划线组合（snake_case）
  ```python
  # 推荐
  def get_user_info(request):
      pass
  
  # 不推荐
  def GetUserInfo(request):
      pass
  ```

- **类名**：使用驼峰命名法（CamelCase）
  ```python
  # 推荐
  class UserProfile(models.Model):
      pass
  
  # 不推荐
  class user_profile(models.Model):
      pass
  ```

- **常量**：使用大写字母和下划线组合
  ```python
  # 推荐
  MAX_AGE = 100
  
  # 不推荐
  max_age = 100
  ```

#### 2.1.3 注释

- 模块注释：每个Python文件顶部应有模块说明
  ```python
  """
  用户相关API视图
  包含用户信息、用户管理等功能
  """
  ```

- 函数注释：使用文档字符串说明函数功能、参数、返回值
  ```python
  def update_user_info(request):
      """
      更新用户信息
      
      Args:
          request: HTTP请求对象
          
      Returns:
          JsonResponse: 包含更新结果的JSON响应
      """
      pass
  ```

- 行注释：对复杂逻辑进行注释，放在代码行的右侧
  ```python
  # 计算用户信用分（权重：订单完成率80%，投诉率20%）
  credit_score = (order_completion_rate * 0.8) + (1 - complaint_rate) * 0.2
  ```

### 2.2 JavaScript/HTML/CSS代码规范

前端代码遵循[Airbnb JavaScript Style Guide](https://github.com/airbnb/javascript)规范。

## 3. Django项目结构

### 3.1 应用结构

```
api/
├── __init__.py
├── admin.py
├── apps.py
├── models.py
├── urls.py
├── views.py
├── decorators.py
├── serializers.py
├── tests.py
├── auth/
│   ├── __init__.py
│   └── views.py
├── user/
│   ├── __init__.py
│   └── views.py
├── wallet/
│   ├── __init__.py
│   └── views.py
└── ...
```

- 按功能模块划分应用结构
- 每个模块包含独立的views.py文件
- 主views.py文件通过导入子模块的方式暴露API接口

### 3.2 模型设计

- 模型名使用单数形式
- 外键字段名使用相关模型名的小写形式
- 使用verbose_name参数为字段添加友好名称

```python
class UserProfile(models.Model):
    user = models.OneToOneField(User, on_delete=models.CASCADE, verbose_name="关联用户")
    real_name = models.CharField(max_length=100, verbose_name="真实姓名")
    phone = models.CharField(max_length=20, verbose_name="手机号码")
    
    class Meta:
        verbose_name = "用户资料"
        verbose_name_plural = "用户资料"
```

### 3.3 API视图设计

- 使用函数视图（FBV），并添加适当的装饰器
- 视图函数名应清晰反映其功能
- 所有API返回统一格式的JSON响应

```python
@require_http_methods(['POST'])
@api_login_required
def update_user_info(request):
    """更新用户信息"""
    try:
        # 业务逻辑
        return JsonResponse({
            'code': 200,
            'msg': '保存成功',
            'data': {}
        })
    except Exception as e:
        return JsonResponse({
            'code': 500,
            'msg': str(e),
            'data': {}
        })
```

## 4. 导入规范

- 导入顺序：标准库 → 第三方库 → Django内部库 → 项目内部模块
- 同一类别的导入按字母顺序排列
- 使用绝对导入或相对导入（推荐相对导入）

```python
# 标准库
import json
import time
import logging

# 第三方库
import requests

# Django内部库
from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from django.contrib.auth.models import User

# 项目内部模块
from .models import UserProfile
from .decorators import api_login_required
```

- 避免使用通配符导入

```python
# 推荐
from .models import UserProfile, BlacklistRecord

# 不推荐
from .models import *
```

## 5. 认证与授权

- 统一使用Django REST Framework（DRF）的Token认证
- 所有API接口（除登录、注册等特殊接口外）必须添加`@api_login_required`装饰器
- 敏感操作需额外进行权限验证

```python
@require_http_methods(['POST'])
@api_login_required
def wallet_withdraw(request):
    """钱包提现（需要认证）"""
    pass
```

## 6. 错误处理

- 所有API返回统一格式的错误响应
- 明确区分不同类型的错误（400、401、403、500等）
- 记录详细的错误日志

```python
try:
    # 业务逻辑
    pass
except JsonDecodeError:
    return JsonResponse({
        'code': 400,
        'msg': '请求数据格式错误',
        'data': {}
    })
except Exception as e:
    logging.error(f"提现失败: {str(e)}")
    return JsonResponse({
        'code': 500,
        'msg': '服务器内部错误',
        'data': {}
    })
```

## 7. 数据库操作

- 使用Django ORM进行数据库操作，避免直接使用SQL
- 复杂查询使用Q对象和F表达式
- 事务操作使用`@transaction.atomic`装饰器

```python
@transaction.atomic
def create_order(request):
    """创建订单（事务操作）"""
    # 创建订单
    order = Order.objects.create(user=request.user, total_amount=100)
    
    # 扣减库存
    product = Product.objects.select_for_update().get(id=request.data['product_id'])
    if product.stock < request.data['quantity']:
        raise InsufficientStockError("库存不足")
    product.stock -= request.data['quantity']
    product.save()
    
    return JsonResponse({
        'code': 200,
        'msg': '订单创建成功',
        'data': {'order_id': order.id}
    })
```

## 8. 测试规范

- 使用Django的TestCase框架编写单元测试
- 测试用例应覆盖核心业务逻辑
- 测试数据使用 fixtures 或测试类的setUp方法创建

```python
class UpdateUserInfoTest(TestCase):
    def setUp(self):
        # 创建测试用户
        self.user = User.objects.create_user(username='testuser', password='testpassword')
        self.profile = UserProfile.objects.create(user=self.user, real_name='Test User')
        self.token = Token.objects.create(user=self.user)
        self.client = Client()
        self.url = '/api/user/update/'

    def test_post_method_with_token(self):
        """测试使用POST方法和有效的token更新用户信息"""
        headers = {'Authorization': f'Bearer {self.token.key}'}
        data = {'real_name': 'Updated Name'}
        response = self.client.post(self.url, json.dumps(data), content_type='application/json', **headers)
        
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json()['code'], 200)
```

## 9. 性能优化

- 使用select_related和prefetch_related减少数据库查询
- 避免在循环中进行数据库操作
- 使用缓存减少重复计算

```python
# 推荐：使用prefetch_related减少N+1查询问题
orders = Order.objects.filter(user=request.user).prefetch_related('orderitem_set__product')

# 不推荐：在循环中查询数据库
orders = Order.objects.filter(user=request.user)
for order in orders:
    items = order.orderitem_set.all()  # 每次循环都会执行一次SQL查询
    for item in items:
        product = item.product  # 每次循环都会执行一次SQL查询
```

## 10. 代码审查

- 每次提交代码前进行自我审查
- 代码审查要点：
  - 是否遵循编码规范
  - 是否存在冗余代码
  - 是否存在安全隐患
  - 是否有适当的测试覆盖
- 审查通过后才能合并到主分支

## 11. 版本控制

- 使用Git进行版本控制
- 提交信息格式：`[类型] 描述`
  ```
  [FEAT] 添加用户注册功能
  [FIX] 修复登录认证问题
  [REFACTOR] 重构用户信息模块
  [DOCS] 更新API文档
  [TEST] 添加单元测试
  ```
- 功能开发使用分支进行，完成后合并到主分支

## 12. 总结

本编码规范旨在提高项目代码的质量和可维护性。所有开发人员应严格遵守，并在实践中不断完善和改进规范。
