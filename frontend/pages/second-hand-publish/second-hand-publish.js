// pages/second-hand-publish/second-hand-publish.js
Page({
  data: {
    itemData: {
      name: '',
      description: '',
      price: '',
      condition: 'good',
      images: []
    },
    conditionOptions: [
      { value: 'new', label: '全新' },
      { value: 'like_new', label: '几乎全新' },
      { value: 'good', label: '良好' },
      { value: 'fair', label: '一般' },
      { value: 'poor', label: '较差' }
    ],
    canSubmit: false,
    isEditing: false,
    itemId: null
  },

  onLoad: function (options) {
    console.log('发布页面加载', options);
    
    if (options.id) {
      this.setData({ isEditing: true, itemId: options.id });
      this.loadItemDetail(options.id);
    }
  },

  loadItemDetail: function(itemId) {
    const app = getApp();
    const token = wx.getStorageSync('token') || '';

    wx.request({
      url: `${app.globalData.baseUrl}/api/second-hand-items/${itemId}/`,
      method: 'GET',
      header: {
        'Authorization': `Bearer ${token}`
      },
      success: (res) => {
        if (res.data.code === 200) {
          const item = res.data.data;
          this.setData({
            itemData: {
              name: item.name,
              description: item.description,
              price: item.price,
              condition: item.condition,
              images: item.images || []
            }
          }, () => {
            this.validateForm();
          });
        }
      },
      fail: (err) => {
        console.error('加载商品详情失败:', err);
      }
    });
  },

  // 输入处理
  onInput: function(e) {
    const field = e.currentTarget.dataset.field;
    const value = e.detail.value;
    this.setData({
      ['itemData.' + field]: value
    }, () => {
      this.validateForm();
    });
  },

  // 选择物品状态
  selectCondition: function(e) {
    const condition = e.currentTarget.dataset.condition;
    this.setData({
      'itemData.condition': condition
    }, () => {
      this.validateForm();
    });
  },

  // 上传图片
  uploadImage: function() {
    const that = this;
    
    wx.chooseImage({
      count: 5, // 最多上传5张图片
      sizeType: ['compressed'],
      sourceType: ['album', 'camera'],
      success: function(res) {
        const tempFilePaths = res.tempFilePaths;
        const images = that.data.itemData.images;
        
        // 模拟上传到服务器，实际项目中需要调用上传API
        tempFilePaths.forEach(path => {
          // 这里只是模拟，实际需要上传文件
          images.push(path);
        });
        
        that.setData({
          'itemData.images': images
        }, () => {
          that.validateForm();
        });
      }
    });
  },

  // 删除图片
  deleteImage: function(e) {
    const index = e.currentTarget.dataset.index;
    const images = this.data.itemData.images;
    images.splice(index, 1);
    
    this.setData({
      'itemData.images': images
    });
  },

  // 验证表单
  validateForm: function() {
    const { name, description, price, condition } = this.data.itemData;
    const canSubmit = name && description && price && !isNaN(price) && price > 0 && condition;
    
    this.setData({ canSubmit });
  },

  // 跳转到原有的代课和刷课界面
  goToStudyServices: function() {
    wx.showModal({
      title: '校园代帮',
      content: '您即将进入代课和刷课服务页面，请注意合理使用服务。',
      showCancel: true,
      cancelText: '取消',
      confirmText: '确定',
      success: (res) => {
        if (res.confirm) {
          // 这里可以跳转到一个选择页面，或者直接进入原有的功能
          wx.showActionSheet({
            itemList: ['代课服务', '刷课服务'],
            success: (res) => {
              if (res.tapIndex === 0) {
                // 跳转到代课服务页面
                wx.navigateTo({
                  url: '/pages/apply-substitute/apply-substitute'
                });
              } else if (res.tapIndex === 1) {
                // 跳转到刷课服务页面
                wx.navigateTo({
                  url: '/pages/apply-brusher/apply-brusher'
                });
              }
            }
          });
        }
      }
    });
  },

  // 联系客服
  contactCustomerService: function() {
    wx.navigateTo({
      url: '/pages/customer-service/customer-service?serviceType=second_hand'
    });
  },

  // 提交二手物品
  submitItem: function() {
    if (!this.data.canSubmit) {
      wx.showToast({
        title: '请填写完整信息',
        icon: 'none'
      });
      return;
    }

    wx.showLoading({
      title: '提交中...',
    });

    const app = getApp();
    const token = wx.getStorageSync('token') || '';

    const itemData = {
      name: this.data.itemData.name,
      description: this.data.itemData.description,
      price: parseFloat(this.data.itemData.price),
      condition: this.data.itemData.condition,
      images: this.data.itemData.images
    };

    let url = `${app.globalData.baseUrl}/api/second-hand-items/`;
    let method = 'POST';

    if (this.data.isEditing) {
      url = `${app.globalData.baseUrl}/api/second-hand-items/${this.data.itemId}/`;
      method = 'PUT';
    }

    wx.request({
      url: url,
      method: method,
      data: itemData,
      header: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      success: (res) => {
        wx.hideLoading();
        
        if (res.data.code === 200) {
          const result = res.data.data;
          
          if (result.audit_status === 'forbidden') {
            wx.showModal({
              title: '发布失败',
              content: `商品包含违禁词: ${result.forbidden_words.join(', ')}，请修改后重新提交`,
              showCancel: false,
              confirmText: '我知道了'
            });
          } else if (result.audit_status === 'pending') {
            wx.showToast({
              title: '提交成功，等待审核',
              icon: 'success',
              duration: 2000
            });
            
            setTimeout(() => {
              if (this.data.isEditing) {
                wx.navigateBack();
              } else {
                wx.redirectTo({
                  url: '/pages/second-hand-profile/second-hand-profile'
                });
              }
            }, 2000);
          } else if (result.audit_status === 'approved') {
            wx.showToast({
              title: '发布成功',
              icon: 'success',
              duration: 2000
            });
            
            setTimeout(() => {
              if (this.data.isEditing) {
                wx.navigateBack();
              } else {
                wx.redirectTo({
                  url: '/pages/second-hand-home/second-hand-home'
                });
              }
            }, 2000);
          }
        } else {
          wx.showToast({
            title: res.data.msg || '发布失败',
            icon: 'none',
            duration: 2000
          });
        }
      },
      fail: (err) => {
        wx.hideLoading();
        console.error('发布商品失败:', err);
        
        wx.showToast({
          title: '网络错误，请重试',
          icon: 'none',
          duration: 2000
        });
      }
    });
  }
});