// frontend/utils/api.js

// 版本1：独立的API函数（使用常量BASE_URL）
const BASE_URL = 'https://xwydservice.cn/api';

// 临时AuthManager，如果没有独立的auth.js文件
const AuthManager = {
  getUserToken: function() {
    return wx.getStorageSync('token') || '';
  },
  
  getAccessToken: function() {
    return wx.getStorageSync('token') || '';
  },
  
  saveUserInfo: function(user, token) {
    wx.setStorageSync('userInfo', user);
    wx.setStorageSync('token', token);
    wx.setStorageSync('userId', user.id);
  },
  
  updateUserInfo: function(userData) {
    const userInfo = wx.getStorageSync('userInfo') || {};
    Object.assign(userInfo, userData);
    wx.setStorageSync('userInfo', userInfo);
  },
  
  clearAllUserData: function() {
    wx.removeStorageSync('userInfo');
    wx.removeStorageSync('token');
    wx.removeStorageSync('userId');
  }
};

/**
 * 封装 wx.request，自动添加认证头
 * @param {string} url - 接口路径
 * @param {object} data - 请求参数
 * @param {string} method - 请求方法
 * @param {object} options - 额外选项
 * @return {Promise} - 返回一个 Promise 对象
 */
function request(url, data = {}, method = 'GET', options = {}) {
  return new Promise((resolve, reject) => {
    // 检查网络状态
    wx.getNetworkType({
      success: (res) => {
        if (res.networkType === 'none') {
          wx.showToast({
            title: '网络连接不可用',
            icon: 'none'
          });
          reject({ message: '网络连接不可用' });
          return;
        }
        
        // 显示 loading 提示框（可配置不显示）
        if (!options.hideLoading) {
          wx.showLoading({
            title: options.loadingText || '加载中...',
          });
        }

        wx.request({
          url: `${BASE_URL}${url}`,
          data: data,
          method: method,
          timeout: options.timeout || 10000,
          header: {
            'Content-Type': 'application/json',
            'Authorization': AuthManager.getUserToken() || '',
            ...options.headers
          },
          success(res) {
            if (res.statusCode === 200) {
              if (res.data.code === 200) {
                resolve(res.data);
              } else {
                if (res.data.code === 401) {
                  AuthManager.clearAllUserData();
                  wx.showToast({
                    title: '登录已过期，请重新登录',
                    icon: 'none'
                  });
                  setTimeout(() => {
                    wx.redirectTo({
                      url: '/pages/login/login'
                    });
                  }, 1500);
                } else {
                  wx.showToast({
                    title: res.data.msg || '请求失败',
                    icon: 'none'
                  });
                }
                reject(res.data);
              }
            } else {
              wx.showToast({
                title: `请求错误: ${res.statusCode}`,
                icon: 'none'
              });
              reject(res);
            }
          },
          fail(err) {
            console.error('网络请求失败:', err);
            
            let errorMessage = options.errorMessage || '网络请求失败';
            if (err.errMsg && err.errMsg.includes('timeout')) {
              errorMessage = '请求超时，请重试';
            } else if (err.errMsg && err.errMsg.includes('connection refused')) {
              errorMessage = '服务器连接失败，请检查服务器状态';
            }
            
            wx.showToast({
              title: errorMessage,
              icon: 'none'
            });
            reject(err);
          },
          complete() {
            if (!options.hideLoading) {
              wx.hideLoading();
            }
          }
        });
      },
      fail: () => {
        wx.showToast({
          title: '无法获取网络状态',
          icon: 'none'
        });
        reject({ message: '无法获取网络状态' });
      }
    });
  });
}

// ===== 用户认证相关API =====

function userLogin(userInfo) {
  return request('/login/', userInfo, 'POST')
    .then(response => {
      AuthManager.saveUserInfo(response.data.user, response.data.token);
      return response;
    });
}

function userRegister(registerData) {
  return request('/register/', registerData, 'POST');
}

function getUserProfile(userId) {
  return request(`/user/${userId}/`, {}, 'GET');
}

function updateUserInfo(userData) {
  return request('/user/update/', userData, 'PUT')
    .then(response => {
      AuthManager.updateUserInfo(response.data.user);
      return response;
    });
}

function bindPhone(data) {
  return request('/auth/bind-phone/', data, 'POST')
    .then(response => {
      AuthManager.updateUserInfo({ phone: data.phone });
      return response;
    });
}

function sendVerificationCode(phone) {
  return request('/send-verification-code/', { phone }, 'POST');
}

// ===== 实名认证相关API =====

function submitRealNameAuth(authData) {
  return request('/auth/real-name/', authData, 'POST');
}

function getAuthStatus() {
  return request('/auth/real-name/status/', {}, 'GET');
}

function resubmitRealNameAuth(authData) {
  return request('/auth/real-name/resubmit/', authData, 'POST');
}

// ===== 服务申请相关API =====

function submitApplication(applicationData) {
  return request('/audit/', applicationData, 'POST')
    .then(response => {
      const applicationKey = `application_${applicationData.audit_type}`;
      wx.setStorageSync(applicationKey, {
        ...applicationData,
        id: response.data.application_id,
        status: 'pending',
        submitTime: new Date().toLocaleString()
      });
      return response;
    });
}

function getApplicationStatus(applicationId) {
  return request(`/audit/${applicationId}/status/`, {}, 'GET');
}

function getUserApplications(params = {}) {
  return request('/audit/', params, 'GET');
}

function withdrawApplication(applicationId) {
  return request(`/audit/${applicationId}/withdraw/`, {}, 'POST');
}

// ===== 黑名单管理API =====

function getBlacklist(params = {}) {
  return request('/blacklist/', params, 'GET');
}

function addToBlacklist(data) {
  return request('/blacklist/', data, 'POST');
}

function removeFromBlacklist(userId) {
  return request(`/blacklist/${userId}/remove/`, {}, 'POST');
}

function checkBlacklist(username) {
  return request('/blacklist/check/', { username }, 'POST');
}

// ===== 审核管理API =====

function getAuditApplications(params = {}) {
  return request('/audit/', params, 'GET');
}

function approveApplication(applicationId) {
  return request(`/audit/${applicationId}/approve/`, {}, 'POST');
}

function rejectApplication(applicationId, data = {}) {
  return request(`/audit/${applicationId}/reject/`, data, 'POST');
}

// ===== 订单管理API =====

function submitSubstituteOrder(orderData) {
  return request('/orders/substitute/', orderData, 'POST');
}

function getOrders(params = {}) {
  return request('/orders/', params, 'GET');
}

function getOrderDetail(orderId) {
  return request(`/orders/${orderId}/`, {}, 'GET');
}

function acceptOrder(orderId) {
  return request(`/orders/${orderId}/accept/`, {}, 'POST');
}

function cancelOrder(orderId, data = {}) {
  return request(`/orders/${orderId}/cancel/`, data, 'POST');
}

// ===== 文件上传API =====

/**
 * 上传图片
 * @param {string} filePath - 图片临时路径
 * @param {object} options - 上传选项 { type: 'avatar' | 'student_card', hideLoading: true }
 * @returns {Promise}
 */
function uploadImage(filePath, options = {}) {
  return new Promise((resolve, reject) => {
    const token = AuthManager.getAccessToken() || AuthManager.getUserToken() || '';
    
    if (!token) {
      wx.showToast({
        title: '请先登录',
        icon: 'none'
      });
      reject({ message: '未登录' });
      return;
    }
    
    // 显示上传中提示
    if (!options.hideLoading) {
      wx.showLoading({
        title: options.loadingText || '上传中...',
      });
    }
    
    wx.uploadFile({
      url: `${BASE_URL}/upload/image/`,
      filePath: filePath,
      name: 'file',  // ✅ 修复：使用 'file' 而不是 'image'
      formData: {
        type: options.type || 'avatar',  // 图片类型
        user_id: options.user_id || ''    // 用户ID（可选）
      },
      header: {
        'Authorization': `Bearer ${token}`,  // ✅ 修复：使用 Bearer Token
      },
      timeout: options.timeout || 30000,
      success(res) {
        console.log('上传响应:', res.data);
        
        try {
          const data = JSON.parse(res.data);
          if (data.code === 200) {
            wx.hideLoading();
            resolve(data);
          } else {
            wx.hideLoading();
            wx.showToast({
              title: data.msg || '上传失败',
              icon: 'none'
            });
            reject(data);
          }
        } catch (error) {
          console.error('解析上传响应失败:', error, res.data);
          wx.hideLoading();
          wx.showToast({
            title: '上传失败',
            icon: 'none'
          });
          reject(error);
        }
      },
      fail(err) {
        console.error('文件上传失败:', err);
        wx.hideLoading();
        
        let errorMsg = '上传失败';
        if (err.errMsg) {
          if (err.errMsg.includes('url not in domain list')) {
            errorMsg = '上传域名未配置，请联系管理员';
          } else if (err.errMsg.includes('fail')) {
            errorMsg = '网络错误，请检查网络';
          }
        }
        
        wx.showToast({
          title: errorMsg,
          icon: 'none'
        });
        reject(err);
      },
      complete() {
        if (!options.hideLoading) {
          wx.hideLoading();
        }
      }
    });
  });
}

// ===== 工具函数 =====

function checkNetworkStatus() {
  return new Promise((resolve) => {
    wx.getNetworkType({
      success(res) {
        resolve(res.networkType !== 'none');
      },
      fail() {
        resolve(false);
      }
    });
  });
}

function batchRequests(requests) {
  return Promise.all(requests.map(req => {
    const { url, data, method, options } = req;
    return request(url, data, method, options);
  }));
}

// ===== 钱包相关API =====

function getWalletInfo(userId) {
  return request('/wallet/', { user_id: userId }, 'GET');
}

function withdraw(data) {
  return request('/wallet/withdraw/', data, 'POST');
}

function getTransactions(userId, page = 1, pageSize = 20) {
  return request('/wallet/transactions/', {
    user_id: userId,
    page: page,
    page_size: pageSize
  }, 'GET');
}

function getBankCards(userId) {
  return request('/wallet/bank-cards/', { user_id: userId }, 'GET');
}

function addBankCard(cardData) {
  return request('/wallet/bank-cards/', cardData, 'POST');
}

function deleteBankCard(cardId) {
  return request(`/wallet/bank-cards/${cardId}/`, {}, 'DELETE');
}

function setDefaultBankCard(cardId) {
  return request(`/wallet/bank-cards/${cardId}/set-default/`, {}, 'POST');
}

// ===== 通知相关API =====

function notifications(params) {
  return request('/notifications/', params, 'GET');
}

function createNotification(notificationData) {
  return request('/notifications/', notificationData, 'POST');
}

function markNotificationRead(notificationId) {
  return request(`/notifications/${notificationId}/read/`, {}, 'POST');
}

// ===== 对话相关API =====

function conversations(params) {
  return request('/conversations/', params, 'GET');
}

function createConversation(conversationData) {
  return request('/conversations/', conversationData, 'POST');
}

function messages(conversationId, params = {}) {
  return request(`/conversations/${conversationId}/messages/`, params, 'GET');
}

function sendMessage(conversationId, messageData) {
  return request(`/conversations/${conversationId}/messages/`, messageData, 'POST');
}

// ===== 公告相关API =====

/**
 * 获取公告列表
 * @returns {Promise}
 */
function getAnnouncements() {
  return request('/announcements/', {}, 'GET');
}

/**
 * 根据类型获取公告
 * @param {string} type - 公告类型
 * @returns {Promise}
 */
function getAnnouncementByType(type) {
  return request(`/announcements/${type}/`, {}, 'GET');
}

// ===== 支付相关API =====

/**
 * 创建支付订单
 * @param {object} paymentData - 支付数据
 * @returns {Promise}
 */
function createPaymentOrder(paymentData) {
  return request('/payment/create/', paymentData, 'POST');
}

/**
 * 查询支付状态
 * @param {string} orderNo - 订单号
 * @returns {Promise}
 */
function queryPaymentStatus(orderNo) {
  return request(`/payment/status/${orderNo}/`, {}, 'GET');
}

/**
 * 微信支付
 * @param {object} paymentParams - 微信支付参数
 * @returns {Promise}
 */
function requestWeChatPayment(paymentParams) {
  return new Promise((resolve, reject) => {
    wx.requestPayment({
      timeStamp: paymentParams.timeStamp,
      nonceStr: paymentParams.nonceStr,
      package: paymentParams.package,
      signType: 'RSA',
      paySign: paymentParams.paySign,
      success(res) {
        console.log('支付成功', res);
        resolve(res);
      },
      fail(err) {
        console.error('支付失败', err);
        
        let errorMsg = '支付失败';
        if (err.errMsg.includes('requestPayment:fail cancel')) {
          errorMsg = '用户取消支付';
        } else if (err.errMsg.includes('requestPayment:fail')) {
          errorMsg = '支付过程中出现错误';
        }
        
        wx.showToast({
          title: errorMsg,
          icon: 'none'
        });
        
        reject(err);
      }
    });
  });
}

// ===== 版本2：依赖于getApp()的API函数 =====

// 通用请求方法（版本2风格）
function requestV2(url, method = 'GET', data = {}) {
  // 尝试获取app实例，如果没有则使用默认配置
  let app;
  try {
    app = getApp();
  } catch (e) {
    console.warn('无法获取app实例，使用默认配置');
    app = { globalData: {} };
  }
  
  const token = app.globalData.token || wx.getStorageSync('token') || AuthManager.getAccessToken();
  
  const headers = {
    'Content-Type': 'application/json'
  };
  
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  
  // 构建完整URL
  const fullUrl = `${BASE_URL}${url}`;
  
  console.log(`API请求(V2): ${method} ${fullUrl}`, { headers, data });
  
  return new Promise((resolve, reject) => {
    wx.request({
      url: fullUrl,
      method: method,
      data: data,
      header: headers,
      success: (res) => {
        console.log(`API响应(V2): ${method} ${fullUrl}`, res.data);
        
        if (res.statusCode === 401 || (res.data && res.data.code === 401)) {
          console.error('未授权，需要重新登录');
          AuthManager.clearAllUserData();
          
          // 尝试调用app.logout，如果存在的话
          if (app.logout && typeof app.logout === 'function') {
            app.logout();
          }
          
          wx.showToast({
            title: '登录已过期，请重新登录',
            icon: 'none'
          });
          
          setTimeout(() => {
            wx.redirectTo({
              url: '/pages/login/login'
            });
          }, 1500);
          
          reject({ message: '未授权，请先登录' });
          return;
        }
        
        resolve(res.data);
      },
      fail: (err) => {
        console.error(`API请求失败(V2): ${method} ${fullUrl}`, err);
        reject(err);
      }
    });
  });
}

// 通用文件上传方法（版本2风格）
function uploadFileV2(url, filePath, formData = {}, fileName = 'file') {
  // 尝试获取app实例，如果没有则使用默认配置
  let app;
  try {
    app = getApp();
  } catch (e) {
    console.warn('无法获取app实例，使用默认配置');
    app = { globalData: {} };
  }
  
  const token = app.globalData.token || wx.getStorageSync('token') || AuthManager.getAccessToken();
  
  const headers = {};
  
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  
  // 构建完整URL
  const fullUrl = `${BASE_URL}${url}`;
  
  console.log(`文件上传(V2): ${fullUrl}`, { headers, filePath });
  
  return new Promise((resolve, reject) => {
    wx.uploadFile({
      url: fullUrl,
      filePath: filePath,
      name: fileName,
      formData: formData,
      header: headers,
      success: (res) => {
        console.log(`文件上传响应(V2): ${fullUrl}`, res);
        
        try {
          const data = JSON.parse(res.data);
          
          if (res.statusCode === 401 || (data && data.code === 401)) {
            console.error('未授权，需要重新登录');
            AuthManager.clearAllUserData();
            
            // 尝试调用app.logout，如果存在的话
            if (app.logout && typeof app.logout === 'function') {
              app.logout();
            }
            
            wx.showToast({
              title: '登录已过期，请重新登录',
              icon: 'none'
            });
            
            setTimeout(() => {
              wx.redirectTo({
                url: '/pages/login/login'
              });
            }, 1500);
            
            reject({ message: '未授权，请先登录' });
            return;
          }
          
          resolve({ statusCode: res.statusCode, data: data });
        } catch (e) {
          console.error('解析响应数据失败:', e);
          reject({ message: '服务器响应格式错误' });
        }
      },
      fail: (err) => {
        console.error(`文件上传失败(V2): ${fullUrl}`, err);
        reject(err);
      }
    });
  });
}

// 简化的API对象（版本2风格）
const SimpleAPI = {
  // 用户相关
  login: (data) => requestV2('/login/', 'POST', data),
  getUserInfo: (userId) => requestV2(`/user/${userId}/`, 'GET'),
  updateUserInfo: (data) => requestV2('/user/update/', 'PUT', data),
  
  // 文件上传
  uploadAvatar: (filePath) => uploadFileV2('/upload/image/', filePath, { type: 'avatar' }, 'file'),
  
  // 订单相关
  getOrderStats: (userId) => requestV2(`/order-stats/`, 'GET', { user_id: userId }),
  
  // 钱包相关
  getWalletInfo: () => requestV2('/wallet/', 'GET'),
};

module.exports = {
  // 基础配置
  BASE_URL,
  
  // 核心请求方法
  request,
  requestV2,
  
  // 文件上传方法
  uploadImage,
  uploadFile: uploadFileV2,
  
  // 用户认证
  userLogin,
  userRegister,
  getUserProfile,
  updateUserInfo,
  bindPhone,
  sendVerificationCode,
  
  // 实名认证
  submitRealNameAuth,
  getAuthStatus,
  resubmitRealNameAuth,
  
  // 服务申请
  submitApplication,
  getApplicationStatus,
  getUserApplications,
  withdrawApplication,
  
  // 黑名单管理
  getBlacklist,
  addToBlacklist,
  removeFromBlacklist,
  checkBlacklist,
  
  // 审核管理
  getAuditApplications,
  approveApplication,
  rejectApplication,
  
  // 订单管理
  submitSubstituteOrder,
  getOrders,
  getOrderDetail,
  acceptOrder,
  cancelOrder,
  
  // 工具函数
  checkNetworkStatus,
  batchRequests,
  
  // 钱包相关
  getWalletInfo,
  withdraw,
  getTransactions,
  getBankCards,
  addBankCard,
  deleteBankCard,
  setDefaultBankCard,
  
  // 通知相关
  notifications,
  createNotification,
  markNotificationRead,
  
  // 对话相关
  conversations,
  createConversation,
  messages,
  sendMessage,
  
  // 公告相关
  getAnnouncements,
  getAnnouncementByType,
  
  // 支付相关
  createPaymentOrder,
  queryPaymentStatus,
  requestWeChatPayment,
  
  // 认证管理器
  AuthManager,
  
  // 简化的API对象（版本2风格）
  SimpleAPI,
  
  // 别名，兼容原来的API导出
  API: SimpleAPI
};