// 通用工具函数

/**
 * 显示加载提示
 * @param {string} title - 提示文本
 */
export function showLoading(title = '加载中...') {
  wx.showLoading({
    title: title,
    mask: true
  });
}

/**
 * 隐藏加载提示
 */
export function hideLoading() {
  wx.hideLoading();
}

/**
 * 显示错误提示
 * @param {string} message - 错误信息
 */
export function showError(message) {
  wx.showToast({
    title: message,
    icon: 'none',
    duration: 2000
  });
}

/**
 * 检查登录状态
 * @returns {boolean} 是否已登录
 */
export function checkLogin() {
  const token = wx.getStorageSync('token');
  const userInfo = wx.getStorageSync('userInfo');
  return !!token && !!userInfo;
}

/**
 * 跳转到登录页面
 */
export function goToLogin() {
  wx.navigateTo({
    url: '/pages/login/login'
  });
}
