// pages/login/login.js
const app = getApp();
const api = require('../../utils/api');
     
Page({
  data: {
    loading: false,
    loginSuccess: false,
    isDev: true,
    showAccountForm: false,
    currentTab: 'login',
    // 登录表单数据
    account: '',
    password: '',
    showPassword: false,
    isAgreed: true,
    accountFocus: false,
    passwordFocus: false,
    canLogin: false,
    // 注册表单数据
    registerPhone: '',
    verifyCode: '',
    registerPassword: '',
    confirmPassword: '',
    showRegisterPassword: false,
    showConfirmPassword: false,
    registerIsAgreed: true,
    registerPhoneFocus: false,
    verifyCodeFocus: false,
    registerPasswordFocus: false,
    confirmPasswordFocus: false,
    canRegister: false,
    canGetVerifyCode: true,
    countdown: 0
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
      const deviceInfo = wx.getDeviceInfo();
      this.setData({ 
        isDev: deviceInfo.platform === 'devtools' 
      });
      console.log('当前环境:', this.data.isDev ? '开发工具' : '真机');
    } catch (error) {
      console.error('获取设备信息失败:', error);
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
  
  // 切换账号登录/注册表单
  toggleAccountForm() {
    if (this.data.loading) return;
    
    this.setData({
      showAccountForm: !this.data.showAccountForm,
      // 重置表单数据
      currentTab: 'login',
      account: '',
      password: '',
      canLogin: false,
      registerPhone: '',
      verifyCode: '',
      registerPassword: '',
      confirmPassword: '',
      canRegister: false,
      countdown: 0
    });
  },
  
  // 切换标签页
  switchTab(e) {
    if (this.data.loading) return;
    
    const tab = e.currentTarget.dataset.tab;
    this.setData({
      currentTab: tab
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
      
      // 检查模拟授权状态
      if (e.detail.errMsg !== 'getPhoneNumber:ok') {
        wx.showToast({
          title: '需要授权手机号才能继续',
          icon: 'none',
          duration: 2000
        });
        return;
      }
      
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
  
  // 获取用户授权信息 - 注意：此方法已不推荐使用，仅用于兼容旧版本
  getUserProfile(loginCode, phoneCodeOrPhone) {
    const isDevPhone = typeof phoneCodeOrPhone === 'string' && phoneCodeOrPhone.length === 11;
        
    // 使用默认用户信息直接登录，避免getUserProfile的限制
    const defaultUserInfo = {
      nickName: isDevPhone ? '开发测试用户' : '微信用户',
      avatarUrl: '/images/default-avatar.png'
    };
        
    if (isDevPhone) {
      this.sendToBackend(loginCode, null, defaultUserInfo, phoneCodeOrPhone);
    } else {
      this.sendToBackend(loginCode, phoneCodeOrPhone, defaultUserInfo);
    }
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
    console.log('请求URL:', `${api.BASE_URL}/login/`);  // ✅ 添加这行调试
    console.log('账号:', account);
    console.log('====================');
    
    wx.request({
      url: `${api.BASE_URL}/login/`,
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
    });
  },
  
  // ======== 注册功能相关函数 ========
  
  // 手机号输入
  onRegisterPhoneInput(e) {
    const registerPhone = e.detail.value.trim();
    this.setData({ registerPhone });
    this.computedCanRegister();
    this.checkCanGetVerifyCode();
  },
  
  onRegisterPhoneFocus() {
    this.setData({ registerPhoneFocus: true });
  },
  
  onRegisterPhoneBlur() {
    this.setData({ registerPhoneFocus: false });
  },
  
  clearRegisterPhone() {
    this.setData({ registerPhone: '' });
    this.computedCanRegister();
    this.checkCanGetVerifyCode();
  },
  
  // 验证码输入
  onVerifyCodeInput(e) {
    const verifyCode = e.detail.value.trim();
    this.setData({ verifyCode });
    this.computedCanRegister();
  },
  
  onVerifyCodeFocus() {
    this.setData({ verifyCodeFocus: true });
  },
  
  onVerifyCodeBlur() {
    this.setData({ verifyCodeFocus: false });
  },
  
  clearVerifyCode() {
    this.setData({ verifyCode: '' });
    this.computedCanRegister();
  },
  
  // 获取验证码
  getVerifyCode() {
    const { registerPhone, canGetVerifyCode } = this.data;
    
    if (!canGetVerifyCode) return;
    
    // 验证手机号格式
    if (!registerPhone || !/^1[3-9]\d{9}$/.test(registerPhone)) {
      wx.showToast({
        title: '请输入正确的手机号',
        icon: 'none'
      });
      return;
    }
    
    this.setData({ loading: true });
    this.showLoading('发送验证码...');
    
    // 调用已有的发送验证码API函数
    api.sendVerificationCode(registerPhone)
      .then(res => {
        console.log('发送验证码响应:', res);
        this.hideLoading();
        
        if (res.code === 200) {
          wx.showToast({
            title: '验证码发送成功',
            icon: 'success'
          });
          // 开始倒计时
          this.startCountdown();
        } else {
          wx.showToast({
            title: res.msg || '发送失败，请重试',
            icon: 'none'
          });
        }
      })
      .catch(err => {
        console.error('发送验证码失败:', err);
        this.hideLoading();
      })
      .finally(() => {
        this.setData({ loading: false });
      });
  },
  
  // 开始倒计时
  startCountdown() {
    const countdownTime = 60;
    this.setData({
      canGetVerifyCode: false,
      countdown: countdownTime
    });
    
    const timer = setInterval(() => {
      this.setData({
        countdown: this.data.countdown - 1
      });
      
      if (this.data.countdown <= 0) {
        clearInterval(timer);
        this.setData({
          canGetVerifyCode: true,
          countdown: 0
        });
      }
    }, 1000);
  },
  
  // 密码输入
  onRegisterPasswordInput(e) {
    const registerPassword = e.detail.value;
    this.setData({ registerPassword });
    this.computedCanRegister();
  },
  
  onRegisterPasswordFocus() {
    this.setData({ registerPasswordFocus: true });
  },
  
  onRegisterPasswordBlur() {
    this.setData({ registerPasswordFocus: false });
  },
  
  clearRegisterPassword() {
    this.setData({ registerPassword: '' });
    this.computedCanRegister();
  },
  
  toggleRegisterPassword() {
    this.setData({
      showRegisterPassword: !this.data.showRegisterPassword
    });
  },
  
  // 确认密码输入
  onConfirmPasswordInput(e) {
    const confirmPassword = e.detail.value;
    this.setData({ confirmPassword });
    this.computedCanRegister();
  },
  
  onConfirmPasswordFocus() {
    this.setData({ confirmPasswordFocus: true });
  },
  
  onConfirmPasswordBlur() {
    this.setData({ confirmPasswordFocus: false });
  },
  
  clearConfirmPassword() {
    this.setData({ confirmPassword: '' });
    this.computedCanRegister();
  },
  
  toggleConfirmPassword() {
    this.setData({
      showConfirmPassword: !this.data.showConfirmPassword
    });
  },
  
  // 切换注册协议
  toggleRegisterAgreement() {
    this.setData({
      registerIsAgreed: !this.data.registerIsAgreed
    });
    this.computedCanRegister();
  },
  
  // 检查是否可以获取验证码
  checkCanGetVerifyCode() {
    const { registerPhone, canGetVerifyCode, countdown } = this.data;
    const phoneValid = registerPhone && /^1[3-9]\d{9}$/.test(registerPhone);
    const canGetCode = phoneValid && canGetVerifyCode && countdown === 0;
    this.setData({ canGetVerifyCode: canGetCode });
  },
  
  // 计算是否可以注册
  computedCanRegister() {
    const { registerPhone, verifyCode, registerPassword, confirmPassword, registerIsAgreed } = this.data;
    const phoneValid = registerPhone && /^1[3-9]\d{9}$/.test(registerPhone);
    const codeValid = verifyCode && verifyCode.length === 6;
    const passwordValid = registerPassword && registerPassword.length >= 6;
    const confirmValid = confirmPassword && confirmPassword === registerPassword;
    const agreementValid = registerIsAgreed;
    
    const canRegister = phoneValid && codeValid && passwordValid && confirmValid && agreementValid && !this.data.loading;
    this.setData({ canRegister });
  },
  
  // 执行注册
  performRegister() {
    const { registerPhone, verifyCode, registerPassword, registerIsAgreed } = this.data;
    
    // 验证表单
    if (!registerPhone || !/^1[3-9]\d{9}$/.test(registerPhone)) {
      wx.showToast({ title: '请输入正确的手机号', icon: 'none' });
      return;
    }
    
    if (!verifyCode || verifyCode.length !== 6) {
      wx.showToast({ title: '请输入6位验证码', icon: 'none' });
      return;
    }
    
    if (!registerPassword || registerPassword.length < 6) {
      wx.showToast({ title: '密码至少6位', icon: 'none' });
      return;
    }
    
    if (this.data.registerPassword !== this.data.confirmPassword) {
      wx.showToast({ title: '两次输入的密码不一致', icon: 'none' });
      return;
    }
    
    if (!registerIsAgreed) {
      wx.showToast({ title: '请先同意用户协议和隐私政策', icon: 'none' });
      return;
    }
    
    this.setData({ loading: true });
    this.showLoading('注册中...');
    
    const requestData = {
      phone: registerPhone,
      code: verifyCode,
      password: registerPassword
    };
    
    console.log('=== 开始账号注册 ===');
    console.log('手机号:', registerPhone);
    console.log('====================');
    
    // 调用已有的注册API函数
    api.userRegister(requestData)
      .then(res => {
        console.log('账号注册响应:', res);
        this.hideLoading();
        
        if (res.code === 200 && res.data) {
          wx.showToast({
            title: '注册成功',
            icon: 'success',
            duration: 1500
          });
          
          // 注册成功后自动登录
            setTimeout(() => {
              this.setData({
                currentTab: 'login',
                account: registerPhone,
                password: registerPassword,
                isAgreed: true
              });
              this.computedCanLogin();
              // 自动点击登录
              this.performAccountLogin();
            }, 1500);
        } else {
          wx.showModal({
            title: '注册失败',
            content: res.msg || '注册失败，请重试',
            showCancel: false,
            confirmText: '重试'
          });
        }
      })
      .catch(err => {
        console.error('账号注册请求失败:', err);
        this.hideLoading();
        wx.showModal({
          title: '注册失败',
          content: err.msg || '网络连接失败，请检查网络后重试',
          showCancel: false,
          confirmText: '重试'
        });
      })
      .finally(() => {
        this.setData({ loading: false });
      });
  }
});