import { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import { savingsAPI } from '../../services/api';

export default function SavingsGoalModal({ isOpen, onClose, goalId }) {
  const [title, setTitle] = useState('');
  const [targetAmount, setTargetAmount] = useState('');
  const [currentAmount, setCurrentAmount] = useState('0');
  const [deadline, setDeadline] = useState('');

  useEffect(() => {
    if (isOpen) {
      if (goalId) {
        fetchGoal();
      } else {
        resetForm();
      }
    }
  }, [goalId, isOpen]);

  const fetchGoal = async () => {
    try {
      const response = await savingsAPI.getAll();
      const goals = response.data?.savings || [];
      const goal = goals.find(g => g._id === goalId);
      if (goal) {
        setTitle(goal.title);
        setTargetAmount(goal.targetAmount.toString());
        setCurrentAmount(goal.currentProgress.toString());
        setDeadline(goal.deadline ? new Date(goal.deadline).toISOString().split('T')[0] : '');
      }
    } catch (error) {
      console.error('Error fetching goal:', error);
    }
  };

  const resetForm = () => {
    setTitle('');
    setTargetAmount('');
    setCurrentAmount('0');
    setDeadline('');
  };

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title || !targetAmount) return;

    const payload = {
      title,
      targetAmount: parseFloat(targetAmount),
      currentProgress: parseFloat(currentAmount) || 0,
      deadline: deadline ? new Date(deadline).toISOString() : undefined,
    };

    try {
      if (goalId) {
        await savingsAPI.update(goalId, payload);
      } else {
        await savingsAPI.create(payload);
      }
      onClose();
    } catch (error) {
      console.error('Error saving goal:', error);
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
            {goalId ? 'Edit Savings Goal' : 'New Savings Goal'}
          </h2>
          <button 
            onClick={onClose}
            className="p-1 rounded-md text-nova-text-muted hover:text-white hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-nova-text-muted uppercase tracking-wider mb-1.5">Goal Title</label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full bg-nova-bg border border-nova-border text-white text-sm rounded-xl px-4 py-3 focus:outline-none focus:border-nova-orange focus:ring-1 focus:ring-nova-orange transition-all placeholder:text-nova-text-muted/50"
                placeholder="e.g. New Laptop"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-nova-text-muted uppercase tracking-wider mb-1.5">Target Amount</label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-nova-text-muted font-medium">₱</span>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    required
                    value={targetAmount}
                    onChange={(e) => setTargetAmount(e.target.value)}
                    className="w-full bg-nova-bg border border-nova-border text-white text-lg rounded-xl pl-8 pr-4 py-3 focus:outline-none focus:border-nova-orange focus:ring-1 focus:ring-nova-orange transition-all"
                    placeholder="0.00"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-nova-text-muted uppercase tracking-wider mb-1.5">Current Progress</label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-nova-text-muted font-medium">₱</span>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    required
                    value={currentAmount}
                    onChange={(e) => setCurrentAmount(e.target.value)}
                    className="w-full bg-nova-bg border border-nova-border text-white text-lg rounded-xl pl-8 pr-4 py-3 focus:outline-none focus:border-nova-orange focus:ring-1 focus:ring-nova-orange transition-all"
                    placeholder="0.00"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-nova-text-muted uppercase tracking-wider mb-1.5">Deadline (Optional)</label>
              <input
                type="date"
                value={deadline}
                onChange={(e) => setDeadline(e.target.value)}
                className="w-full bg-nova-bg border border-nova-border text-white text-sm rounded-xl px-4 py-3 focus:outline-none focus:border-nova-orange focus:ring-1 focus:ring-nova-orange transition-all"
                style={{ colorScheme: 'dark' }}
              />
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
                Save Goal
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
