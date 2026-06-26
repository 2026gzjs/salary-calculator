import React, { useState, useMemo } from 'react';
import { 
  Calculator, Wallet, Receipt, 
  Building2, Briefcase, PlusCircle, MinusCircle, 
  Info, MessageSquare, Crown, AlertCircle,
  Coins, Target, History, FileText, LayoutDashboard, Settings, MapPin,
  X, CheckCircle
} from 'lucide-react';

// --- 基础城市模板 ---
const baseCity = { isSix: false, pension: 0.08, medical: 0.02, medicalExtra: 0, unemployment: 0.005, housing: 0.08, rentDeduction: 1500, socialMax: 20000, socialMin: 3000, fundMax: 20000 };

// --- 城市五险一金数据库 ---
const CITY_DATA = {
  beijing: { name: '北京', isSix: true, pension: 0.08, medical: 0.02, medicalExtra: 3, unemployment: 0.005, housing: 0.12, rentDeduction: 1500, socialMax: 35766, socialMin: 6821, fundMax: 35766 },
  shanghai: { name: '上海', isSix: false, pension: 0.08, medical: 0.02, medicalExtra: 0, unemployment: 0.005, housing: 0.07, rentDeduction: 1500, socialMax: 38016, socialMin: 7310, fundMax: 38016 },
  guangzhou: { name: '广州', isSix: false, pension: 0.08, medical: 0.02, medicalExtra: 0, unemployment: 0.002, housing: 0.12, rentDeduction: 1500, socialMax: 32969, socialMin: 2300, fundMax: 34986 },
  shenzhen: { name: '深圳', isSix: false, pension: 0.08, medical: 0.02, medicalExtra: 0, unemployment: 0.003, housing: 0.05, rentDeduction: 1500, socialMax: 33638, socialMin: 2360, fundMax: 48573 },
  tianjin: { ...baseCity, name: '天津', housing: 0.11 }, chongqing: { ...baseCity, name: '重庆', housing: 0.12 },
  dalian: { ...baseCity, name: '大连', housing: 0.12 }, qingdao: { ...baseCity, name: '青岛', housing: 0.12 },
  ningbo: { ...baseCity, name: '宁波', housing: 0.12 }, xiamen: { ...baseCity, name: '厦门', housing: 0.12 },
  hangzhou: { ...baseCity, name: '杭州', housing: 0.12, socialMax: 28374, socialMin: 2190, fundMax: 36021 },
  chengdu: { ...baseCity, name: '成都', housing: 0.06, socialMax: 22497, socialMin: 2100, fundMax: 28551 },
  wuhan: { ...baseCity, name: '武汉', housing: 0.08, socialMax: 19497, socialMin: 2010, fundMax: 24717 },
  nanjing: { ...baseCity, name: '南京', housing: 0.08, socialMax: 26076, socialMin: 2190, fundMax: 31929 },
  xian: { ...baseCity, name: '西安', housing: 0.08, socialMax: 18501, socialMin: 1950, fundMax: 22890 },
  shijiazhuang: { ...baseCity, name: '石家庄' }, taiyuan: { ...baseCity, name: '太原' },
  hohhot: { ...baseCity, name: '呼和浩特' }, shenyang: { ...baseCity, name: '沈阳' },
  changchun: { ...baseCity, name: '长春' }, harbin: { ...baseCity, name: '哈尔滨' },
  hefei: { ...baseCity, name: '合肥' }, fuzhou: { ...baseCity, name: '福州' },
  nanchang: { ...baseCity, name: '南昌' }, jinan: { ...baseCity, name: '济南' },
  zhengzhou: { ...baseCity, name: '郑州' }, changsha: { ...baseCity, name: '长沙' },
  nanning: { ...baseCity, name: '南宁' }, haikou: { ...baseCity, name: '海口' },
  guiyang: { ...baseCity, name: '贵阳' }, kunming: { ...baseCity, name: '昆明' },
  lhasa: { ...baseCity, name: '拉萨' }, lanzhou: { ...baseCity, name: '兰州' },
  xining: { ...baseCity, name: '西宁' }, yinchuan: { ...baseCity, name: '银川' },
  urumqi: { ...baseCity, name: '乌鲁木齐' },
  custom: { ...baseCity, name: '其他地级市/县级市', rentDeduction: 800, socialMax: 999999, socialMin: 0, fundMax: 999999 }
};

const CITY_GROUPS = [
  { label: "一线城市", options: ["beijing", "shanghai", "guangzhou", "shenzhen"] },
  { label: "直辖市 & 计划单列市", options: ["tianjin", "chongqing", "dalian", "qingdao", "ningbo", "xiamen"] },
  { label: "省会城市", options: ["hangzhou", "chengdu", "wuhan", "nanjing", "xian", "shijiazhuang", "taiyuan", "hohhot", "shenyang", "changchun", "harbin", "hefei", "fuzhou", "nanchang", "jinan", "zhengzhou", "changsha", "nanning", "haikou", "guiyang", "kunming", "lhasa", "lanzhou", "xining", "yinchuan", "urumqi"] },
  { label: "自定义", options: ["custom"] }
];

// --- 区分年度税率表和月度税率表 ---
const ANNUAL_TAX_BRACKETS = [
  { max: 36000, rate: 0.03, deduction: 0 }, { max: 144000, rate: 0.10, deduction: 2520 },
  { max: 300000, rate: 0.20, deduction: 16920 }, { max: 420000, rate: 0.25, deduction: 31920 },
  { max: 660000, rate: 0.30, deduction: 52920 }, { max: 960000, rate: 0.35, deduction: 85920 },
  { max: Infinity, rate: 0.45, deduction: 181920 }
];

const MONTHLY_TAX_BRACKETS = [
  { max: 3000, rate: 0.03, deduction: 0 }, { max: 12000, rate: 0.10, deduction: 210 },
  { max: 25000, rate: 0.20, deduction: 1410 }, { max: 35000, rate: 0.25, deduction: 2660 },
  { max: 55000, rate: 0.30, deduction: 4410 }, { max: 80000, rate: 0.35, deduction: 7160 },
  { max: Infinity, rate: 0.45, deduction: 15160 }
];

const calculateTax = (taxableIncome) => {
  if (taxableIncome <= 0) return 0;
  for (const b of ANNUAL_TAX_BRACKETS) { if (taxableIncome <= b.max) return taxableIncome * b.rate - b.deduction; }
  return 0;
};
const calculateBonusTax = (bonus) => {
  if (bonus <= 0) return 0;
  const monthlyAvg = bonus / 12; // 年终奖找税率档是要除以12的
  for (const b of MONTHLY_TAX_BRACKETS) { 
    if (monthlyAvg <= b.max) return bonus * b.rate - b.deduction; // 减去的是月度的速算扣除数
  }
  return 0;
};

// 辅助金额格式化
const formatMoney = (num) => `¥${num.toLocaleString('zh-CN', { maximumFractionDigits: 0 })}`;

// --- 重构的带 Hover 悬浮交互的高密度图表卡片 ---
const ChartCard = ({ title, data, total }) => {
  const [activeIndex, setActiveIndex] = useState(null);
  let currentAngle = 0; const radius = 15.9155; const circumference = 100;
  
  return (
    <div className="flex flex-col items-center">
      <div className="relative w-24 h-24 flex items-center justify-center mb-3">
        <svg viewBox="0 0 42 42" className="w-full h-full transform -rotate-90">
          <circle cx="21" cy="21" r={radius} fill="transparent" stroke="#f1f5f9" strokeWidth="6" />
          {data.map((item, index) => {
            if (item.value <= 0) return null;
            const percentage = (item.value / total) * 100;
            const strokeDasharray = `${percentage} ${circumference - percentage}`;
            const strokeDashoffset = -currentAngle; currentAngle += percentage;
            const isHovered = activeIndex === index;
            
            return (
              <circle key={index} cx="21" cy="21" r={radius} fill="transparent" 
                stroke={item.color} strokeWidth={isHovered ? "8" : "6"} 
                strokeDasharray={strokeDasharray} strokeDashoffset={strokeDashoffset} 
                className={`transition-all duration-300 ease-out cursor-pointer ${activeIndex !== null && !isHovered ? 'opacity-30' : 'opacity-100'}`}
                onMouseEnter={() => setActiveIndex(index)}
                onMouseLeave={() => setActiveIndex(null)}
              >
                <title>{item.name}: ¥{formatMoney(item.value).replace('¥', '')}</title>
              </circle>
            );
          })}
        </svg>
        {/* 环形图中间的数值提示 */}
        <div className="absolute flex flex-col items-center justify-center text-center pointer-events-none">
          {activeIndex !== null ? (
            <>
              <span className="text-[9px] text-slate-500 leading-tight w-16 truncate px-1">{data[activeIndex].name}</span>
              <span className="text-[12px] font-bold text-slate-800 leading-tight">
                {total > 0 ? (data[activeIndex].value / total * 100).toFixed(0) : 0}%
              </span>
            </>
          ) : (
            <span className="text-[10px] text-slate-400 font-medium">100%</span>
          )}
        </div>
      </div>
      <h4 className="text-[12px] font-bold text-slate-700 mb-2">{title}</h4>
      <div className="w-full space-y-1">
        {data.map((item, idx) => {
           if (item.value <= 0) return null;
           const pct = total > 0 ? (item.value / total * 100).toFixed(1) : 0;
           const isHovered = activeIndex === idx;
           return (
             <div key={idx} 
                  className={`flex justify-between items-center text-[10px] px-1.5 py-1 rounded cursor-default transition-colors ${isHovered ? 'bg-slate-100' : ''}`}
                  onMouseEnter={() => setActiveIndex(idx)}
                  onMouseLeave={() => setActiveIndex(null)}
             >
               <div className="flex items-center gap-1.5">
                 <span className="w-2 h-2 rounded-full shadow-sm" style={{ backgroundColor: item.color }}></span>
                 <span className={`${isHovered ? 'text-slate-800 font-bold' : 'text-slate-500'} line-clamp-1 truncate max-w-[55px] transition-colors`}>{item.name}</span>
               </div>
               <span className={`${isHovered ? 'text-slate-900 font-bold' : 'text-slate-700 font-semibold'}`}>{pct}%</span>
             </div>
           )
        })}
      </div>
    </div>
  );
};

// --- 静态UI组件 ---
const SectionCard = ({ title, icon: Icon, action, children }) => (
  <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-5 mb-5 transition-all">
    <div className="flex items-center justify-between mb-4 border-b border-slate-50 pb-3">
      <div className="flex items-center gap-2">
        <div className="bg-indigo-50 p-1.5 rounded-lg"><Icon className="w-4 h-4 text-indigo-600" /></div>
        <h2 className="text-[15px] font-bold text-slate-800">{title}</h2>
      </div>
      {action && <div>{action}</div>}
    </div>
    {children}
  </div>
);

const InputField = ({ label, name, value, onChange, unit = "元", tooltip, placeholder, subLabel, type="number", min, max }) => (
  <div className="flex flex-col space-y-1.5 h-full justify-end">
    <label className="text-[12px] font-bold text-slate-700 flex items-center gap-1">
      {label}
      {tooltip && <Info className="w-3.5 h-3.5 text-slate-400 cursor-help" title={tooltip} />}
    </label>
    {subLabel && <span className="text-[10px] text-slate-400 -mt-1 mb-0.5">{subLabel}</span>}
    <div className="relative group">
      <input type={type} name={name} value={value === undefined || value === 0 ? '' : value} onChange={onChange} placeholder={placeholder || "0"} min={min} max={max}
        className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition-all text-slate-800 outline-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none text-[14px] font-medium placeholder:font-normal h-[42px]" />
      {unit && <span className="absolute right-3 top-3 text-slate-400 text-[12px] group-focus-within:text-indigo-500 transition-colors">{unit}</span>}
    </div>
  </div>
);

// --- 主应用组件 ---
export default function App() {
  const [showAllowances, setShowAllowances] = useState(false);
  const [showCustomSocial, setShowCustomSocial] = useState(false);

  // 1. 收入 (默认全面留空，保留基础发薪月数12)
  const [income, setIncome] = useState({
    baseSalary: '', months: 12, perfBonus: '', yearEndBonus: '', stock: '',
    mealAllowance: '', transportAllowance: '', telecomAllowance: '', housingAllowance: ''
  });

  // 2. 计税配置
  const [taxConfig, setTaxConfig] = useState({ bonusTaxMethod: 'separate' });

  // 3. 社保公积金 (默认深圳)
  const [insurance, setInsurance] = useState({
    city: 'shenzhen', customBase: '', 
    housingFundRate: 5, housingFundCompanyRate: 5, 
    hasSixth: false, sixthCost: '',
    hasSuppl: false, supplRateP: '', supplRateC: '',
    customPension: 8, customMedical: 2, customUnemployment: 0.5
  });

  // 4. 专项附加扣除
  const [deduct, setDeduct] = useState({
    childrenCount: 0, elderlyStatus: 'none', housingStatus: 'none', eduStatus: 'none', medical: ''
  });

  // 5. 支出
  const [expenses, setExpenses] = useState({
    commute: '', rent: '', food: '', daily: '', other: ''
  });

  // --- 订阅弹窗状态 ---
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [email, setEmail] = useState('');
  const [submitStatus, setSubmitStatus] = useState('idle'); // idle | loading | success

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (!email || !email.includes('@')) return;
    setSubmitStatus('loading');
    
    // 模拟表单提交延迟 (后续可在此处接入真实表单API，如 Formspree 或 Cloudflare Workers)
    setTimeout(() => {
      setSubmitStatus('success');
    }, 1000);
  };

  const handleInputChange = (setState) => (e) => {
    const { name, value, type, checked } = e.target;
    let parsedValue = value;
    if (type === 'checkbox') parsedValue = checked;
    else if (value !== '') parsedValue = !isNaN(value) ? Number(value) : value;
    setState(prev => ({ ...prev, [name]: parsedValue }));
  };

  const handleCityChange = (e) => {
    const newCity = e.target.value;
    const defaultRate = parseFloat((CITY_DATA[newCity].housing * 100).toFixed(2));
    setInsurance(prev => ({ 
      ...prev, city: newCity, housingFundRate: defaultRate, housingFundCompanyRate: defaultRate,
      hasSixth: CITY_DATA[newCity].isSix 
    }));
    setDeduct(prev => {
      let newHousing = prev.housingStatus;
      if (newHousing.startsWith('rent_') || newHousing === 'rent') {
        if (newCity === 'custom') newHousing = 'rent_800'; 
        else newHousing = `rent_${CITY_DATA[newCity].rentDeduction}`; 
      }
      return { ...prev, housingStatus: newHousing };
    });
  };

  // --- 核心算法 ---
  const results = useMemo(() => {
    const num = (v) => { const n = Number(v); return isNaN(n) ? 0 : n; };

    const baseSalary = num(income.baseSalary);
    const months = num(income.months) || 12;
    const perfBonus = num(income.perfBonus);
    const yearEndBonus = num(income.yearEndBonus);
    const stock = num(income.stock);
    
    const mealAllowance = num(income.mealAllowance);
    const transportAllowance = num(income.transportAllowance);
    const telecomAllowance = num(income.telecomAllowance);
    const housingAllowance = num(income.housingAllowance);
    
    const customBase = num(insurance.customBase);
    const housingFundRate = num(insurance.housingFundRate);
    const housingFundCompanyRate = num(insurance.housingFundCompanyRate);
    const sixthCost = num(insurance.sixthCost);
    const supplRateP = num(insurance.supplRateP);
    const supplRateC = num(insurance.supplRateC);

    const cityInfo = CITY_DATA[insurance.city];
    const annualAllowances = (mealAllowance + transportAllowance + telecomAllowance + housingAllowance) * months;
    const grossAnnual = (baseSalary * months) + annualAllowances + perfBonus + yearEndBonus + stock;
    
    const rawBase = insurance.customBase !== '' && customBase > 0 ? customBase : baseSalary;
    const socialBase = Math.max(cityInfo.socialMin, Math.min(rawBase, cityInfo.socialMax));
    const fundBase = Math.max(cityInfo.socialMin, Math.min(rawBase, cityInfo.fundMax));
    
    const rates = insurance.city === 'custom' ? { pension: num(insurance.customPension) / 100, medical: num(insurance.customMedical) / 100, unemployment: num(insurance.customUnemployment) / 100 } : cityInfo;
    
    // 个人部分
    const monthlyPension = socialBase * rates.pension;
    const monthlyMedical = socialBase * rates.medical + (cityInfo.medicalExtra || 0);
    const monthlyUnemployment = socialBase * rates.unemployment;
    const monthlySixth = insurance.hasSixth ? sixthCost : 0; 
    const monthlyHFPersonal = fundBase * (housingFundRate / 100);
    const monthlySupplP = insurance.hasSuppl ? fundBase * (supplRateP / 100) : 0;
    const monthlyTotalDeduction = monthlyPension + monthlyMedical + monthlyUnemployment + monthlySixth + monthlyHFPersonal + monthlySupplP;

    // 公司部分(公积金)
    const monthlyHFCompany = fundBase * (housingFundCompanyRate / 100);
    const monthlySupplC = insurance.hasSuppl ? fundBase * (supplRateC / 100) : 0;

    // 专项附加扣除
    const dChildren = num(deduct.childrenCount) * 2000;
    const dElderly = deduct.elderlyStatus === 'only' ? 3000 : (deduct.elderlyStatus === 'shared' ? 1500 : 0);
    let dHousing = 0;
    if (deduct.housingStatus === 'mortgage') dHousing = 1000;
    else if (deduct.housingStatus === 'rent') dHousing = cityInfo.rentDeduction; 
    else if (deduct.housingStatus === 'rent_1500') dHousing = 1500;
    else if (deduct.housingStatus === 'rent_1100') dHousing = 1100;
    else if (deduct.housingStatus === 'rent_800') dHousing = 800;
    
    const dEducation = deduct.eduStatus === 'degree' ? 400 : (deduct.eduStatus === 'skill' ? 300 : 0);
    const monthlySpecialDeduction = dChildren + dElderly + dHousing + dEducation;
    const annualSpecialDeduction = (monthlySpecialDeduction * 12) + num(deduct.medical);

    const regularAnnualIncome = (baseSalary * months) + annualAllowances + perfBonus;
    const taxableRegular = Math.max(0, regularAnnualIncome - 60000 - (monthlyTotalDeduction * 12) - annualSpecialDeduction);
    let regularTax = calculateTax(taxableRegular);
    
    let bonusTax = 0, combinedTax = 0;
    const bonusTotal = yearEndBonus + stock;
    
    if (taxConfig.bonusTaxMethod === 'separate') {
      bonusTax = calculateBonusTax(bonusTotal);
    } else {
      const taxableCombined = Math.max(0, regularAnnualIncome + bonusTotal - 60000 - (monthlyTotalDeduction * 12) - annualSpecialDeduction);
      combinedTax = calculateTax(taxableCombined);
      regularTax = combinedTax; 
      bonusTax = 0; 
    }

    const annualTax = taxConfig.bonusTaxMethod === 'separate' ? (regularTax + bonusTax) : combinedTax;
    const annualNetIncome = grossAnnual - (monthlyTotalDeduction * 12) - annualTax;
    
    const annualExpenses = (num(expenses.commute) + num(expenses.rent) + num(expenses.food) + num(expenses.daily) + num(expenses.other)) * 12;
    const disposableIncome = annualNetIncome - annualExpenses;

    return {
      grossAnnual, annualNetIncome, annualTax, regularTax, bonusTax,
      annualSS: (monthlyPension + monthlyMedical + monthlyUnemployment + monthlySixth) * 12,
      annualHF: (monthlyHFPersonal + monthlySupplP) * 12,
      annualPension: monthlyPension * 12, annualMedical: monthlyMedical * 12, annualUnemployment: monthlyUnemployment * 12, 
      annualSixth: monthlySixth * 12, annualSupplP: monthlySupplP * 12,
      annualExpenses, disposableIncome, 
      annualHFAccumulation: (monthlyHFPersonal + monthlyHFCompany + monthlySupplP + monthlySupplC) * 12,
      annualSpecialDeduction, socialBase, 
      monthlyPension, monthlyMedical, monthlyUnemployment, // 导出月度给卡片展示
      isSocialCapped: rawBase > cityInfo.socialMax, isSocialFloored: rawBase < cityInfo.socialMin && rawBase > 0
    };
  }, [income, insurance, deduct, expenses, taxConfig]);

  return (
    <div className="min-h-screen bg-slate-100/60 font-sans pb-10 selection:bg-indigo-100">
      {/* === 顶部 Header & 城市选择 === */}
      <header className="bg-white sticky top-0 z-50 border-b border-slate-200 shadow-sm/50">
        <div className="max-w-[1200px] mx-auto px-4 py-3.5 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="bg-gradient-to-br from-indigo-500 to-blue-600 p-1.5 rounded-lg text-white"><Calculator className="w-5 h-5" /></div>
            <div>
              <h1 className="text-[16px] font-bold text-slate-800 leading-tight">2026 薪酬全景分析仪</h1>
              <p className="text-[11px] text-slate-500 hidden sm:block">精准核算个税、社保与实际可支配净收益</p>
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            {/* 城市选择提取至顶部 */}
            <div className="flex items-center bg-slate-100 rounded-full pl-3 pr-1 py-1 border border-slate-200 hover:border-indigo-300 transition-colors">
              <MapPin className="w-3 h-3 text-slate-400 mr-1" />
              <span className="text-[12px] text-slate-500 font-medium mr-0.5">城市:</span>
              <select name="city" value={insurance.city} onChange={handleCityChange} className="bg-transparent border-none text-[13px] font-bold text-indigo-700 outline-none cursor-pointer">
                {CITY_GROUPS.map((group) => (
                  <optgroup key={group.label} label={group.label}>
                    {group.options.map(cityKey => (<option key={cityKey} value={cityKey}>{CITY_DATA[cityKey].name}</option>))}
                  </optgroup>
                ))}
              </select>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-[1200px] mx-auto px-4 py-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* ========================================================================= */}
        {/* ======================= 左侧：输入区域 (沉浸式精简) ======================= */}
        {/* ========================================================================= */}
        <div className="lg:col-span-7 space-y-2">
          
          {/* 1. 核心薪酬 */}
          <SectionCard title="核心薪酬结构" icon={Briefcase}>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-5 gap-y-4">
              <InputField label="税前月薪" subLabel="Base Salary" name="baseSalary" value={income.baseSalary} onChange={handleInputChange(setIncome)} />
              <InputField label="发薪月数" subLabel="如 12、13薪" name="months" value={income.months} onChange={handleInputChange(setIncome)} unit="个月" />
              <InputField label="年度绩效/项目奖" subLabel="Performance Bonus" name="perfBonus" value={income.perfBonus} onChange={handleInputChange(setIncome)} />
              <InputField label="期权/RSU归属" subLabel="Annual Stock Vest" name="stock" value={income.stock} onChange={handleInputChange(setIncome)} />
            </div>

            <div className="mt-5 pt-4 border-t border-slate-100">
              <div className="flex flex-col sm:flex-row items-center gap-4 mb-3">
                 <div className="w-full sm:w-1/2">
                   <InputField label="年终奖金" name="yearEndBonus" value={income.yearEndBonus} onChange={handleInputChange(setIncome)} />
                 </div>
                 <div className="w-full sm:w-1/2 bg-slate-50 p-1 rounded-xl border border-slate-200 flex h-[42px] mt-1.5 sm:mt-5">
                   <button onClick={() => setTaxConfig({bonusTaxMethod: 'separate'})}
                     className={`flex-1 flex items-center justify-center text-[13px] font-bold rounded-lg transition-all ${taxConfig.bonusTaxMethod === 'separate' ? 'bg-white shadow-sm text-indigo-600' : 'text-slate-500 hover:text-slate-700'}`}>
                     单独计税
                   </button>
                   <button onClick={() => setTaxConfig({bonusTaxMethod: 'combined'})}
                     className={`flex-1 flex items-center justify-center text-[13px] font-bold rounded-lg transition-all ${taxConfig.bonusTaxMethod === 'combined' ? 'bg-white shadow-sm text-indigo-600' : 'text-slate-500 hover:text-slate-700'}`}>
                     合并计税
                   </button>
                 </div>
              </div>
              <div className="bg-indigo-50/60 p-3 rounded-xl border border-indigo-100/80">
                <div className="flex items-start gap-1.5">
                  <Info className="w-3.5 h-3.5 text-indigo-500 mt-0.5 flex-shrink-0" />
                  <div className="text-[11px] text-slate-600 leading-relaxed">
                    <span className="font-bold text-slate-700">计税提示：</span>
                    <strong>单独计税</strong>适合绝大部分人，通常最省税；<strong>合并计税</strong>仅适合月薪较低（扣除免税额及五险一金后仍有盈余空间）的人群。
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-4">
              <button onClick={() => setShowAllowances(!showAllowances)} className="text-[12px] font-bold text-indigo-500 flex items-center gap-1 hover:text-indigo-600 transition-colors">
                {showAllowances ? <MinusCircle className="w-3.5 h-3.5" /> : <PlusCircle className="w-3.5 h-3.5" />}
                {showAllowances ? "收起月度补贴" : "添加餐补、交通等月度福利 (默认 0)"}
              </button>
              {showAllowances && (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-3 animate-in fade-in slide-in-from-top-2">
                  <InputField label="餐补" name="mealAllowance" value={income.mealAllowance} onChange={handleInputChange(setIncome)} />
                  <InputField label="交通" name="transportAllowance" value={income.transportAllowance} onChange={handleInputChange(setIncome)} />
                  <InputField label="通讯" name="telecomAllowance" value={income.telecomAllowance} onChange={handleInputChange(setIncome)} />
                  <InputField label="房补" name="housingAllowance" value={income.housingAllowance} onChange={handleInputChange(setIncome)} />
                </div>
              )}
            </div>
          </SectionCard>

          {/* 2. 五险一金 (复刻截图的月度明细展示) */}
          <SectionCard title="五险一金配置" icon={Building2} 
            action={<span className="text-[11px] bg-indigo-50 text-indigo-600 px-2 py-1 rounded border border-indigo-100 font-bold hidden sm:block">当前应用: {CITY_DATA[insurance.city].name} 标准</span>}
          >
            {(results.isSocialCapped || results.isSocialFloored) && (
              <div className="mb-4 text-[11px] bg-orange-50 border border-orange-100 text-orange-700 px-3 py-2 rounded-lg flex items-center gap-1.5">
                <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" />
                <span>您的月薪已触发城市基数<strong>{results.isSocialCapped ? '上限' : '下限'}</strong>，已按法定基数 <strong>¥{results.socialBase.toLocaleString()}</strong> 智能核算。</span>
              </div>
            )}

            {/* 月度金额明细看板 */}
            <div className="mb-5 bg-slate-50 border border-slate-200 rounded-xl p-4 relative overflow-hidden">
              <div className="absolute left-0 top-0 bottom-0 w-1 bg-indigo-400"></div>
              <div className="flex justify-between items-center mb-3 pb-2 border-b border-slate-200/60">
                <div className="text-[12px] text-slate-500 font-medium">城市区间: ¥{CITY_DATA[insurance.city].socialMin.toLocaleString()} ~ ¥{CITY_DATA[insurance.city].socialMax.toLocaleString()}</div>
                <div className="text-[11px] text-indigo-600 bg-indigo-100/50 px-2 py-0.5 rounded border border-indigo-100 font-bold">缴费基数已{showCustomSocial && insurance.customBase ? '手动设定' : '同步月薪'}</div>
              </div>
              <div className="grid grid-cols-3 gap-4 text-[12px]">
                <div>
                  <div className="text-slate-500 mb-1">养老 {(CITY_DATA[insurance.city].pension*100).toFixed(0)}%</div>
                  <div className="font-bold text-slate-700">¥{(results.monthlyPension).toFixed(0)}/月</div>
                </div>
                <div>
                  <div className="text-slate-500 mb-1">医疗 {(CITY_DATA[insurance.city].medical*100).toFixed(0)}%{CITY_DATA[insurance.city].medicalExtra > 0 ? `+${CITY_DATA[insurance.city].medicalExtra}` : ''}</div>
                  <div className="font-bold text-slate-700">¥{(results.monthlyMedical).toFixed(0)}/月</div>
                </div>
                <div>
                  <div className="text-slate-500 mb-1">失业 {(CITY_DATA[insurance.city].unemployment*100).toFixed(2)}%</div>
                  <div className="font-bold text-slate-700">¥{(results.monthlyUnemployment).toFixed(0)}/月</div>
                </div>
              </div>
            </div>
            
            {/* 公积金双边配置 */}
            <div className="grid grid-cols-2 gap-4 mb-4">
               <InputField label="公积金个人比例" name="housingFundRate" value={insurance.housingFundRate} onChange={handleInputChange(setInsurance)} unit="%" />
               <InputField label="公积金单位比例" name="housingFundCompanyRate" value={insurance.housingFundCompanyRate} onChange={handleInputChange(setInsurance)} unit="%" />
            </div>

            {/* 开关组 */}
            <div className="flex flex-wrap gap-x-6 gap-y-3 mb-4">
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" name="hasSixth" checked={insurance.hasSixth} onChange={handleInputChange(setInsurance)} className="w-4 h-4 text-indigo-600 rounded" />
                <span className="text-[12px] font-bold text-slate-700">启用六险一金 (补充医疗)</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" name="hasSuppl" checked={insurance.hasSuppl} onChange={handleInputChange(setInsurance)} className="w-4 h-4 text-indigo-600 rounded" />
                <span className="text-[12px] font-bold text-slate-700">启用补充公积金</span>
              </label>
            </div>

            {/* 补充选项面板 */}
            {(insurance.hasSixth || insurance.hasSuppl) && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-4 p-3 bg-indigo-50/40 rounded-xl border border-indigo-100 animate-in fade-in slide-in-from-top-2">
                {insurance.hasSixth && <InputField label="六险个人缴纳" name="sixthCost" value={insurance.sixthCost} onChange={handleInputChange(setInsurance)} unit="元/月" />}
                {insurance.hasSuppl && <InputField label="补充公积金(个人)" name="supplRateP" value={insurance.supplRateP} onChange={handleInputChange(setInsurance)} unit="%" />}
                {insurance.hasSuppl && <InputField label="补充公积金(单位)" name="supplRateC" value={insurance.supplRateC} onChange={handleInputChange(setInsurance)} unit="%" />}
              </div>
            )}

            <button onClick={() => setShowCustomSocial(!showCustomSocial)} className="w-full h-[38px] bg-slate-50 border border-slate-200 rounded-xl text-[12px] font-bold text-slate-600 hover:bg-slate-100 transition-colors flex items-center justify-center gap-1.5">
              <Settings className="w-3.5 h-3.5"/> 调整避税申报基数 (如按最低基数缴纳)
            </button>
            {showCustomSocial && (
               <div className="mt-3 p-3 bg-slate-50 border border-slate-100 rounded-xl animate-in fade-in slide-in-from-top-2">
                  <InputField label="手动输入社保缴费基数" name="customBase" value={insurance.customBase} onChange={handleInputChange(setInsurance)} placeholder="留空则严格按基本薪资缴纳" />
               </div>
            )}
          </SectionCard>

          {/* 3. 专项附加扣除 */}
          <SectionCard title="智能个税专项附加扣除" icon={Receipt}>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="flex flex-col justify-between p-2.5 bg-white border border-slate-200 rounded-xl hover:border-indigo-200 transition-colors">
                <h4 className="text-[12px] font-bold text-slate-700 mb-1.5">租房或房贷</h4>
                <select name="housingStatus" value={deduct.housingStatus} onChange={handleInputChange(setDeduct)} className="text-[12px] font-medium px-2 py-1.5 bg-slate-50 rounded-lg outline-none cursor-pointer border-none text-slate-700 w-full">
                  <option value="none">无抵扣</option>
                  <option value="mortgage">首套房贷利息 (¥1000/月)</option>
                  <option value="rent_1500">在外租房 (直辖/省会/单列: ¥1500)</option>
                  <option value="rent_1100">在外租房 (市人口&gt;100万: ¥1100)</option>
                  <option value="rent_800">在外租房 (地级市/县级市: ¥800)</option>
                  <option value="rent">在外租房 (自动匹配当前城市)</option>
                </select>
              </div>
              <div className="flex flex-col justify-between p-2.5 bg-white border border-slate-200 rounded-xl hover:border-indigo-200 transition-colors">
                <h4 className="text-[12px] font-bold text-slate-700 mb-1.5">赡养老人</h4>
                <select name="elderlyStatus" value={deduct.elderlyStatus} onChange={handleInputChange(setDeduct)} className="text-[12px] font-medium px-2 py-1.5 bg-slate-50 rounded-lg outline-none cursor-pointer border-none text-slate-700 w-full">
                  <option value="none">无符合条件老人</option><option value="only">独生子女 (¥3000/月)</option><option value="shared">非独生子女平摊 (¥1500/月)</option>
                </select>
              </div>
              <div className="flex flex-col justify-between p-2.5 bg-white border border-slate-200 rounded-xl hover:border-indigo-200 transition-colors">
                <h4 className="text-[12px] font-bold text-slate-700 mb-1.5">子女教育</h4>
                <div className="flex items-center bg-slate-50 rounded-lg overflow-hidden h-[30px] border border-slate-100">
                  <button onClick={() => setDeduct(p => ({...p, childrenCount: Math.max(0, Number(p.childrenCount) - 1)}))} className="px-3 bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold h-full">-</button>
                  <span className="flex-1 text-[12px] font-medium text-center">{deduct.childrenCount} 孩</span>
                  <button onClick={() => setDeduct(p => ({...p, childrenCount: Number(p.childrenCount) + 1}))} className="px-3 bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold h-full">+</button>
                </div>
              </div>
              <div className="flex flex-col justify-between p-2.5 bg-white border border-slate-200 rounded-xl hover:border-indigo-200 transition-colors">
                <h4 className="text-[12px] font-bold text-slate-700 mb-1.5">继续教育</h4>
                <select name="eduStatus" value={deduct.eduStatus} onChange={handleInputChange(setDeduct)} className="text-[12px] font-medium px-2 py-1.5 bg-slate-50 rounded-lg outline-none cursor-pointer border-none text-slate-700 w-full">
                  <option value="none">无抵扣</option>
                  <option value="degree">学历教育 (¥400/月)</option>
                  <option value="skill">职业技能资格 (¥300/月)</option>
                </select>
              </div>
              <div className="col-span-1 sm:col-span-2 flex flex-col sm:flex-row sm:items-center justify-between p-2.5 bg-white border border-slate-200 rounded-xl hover:border-indigo-200 transition-colors gap-2">
                <h4 className="text-[12px] font-bold text-slate-700">大病医疗金额 (限额8万，按年填)</h4>
                <div className="relative w-full sm:w-1/2">
                  <input 
                    type="number" 
                    name="medical" 
                    value={deduct.medical === undefined || deduct.medical === 0 ? '' : deduct.medical} 
                    onChange={handleInputChange(setDeduct)} 
                    placeholder="0" 
                    max="80000"
                    className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500/50 outline-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none text-[13px] text-slate-700" 
                  />
                  <span className="absolute right-3 top-2 text-slate-400 text-[12px]">元/年</span>
                </div>
              </div>
            </div>
          </SectionCard>

          {/* 4. 生活成本 */}
          <SectionCard title="生活成本支出 (年利润计算必须)" icon={Wallet}>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
              <InputField label="通勤" name="commute" value={expenses.commute} onChange={handleInputChange(setExpenses)} unit="元/月" />
              <InputField label="房租" name="rent" value={expenses.rent} onChange={handleInputChange(setExpenses)} unit="元/月" />
              <InputField label="饮食" name="food" value={expenses.food} onChange={handleInputChange(setExpenses)} unit="元/月" />
              <InputField label="日常" name="daily" value={expenses.daily} onChange={handleInputChange(setExpenses)} unit="元/月" />
              <InputField label="其他" name="other" value={expenses.other} onChange={handleInputChange(setExpenses)} unit="元/月" />
            </div>
          </SectionCard>
        </div>


        {/* ========================================================================= */}
        {/* ======================= 右侧：专业全景分析报表 =========================== */}
        {/* ========================================================================= */}
        <div className="lg:col-span-5 space-y-4">
          
          {/* 核心 Dashboard */}
          <div className="bg-slate-900 rounded-2xl p-6 sm:p-8 text-white shadow-xl relative overflow-hidden">
            <div className="absolute top-0 right-0 p-32 bg-indigo-500 rounded-full blur-[100px] opacity-20 pointer-events-none"></div>
            
            <div className="grid grid-cols-2 gap-y-8 gap-x-4 relative z-10">
              <div>
                <h3 className="text-slate-400 text-[13px] font-medium mb-1.5">税前总收入</h3>
                <div className="text-[28px] sm:text-[34px] font-bold tracking-tight text-white leading-none">{formatMoney(results.grossAnnual)}</div>
              </div>
              <div>
                <h3 className="text-slate-400 text-[13px] font-medium mb-1.5">税后净收入</h3>
                <div className="text-[28px] sm:text-[34px] font-bold tracking-tight text-white leading-none">{formatMoney(results.annualNetIncome)}</div>
              </div>
              <div>
                <h3 className="text-slate-400 text-[13px] font-medium mb-1.5">公积金账户</h3>
                <div className="text-[28px] sm:text-[34px] font-bold tracking-tight text-white leading-none">{formatMoney(results.annualHFAccumulation)}</div>
              </div>
              <div>
                <h3 className="text-slate-400 text-[13px] font-medium mb-1.5">年度可支配收入</h3>
                <div className="text-[28px] sm:text-[34px] font-bold tracking-tight text-white leading-none">{formatMoney(results.disposableIncome)}</div>
              </div>
            </div>
          </div>

          {/* 高密度互动：3大环形图看板 */}
          <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-200">
            <h3 className="text-[13px] font-bold text-slate-800 flex items-center gap-1.5 mb-4 border-l-4 border-indigo-500 pl-2"><LayoutDashboard className="w-4 h-4 text-indigo-500 hidden" /> 数据可视化看板</h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 divide-x divide-slate-100">
               {/* 修复后的图表传入值，支出图表已经修正为 * 12 换算成年度数据 */}
               <ChartCard title="总收入构成" total={results.grossAnnual} data={[
                 {name: '基本薪资', value: Number(income.baseSalary) * (Number(income.months)||12), color: '#3b82f6'},
                 {name: '奖金期权', value: Number(income.perfBonus) + Number(income.yearEndBonus) + Number(income.stock), color: '#8b5cf6'},
                 {name: '各项补贴', value: results.grossAnnual - (Number(income.baseSalary) * (Number(income.months)||12)) - (Number(income.perfBonus) + Number(income.yearEndBonus) + Number(income.stock)), color: '#10b981'}
               ]} />
               <ChartCard title="税负与扣除占比" total={results.grossAnnual} data={[
                 {name: '到手净收入', value: results.annualNetIncome, color: '#10b981'},
                 {name: '五险一金', value: results.annualSS + results.annualHF, color: '#f59e0b'},
                 {name: '个人所得税', value: results.annualTax, color: '#ef4444'}
               ]} />
               <ChartCard title="支出结构" total={results.annualExpenses || 1} data={[
                 {name: '住房', value: Number(expenses.rent) * 12, color: '#ec4899'},
                 {name: '饮食', value: Number(expenses.food) * 12, color: '#f97316'},
                 {name: '通勤日常', value: (Number(expenses.commute) + Number(expenses.daily) + Number(expenses.other)) * 12, color: '#6366f1'}
               ]} />
            </div>
          </div>

          {/* 深度明细表 */}
          <div className="bg-white rounded-2xl p-0 shadow-sm border border-slate-200 overflow-hidden">
             <div className="p-4 border-b border-slate-100 bg-slate-50 flex items-center justify-between">
                <h3 className="text-[14px] font-bold text-slate-800 flex items-center gap-1.5"><FileText className="w-4 h-4 text-indigo-500" /> 年度财务明细总览</h3>
                <span className="text-[10px] text-slate-500 bg-white px-2 py-0.5 rounded border border-slate-200">自动实时重算</span>
             </div>
             
             <div className="p-4 space-y-5">
                {/* 收入模块 */}
                <div>
                   <div className="flex justify-between items-center text-[12px] text-slate-500 mb-1.5 px-1"><span className="font-medium">税前收入构成</span><span>金额 (元)</span></div>
                   <div className="bg-slate-50/50 rounded-lg p-2.5 space-y-2 border border-slate-100">
                     <div className="flex justify-between text-[13px]"><span className="text-slate-600">基本薪资 (全年)</span><span className="font-medium text-slate-800">{formatMoney(Number(income.baseSalary) * (Number(income.months)||12))}</span></div>
                     {(Number(income.perfBonus) > 0 || Number(income.yearEndBonus) > 0 || Number(income.stock) > 0) && (
                       <div className="flex justify-between text-[13px]"><span className="text-slate-600">绩效/年终/期权</span><span className="font-medium text-slate-800">{formatMoney(Number(income.perfBonus) + Number(income.yearEndBonus) + Number(income.stock))}</span></div>
                     )}
                     <div className="flex justify-between text-[13px] pt-1.5 border-t border-slate-100"><span className="font-bold text-slate-800">💰 税前总收入</span><span className="font-bold text-blue-600">{formatMoney(results.grossAnnual)}</span></div>
                   </div>
                </div>

                {/* 扣除模块 (社保拆解) */}
                <div>
                   <div className="flex justify-between items-center text-[12px] text-slate-500 mb-1.5 px-1"><span className="font-medium">法定义务扣除 (个人部分)</span><span>-金额 (元)</span></div>
                   <div className="bg-orange-50/30 rounded-lg p-2.5 space-y-2 border border-orange-100/50">
                     <div className="flex justify-between text-[13px]"><span className="text-slate-600">养老保险</span><span className="font-medium text-orange-600">-{formatMoney(results.annualPension)}</span></div>
                     <div className="flex justify-between text-[13px]"><span className="text-slate-600">医疗保险</span><span className="font-medium text-orange-600">-{formatMoney(results.annualMedical)}</span></div>
                     <div className="flex justify-between text-[13px]"><span className="text-slate-600">失业保险</span><span className="font-medium text-orange-600">-{formatMoney(results.annualUnemployment)}</span></div>
                     {results.annualSixth > 0 && <div className="flex justify-between text-[13px]"><span className="text-slate-600">六险(补充医疗)</span><span className="font-medium text-orange-600">-{formatMoney(results.annualSixth)}</span></div>}
                     <div className="flex justify-between text-[13px]"><span className="text-slate-600">住房公积金</span><span className="font-medium text-orange-600">-{formatMoney(results.annualHF - results.annualSupplP)}</span></div>
                     {results.annualSupplP > 0 && <div className="flex justify-between text-[13px]"><span className="text-slate-600">补充公积金</span><span className="font-medium text-orange-600">-{formatMoney(results.annualSupplP)}</span></div>}
                     
                     <div className="flex justify-between text-[13px] pt-2 border-t border-orange-100/50 mt-1">
                       <span className="text-slate-600 flex items-center gap-1">个人所得税
                         <span className="text-[9px] text-slate-400 bg-white px-1 rounded border border-slate-100">已免专附 {formatMoney(results.annualSpecialDeduction)}</span>
                       </span>
                       <span className="font-bold text-red-500">-{formatMoney(results.annualTax)}</span>
                     </div>
                   </div>
                </div>

                {/* 净收入模块 */}
                <div>
                   <div className="flex justify-between items-center text-[13px] p-2.5 bg-emerald-50 rounded-lg border border-emerald-100">
                     <span className="font-bold text-emerald-800">💎 税后净收入</span>
                     <span className="font-bold text-emerald-600">{formatMoney(results.annualNetIncome)}</span>
                   </div>
                </div>

                {/* 成本模块 */}
                <div>
                   <div className="flex justify-between items-center text-[12px] text-slate-500 mb-1.5 px-1"><span className="font-medium">刚性生活支出</span><span>-金额 (元)</span></div>
                   <div className="bg-slate-50/50 rounded-lg p-2.5 flex justify-between items-center border border-slate-100">
                     <span className="text-[13px] text-slate-600">年度生活总成本</span>
                     <span className="font-bold text-slate-700">-{formatMoney(results.annualExpenses)}</span>
                   </div>
                </div>

                {/* 结余模块 */}
                <div className="pt-2 border-t border-slate-100">
                   <div className="flex justify-between items-center p-3 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl border border-blue-100/60 mb-2 shadow-sm">
                     <span className="font-bold text-blue-900 text-[14px] flex items-center gap-1.5">
                       <Target className="w-4 h-4 text-blue-600" /> 年度可支配收入
                     </span>
                     <span className="font-bold text-blue-700 text-[18px] tracking-tight">{formatMoney(results.disposableIncome)}</span>
                   </div>
                   <div className="flex justify-between items-center px-3 py-2.5 bg-slate-50/80 rounded-lg border border-slate-100">
                     <span className="text-[12px] text-slate-600 font-medium">均摊月度平均可支配收入</span>
                     <span className="font-bold text-indigo-600 text-[15px]">{formatMoney(results.disposableIncome / 12)}</span>
                   </div>
                </div>

             </div>
          </div>

          {/* Footer：反馈与商业化模块 */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-2">
            <div className="bg-white rounded-xl p-4 border border-slate-200 flex flex-col justify-between hover:shadow-sm transition-shadow">
              <div>
                <h4 className="text-[12px] font-bold text-slate-700 flex items-center gap-1.5 mb-2"><MessageSquare className="w-3.5 h-3.5 text-blue-500" /> 用户反馈</h4>
                <p className="text-[11px] text-slate-500 leading-relaxed mb-3">觉得好用？有计税逻辑疑问或改进建议？您的意见对我们非常重要 ✨</p>
              </div>
              <a href="mailto:zane8270@outlook.com" className="text-[11px] font-bold text-blue-600 bg-blue-50 py-1.5 px-3 rounded-lg block text-center hover:bg-blue-100 transition-colors">
                联系 zane8270@outlook.com
              </a>
            </div>

            <div className="bg-gradient-to-br from-amber-50 to-orange-50 rounded-xl p-4 border border-amber-200/60 relative overflow-hidden group hover:shadow-md transition-shadow">
              <div className="absolute right-[-10px] top-[-10px] opacity-10 transform group-hover:scale-110 transition-transform duration-500"><Crown className="w-16 h-16 text-amber-500" /></div>
              <h4 className="text-[12px] font-bold text-amber-800 flex items-center gap-1.5 mb-2 relative z-10"><Crown className="w-3.5 h-3.5 text-amber-500" /> Pro 版即将推出</h4>
              <ul className="text-[10px] text-amber-700/80 space-y-1 mb-3 relative z-10 font-medium">
                <li className="flex items-center gap-1"><Target className="w-3 h-3"/> 多 Offer 横向对比看板</li>
                <li className="flex items-center gap-1"><Coins className="w-3 h-3"/> 反向推算 (目标税后测算税前)</li>
                <li className="flex items-center gap-1"><History className="w-3 h-3"/> 生成高清 PDF 报表与存档</li>
              </ul>
              <div onClick={() => { setIsModalOpen(true); setSubmitStatus('idle'); setEmail(''); }} className="text-[11px] font-bold text-white bg-gradient-to-r from-amber-500 to-orange-500 py-1.5 px-3 rounded-lg block text-center shadow-sm shadow-orange-500/20 relative z-10 cursor-pointer hover:shadow-md transition-all">
                订阅上线通知
              </div>
            </div>
          </div>

        </div>
      </main>

      {/* --- Pro 订阅收集弹窗 --- */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-[360px] p-6 relative overflow-hidden animate-in zoom-in-95 duration-200">
            {/* 关闭按钮 */}
            <button onClick={() => setIsModalOpen(false)} className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 transition-colors">
              <X className="w-5 h-5" />
            </button>

            {submitStatus === 'success' ? (
              <div className="flex flex-col items-center justify-center py-6 text-center">
                <div className="w-12 h-12 bg-emerald-100 rounded-full flex items-center justify-center mb-4">
                  <CheckCircle className="w-6 h-6 text-emerald-600" />
                </div>
                <h3 className="text-[16px] font-bold text-slate-800 mb-2">订阅成功！</h3>
                <p className="text-[12px] text-slate-500 leading-relaxed">
                  感谢您的支持。Pro 版本专属特权上线后，我们将第一时间发送至 <strong className="text-slate-700">{email}</strong>。
                </p>
                <button onClick={() => setIsModalOpen(false)} className="mt-6 w-full py-2 bg-slate-100 text-slate-700 text-[13px] font-bold rounded-xl hover:bg-slate-200 transition-colors">
                  关闭窗口
                </button>
              </div>
            ) : (
              <div className="flex flex-col">
                <div className="w-10 h-10 bg-gradient-to-br from-amber-100 to-orange-100 rounded-xl flex items-center justify-center mb-4 border border-amber-200/50">
                  <Crown className="w-5 h-5 text-amber-600" />
                </div>
                <h3 className="text-[16px] font-bold text-slate-800 mb-1">获取 Pro 版早鸟特权</h3>
                <p className="text-[12px] text-slate-500 mb-5 leading-relaxed">
                  多方案横向对比、反向薪资推算、生成精美 PDF 报告等高级功能正在内测中。留下邮箱，获取上线首批内测资格与终身折扣。
                </p>
                
                <form onSubmit={handleSubscribe} className="flex flex-col gap-3">
                  <input 
                    type="email" 
                    required 
                    placeholder="输入您的常用邮箱地址" 
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-amber-500/50 outline-none text-[13px] text-slate-800 transition-all placeholder:text-slate-400"
                  />
                  <button 
                    type="submit" 
                    disabled={submitStatus === 'loading'}
                    className={`w-full py-2.5 rounded-xl text-[13px] font-bold text-white transition-all flex items-center justify-center gap-2 ${submitStatus === 'loading' ? 'bg-amber-400 opacity-80 cursor-not-allowed' : 'bg-gradient-to-r from-amber-500 to-orange-500 hover:shadow-md hover:shadow-orange-500/20'}`}
                  >
                    {submitStatus === 'loading' ? (
                      <><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></span> 提交中...</>
                    ) : '锁定内测资格'}
                  </button>
                </form>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}