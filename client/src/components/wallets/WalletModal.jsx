import { useState, useEffect } from 'react';
import { X, Wallet, Banknote, CreditCard, Building2 } from 'lucide-react';
import { walletAPI } from '../../services/api';
import { cn } from '../../lib/utils';
import { SiVisa, SiMastercard, SiPaypal, SiAmericanexpress } from 'react-icons/si';
import { FaUniversity, FaWallet, FaMoneyBillWave } from 'react-icons/fa';

const WALLET_COLORS = [
  '#3B82F6', // Blue
  '#EF4444', // Red
  '#10B981', // Green
  '#F59E0B', // Yellow
  '#8B5CF6', // Purple
  '#EC4899', // Pink
  '#14B8A6', // Teal
  '#F97316', // Orange
  '#6366F1', // Indigo
];

const PROVIDERS = [
  { name: 'GCash', icon: FaWallet, color: '#007DFF', bgColor: '#E3F2FD' },
  { name: 'PayMaya', icon: CreditCard, color: '#00D632', bgColor: '#E8F5E9' },
  { name: 'PayPal', icon: SiPaypal, color: '#00457C', bgColor: '#E3F2FD' },
  { name: 'BDO', icon: FaUniversity, color: '#005BAA', bgColor: '#E3F2FD' },
  { name: 'BPI', icon: FaUniversity, color: '#E31837', bgColor: '#FFEBEE' },
  { name: 'Metrobank', icon: FaUniversity, color: '#ED1C24', bgColor: '#FFEBEE' },
  { name: 'UnionBank', icon: FaUniversity, color: '#00843D', bgColor: '#E8F5E9' },
  { name: 'Security Bank', icon: FaUniversity, color: '#00843D', bgColor: '#E8F5E9' },
  { name: 'Landbank', icon: FaUniversity, color: '#006838', bgColor: '#E8F5E9' },
  { name: 'Visa', icon: SiVisa, color: '#1A1F71', bgColor: '#E8EAF6' },
  { name: 'Mastercard', icon: SiMastercard, color: '#EB001B', bgColor: '#FFEBEE' },
  { name: 'Amex', icon: SiAmericanexpress, color: '#006FCF', bgColor: '#E3F2FD' },
  { name: 'Cash', icon: FaMoneyBillWave, color: '#10B981', bgColor: '#E8F5E9' },
  { name: 'Other', icon: Wallet, color: '#6B7280', bgColor: '#F3F4F6' },
];

export default function WalletModal({ isOpen, onClose, walletId }) {
  const [name, setName] = useState('');
  const [bankName, setBankName] = useState('');
  const [provider, setProvider] = useState('');
  const [type, setType] = useState('debit');
  const [balance, setBalance] = useState('');
  const [creditLimit, setCreditLimit] = useState('');
  const [color, setColor] = useState('#3B82F6');

  useEffect(() => {
    if (isOpen) {
      if (walletId) {
        fetchWallet();
      } else {
        resetForm();
      }
    }
  }, [walletId, isOpen]);

  const fetchWallet = async () => {
    try {
      const response = await walletAPI.getById(walletId);
      const wallet = response.data?.wallet;
      if (wallet) {
        setName(wallet.name);
        setBankName(wallet.bankName);
        setProvider(wallet.bankName || '');
        setType(wallet.type);
        setBalance(wallet.balance.toString());
        setCreditLimit(wallet.creditLimit?.toString() || '');
        setColor(wallet.color || '#3B82F6');
      }
    } catch (error) {
      console.error('Error fetching wallet:', error);
    }
  };

  const resetForm = () => {
    setName('');
    setBankName('');
    setProvider('');
    setType('debit');
    setBalance('');
    setCreditLimit('');
    setColor(WALLET_COLORS[Math.floor(Math.random() * WALLET_COLORS.length)]);
  };

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name || !balance || !provider) return;

    const selectedProvider = PROVIDERS.find(p => p.name === provider);
    const payload = {
      name,
      bankName: provider,
      type,
      currency: 'PHP',
      balance: parseFloat(balance),
      creditLimit: type === 'credit' && creditLimit ? parseFloat(creditLimit) : undefined,
      color: selectedProvider?.color || color,
    };

    try {
      if (walletId) {
        await walletAPI.update(walletId, payload);
      } else {
        await walletAPI.create(payload);
      }
      onClose();
    } catch (error) {
      console.error('Error saving wallet:', error);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto">
      <div 
        className="absolute inset-0 bg-nova-bg/80 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />
      
      <div className="relative bg-nova-card border border-nova-border rounded-2xl w-full max-w-md shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200 my-8">
        <div className="flex items-center justify-between p-5 border-b border-nova-border">
          <h2 className="text-lg font-semibold text-white">
            {walletId ? 'Edit Account' : 'New Account'}
          </h2>
          <button 
            onClick={onClose}
            className="p-1 rounded-md text-nova-text-muted hover:text-white hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 max-h-[calc(100vh-12rem)] overflow-y-auto">
          <div className="grid grid-cols-3 gap-2 bg-nova-bg p-1 rounded-lg border border-nova-border mb-6">
            {['debit', 'credit', 'cash'].map(t => (
              <button
                key={t}
                type="button"
                onClick={() => setType(t)}
                className={cn(
                  "py-2 text-sm font-medium rounded-md transition-all uppercase tracking-wide",
                  type === t
                    ? "bg-nova-card text-white shadow-sm border border-nova-border" 
                    : "text-nova-text-muted hover:text-white"
                )}
              >
                {t}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-nova-text-muted uppercase tracking-wider mb-2">Select Provider</label>
              <div className="grid grid-cols-3 gap-2 max-h-64 overflow-y-auto pr-1">
                {PROVIDERS.map(p => {
                  const IconComponent = p.icon;
                  return (
                    <button
                      key={p.name}
                      type="button"
                      onClick={() => {
                        setProvider(p.name);
                        setColor(p.color);
                      }}
                      className={cn(
                        "flex flex-col items-center justify-center gap-2 p-3 rounded-xl border-2 transition-all hover:scale-105",
                        provider === p.name
                          ? "border-nova-orange bg-nova-orange/10"
                          : "border-white/10 bg-nova-bg hover:border-white/20"
                      )}
                    >
                      <div 
                        className="w-10 h-10 rounded-lg flex items-center justify-center"
                        style={{ backgroundColor: p.bgColor }}
                      >
                        <IconComponent className="w-6 h-6" style={{ color: p.color }} />
                      </div>
                      <span className="text-[10px] font-bold text-white/80 text-center leading-tight">{p.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-nova-text-muted uppercase tracking-wider mb-1.5">Account Name</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-nova-bg border border-nova-border text-white text-sm rounded-xl px-4 py-3 focus:outline-none focus:border-nova-orange focus:ring-1 focus:ring-nova-orange transition-all placeholder:text-nova-text-muted/50"
                placeholder="e.g. My Primary Savings"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-nova-text-muted uppercase tracking-wider mb-1.5">
                  {type === 'credit' ? 'Current Balance (Used)' : 'Current Balance'}
                </label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-nova-text-muted font-medium">₱</span>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    required
                    value={balance}
                    onChange={(e) => setBalance(e.target.value)}
                    className="w-full bg-nova-bg border border-nova-border text-white text-lg rounded-xl pl-8 pr-4 py-3 focus:outline-none focus:border-nova-orange focus:ring-1 focus:ring-nova-orange transition-all"
                    placeholder="0.00"
                  />
                </div>
              </div>

              {type === 'credit' && (
                <div>
                  <label className="block text-xs font-semibold text-nova-text-muted uppercase tracking-wider mb-1.5">Credit Limit</label>
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-nova-text-muted font-medium">₱</span>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      required
                      value={creditLimit}
                      onChange={(e) => setCreditLimit(e.target.value)}
                      className="w-full bg-nova-bg border border-nova-border text-white text-lg rounded-xl pl-8 pr-4 py-3 focus:outline-none focus:border-nova-orange focus:ring-1 focus:ring-nova-orange transition-all"
                      placeholder="0.00"
                    />
                  </div>
                </div>
              )}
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
                Save Account
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
