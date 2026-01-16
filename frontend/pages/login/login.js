// pages/login/login.js
const app = getApp();
const api = require('../../utils/api');
     
Page({
  data: {
    loading: false,
    loginSuccess: false,
    isDev: true,
    showAccountLogin: false,
    account: '',
    password: '',
    showPassword: false,
    isAgreed: true,
    accountFocus: false,
    passwordFocus: false
  },
     
  onLoad: function (options) {
    this.checkDevEnvironment();
  },
  
  onShow: function() {
    // 每次显示页面时重置状态
    this.setData({
      loading: false,
      loginSuccess: false
    });
  },
  
  // 检查开发环境
  checkDevEnvironment() {
    try {
      const systemInfo = wx.getSystemInfoSync();
      this.setData({ 
        isDev: systemInfo.platform === 'devtools' 
      });
      console.log('当前环境:', this.data.isDev ? '开发工具' : '真机');
    } catch (error) {
      console.error('获取系统信息失败:', error);
      this.setData({ isDev: false });
    }
  },
  
  // 计算是否可以登录
  computedCanLogin() {
    const canLogin = this.data.account && 
                     this.data.password && 
                     this.data.isAgreed &&
                     !this.data.loading;
    this.setData({ canLogin });
  },
  
  // 切换账号登录表单
  toggleAccountLogin() {
    if (this.data.loading) return;
    
    this.setData({
      showAccountLogin: !this.data.showAccountLogin,
      account: '',
      password: '',
      canLogin: false
    });
  },
  
  // 账号输入
  onAccountInput(e) {
    const account = e.detail.value.trim();
    this.setData({ account });
    this.computedCanLogin();
  },
  
  onAccountFocus() {
    this.setData({ accountFocus: true });
  },
  
  onAccountBlur() {
    this.setData({ accountFocus: false });
  },
  
  // 密码输入
  onPasswordInput(e) {
    const password = e.detail.value;
    this.setData({ password });
    this.computedCanLogin();
  },
  
  onPasswordFocus() {
    this.setData({ passwordFocus: true });
  },
  
  onPasswordBlur() {
    this.setData({ passwordFocus: false });
  },
  
  // 清空输入
  clearAccount() {
    this.setData({ account: '' });
    this.computedCanLogin();
  },
  
  clearPassword() {
    this.setData({ password: '' });
    this.computedCanLogin();
  },
  
  // 切换密码显示
  togglePassword() {
    this.setData({
      showPassword: !this.data.showPassword
    });
  },
  
  // 切换协议勾选
  toggleAgreement() {
    this.setData({
      isAgreed: !this.data.isAgreed
    });
    this.computedCanLogin();
  },
  
  // 微信一键登录 - 获取手机号
  onGetPhoneNumber(e) {
    console.log('获取手机号事件:', e);
        
    if (this.data.loading || this.data.loginSuccess) {
      console.log('正在登录中，忽略重复请求');
      return;
    }
        
    // 开发工具环境模拟登录
    if (this.data.isDev) {
      console.log('开发工具环境，使用模拟登录');
      this.devModeLogin();
      return;
    }
        
    // 检查授权状态
    if (e.detail.errMsg !== 'getPhoneNumber:ok') {
      wx.showToast({
        title: '需要授权手机号才能继续',
        icon: 'none',
        duration: 2000
      });
      return;
    }
        
    const phoneCode = e.detail.code;
    console.log('手机号授权码:', phoneCode);
        
    if (!phoneCode) {
      wx.showModal({
        title: '授权失败',
        content: '未能获取手机号授权，请重试',
        showCancel: false
      });
      return;
    }
        
    this.setData({ loading: true });
    this.showLoading('登录中...');
        
    // 步骤1: 获取微信登录code
    wx.login({
      success: (res) => {
        if (res.code) {
          console.log('获取微信登录code成功:', res.code);
          this.getUserProfile(res.code, phoneCode);
        } else {
          console.error('获取微信登录code失败:', res.errMsg);
          this.showLoginError('获取登录凭证失败');
        }
      },
      fail: (err) => {
        console.error('wx.login失败:', err);
        this.showLoginError('微信登录失败');
      }
    });
  },
  
  // 开发环境模拟登录
  devModeLogin() {
    this.setData({ loading: true });
    this.showLoading('登录中...');
        
    wx.login({
      success: (res) => {
        if (res.code) {
          const mockPhone = '138' + Math.floor(Math.random() * 89999999 + 10000000).toString();
          console.log('开发环境模拟手机号:', mockPhone);
          
          // 模拟用户信息
          const mockUserInfo = {
            nickName: '开发测试用户',
            avatarUrl: '/images/default-avatar.png'
          };
          
          this.sendToBackend(res.code, null, mockUserInfo, mockPhone);
        } else {
          this.showLoginError('登录失败');
        }
      },
      fail: () => {
        this.showLoginError('登录失败');
      }
    });
  },
  
  // 获取用户授权信息
  getUserProfile(loginCode, phoneCodeOrPhone) {
    const isDevPhone = typeof phoneCodeOrPhone === 'string' && phoneCodeOrPhone.length === 11;
        
    wx.getUserProfile({
      desc: '用于完善会员资料',
      success: (res) => {
        console.log('获取用户信息成功:', res.userInfo);
            
        if (isDevPhone) {
          this.sendToBackend(loginCode, null, res.userInfo, phoneCodeOrPhone);
        } else {
          this.sendToBackend(loginCode, phoneCodeOrPhone, res.userInfo);
        }
      },
      fail: (err) => {
        console.error('获取用户信息失败:', err);
        
        // 使用默认用户信息继续登录
        const defaultUserInfo = {
          nickName: isDevPhone ? '开发测试用户' : '微信用户',
          avatarUrl: '/images/default-avatar.png'
        };
            
        if (isDevPhone) {
          this.sendToBackend(loginCode, null, defaultUserInfo, phoneCodeOrPhone);
        } else {
          this.sendToBackend(loginCode, phoneCodeOrPhone, defaultUserInfo);
        }
      }
    });
  },
  
// 发送到后端登录
sendToBackend(loginCode, phoneCode, userInfo, devPhone = null) {
  console.log('=== 调试信息 ===');
  console.log('api.BASE_URL:', api.BASE_URL);
  console.log('完整URL:', `${api.BASE_URL}/login/`);
  console.log('===============');
  
  const requestData = {
    login_type: 'wechat',
    code: loginCode,
    userInfo: userInfo
  };
  
  if (phoneCode) {
    requestData.phone_code = phoneCode;
  }
  
  if (devPhone) {
    requestData.dev_phone = devPhone;
  }
  
  // 使用封装好的API函数
  api.userLogin(requestData)
    .then(res => {
      console.log('后端登录响应:', res);
      
      wx.hideLoading();
      
      this.setData({
        loading: false,
        loginSuccess: true
      });
      
      wx.showToast({
        title: '登录成功',
        icon: 'success',
        duration: 1500
      });
      
      setTimeout(() => {
        wx.switchTab({
          url: '/pages/index/index'
        });
      }, 1500);
    })
    .catch(err => {
      console.error('后端登录请求失败:', err);
      wx.hideLoading();
      this.showLoginError(err.msg || '网络连接失败');
    });
},
  
  // 账号登录
  performAccountLogin() {
    const { account, password, isAgreed } = this.data;
    
    // 验证输入
    if (!account) {
      wx.showToast({
        title: '请输入账号',
        icon: 'none'
      });
      return;
    }
    
    if (!password) {
      wx.showToast({
        title: '请输入密码',
        icon: 'none'
      });
      return;
    }
    
    if (!isAgreed) {
      wx.showToast({
        title: '请先同意用户协议和隐私政策',
        icon: 'none'
      });
      return;
    }
    
    this.setData({ loading: true });
    this.showLoading('登录中...');
    
    const requestData = {
      login_type: 'account',
      account: account,
      password: password
    };
    
    console.log('=== 开始账号登录 ===');
    console.log('BASE_URL:', api.BASE_URL);  // ✅ 添加这行调试
    console.log('请求URL:', `${api.BASE_URL}/api/login/`);  // ✅ 添加这行调试
    console.log('账号:', account);
    console.log('====================');
    
    wx.request({
      url: `${api.BASE_URL}/api/login/`,
      method: 'POST',
      data: requestData,
      header: {
        'Content-Type': 'application/json'
      },
      success: (res) => {
        console.log('账号登录响应:', res.data);
        this.hideLoading();
        
        if (res.data.code === 200 && res.data.data) {
          this.handleLoginSuccess(res.data.data, 'account');
        } else {
          wx.showModal({
            title: '登录失败',
            content: res.data.msg || '账号或密码错误',
            showCancel: false,
            confirmText: '重试'
          });
          this.setData({ loading: false });
        }
      },
      fail: (err) => {
        console.error('账号登录请求失败:', err);
        this.hideLoading();
        wx.showModal({
          title: '登录失败',
          content: '网络连接失败，请检查网络后重试',
          showCancel: false,
          confirmText: '重试'
        });
        this.setData({ loading: false });
      }
    });
  },
  
  // 统一处理登录成功
  handleLoginSuccess(loginData, loginType) {
    console.log('=== 登录成功处理 ===');
    console.log('登录类型:', loginType);
    console.log('登录数据:', loginData);
    
    try {
      const userData = loginData.user || loginData.data;
      const token = loginData.token || loginData.access_token;
      
      if (!userData) {
        console.error('登录数据格式错误，缺少用户信息:', loginData);
        this.showLoginError('登录数据格式错误');
        return;
      }
      
      if (!token) {
        console.error('登录数据格式错误，缺少token:', loginData);
        this.showLoginError('登录token缺失');
        return;
      }
      
      // 使用app.js中的全局方法保存用户信息和token
      app.setUserInfo(userData);
      app.setToken(token);
      
      // 保存登录状态
      wx.setStorageSync('isLoggedIn', true);
      wx.setStorageSync('loginType', loginType);
      
      console.log('用户信息已保存:', userData);
      console.log('Token已保存:', token);
      
      this.setData({
        loading: false,
        loginSuccess: true
      });
      
      wx.showToast({
        title: '登录成功',
        icon: 'success',
        duration: 1500
      });
      
      // 延迟返回上一页
      setTimeout(() => {
        wx.navigateBack({
          fail: () => {
            // 如果无法返回，跳转到首页
            wx.switchTab({
              url: '/pages/index/index',
              fail: () => {
                // 如果首页不是tab页面，使用redirectTo
                wx.redirectTo({
                  url: '/pages/index/index',
                  fail: () => {
                    console.error('无法跳转到首页');
                    wx.showToast({
                      title: '登录成功',
                      icon: 'success'
                    });
                  }
                });
              }
            });
          }
        });
      }, 1500);
      
    } catch (error) {
      console.error('处理登录成功数据时出错:', error);
      this.showLoginError('处理登录数据失败');
    }
  },
  
  // 显示加载提示
  showLoading(title) {
    wx.showLoading({
      title: title,
      mask: true
    });
  },
  
  // 隐藏加载提示
  hideLoading() {
    wx.hideLoading();
  },
  
  // 显示登录错误
  showLoginError(message) {
    this.hideLoading();
    this.setData({ loading: false, loginSuccess: false });
        
    wx.showModal({
      title: '登录失败',
      content: message,
      showCancel: false,
      confirmText: '重试',
      success: (res) => {
        if (res.confirm) {
          console.log('用户点击重试');
        }
      }
    });
  },
  
  // 查看用户协议
  viewUserAgreement() {
    wx.navigateTo({
      url: '/pages/agreement/agreement?type=user',
      fail: () => {
        console.error('跳转到用户协议页面失败');
      }
    });
  },
  
  // 查看隐私政策
  viewPrivacyPolicy() {
    wx.navigateTo({
      url: '/pages/agreement/agreement?type=privacy',
      fail: () => {
        console.error('跳转到隐私政策页面失败');
      }
    });
  }
});