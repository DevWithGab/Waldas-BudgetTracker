import { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import { transactionAPI, walletAPI } from '../../services/api';
import { cn } from '../../lib/utils';
import { format } from 'date-fns';

const categories = [
  { id: '1', name: 'Food & Dining', type: 'expense' },
  { id: '2', name: 'Transportation', type: 'expense' },
  { id: '3', name: 'Shopping', type: 'expense' },
  { id: '4', name: 'Entertainment', type: 'expense' },
  { id: '5', name: 'Health', type: 'expense' },
  { id: '6', name: 'Education', type: 'expense' },
  { id: '7', name: 'Bills & Utilities', type: 'expense' },
  { id: '8', name: 'Others', type: 'expense' },
  { id: '9', name: 'Salary', type: 'income' },
  { id: '10', name: 'Allowance', type: 'income' },
  { id: '11', name: 'Scholarship', type: 'income' },
  { id: '12', name: 'Freelance', type: 'income' },
  { id: '13', name: 'Investment', type: 'income' },
  { id: '14', name: 'Gift', type: 'income' },
  { id: '15', name: 'Other Income', type: 'income' },
];

const formatCurrency = (amount) => {
  return new Intl.NumberFormat('en-PH', {
    style: 'currency',
    currency: 'PHP',
    minimumFractionDigits: 0,
  }).format(amount);
};

export default function TransactionModal({ isOpen, onClose, transactionId, presetData }) {
  const [type, setType] = useState('expense');
  const [amount, setAmount] = useState('');
  const [title, setTitle] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [walletId, setWalletId] = useState('');
  const [date, setDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [wallets, setWallets] = useState([]);

  useEffect(() => {
    if (isOpen) {
      fetchWallets();
      if (transactionId) {
        fetchTransaction();
      } else if (presetData) {
        setType(presetData.type);
        setAmount(presetData.amount.toString());
        setTitle(presetData.title);
        setCategoryId(presetData.category);
        setDate(format(new Date(), 'yyyy-MM-dd'));
      } else {
        resetForm();
      }
    }
  }, [isOpen, transactionId, presetData]);

  const fetchWallets = async () => {
    try {
      const response = await walletAPI.getAll();
      const walletList = response.data?.wallets || [];
      setWallets(walletList);
      if (!walletId && walletList.length > 0) {
        setWalletId(walletList[0]._id);
      }
    } catch (error) {
      console.error('Error fetching wallets:', error);
    }
  };

  const fetchTransaction = async () => {
    try {
      const response = await transactionAPI.getById(transactionId);
      const tx = response.data?.transaction;
      if (tx) {
        setType(tx.transactionType);
        setAmount(tx.amount.toString());
        setTitle(tx.title);
        const matchingCategory = categories.find(c => c.name === tx.category);
        setCategoryId(matchingCategory?.id || '8');
        setWalletId(tx.walletId || '');
        setDate(format(new Date(tx.date), 'yyyy-MM-dd'));
      }
    } catch (error) {
      console.error('Error fetching transaction:', error);
    }
  };

  const resetForm = () => {
    setType('expense');
    setAmount('');
    setTitle('');
    setCategoryId('');
    setDate(format(new Date(), 'yyyy-MM-dd'));
  };

  if (!isOpen) return null;

  const filteredCategories = categories.filter(c => c.type === type);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title || !amount || !categoryId || !date || !walletId) return;

    const selectedCategory = categories.find(c => c.id === categoryId);
    const payload = {
      transactionType: type,
      title,
      amount: parseFloat(amount),
      category: selectedCategory?.name || 'Others',
      walletId: walletId,
      date: new Date(date).toISOString(),
    };

    try {
      if (transactionId) {
        await transactionAPI.update(transactionId, payload);
      } else {
        await transactionAPI.create(payload);
      }
      onClose();
    } catch (error) {
      console.error('Error saving transaction:', error);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div 
        className="absolute inset-0 bg-nova-bg/80 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />
      
      <div className="relative bg-nova-card border border-nova-border rounded-2xl w-full max-w-md shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        <div className="flex items-center justify-between p-5 border-b border-nova-border">
          <h2 className="text-lg font-semibold text-white">
            {transactionId ? 'Edit Transaction' : 'New Transaction'}
          </h2>
          <button 
            onClick={onClose}
            className="p-1 rounded-md text-nova-text-muted hover:text-white hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5">
          <div className="flex bg-nova-bg p-1 rounded-lg border border-nova-border mb-6">
            <button
              type="button"
              onClick={() => setType('expense')}
              className={cn(
                "flex-1 py-2 text-sm font-medium rounded-md transition-all uppercase tracking-wide",
                type === 'expense' 
                  ? "bg-nova-card text-white shadow-sm border border-nova-border" 
                  : "text-nova-text-muted hover:text-white"
              )}
            >
              Expense
            </button>
            <button
              type="button"
              onClick={() => setType('income')}
              className={cn(
                "flex-1 py-2 text-sm font-medium rounded-md transition-all uppercase tracking-wide",
                type === 'income' 
                  ? "bg-nova-card text-white shadow-sm border border-nova-border" 
                  : "text-nova-text-muted hover:text-white"
              )}
            >
              Income
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-nova-text-muted uppercase tracking-wider mb-1.5">Amount</label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-nova-text-muted font-medium">₱</span>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  required
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="w-full bg-nova-bg border border-nova-border text-white text-lg rounded-xl pl-8 pr-4 py-3 focus:outline-none focus:border-nova-orange focus:ring-1 focus:ring-nova-orange transition-all"
                  placeholder="0.00"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-nova-text-muted uppercase tracking-wider mb-1.5">Title</label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full bg-nova-bg border border-nova-border text-white text-sm rounded-xl px-4 py-3 focus:outline-none focus:border-nova-orange focus:ring-1 focus:ring-nova-orange transition-all placeholder:text-nova-text-muted/50"
                placeholder={type === 'expense' ? "e.g. Jollibee Lunch" : "e.g. Monthly Allowance"}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="col-span-2">
                <label className="block text-xs font-semibold text-nova-text-muted uppercase tracking-wider mb-1.5">Wallet / Source *</label>
                <select
                  required
                  value={walletId}
                  onChange={(e) => setWalletId(e.target.value)}
                  className="w-full bg-nova-bg border border-nova-border text-white text-sm rounded-xl px-4 py-3 focus:outline-none focus:border-nova-orange focus:ring-1 focus:ring-nova-orange transition-all appearance-none"
                >
                  <option value="" disabled>Select a wallet...</option>
                  {wallets.map(w => (
                    <option key={w._id} value={w._id}>{w.name} ({formatCurrency(w.balance)})</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-nova-text-muted uppercase tracking-wider mb-1.5">Category</label>
                <select
                  required
                  value={categoryId}
                  onChange={(e) => setCategoryId(e.target.value)}
                  className="w-full bg-nova-bg border border-nova-border text-white text-sm rounded-xl px-4 py-3 focus:outline-none focus:border-nova-orange focus:ring-1 focus:ring-nova-orange transition-all appearance-none"
                >
                  <option value="" disabled>Select...</option>
                  {filteredCategories.map(c => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-nova-text-muted uppercase tracking-wider mb-1.5">Date</label>
                <input
                  type="date"
                  required
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full bg-nova-bg border border-nova-border text-white text-sm rounded-xl px-4 py-3 focus:outline-none focus:border-nova-orange focus:ring-1 focus:ring-nova-orange transition-all"
                  style={{ colorScheme: 'dark' }}
                />
              </div>
            </div>

            <div className="pt-4 mt-6 border-t border-nova-border flex gap-3">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 px-4 py-3 rounded-xl text-sm font-medium text-white bg-nova-card border border-nova-border hover:bg-white/5 transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="flex-1 px-4 py-3 rounded-xl text-sm font-medium text-white bg-nova-orange border border-nova-orange hover:bg-nova-orange-hover hover:border-nova-orange-hover transition-colors shadow-[0_0_20px_rgba(255,90,31,0.3)] hover:shadow-[0_0_25px_rgba(255,90,31,0.5)]"
              >
                Save
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
