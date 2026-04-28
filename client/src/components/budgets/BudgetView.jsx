import { useState, useEffect } from 'react';
import { budgetAPI, transactionAPI } from '../../services/api';
import { cn } from '../../lib/utils';
import { Plus, Pencil, Trash2, AlertCircle } from 'lucide-react';
import { isSameMonth } from 'date-fns';
import BudgetModal from './BudgetModal';
import { 
  GiHamburger, GiBus, GiShoppingCart, GiPopcorn, 
  GiHeartBeats, GiBookshelf, GiPayMoney, GiWallet 
} from 'react-icons/gi';

const categoryIcons = {
  'Food & Dining': GiHamburger,
  'Transportation': GiBus,
  'Shopping': GiShoppingCart,
  'Entertainment': GiPopcorn,
  'Health': GiHeartBeats,
  'Education': GiBookshelf,
  'Bills & Utilities': GiPayMoney,
  'Others': GiWallet,
};

const categories = [
  { id: '1', name: 'Food & Dining', color: '#F97316' },
  { id: '2', name: 'Transportation', color: '#FCD34D' },
  { id: '3', name: 'Shopping', color: '#10B981' },
  { id: '4', name: 'Entertainment', color: '#8B5CF6' },
  { id: '5', name: 'Health', color: '#EF4444' },
  { id: '6', name: 'Education', color: '#3B82F6' },
  { id: '7', name: 'Bills & Utilities', color: '#6B7280' },
  { id: '8', name: 'Others', color: '#9CA3AF' },
];

const formatCurrency = (amount) => {
  return new Intl.NumberFormat('en-PH', {
    style: 'currency',
    currency: 'PHP',
    minimumFractionDigits: 0,
  }).format(amount);
};

export default function BudgetView() {
  const [budgets, setBudgets] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingBudgetId, setEditingBudgetId] = useState(null);
  
  const currentMonth = new Date();

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const month = currentMonth.getMonth() + 1;
      const year = currentMonth.getFullYear();
      
      const [budgetsRes, transactionsRes] = await Promise.all([
        budgetAPI.getAll(`?month=${month}&year=${year}`),
        transactionAPI.getAll(),
      ]);
      setBudgets(budgetsRes.data?.budgets || []);
      setTransactions(transactionsRes.data?.transactions || []);
    } catch (error) {
      console.error('Error fetching data:', error);
    }
  };

  const handleOpenModal = (id) => {
    setEditingBudgetId(id || null);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingBudgetId(null);
    fetchData();
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this budget?')) {
      try {
        await budgetAPI.delete(id);
        fetchData();
      } catch (error) {
        console.error('Error deleting budget:', error);
      }
    }
  };

  const budgetProgress = budgets.map(budget => {
    const category = categories.find(c => c.id === budget.category);
    
    let spent = 0;
    transactions.forEach(tx => {
      if (tx.category === budget.category && tx.transactionType === 'expense' && isSameMonth(new Date(tx.date), currentMonth)) {
        spent += tx.amount;
      }
    });

    const percentage = Math.min(100, Math.round((spent / (budget.amount || 1)) * 100));
    const isOver = spent > budget.amount;
    const isWarning = percentage > 85 && !isOver;

    return {
      ...budget,
      category,
      spent,
      percentage,
      isOver,
      isWarning,
    };
  });

  const totalBudgeted = budgets.reduce((acc, b) => acc + b.amount, 0);
  const totalSpentInBudgets = budgetProgress.reduce((acc, bp) => acc + bp.spent, 0);
  const overallPercentage = Math.min(100, Math.round((totalSpentInBudgets / (totalBudgeted || 1)) * 100));

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div>
          <h1 className="text-2xl font-black tracking-tighter text-white uppercase italic">Budgets</h1>
          <p className="text-xs text-white/40 font-bold tracking-[0.2em] uppercase mt-1">Monthly spending boundaries</p>
        </div>
        <button
          onClick={() => handleOpenModal()}
          className="flex items-center justify-center gap-2 bg-gradient-to-r from-nova-orange to-[#ff8c42] text-black px-6 py-3 rounded-2xl text-sm font-black transition-all uppercase tracking-widest hover:scale-[1.02] hover:shadow-[0_0_20px_rgba(255,90,31,0.4)] shadow-md group"
        >
          <Plus className="w-5 h-5 transition-transform group-hover:rotate-90" />
          Add Budget
        </button>
      </div>

      {/* Summary Header */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-nova-card/50 backdrop-blur-md border border-white/5 rounded-2xl p-6 relative overflow-hidden group">
          <div className="absolute -top-10 -right-10 w-40 h-40 bg-nova-orange/10 rounded-full blur-3xl pointer-events-none group-hover:bg-nova-orange/20 transition-all duration-700"></div>
          <div className="relative z-10">
            <p className="text-xs font-semibold text-white/40 uppercase tracking-wider mb-2">Master Utilization</p>
            <div className="flex items-baseline gap-2 mb-4">
              <span className="text-4xl font-bold tracking-tight text-white drop-shadow-sm">{overallPercentage}%</span>
              <span className="text-sm font-semibold text-white/30 uppercase tracking-widest">Efficiency</span>
            </div>
            <div className="h-2 w-full bg-nova-bg/40 rounded-full overflow-hidden border border-white/5 shadow-inner">
               <div 
                 className="h-full bg-gradient-to-r from-nova-orange to-[#ff8c42] transition-all duration-1000 shadow-[0_0_10px_rgba(255,90,31,0.5)]" 
                 style={{ width: `${overallPercentage}%` }}
               />
            </div>
          </div>
        </div>

        <div className="bg-nova-card/50 backdrop-blur-md border border-white/5 rounded-2xl p-6 flex flex-col justify-center relative overflow-hidden group">
          <div className="absolute -bottom-10 -left-10 w-40 h-40 bg-blue-500/5 rounded-full blur-3xl pointer-events-none group-hover:bg-blue-500/10 transition-all duration-700"></div>
          <div className="relative z-10 flex justify-between items-end">
            <div>
              <p className="text-xs font-semibold text-white/40 uppercase tracking-wider mb-1">Total Allocated</p>
              <h2 className="text-2xl font-bold tracking-tight text-white">{formatCurrency(totalBudgeted)}</h2>
            </div>
            <div className="text-right">
              <p className="text-xs font-semibold text-white/40 uppercase tracking-wider mb-1">Consumed</p>
              <h2 className="text-xl font-bold tracking-tight text-nova-orange">{formatCurrency(totalSpentInBudgets)}</h2>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3 gap-4">
        {budgetProgress.map(bp => {
          const color = bp.category?.color || '#FF5A1F';
          const CategoryIcon = categoryIcons[bp.category?.name] || GiWallet;
          return (
          <div 
            key={bp._id} 
            className="rounded-2xl p-6 relative group transition-all overflow-hidden shadow-lg hover:shadow-xl hover:-translate-y-1 border border-white/10"
            style={{ 
              background: `linear-gradient(135deg, ${color}e6, ${color})`,
              color: '#fff'
            }}
          >
            <div className="absolute top-0 right-0 opacity-20 pointer-events-none transform translate-x-4 -translate-y-4">
              <CategoryIcon className="w-32 h-32" />
            </div>

            <div className="flex items-start justify-between mb-6 relative z-10">
              <div className="flex items-center gap-3">
                <div 
                  className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 shadow-sm bg-black/20"
                >
                  <CategoryIcon className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h3 className="text-lg font-bold tracking-tight text-white mb-0.5">{bp.category?.name}</h3>
                  <p className="text-[10px] font-bold text-white/80 uppercase tracking-widest shadow-sm">Budget Target</p>
                </div>
              </div>

              <div className="flex items-center gap-1 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity bg-black/20 backdrop-blur-md rounded-lg p-1">
                <button 
                  onClick={() => handleOpenModal(bp._id)}
                  className="p-1.5 text-white/80 hover:text-white rounded-md transition-colors"
                  title="Edit Budget"
                >
                  <Pencil className="w-4 h-4" />
                </button>
                <button 
                  onClick={() => handleDelete(bp._id)}
                  className="p-1.5 text-white/80 hover:text-red-200 rounded-md transition-colors"
                  title="Delete Budget"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="relative z-10 mb-6 flex justify-between items-end">
              <div>
                <p className="text-[10px] font-semibold text-white/80 uppercase tracking-wider mb-1 shadow-sm">Spent So Far</p>
                <div className="flex items-baseline gap-2">
                  <span className={cn("text-2xl font-bold tracking-tight shadow-sm", bp.isOver ? 'text-red-200' : 'text-white')}>
                    {formatCurrency(bp.spent)}
                  </span>
                  <span className="text-xs font-semibold text-white/70 shadow-sm">/ {formatCurrency(bp.amount)}</span>
                </div>
              </div>
              <div className="text-right">
                <div className={cn(
                  "text-2xl font-bold tracking-tight shadow-sm",
                  bp.isOver ? "text-red-200" : (bp.isWarning ? "text-yellow-200" : "text-white")
                )}>
                  {bp.percentage}%
                </div>
                {bp.isOver && (
                  <div className="flex items-center gap-1 text-red-100 text-[10px] font-bold uppercase tracking-widest mt-1">
                    <AlertCircle className="w-3 h-3" />
                    Limit Exceeded
                  </div>
                )}
              </div>
            </div>

            <div className="space-y-3 relative z-10">
              <div className="h-1.5 w-full bg-black/20 rounded-full overflow-hidden shadow-inner">
                <div 
                  className={cn(
                    "h-full rounded-full transition-all duration-1000 shadow-sm bg-white"
                  )}
                  style={{ width: `${Math.min(100, bp.percentage)}%` }}
                />
              </div>
              <div className="flex justify-between items-center text-[10px] font-semibold uppercase tracking-wider shadow-sm">
                <span className="text-white/80">Efficiency</span>
                <span className={cn(bp.isOver ? "text-red-200" : "text-white")}>
                  {bp.isOver ? `Over by ${formatCurrency(bp.spent - bp.amount)}` : `${formatCurrency(bp.amount - bp.spent)} Left`}
                </span>
              </div>
            </div>
          </div>
        )})}

        {budgets.length === 0 && (
          <div className="md:col-span-2 p-16 text-center text-white/30 flex flex-col items-center bg-nova-card/20 border border-dashed border-white/10 rounded-3xl">
            <div className="w-16 h-16 bg-white/5 rounded-full flex items-center justify-center mb-6 shadow-inner border border-white/5">
              <GiWallet className="w-8 h-8 opacity-20" />
            </div>
            <p className="text-lg font-bold text-white/60 tracking-tight">Financial boundaries are empty</p>
            <p className="text-sm font-medium tracking-wide max-w-xs mt-2">Start by setting monthly spending limits for your categories to keep your &quot;Waldas&quot; in check.</p>
          </div>
        )}
      </div>

      <BudgetModal 
        isOpen={isModalOpen} 
        onClose={handleCloseModal} 
        budgetId={editingBudgetId} 
      />
    </div>
  );
}
