// frontend/app.js
const AuthManager = require('./utils/auth.js');
const api = require('./utils/api.js');
const i18n = require('./i18n/index.js');
const themeManager = require('./theme/index.js');
 
App({
  onLaunch() {
    console.log('小程序启动');
    
    // 初始化 i18n 和主题系统
    this.initI18nAndTheme();
    
    // 展示本地存储能力
    const logs = wx.getStorageSync('logs') || [];
    logs.unshift(Date.now());
    wx.setStorageSync('logs', logs);
 
    // 初始化用户数据
    this.initUserData();
    
    // 检查网络状态
    this.checkNetworkStatus();
    
    // 初始化全局认证状态（新增）
    this.initGlobalAuth();
  },
 
  onShow() {
    console.log('小程序显示');
  },
 
  onHide() {
    console.log('小程序隐藏');
  },
 
  onError(error) {
    console.error('小程序错误:', error);
  },
 
  /**
   * 初始化国际化(i18n)和主题系统
   */
  initI18nAndTheme() {
    console.log('初始化 i18n 和主题系统');
    
    // 初始化 i18n
    this.globalData.i18n = i18n;
    
    // 初始化主题
    this.globalData.themeManager = themeManager;
    themeManager.applyTheme();
    
    // 监听系统主题变化
    if (wx.onThemeChange) {
      wx.onThemeChange((res) => {
        console.log('系统主题变化:', res.theme);
        if (themeManager.getCurrentThemeCode() === 'auto') {
          themeManager.setAutoTheme();
        }
      });
    }
  },
 
  /**
   * 初始化用户数据
   */
  initUserData() {
    const profile = AuthManager.getUserProfile();
    this.globalData.userProfile = profile;
    
    // 监听权限变更
    AuthManager.onPermissionChange((changeInfo) => {
      console.log('权限状态变更:', changeInfo);
      this.globalData.userProfile = AuthManager.getUserProfile();
      this.handlePermissionChange(changeInfo);
    });
  },
 
  /**
   * 初始化全局认证状态（新增）
   */
  initGlobalAuth() {
    // 同步AuthManager的状态到全局
    const token = AuthManager.getAccessToken();
    const userInfo = AuthManager.getUserInfo();
    
    if (token) {
      this.globalData.token = token;
      this.globalData.userInfo = userInfo;
      this.globalData.isLoggedIn = true;
      console.log('全局认证状态已初始化');
    }
  },
 
  /**
   * 处理权限变更
   */
  handlePermissionChange(changeInfo) {
    switch (changeInfo.type) {
      case 'user_logout':
        console.log('用户已登出');
        // 同步更新全局状态
        this.clearGlobalAuth();
        break;
      case 'auth_status_changed':
        console.log('认证状态已变更:', changeInfo.data.status);
        break;
      case 'application_updated':
        console.log('申请状态已更新:', changeInfo.data);
        break;
    }
  },
 
  /**
   * 检查网络状态
   */
  checkNetworkStatus() {
    wx.getNetworkType({
      success: (res) => {
        if (res.networkType === 'none') {
          wx.showModal({
            title: this.globalData.i18n ? this.globalData.i18n.t('common.error') : '网络连接失败',
            content: this.globalData.i18n ? this.globalData.i18n.t('messages.networkError') : '请检查网络连接后重新启动应用',
            showCancel: false
          });
        } else {
          console.log('网络状态正常:', res.networkType);
          this.globalData.networkType = res.networkType;
        }
      }
    });
  },
 
  /**
   * 初始化微信登录
   */
  initWxLogin() {
    const userInfo = AuthManager.getUserInfo();
    const token = AuthManager.getAccessToken();
    
    if (userInfo && token) {
      console.log('用户已登录，无需重复登录');
      return;
    }
  },
 
  /**
   * ✅ 新增：检查登录状态（兼容方法）
   */
  checkLogin() {
    return this.globalData.isLoggedIn && this.globalData.token;
  },
 
  /**
   * ✅ 新增：保存用户信息（兼容方法）
   */
  setUserInfo(userInfo) {
    this.globalData.userInfo = userInfo;
    wx.setStorageSync('userInfo', userInfo);
    
    // 同时更新到AuthManager（保持系统一致性）
    const token = this.globalData.token || AuthManager.getAccessToken();
    if (token) {
      AuthManager.saveUserInfo(userInfo, { access_token: token });
    }
    
    console.log('用户信息已保存（全局方法）:', userInfo);
  },
 
  /**
   * ✅ 新增：保存token（兼容方法）
   */
  setToken(token) {
    this.globalData.token = token;
    this.globalData.isLoggedIn = true;
    wx.setStorageSync('token', token);
    
    // 同时更新到AuthManager（保持系统一致性）
    const userInfo = this.globalData.userInfo || AuthManager.getUserInfo();
    if (userInfo) {
      AuthManager.saveUserInfo(userInfo, { access_token: token });
    }
    
    console.log('Token已保存（全局方法）:', token);
  },
 
  /**
   * ✅ 新增：清除登录状态（兼容方法）
   */
  logout() {
    // 清除全局状态
    this.globalData.token = null;
    this.globalData.isLoggedIn = false;
    wx.removeStorageSync('token');
    
    // 只清除token相关数据，保留用户信息
    wx.removeStorageSync('accessToken');
    wx.removeStorageSync('refreshToken');
    wx.removeStorageSync('tokenExpireTime');
    
    console.log('用户已登出（全局方法）');
  },
 
  /**
   * ✅ 新增：清除全局认证状态
   */
  clearGlobalAuth() {
    this.globalData.userInfo = null;
    this.globalData.token = null;
    this.globalData.isLoggedIn = false;
  },
 
  /**
   * 获取应用版本信息
   */
  getAppVersion() {
    return {
      version: '1.0.0',
      buildTime: new Date().toISOString(),
      environment: __wxConfig.envVersion || 'develop'
    };
  },
 
  /**
   * 同步用户状态
   */
  syncUserStatus() {
    if (AuthManager.isUserLoggedIn()) {
      const userInfo = AuthManager.getUserInfo();
      if (userInfo && userInfo.id) {
        api.getUserProfile(userInfo.id)
          .then(response => {
            if (response.success && response.data) {
              if (response.data.userInfo) {
                AuthManager.saveUserInfo(
                  response.data.userInfo, 
                  response.data.token || AuthManager.getAccessToken()
                );
                // 同步更新全局状态
                this.setUserInfo(response.data.userInfo);
              }
              
              if (response.data.authInfo) {
                AuthManager.setAuthStatus(response.data.authInfo.status, response.data.authInfo);
              }
            }
          })
          .catch(error => {
            console.log('同步用户状态失败:', error);
          });
      }
    }
  },
 
  /**
   * 获取国际化文本（全局方法）
   */
  t(key) {
    return this.globalData.i18n ? this.globalData.i18n.t(key) : key;
  },
 
  /**
   * 获取主题变量（全局方法）
   */
  getThemeVar(path) {
    return this.globalData.themeManager ? this.globalData.themeManager.getThemeVariable(path) : null;
  },
 
  /**
   * 切换语言（全局方法）
   */
  changeLanguage(languageCode, localeName) {
    if (this.globalData.i18n) {
      this.globalData.i18n.setLanguage(languageCode, localeName);
    }
  },
 
  /**
   * 切换主题（全局方法）
   */
  changeTheme(themeCode, themeName) {
    if (this.globalData.themeManager) {
      this.globalData.themeManager.setTheme(themeCode, themeName);
    }
  },
 
  /**
   * 全局数据
   */
  globalData: {
    userInfo: null,        // 用户信息（新增）
    token: null,           // 认证token（新增）
    isLoggedIn: false,     // 登录状态（新增）
    userProfile: null,
    networkType: 'unknown',
    systemInfo: null,
    i18n: null,
    themeManager: null,
    appConfig: {
      baseURL: 'https://xwydservice.cn',  // ✅ 不包含 /api
      uploadURL: 'http://127.0.0.1:8000/api/upload/',
      timeout: 10000
    }
  }
});