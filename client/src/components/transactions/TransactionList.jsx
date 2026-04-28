import { useState, useEffect } from 'react';
import { format } from 'date-fns';
import { Plus, Search, ArrowUpRight, ArrowDownRight, Edit2, Trash2, Receipt } from 'lucide-react';
import { transactionAPI } from '../../services/api';
import TransactionModal from './TransactionModal';
import { cn } from '../../lib/utils';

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

function FilterButton({ active, onClick, children }) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "px-4 py-2 rounded-lg text-sm font-bold transition-all flex-1 sm:flex-none text-center shadow-sm uppercase tracking-wider",
        active 
          ? "bg-nova-card text-white border border-white/10" 
          : "text-white/40 hover:text-white hover:bg-white/5 border border-transparent"
      )}
    >
      {children}
    </button>
  );
}

export default function TransactionList() {
  const [transactions, setTransactions] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTx, setEditingTx] = useState(null);

  useEffect(() => {
    fetchTransactions();
  }, []);

  const fetchTransactions = async () => {
    try {
      const response = await transactionAPI.getAll();
      setTransactions(response.data?.transactions || []);
    } catch (error) {
      console.error('Error fetching transactions:', error);
    }
  };

  const deleteTransaction = async (id) => {
    try {
      await transactionAPI.delete(id);
      fetchTransactions();
    } catch (error) {
      console.error('Error deleting transaction:', error);
    }
  };

  const handleEdit = (id) => {
    setEditingTx(id);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingTx(null);
    fetchTransactions();
  };

  const filteredTransactions = transactions.filter(tx => {
    const matchesSearch = tx.title?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = filterType === 'all' || tx.transactionType === filterType;
    return matchesSearch && matchesType;
  });

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-white uppercase">Transactions</h1>
          <p className="text-xs text-white/50 font-medium tracking-widest uppercase mt-1">Manage your income and expenses</p>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="flex items-center justify-center gap-2 bg-gradient-to-r from-nova-orange to-[#ff8c42] text-black px-5 py-2.5 rounded-xl text-sm font-extrabold transition-all uppercase tracking-tight hover:scale-[1.02] hover:shadow-[0_0_20px_rgba(255,90,31,0.4)] shadow-md"
        >
          <Plus className="w-5 h-5" />
          Add Record
        </button>
      </div>

      <div className="bg-nova-card/40 backdrop-blur-sm border border-white/5 rounded-3xl overflow-hidden flex flex-col shadow-2xl relative">
        <div className="absolute top-0 right-0 w-96 h-96 bg-nova-orange/5 rounded-full blur-3xl pointer-events-none -mt-40 -mr-40 transition-all duration-500"></div>

        {/* Toolbar */}
        <div className="p-5 border-b border-white/5 flex flex-col sm:flex-row gap-4 items-center justify-between relative z-10 bg-nova-bg/20">
          <div className="relative w-full sm:max-w-xs">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-white/40" />
            <input
              type="text"
              placeholder="Search transactions..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-nova-card border border-white/10 text-white text-sm rounded-xl pl-11 pr-4 py-3 focus:outline-none focus:border-nova-orange/50 focus:ring-1 focus:ring-nova-orange/50 placeholder:text-white/30 transition-all shadow-inner"
            />
          </div>
          <div className="flex items-center gap-2 w-full sm:w-auto bg-nova-card border border-white/10 rounded-xl p-1.5 shadow-inner">
            <FilterButton active={filterType === 'all'} onClick={() => setFilterType('all')}>All</FilterButton>
            <FilterButton active={filterType === 'expense'} onClick={() => setFilterType('expense')}>Expenses</FilterButton>
            <FilterButton active={filterType === 'income'} onClick={() => setFilterType('income')}>Income</FilterButton>
          </div>
        </div>

        {/* List */}
        <div className="divide-y divide-white/5 relative z-10">
          {filteredTransactions.length > 0 ? (
            filteredTransactions.map(tx => {
              const category = categories.find(c => c.name === tx.category);
              return (
                <div key={tx.id} className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-white/[0.04] transition-colors group">
                  <div className="flex items-center gap-5">
                    <div 
                      className="w-14 h-14 rounded-2xl flex items-center justify-center flex-shrink-0 shadow-inner group-hover:scale-105 transition-transform"
                      style={{ backgroundColor: `${category?.color || '#FF5A1F'}15`, color: category?.color || '#FF5A1F', border: `1px solid ${category?.color || '#FF5A1F'}30` }}
                    >
                      {tx.transactionType === 'income' ? <ArrowUpRight className="w-7 h-7 drop-shadow-sm" /> : <ArrowDownRight className="w-7 h-7 drop-shadow-sm" />}
                    </div>
                    <div>
                      <p className="font-bold text-white text-lg leading-tight mb-1 group-hover:text-nova-orange transition-colors duration-300 tracking-tight">{tx.title}</p>
                      <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-white/50">
                        <span className="px-2.5 py-1 rounded bg-nova-card border border-white/5 shadow-sm" style={{ color: category?.color || '#ccc' }}>
                          {category?.name}
                        </span>
                        <span>•</span>
                        <span>{format(new Date(tx.date), 'MMM dd, yyyy')}</span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-between sm:justify-end gap-6 sm:w-auto w-full pl-16 sm:pl-0">
                    <div className={cn(
                      "text-xl font-bold tracking-tighter mx-auto sm:mx-0 drop-shadow-sm",
                      tx.transactionType === 'income' ? 'text-green-400' : 'text-white'
                    )}>
                      {tx.transactionType === 'income' ? '+' : '-'}{formatCurrency(tx.amount)}
                    </div>

                    <div className="flex items-center gap-2 opacity-100 sm:opacity-0 group-hover:opacity-100 transition-opacity">
                      <button 
                        onClick={() => handleEdit(tx.id)}
                        className="p-2.5 text-white/60 hover:text-white bg-nova-card rounded-xl border border-white/5 hover:border-white/20 shadow-sm transition-all hover:bg-white/5"
                        title="Edit Transaction"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button 
                        onClick={() => {
                          if (window.confirm('Are you sure you want to delete this transaction?')) {
                            deleteTransaction(tx.id);
                          }
                        }}
                        className="p-2.5 text-white/60 hover:text-red-400 bg-nova-card rounded-xl border border-white/5 hover:border-red-500/30 shadow-sm transition-all hover:bg-red-500/10"
                        title="Delete Transaction"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          ) : (
            <div className="p-16 text-center text-white/50 flex flex-col items-center">
              <div className="w-20 h-20 bg-nova-card rounded-full flex items-center justify-center mb-6 border border-white/10 shadow-inner">
                <Receipt className="w-10 h-10 opacity-30" />
              </div>
              <p className="text-lg font-bold text-white mb-2 tracking-tight">No transactions found</p>
              <p className="text-sm font-medium tracking-wide">Try adjusting your filters or add a new record.</p>
            </div>
          )}
        </div>
      </div>
      
      {isModalOpen && (
        <TransactionModal 
          isOpen={isModalOpen} 
          onClose={handleCloseModal} 
          transactionId={editingTx} 
        />
      )}
    </div>
  );
}
