
export interface DeviceItem {
  name: string;
  quantity: string;
  description: string;
}

export interface Scheme {
  id: string;
  title: string;
  planName: string;
  matchRate: number;
  price: number;
  features: string[];
  devices: DeviceItem[];
  valueProp: string;
  isRecommended?: boolean;
}

export interface StandardizedSolution {
  id: string;
  title: string;
  description: string;
  image: string;
  devices: DeviceItem[];
  tags: string[];
}

export interface Scenario {
  id: string;
  name: string;
  icon: string;
  solutions: StandardizedSolution[];
}

export enum SelectionMode {
  FOOLPROOF = 'FOOLPROOF',
  INTELLIGENT = 'INTELLIGENT'
}

export interface ProductRequirement {
  category: string;
  options: { label: string; mandatory: boolean }[];
}

export interface FormConfig {
  budget: number;
  area: number;
  shape: string;
  height: string;
  baseScene: string;
  subScene: string;
  selectedFeatures: string[];
}

export type IntelligentStep = 'BUDGET' | 'SPACE' | 'SCENE' | 'PRODUCT' | 'RESULT';

// --- Customer Module Types ---

export type CustomerGrade = '战略客户' | '普通客户' | '潜在客户';
export type CustomerType = '经销商' | '代理商' | '终端制造企业';

export interface Customer {
  id: string;
  name: string;
  type: CustomerType;
  industry: string;
  scale: string;
  contact: string;
  phone: string;
  grade: CustomerGrade;
  credentials: string[]; // e.g., ["营业执照", "准入认证"]
  hasOrderHistory: boolean;
  createdAt: string;
}

export interface CustomerRequirementRecord {
  id: string;
  customerId: string;
  title: string;
  content: string;
  tags: string[]; // e.g., ["材质要求", "4K显示", "极速交付"]
  procurementPreference: {
    material: string;
    spec: string;
    deliveryCycle: string;
  };
  status: '进行中' | '已转化' | '已归档';
  createdAt: string;
}
