// pages/second-hand-market/second-hand-market.js
Page({
  data: {
    items: [],
    loading: true,
    page: 1,
    hasMore: true,
    conditionOptions: [
      { value: 'new', label: '全新' },
      { value: 'like_new', label: '几乎全新' },
      { value: 'good', label: '良好' },
      { value: 'fair', label: '一般' },
      { value: 'poor', label: '较差' }
    ]
  },

  onLoad: function (options) {
    this.loadItems();
  },

  onShow: function () {
    // 页面显示时刷新数据
    this.setData({ page: 1, items: [], hasMore: true });
    this.loadItems();
  },

  // 加载二手物品列表
  loadItems: function () {
    if (!this.data.hasMore || this.data.loading) return;

    this.setData({ loading: true });

    wx.request({
      url: 'http://localhost:8000/api/second-hand/items/list/',
      method: 'GET',
      data: {
        page: this.data.page,
        limit: 10
      },
      success: (res) => {
        if (res.data.code === 200) {
          const newItems = res.data.data || [];
          const allItems = this.data.page === 1 ? newItems : [...this.data.items, ...newItems];
          
          this.setData({
            items: allItems,
            hasMore: newItems.length === 10,
            loading: false
          });
        } else {
          wx.showToast({
            title: '加载失败',
            icon: 'none'
          });
          this.setData({ loading: false });
        }
      },
      fail: (err) => {
        console.error('加载物品失败:', err);
        wx.showToast({
          title: '网络错误',
          icon: 'none'
        });
        this.setData({ loading: false });
      }
    });
  },

  // 加载更多
  loadMore: function () {
    if (this.data.loading || !this.data.hasMore) return;
    this.setData({ page: this.data.page + 1 });
    this.loadItems();
  },

  // 查看物品详情
  viewItemDetail: function (e) {
    const itemId = e.currentTarget.dataset.itemId;
    wx.navigateTo({
      url: `/pages/second-hand-detail/second-hand-detail?id=${itemId}`
    });
  },

  // 发布物品
  publishItem: function() {
    wx.navigateTo({
      url: '/pages/second-hand-publish/second-hand-publish'
    });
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
  },

  // 获取物品状态文本
  getStatusText: function (status) {
    const statusMap = {
      'pending': '待审核',
      'approved': '已审核',
      'rejected': '已拒绝'
    };
    return statusMap[status] || status;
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
  }
});