Page({
  data: {
    userInfo: {
      avatar: '',
      nickname: '',
      signature: ''
    },
    stats: {
      published: 0,
      sold: 0,
      following: 0
    },
    currentTab: 'published',
    itemsList: [],
    defaultAvatar: 'https://via.placeholder.com/200x200?text=头像',
    defaultImage: 'https://via.placeholder.com/300x300?text=暂无图片'
  },

  onLoad: function(options) {
    console.log('跳蚤市场个人页面加载');
    this.loadUserInfo();
    this.loadStats();
    this.loadItems();
  },

  onShow: function() {
    this.loadUserInfo();
    this.loadStats();
    this.loadItems();
  },

  onPullDownRefresh: function() {
    this.loadUserInfo();
    this.loadStats();
    this.loadItems();
    wx.stopPullDownRefresh();
  },

  loadUserInfo: function() {
    const userInfo = wx.getStorageSync('userInfo') || {};
    this.setData({
      userInfo: {
        avatar: userInfo.avatar_url || '',
        nickname: userInfo.nickname || userInfo.real_name || '未登录',
        signature: userInfo.signature || '这个人很懒，什么都没留下'
      }
    });
  },

  loadStats: function() {
    const app = getApp();
    const token = wx.getStorageSync('token') || '';

    wx.request({
      url: `${app.globalData.baseUrl}/api/second-hand-stats/`,
      method: 'GET',
      header: {
        'Authorization': `Bearer ${token}`
      },
      success: (res) => {
        if (res.data.code === 200) {
          this.setData({
            stats: res.data.data
          });
        }
      },
      fail: (err) => {
        console.error('加载统计数据失败:', err);
      }
    });
  },

  loadItems: function() {
    const app = getApp();
    const token = wx.getStorageSync('token') || '';

    let statusFilter = 'all';
    if (this.data.currentTab === 'pending') {
      statusFilter = 'pending';
    } else if (this.data.currentTab === 'sold') {
      statusFilter = 'sold';
    }

    wx.request({
      url: `${app.globalData.baseUrl}/api/second-hand-items/my/`,
      method: 'GET',
      data: {
        status: statusFilter
      },
      header: {
        'Authorization': `Bearer ${token}`
      },
      success: (res) => {
        if (res.data.code === 200) {
          const items = res.data.data.items || [];
          const formattedItems = items.map(item => ({
            ...item,
            statusText: this.getStatusText(item.status, item.is_sold),
            timeText: this.formatTime(item.created_at)
          }));

          this.setData({
            itemsList: formattedItems
          });
        }
      },
      fail: (err) => {
        console.error('加载商品列表失败:', err);
      }
    });
  },

  getStatusText: function(status, isSold) {
    if (isSold) return '已售出';
    if (status === 'pending') return '审核中';
    if (status === 'approved') return '在售';
    if (status === 'rejected') return '审核失败';
    return '未知';
  },

  formatTime: function(timeStr) {
    if (!timeStr) return '';
    
    const time = new Date(timeStr);
    const now = new Date();
    const diff = now - time;
    
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);
    
    if (minutes < 1) return '刚刚';
    if (minutes < 60) return `${minutes}分钟前`;
    if (hours < 24) return `${hours}小时前`;
    if (days < 7) return `${days}天前`;
    
    return timeStr.split(' ')[0];
  },

  switchTab: function(e) {
    const tab = e.currentTarget.dataset.tab;
    this.setData({
      currentTab: tab
    });
    this.loadItems();
  },

  viewItemDetail: function(e) {
    const itemId = e.currentTarget.dataset.id;
    wx.navigateTo({
      url: `/pages/second-hand-detail/second-hand-detail?id=${itemId}`
    });
  },

  editItem: function(e) {
    const itemId = e.currentTarget.dataset.id;
    e.stopPropagation();
    wx.navigateTo({
      url: `/pages/second-hand-publish/second-hand-publish?id=${itemId}`
    });
  },

  deleteItem: function(e) {
    const itemId = e.currentTarget.dataset.id;
    e.stopPropagation();

    wx.showModal({
      title: '确认删除',
      content: '确定要删除这个商品吗？',
      success: (res) => {
        if (res.confirm) {
          this.confirmDelete(itemId);
        }
      }
    });
  },

  confirmDelete: function(itemId) {
    const app = getApp();
    const token = wx.getStorageSync('token') || '';

    wx.request({
      url: `${app.globalData.baseUrl}/api/second-hand-items/${itemId}/`,
      method: 'DELETE',
      header: {
        'Authorization': `Bearer ${token}`
      },
      success: (res) => {
        if (res.data.code === 200) {
          wx.showToast({
            title: '删除成功',
            icon: 'success'
          });
          this.loadItems();
          this.loadStats();
        } else {
          wx.showToast({
            title: res.data.msg || '删除失败',
            icon: 'none'
          });
        }
      },
      fail: (err) => {
        console.error('删除商品失败:', err);
        wx.showToast({
          title: '网络错误',
          icon: 'none'
        });
      }
    });
  },

  goToPublish: function() {
    wx.navigateTo({
      url: '/pages/second-hand-publish/second-hand-publish'
    });
  },

  goToMyItems: function() {
    this.setData({ currentTab: 'published' });
    this.loadItems();
  },

  goToMyOrders: function() {
    wx.showToast({
      title: '功能开发中',
      icon: 'none'
    });
  },

  goToMyLikes: function() {
    wx.showToast({
      title: '功能开发中',
      icon: 'none'
    });
  },

  goToHome: function() {
    wx.navigateBack();
  }
});
