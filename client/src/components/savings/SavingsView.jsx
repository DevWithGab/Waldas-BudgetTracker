import { useState, useEffect } from 'react';
import { savingsAPI } from '../../services/api';
import { Target, Plus, Pencil, Trash2 } from 'lucide-react';
import SavingsGoalModal from './SavingsGoalModal';

const formatCurrency = (amount) => {
  return new Intl.NumberFormat('en-PH', {
    style: 'currency',
    currency: 'PHP',
    minimumFractionDigits: 0,
  }).format(amount);
};

export default function SavingsView() {
  const [savingsGoals, setSavingsGoals] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingGoalId, setEditingGoalId] = useState(null);

  useEffect(() => {
    fetchSavingsGoals();
  }, []);

  const fetchSavingsGoals = async () => {
    try {
      const response = await savingsAPI.getAll();
      setSavingsGoals(response?.data || []);
    } catch (error) {
      console.error('Error fetching savings goals:', error);
    }
  };

  const handleOpenModal = (id) => {
    setEditingGoalId(id || null);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingGoalId(null);
    fetchSavingsGoals();
  };

  const handleDelete = async (id, e) => {
    e.stopPropagation();
    if (window.confirm('Are you sure you want to delete this savings goal?')) {
      try {
        await savingsAPI.delete(id);
        fetchSavingsGoals();
      } catch (error) {
        console.error('Error deleting savings goal:', error);
      }
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div>
          <h1 className="text-2xl font-black tracking-tighter text-white uppercase italic">Savings Goals</h1>
          <p className="text-xs text-white/40 font-bold tracking-[0.2em] uppercase mt-1">Unlock your financial milestones</p>
        </div>
        <button
          onClick={() => handleOpenModal()}
          className="flex items-center justify-center gap-2 bg-gradient-to-r from-nova-orange to-[#ff8c42] text-black px-6 py-3 rounded-2xl text-sm font-black transition-all uppercase tracking-widest hover:scale-[1.02] hover:shadow-[0_0_20px_rgba(255,90,31,0.4)] shadow-md group"
        >
          <Plus className="w-5 h-5 transition-transform group-hover:rotate-90" />
          Add Goal
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {savingsGoals.map(goal => {
          const zeroDivisionSafeTarget = goal.targetAmount > 0 ? goal.targetAmount : 1;
          const percentage = Math.min(100, Math.round((goal.currentProgress / zeroDivisionSafeTarget) * 100));
          const r = 40;
          const circumference = 2 * Math.PI * r;
          const strokeDashoffset = circumference - (circumference * percentage) / 100;
          
          return (
            <div 
              key={goal._id} 
              className="bg-nova-card/40 backdrop-blur-sm border border-white/5 rounded-[2rem] p-6 relative overflow-hidden group transition-all duration-500 hover:bg-nova-card hover:shadow-2xl hover:border-white/10 hover:-translate-y-1"
            >
              <div 
                className="absolute -top-10 -right-10 w-40 h-40 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none group-hover:bg-emerald-500/20 transition-all duration-700" 
              />

              <div className="flex items-start justify-between mb-8 relative z-10">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 rounded-2xl flex items-center justify-center flex-shrink-0 shadow-inner group-hover:scale-110 transition-transform duration-500 bg-emerald-500/10 text-emerald-500 border border-emerald-500/20">
                    <Target className="w-7 h-7 drop-shadow-sm" />
                  </div>
                  <div>
                    <h3 className="text-lg font-black tracking-tight text-white group-hover:text-emerald-400 transition-colors duration-300">{goal.title}</h3>
                    <p className="text-[10px] font-bold text-white/40 uppercase tracking-widest mt-0.5">Target Vault</p>
                  </div>
                </div>
                
                <div className="flex items-center gap-1 opacity-100 sm:opacity-0 group-hover:opacity-100 transition-all duration-300 transform sm:translate-x-2 group-hover:translate-x-0 bg-nova-bg/20 backdrop-blur-md p-1 rounded-xl border border-white/5 shadow-lg">
                  <button 
                    onClick={() => handleOpenModal(goal._id)}
                    className="p-1.5 text-white/50 hover:text-white rounded-lg transition-colors hover:bg-white/5"
                    title="Edit Goal"
                  >
                    <Pencil className="w-4 h-4" />
                  </button>
                  <button 
                    onClick={(e) => handleDelete(goal._id, e)}
                    className="p-1.5 text-white/50 hover:text-red-400 rounded-lg transition-colors hover:bg-red-500/10"
                    title="Delete Goal"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="relative z-10 mb-8 flex flex-col items-center justify-center py-2">
                <div className="relative w-40 h-40 flex items-center justify-center group-hover:scale-105 transition-transform duration-700">
                  <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                    <circle 
                      cx="50" cy="50" r={r} 
                      fill="none" stroke="currentColor" strokeWidth="8" 
                      className="text-white/5" 
                    />
                    <circle 
                      cx="50" cy="50" r={r} 
                      fill="none" stroke="currentColor" strokeWidth="8" 
                      strokeDasharray={circumference} 
                      strokeDashoffset={strokeDashoffset}
                      strokeLinecap="round"
                      className="text-emerald-500 drop-shadow-[0_0_12px_rgba(16,185,129,0.5)] transition-all duration-1000" 
                    />
                  </svg>
                  <div className="absolute flex flex-col items-center justify-center text-center">
                    <span className="text-3xl font-black tracking-tighter text-white">{percentage}%</span>
                    <span className="text-[10px] font-bold text-emerald-500/80 uppercase tracking-widest mt-1">Achieved</span>
                  </div>
                </div>
              </div>

              <div className="relative z-10 flex justify-between items-end bg-nova-bg/20 rounded-2xl p-5 border border-white/5 shadow-inner">
                <div>
                  <p className="text-[10px] font-black text-white/30 uppercase tracking-[0.2em] mb-1">Saved</p>
                  <div className="text-xl font-black tracking-tighter text-white">
                    {formatCurrency(goal.currentProgress)}
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-[10px] font-black text-white/30 uppercase tracking-[0.2em] mb-1">Goal</p>
                  <div className="text-lg font-black tracking-tighter text-white/40">
                    {formatCurrency(goal.targetAmount)}
                  </div>
                </div>
              </div>
            </div>
          );
        })}

        {savingsGoals.length === 0 && (
          <div className="md:col-span-2 lg:col-span-3 p-16 text-center text-white/30 flex flex-col items-center bg-nova-card/20 border border-dashed border-white/10 rounded-3xl">
            <div className="w-16 h-16 bg-white/5 rounded-full flex items-center justify-center mb-6 shadow-inner border border-white/5">
              <Target className="w-8 h-8 opacity-20" />
            </div>
            <p className="text-lg font-bold text-white/60 tracking-tight">No savings goals yet</p>
            <p className="text-sm font-medium tracking-wide max-w-xs mt-2">Create your first goal to start tracking your progress towards a new purchase, trip, or milestone.</p>
          </div>
        )}
      </div>

      <SavingsGoalModal 
        isOpen={isModalOpen} 
        onClose={handleCloseModal} 
        goalId={editingGoalId} 
      />
    </div>
  );
}
