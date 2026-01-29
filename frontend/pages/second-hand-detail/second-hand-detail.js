// pages/second-hand-detail/second-hand-detail.js
Page({
  data: {
    item: null,
    loading: true,
    conditionOptions: [
      { value: 'new', label: '全新' },
      { value: 'like_new', label: '几乎全新' },
      { value: 'good', label: '良好' },
      { value: 'fair', label: '一般' },
      { value: 'poor', label: '较差' }
    ],
    currentImage: 0
  },

  onLoad: function (options) {
    const itemId = options.id;
    if (itemId) {
      this.loadItemDetail(itemId);
    } else {
      wx.showToast({
        title: '物品ID错误',
        icon: 'none'
      });
      setTimeout(() => {
        wx.navigateBack();
      }, 1000);
    }
  },

  // 加载物品详情
  loadItemDetail: function (itemId) {
    this.setData({ loading: true });

    wx.request({
      url: `http://localhost:8000/api/second-hand/items/detail/${itemId}/`,
      method: 'GET',
      success: (res) => {
        if (res.data.code === 200) {
          this.setData({ item: res.data.data, loading: false });
        } else {
          wx.showToast({
            title: '加载失败',
            icon: 'none'
          });
          this.setData({ loading: false });
        }
      },
      fail: (err) => {
        console.error('加载详情失败:', err);
        wx.showToast({
          title: '网络错误',
          icon: 'none'
        });
        this.setData({ loading: false });
      }
    });
  },

  // 购买物品
  purchaseItem: function () {
    if (!this.data.item || this.data.item.is_sold) return;

    wx.request({
      url: `http://localhost:8000/api/second-hand/items/purchase/${this.data.item.id}/`,
      method: 'POST',
      header: {
        'content-type': 'application/json'
      },
      success: (res) => {
        if (res.data.code === 200) {
          wx.showToast({
            title: '购买成功',
            icon: 'success'
          });
          // 刷新页面
          this.loadItemDetail(this.data.item.id);
        } else {
          wx.showToast({
            title: res.data.msg || '购买失败',
            icon: 'none'
          });
        }
      },
      fail: (err) => {
        console.error('购买失败:', err);
        wx.showToast({
          title: '网络错误',
          icon: 'none'
        });
      }
    });
  },

  // 联系卖家
  contactSeller: function () {
    if (!this.data.item) return;

    wx.showModal({
      title: '联系卖家',
      content: `卖家联系方式：\n电话：${this.data.item.user.phone || '未设置'}\n微信：${this.data.item.user.wechat || '未设置'}`,
      showCancel: true,
      confirmText: '复制联系方式',
      cancelText: '取消',
      success: (res) => {
        if (res.confirm) {
          const contactInfo = `电话：${this.data.item.user.phone || '未设置'}\n微信：${this.data.item.user.wechat || '未设置'}`;
          wx.setClipboardData({
            data: contactInfo,
            success: () => {
              wx.showToast({
                title: '已复制联系方式',
                icon: 'success'
              });
            }
          });
        }
      }
    });
  },

  // 图片预览
  previewImage: function (e) {
    const index = e.currentTarget.dataset.index;
    if (this.data.item && this.data.item.images && this.data.item.images.length > 0) {
      wx.previewImage({
        current: this.data.item.images[index],
        urls: this.data.item.images
      });
    }
  },

  // 切换图片
  changeImage: function (e) {
    this.setData({ currentImage: e.detail.current });
  },

  // 获取物品状态对应的中文
  getConditionText: function (condition) {
    const conditionMap = {
      'new': '全新',
      'like_new': '几乎全新',
      'good': '良好',
      'fair': '一般',
      'poor': '较差'
    };
    return conditionMap[condition] || condition;
  },

  // 跳转到原有的请求悬赏任务页面
  goToStudyServices: function() {
    wx.showModal({
      title: '校园代帮',
      content: '您即将进入请求悬赏任务页面，请注意合理使用服务。',
      showCancel: true,
      cancelText: '取消',
      confirmText: '确定',
      success: (res) => {
        if (res.confirm) {
          // 跳转到原有的请求悬赏任务页面
          wx.navigateTo({
            url: '/pages/reward-task/reward-task'
          });
        }
      }
    });
  }
});