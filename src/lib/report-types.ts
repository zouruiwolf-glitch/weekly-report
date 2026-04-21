export interface Section {
  id: number;
  title: string;
  level: 1 | 2 | 3 | 4;
  content: string;
  hasProgress: boolean;
  progress: number;
  customColor: string | null;
  showPrefix: boolean;
  children: Section[];
}

export interface ReportData {
  title: string;
  department: string;
  period: string;
  sections: Section[];
}

export interface ColorScheme {
  id: string;
  name: string;
  colors: [string, string, string, string];
  bannerGradient: string;
}

export interface CustomTemplate {
  id: string;
  name: string;
  scheme: ColorScheme;
  bannerImage: string | null;
  createdAt: string;
}

export interface TemplateStyle {
  id: string;
  name: string;
  description: string;
  colors: [string, string, string, string];
  bannerGradient: string;
  bannerStyle: 'default' | 'wave' | 'card' | 'minimal';
  cardStyle: 'rounded' | 'square' | 'pill';
  shadowIntensity: 'none' | 'light' | 'medium' | 'heavy';
  borderRadius: string;
  usePatterns: boolean;
}

// 向后兼容：从 report-utils 重新导出工具函数
export {
  findSection,
  findParent,
  getLevelPrefix,
  getLevelLabel,
  getProgressColor,
} from './report-utils';

export const COLOR_SCHEMES: ColorScheme[] = [
  { id: 'blue', name: '智慧政务蓝', colors: ['#1A4B8C', '#3A6FB5', '#6B9AD4', '#B8D4F0'], bannerGradient: 'linear-gradient(135deg, #1A4B8C, #2E6AB0)' },
  { id: 'orange', name: '项目攻坚橙', colors: ['#C47A1A', '#D4942E', '#E0B060', '#F0D8A8'], bannerGradient: 'linear-gradient(135deg, #C47A1A, #D4942E)' },
  { id: 'green', name: '应用生态绿', colors: ['#2D7A3A', '#4A9B52', '#78B87E', '#B5D9B8'], bannerGradient: 'linear-gradient(135deg, #2D7A3A, #4A9B52)' },
  { id: 'red', name: '党建引领红', colors: ['#A81B2D', '#C03040', '#D46070', '#EAA8B0'], bannerGradient: 'linear-gradient(135deg, #A81B2D, #C03040)' },
  { id: 'purple', name: '科技创新紫', colors: ['#5B4AB8', '#7B68D8', '#9D8DE8', '#C8BEF4'], bannerGradient: 'linear-gradient(135deg, #5B4AB8, #7B68D8)' },
];

// 模板分类类型
export type TemplateCategory = 'colorful' | 'uniform';

// 板块不同色模板 - 每个板块独立配色，色彩丰富
export const COLORFUL_TEMPLATES: TemplateStyle[] = [
  {
    id: 'vibrant',
    name: '活力多彩',
    description: '高饱和度配色，适合创意团队和年轻化项目',
    colors: ['#4f46e5', '#2563eb', '#16a34a', '#d97706'],
    bannerGradient: 'linear-gradient(135deg, #4f46e5 0%, #2563eb 50%, #16a34a 100%)',
    bannerStyle: 'default',
    cardStyle: 'rounded',
    shadowIntensity: 'medium',
    borderRadius: '12px',
    usePatterns: true,
  },
  {
    id: 'pastel',
    name: '柔和马卡龙',
    description: '低饱和度马卡龙色系，温柔治愈风格',
    colors: ['#f472b6', '#a78bfa', '#60a5fa', '#34d399'],
    bannerGradient: 'linear-gradient(135deg, #f472b6 0%, #a78bfa 50%, #60a5fa 100%)',
    bannerStyle: 'wave',
    cardStyle: 'pill',
    shadowIntensity: 'light',
    borderRadius: '16px',
    usePatterns: true,
  },
  {
    id: 'nature',
    name: '自然清新',
    description: '大地色系与植物色调，环保健康主题',
    colors: ['#059669', '#0d9488', '#0891b2', '#65a30d'],
    bannerGradient: 'linear-gradient(135deg, #059669 0%, #0d9488 50%, #0891b2 100%)',
    bannerStyle: 'minimal',
    cardStyle: 'rounded',
    shadowIntensity: 'light',
    borderRadius: '10px',
    usePatterns: true,
  },
  {
    id: 'sunset',
    name: '日落暖橙',
    description: '暖色调渐变，夕阳余晖般的温暖氛围',
    colors: ['#ea580c', '#ca8a04', '#db2777', '#7c3aed'],
    bannerGradient: 'linear-gradient(135deg, #ea580c 0%, #ca8a04 50%, #db2777 100%)',
    bannerStyle: 'default',
    cardStyle: 'rounded',
    shadowIntensity: 'medium',
    borderRadius: '12px',
    usePatterns: true,
  },
  {
    id: 'ocean',
    name: '海洋深蓝',
    description: '深海蓝绿色系，沉稳专业的商务风格',
    colors: ['#1e40af', '#0369a1', '#0e7490', '#059669'],
    bannerGradient: 'linear-gradient(135deg, #1e40af 0%, #0369a1 50%, #0e7490 100%)',
    bannerStyle: 'default',
    cardStyle: 'square',
    shadowIntensity: 'medium',
    borderRadius: '8px',
    usePatterns: false,
  },
];

// 板块同色模板 - 统一色系，整体协调
export const UNIFORM_TEMPLATES: TemplateStyle[] = [
  {
    id: 'business-blue',
    name: '商务政务蓝',
    description: '经典政务蓝色系，正式稳重，适合政府和企业汇报',
    colors: ['#1e40af', '#3b82f6', '#60a5fa', '#93c5fd'],
    bannerGradient: 'linear-gradient(135deg, #1e40af 0%, #2563eb 100%)',
    bannerStyle: 'minimal',
    cardStyle: 'square',
    shadowIntensity: 'light',
    borderRadius: '4px',
    usePatterns: false,
  },
  {
    id: 'tech-dark',
    name: '深色科技',
    description: '深色背景配合蓝紫渐变，科技感十足',
    colors: ['#38bdf8', '#818cf8', '#a78bfa', '#c084fc'],
    bannerGradient: 'linear-gradient(135deg, #0f172a 0%, #1e3a8a 50%, #312e81 100%)',
    bannerStyle: 'default',
    cardStyle: 'rounded',
    shadowIntensity: 'heavy',
    borderRadius: '12px',
    usePatterns: true,
  },
  {
    id: 'elegant-purple',
    name: '优雅紫韵',
    description: '高贵紫色调，适合高端品牌和文化创意项目',
    colors: ['#7c3aed', '#8b5cf6', '#a78bfa', '#c4b5fd'],
    bannerGradient: 'linear-gradient(135deg, #581c87 0%, #7c3aed 50%, #8b5cf6 100%)',
    bannerStyle: 'wave',
    cardStyle: 'pill',
    shadowIntensity: 'medium',
    borderRadius: '16px',
    usePatterns: true,
  },
  {
    id: 'fresh-green',
    name: '清新绿意',
    description: '生机勃勃的绿色系，适合环保、健康和农业主题',
    colors: ['#15803d', '#22c55e', '#4ade80', '#86efac'],
    bannerGradient: 'linear-gradient(135deg, #14532d 0%, #15803d 50%, #22c55e 100%)',
    bannerStyle: 'default',
    cardStyle: 'rounded',
    shadowIntensity: 'light',
    borderRadius: '10px',
    usePatterns: true,
  },
  {
    id: 'warm-orange',
    name: '温暖橙光',
    description: '活力橙色系，适合教育、餐饮和创意产业',
    colors: ['#c2410c', '#f97316', '#fb923c', '#fdba74'],
    bannerGradient: 'linear-gradient(135deg, #9a3412 0%, #c2410c 50%, #f97316 100%)',
    bannerStyle: 'default',
    cardStyle: 'rounded',
    shadowIntensity: 'medium',
    borderRadius: '12px',
    usePatterns: true,
  },
];

// 合并所有模板（向后兼容）
export const TEMPLATE_STYLES: TemplateStyle[] = [...COLORFUL_TEMPLATES, ...UNIFORM_TEMPLATES];

// 获取模板分类
export function getTemplateCategory(templateId: string): TemplateCategory {
  return COLORFUL_TEMPLATES.some(t => t.id === templateId) ? 'colorful' : 'uniform';
}

// 多彩板块模板的配色方案 - 参考 ui-ux-pro-max 配色系统
export const COLORFUL_SECTION_COLORS = [
  // 活力多彩系列
  { bg: '#eef2ff', border: '#e0e7ff', header: '#4f46e5', name: '紫罗兰' },
  { bg: '#eff6ff', border: '#dbeafe', header: '#2563eb', name: '天蓝色' },
  { bg: '#f0fdf4', border: '#dcfce7', header: '#16a34a', name: '翠绿色' },
  { bg: '#fffbeb', border: '#fef3c7', header: '#d97706', name: '琥珀色' },
  { bg: '#fdf2f8', border: '#fce7f3', header: '#db2777', name: '玫红色' },
  { bg: '#f5f3ff', border: '#ede9fe', header: '#7c3aed', name: '紫水晶' },
  { bg: '#ecfeff', border: '#cffafe', header: '#0891b2', name: '青色' },
  { bg: '#fff7ed', border: '#ffedd5', header: '#ea580c', name: '橙色' },
  // 柔和马卡龙系列
  { bg: '#fdf2f8', border: '#fce7f3', header: '#f472b6', name: '樱花粉' },
  { bg: '#f5f3ff', border: '#ede9fe', header: '#a78bfa', name: '薰衣草' },
  { bg: '#eff6ff', border: '#dbeafe', header: '#60a5fa', name: '天空蓝' },
  { bg: '#f0fdf4', border: '#d1fae5', header: '#34d399', name: '薄荷绿' },
  { bg: '#fffbeb', border: '#fef3c7', header: '#fbbf24', name: '柠檬黄' },
  // 自然清新系列
  { bg: '#ecfdf5', border: '#d1fae5', header: '#059669', name: '森林绿' },
  { bg: '#f0fdfa', border: '#ccfbf1', header: '#0d9488', name: '青翠绿' },
  { bg: '#ecfeff', border: '#cffafe', header: '#0891b2', name: '湖蓝色' },
  { bg: '#f7fee7', border: '#ecfccb', header: '#65a30d', name: '草绿色' },
  // 日落暖橙系列
  { bg: '#fff7ed', border: '#ffedd5', header: '#ea580c', name: '夕阳橙' },
  { bg: '#fefce8', border: '#fef9c3', header: '#ca8a04', name: '金黄色' },
  { bg: '#fdf2f8', border: '#fce7f3', header: '#db2777', name: '玫瑰红' },
  { bg: '#f5f3ff', border: '#ede9fe', header: '#7c3aed', name: '葡萄紫' },
  // 海洋深蓝系列
  { bg: '#eff6ff', border: '#dbeafe', header: '#1e40af', name: '深海蓝' },
  { bg: '#f0f9ff', border: '#e0f2fe', header: '#0369a1', name: '海洋蓝' },
  { bg: '#ecfeff', border: '#cffafe', header: '#0e7490', name: '青碧色' },
  { bg: '#f0fdf4', border: '#dcfce7', header: '#059669', name: '海藻绿' },
];

export const COLOR_PALETTE = [
  '#1A4B8C', '#00838F', '#00695C', '#2D7A3A', '#C47A1A', '#D84315',
  '#A81B2D', '#AD1457', '#6A1B9A', '#5B4AB8', '#283593', '#1565C0',
  '#4E342E', '#455A64', '#37474F', '#263238', '#1A1A2E', '#000000',
];

export const DEFAULT_REPORT: ReportData = {
  title: '',
  department: '',
  period: '',
  sections: [
    {
      id: 1, title: '整体情况', level: 1,
      content: '本周主要推进云底座建设项目，完成市民云功能优化，知识中台接入工作按计划进行中。',
      hasProgress: false, progress: 0, customColor: null, showPrefix: true, children: [],
    },
    {
      id: 2, title: '工作动态', level: 1, content: '', hasProgress: false, progress: 0, customColor: null, showPrefix: true,
      children: [
        { id: 21, title: '3月3日 调研活动', level: 2, content: '陪同局长调研市民云运营中心，了解用户反馈情况。', hasProgress: false, progress: 0, customColor: null, showPrefix: false, children: [] },
        { id: 22, title: '3月4日 专题会议', level: 2, content: '参加4T项目推进会，汇报云底座建设进度。', hasProgress: false, progress: 0, customColor: null, showPrefix: false, children: [] },
      ],
    },
    {
      id: 3, title: '开发动态', level: 1, content: '', hasProgress: false, progress: 0, customColor: null, showPrefix: true,
      children: [
        {
          id: 31, title: '云底座', level: 2, content: '云底座基础设施建设稳步推进。', hasProgress: false, progress: 65, customColor: '#C47A1A', showPrefix: false,
          children: [
            {
              id: 311, title: '市民云', level: 3, content: '完成用户登录模块优化。', hasProgress: true, progress: 60, customColor: null, showPrefix: false,
              children: [
                { id: 3111, title: '登录接口', level: 4, content: '接口开发完成', hasProgress: true, progress: 0, customColor: null, showPrefix: false, children: [] },
                { id: 3112, title: 'UI优化', level: 4, content: '界面调整完成', hasProgress: true, progress: 0, customColor: null, showPrefix: false, children: [] },
              ],
            },
            { id: 312, title: '知识中台', level: 3, content: '接口对接中。', hasProgress: true, progress: 35, customColor: null, showPrefix: false, children: [] },
            { id: 313, title: '数据中台', level: 3, content: '数据清洗完成。', hasProgress: true, progress: 80, customColor: null, showPrefix: false, children: [] },
          ],
        },
        {
          id: 32, title: '应用终端', level: 2, content: '应用终端功能持续完善。', hasProgress: false, progress: 48, customColor: '#2D7A3A', showPrefix: false,
          children: [
            { id: 321, title: '应用基座', level: 3, content: '框架搭建完成。', hasProgress: true, progress: 50, customColor: null, showPrefix: false, children: [] },
            { id: 322, title: '本地生活', level: 3, content: '需求评审中。', hasProgress: true, progress: 45, customColor: null, showPrefix: false, children: [] },
          ],
        },
      ],
    },
  ],
};
