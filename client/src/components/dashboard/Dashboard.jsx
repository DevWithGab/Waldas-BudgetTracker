import { useState, useEffect, useRef } from 'react';
import { format } from 'date-fns';
import { 
  ChevronLeft, ChevronRight, Flame, GraduationCap, Calendar, ArrowUpRight, 
  ArrowDownRight, Receipt 
} from 'lucide-react';
import { BarChart, Bar, XAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { walletAPI, transactionAPI, budgetAPI, savingsAPI } from '../../services/api';
import TransactionModal from '../transactions/TransactionModal';
import { cn } from '../../lib/utils';
import { 
  GiHamburger, GiCoffeeCup, GiBus, GiCarWheel, 
  GiWeightLiftingUp, GiShoppingCart 
} from 'react-icons/gi';
import { FaTaxi } from 'react-icons/fa';

const categories = [
  { id: '1', name: 'Food & Dining' },
  { id: '2', name: 'Transportation' },
  { id: '3', name: 'Shopping' },
  { id: '4', name: 'Entertainment' },
  { id: '5', name: 'Health' },
  { id: '6', name: 'Education' },
  { id: '7', name: 'Bills & Utilities' },
  { id: '8', name: 'Others' },
];

const formatCurrency = (amount) => {
  return new Intl.NumberFormat('en-PH', {
    style: 'currency',
    currency: 'PHP',
    minimumFractionDigits: 0,
  }).format(amount);
};

export default function Dashboard({ onOverview }) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalPreset, setModalPreset] = useState(null);
  const [currentMonth] = useState(new Date());
  const [stats, setStats] = useState({
    balance: 0,
    income: 0,
    expenses: 0,
    savings: 0,
    daysUntilBroke: 999,
    dailyBurnRate: 0,
    latestScholarship: null,
  });
  const [recentTransactions, setRecentTransactions] = useState([]);
  const [expenseByCategoryData, setExpenseByCategoryData] = useState([]);
  const [savingsGoals, setSavingsGoals] = useState([]);
  const scrollRef = useRef(null);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const [walletsRes, transactionsRes, savingsRes] = await Promise.all([
        walletAPI.getAll(),
        transactionAPI.getAll(),
        savingsAPI.getAll(),
      ]);

      const wallets = walletsRes.data?.wallets || [];
      const transactions = transactionsRes.data?.transactions || [];
      const savings = savingsRes.data?.savings || [];

      const totalBalance = wallets.reduce((sum, w) => sum + (w.balance || 0), 0);
      
      const income = transactions
        .filter(t => t.transactionType === 'income')
        .reduce((sum, t) => sum + (t.amount || 0), 0);
      
      const expenses = transactions
        .filter(t => t.transactionType === 'expense')
        .reduce((sum, t) => sum + (t.amount || 0), 0);

      const totalSavings = savings.reduce((sum, s) => sum + (s.currentProgress || 0), 0);

      const dailyBurnRate = expenses / 30;
      const daysUntilBroke = dailyBurnRate > 0 ? Math.floor(totalBalance / dailyBurnRate) : 999;

      const latestIncome = transactions
        .filter(t => t.transactionType === 'income')
        .sort((a, b) => new Date(b.date) - new Date(a.date))[0];

      setStats({
        balance: totalBalance,
        income,
        expenses,
        savings: totalSavings,
        daysUntilBroke,
        dailyBurnRate,
        latestScholarship: latestIncome ? { amount: latestIncome.amount, date: latestIncome.date } : null,
      });

      const recent = transactions
        .sort((a, b) => new Date(b.date) - new Date(a.date))
        .slice(0, 5);
      setRecentTransactions(recent);

      const categoryMap = {};
      transactions
        .filter(t => t.transactionType === 'expense')
        .forEach(t => {
          const cat = t.category || 'Others';
          categoryMap[cat] = (categoryMap[cat] || 0) + t.amount;
        });

      const categoryData = Object.entries(categoryMap)
        .map(([name, value]) => ({ name, value }))
        .sort((a, b) => b.value - a.value);
      
      setExpenseByCategoryData(categoryData);
      setSavingsGoals(savings);

    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    }
  };

  const scroll = (direction) => {
    if (scrollRef.current) {
      const scrollAmount = 150;
      scrollRef.current.scrollBy({
        left: direction === 'left' ? -scrollAmount : scrollAmount,
        behavior: 'smooth'
      });
    }
  };

  return (
    <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
      {/* Header handled by AppLayout but let's add a sync info row or use Bento style */}
      <header className="flex items-center justify-between mb-6 hidden md:flex">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-nova-orange flex items-center justify-center rounded-lg">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#000" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M22 12h-4l-3 9L9 3l-3 9H2"/></svg>
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight text-white">WALDAS <span className="text-nova-orange">TRACKER</span></h1>
            <p className="text-xs text-gray-400 font-medium tracking-widest uppercase">My Wallet Tracker</p>
          </div>
        </div>
        <div className="flex items-center gap-6">
          <div className="text-right">
            <p className="text-xs text-gray-500 uppercase">Last Sync</p>
            <p className="text-sm font-mono">Today, {format(currentMonth, 'hh:mm a')}</p>
          </div>
          <div className="w-10 h-10 rounded-full border border-nova-border bg-nova-card flex items-center justify-center text-nova-orange font-bold">
            ME
          </div>
        </div>
      </header>

      {/* Quick Actions */}
      <div className="bg-transparent mb-8 pt-2 pb-0 flex flex-col shrink-0 relative group/section">
        <div className="flex justify-between items-center mb-4">
          <div className="flex items-center gap-2">
            <h3 className="text-sm font-black uppercase tracking-[0.2em] text-white/40 italic">Quick Access</h3>
            <div className="flex gap-1 ml-2">
              <button 
                onClick={() => scroll('left')}
                className="p-1 rounded-full bg-white/5 border border-white/5 text-white/40 hover:text-white hover:bg-white/10 transition-all active:scale-95"
              >
                <ChevronLeft className="w-3 h-3" />
              </button>
              <button 
                onClick={() => scroll('right')}
                className="p-1 rounded-full bg-white/5 border border-white/5 text-white/40 hover:text-white hover:bg-white/10 transition-all active:scale-95"
              >
                <ChevronRight className="w-3 h-3" />
              </button>
            </div>
          </div>
          <span className="text-[10px] font-bold text-nova-orange uppercase tracking-widest hidden sm:block">One-tap logging</span>
        </div>
        <div 
          ref={scrollRef}
          className="flex gap-3 overflow-x-auto pb-4 -mx-4 px-4 sm:mx-0 sm:px-0 hide-scrollbar snap-x"
        >
          {[
            { title: 'Jollibee', amount: 99, Icon: GiHamburger, category: '1', color: '#F97316' },
            { title: 'Coffee', amount: 55, Icon: GiCoffeeCup, category: '1', color: '#8B5CF6' },
            { title: 'Commute', amount: 15, Icon: GiBus, category: '2', color: '#FCD34D' },
            { title: 'Grab', amount: 120, Icon: FaTaxi, category: '2', color: '#3B82F6' },
            { title: 'Gym', amount: 30, Icon: GiWeightLiftingUp, category: '5', color: '#EF4444' },
            { title: 'Groceries', amount: 300, Icon: GiShoppingCart, category: '1', color: '#10B981' },
          ].map((preset, i) => {
            const Icon = preset.Icon;
            return (
              <button 
                key={i}
                onClick={() => {
                  setModalPreset({
                    title: preset.title,
                    amount: preset.amount,
                    type: 'expense',
                    category: preset.category,
                  });
                  setIsModalOpen(true);
                }}
                className="relative flex flex-col group min-w-[130px] snap-start"
              >
                <div 
                  className="absolute inset-x-2 inset-y-2 rounded-2xl opacity-0 group-hover:opacity-100 blur-xl transition-all duration-500 -z-10"
                  style={{ backgroundColor: `${preset.color}40` }}
                />
                <div 
                  className="flex flex-col p-4 rounded-2xl border-2 overflow-hidden relative transition-all duration-300 group-hover:-translate-y-1.5 group-hover:shadow-2xl group-hover:scale-105"
                  style={{ 
                    background: `linear-gradient(135deg, ${preset.color}15, ${preset.color}30)`,
                    borderColor: `${preset.color}50`
                  }}
                >
                  <div 
                    className="absolute top-0 right-0 opacity-20 pointer-events-none transform translate-x-4 -translate-y-4 group-hover:opacity-30 group-hover:rotate-12 transition-all duration-500"
                    style={{ color: preset.color }}
                  >
                    <Icon className="w-16 h-16" />
                  </div>
                  
                  <div 
                    className="w-12 h-12 rounded-xl flex items-center justify-center mb-3 transition-all duration-300 group-hover:scale-110 shadow-lg"
                    style={{ 
                      backgroundColor: `${preset.color}30`, 
                      color: preset.color, 
                      border: `2px solid ${preset.color}60`,
                      boxShadow: `0 4px 12px ${preset.color}30`
                    }}
                  >
                    <Icon className="w-6 h-6" />
                  </div>
                  <div className="text-left relative z-10">
                    <p className="text-xs font-black text-white tracking-tight uppercase italic truncate">{preset.title}</p>
                    <p className="text-lg font-bold mt-0.5 tracking-tighter font-mono" style={{ color: preset.color }}>{formatCurrency(preset.amount)}</p>
                  </div>
                </div>
              </button>
            )
          })}
        </div>
      </div>

      {/* Bento Grid Main Content */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 flex-grow">
        
        {/* Main Balance Card */}
        <div className="md:col-span-4 rounded-3xl p-6 flex flex-col justify-between min-w-0 overflow-hidden min-h-[250px] relative group border border-white/5 shadow-2xl"
          style={{ background: 'linear-gradient(135deg, #1A1C19 0%, #0A0A0A 100%)' }}
        >
          {/* Decorative glow */}
          <div className="absolute top-0 right-0 w-32 h-32 bg-nova-orange/20 rounded-full blur-3xl pointer-events-none -mt-10 -mr-10 transition-all duration-500 group-hover:bg-nova-orange/30"></div>
          
          <div className="relative z-10 min-w-0">
            <p className="text-white/60 text-xs font-semibold mb-2 uppercase tracking-widest pl-1">Total Wealth</p>
            <h2 className="text-4xl sm:text-5xl font-black tracking-tighter truncate text-transparent bg-clip-text bg-gradient-to-br from-white to-white/60 drop-shadow-sm pb-1" title={formatCurrency(stats.balance)}>{formatCurrency(stats.balance)}</h2>
            <div className="flex items-center gap-2 mt-4 inline-flex px-3 py-1.5 rounded-full bg-nova-orange/10 border border-nova-orange/20 shadow-inner">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#F97316" strokeWidth="3"><path d="M7 17l9.2-9.2M17 17V7H7"/></svg>
              <span className="text-xs font-bold text-nova-orange uppercase tracking-wider">Net Liquidity</span>
            </div>
          </div>
          <div className="flex gap-3 mt-8 relative z-10">
            <button 
              onClick={() => setIsModalOpen(true)}
              className="flex-1 bg-gradient-to-r from-nova-orange to-[#ff8c42] text-black font-extrabold py-3.5 px-4 rounded-xl transition-all hover:scale-[1.02] hover:shadow-[0_0_20px_rgba(255,90,31,0.4)] text-sm shadow-md"
            >
              Add Record
            </button>
            <button 
              onClick={onOverview}
              className="px-5 border border-white/10 flex items-center justify-center rounded-xl bg-white/5 hover:bg-white/10 font-semibold whitespace-nowrap text-sm transition-all hover:scale-[1.02] hover:border-white/20 backdrop-blur-sm"
            >
              Overview
            </button>
          </div>
        </div>

        {/* Income vs Expense Visualizer */}
        <div className="md:col-span-5 bg-nova-card/50 backdrop-blur-sm border border-nova-border rounded-3xl p-6 flex flex-col min-h-[250px] relative overflow-hidden transition-all hover:bg-nova-card hover:shadow-xl">
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full blur-3xl pointer-events-none -mt-20 -mr-20"></div>
          <div className="relative z-10 flex justify-between items-center mb-6">
            <h3 className="text-sm font-bold uppercase tracking-wider text-white/70">Flow Overview</h3>
            <div className="flex gap-4">
              <div className="flex items-center gap-2 bg-nova-bg/50 px-2.5 py-1 rounded-full border border-nova-border">
                <div className="w-2 h-2 rounded-full bg-nova-orange shadow-[0_0_8px_rgba(255,90,31,0.5)]"></div>
                <span className="text-[10px] text-white/70 uppercase font-semibold tracking-wider">In</span>
              </div>
              <div className="flex items-center gap-2 bg-nova-bg/50 px-2.5 py-1 rounded-full border border-nova-border">
                <div className="w-2 h-2 rounded-full bg-white/50"></div>
                <span className="text-[10px] text-white/70 uppercase font-semibold tracking-wider">Out</span>
              </div>
            </div>
          </div>
          <div className="relative z-10 flex-1 w-full flex items-end justify-between gap-1 mt-2">
            {/* Visualizer using the Recharts bar chart */}
            <div className="absolute inset-0">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={[
                  { name: 'Income', value: stats.income, color: '#FF6321' },
                  { name: 'Expense', value: stats.expenses, color: 'rgba(255, 255, 255, 0.4)' }
                ]} margin={{ top: 0, right: 0, left: 0, bottom: 0 }}>
                  <XAxis dataKey="name" hide />
                  <Tooltip 
                    cursor={{ fill: 'rgba(255, 255, 255, 0.05)' }}
                    contentStyle={{ backgroundColor: '#111', borderColor: '#1f2937', borderRadius: '8px', color: '#fff' }}
                    itemStyle={{ color: '#fff' }}
                  />
                  <Bar dataKey="value" radius={[4, 4, 0, 0]} maxBarSize={60}>
                    {[{color: '#FF6321'}, {color: 'rgba(255,255,255,0.4)'}].map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Top Categories Progress */}
        <div className="md:col-span-3 bg-nova-card border border-nova-border rounded-2xl p-6 overflow-hidden flex flex-col min-h-[250px]">
          <h3 className="text-sm font-bold uppercase tracking-wider text-gray-300 mb-6">Top Categories</h3>
          <div className="space-y-5 flex-grow overflow-auto pr-2">
            {expenseByCategoryData.slice(0, 3).map((item, i) => {
              const percentage = stats.expenses > 0 ? (item.value / stats.expenses) * 100 : 0;
              return (
                <div key={i}>
                  <div className="flex justify-between items-center text-xs mb-2 uppercase tracking-wide text-gray-400 gap-2">
                    <span className="truncate flex-1">{item.name}</span>
                    <span className="truncate flex-shrink-0 max-w-[80px] text-right">{formatCurrency(item.value)}</span>
                  </div>
                  <div className="w-full h-1.5 bg-nova-bg rounded-full overflow-hidden">
                    <div className={cn("h-full rounded-full", i === 0 ? "bg-nova-orange" : i === 1 ? "bg-nova-orange opacity-70" : "bg-white opacity-70")} style={{ width: `${percentage}%` }}></div>
                  </div>
                </div>
              );
            })}
            {expenseByCategoryData.length === 0 && (
              <p className="text-xs text-gray-500">No expenses recorded.</p>
            )}
          </div>
        </div>

        {/* Student Survival Engine (Days Until Broke) */}
        <div className="md:col-span-6 bg-nova-card/50 backdrop-blur-sm border border-nova-border rounded-3xl p-6 flex flex-col justify-between min-h-[250px] relative overflow-hidden transition-all hover:bg-nova-card hover:shadow-xl group">
           <div className="absolute top-0 right-0 w-48 h-48 bg-red-500/10 rounded-full blur-3xl pointer-events-none -mt-10 -mr-10 transition-all duration-500 group-hover:bg-red-500/20"></div>

           <div className="relative z-10 flex justify-between items-center mb-6">
              <h3 className="text-sm font-bold uppercase tracking-wider text-white/70">Survival Engine</h3>
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-red-500/20 to-nova-bg flex items-center justify-center border border-red-500/20 shadow-inner">
                 <Flame className="w-5 h-5 text-red-500" />
              </div>
           </div>
           
           <div className="relative z-10 flex gap-4 items-end mb-6">
             <div>
               <p className="text-xs text-white/60 uppercase font-bold mb-1 tracking-widest">Runway Left</p>
               <div className="text-5xl sm:text-6xl font-black text-transparent bg-clip-text bg-gradient-to-br from-white to-white/60 leading-none drop-shadow-sm pb-1">
                 {stats.daysUntilBroke === 999 ? '∞' : stats.daysUntilBroke} <span className="text-xl font-bold text-white/40">days</span>
               </div>
             </div>
             <div className="mb-2 bg-nova-card px-4 py-2.5 border border-white/10 rounded-2xl shadow-inner">
               <p className="text-[10px] text-white/50 uppercase font-bold mb-0.5 tracking-wider">Burn Rate</p>
               <p className="text-sm font-mono text-nova-orange font-bold tracking-tight">{formatCurrency(stats.dailyBurnRate)}<span className="text-[10px] text-white/40">/d</span></p>
             </div>
           </div>

           <div className="relative z-10">
             <div className="flex justify-between items-center text-xs font-semibold tracking-wider uppercase mb-2">
                 <span className="text-white/50">Status</span>
                 <span className={cn(stats.daysUntilBroke < 7 ? "text-red-400" : stats.daysUntilBroke < 14 ? "text-yellow-400" : "text-green-400")}>
                    {stats.daysUntilBroke < 7 ? "Critical" : stats.daysUntilBroke < 14 ? "Warning" : "Stable"}
                 </span>
             </div>
             <div className="w-full h-2.5 bg-nova-card rounded-full overflow-hidden border border-white/10 shadow-inner mb-2">
               <div 
                 className={cn("h-full rounded-full transition-all duration-1000", stats.daysUntilBroke < 7 ? "bg-gradient-to-r from-red-600 to-red-400 shadow-[0_0_10px_rgba(248,113,113,0.5)]" : stats.daysUntilBroke < 14 ? "bg-gradient-to-r from-yellow-600 to-yellow-400 shadow-[0_0_10px_rgba(250,204,21,0.5)]" : "bg-gradient-to-r from-green-600 to-green-400 shadow-[0_0_10px_rgba(74,222,128,0.5)]")} 
                 style={{ width: `${Math.min(100, (stats.daysUntilBroke / 30) * 100)}%` }}>
               </div>
             </div>
           </div>
        </div>

        {/* Scholarship & Allowance Tracker */}
        <div className="md:col-span-6 bg-nova-card/50 backdrop-blur-sm border border-nova-border rounded-3xl p-6 flex flex-col min-h-[250px] relative overflow-hidden transition-all hover:bg-nova-card hover:shadow-xl group">
           <div className="absolute top-0 right-0 w-48 h-48 bg-blue-500/10 rounded-full blur-3xl pointer-events-none -mt-10 -mr-10 transition-all duration-500 group-hover:bg-blue-500/20"></div>

           <div className="relative z-10 flex justify-between items-center mb-6">
              <h3 className="text-sm font-bold uppercase tracking-wider text-white/70">Grants & Funding</h3>
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500/20 to-nova-bg flex items-center justify-center border border-blue-500/20 shadow-inner">
                 <GraduationCap className="w-5 h-5 text-blue-400" />
              </div>
           </div>
           
           <div className="relative z-10 space-y-4 flex-grow flex flex-col justify-end">
             {/* Monthly Funds Tracker */}
             <div className="bg-nova-card p-5 rounded-2xl border border-white/5 shadow-inner">
               <div className="flex justify-between items-center mb-1">
                 <p className="text-[11px] font-bold text-white/80 uppercase tracking-widest">Monthly Inflow</p>
                 <p className="text-sm font-mono font-bold tracking-tight">{formatCurrency(stats.income)}</p>
               </div>
               <div className="flex justify-between items-end mb-3">
                 <p className="text-[11px] text-white/50 font-medium">Spent: {formatCurrency(stats.expenses)}</p>
                 <p className={cn("text-xl font-black tracking-tighter drop-shadow-sm", stats.expenses >= stats.income && stats.income > 0 ? "text-red-400" : "text-green-400")}>
                   {stats.income > 0 ? (Math.max(0, stats.income - stats.expenses) === 0 ? "DEPLETED" : `${formatCurrency(Math.max(0, stats.income - stats.expenses))} LEFT`) : "NO FUNDS"}
                 </p>
               </div>
               <div className="w-full h-1.5 bg-nova-bg/40 rounded-full overflow-hidden border border-white/5">
                 <div className="h-full bg-blue-400 shadow-[0_0_8px_rgba(96,165,250,0.5)] transition-all duration-1000" style={{ width: `${stats.income > 0 ? Math.min(100, (stats.expenses / stats.income) * 100) : 0}%` }}></div>
               </div>
             </div>

             {/* Scholarship Monitor */}
             <div className={cn("flex items-center justify-between p-4 rounded-2xl border transition-colors", stats.latestScholarship ? "bg-nova-card border-white/5 shadow-inner" : "bg-transparent border-dashed border-white/10")}>
               <div className="flex items-center gap-3">
                 <div className="w-10 h-10 rounded-xl bg-blue-500/10 text-blue-400 flex items-center justify-center border border-blue-500/20">
                   <Calendar className="w-4 h-4" />
                 </div>
                 <div>
                   <p className="text-xs font-bold text-white leading-tight uppercase tracking-wider">{stats.latestScholarship ? 'Last Major Inflow' : 'No Recent Inflows'}</p>
                   {stats.latestScholarship && <p className="text-[10px] text-white/50 mt-1 font-medium">Received {format(new Date(stats.latestScholarship.date), 'MMM dd, yyyy')}</p>}
                 </div>
               </div>
               {stats.latestScholarship && (
                 <div className="text-right">
                   <p className="text-sm font-mono font-bold text-blue-400 drop-shadow-sm">+{formatCurrency(stats.latestScholarship.amount)}</p>
                   <p className="text-[9px] text-white/50 uppercase mt-1 font-bold tracking-wider">Est. {Math.floor(stats.latestScholarship.amount / Math.max(1, stats.dailyBurnRate))} days</p>
                 </div>
               )}
             </div>
           </div>
        </div>

        {/* Recent History */}
        <div className="md:col-span-8 bg-nova-card/40 backdrop-blur-sm border border-nova-border rounded-3xl p-6 overflow-hidden flex flex-col min-h-[250px] max-h-[350px] transition-all hover:bg-nova-card hover:shadow-xl">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-sm font-bold uppercase tracking-wider text-white/70">Transaction Feed</h3>
            <span className="text-[10px] uppercase font-bold text-nova-orange tracking-widest hidden sm:inline border border-nova-orange/20 bg-nova-orange/10 px-2 py-1 rounded-full">Recent Activity</span>
          </div>
          <div className="space-y-1 flex-grow overflow-y-auto pr-2 custom-scrollbar">
            {recentTransactions.length > 0 ? recentTransactions.map((tx, i) => {
              const category = categories.find(c => c.id === tx.category);
              return (
                <div key={tx.id} className={cn("flex items-center justify-between py-3.5 gap-2 group transition-all hover:bg-white/5 px-2 rounded-xl", i < recentTransactions.length - 1 ? "border-b border-white/5" : "")}>
                  <div className="flex items-center gap-3 sm:gap-4 min-w-0">
                    <div className={cn("w-10 h-10 flex-shrink-0 rounded-xl flex items-center justify-center text-xs shadow-inner", tx.transactionType === 'income' ? 'bg-green-500/10 text-green-400 border border-green-500/20' : 'bg-nova-card text-white/50 border border-white/10 group-hover:border-white/20')}>
                       {tx.transactionType === 'income' ? <ArrowUpRight className="w-5 h-5" /> : <ArrowDownRight className="w-5 h-5" />}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-white truncate group-hover:text-nova-orange transition-colors">{tx.title}</p>
                      <p className="text-[10px] text-white/50 uppercase truncate font-medium mt-0.5">{category?.name}</p>
                    </div>
                  </div>
                  <div className="text-right flex-shrink-0 pl-2">
                    <p className={cn("text-sm font-mono font-bold truncate drop-shadow-sm", tx.transactionType === 'income' ? 'text-green-400' : 'text-white/90')}>
                      {tx.transactionType === 'income' ? '+' : '-'}{formatCurrency(tx.amount)}
                    </p>
                    <p className="text-[10px] text-white/40 hidden sm:block mt-0.5 font-medium">{format(new Date(tx.date), 'MMM dd, h:mm a')}</p>
                  </div>
                </div>
              );
            }) : (
              <div className="flex flex-col items-center justify-center h-full opacity-50">
                <Receipt className="w-8 h-8 mb-2 text-white/50" />
                <p className="text-xs text-white/50 py-2">No recent insights.</p>
              </div>
            )}
          </div>
        </div>

        {/* Savings Tracker Circle */}
        <div className="md:col-span-4 bg-gradient-to-b from-nova-orange to-[#ff8c42] rounded-3xl p-6 text-black relative flex flex-col justify-center items-center overflow-hidden min-h-[250px] shadow-2xl group hover:scale-[1.02] transition-transform">
          <div className="absolute -bottom-10 -right-10 w-40 h-40 border-[24px] border-nova-bg/10 rounded-full transition-transform duration-700 group-hover:scale-110"></div>
          <div className="absolute -top-10 -left-10 w-32 h-32 border-[16px] border-nova-bg/10 rounded-full transition-transform duration-700 group-hover:scale-110"></div>
          
          <div className="relative z-10 text-center">
            <p className="text-[10px] font-bold uppercase tracking-widest text-black/60 mb-2">Goal Trajectory</p>
            <div className="text-6xl font-black mb-1 drop-shadow-md">
              {savingsGoals.length > 0 ? Math.round((savingsGoals.reduce((acc, g) => acc + g.currentAmount, 0) / Math.max(1, savingsGoals.reduce((acc, g) => acc + g.targetAmount, 0))) * 100) : 0}%
            </div>
            <p className="text-sm font-bold tracking-tight text-black/80">Master Completion</p>
          </div>
          
          <div className="mt-8 w-full h-1.5 bg-nova-bg/10 rounded-full overflow-hidden shadow-inner">
            <div className="h-full bg-nova-bg shadow-[0_0_10px_rgba(26,28,25,0.5)]" style={{ width: `${savingsGoals.length > 0 ? Math.round((savingsGoals.reduce((acc, g) => acc + g.currentAmount, 0) / Math.max(1, savingsGoals.reduce((acc, g) => acc + g.targetAmount, 0))) * 100) : 0}%` }}></div>
          </div>
          
          <div className="mt-5 bg-nova-bg/90 text-white px-4 py-2 rounded-xl text-xs font-medium shadow-xl backdrop-blur-sm border border-nova-border overflow-hidden relative">
            <div className="absolute inset-0 bg-white/10 w-full animate-[shimmer_2s_infinite]" />
            <span className="font-bold text-nova-orange relative z-10">{formatCurrency(stats.savings)}</span> <span className="text-white/80 relative z-10">secured</span>
          </div>
        </div>

      </div>

      {/* Footer Stats */}
      <footer className="mt-6 pt-4 border-t border-nova-border flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 sm:gap-0 pb-8 sm:pb-0">
        <div className="flex flex-wrap gap-4 sm:gap-8 w-full sm:w-auto">
          <div className="flex-1 sm:flex-none min-w-0">
            <span className="text-[10px] text-gray-500 uppercase font-bold block mb-1">Monthly Income</span>
            <span className="text-sm font-mono text-white truncate block">{formatCurrency(stats.income)}</span>
          </div>
          <div className="flex-1 sm:flex-none min-w-0">
            <span className="text-[10px] text-gray-500 uppercase font-bold block mb-1">Monthly Spent</span>
            <span className="text-sm font-mono text-white truncate block">{formatCurrency(stats.expenses)}</span>
          </div>
        </div>
        <div className="flex gap-2 w-full sm:w-auto mt-2 sm:mt-0">
          <div className="px-3 py-1 bg-nova-bg border border-nova-border rounded-full text-[10px] font-bold uppercase tracking-tighter text-white whitespace-nowrap">
            {format(currentMonth, 'MMM yyyy')} Overview
          </div>
        </div>
      </footer>
      
      <TransactionModal isOpen={isModalOpen} onClose={() => { setIsModalOpen(false); setModalPreset(null); }} presetData={modalPreset} />
    </div>
  );
}
