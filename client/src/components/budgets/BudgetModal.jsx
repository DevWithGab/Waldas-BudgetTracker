import { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import { budgetAPI } from '../../services/api';

const categories = [
  { id: '1', name: 'Food & Dining', type: 'expense' },
  { id: '2', name: 'Transportation', type: 'expense' },
  { id: '3', name: 'Shopping', type: 'expense' },
  { id: '4', name: 'Entertainment', type: 'expense' },
  { id: '5', name: 'Health', type: 'expense' },
  { id: '6', name: 'Education', type: 'expense' },
  { id: '7', name: 'Bills & Utilities', type: 'expense' },
  { id: '8', name: 'Others', type: 'expense' },
];

export default function BudgetModal({ isOpen, onClose, budgetId }) {
  const [selectedCategory, setSelectedCategory] = useState('');
  const [amount, setAmount] = useState('');
  const [budgets, setBudgets] = useState([]);

  useEffect(() => {
    if (isOpen) {
      fetchBudgets();
      if (budgetId) {
        fetchBudget();
      } else {
        resetForm();
      }
    }
  }, [isOpen, budgetId]);

  const fetchBudgets = async () => {
    try {
      const now = new Date();
      const month = now.getMonth() + 1;
      const year = now.getFullYear();
      const response = await budgetAPI.getAll(`?month=${month}&year=${year}`);
      setBudgets(response.data?.budgets || []);
    } catch (error) {
      console.error('Error fetching budgets:', error);
    }
  };

  const fetchBudget = async () => {
    try {
      const now = new Date();
      const month = now.getMonth() + 1;
      const year = now.getFullYear();
      const response = await budgetAPI.getAll(`?month=${month}&year=${year}`);
      const budgetList = response.data?.budgets || [];
      const budget = budgetList.find(b => b._id === budgetId);
      if (budget) {
        setSelectedCategory(budget.category);
        setAmount(budget.amount.toString());
      }
    } catch (error) {
      console.error('Error fetching budget:', error);
    }
  };

  const resetForm = () => {
    setSelectedCategory('');
    setAmount('');
  };

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedCategory || !amount) return;

    const now = new Date();
    const categoryName = categories.find(c => c.id === selectedCategory)?.name;
    const payload = {
      category: categoryName,
      amount: parseFloat(amount),
      month: now.getMonth() + 1,
      year: now.getFullYear(),
    };

    try {
      if (budgetId) {
        await budgetAPI.update(budgetId, payload);
      } else {
        await budgetAPI.create(payload);
      }
      onClose();
    } catch (error) {
      console.error('Error saving budget:', error);
    }
  };

  const availableCategories = categories.filter(c => 
    c.type === 'expense' && (!budgets.some(b => b.category === c.id) || (budgetId && budgets.find(b => b._id === budgetId)?.category === c.id))
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div 
        className="absolute inset-0 bg-black/80 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />
      
      <div className="relative bg-nova-card border border-white/10 rounded-3xl w-full max-w-md shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        <div className="flex items-center justify-between p-6 border-b border-white/5 bg-black/20">
          <h2 className="text-xl font-bold text-white tracking-tight">
            {budgetId ? 'Edit Budget' : 'Set New Budget'}
          </h2>
          <button 
            onClick={onClose}
            className="p-1.5 rounded-lg text-white/40 hover:text-white hover:bg-white/10 transition-all"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-[10px] font-bold text-white/50 uppercase tracking-[0.2em] mb-2 pl-1">Category</label>
              <select
                required
                disabled={!!budgetId}
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="w-full bg-nova-card border border-white/10 text-white text-sm rounded-2xl px-4 py-4 focus:outline-none focus:border-nova-orange/50 focus:ring-1 focus:ring-nova-orange/50 transition-all appearance-none disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <option value="">Select Category</option>
                {availableCategories.map(cat => (
                  <option key={cat.id} value={cat.id}>{cat.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[10px] font-bold text-white/50 uppercase tracking-[0.2em] mb-2 pl-1">Monthly Limit</label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-white/30 font-bold">₱</span>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  required
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="w-full bg-nova-card border border-white/10 text-white text-2xl font-bold rounded-2xl pl-10 pr-4 py-4 focus:outline-none focus:border-nova-orange/50 focus:ring-1 focus:ring-nova-orange/50 transition-all tracking-tighter"
                  placeholder="0.00"
                />
              </div>
              <p className="text-[10px] text-white/30 mt-2 pl-1 font-medium italic">Spending above this will trigger a warning on the dashboard.</p>
            </div>

            <div className="pt-4 flex gap-3">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 px-4 py-4 rounded-2xl text-sm font-bold text-white/60 bg-white/5 border border-white/5 hover:bg-white/10 hover:text-white transition-all"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="flex-1 px-4 py-4 rounded-2xl text-sm font-black text-black bg-gradient-to-r from-nova-orange to-[#ff8c42] hover:opacity-90 transition-all shadow-[0_0_20px_rgba(255,90,31,0.3)] uppercase tracking-widest"
              >
                {budgetId ? 'Update' : 'Save Budget'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
