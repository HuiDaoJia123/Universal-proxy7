// components/school-picker/school-picker.js
Component({
  /**
   * 组件的属性列表
   */
  properties: {
    // 选中的学校
    selectedSchool: {
      type: String,
      value: ''
    },
    // 选中的学院
    selectedCollege: {
      type: String,
      value: ''
    },
    // 选中的专业
    selectedMajor: {
      type: String,
      value: ''
    },
    // 是否显示组件
    visible: {
      type: Boolean,
      value: false
    },
    // 组件标题
    title: {
      type: String,
      value: '选择学校'
    }
  },

  /**
   * 组件的初始数据
   */
  data: {
    // 学校-学院-专业数据
    schools: [],
    loading: true,
    error: false,
    
    // 搜索相关
    schoolSearchText: '',
    filteredSchools: [],
    
    // 选择状态
    currentColleges: [],
    currentMajors: [],
    
    // 选择阶段
    selectStage: 'school' // school, college, major
  },

  /**
   * 组件的方法列表
   */
  methods: {
    // 从后端API获取学校数据
    fetchSchoolData() {
      this.setData({ loading: true, error: false });
      
      wx.request({
        url: 'http://localhost:8000/api/schools/frontend/',
        method: 'GET',
        success: (res) => {
          if (res.data.code === 200) {
            this.setData({
              schools: res.data.data,
              filteredSchools: res.data.data,
              loading: false
            });
          } else {
            this.setData({ error: true, loading: false });
            console.error('获取学校数据失败:', res.data.msg);
          }
        },
        fail: (err) => {
          this.setData({ error: true, loading: false });
          console.error('网络请求失败:', err);
        }
      });
    },
    
    // 初始化组件
    init() {
      if (this.data.schools.length === 0) {
        this.fetchSchoolData();
      } else {
        this.setData({
          filteredSchools: [...this.data.schools],
          schoolSearchText: '',
          selectStage: 'school'
        });
      }
      
      // 如果已有选中值，初始化对应的学院和专业
      if (this.data.selectedSchool) {
        this.initSchoolData();
      }
    },
    
    // 初始化学校对应的学院和专业
    initSchoolData() {
      const { selectedSchool, selectedCollege } = this.data;
      let colleges = [];
      let majors = [];
      
      // 查找对应的学校
      for (let school of this.data.schools) {
        if (school.name === selectedSchool) {
          colleges = school.colleges || [];
          break;
        }
      }
      
      // 如果已有选择的学院，查找对应的专业
      if (selectedCollege && colleges.length > 0) {
        for (let college of colleges) {
          if (college.name === selectedCollege) {
            majors = college.majors || [];
            break;
          }
        }
      }
      
      this.setData({
        currentColleges: colleges,
        currentMajors: majors
      });
    },
    
    // 显示组件
    show() {
      this.setData({ visible: true });
      this.init();
    },
    
    // 隐藏组件
    hide() {
      this.setData({ visible: false });
    },
    
    // 学校搜索
    onSchoolSearch(e) {
      const searchText = e.detail.value.trim();
      let filteredSchools = [];
      
      if (searchText) {
        filteredSchools = this.data.schools.filter(school => {
          return school.name.includes(searchText) || 
                 school.name.toLowerCase().includes(searchText.toLowerCase());
        });
      } else {
        filteredSchools = [...this.data.schools];
      }
      
      this.setData({
        schoolSearchText: searchText,
        filteredSchools: filteredSchools
      });
    },
    
    // 清除搜索
    clearSchoolSearch() {
      this.setData({
        schoolSearchText: '',
        filteredSchools: [...this.data.schools]
      });
    },
    
    // 选择学校
    selectSchool(e) {
      const index = e.currentTarget.dataset.index;
      const selectedSchool = this.data.filteredSchools[index];
      
      this.setData({
        selectedSchool: selectedSchool.name,
        selectedCollege: '',
        selectedMajor: '',
        currentColleges: selectedSchool.colleges || [],
        currentMajors: [],
        selectStage: 'college'
      });
    },
    
    // 选择学院
    selectCollege(e) {
      const index = e.currentTarget.dataset.index;
      const selectedCollege = this.data.currentColleges[index];
      
      this.setData({
        selectedCollege: selectedCollege.name,
        selectedMajor: '',
        currentMajors: selectedCollege.majors || [],
        selectStage: 'major'
      });
    },
    
    // 选择专业
    selectMajor(e) {
      const index = e.currentTarget.dataset.index;
      const selectedMajor = this.data.currentMajors[index];
      
      this.setData({
        selectedMajor: selectedMajor
      });
      
      // 触发选择完成事件
      this.triggerEvent('selectComplete', {
        school: this.data.selectedSchool,
        college: this.data.selectedCollege,
        major: selectedMajor
      });
      
      this.hide();
    },
    
    // 返回上一级
    goBack() {
      if (this.data.selectStage === 'major') {
        this.setData({ selectStage: 'college' });
      } else if (this.data.selectStage === 'college') {
        this.setData({ selectStage: 'school' });
      } else {
        this.hide();
      }
    },
    
    // 取消选择
    cancelSelect() {
      this.hide();
      this.triggerEvent('cancelSelect');
    },
    
    // 重新加载数据
    reloadData() {
      this.fetchSchoolData();
    }
  },
  
  /**
   * 生命周期函数--监听组件属性变化
   */
  observers: {
    'visible': function(visible) {
      if (visible) {
        this.init();
      }
    }
  },
  
  /**
   * 生命周期函数--组件挂载时
   */
  attached() {
    this.fetchSchoolData();
  }
});