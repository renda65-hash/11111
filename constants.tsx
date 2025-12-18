
import { Scenario, ProductRequirement } from './types';

export const SCENARIOS: Scenario[] = [
  {
    id: 'edu',
    name: '未来教育',
    icon: 'fa-graduation-cap',
    solutions: [
      {
        id: 'edu-std',
        title: '基础教育标准化方案',
        description: '适用于K12普教教室，包含智慧黑板、护眼灯光及基础录播系统，满足国家最新信息化教学标准。',
        image: 'https://images.unsplash.com/photo-1509062522246-3755977927d7?auto=format&fit=crop&q=80&w=800',
        tags: ['K12', '智慧黑板'],
        devices: [
          { name: '86寸智能交互黑板', quantity: '1 台', description: '高色域防眩光，支持粉笔书写' },
          { name: '护眼LED教室灯', quantity: '9 盏', description: '无频闪，RG0豁免级蓝光' },
          { name: '一体式录播终端', quantity: '1 台', description: '自动导播，云端同步' }
        ]
      },
      {
        id: 'edu-higher',
        title: '高校研讨型教室方案',
        description: '针对PBL教学设计，支持多屏互动+小组讨论终端，BYOD自持设备投屏，构建无围墙大学。',
        image: 'https://images.unsplash.com/photo-1523050335392-93851179ae72?auto=format&fit=crop&q=80&w=800',
        tags: ['高校', '研讨型'],
        devices: [
          { name: '小组协作屏 (55寸)', quantity: '6 台', description: '多端同步显示，独立讨论模式' },
          { name: '全向拾音麦克风', quantity: '4 个', description: '360度覆盖，智能降噪' },
          { name: '集中管控服务器', quantity: '1 台', description: '全域设备状态监控' }
        ]
      },
      {
        id: 'edu-home',
        title: '家庭学习空间套餐',
        description: '专为3-12岁儿童设计，护眼学习机+升降桌椅+AI伴学机器人，打造家庭沉浸式学习角。',
        image: 'https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9?auto=format&fit=crop&q=80&w=800',
        tags: ['家庭', '护眼'],
        devices: [
          { name: '护眼伴学平板', quantity: '1 台', description: '电子墨水屏技术，距离感应报警' },
          { name: '智能AI伴学灯', quantity: '1 台', description: '坐姿监控，语音百科答疑' },
          { name: '人体工学课桌椅', quantity: '1 套', description: '高度可调，久坐不累' }
        ]
      }
    ]
  },
  {
    id: 'office',
    name: '智慧办公',
    icon: 'fa-briefcase',
    solutions: [
      {
        id: 'off-standard',
        title: '标准视频会议室',
        description: '集成4K视讯终端与级联麦克风，适配中小型团队高效沟通。',
        image: 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&q=80&w=800',
        tags: ['视频会议', '高效'],
        devices: [
          { name: '4K云台摄像机', quantity: '1 台', description: '12倍光变，特写跟踪' },
          { name: '级联全向麦', quantity: '2 个', description: '8米超长拾音半径' }
        ]
      },
      {
        id: 'off-huddle',
        title: '协作式办公空间',
        description: '开放区快速会议方案，一键投屏，扫码带走会议记录。',
        image: 'https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&q=80&w=800',
        tags: ['开放办公', '轻协作'],
        devices: [
          { name: '移动会议支架屏', quantity: '1 台', description: '带脚轮，自由灵活移动' }
        ]
      }
    ]
  },
  {
    id: 'display',
    name: '商用显示',
    icon: 'fa-tv',
    solutions: [
      {
        id: 'disp-retail',
        title: '数字零售展厅',
        description: 'LED弧形大屏搭配交互橱窗，提升进店率与品牌调性。',
        image: 'https://images.unsplash.com/photo-1567401893414-76b7b1e5a7a5?auto=format&fit=crop&q=80&w=800',
        tags: ['零售', '视觉冲击'],
        devices: []
      }
    ]
  },
  { id: 'energy', name: '智慧储能', icon: 'fa-battery-full', solutions: [] },
  { id: 'auto', name: '汽车电子', icon: 'fa-car', solutions: [] }
];

export const SCENE_HIERARCHY: Record<string, string[]> = {
  '工业': ['工业培训室', '车间操作区', '仓储管理区', '设备监控室'],
  '教育': ['多媒体教室', '精品录播室', '创客实验室', '学术报告厅'],
  '办公': ['标准会议室', '董事会决策室', '开放协作区', '员工休息室']
};

export const PRODUCT_REQUIREMENTS: Record<string, ProductRequirement[]> = {
  '工业培训室': [
    { category: '显示设备', options: [{ label: '支持4K分辨率', mandatory: true }, { label: '高亮度显示', mandatory: false }] },
    { category: '交互设备', options: [{ label: '支持多人同时触控', mandatory: true }, { label: '无线同屏', mandatory: false }] },
    { category: '音响设备', options: [{ label: '数字扩音系统', mandatory: true }, { label: '级联全向麦', mandatory: false }] }
  ],
  '标准会议室': [
    { category: '显示设备', options: [{ label: '智能交互平板', mandatory: true }, { label: '防眩光屏', mandatory: false }] },
    { category: '视频设备', options: [{ label: '高清视频会议终端', mandatory: true }, { label: '人脸跟踪', mandatory: false }] },
    { category: '音频设备', options: [{ label: '全向拾音麦克风', mandatory: true }, { label: '智能降噪', mandatory: false }] }
  ]
};

export const UI_STRINGS = {
  loadingSteps: [
    "正在分析物理环境约束...",
    "正在检索最优供应链清单...",
    "正在平衡功能冗余与成本...",
    "正在计算最优预算组合方案...",
    "生成可视化拓扑连接图..."
  ]
};
