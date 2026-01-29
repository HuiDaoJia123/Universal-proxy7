// components/map-auth/map-auth.js
Component({
  /**
   * 组件的属性列表
   */
  properties: {
    // 地图类型：'baidu' 或 'amap'
    mapType: {
      type: String,
      value: 'baidu'
    },
    // 是否显示授权按钮
    showButton: {
      type: Boolean,
      value: true
    },
    // 授权按钮文本
    buttonText: {
      type: String,
      value: '授权地图位置'
    }
  },

  /**
   * 组件的初始数据
   */
  data: {
    // 授权状态
    authStatus: 'unauthorized', // unauthorized, authorized, denied
    // 定位信息
    locationInfo: null
  },

  /**
   * 组件的方法列表
   */
  methods: {
    // 初始化组件
    initMapAuth() {
      this.checkLocationAuth();
    },

    // 检查位置授权状态
    checkLocationAuth() {
      const that = this;
      
      wx.getSetting({
        success(res) {
          if (res.authSetting['scope.userLocation']) {
            // 已授权
            that.setData({ authStatus: 'authorized' });
            that.getLocation();
          } else if (res.authSetting['scope.userLocation'] === false) {
            // 已拒绝授权
            that.setData({ authStatus: 'denied' });
          } else {
            // 未授权
            that.setData({ authStatus: 'unauthorized' });
          }
        },
        fail(err) {
          console.error('获取授权设置失败:', err);
          that.setData({ authStatus: 'unauthorized' });
        }
      });
    },

    // 获取位置信息
    getLocation() {
      const that = this;
      
      wx.getLocation({
        type: 'gcj02', // 使用国测局坐标系，适用于国内地图服务
        altitude: true, // 获取海拔信息
        speed: true, // 获取速度信息
        success(res) {
          const locationInfo = {
            latitude: res.latitude,
            longitude: res.longitude,
            speed: res.speed,
            accuracy: res.accuracy,
            altitude: res.altitude,
            altitudeAccuracy: res.altitudeAccuracy,
            heading: res.heading
          };
          
          that.setData({ locationInfo });
          // 触发位置获取成功事件
          that.triggerEvent('locationSuccess', { locationInfo });
        },
        fail(err) {
          console.error('获取位置失败:', err);
          // 触发位置获取失败事件
          that.triggerEvent('locationFail', { error: err });
        }
      });
    },
    
    // 开始实时定位
    startRealTimeLocation() {
      const that = this;
      
      // 先检查授权状态
      this.checkLocationAuth();
      
      if (this.data.authStatus === 'authorized') {
        // 开始实时定位
        this.realTimeLocationId = wx.startLocationUpdate({
          type: 'gcj02',
          success(res) {
            console.log('实时定位已开启');
          },
          fail(err) {
            console.error('开启实时定位失败:', err);
            that.triggerEvent('locationFail', { error: err });
          }
        });
        
        // 监听位置变化
        wx.onLocationChange((res) => {
          const locationInfo = {
            latitude: res.latitude,
            longitude: res.longitude,
            speed: res.speed,
            accuracy: res.accuracy,
            altitude: res.altitude,
            altitudeAccuracy: res.altitudeAccuracy,
            heading: res.heading,
            timestamp: res.timestamp
          };
          
          that.setData({ locationInfo });
          // 触发实时位置更新事件
          that.triggerEvent('locationUpdate', { locationInfo });
        });
      }
    },
    
    // 停止实时定位
    stopRealTimeLocation() {
      if (this.realTimeLocationId) {
        wx.stopLocationUpdate({
          success() {
            console.log('实时定位已停止');
          },
          fail(err) {
            console.error('停止实时定位失败:', err);
          }
        });
        
        // 移除位置变化监听
        wx.offLocationChange();
        this.realTimeLocationId = null;
      }
    },

    // 申请位置授权
    requestLocationAuth() {
      const that = this;
      
      wx.authorize({
        scope: 'scope.userLocation',
        success() {
          // 授权成功
          that.setData({ authStatus: 'authorized' });
          that.getLocation();
        },
        fail(err) {
          console.error('授权失败:', err);
          that.setData({ authStatus: 'denied' });
          // 触发授权失败事件
          that.triggerEvent('authFail', { error: err });
        }
      });
    },

    // 打开设置页面
    openSetting() {
      const that = this;
      
      wx.openSetting({
        success(res) {
          if (res.authSetting['scope.userLocation']) {
            // 用户在设置中开启了授权
            that.setData({ authStatus: 'authorized' });
            that.getLocation();
          }
        },
        fail(err) {
          console.error('打开设置页面失败:', err);
        }
      });
    },

    // 初始化地图
    initMap(mapType, containerId) {
      if (mapType === 'baidu') {
        // 初始化百度地图
        this.initBaiduMap(containerId);
      } else if (mapType === 'amap') {
        // 初始化高德地图
        this.initAmapMap(containerId);
      }
    },

    // 初始化百度地图
    initBaiduMap(containerId) {
      // 这里需要引入百度地图小程序SDK
      // 实际使用时需要根据百度地图SDK的文档进行初始化
      console.log('初始化百度地图:', containerId);
    },

    // 初始化高德地图
    initAmapMap(containerId) {
      // 这里需要引入高德地图小程序SDK
      // 实际使用时需要根据高德地图SDK的文档进行初始化
      console.log('初始化高德地图:', containerId);
    }
  },

  /**
   * 生命周期函数--监听组件加载
   */
  attached() {
    this.initMapAuth();
  }
});