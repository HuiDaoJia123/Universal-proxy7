Page({
  data: {
    searchKeyword: '',
    currentCategory: 0,
    categories: [
      { id: 0, name: '全部' },
      { id: 1, name: '数码产品' },
      { id: 2, name: '书籍资料' },
      { id: 3, name: '生活用品' },
      { id: 4, name: '运动装备' },
      { id: 5, name: '服装鞋帽' },
      { id: 6, name: '其他' }
    ],
    goodsList: [],
    page: 1,
    pageSize: 20,
    loading: false,
    hasMore: true,
    defaultImage: 'https://via.placeholder.com/300x300?text=暂无图片',
    lastLoadedTime: 0 // 记录上次加载时间，用于性能优化
  },

  onLoad: function(options) {
    console.log('跳蚤市场主页加载');
    this.loadGoodsList();
  },

  onShow: function() {
    // 优化：如果上次加载时间超过5分钟，才重新加载数据
    const now = Date.now();
    if (now - this.data.lastLoadedTime > 5 * 60 * 1000) {
      this.loadGoodsList();
    }
  },

  onPullDownRefresh: function() {
    this.setData({
      page: 1,
      goodsList: [],
      hasMore: true
    });
    this.loadGoodsList();
  },

  onReachBottom: function() {
    if (!this.data.loading && this.data.hasMore) {
      this.loadGoodsList();
    }
  },

  loadGoodsList: function() {
    if (this.data.loading) return;

    this.setData({ loading: true });

    const token = wx.getStorageSync('token') || '';
    // 修复：使用固定URL，避免依赖全局变量
    const baseUrl = 'http://127.0.0.1:8000';

    wx.request({
      url: `${baseUrl}/api/second-hand-items/`,
      method: 'GET',
      data: {
        page: this.data.page,
        page_size: this.data.pageSize,
        status: 'approved',
        // 修复：传递搜索关键词和分类ID
        keyword: this.data.searchKeyword,
        category_id: this.data.currentCategory === 0 ? null : this.data.currentCategory
      },
      header: {
        'Authorization': `Bearer ${token}`
      },
      success: (res) => {
        wx.stopPullDownRefresh();
        
        if (res.data.code === 200) {
          const newItems = res.data.data?.items || [];
          const formattedItems = newItems.map(item => ({
            ...item,
            time_text: this.formatTime(item.created_at),
            location: '校内'
          }));

          this.setData({
            goodsList: this.data.page === 1 ? formattedItems : [...this.data.goodsList, ...formattedItems],
            hasMore: newItems.length >= this.data.pageSize,
            page: this.data.page + 1,
            lastLoadedTime: Date.now() // 更新上次加载时间
          });
        } else {
          wx.showToast({
            title: res.data.msg || '加载失败',
            icon: 'none'
          });
        }
      },
      fail: (err) => {
        wx.stopPullDownRefresh();
        console.error('加载商品列表失败:', err);
        
        wx.showToast({
          title: '网络错误，请检查服务器是否运行',
          icon: 'none'
        });
      },
      complete: () => {
        this.setData({ loading: false });
      }
    });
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

  onSearchInput: function(e) {
    this.setData({
      searchKeyword: e.detail.value
    });
  },

  onSearch: function() {
    this.setData({
      page: 1,
      goodsList: [],
      hasMore: true
    });
    this.loadGoodsList();
  },

  selectCategory: function(e) {
    const categoryId = e.currentTarget.dataset.id;
    this.setData({
      currentCategory: categoryId,
      page: 1,
      goodsList: [],
      hasMore: true
    });
    this.loadGoodsList();
  },

  viewDetail: function(e) {
    const itemId = e.currentTarget.dataset.id;
    wx.navigateTo({
      url: `/pages/second-hand-detail/second-hand-detail?id=${itemId}`
    });
  },

  goToPublish: function() {
    wx.navigateTo({
      url: '/pages/second-hand-publish/second-hand-publish'
    });
  },

  goToProfile: function() {
    wx.navigateTo({
      url: '/pages/second-hand-profile/second-hand-profile'
    });
  }
});
