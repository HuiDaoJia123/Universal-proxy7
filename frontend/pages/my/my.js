// pages/my/my.js
const app = getApp();
const api = require('../../utils/api');
 
Page({
  data: {
    isLoggedIn: false,
    userInfo: {
      avatar: '/images/default-avatar.png',
      name: '未登录',
      phone: '',
      is_verified: false,
      credit_score: 100,
      id: null
    },
    wallet: {
      balance: '0.00'
    },
    stats: {
      orderCount: 0,
      completedCount: 0,
      walletBalance: '0.00'
    },
    menuList: [
      {
        id: 1,
        icon: '/images/icon-order.png',
        title: '我的订单',
        subtitle: '查看全部订单',
        url: '/pages/diandan/diandan'
      },
      {
        id: 2,
        icon: '/images/icon-wallet.png',
        title: '我的钱包',
        subtitle: '余额、提现、明细',
        url: '/pages/wallet/wallet'
      },
      {
        id: 3,
        icon: '/images/icon-location.png',
        title: '收货地址',
        subtitle: '管理收货地址',
        url: '/pages/address-management/address-management'
      },
      {
        id: 4,
        icon: '/images/icon-profile.png',
        title: '个人资料',
        subtitle: '编辑个人信息',
        url: '/pages/edit-profile/edit-profile'
      },
      {
        id: 5,
        icon: '/images/icon-verify.png',
        title: '实名认证',
        subtitle: '完成认证享受更多服务',
        url: '/pages/real-name-auth/real-name-auth'
      },
      {
        id: 6,
        icon: '/images/icon-rider.png',
        title: '骑手申请',
        subtitle: '成为骑手赚取收入',
        url: '/pages/rider-apply/rider-apply'
      },
      {
        id: 7,
        icon: '/images/icon-settings.png',
        title: '设置',
        subtitle: '账号安全、隐私设置',
        url: '/pages/settings/settings'
      }
    ]
  },
 
  onLoad: function (options) {
    console.log('我的页面加载');
    this.checkLoginStatus();
  },
 
  onShow: function () {
    console.log('我的页面显示');
    this.checkLoginStatus();
    
    if (this.data.isLoggedIn) {
      this.loadUserStats();
    }
  },
 
  onPullDownRefresh: function () {
    console.log('下拉刷新');
    
    this.checkLoginStatus();
    
    if (this.data.isLoggedIn) {
      this.loadUserStats();
    }
    
    setTimeout(() => {
      wx.stopPullDownRefresh();
    }, 1000);
  },
 
  /**
   * 检查登录状态（修复版本）
   */
  checkLoginStatus: function() {
    try {
      // 使用AuthManager检查登录状态，确保使用正确的存储key
      const AuthManager = require('../../utils/auth.js');
      const token = AuthManager.getAccessToken();
      const userInfo = AuthManager.getUserInfo();
      const isLoggedIn = !!token && !!userInfo;
      
      console.log('登录状态检查:', isLoggedIn);
      console.log('Token存在:', !!token);
      console.log('Token值:', token);
      console.log('UserInfo存在:', !!userInfo);
      console.log('UserInfo值:', userInfo);
      
      if (isLoggedIn) {
        console.log('获取到的用户数据:', userInfo);
        
        // 处理用户信息
        this.setLoggedState(userInfo);
        
      } else {
        console.log('用户未登录');
        this.setNotLoggedState();
      }
    } catch (error) {
      console.error('检查登录状态失败:', error);
      this.setNotLoggedState();
    }
  },
 
  /**
   * 设置已登录状态
   */
  setLoggedState: function(userInfo) {
    try {
      // 处理手机号脱敏显示（152****2091格式）
      let phoneDisplay = '未绑定手机号';
      if (userInfo.phone && userInfo.phone.length === 11) {
        phoneDisplay = userInfo.phone.substring(0, 3) + '****' + userInfo.phone.substring(7);
      } else if (userInfo.phone) {
        phoneDisplay = userInfo.phone;
      }
      
      // 处理用户名
      let nameDisplay = '用户';
      if (userInfo.nickname) {
        nameDisplay = userInfo.nickname;
      } else if (userInfo.real_name) {
        nameDisplay = userInfo.real_name;
      } else if (userInfo.name) {
        nameDisplay = userInfo.name;
      }
      
      // 处理头像
      let avatarUrl = '/images/default-avatar.png';
      if (userInfo.avatar) {
        avatarUrl = userInfo.avatar;
      } else if (userInfo.avatar_url) {
        avatarUrl = userInfo.avatar_url;
      }
      
      this.setData({
        isLoggedIn: true,
        userInfo: {
          avatar: avatarUrl,
          name: nameDisplay,
          phone: phoneDisplay,
          is_verified: userInfo.is_verified || false,
          credit_score: userInfo.credit_score || 100,
          id: userInfo.id,
          originalPhone: userInfo.phone // 保存原始手机号
        }
      });
      
      console.log('设置登录状态成功:', this.data.userInfo);
      
      // 同步用户信息到后端
      this.syncUserInfo();
      
    } catch (error) {
      console.error('设置登录状态失败:', error);
      this.setNotLoggedState();
    }
  },
 
  /**
   * 设置未登录状态
   */
  setNotLoggedState: function() {
    this.setData({
      isLoggedIn: false,
      userInfo: {
        avatar: '/images/default-avatar.png',
        name: '未登录',
        phone: '',
        is_verified: false,
        credit_score: 100,
        id: null
      },
      wallet: {
        balance: '0.00'
      },
      stats: {
        orderCount: 0,
        completedCount: 0,
        walletBalance: '0.00'
      }
    });
  },
 
  /**
   * 跳转到登录页面
   */
  goToLogin: function() {
    console.log('跳转到登录页面');
    wx.navigateTo({
      url: '/pages/login/login',
      success: () => {
        console.log('跳转登录页面成功');
      },
      fail: (err) => {
        console.error('跳转登录页面失败:', err);
        wx.showToast({
          title: '跳转失败',
          icon: 'none'
        });
      }
    });
  },
 
  /**
   * 加载用户统计数据
   */
  loadUserStats: function() {
    const userInfo = this.data.userInfo;
    
    if (!userInfo || !userInfo.id) {
      console.log('用户ID不存在，跳过加载统计数据');
      return;
    }
    
    console.log('加载用户统计数据，用户ID:', userInfo.id);
    
    // 获取钱包余额
    this.loadWalletBalance();
    
    // 获取订单统计
    this.loadOrderStats(userInfo.id);
  },
 
  /**
   * 加载钱包余额
   */
  loadWalletBalance: function() {
    try {
      const userInfo = app.globalData.userInfo || wx.getStorageSync('userInfo');
      if (!userInfo || !userInfo.id) {
        console.error('用户信息不存在或无ID');
        return;
      }
      
      api.getWalletInfo(userInfo.id).then(res => {
        console.log('钱包余额响应:', res);
        
        if (res.code === 200 && res.data) {
          const balance = res.data.balance || '0.00';
          this.setData({
            'wallet.balance': balance,
            'stats.walletBalance': balance
          });
        }
      }).catch(err => {
        console.error('获取钱包信息失败:', err);
      });
    } catch (error) {
      console.error('加载钱包余额失败:', error);
    }
  },
 
  /**
   * 加载订单统计（修复接口路径）
   */
  loadOrderStats: function(userId) {
    try {
      // 使用正确的接口路径
      if (api.SimpleAPI && api.SimpleAPI.getOrderStats) {
        api.SimpleAPI.getOrderStats(userId).then(res => {
          console.log('订单统计响应:', res);
          
          if (res.code === 200 && res.data) {
            this.setData({
              'stats.orderCount': res.data.total_orders || 0,
              'stats.completedCount': res.data.completed_orders || 0
            });
          }
        }).catch(err => {
          console.error('获取订单统计失败:', err);
          // 静默处理错误，不影响用户体验
        });
      } else {
        console.error('订单统计API不可用');
      }
    } catch (error) {
      console.error('加载订单统计失败:', error);
    }
  },
 
  /**
   * 跳转到认证页面
   */
  navigateToVerify: function() {
    const token = wx.getStorageSync('token');
    if (!token) {
      this.goToLogin();
      return;
    }
    
    if (this.data.userInfo.is_verified) {
      wx.showToast({
        title: '已完成认证',
        icon: 'success'
      });
      return;
    }
    
    wx.navigateTo({
      url: '/pages/real-name-auth/real-name-auth',
      fail: (err) => {
        console.error('跳转认证页面失败:', err);
      }
    });
  },
 
  /**
   * 编辑资料
   */
  editProfile: function() {
    console.log('editProfile方法调用');
    // 使用AuthManager检查登录状态，确保使用正确的存储key
    const AuthManager = require('../../utils/auth.js');
    const token = AuthManager.getAccessToken();
    console.log('editProfile - token:', token);
    if (!token) {
      console.log('editProfile - token不存在，跳转到登录页面');
      this.goToLogin();
      return;
    }
    
    console.log('editProfile - token存在，准备跳转编辑资料页面');
    wx.navigateTo({
      url: '/pages/edit-profile/edit-profile',
      success: () => {
        console.log('editProfile - 跳转到编辑资料页面成功');
      },
      fail: (err) => {
        console.error('editProfile - 跳转编辑资料页面失败:', err);
      }
    });
  },
 
  /**
   * 菜单项点击
   */
  onMenuTap: function(e) {
    console.log('============================================');
    console.log('onMenuTap方法被调用');
    console.log('事件对象:', e);
    const item = e.currentTarget.dataset.item;
    
    console.log('菜单项点击:', item);
    
    // 未登录时跳转到登录页
    // 使用AuthManager检查登录状态，确保使用正确的存储key
    const AuthManager = require('../../utils/auth.js');
    const token = AuthManager.getAccessToken();
    console.log('onMenuTap - token:', token);
    console.log('onMenuTap - token类型:', typeof token);
    console.log('onMenuTap - token长度:', token ? token.length : 0);
    console.log('onMenuTap - token是否存在:', !!token);
    if (!token) {
      console.log('onMenuTap - token不存在，跳转到登录页面');
      this.goToLogin();
      return;
    }
    
    // 跳转到对应页面
    console.log('onMenuTap - token存在，准备跳转页面');
    if (item.url) {
      console.log('onMenuTap - item.url存在:', item.url);
      if (item.url.startsWith('/pages/diandan')) {
        console.log('onMenuTap - 跳转到TabBar页面:', item.url);
        wx.switchTab({
          url: item.url,
          success: () => {
            console.log('onMenuTap - 跳转到TabBar页面成功');
          },
          fail: (err) => {
            console.error('onMenuTap - 跳转TabBar页面失败:', err);
          }
        });
      } else {
        console.log('onMenuTap - 跳转到普通页面:', item.url);
        wx.navigateTo({
          url: item.url,
          success: () => {
            console.log('onMenuTap - 跳转到普通页面成功');
          },
          fail: (err) => {
            console.error('onMenuTap - 跳转普通页面失败:', err);
            wx.showToast({
              title: '页面不存在',
              icon: 'none'
            });
          }
        });
      }
    } else {
      console.log('onMenuTap - item.url不存在');
    }
  },
 
  /**
   * 退出登录
   */
  logout: function() {
    wx.showModal({
      title: '确认退出',
      content: '确定要退出登录吗？',
      confirmColor: '#00982D',
      success: (res) => {
        if (res.confirm) {
          this.performLogout();
        }
      }
    });
  },
 
  /**
   * 执行退出登录
   */
  performLogout: function() {
    try {
      console.log('开始退出登录');
      
      // 通知后端退出
      const userInfo = this.data.userInfo;
      if (userInfo.id) {
        api.request('/user/logout/', 'POST', { 
          user_id: userInfo.id 
        }).then(res => {
          console.log('后端退出登录响应:', res);
        }).catch(err => {
          console.error('后端退出登录请求失败:', err);
        });
      }
      
      // 清除本地存储
      wx.removeStorageSync('token');
      wx.removeStorageSync('userInfo');
      wx.removeStorageSync('userId');
      
      // 重置页面状态
      this.setNotLoggedState();
      
      wx.showToast({
        title: '已退出登录',
        icon: 'success'
      });
      
    } catch (error) {
      console.error('退出登录失败:', error);
      wx.showToast({
        title: '退出失败',
        icon: 'none'
      });
    }
  },
 
  /**
   * 联系客服
   */
  contactService: function() {
    const token = wx.getStorageSync('token');
    if (!token) {
      this.goToLogin();
      return;
    }
    
    wx.navigateTo({
      url: '/pages/customer-service/customer-service',
      fail: (err) => {
        console.error('跳转客服页面失败:', err);
      }
    });
  },
 
  /**
   * 同步用户信息到后端
   */
  syncUserInfo: function() {
    const userInfo = this.data.userInfo;
    
    if (!userInfo.id) {
      return;
    }
    
    try {
      api.request('/user/login-log/', 'POST', {
        user_id: userInfo.id,
        action: 'page_visit',
        page: 'my'
      }).then(res => {
        console.log('访问日志记录成功');
      }).catch(err => {
        console.error('记录访问日志失败:', err);
      });
    } catch (error) {
      console.error('同步用户信息失败:', error);
    }
  }
});