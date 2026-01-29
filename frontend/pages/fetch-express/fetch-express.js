// pages/fetch-express/fetch-express.js
import { request } from '../../api/index.js';

Page({
  data: {
    // 表单数据
    pickupAddress: '',
    pickupCode: '',
    expressCompany: '',
    expressCompanyIndex: 0,
    deliveryAddress: '',
    phone: '',
    weight: 'small',
    specialNote: '',
    
    // 选项数据
    expressCompanies: [
      '顺丰快递',
      '中通快递',
      '圆通快递',
      '申通快递',
      '韵达快递',
      '京东快递',
      '邮政快递',
      '其他快递'
    ],

    
    // 价格数据
    serviceFee: '2.50',
    totalPrice: '2.50',
    
    // 表单验证
    canSubmit: false
  },

  onLoad: function (options) {
    // 页面加载时的逻辑
    console.log('代取快递页面加载');
  },

  onShow: function () {
    // 页面显示时的逻辑
    console.log('代取快递页面显示');
  },

  // 输入取件地址
  onPickupAddressInput: function(e) {
    this.setData({
      pickupAddress: e.detail.value
    });
    this.checkForm();
  },

  // 输入取件码
  onPickupCodeInput: function(e) {
    this.setData({
      pickupCode: e.detail.value
    });
    this.checkForm();
  },

  // 选择快递公司
  onExpressCompanyChange: function(e) {
    const index = e.detail.value;
    this.setData({
      expressCompanyIndex: index,
      expressCompany: this.data.expressCompanies[index]
    });
    this.checkForm();
  },

  // 输入送达地址
  onDeliveryAddressInput: function(e) {
    this.setData({
      deliveryAddress: e.detail.value
    });
    this.checkForm();
  },

  // 输入联系电话
  onPhoneInput: function(e) {
    this.setData({
      phone: e.detail.value
    });
    this.checkForm();
  },

  // 选择快递重量
  selectWeight: function(e) {
    const weight = e.currentTarget.dataset.weight;
    this.setData({
      weight: weight
    });
    this.calculatePrice();
  },

  // 输入特殊说明
  onSpecialNoteInput: function(e) {
    this.setData({
      specialNote: e.detail.value
    });
  },



  // 计算价格
  calculatePrice: function() {
    let serviceFee = 2.50;
    
    switch(this.data.weight) {
      case 'small':
        serviceFee = 2.50;
        break;
      case 'medium':
        serviceFee = 3.50;
        break;
      case 'large':
        serviceFee = 5.00;
        break;
      case 'heavy':
        serviceFee = 0; // 需要客服联系确定价格
        break;
    }
    
    this.setData({
      serviceFee: serviceFee.toFixed(2),
      totalPrice: serviceFee.toFixed(2)
    });
  },

  // 检查表单是否可提交
  checkForm: function() {
    const { 
      pickupAddress, 
      pickupCode, 
      expressCompany, 
      deliveryAddress, 
      phone
    } = this.data;
    
    const canSubmit = pickupAddress && pickupCode && expressCompany && 
                     deliveryAddress && phone;
    
    this.setData({
      canSubmit: canSubmit
    });
  },

  // 提交订单
  submitOrder: function() {
    if (!this.data.canSubmit) {
      wx.showToast({
        title: '请填写完整信息',
        icon: 'none'
      });
      return;
    }

    // 验证手机号格式
    if (!this.validatePhone(this.data.phone)) {
      wx.showToast({
        title: '请输入正确的手机号',
        icon: 'none'
      });
      return;
    }

    // 如果是特重件，提示需要联系客服
    if (this.data.weight === 'heavy') {
      wx.showModal({
        title: '特重件提示',
        content: '您的快递属于特重件，价格需要联系客服确定。确认提交订单吗？',
        success: (res) => {
          if (res.confirm) {
            this.processOrder();
          }
        }
      });
    } else {
      this.processOrder();
    }
  },

  // 验证手机号
  validatePhone: function(phone) {
    const phoneRegex = /^1[3-9]\d{9}$/;
    return phoneRegex.test(phone);
  },

  // 处理订单
  processOrder: function() {
    wx.showLoading({
      title: '提交中...',
    });

    // 准备订单数据
    const orderData = {
      title: '代取快递',
      description: `取件地址: ${this.data.pickupAddress}, 快递公司: ${this.data.expressCompany}, 取件码: ${this.data.pickupCode}, 送达地址: ${this.data.deliveryAddress}`,
      price: parseFloat(this.data.totalPrice),
      category: 'express',
      pickup_location: this.data.pickupAddress,
      delivery_location: this.data.deliveryAddress,
      pickup_code: this.data.pickupCode,
      express_company: this.data.expressCompany,
      phone: this.data.phone,
      weight: this.data.weight,
      special_note: this.data.specialNote
    };

    // 调用后端API创建订单
    request('/orders/', orderData, 'POST')
      .then(res => {
        wx.hideLoading();
        
        wx.showModal({
          title: '订单发布成功',
          content: '您的代取快递订单已发布，骑手将很快接单！',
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
  },

  // 联系客服
  contactCustomerService: function() {
    wx.navigateTo({
      url: '/pages/customer-service/customer-service?serviceType=express'
    });
  }
})