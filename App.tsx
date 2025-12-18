
import React, { useState, useEffect, useMemo } from 'react';
import { 
  SelectionMode, Scenario, FormConfig, Scheme, 
  StandardizedSolution, IntelligentStep, Customer, 
  CustomerGrade, CustomerType, CustomerRequirementRecord 
} from './types';
import { SCENARIOS, UI_STRINGS, SCENE_HIERARCHY, PRODUCT_REQUIREMENTS } from './constants';
import Modal from './components/Modal';
import { generateAIPackages, AIPackageRequest } from './services/geminiService';

// 定义系统主模块
type MainModule = 'home' | 'customer' | 'selection' | 'order' | 'inventory' | 'procurement' | 'aftersales';

const App: React.FC = () => {
  // 全局模块状态
  const [activeModule, setActiveModule] = useState<MainModule>('home');
  const [customerSubTab, setCustomerSubTab] = useState<'list' | 'requirements'>('list');
  
  // 选型模块内部状态
  const [mode, setMode] = useState<SelectionMode>(SelectionMode.FOOLPROOF);
  const [activeTabId, setActiveTabId] = useState<string>(SCENARIOS[0].id);
  const [activeStandardSolution, setActiveStandardSolution] = useState<StandardizedSolution | null>(null);
  const [activeScheme, setActiveScheme] = useState<Scheme | null>(null);
  const [intelligentStep, setIntelligentStep] = useState<IntelligentStep>('BUDGET');
  const [isGenerating, setIsGenerating] = useState(false);
  const [loadingTextIndex, setLoadingTextIndex] = useState(0);
  const [results, setResults] = useState<Scheme[]>([]);
  
  // 模拟客户数据
  const [customers, setCustomers] = useState<Customer[]>([
    {
      id: 'C001',
      name: '中建科教装备有限公司',
      type: '经销商',
      industry: '教育信息化',
      scale: '100-500人',
      contact: '张志诚',
      phone: '138****0011',
      grade: '战略客户',
      credentials: ['营业执照', 'ISO9001'],
      hasOrderHistory: true,
      createdAt: '2023-10-12'
    },
    {
      id: 'C002',
      name: '宏达精密智造',
      type: '终端制造企业',
      industry: '工业控制',
      scale: '1000人以上',
      contact: '王晓利',
      phone: '155****8899',
      grade: '潜在客户',
      credentials: ['营业执照'],
      hasOrderHistory: false,
      createdAt: '2024-01-05'
    }
  ]);

  // 模拟需求数据
  const [requirements, setRequirements] = useState<CustomerRequirementRecord[]>([
    {
      id: 'R001',
      customerId: 'C001',
      title: '智慧教室2.0升级专项',
      content: '需要支持4K高刷、全向拾音，对交付周期有严格要求，需在15天内完成。',
      tags: ['4K高刷', '极速交付', '教育'],
      procurementPreference: {
        material: '铝合金拉丝',
        spec: '86寸及以上',
        deliveryCycle: '15天'
      },
      status: '进行中',
      createdAt: '2024-02-10'
    }
  ]);

  const [form, setForm] = useState<FormConfig>({
    budget: 50000,
    area: 50,
    shape: '矩形',
    height: '2.5m-3m',
    baseScene: '教育',
    subScene: '多媒体教室',
    selectedFeatures: []
  });

  const [isAddingCustomer, setIsAddingCustomer] = useState(false);

  const currentScenario = useMemo(() => 
    SCENARIOS.find(s => s.id === activeTabId) || SCENARIOS[0]
  , [activeTabId]);

  useEffect(() => {
    let interval: any;
    if (isGenerating) {
      interval = setInterval(() => {
        setLoadingTextIndex(prev => (prev + 1) % UI_STRINGS.loadingSteps.length);
      }, 1200);
    }
    return () => clearInterval(interval);
  }, [isGenerating]);

  const handleGenerate = async () => {
    setIsGenerating(true);
    setResults([]);
    try {
      const geminiConfig: AIPackageRequest = {
        budget: form.budget, area: form.area, shape: form.shape,
        scene: `${form.baseScene}-${form.subScene}`, requirements: form.selectedFeatures
      };
      const packages = await generateAIPackages(geminiConfig);
      setResults(packages);
      setIntelligentStep('RESULT');
    } catch (error) {
      alert('AI 生成失败，请确保 API Key 有效。');
    } finally {
      setIsGenerating(false);
    }
  };

  const mainModules = [
    { id: 'customer', name: '客户管理模块', icon: 'fa-users-gear' },
    { id: 'selection', name: '产品选型配单模块', icon: 'fa-microchip' },
    { id: 'order', name: '订单与销售管理', icon: 'fa-file-invoice-dollar' },
    { id: 'inventory', name: '库存与供应链', icon: 'fa-boxes-stacked' },
    { id: 'procurement', name: '采购与生产管理', icon: 'fa-industry' },
    { id: 'aftersales', name: '售后资产管理', icon: 'fa-screwdriver-wrench' },
  ];

  return (
    <div className="min-h-screen flex flex-col font-sans bg-slate-50/50">
      {/* 1. 顶部导航 */}
      <header className="h-14 bg-white border-b sticky top-0 z-[60] px-6 lg:px-12 flex items-center justify-between shadow-sm">
        <div className="flex items-center gap-2 cursor-pointer" onClick={() => setActiveModule('home')}>
          <div className="w-8 h-8 bg-red-600 rounded-lg flex items-center justify-center text-white shadow-md">
            <i className="fas fa-cube text-sm"></i>
          </div>
          <span className="font-black text-base tracking-tighter text-slate-800 uppercase">Intelligent Enterprise OS</span>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 bg-slate-100 px-3 py-1 rounded-full text-[10px] font-black text-slate-500">
             <span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse"></span>
             SYSTEM_STABLE
          </div>
          <button className="flex items-center gap-2 px-3 py-1.5 rounded-full hover:bg-slate-100 transition-all">
            <span className="text-[10px] font-black text-slate-700">SUPER_ADMIN</span>
            <i className="fas fa-circle-user text-slate-400"></i>
          </button>
        </div>
      </header>

      {/* 2. 模块选择横栏 */}
      <nav className="bg-white border-b px-6 lg:px-12 sticky top-14 z-50">
        <div className="max-w-7xl mx-auto flex items-center h-16 overflow-x-auto no-scrollbar gap-2">
          {mainModules.map(m => (
            <button
              key={m.id}
              onClick={() => setActiveModule(m.id as MainModule)}
              className={`flex-shrink-0 flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-black transition-all border-2 ${activeModule === m.id ? 'bg-red-50 border-red-200 text-red-600 shadow-sm' : 'border-transparent text-slate-400 hover:text-slate-600 hover:bg-slate-50'}`}
            >
              <i className={`fas ${m.icon} ${activeModule === m.id ? 'scale-110' : 'opacity-50'}`}></i>
              {m.name}
            </button>
          ))}
        </div>
      </nav>

      {/* 3. 面包屑与快捷操作 */}
      <div className="px-6 lg:px-12 py-3 bg-slate-50 border-b flex items-center justify-between">
        <div className="max-w-7xl flex items-center text-[9px] font-black text-slate-300 uppercase tracking-widest gap-2">
          <span className="hover:text-red-600 transition-colors cursor-pointer" onClick={() => setActiveModule('home')}>首页</span>
          <i className="fas fa-chevron-right text-[7px] opacity-50"></i>
          <span className="text-slate-800">{mainModules.find(m => m.id === activeModule)?.name || '控制台'}</span>
        </div>
        {activeModule === 'customer' && (
           <button 
             onClick={() => setIsAddingCustomer(true)}
             className="bg-red-600 text-white text-[10px] font-black px-4 py-1.5 rounded-full shadow-lg shadow-red-200 hover:bg-red-700 transition-all"
           >
             + 新增客户资料
           </button>
        )}
      </div>

      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-12 py-8">
        
        {/* 情况 A: 首页全景看板 */}
        {activeModule === 'home' && (
          <div className="animate-in fade-in zoom-in-95 duration-700">
            <div className="text-center mb-10">
              <h2 className="text-3xl font-black text-slate-800 tracking-tight mb-2">数字化选型与全链路协同平台</h2>
              <p className="text-slate-400 font-bold text-[10px] uppercase tracking-widest">Enterprise Lifecycle Management Platform</p>
            </div>
            <div className="bg-slate-900 rounded-[3rem] p-1.5 shadow-2xl overflow-hidden relative group">
              <div className="aspect-[21/9] bg-[#0c1015] rounded-[2.8rem] relative overflow-hidden flex items-center justify-center">
                 <div className="absolute inset-0 opacity-10" style={{backgroundImage: 'linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)', backgroundSize: '50px 50px'}}></div>
                 <div className="relative z-10 grid grid-cols-3 gap-10 w-4/5">
                    <div className="p-8 bg-white/5 backdrop-blur-md rounded-[2rem] border border-white/10 space-y-4">
                       <div className="text-white/30 text-[9px] font-black uppercase">今日活跃客户</div>
                       <div className="text-white text-4xl font-black">128</div>
                       <div className="h-1 w-full bg-white/10 rounded-full overflow-hidden"><div className="w-3/4 h-full bg-red-500"></div></div>
                    </div>
                    <div className="p-8 bg-white/5 backdrop-blur-md rounded-[2rem] border border-white/10 space-y-4">
                       <div className="text-white/30 text-[9px] font-black uppercase">待处理需求包</div>
                       <div className="text-white text-4xl font-black">42</div>
                       <div className="flex gap-1 items-center">
                          {[1,2,3,4,5,6,7].map(i => <div key={i} className="flex-1 h-6 bg-red-500/20 rounded-sm"></div>)}
                       </div>
                    </div>
                    <div className="p-8 bg-white/5 backdrop-blur-md rounded-[2rem] border border-white/10 space-y-4">
                       <div className="text-white/30 text-[9px] font-black uppercase">供应链负载</div>
                       <div className="text-green-400 text-4xl font-black">Normal</div>
                       <div className="text-white/40 text-[10px] font-mono">STABLE_CONNECTIVITY: 99.9%</div>
                    </div>
                 </div>
              </div>
            </div>
            <div className="grid grid-cols-4 gap-6 mt-10">
               {['精准获客', 'AI配单', '柔性制造', '闭环服务'].map((label, i) => (
                 <div key={i} className="bg-white p-6 rounded-3xl border border-slate-100 flex flex-col items-center text-center">
                   <div className="w-10 h-10 bg-slate-50 rounded-xl flex items-center justify-center text-red-600 mb-4 text-sm"><i className={`fas ${['fa-bullseye', 'fa-wand-sparkles', 'fa-gears', 'fa-headset'][i]}`}></i></div>
                   <span className="font-black text-slate-800 text-xs">{label}</span>
                 </div>
               ))}
            </div>
          </div>
        )}

        {/* 情况 B: 客户管理模块 */}
        {activeModule === 'customer' && (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
            {/* 子选项卡 */}
            <div className="flex gap-6 mb-8 border-b border-slate-100">
              <button 
                onClick={() => setCustomerSubTab('list')}
                className={`pb-4 text-xs font-black uppercase tracking-widest relative ${customerSubTab === 'list' ? 'text-red-600' : 'text-slate-400'}`}
              >
                客户资料库
                {customerSubTab === 'list' && <span className="absolute bottom-0 left-0 w-full h-0.5 bg-red-600 rounded-full"></span>}
              </button>
              <button 
                onClick={() => setCustomerSubTab('requirements')}
                className={`pb-4 text-xs font-black uppercase tracking-widest relative ${customerSubTab === 'requirements' ? 'text-red-600' : 'text-slate-400'}`}
              >
                需求分析与追踪
                {customerSubTab === 'requirements' && <span className="absolute bottom-0 left-0 w-full h-0.5 bg-red-600 rounded-full"></span>}
              </button>
            </div>

            {customerSubTab === 'list' ? (
              <div className="bg-white rounded-[2rem] shadow-sm border border-slate-100 overflow-hidden">
                <table className="w-full text-left">
                  <thead className="bg-slate-50 border-b border-slate-100">
                    <tr>
                      <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">企业基础信息</th>
                      <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">资质 / 标签</th>
                      <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">联系人</th>
                      <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest text-center">操作</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {customers.map(c => (
                      <tr key={c.id} className="hover:bg-slate-50 transition-colors group">
                        <td className="px-8 py-6">
                          <div className="flex flex-col gap-1">
                            <span className="font-black text-slate-800 text-sm group-hover:text-red-600 transition-colors">{c.name}</span>
                            <div className="flex gap-2 text-[10px] text-slate-400 font-bold">
                              <span>{c.type}</span>
                              <span className="opacity-30">|</span>
                              <span>{c.industry}</span>
                              <span className="opacity-30">|</span>
                              <span>规模: {c.scale}</span>
                            </div>
                          </div>
                        </td>
                        <td className="px-8 py-6">
                          <div className="flex flex-wrap gap-1.5">
                            <span className={`px-2 py-0.5 rounded text-[9px] font-black ${c.grade === '战略客户' ? 'bg-red-50 text-red-600' : c.grade === '普通客户' ? 'bg-blue-50 text-blue-600' : 'bg-slate-100 text-slate-400'}`}>
                               {c.grade}
                            </span>
                            {c.credentials.map(cred => (
                              <span key={cred} className="px-2 py-0.5 bg-green-50 text-green-600 rounded text-[9px] font-black border border-green-100">
                                <i className="fas fa-certificate mr-1"></i>{cred}
                              </span>
                            ))}
                          </div>
                        </td>
                        <td className="px-8 py-6">
                          <div className="flex flex-col">
                            <span className="text-xs font-black text-slate-700">{c.contact}</span>
                            <span className="text-[10px] text-slate-400 font-mono">{c.phone}</span>
                          </div>
                        </td>
                        <td className="px-8 py-6">
                          <div className="flex items-center justify-center gap-4">
                             <button className="text-slate-400 hover:text-blue-600 transition-colors"><i className="fas fa-edit"></i></button>
                             <button className="text-slate-400 hover:text-red-600 transition-colors"><i className="fas fa-trash"></i></button>
                             <button 
                               onClick={() => { setActiveModule('selection'); /* Pre-fill context maybe? */ }}
                               className="bg-slate-800 text-white px-3 py-1 rounded-lg text-[10px] font-black hover:bg-red-600 transition-all"
                             >
                               开始配单
                             </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="space-y-6">
                {requirements.map(r => {
                  const customer = customers.find(c => c.id === r.customerId);
                  return (
                    <div key={r.id} className="bg-white rounded-3xl p-8 border border-slate-100 shadow-sm hover:shadow-md transition-all">
                       <div className="flex justify-between items-start mb-6">
                         <div className="space-y-1">
                           <div className="flex items-center gap-3">
                              <h3 className="text-xl font-black text-slate-800">{r.title}</h3>
                              <span className="px-2 py-0.5 bg-orange-50 text-orange-600 text-[9px] font-black rounded border border-orange-100 uppercase">{r.status}</span>
                           </div>
                           <p className="text-[10px] font-bold text-slate-400">客户: {customer?.name} | 发起于 {r.createdAt}</p>
                         </div>
                         <div className="flex gap-2">
                           {r.tags.map(t => <span key={t} className="px-3 py-1 bg-slate-50 text-slate-500 rounded-full text-[9px] font-black border border-slate-100">#{t}</span>)}
                         </div>
                       </div>
                       
                       <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                         <div className="md:col-span-2 space-y-4">
                            <div className="bg-slate-50/50 p-5 rounded-2xl border border-dashed border-slate-200">
                               <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">需求描述</h4>
                               <p className="text-xs text-slate-600 leading-relaxed italic">{r.content}</p>
                            </div>
                         </div>
                         <div className="bg-slate-50 p-5 rounded-2xl border border-slate-100 space-y-4">
                            <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest">采购偏好配置</h4>
                            <div className="space-y-3">
                               <div className="flex justify-between text-[10px] font-bold">
                                 <span className="text-slate-400">外观材质:</span>
                                 <span className="text-slate-700">{r.procurementPreference.material}</span>
                               </div>
                               <div className="flex justify-between text-[10px] font-bold">
                                 <span className="text-slate-400">规格偏好:</span>
                                 <span className="text-slate-700">{r.procurementPreference.spec}</span>
                               </div>
                               <div className="flex justify-between text-[10px] font-bold">
                                 <span className="text-slate-400">交付周期:</span>
                                 <span className="text-red-500">{r.procurementPreference.deliveryCycle}</span>
                               </div>
                            </div>
                         </div>
                       </div>

                       <div className="mt-8 pt-6 border-t flex justify-end gap-3">
                         <button className="px-5 py-2 rounded-xl border border-slate-200 text-xs font-black text-slate-500 hover:bg-slate-50 transition-all">更新追踪记录</button>
                         <button 
                            onClick={() => setActiveModule('selection')}
                            className="px-5 py-2 bg-red-600 text-white rounded-xl text-xs font-black shadow-lg shadow-red-100 hover:bg-red-700 transition-all"
                         >
                            转入 AI 辅助配单
                         </button>
                       </div>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        )}

        {/* 情况 C: 产品选型配单模块 */}
        {activeModule === 'selection' && (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="flex flex-col items-center mb-12 text-center">
              <h1 className="text-3xl font-black text-slate-800 tracking-tight mb-8">
                {mode === SelectionMode.FOOLPROOF ? '行业标准化选型' : 'AI 参数化智能定制'}
              </h1>
              <div className="inline-flex bg-slate-200/40 backdrop-blur-md rounded-full p-1 border border-white shadow-inner">
                <button 
                  onClick={() => setMode(SelectionMode.FOOLPROOF)}
                  className={`px-12 py-2.5 rounded-full text-xs font-black transition-all ${mode === SelectionMode.FOOLPROOF ? 'bg-white text-red-600 shadow-xl' : 'text-slate-500 hover:text-slate-700'}`}
                >
                  标准化方案库
                </button>
                <button 
                  onClick={() => { setMode(SelectionMode.INTELLIGENT); setIntelligentStep('BUDGET'); }}
                  className={`px-12 py-2.5 rounded-full text-xs font-black transition-all ${mode === SelectionMode.INTELLIGENT ? 'bg-white text-red-600 shadow-xl' : 'text-slate-500 hover:text-slate-700'}`}
                >
                  AI 智能配单
                </button>
              </div>
            </div>

            {mode === SelectionMode.FOOLPROOF ? (
              <div className="animate-in fade-in duration-500">
                <div className="flex justify-center mb-12 border-b border-slate-100">
                  <div className="flex gap-14 overflow-x-auto no-scrollbar">
                    {SCENARIOS.map(s => (
                      <button key={s.id} onClick={() => setActiveTabId(s.id)} className={`pb-5 text-sm font-black uppercase tracking-widest transition-all relative ${activeTabId === s.id ? 'text-red-600' : 'text-slate-400 hover:text-slate-600'}`}>
                        {s.name}
                        {activeTabId === s.id && <span className="absolute bottom-0 left-0 w-full h-1 bg-red-600 rounded-t-full shadow-lg shadow-red-200"></span>}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
                  {currentScenario.solutions.map(solution => (
                    <div key={solution.id} className="bg-white rounded-[2rem] overflow-hidden shadow-sm hover:shadow-2xl transition-all group flex flex-col border border-slate-50">
                      <div className="aspect-[16/9] overflow-hidden relative">
                        <img src={solution.image} alt={solution.title} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-1000" />
                        <div className="absolute inset-0 card-gradient-overlay opacity-80"></div>
                        <div className="absolute bottom-4 left-6 flex flex-wrap gap-2">
                           {solution.tags.map(tag => <span key={tag} className="text-[9px] font-black bg-white/20 backdrop-blur-md text-white px-3 py-1 rounded-full uppercase tracking-tighter border border-white/20">{tag}</span>)}
                        </div>
                      </div>
                      <div className="p-10 flex-1 flex flex-col">
                        <h3 className="text-2xl font-black text-slate-800 mb-4">{solution.title}</h3>
                        <p className="text-slate-500 text-sm leading-relaxed mb-10 flex-1 font-medium italic">{solution.description}</p>
                        <button onClick={() => setActiveStandardSolution(solution)} className="w-full py-4 rounded-2xl bg-slate-50 text-slate-800 font-black text-xs flex items-center justify-center gap-2 hover:bg-red-600 hover:text-white transition-all shadow-sm">点击进入配置选配 <i className="fas fa-arrow-right"></i></button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="max-w-4xl mx-auto">
                <div className="flex items-center justify-between mb-20 relative px-4">
                   <div className="absolute top-1/2 left-0 w-full h-0.5 bg-slate-200/50 -translate-y-1/2 z-0"></div>
                   {['BUDGET', 'SPACE', 'SCENE', 'PRODUCT'].map((step, idx) => {
                     const stepLabels = ['设置预算', '物理空间', '业务场景', '功能需求'];
                     const activeIdx = ['BUDGET', 'SPACE', 'SCENE', 'PRODUCT', 'RESULT'].indexOf(intelligentStep);
                     return (
                       <div key={step} className="relative z-10 flex flex-col items-center gap-4">
                         <div className={`w-12 h-12 rounded-2xl flex items-center justify-center font-black text-sm transition-all duration-700 border-2 ${activeIdx >= idx ? 'bg-red-600 text-white border-red-600 shadow-xl shadow-red-100' : 'bg-white border-slate-100 text-slate-300 shadow-sm'}`}>
                            {activeIdx > idx ? <i className="fas fa-check"></i> : idx + 1}
                         </div>
                         <span className={`text-[10px] font-black uppercase tracking-widest ${activeIdx >= idx ? 'text-slate-800' : 'text-slate-300'}`}>{stepLabels[idx]}</span>
                       </div>
                     )
                   })}
                </div>
                {intelligentStep === 'BUDGET' && (
                  <div className="animate-in fade-in slide-in-from-right-4 duration-300">
                    <div className="bg-white p-10 rounded-[2rem] shadow-sm border border-slate-100 mb-8 space-y-6">
                      <div className="space-y-2"><label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">项目总预算 (CNY)</label>
                      <input type="number" value={form.budget} onChange={(e) => setForm({...form, budget: Number(e.target.value)})} className="w-full h-16 bg-slate-50 border-2 border-slate-100 rounded-2xl px-6 font-black text-2xl text-slate-800 focus:border-red-600 transition-all outline-none" /></div>
                      <div className="grid grid-cols-2 gap-4">
                        {[30000, 50000, 100000, 200000].map(val => <button key={val} onClick={() => setForm({...form, budget: val})} className={`py-4 rounded-xl font-bold text-xs transition-all ${form.budget === val ? 'bg-red-600 text-white shadow-lg' : 'bg-white border-2 border-slate-100 text-slate-500 hover:border-red-200'}`}>¥{(val/10000).toFixed(1)} 万 {val === 30000 ? '(标准)' : val === 200000 ? '(极致)' : ''}</button>)}
                      </div>
                    </div>
                    <button onClick={() => setIntelligentStep('SPACE')} className="w-full h-14 bg-slate-900 text-white rounded-2xl font-black text-sm hover:bg-slate-800 transition-all flex items-center justify-center gap-2">下一步：配置物理空间 <i className="fas fa-arrow-right text-[10px]"></i></button>
                  </div>
                )}
                {intelligentStep === 'SPACE' && (
                  <div className="animate-in fade-in slide-in-from-right-4 duration-300">
                    <div className="bg-white p-10 rounded-[2rem] shadow-sm border border-slate-100 mb-8 space-y-8">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        <div className="space-y-2"><label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">空间面积 (㎡)</label>
                        <input type="number" value={form.area} onChange={(e) => setForm({...form, area: Number(e.target.value)})} className="w-full h-14 bg-slate-50 border-2 border-slate-100 rounded-xl px-6 font-bold text-slate-800 focus:border-red-600 transition-all outline-none" /></div>
                        <div className="space-y-2"><label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">空间形状</label>
                        <div className="flex gap-2">{['矩形', '圆形', '不规则'].map(s => <button key={s} onClick={() => setForm({...form, shape: s})} className={`flex-1 h-14 rounded-xl font-bold text-xs transition-all ${form.shape === s ? 'bg-red-600 text-white' : 'bg-slate-50 border-2 border-slate-100'}`}>{s}</button>)}</div></div>
                      </div>
                    </div>
                    <div className="flex gap-4">
                      <button onClick={() => setIntelligentStep('BUDGET')} className="flex-1 h-14 border-2 border-slate-200 rounded-2xl font-black text-sm text-slate-500">上一步</button>
                      <button onClick={() => setIntelligentStep('SCENE')} className="flex-[2] h-14 bg-slate-900 text-white rounded-2xl font-black text-sm">下一步</button>
                    </div>
                  </div>
                )}
                {intelligentStep === 'SCENE' && (
                  <div className="animate-in fade-in slide-in-from-right-4 duration-300">
                    <div className="bg-white p-10 rounded-[2rem] shadow-sm border border-slate-100 mb-8 space-y-10">
                      <div className="space-y-4"><label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">基础场景类别</label>
                      <div className="grid grid-cols-3 gap-4">{Object.keys(SCENE_HIERARCHY).map(base => <button key={base} onClick={() => setForm({...form, baseScene: base, subScene: SCENE_HIERARCHY[base][0]})} className={`py-4 rounded-xl font-black transition-all ${form.baseScene === base ? 'bg-red-600 text-white' : 'bg-slate-50 border-2 border-slate-100 text-slate-500'}`}>{base}</button>)}</div></div>
                    </div>
                    <div className="flex gap-4">
                      <button onClick={() => setIntelligentStep('SPACE')} className="flex-1 h-14 border-2 border-slate-200 rounded-2xl font-black text-sm text-slate-500">上一步</button>
                      <button onClick={() => setIntelligentStep('PRODUCT')} className="flex-[2] h-14 bg-slate-900 text-white rounded-2xl font-black text-sm">下一步</button>
                    </div>
                  </div>
                )}
                {intelligentStep === 'PRODUCT' && (
                  <div className="animate-in fade-in slide-in-from-right-4 duration-300">
                    <div className="bg-white p-10 rounded-[2rem] shadow-sm border border-slate-100 mb-8">
                       <p className="text-center py-10 text-slate-400 font-bold italic">基于您的场景，AI 已为您预选了核心指标。点击生成即可获得精准配单。</p>
                    </div>
                    <div className="flex gap-4">
                      <button onClick={() => setIntelligentStep('SCENE')} className="flex-1 h-14 border-2 border-slate-200 rounded-2xl font-black text-sm text-slate-500">上一步</button>
                      <button onClick={handleGenerate} className="flex-[2] h-14 bg-red-600 text-white rounded-2xl font-black text-sm shadow-xl shadow-red-200">{isGenerating ? '正在计算中...' : '生成智能化方案'}</button>
                    </div>
                  </div>
                )}
                {intelligentStep === 'RESULT' && (
                  <div className="animate-in fade-in zoom-in-95 duration-700">
                     <div className="flex justify-between items-center mb-10"><h3 className="text-2xl font-black">AI 智能推荐结果</h3><button onClick={() => setIntelligentStep('BUDGET')} className="text-xs font-black text-red-600"><i className="fas fa-redo"></i> 重新定制</button></div>
                     <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                       {results.map((scheme, idx) => (
                         <div key={idx} className={`bg-white rounded-[2rem] p-8 shadow-xl border-2 ${scheme.isRecommended ? 'border-red-600 scale-105' : 'border-slate-50'}`}>
                           <h4 className="text-xl font-black mb-2">{scheme.title}</h4>
                           <div className="text-red-600 font-black text-2xl mb-6">¥{scheme.price.toLocaleString()}</div>
                           <button onClick={() => setActiveScheme(scheme)} className="w-full py-3 bg-slate-900 text-white rounded-xl text-xs font-bold">查看清单</button>
                         </div>
                       ))}
                     </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* 其他功能模块（占位） */}
        {activeModule !== 'home' && activeModule !== 'selection' && activeModule !== 'customer' && (
          <div className="flex flex-col items-center justify-center py-32 animate-in fade-in duration-700">
             <div className="w-24 h-24 bg-slate-100 rounded-[2rem] flex items-center justify-center text-slate-300 mb-8">
                <i className={`fas ${mainModules.find(m => m.id === activeModule)?.icon} text-4xl`}></i>
             </div>
             <h2 className="text-2xl font-black text-slate-800 mb-2">{mainModules.find(m => m.id === activeModule)?.name}</h2>
             <p className="text-slate-400 font-bold uppercase tracking-widest text-[10px]">Module Under Active Development</p>
             <button onClick={() => setActiveModule('selection')} className="mt-10 text-xs font-black text-red-600 border-b-2 border-red-600 pb-1">
                先去看看选型配单模块 <i className="fas fa-arrow-right ml-2"></i>
             </button>
          </div>
        )}
      </main>

      <footer className="py-14 bg-white border-t mt-auto">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-10">
           <div className="flex flex-col items-center md:items-start gap-2">
             <div className="flex items-center gap-2 text-slate-800 font-black text-xl tracking-tighter">
               <i className="fas fa-cube text-red-600"></i>
               智能企业数字化方案
             </div>
             <p className="text-slate-400 font-bold text-[9px] uppercase tracking-widest italic">All-in-One Enterprise Operating System v1.0</p>
           </div>
           <div className="flex gap-10 text-[9px] font-black text-slate-400 uppercase tracking-widest">
             <a href="#" className="hover:text-red-600 transition-colors">数据隐私</a>
             <a href="#" className="hover:text-red-600 transition-colors">系统日志</a>
             <a href="#" className="hover:text-red-600 transition-colors">技术支持</a>
           </div>
        </div>
      </footer>

      {/* Detail Modals */}
      <Modal 
        isOpen={!!activeStandardSolution}
        onClose={() => setActiveStandardSolution(null)}
        title={`${activeStandardSolution?.title || ''} - 行业配置`}
        tags={activeStandardSolution?.tags}
        description={activeStandardSolution?.description}
        devices={activeStandardSolution?.devices}
        footerAction={() => { alert('方案已应用。'); setActiveStandardSolution(null); }}
      />
      <Modal 
        isOpen={!!activeScheme}
        onClose={() => setActiveScheme(null)}
        title={`AI 深度配置详情: ${activeScheme?.title || ''}`}
        description={activeScheme?.valueProp}
        devices={activeScheme?.devices}
        footerLabel="确定应用配置"
        footerAction={() => { alert('配置已锁定。'); setActiveScheme(null); }}
      />

      {/* Add Customer Modal Placeholder */}
      <Modal 
        isOpen={isAddingCustomer}
        onClose={() => setIsAddingCustomer(false)}
        title="新增客户资料录入"
        description="支持经销商、代理商及终端制造企业资料维护。AI将根据规模与行业自动推荐合作资质包。"
        footerLabel="提交并审核"
        footerAction={() => { alert('客户资料已提交。'); setIsAddingCustomer(false); }}
      />
    </div>
  );
};

export default App;
