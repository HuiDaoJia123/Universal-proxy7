// pages/edit-profile/edit-profile.js
const app = getApp();
const api = require('../../utils/api');
const AuthManager = require('../../utils/auth.js');
 
Page({
  data: {
    // 表单数据
    formData: {
      avatar_url: '',
      name: '',
      gender: 'male',
      phone: '',
      school: '',
      college: '',
      major: '',
      studentId: '',
      bio: ''
    },
    
    // 学校-学院-专业数据
    schools: [
      {
        name: '北京大学',
        colleges: [
          {
            name: '数学科学学院',
            majors: ['数学与应用数学', '信息与计算科学', '统计学']
          },
          {
            name: '物理学院',
            majors: ['物理学', '大气科学', '天文学']
          },
          {
            name: '信息科学技术学院',
            majors: ['电子信息科学与技术', '计算机科学与技术', '人工智能']
          },
          {
            name: '经济学院',
            majors: ['经济学', '金融学', '国际经济与贸易']
          },
          {
            name: '光华管理学院',
            majors: ['工商管理', '会计学', '市场营销']
          }
        ]
      },
      {
        name: '清华大学',
        colleges: [
          {
            name: '计算机科学与技术系',
            majors: ['计算机科学与技术', '软件工程', '人工智能']
          },
          {
            name: '电子工程系',
            majors: ['电子信息工程', '通信工程', '微电子科学与工程']
          },
          {
            name: '机械工程系',
            majors: ['机械工程', '车辆工程', '能源与动力工程']
          },
          {
            name: '经济管理学院',
            majors: ['经济学', '金融学', '工商管理']
          },
          {
            name: '建筑学院',
            majors: ['建筑学', '城乡规划', '风景园林']
          }
        ]
      },
      {
        name: '复旦大学',
        colleges: [
          {
            name: '数学科学学院',
            majors: ['数学与应用数学', '信息与计算科学']
          },
          {
            name: '计算机科学技术学院',
            majors: ['计算机科学与技术', '软件工程']
          },
          {
            name: '经济学院',
            majors: ['经济学', '金融学', '国际经济与贸易']
          },
          {
            name: '管理学院',
            majors: ['工商管理', '会计学', '市场营销']
          },
          {
            name: '新闻学院',
            majors: ['新闻学', '广播电视学', '广告学']
          }
        ]
      },
      {
        name: '上海交通大学',
        colleges: [
          {
            name: '电子信息与电气工程学院',
            majors: ['电子信息工程', '计算机科学与技术', '通信工程']
          },
          {
            name: '机械与动力工程学院',
            majors: ['机械工程', '能源与动力工程', '核工程与核技术']
          },
          {
            name: '材料科学与工程学院',
            majors: ['材料科学与工程', '材料物理', '材料化学']
          },
          {
            name: '经济管理学院',
            majors: ['经济学', '金融学', '工商管理']
          },
          {
            name: '医学院',
            majors: ['临床医学', '基础医学', '预防医学']
          }
        ]
      },
      {
        name: '浙江大学',
        colleges: [
          {
            name: '计算机科学与技术学院',
            majors: ['计算机科学与技术', '软件工程', '人工智能']
          },
          {
            name: '信息与电子工程学院',
            majors: ['电子信息工程', '通信工程', '电子科学与技术']
          },
          {
            name: '机械工程学院',
            majors: ['机械工程', '机械电子工程', '工业工程']
          },
          {
            name: '经济学院',
            majors: ['经济学', '金融学', '国际经济与贸易']
          },
          {
            name: '管理学院',
            majors: ['工商管理', '会计学', '市场营销']
          }
        ]
      },
      {
        name: '中国人民大学',
        colleges: [
          {
            name: '经济学院',
            majors: ['经济学', '金融学', '国际经济与贸易']
          },
          {
            name: '财政金融学院',
            majors: ['金融学', '财政学', '保险学']
          },
          {
            name: '商学院',
            majors: ['工商管理', '会计学', '市场营销']
          },
          {
            name: '法学院',
            majors: ['法学', '国际法', '知识产权法']
          },
          {
            name: '新闻学院',
            majors: ['新闻学', '广播电视学', '广告学']
          }
        ]
      },
      {
        name: '南京大学',
        colleges: [
          {
            name: '计算机科学与技术系',
            majors: ['计算机科学与技术', '软件工程', '人工智能']
          },
          {
            name: '电子科学与工程学院',
            majors: ['电子科学与技术', '通信工程', '微电子科学与工程']
          },
          {
            name: '物理学院',
            majors: ['物理学', '应用物理学', '声学']
          },
          {
            name: '商学院',
            majors: ['经济学', '金融学', '工商管理']
          },
          {
            name: '文学院',
            majors: ['中国语言文学', '汉语言文学', '新闻学']
          }
        ]
      },
      {
        name: '武汉大学',
        colleges: [
          {
            name: '计算机学院',
            majors: ['计算机科学与技术', '软件工程', '人工智能']
          },
          {
            name: '电子信息学院',
            majors: ['电子信息工程', '通信工程', '电子科学与技术']
          },
          {
            name: '经济与管理学院',
            majors: ['经济学', '金融学', '工商管理']
          },
          {
            name: '法学院',
            majors: ['法学', '国际法', '知识产权法']
          },
          {
            name: '文学院',
            majors: ['中国语言文学', '汉语言文学', '新闻学']
          }
        ]
      },
      {
        name: '华中科技大学',
        colleges: [
          {
            name: '计算机科学与技术学院',
            majors: ['计算机科学与技术', '软件工程', '人工智能']
          },
          {
            name: '电子信息与通信学院',
            majors: ['电子信息工程', '通信工程', '电子科学与技术']
          },
          {
            name: '机械科学与工程学院',
            majors: ['机械工程', '机械电子工程', '工业工程']
          },
          {
            name: '经济学院',
            majors: ['经济学', '金融学', '国际经济与贸易']
          },
          {
            name: '管理学院',
            majors: ['工商管理', '会计学', '市场营销']
          }
        ]
      },
      {
        name: '中山大学',
        colleges: [
          {
            name: '数据科学与计算机学院',
            majors: ['计算机科学与技术', '软件工程', '人工智能']
          },
          {
            name: '电子与信息工程学院',
            majors: ['电子信息工程', '通信工程', '电子科学与技术']
          },
          {
            name: '岭南学院',
            majors: ['经济学', '金融学', '国际经济与贸易']
          },
          {
            name: '管理学院',
            majors: ['工商管理', '会计学', '市场营销']
          },
          {
            name: '医学院',
            majors: ['临床医学', '基础医学', '预防医学']
          }
        ]
      },
      {
        name: '四川大学',
        colleges: [
          {
            name: '计算机学院',
            majors: ['计算机科学与技术', '软件工程', '人工智能']
          },
          {
            name: '电子信息学院',
            majors: ['电子信息工程', '通信工程', '电子科学与技术']
          },
          {
            name: '经济学院',
            majors: ['经济学', '金融学', '国际经济与贸易']
          },
          {
            name: '华西临床医学院',
            majors: ['临床医学', '口腔医学', '预防医学']
          },
          {
            name: '文学与新闻学院',
            majors: ['汉语言文学', '新闻学', '广告学']
          }
        ]
      },
      {
        name: '哈尔滨工业大学',
        colleges: [
          {
            name: '计算机科学与技术学院',
            majors: ['计算机科学与技术', '软件工程', '人工智能']
          },
          {
            name: '电子与信息工程学院',
            majors: ['电子信息工程', '通信工程', '微电子科学与工程']
          },
          {
            name: '机械工程学院',
            majors: ['机械工程', '机器人工程', '工业设计']
          },
          {
            name: '航天学院',
            majors: ['航空航天工程', '飞行器设计与工程', '探测制导与控制技术']
          },
          {
            name: '材料科学与工程学院',
            majors: ['材料科学与工程', '材料物理', '材料化学']
          }
        ]
      },
      {
        name: '西安交通大学',
        colleges: [
          {
            name: '电子与信息学部',
            majors: ['计算机科学与技术', '电子科学与技术', '通信工程']
          },
          {
            name: '机械工程学院',
            majors: ['机械工程', '车辆工程', '工业工程']
          },
          {
            name: '能源与动力工程学院',
            majors: ['能源与动力工程', '核工程与核技术', '新能源科学与工程']
          },
          {
            name: '经济与金融学院',
            majors: ['经济学', '金融学', '国际经济与贸易']
          },
          {
            name: '管理学院',
            majors: ['工商管理', '会计学', '市场营销']
          }
        ]
      },
      {
        name: '同济大学',
        colleges: [
          {
            name: '电子与信息工程学院',
            majors: ['计算机科学与技术', '电子信息工程', '通信工程']
          },
          {
            name: '建筑与城市规划学院',
            majors: ['建筑学', '城乡规划', '风景园林']
          },
          {
            name: '土木工程学院',
            majors: ['土木工程', '地质工程', '港口航道与海岸工程']
          },
          {
            name: '机械与能源工程学院',
            majors: ['机械工程', '能源与动力工程', '智能制造工程']
          },
          {
            name: '经济与管理学院',
            majors: ['经济学', '金融学', '工商管理']
          }
        ]
      },
      {
        name: '天津大学',
        colleges: [
          {
            name: '计算机科学与技术学院',
            majors: ['计算机科学与技术', '软件工程', '人工智能']
          },
          {
            name: '电子信息工程学院',
            majors: ['电子信息工程', '通信工程', '集成电路设计与集成系统']
          },
          {
            name: '建筑学院',
            majors: ['建筑学', '城乡规划', '风景园林']
          },
          {
            name: '化工学院',
            majors: ['化学工程与工艺', '制药工程', '生物工程']
          },
          {
            name: '管理与经济学部',
            majors: ['工商管理', '会计学', '金融学']
          }
        ]
      },
      {
        name: '东南大学',
        colleges: [
          {
            name: '计算机科学与工程学院',
            majors: ['计算机科学与技术', '软件工程', '人工智能']
          },
          {
            name: '电子科学与工程学院',
            majors: ['电子科学与技术', '通信工程', '微电子科学与工程']
          },
          {
            name: '建筑学院',
            majors: ['建筑学', '城乡规划', '风景园林']
          },
          {
            name: '机械工程学院',
            majors: ['机械工程', '机器人工程', '工业设计']
          },
          {
            name: '经济管理学院',
            majors: ['经济学', '金融学', '工商管理']
          }
        ]
      },
      {
        name: '南开大学',
        colleges: [
          {
            name: '计算机与控制工程学院',
            majors: ['计算机科学与技术', '软件工程', '自动化']
          },
          {
            name: '电子信息与光学工程学院',
            majors: ['电子信息工程', '通信工程', '光电信息科学与工程']
          },
          {
            name: '经济学院',
            majors: ['经济学', '金融学', '国际经济与贸易']
          },
          {
            name: '商学院',
            majors: ['工商管理', '会计学', '市场营销']
          },
          {
            name: '文学院',
            majors: ['汉语言文学', '新闻学', '对外汉语']
          }
        ]
      },
      {
        name: '吉林大学',
        colleges: [
          {
            name: '计算机科学与技术学院',
            majors: ['计算机科学与技术', '软件工程', '人工智能']
          },
          {
            name: '电子科学与工程学院',
            majors: ['电子信息工程', '通信工程', '电子科学与技术']
          },
          {
            name: '汽车工程学院',
            majors: ['车辆工程', '能源与动力工程', '工业设计']
          },
          {
            name: '经济学院',
            majors: ['经济学', '金融学', '国际经济与贸易']
          },
          {
            name: '法学院',
            majors: ['法学', '知识产权法', '国际经济法']
          }
        ]
      },
      {
        name: '中南大学',
        colleges: [
          {
            name: '计算机学院',
            majors: ['计算机科学与技术', '软件工程', '人工智能']
          },
          {
            name: '信息科学与工程学院',
            majors: ['电子信息工程', '通信工程', '自动化']
          },
          {
            name: '材料科学与工程学院',
            majors: ['材料科学与工程', '材料物理', '材料化学']
          },
          {
            name: '湘雅医学院',
            majors: ['临床医学', '口腔医学', '预防医学']
          },
          {
            name: '商学院',
            majors: ['经济学', '金融学', '工商管理']
          }
        ]
      },
      {
        name: '厦门大学',
        colleges: [
          {
            name: '计算机科学与技术学院',
            majors: ['计算机科学与技术', '软件工程', '人工智能']
          },
          {
            name: '电子科学与技术学院',
            majors: ['电子信息工程', '通信工程', '微电子科学与工程']
          },
          {
            name: '经济学院',
            majors: ['经济学', '金融学', '国际经济与贸易']
          },
          {
            name: '管理学院',
            majors: ['工商管理', '会计学', '市场营销']
          },
          {
            name: '海洋与地球学院',
            majors: ['海洋科学', '海洋技术', '地球信息科学与技术']
          }
        ]
      },
      {
        name: '山东大学',
        colleges: [
          {
            name: '计算机科学与技术学院',
            majors: ['计算机科学与技术', '软件工程', '人工智能']
          },
          {
            name: '软件学院',
            majors: ['软件工程', '数字媒体技术', '网络空间安全']
          },
          {
            name: '电子信息工程学院',
            majors: ['电子信息工程', '通信工程', '集成电路设计与集成系统']
          },
          {
            name: '经济学院',
            majors: ['经济学', '金融学', '国际经济与贸易']
          },
          {
            name: '管理学院',
            majors: ['工商管理', '会计学', '市场营销']
          }
        ]
      },
      {
        name: '西北工业大学',
        colleges: [
          {
            name: '计算机学院',
            majors: ['计算机科学与技术', '软件工程', '人工智能']
          },
          {
            name: '电子信息学院',
            majors: ['电子信息工程', '通信工程', '微电子科学与工程']
          },
          {
            name: '航空学院',
            majors: ['航空航天工程', '飞行器设计与工程', '飞行器动力工程']
          },
          {
            name: '航海学院',
            majors: ['船舶与海洋工程', '海洋工程与技术', '水下机器人工程']
          },
          {
            name: '材料学院',
            majors: ['材料科学与工程', '材料物理', '材料化学']
          }
        ]
      },
      {
        name: '中国科学技术大学',
        colleges: [
          {
            name: '计算机科学与技术学院',
            majors: ['计算机科学与技术', '软件工程', '人工智能']
          },
          {
            name: '信息科学技术学院',
            majors: ['电子信息工程', '通信工程', '电子科学与技术']
          },
          {
            name: '物理学院',
            majors: ['物理学', '应用物理学', '天文学']
          },
          {
            name: '化学与材料科学学院',
            majors: ['化学', '材料科学与工程', '应用化学']
          },
          {
            name: '地球和空间科学学院',
            majors: ['地球物理学', '大气科学', '空间科学与技术']
          }
        ]
      },
      {
        name: '北京航空航天大学',
        colleges: [
          {
            name: '计算机学院',
            majors: ['计算机科学与技术', '软件工程', '人工智能']
          },
          {
            name: '电子信息工程学院',
            majors: ['电子信息工程', '通信工程', '电子科学与技术']
          },
          {
            name: '航空科学与工程学院',
            majors: ['飞行器设计与工程', '飞行器环境与生命保障工程', '飞行器动力工程']
          },
          {
            name: '自动化科学与电气工程学院',
            majors: ['自动化', '电气工程及其自动化', '智能电网信息工程']
          },
          {
            name: '机械工程及自动化学院',
            majors: ['机械工程', '机器人工程', '工业设计']
          }
        ]
      },
      {
        name: '北京理工大学',
        colleges: [
          {
            name: '计算机学院',
            majors: ['计算机科学与技术', '软件工程', '人工智能']
          },
          {
            name: '电子信息与电气工程学院',
            majors: ['电子信息工程', '通信工程', '微电子科学与工程']
          },
          {
            name: '机械与车辆学院',
            majors: ['机械工程', '车辆工程', '能源与动力工程']
          },
          {
            name: '材料学院',
            majors: ['材料科学与工程', '材料物理', '材料化学']
          },
          {
            name: '自动化学院',
            majors: ['自动化', '智能装备与系统', '智能制造工程']
          }
        ]
      },
      {
        name: '中国农业大学',
        colleges: [
          {
            name: '农学院',
            majors: ['农学', '植物保护', '种子科学与工程']
          },
          {
            name: '动物科技学院',
            majors: ['动物科学', '草业科学', '蚕学']
          },
          {
            name: '动物医学院',
            majors: ['动物医学', '动物药学', '动植物检疫']
          },
          {
            name: '食品科学与营养工程学院',
            majors: ['食品科学与工程', '食品质量与安全', '生物工程']
          },
          {
            name: '资源与环境学院',
            majors: ['环境科学与工程', '农业资源与环境', '水土保持与荒漠化防治']
          }
        ]
      },
      {
        name: '中央民族大学',
        colleges: [
          {
            name: '民族学与社会学学院',
            majors: ['民族学', '社会学', '社会工作']
          },
          {
            name: '文学院',
            majors: ['中国语言文学', '汉语言文学', '新闻学']
          },
          {
            name: '历史文化学院',
            majors: ['历史学', '考古学', '文物与博物馆学']
          },
          {
            name: '外国语学院',
            majors: ['英语', '俄语', '日语']
          },
          {
            name: '经济学院',
            majors: ['经济学', '金融学', '国际经济与贸易']
          }
        ]
      },
      {
        name: '北京师范大学',
        colleges: [
          {
            name: '文学院',
            majors: ['汉语言文学', '传播学', '编辑出版学']
          },
          {
            name: '教育学部',
            majors: ['教育学', '学前教育', '特殊教育']
          },
          {
            name: '心理学院',
            majors: ['心理学', '应用心理学']
          },
          {
            name: '数学科学学院',
            majors: ['数学与应用数学', '信息与计算科学', '统计学']
          },
          {
            name: '物理学系',
            majors: ['物理学', '应用物理学', '核物理']
          }
        ]
      },
      {
        name: '南开大学',
        colleges: [
          {
            name: '计算机学院',
            majors: ['计算机科学与技术', '软件工程', '人工智能']
          },
          {
            name: '经济学院',
            majors: ['经济学', '金融学', '国际经济与贸易']
          },
          {
            name: '商学院',
            majors: ['工商管理', '会计学', '市场营销']
          },
          {
            name: '数学科学学院',
            majors: ['数学与应用数学', '信息与计算科学', '统计学']
          },
          {
            name: '化学学院',
            majors: ['化学', '应用化学', '化学生物学']
          }
        ]
      },
      {
        name: '天津大学',
        colleges: [
          {
            name: '机械工程学院',
            majors: ['机械工程', '智能制造工程', '工业设计']
          },
          {
            name: '建筑学院',
            majors: ['建筑学', '城乡规划', '风景园林']
          },
          {
            name: '化工学院',
            majors: ['化学工程与工艺', '制药工程', '生物工程']
          },
          {
            name: '电子信息工程学院',
            majors: ['电子信息工程', '通信工程', '集成电路设计与集成系统']
          },
          {
            name: '材料科学与工程学院',
            majors: ['材料科学与工程', '材料化学', '材料物理']
          }
        ]
      },
      {
        name: '哈尔滨工业大学',
        colleges: [
          {
            name: '航天学院',
            majors: ['航空航天工程', '飞行器设计与工程', '探测制导与控制技术']
          },
          {
            name: '机电工程学院',
            majors: ['机械工程', '机器人工程', '工业工程']
          },
          {
            name: '材料科学与工程学院',
            majors: ['材料科学与工程', '材料物理', '材料化学']
          },
          {
            name: '计算机科学与技术学院',
            majors: ['计算机科学与技术', '软件工程', '人工智能']
          },
          {
            name: '电子与信息工程学院',
            majors: ['电子信息工程', '通信工程', '微电子科学与工程']
          }
        ]
      },
      {
        name: '复旦大学',
        colleges: [
          {
            name: '数学科学学院',
            majors: ['数学与应用数学', '信息与计算科学', '统计学']
          },
          {
            name: '计算机科学技术学院',
            majors: ['计算机科学与技术', '软件工程', '人工智能']
          },
          {
            name: '经济学院',
            majors: ['经济学', '金融学', '国际经济与贸易']
          },
          {
            name: '管理学院',
            majors: ['工商管理', '会计学', '市场营销']
          },
          {
            name: '新闻学院',
            majors: ['新闻学', '广播电视学', '广告学']
          }
        ]
      },
      {
        name: '同济大学',
        colleges: [
          {
            name: '建筑与城市规划学院',
            majors: ['建筑学', '城乡规划', '风景园林']
          },
          {
            name: '土木工程学院',
            majors: ['土木工程', '地质工程', '港口航道与海岸工程']
          },
          {
            name: '机械与能源工程学院',
            majors: ['机械工程', '能源与动力工程', '智能制造工程']
          },
          {
            name: '电子与信息工程学院',
            majors: ['计算机科学与技术', '电子信息工程', '通信工程']
          },
          {
            name: '经济与管理学院',
            majors: ['经济学', '金融学', '工商管理']
          }
        ]
      },
      {
        name: '上海交通大学',
        colleges: [
          {
            name: '船舶海洋与建筑工程学院',
            majors: ['船舶与海洋工程', '土木工程', '交通运输']
          },
          {
            name: '机械与动力工程学院',
            majors: ['机械工程', '能源与动力工程', '核工程与核技术']
          },
          {
            name: '电子信息与电气工程学院',
            majors: ['电子信息工程', '计算机科学与技术', '通信工程']
          },
          {
            name: '材料科学与工程学院',
            majors: ['材料科学与工程', '材料物理', '材料化学']
          },
          {
            name: '医学院',
            majors: ['临床医学', '基础医学', '预防医学']
          }
        ]
      },
      {
        name: '华东师范大学',
        colleges: [
          {
            name: '教育学部',
            majors: ['教育学', '学前教育', '特殊教育']
          },
          {
            name: '心理与认知科学学院',
            majors: ['心理学', '应用心理学']
          },
          {
            name: '中国语言文学系',
            majors: ['汉语言文学', '汉语言', '对外汉语']
          },
          {
            name: '历史学系',
            majors: ['历史学', '考古学', '文物与博物馆学']
          },
          {
            name: '数学系',
            majors: ['数学与应用数学', '信息与计算科学', '统计学']
          }
        ]
      },
      {
        name: '南京大学',
        colleges: [
          {
            name: '文学院',
            majors: ['中国语言文学', '汉语言文学', '新闻学']
          },
          {
            name: '历史学院',
            majors: ['历史学', '考古学', '文物与博物馆学']
          },
          {
            name: '哲学系',
            majors: ['哲学', '宗教学', '逻辑学']
          },
          {
            name: '商学院',
            majors: ['经济学', '金融学', '工商管理']
          },
          {
            name: '计算机科学与技术系',
            majors: ['计算机科学与技术', '软件工程', '人工智能']
          }
        ]
      },
      {
        name: '东南大学',
        colleges: [
          {
            name: '建筑学院',
            majors: ['建筑学', '城乡规划', '风景园林']
          },
          {
            name: '土木工程学院',
            majors: ['土木工程', '工程管理', '给排水科学与工程']
          },
          {
            name: '电子科学与工程学院',
            majors: ['电子科学与技术', '通信工程', '微电子科学与工程']
          },
          {
            name: '信息科学与工程学院',
            majors: ['电子信息工程', '自动化', '计算机科学与技术']
          },
          {
            name: '机械工程学院',
            majors: ['机械工程', '机器人工程', '工业设计']
          }
        ]
      },
      {
        name: '浙江大学',
        colleges: [
          {
            name: '计算机科学与技术学院',
            majors: ['计算机科学与技术', '软件工程', '人工智能']
          },
          {
            name: '机械工程学院',
            majors: ['机械工程', '机械电子工程', '工业工程']
          },
          {
            name: '材料科学与工程学院',
            majors: ['材料科学与工程', '材料物理', '材料化学']
          },
          {
            name: '电气工程学院',
            majors: ['电气工程及其自动化', '自动化', '智能电网信息工程']
          },
          {
            name: '经济学院',
            majors: ['经济学', '金融学', '国际经济与贸易']
          }
        ]
      },
      {
        name: '厦门大学',
        colleges: [
          {
            name: '经济学院',
            majors: ['经济学', '金融学', '国际经济与贸易']
          },
          {
            name: '管理学院',
            majors: ['工商管理', '会计学', '市场营销']
          },
          {
            name: '海洋与地球学院',
            majors: ['海洋科学', '海洋技术', '地球信息科学与技术']
          },
          {
            name: '化学化工学院',
            majors: ['化学', '化学工程与工艺', '化学生物学']
          },
          {
            name: '计算机科学与技术学院',
            majors: ['计算机科学与技术', '软件工程', '人工智能']
          }
        ]
      },
      {
        name: '山东大学',
        colleges: [
          {
            name: '文学院',
            majors: ['中国语言文学', '汉语言文学', '新闻学']
          },
          {
            name: '历史文化学院',
            majors: ['历史学', '考古学', '文物与博物馆学']
          },
          {
            name: '数学学院',
            majors: ['数学与应用数学', '信息与计算科学', '统计学']
          },
          {
            name: '计算机科学与技术学院',
            majors: ['计算机科学与技术', '软件工程', '人工智能']
          },
          {
            name: '材料科学与工程学院',
            majors: ['材料科学与工程', '材料物理', '材料化学']
          }
        ]
      },
      {
        name: '中国海洋大学',
        colleges: [
          {
            name: '海洋与大气学院',
            majors: ['海洋科学', '大气科学', '应用气象学']
          },
          {
            name: '水产学院',
            majors: ['水产养殖学', '海洋渔业科学与技术', '水族科学与技术']
          },
          {
            name: '食品科学与工程学院',
            majors: ['食品科学与工程', '食品质量与安全', '生物工程']
          },
          {
            name: '海洋生命学院',
            majors: ['生物科学', '生物技术', '生态学']
          },
          {
            name: '环境科学与工程学院',
            majors: ['环境科学', '环境工程', '环境生态工程']
          }
        ]
      },
      {
        name: '武汉大学',
        colleges: [
          {
            name: '文学院',
            majors: ['中国语言文学', '汉语言文学', '古典文献学']
          },
          {
            name: '历史学院',
            majors: ['历史学', '考古学', '世界史']
          },
          {
            name: '哲学学院',
            majors: ['哲学', '宗教学', '逻辑学']
          },
          {
            name: '经济与管理学院',
            majors: ['经济学', '金融学', '工商管理']
          },
          {
            name: '计算机学院',
            majors: ['计算机科学与技术', '软件工程', '人工智能']
          }
        ]
      },
      {
        name: '华中科技大学',
        colleges: [
          {
            name: '机械科学与工程学院',
            majors: ['机械工程', '机械电子工程', '工业工程']
          },
          {
            name: '电气与电子工程学院',
            majors: ['电气工程及其自动化', '自动化', '电子信息工程']
          },
          {
            name: '船舶与海洋工程学院',
            majors: ['船舶与海洋工程', '海洋工程与技术', '轮机工程']
          },
          {
            name: '材料科学与工程学院',
            majors: ['材料科学与工程', '材料物理', '材料化学']
          },
          {
            name: '计算机科学与技术学院',
            majors: ['计算机科学与技术', '软件工程', '人工智能']
          }
        ]
      },
      {
        name: '中南大学',
        colleges: [
          {
            name: '材料科学与工程学院',
            majors: ['材料科学与工程', '材料物理', '材料化学']
          },
          {
            name: '冶金与环境学院',
            majors: ['冶金工程', '环境工程', '新能源科学与工程']
          },
          {
            name: '机电工程学院',
            majors: ['机械工程', '机械电子工程', '工业工程']
          },
          {
            name: '信息科学与工程学院',
            majors: ['电子信息工程', '通信工程', '自动化']
          },
          {
            name: '湘雅医学院',
            majors: ['临床医学', '基础医学', '预防医学']
          }
        ]
      },
      {
        name: '中山大学',
        colleges: [
          {
            name: '岭南学院',
            majors: ['经济学', '金融学', '国际经济与贸易']
          },
          {
            name: '管理学院',
            majors: ['工商管理', '会计学', '市场营销']
          },
          {
            name: '材料科学与工程学院',
            majors: ['材料科学与工程', '材料物理', '材料化学']
          },
          {
            name: '电子与信息工程学院',
            majors: ['电子信息工程', '通信工程', '微电子科学与工程']
          },
          {
            name: '医学院',
            majors: ['临床医学', '基础医学', '预防医学']
          }
        ]
      },
      {
        name: '华南理工大学',
        colleges: [
          {
            name: '机械与汽车工程学院',
            majors: ['机械工程', '车辆工程', '能源与动力工程']
          },
          {
            name: '材料科学与工程学院',
            majors: ['材料科学与工程', '材料物理', '材料化学']
          },
          {
            name: '化学与化工学院',
            majors: ['化学工程与工艺', '制药工程', '应用化学']
          },
          {
            name: '自动化科学与工程学院',
            majors: ['自动化', '智能科学与技术', '机器人工程']
          },
          {
            name: '计算机科学与工程学院',
            majors: ['计算机科学与技术', '软件工程', '人工智能']
          }
        ]
      },
      {
        name: '四川大学',
        colleges: [
          {
            name: '文学与新闻学院',
            majors: ['汉语言文学', '新闻学', '广告学']
          },
          {
            name: '历史文化学院',
            majors: ['历史学', '考古学', '文物与博物馆学']
          },
          {
            name: '数学学院',
            majors: ['数学与应用数学', '信息与计算科学', '统计学']
          },
          {
            name: '计算机学院',
            majors: ['计算机科学与技术', '软件工程', '人工智能']
          },
          {
            name: '华西临床医学院',
            majors: ['临床医学', '口腔医学', '预防医学']
          }
        ]
      },
      {
        name: '重庆大学',
        colleges: [
          {
            name: '机械与运载工程学院',
            majors: ['机械工程', '车辆工程', '工业工程']
          },
          {
            name: '电气工程学院',
            majors: ['电气工程及其自动化', '智能电网信息工程', '能源互联网工程']
          },
          {
            name: '材料科学与工程学院',
            majors: ['材料科学与工程', '材料物理', '材料化学']
          },
          {
            name: '计算机学院',
            majors: ['计算机科学与技术', '软件工程', '人工智能']
          },
          {
            name: '建筑城规学院',
            majors: ['建筑学', '城乡规划', '风景园林']
          }
        ]
      },
      {
        name: '电子科技大学',
        colleges: [
          {
            name: '电子科学与工程学院',
            majors: ['电子科学与技术', '微电子科学与工程', '集成电路设计与集成系统']
          },
          {
            name: '信息与通信工程学院',
            majors: ['通信工程', '电子信息工程', '物联网工程']
          },
          {
            name: '计算机科学与工程学院',
            majors: ['计算机科学与技术', '软件工程', '人工智能']
          },
          {
            name: '自动化工程学院',
            majors: ['自动化', '智能科学与技术', '机器人工程']
          },
          {
            name: '机械与电气工程学院',
            majors: ['机械电子工程', '电气工程及其自动化', '工业工程']
          }
        ]
      },
      {
        name: '西安交通大学',
        colleges: [
          {
            name: '机械工程学院',
            majors: ['机械工程', '车辆工程', '工业设计']
          },
          {
            name: '能源与动力工程学院',
            majors: ['能源与动力工程', '核工程与核技术', '新能源科学与工程']
          },
          {
            name: '电气工程学院',
            majors: ['电气工程及其自动化', '智能电网信息工程', '能源互联网工程']
          },
          {
            name: '电子与信息学部',
            majors: ['电子科学与技术', '通信工程', '计算机科学与技术']
          },
          {
            name: '管理学院',
            majors: ['工商管理', '会计学', '金融学']
          }
        ]
      },
      {
        name: '西北工业大学',
        colleges: [
          {
            name: '航空学院',
            majors: ['航空航天工程', '飞行器设计与工程', '飞行器动力工程']
          },
          {
            name: '航天学院',
            majors: ['飞行器控制与信息工程', '探测制导与控制技术', '飞行器设计与工程']
          },
          {
            name: '航海学院',
            majors: ['船舶与海洋工程', '水声工程', '海洋工程与技术']
          },
          {
            name: '材料学院',
            majors: ['材料科学与工程', '材料物理', '材料化学']
          },
          {
            name: '计算机学院',
            majors: ['计算机科学与技术', '软件工程', '人工智能']
          }
        ]
      },
      {
        name: '兰州大学',
        colleges: [
          {
            name: '文学院',
            majors: ['汉语言文学', '戏剧影视文学', '秘书学']
          },
          {
            name: '历史文化学院',
            majors: ['历史学', '考古学', '文物与博物馆学']
          },
          {
            name: '数学与统计学院',
            majors: ['数学与应用数学', '统计学', '信息与计算科学']
          },
          {
            name: '信息科学与工程学院',
            majors: ['计算机科学与技术', '通信工程', '电子信息科学与技术']
          },
          {
            name: '生命科学学院',
            majors: ['生物科学', '生物技术', '生态学']
          }
        ]
      },
      {
        name: '暨南大学',
        colleges: [
          {
            name: '新闻与传播学院',
            majors: ['新闻学', '广播电视学', '广告学', '网络与新媒体']
          },
          {
            name: '经济学院',
            majors: ['经济学', '金融学', '国际经济与贸易', '统计学']
          },
          {
            name: '管理学院',
            majors: ['工商管理', '会计学', '市场营销', '财务管理']
          },
          {
            name: '信息科学技术学院',
            majors: ['计算机科学与技术', '软件工程', '电子信息工程']
          },
          {
            name: '药学院',
            majors: ['药学', '中药学', '生物制药']
          }
        ]
      },
      {
        name: '华南师范大学',
        colleges: [
          {
            name: '教育科学学院',
            majors: ['教育学', '学前教育', '特殊教育', '教育技术学']
          },
          {
            name: '心理学院',
            majors: ['心理学', '应用心理学']
          },
          {
            name: '文学院',
            majors: ['汉语言文学', '汉语国际教育', '秘书学']
          },
          {
            name: '数学科学学院',
            majors: ['数学与应用数学', '信息与计算科学', '统计学']
          },
          {
            name: '计算机学院',
            majors: ['计算机科学与技术', '软件工程', '人工智能']
          }
        ]
      },
      {
        name: '广东工业大学',
        colleges: [
          {
            name: '机械与汽车工程学院',
            majors: ['机械工程', '车辆工程', '智能制造工程']
          },
          {
            name: '自动化学院',
            majors: ['自动化', '机器人工程', '智能科学与技术']
          },
          {
            name: '计算机学院',
            majors: ['计算机科学与技术', '软件工程', '网络工程']
          },
          {
            name: '材料与能源学院',
            majors: ['材料科学与工程', '新能源科学与工程', '材料化学']
          },
          {
            name: '土木与交通工程学院',
            majors: ['土木工程', '交通工程', '城市地下空间工程']
          }
        ]
      },
      {
        name: '广州大学',
        colleges: [
          {
            name: '土木工程学院',
            majors: ['土木工程', '建筑环境与能源应用工程', '给排水科学与工程']
          },
          {
            name: '机械与电气工程学院',
            majors: ['机械设计制造及其自动化', '电气工程及其自动化', '机器人工程']
          },
          {
            name: '计算机科学与网络工程学院',
            majors: ['计算机科学与技术', '软件工程', '网络工程']
          },
          {
            name: '经济与统计学院',
            majors: ['经济学', '金融学', '统计学', '国际经济与贸易']
          },
          {
            name: '教育学院',
            majors: ['教育学', '应用心理学', '学前教育']
          }
        ]
      },
      {
        name: '华南农业大学',
        colleges: [
          {
            name: '农学院',
            majors: ['农学', '植物保护', '种子科学与工程']
          },
          {
            name: '动物科学学院',
            majors: ['动物科学', '动物医学', '水产养殖学']
          },
          {
            name: '食品学院',
            majors: ['食品科学与工程', '食品质量与安全', '生物工程']
          },
          {
            name: '林学与风景园林学院',
            majors: ['林学', '风景园林', '园林']
          },
          {
            name: '工程学院',
            majors: ['机械设计制造及其自动化', '电气工程及其自动化', '农业机械化及其自动化']
          }
        ]
      },
      {
        name: '南方医科大学',
        colleges: [
          {
            name: '第一临床医学院',
            majors: ['临床医学']
          },
          {
            name: '基础医学院',
            majors: ['基础医学', '生物技术']
          },
          {
            name: '药学院',
            majors: ['药学', '中药学', '药物制剂']
          },
          {
            name: '公共卫生学院',
            majors: ['预防医学', '妇幼保健医学', '卫生检验与检疫']
          },
          {
            name: '生物医学工程学院',
            majors: ['生物医学工程', '医学影像技术', '假肢矫形工程']
          }
        ]
      },
      {
        name: '广州中医药大学',
        colleges: [
          {
            name: '中医学院',
            majors: ['中医学', '针灸推拿学', '中医骨伤科学']
          },
          {
            name: '中药学院',
            majors: ['中药学', '中药资源与开发', '药学']
          },
          {
            name: '针灸康复临床医学院',
            majors: ['针灸推拿学', '康复治疗学', '中医康复学']
          },
          {
            name: '护理学院',
            majors: ['护理学']
          },
          {
            name: '人文与管理学院',
            majors: ['公共事业管理', '市场营销', '应用心理学']
          }
        ]
      },
      {
        name: '广东外语外贸大学',
        colleges: [
          {
            name: '英文学院',
            majors: ['英语', '商务英语']
          },
          {
            name: '东方语言文化学院',
            majors: ['日语', '韩语', '阿拉伯语', '印地语']
          },
          {
            name: '西方语言文化学院',
            majors: ['法语', '德语', '西班牙语', '俄语']
          },
          {
            name: '国际经济贸易学院',
            majors: ['国际经济与贸易', '经济学', '金融学']
          },
          {
            name: '商学院',
            majors: ['工商管理', '市场营销', '人力资源管理']
          }
        ]
      },
      {
        name: '广州医科大学',
        colleges: [
          {
            name: '第一临床学院',
            majors: ['临床医学']
          },
          {
            name: '第二临床学院',
            majors: ['临床医学']
          },
          {
            name: '基础医学院',
            majors: ['基础医学', '生物技术']
          },
          {
            name: '公共卫生学院',
            majors: ['预防医学', '食品卫生与营养学']
          },
          {
            name: '药学院',
            majors: ['药学', '临床药学']
          }
        ]
      }
    ],
    
    currentColleges: [], // 当前选中学校的学院列表
    currentMajors: [],  // 当前选中学院的专业列表
    
    // 选择器显示状态
    showSchoolSelector: false,
    showCollegeSelector: false,
    showMajorSelector: false,
    
    // 学校搜索相关
    schoolSearchText: '', // 搜索文本
    filteredSchools: [], // 过滤后的学校列表
    
    formStatus: {
      canSave: false,
      isSaving: false
    },
    
    userId: '' // 用户ID
  },
 
  onLoad: function() {
    console.log('编辑资料页加载完成');
    
    // 使用AuthManager检查登录状态
    const AuthManager = require('../../utils/auth.js');
    let token = AuthManager.getAccessToken();
    let authUserInfo = AuthManager.getUserInfo();
    
    console.log('onLoad登录检查 - token:', token);
    console.log('onLoad登录检查 - userInfo:', authUserInfo);
    
    // 尝试从其他位置获取token
    if (!token && authUserInfo) {
      console.log('token为空但有用户信息，尝试从本地存储获取');
      token = wx.getStorageSync('accessToken') || wx.getStorageSync('token') || wx.getStorageSync('loginToken');
      console.log('从本地存储获取的token:', token);
    }
    
    if (!authUserInfo) {
      console.log('用户信息为空，尝试从本地存储获取');
      authUserInfo = wx.getStorageSync('userInfo');
      console.log('从本地存储获取的userInfo:', authUserInfo);
    }
    
    // 如果仍然没有token或用户信息，才跳转登录
    if (!token || !authUserInfo) {
      console.log('登录状态检查失败 - token:', !!token, 'userInfo:', !!authUserInfo);
      wx.showToast({
        title: '请先登录',
        icon: 'none'
      });
      setTimeout(() => {
        wx.navigateTo({
          url: '/pages/login/login'
        });
      }, 1500);
      return;
    }
    
    // 获取用户信息（优先从AuthManager获取，其次从全局和本地存储）
    const userInfo = authUserInfo || app.globalData.userInfo || wx.getStorageSync('userInfo');
    if (userInfo) {
      // 处理头像URL，确保是完整路径
    let avatarUrl = userInfo.avatar_url || userInfo.avatar || '';
    if (avatarUrl && avatarUrl.startsWith('/') && !avatarUrl.startsWith('/images/')) {
      avatarUrl = `https://xwydservice.cn${avatarUrl}`;
    }
      
      this.setData({
        userId: userInfo.id,
        'formData.avatar_url': avatarUrl,
        'formData.name': userInfo.name || userInfo.real_name || userInfo.nickname || '',
        'formData.gender': userInfo.gender || 'male',
        'formData.phone': userInfo.phone || '',
        'formData.school': userInfo.school || '',
        'formData.college': userInfo.college || '',
        'formData.major': userInfo.major || '',
        'formData.studentId': userInfo.studentId || userInfo.student_id || '',
        'formData.bio': userInfo.bio || ''
      });
      
      console.log('用户信息加载成功:', userInfo);
      
      // 如果已选择学校，则初始化对应的学院和专业列表
      if (this.data.formData.school) {
        this.initSchoolData();
      }
    }
    
    this.checkFormValidity(); // 初始化表单有效性
  },
 
  // 初始化学校对应的学院和专业数据
  initSchoolData: function() {
    const { school, college } = this.data.formData;
    let colleges = [];
    let majors = [];
    
    // 查找对应的学校
    for (let schoolItem of this.data.schools) {
      if (schoolItem.name === school) {
        colleges = schoolItem.colleges || [];
        break;
      }
    }
    
    // 如果已有选择的学院，查找对应的专业
    if (college && colleges.length > 0) {
      for (let collegeItem of colleges) {
        if (collegeItem.name === college) {
          majors = collegeItem.majors || [];
          break;
        }
      }
    }
    
    this.setData({
      currentColleges: colleges,
      currentMajors: majors
    });
  },
 
  // 输入处理
  handleNameInput: function(e) {
    this.setData({
      'formData.name': e.detail.value
    }, () => this.checkFormValidity());
  },
  
  handlePhoneInput: function(e) {
    this.setData({
      'formData.phone': e.detail.value
    }, () => this.checkFormValidity());
  },
  
  handleStudentIdInput: function(e) {
    this.setData({
      'formData.studentId': e.detail.value
    }, () => this.checkFormValidity());
  },
 
  // 选择性别
  selectGender: function(e) {
    const gender = e.currentTarget.dataset.gender;
    this.setData({
      'formData.gender': gender
    }, () => this.checkFormValidity());
  },
 
  // 选择头像（修复版）
  chooseAvatar: function() {
    const that = this;
    
    // 获取AuthManager实例
    const AuthManager = require('../../utils/auth.js');
    
    // 检查登录状态
    let token = AuthManager.getAccessToken();
    let userInfo = AuthManager.getUserInfo();
    
    console.log('当前登录状态:', !!token);
    console.log('当前token:', token);
    console.log('当前用户信息:', userInfo);
    
    // 尝试从其他位置获取token
    if (!token && userInfo) {
      console.log('token为空但有用户信息，尝试从本地存储获取');
      token = wx.getStorageSync('accessToken') || wx.getStorageSync('token') || wx.getStorageSync('loginToken');
      console.log('从本地存储获取的token:', token);
    }
    
    if (!userInfo) {
      console.log('用户信息为空，尝试从本地存储获取');
      userInfo = wx.getStorageSync('userInfo');
      console.log('从本地存储获取的userInfo:', userInfo);
    }
    
    // 如果仍然没有token或用户信息，才跳转登录
    if (!token || !userInfo) {
      wx.showToast({
        title: '请先登录',
        icon: 'none',
        duration: 2000
      });
      setTimeout(() => {
        wx.navigateTo({
          url: '/pages/login/login'
        });
      }, 1500);
      return;
    }
    
    // 检查用户ID
    if (!that.data.userId) {
      wx.showToast({
        title: '用户信息不存在',
        icon: 'none',
        duration: 2000
      });
      return;
    }
    
    wx.chooseMedia({
      count: 1,
      mediaType: ['image'],
      sourceType: ['album', 'camera'],
      sizeType: ['compressed'], // 压缩图片
      success: function(res) {
        console.log('选择图片成功:', res);
        
        // 处理wx.chooseMedia的返回结构
        let tempFilePath = '';
        if (res.tempFiles && res.tempFiles.length > 0) {
          tempFilePath = res.tempFiles[0].tempFilePath;
        } else if (res.tempFilePaths && res.tempFilePaths.length > 0) {
          tempFilePath = res.tempFilePaths[0];
        } else {
          wx.showToast({
            title: '获取图片失败',
            icon: 'none',
            duration: 2000
          });
          return;
        }
        
        // 进一步压缩图片，确保文件大小符合服务器要求
        wx.compressImage({
          src: tempFilePath,
          quality: 60, // 较低的压缩质量，进一步减小文件大小
          success: (compressRes) => {
            console.log('图片二次压缩成功:', compressRes);
            
            // 显示上传中
            wx.showLoading({
              title: '上传中...',
              mask: true
            });
            
            // 上传压缩后的图片
            that.uploadAvatar(compressRes.tempFilePath);
          },
          fail: (compressErr) => {
            console.error('图片二次压缩失败:', compressErr);
            
            // 压缩失败，使用原图上传
            wx.showLoading({
              title: '上传中...',
              mask: true
            });
            
            that.uploadAvatar(tempFilePath);
          }
        });
      },
      fail: function(err) {
        console.error('选择图片失败:', err);
        
        let errorMsg = '选择图片失败';
        if (err.errMsg) {
          if (err.errMsg.includes('cancel')) {
            // 用户取消选择，不提示
            return;
          }
          if (err.errMsg.includes('auth')) {
            errorMsg = '需要授权访问相册和相机';
          }
        }
        
        wx.showToast({
          title: errorMsg,
          icon: 'none',
          duration: 2000
        });
      }
    });
  },
 
  // 上传头像
  uploadAvatar: function(filePath) {
    const that = this;
    
    // 使用AuthManager检查登录状态
    const AuthManager = require('../../utils/auth.js');
    let token = AuthManager.getAccessToken();
    
    // 尝试从其他位置获取token，确保token一致性
    if (!token) {
      const storedToken = app.globalData.token || wx.getStorageSync('accessToken') || wx.getStorageSync('token');
      // 处理token可能是对象的情况
      if (storedToken && typeof storedToken === 'object' && storedToken.access_token) {
        token = storedToken.access_token;
      } else {
        token = storedToken;
      }
    }
    
    console.log('开始上传头像:', filePath);
    console.log('使用的token:', token);
    
    if (!token) {
      try {
        wx.hideLoading();
      } catch (e) {
        console.error('隐藏loading失败:', e);
      }
      wx.showToast({
        title: '登录已过期，请重新登录',
        icon: 'none',
        duration: 2000
      });
      return;
    }
    
    // 使用统一的API上传方法，隐藏内部loading，使用外层loading
    api.uploadFile('/upload/image/', filePath, { type: 'avatar', hideLoading: true }, 'file')
      .then(res => {
        console.log('头像上传响应:', res);
        
        if (res.statusCode === 200 && res.data.code === 200) {
          // 处理头像URL，确保是完整路径
          let avatarUrl = res.data.data.url || filePath;
          
          // 如果头像URL是相对路径，添加基础URL
          if (avatarUrl && avatarUrl.startsWith('/')) {
            avatarUrl = `https://xwydservice.cn${avatarUrl}`;
          }
          
          // 更新头像显示
          that.setData({
            'formData.avatar_url': avatarUrl
          });
          
          // 更新本地用户信息
          const userInfo = app.globalData.userInfo || wx.getStorageSync('userInfo');
          if (userInfo) {
            userInfo.avatar_url = avatarUrl;
            app.setUserInfo(userInfo);
          }
          
          wx.showToast({
            title: '头像上传成功',
            icon: 'success',
            duration: 2000
          });
        } else {
          wx.showToast({
            title: res.data.msg || '上传失败',
            icon: 'none',
            duration: 2000
          });
        }
      })
      .catch(err => {
        console.error('头像上传失败:', err);
        
        let errorMsg = '上传失败';
        if (err.message) {
          errorMsg = err.message;
        }
        
        wx.showToast({
          title: errorMsg,
          icon: 'none',
          duration: 2000
        });
      })
      .finally(() => {
        // 不需要调用wx.hideLoading()，因为wx.showToast()会自动隐藏loading
        // 只有在没有调用wx.showToast()的情况下才需要调用wx.hideLoading()
      });
  },
 
  // 个人简介变更
  handleBioChange: function(e) {
    this.setData({
      'formData.bio': e.detail.value
    });
  },
 
  // 显示学校选择器
  showSchoolPicker: function() {
    // 初始化过滤后的学校列表为所有学校
    this.setData({
      showSchoolSelector: true,
      showCollegeSelector: false,
      showMajorSelector: false,
      schoolSearchText: '', // 清空搜索文本
      filteredSchools: [...this.data.schools] // 初始化过滤列表为所有学校
    });
  },
  
  // 学校搜索处理
  onSchoolSearch: function(e) {
    const searchText = e.detail.value.trim();
    let filteredSchools = [];
    
    if (searchText) {
      // 根据搜索文本过滤学校
      filteredSchools = this.data.schools.filter(school => {
        return school.name.includes(searchText) || 
               school.name.toLowerCase().includes(searchText.toLowerCase());
      });
    } else {
      // 搜索文本为空，显示所有学校
      filteredSchools = [...this.data.schools];
    }
    
    this.setData({
      schoolSearchText: searchText,
      filteredSchools: filteredSchools
    });
  },
  
  // 清除学校搜索
  clearSchoolSearch: function() {
    this.setData({
      schoolSearchText: '',
      filteredSchools: [...this.data.schools]
    });
  },
 
  // 学校选择完成事件处理
  onSchoolSelectComplete: function(e) {
    const { school, college, major } = e.detail;
    this.setData({
      'formData.school': school,
      'formData.college': college,
      'formData.major': major,
      showSchoolSelector: false
    }, () => this.checkFormValidity());
  },
  
  // 学校选择取消事件处理
  onSchoolSelectCancel: function() {
    this.setData({
      showSchoolSelector: false
    });
  },
 
  // 验证表单有效性（姓名必填，手机号可选但必须格式正确）
  checkFormValidity: function() {
    const { name, phone } = this.data.formData;
    const isPhoneValid = !phone || /^1[3-9]\d{9}$/.test(phone); // 手机号可选但必须格式正确
    const canSave = name && name.trim() && isPhoneValid;
    
    console.log('表单验证结果:', { name: !!name, phone: !!phone, isPhoneValid, canSave });
    
    this.setData({
      'formStatus.canSave': canSave
    });
  },
 
  // 保存资料
  saveProfile: function() {
    const that = this;
    const { formData } = this.data;
    
    // 获取用户信息用于获取用户ID
    const userInfo = app.globalData.userInfo || wx.getStorageSync('userInfo');
    
    if (!this.data.formStatus.canSave || this.data.formStatus.isSaving) {
      wx.showToast({
        title: '请填写完整信息',
        icon: 'none',
        duration: 1500
      });
      return;
    }
    
    this.setData({ 'formStatus.isSaving': true });
    
    // 准备更新数据
    const updateData = {
      id: userInfo?.id || '', // 确保包含用户ID
      avatar_url: formData.avatar_url,
      name: formData.name,
      phone: formData.phone,
      gender: formData.gender,
      school: formData.school,
      college: formData.college,
      major: formData.major,
      student_id: formData.studentId,
      bio: formData.bio
    };
    
    console.log('保存用户资料:', updateData);
    
    // 检查用户ID是否存在
    if (!updateData.id) {
      this.setData({ 'formStatus.isSaving': false });
      wx.showToast({
        title: '用户信息不完整，请重新登录',
        icon: 'none'
      });
      return;
    }
    
    // 使用api模块提供的updateUserInfo方法
    api.updateUserInfo(updateData)
      .then(response => {
        console.log('保存资料响应:', response);
        
        // 更新本地用户信息
        const updatedInfo = {
          ...userInfo,
          ...updateData
        };
        
        // 更新全局用户信息
        if (app.setUserInfo) {
          app.setUserInfo(updatedInfo);
        } else {
          app.globalData.userInfo = updatedInfo;
          wx.setStorageSync('userInfo', updatedInfo);
        }
        
        wx.showToast({
          title: '保存成功',
          icon: 'success'
        });
        
        setTimeout(() => {
          wx.navigateBack();
        }, 1500);
      })
      .catch(err => {
        console.error('保存资料失败:', err);
        
        let errorMsg = '保存失败，请重试';
        if (err.message) {
          errorMsg = err.message;
        } else if (err.msg) {
          errorMsg = err.msg;
        }
        
        wx.showToast({
          title: errorMsg,
          icon: 'none'
        });
      })
      .finally(() => {
        // 确保重置状态
        try {
          that.setData({ 'formStatus.isSaving': false });
        } catch (e) {
          console.error('清理状态失败:', e);
        }
      });
  },
 
  // 返回上一页
  navigateBack: function() {
    wx.navigateBack();
  }
});