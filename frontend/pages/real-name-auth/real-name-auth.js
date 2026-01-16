// pages/real-name-auth/real-name-auth.js
const AuthManager = require('../../utils/auth.js');
const api = require('../../utils/api.js');
 
Page({
  data: {
    // 认证状态: not_started(未开始), reviewing(审核中), success(成功), failed(失败)
    authStatus: 'not_started',
    
    // 状态配置
    statusConfig: {
      emoji: '📋',
      title: '未认证',
      desc: '完成学生认证，享受学生专属特权',
      badge: '未认证'
    },
    
    // 表单数据
    formData: {
      realName: '',
      schoolName: '',
      studentId: '',
      studentCardImage: ''
    },
    
    // 协议状态
    agreementChecked: false,
    
    // 提交状态
    isSubmitting: false,
    canSubmit: false,
    
    // 认证信息
    authInfo: {
      realName: '',
      schoolName: '',
      studentId: '',
      authTime: '',
      submitTime: '',
      failReason: ''
    }
  },
 
  onLoad: function(options) {
    console.log('学生认证页面加载完成');
    this.checkAuthStatus();
  },
 
  onShow: function() {
    console.log('学生认证页面显示');
    this.checkAuthStatus();
  },
 
  /**
   * 检查认证状态
   */
  checkAuthStatus: function() {
    const localStatus = AuthManager.getAuthStatus();
    const localAuthInfo = AuthManager.getAuthInfo();
    
    console.log('本地认证状态:', localStatus);
    
    if (localStatus && localStatus !== 'not_started') {
      this.updateStatusConfig(localStatus);
      this.setData({
        authStatus: localStatus,
        authInfo: this.formatAuthInfo(localAuthInfo),
        formData: {
          realName: localAuthInfo.realName || '',
          schoolName: localAuthInfo.schoolName || '',
          studentId: localAuthInfo.studentId || '',
          studentCardImage: localAuthInfo.studentCardImage || ''
        }
      });
      return;
    }
    
    this.updateStatusConfig('not_started');
  },
 
  /**
   * 格式化认证信息
   */
  formatAuthInfo: function(authInfo) {
    if (!authInfo) return {};
    return {
      realName: authInfo.realName || '',
      schoolName: authInfo.schoolName || '',
      studentId: authInfo.studentId || '',
      authTime: authInfo.authTime || '',
      submitTime: authInfo.submitTime || authInfo.updateTime || '',
      failReason: authInfo.failReason || ''
    };
  },
 
  /**
   * 更新状态配置
   */
  updateStatusConfig: function(status) {
    const configMap = {
      not_started: {
        emoji: '📋',
        title: '未认证',
        desc: '完成学生认证，享受学生专属特权',
        badge: '未认证'
      },
      reviewing: {
        emoji: '⏳',
        title: '审核中',
        desc: '您的认证信息正在审核中，请耐心等待',
        badge: '审核中'
      },
      success: {
        emoji: '✅',
        title: '已认证',
        desc: '您已完成学生认证',
        badge: '已认证'
      },
      failed: {
        emoji: '❌',
        title: '认证失败',
        desc: '认证失败，请重新提交信息',
        badge: '未认证'
      }
    };
    
    this.setData({
      statusConfig: configMap[status] || configMap.not_started
    });
  },
 
  /**
   * 输入处理
   */
  onRealNameInput: function(e) {
    this.setData({
      'formData.realName': e.detail.value.trim()
    }, this.checkFormValidity);
  },
 
  onSchoolNameInput: function(e) {
    this.setData({
      'formData.schoolName': e.detail.value.trim()
    }, this.checkFormValidity);
  },
 
  onStudentIdInput: function(e) {
    this.setData({
      'formData.studentId': e.detail.value.trim()
    }, this.checkFormValidity);
  },
 
  /**
   * 选择学生证照片
   */
  chooseStudentCardImage: function() {
    wx.chooseImage({
      count: 1,
      sizeType: ['compressed'],
      sourceType: ['album', 'camera'],
      success: (res) => {
        this.setData({
          'formData.studentCardImage': res.tempFilePaths[0]
        }, this.checkFormValidity);
        
        wx.showToast({
          title: '图片选择成功',
          icon: 'success'
        });
      },
      fail: (err) => {
        wx.showToast({
          title: '选择失败',
          icon: 'none'
        });
      }
    });
  },
 
  /**
   * 切换协议
   */
  toggleAgreement: function() {
    this.setData({
      agreementChecked: !this.data.agreementChecked
    }, this.checkFormValidity);
  },
 
  /**
   * 检查表单
   */
  checkFormValidity: function() {
    const { realName, schoolName, studentId, studentCardImage } = this.data.formData;
    const isValid = realName && schoolName && studentId && studentCardImage && this.data.agreementChecked;
    this.setData({ canSubmit: isValid });
  },
 
  /**
   * 提交认证
   */
  submitAuth: function() {
    if (!this.data.canSubmit || this.data.isSubmitting) return;
    
    this.setData({ isSubmitting: true });
    wx.showLoading({ title: '提交中...', mask: true });
    
    this.uploadStudentCardImage()
      .then(imageUrl => {
        const authData = {
          realName: this.data.formData.realName,
          schoolName: this.data.formData.schoolName,
          studentId: this.data.formData.studentId,
          studentCardImage: imageUrl
        };
        return this.submitRealNameAuth(authData);
      })
      .then(() => {
        const authData = {
          realName: this.data.formData.realName,
          schoolName: this.data.formData.schoolName,
          studentId: this.data.formData.studentId,
          studentCardImage: this.data.formData.studentCardImage,
          status: 'reviewing',
          submitTime: this.formatTime(new Date())
        };
        
        AuthManager.saveAuthInfo(authData);
        AuthManager.setAuthStatus('reviewing', authData);
        
        this.setData({
          isSubmitting: false,
          authStatus: 'reviewing',
          authInfo: {
            ...this.data.formData,
            submitTime: this.formatTime(new Date())
          }
        });
        
        this.updateStatusConfig('reviewing');
        wx.hideLoading();
        wx.showToast({ title: '提交成功，进入审核', icon: 'success' });
      })
      .catch(error => {
        wx.hideLoading();
        this.setData({ isSubmitting: false });
        wx.showToast({ title: error.message || '提交失败', icon: 'none' });
      });
  },
 
  /**
   * 上传图片
   */
  uploadStudentCardImage: function() {
    return new Promise((resolve, reject) => {
      wx.uploadFile({
        url: `${api.BASE_URL}/upload/image/`,
        filePath: this.data.formData.studentCardImage,
        name: 'file',
        header: {
          'Authorization': `Bearer ${AuthManager.getAccessToken()}`
        },
        success: (res) => {
          try {
            const data = JSON.parse(res.data);
            if (data.code === 200) {
              resolve(data.data.url);
            } else {
              reject(new Error(data.msg || '上传失败'));
            }
          } catch (e) {
            reject(new Error('上传失败'));
          }
        },
        fail: () => reject(new Error('网络错误'))
      });
    });
  },
 
  /**
   * 提交认证
   */
  submitRealNameAuth: function(authData) {
    return new Promise((resolve, reject) => {
      wx.request({
        url: `${api.BASE_URL}/auth/real-name/`,
        method: 'POST',
        data: authData,
        header: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${AuthManager.getAccessToken()}`
        },
        success: (res) => {
          if (res.data.code === 200) {
            resolve(res.data);
          } else {
            reject(new Error(res.data.msg || '提交失败'));
          }
        },
        fail: () => reject(new Error('网络错误'))
      });
    });
  },
 
  /**
   * 格式化时间
   */
  formatTime: function(date) {
    if (!date) return '';
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    return `${year}-${month}-${day} ${hours}:${minutes}`;
  },
 
  /**
   * 导航方法
   */
  navigateBack: function() {
    wx.navigateBack();
  },
 
  viewAgreement: function(e) {
    e.stopPropagation();
    wx.navigateTo({ url: '/pages/agreement/agreement?type=student-auth' });
  },
 
  contactService: function() {
    wx.navigateTo({ url: '/pages/customer-service/customer-service' });
  }
});