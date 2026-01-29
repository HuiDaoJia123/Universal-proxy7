// pages/other-services/other-services.js
import { request } from '../../api/index.js';

Page({
  data: {
    services: [
      {
        id: 1,
        name: '送水到寝',
        emoji: '💧',
        bgClass: 'bg-blue',
        price: '3元/桶',
        description: '送水到寝服务，3元一桶，直接送到宿舍门口',
        basePrice: 3
      },
      {
        id: 2,
        name: '洗衣服务',
        emoji: '👕',
        bgClass: 'bg-teal',
        price: '8-15元/件',
        description: '洗衣服务，8-15元一件，专业清洗',
        basePrice: 10
      },
      {
        id: 3,
        name: '洗鞋服务',
        emoji: '👟',
        bgClass: 'bg-orange',
        price: '10-20元/双',
        description: '洗鞋服务，10-20元一双，专业清洗',
        basePrice: 15
      },
      {
        id: 4,
        name: '打印资料',
        emoji: '📄',
        bgClass: 'bg-green',
        price: '0.5元/页',
        description: '打印资料服务，0.5元一页，支持各种格式',
        basePrice: 5
      },
      {
        id: 5,
        name: '代写服务',
        emoji: '✍️',
        bgClass: 'bg-red',
        price: '按难度定价',
        description: '代写服务，按难度定价，专业文案撰写',
        basePrice: 20
      },
      {
        id: 6,
        name: '万能任务',
        emoji: '🔧',
        bgClass: 'bg-yellow',
        price: '双方协商',
        description: '万能任务，其他个性化需求，价格双方协商',
        basePrice: 15
      }
    ],
    currentService: null,
    selectedService: null,
    formData: {
      requirements: '',
      address: '',
      phone: '',
      expectedDate: '',
      expectedTime: '',
      remarks: ''
    },
    totalPrice: 0,
    isFormValid: false,
    today: ''
  },

  onLoad: function (options) {
    // 设置当前日期为默认开始日期
    this.setData({
      today: this.getTodayDate()
    });
    
    // 尝试自动填充用户信息
    this.autoFillFromProfile();
    
    console.log('其他服务页面加载');
  },

  onShow: function () {
    console.log('其他服务页面显示');
  },

  // 获取当前日期
  getTodayDate: function() {
    const date = new Date();
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  },

  // 从个人信息自动填充
  autoFillFromProfile: function() {
    const userInfo = wx.getStorageSync('userInfo') || {};
    const addressInfo = wx.getStorageSync('defaultAddress') || {};
    
    this.setData({
      'formData.phone': userInfo.phone || '',
      'formData.address': addressInfo.detailAddress || ''
    });
  },

  // 选择服务
  selectService: function(e) {
    const service = e.currentTarget.dataset.service;
    this.setData({
      currentService: service.id,
      selectedService: service,
      totalPrice: service.basePrice
    });
    this.validateForm();
  },

  // 输入服务要求
  onRequirementsInput: function(e) {
    this.setData({
      'formData.requirements': e.detail.value
    }, () => {
      this.validateForm();
    });
  },

  // 输入地址
  onAddressInput: function(e) {
    this.setData({
      'formData.address': e.detail.value
    }, () => {
      this.validateForm();
    });
  },

  // 输入手机号
  onPhoneInput: function(e) {
    this.setData({
      'formData.phone': e.detail.value
    }, () => {
      this.validateForm();
    });
  },

  // 选择期望日期
  onDateChange: function(e) {
    this.setData({
      'formData.expectedDate': e.detail.value
    });
  },

  // 选择期望时间
  onTimeChange: function(e) {
    this.setData({
      'formData.expectedTime': e.detail.value
    });
  },

  // 输入备注
  onRemarksInput: function(e) {
    this.setData({
      'formData.remarks': e.detail.value
    });
  },

  // 验证表单
  validateForm: function() {
    const { requirements, address, phone } = this.data.formData;
    const { currentService } = this.data;
    
    const isValid = currentService && 
                   requirements.trim() && 
                   address.trim() && 
                   phone.trim() && 
                   this.validatePhone(phone);
    
    this.setData({
      isFormValid: isValid
    });
  },

  // 验证手机号
  validatePhone: function(phone) {
    const phoneRegex = /^1[3-9]\d{9}$/;
    return phoneRegex.test(phone);
  },

  // 联系客服
  contactCustomerService: function() {
    wx.navigateTo({
      url: '/pages/customer-service/customer-service?serviceType=other'
    });
  },

  // 提交订单
  submitOrder: function() {
    if (!this.data.isFormValid) {
      wx.showToast({
        title: '请填写完整信息',
        icon: 'none'
      });
      return;
    }

    // 验证手机号格式
    if (!this.validatePhone(this.data.formData.phone)) {
      wx.showToast({
        title: '请输入正确的手机号',
        icon: 'none'
      });
      return;
    }

    wx.showLoading({
      title: '提交中...',
    });

    // 准备订单数据
    const orderData = {
      title: this.data.selectedService.name,
      description: `需求描述: ${this.data.formData.requirements}, 地址: ${this.data.formData.address}, 期望日期: ${this.data.formData.expectedDate}, 期望时间: ${this.data.formData.expectedTime}, 备注: ${this.data.formData.remarks}`,
      price: parseFloat(this.data.totalPrice),
      category: 'other',
      pickup_location: this.data.formData.address,
      delivery_location: this.data.formData.address,
      phone: this.data.formData.phone,
      special_note: `${this.data.formData.remarks}，期望日期: ${this.data.formData.expectedDate}，期望时间: ${this.data.formData.expectedTime}`
    };

    // 调用后端API创建订单
    request('/orders/', orderData, 'POST')
      .then(res => {
        wx.hideLoading();
        
        wx.showModal({
          title: '提交成功',
          content: '您的服务申请已提交！骑手将很快接单！',
          showCancel: false,
          confirmText: '我知道了',
          success: (res) => {
            if (res.confirm) {
              // 跳转到订单页面
              wx.switchTab({
                url: '/pages/diandan/diandan'
              });
            }
          }
        });
      })
      .catch(err => {
        wx.hideLoading();
        wx.showToast({
          title: '提交失败，请重试',
          icon: 'none'
        });
        console.error('订单提交失败:', err);
      });
  }
});