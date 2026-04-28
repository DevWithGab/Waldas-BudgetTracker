import { useState, useEffect } from 'react';
import { walletAPI } from '../../services/api';
import { Plus, Pencil, Trash2, Wallet, Banknote, CreditCard } from 'lucide-react';
import WalletModal from './WalletModal';
import { SiVisa, SiMastercard, SiPaypal, SiAmericanexpress } from 'react-icons/si';
import { FaUniversity, FaWallet, FaMoneyBillWave } from 'react-icons/fa';

const PROVIDERS = [
  { name: 'GCash', icon: FaWallet, color: '#007DFF' },
  { name: 'PayMaya', icon: CreditCard, color: '#00D632' },
  { name: 'PayPal', icon: SiPaypal, color: '#00457C' },
  { name: 'BDO', icon: FaUniversity, color: '#005BAA' },
  { name: 'BPI', icon: FaUniversity, color: '#E31837' },
  { name: 'Metrobank', icon: FaUniversity, color: '#ED1C24' },
  { name: 'UnionBank', icon: FaUniversity, color: '#00843D' },
  { name: 'Security Bank', icon: FaUniversity, color: '#00843D' },
  { name: 'Landbank', icon: FaUniversity, color: '#006838' },
  { name: 'Visa', icon: SiVisa, color: '#1A1F71' },
  { name: 'Mastercard', icon: SiMastercard, color: '#EB001B' },
  { name: 'Amex', icon: SiAmericanexpress, color: '#006FCF' },
  { name: 'Cash', icon: FaMoneyBillWave, color: '#10B981' },
  { name: 'Other', icon: Wallet, color: '#6B7280' },
];

const formatCurrency = (amount) => {
  return new Intl.NumberFormat('en-PH', {
    style: 'currency',
    currency: 'PHP',
    minimumFractionDigits: 0,
  }).format(amount);
};

export default function WalletView() {
  const [wallets, setWallets] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingWalletId, setEditingWalletId] = useState(null);

  useEffect(() => {
    fetchWallets();
  }, []);

  const fetchWallets = async () => {
    try {
      const response = await walletAPI.getAll();
      setWallets(response.data?.wallets || []);
    } catch (error) {
      console.error('Error fetching wallets:', error);
    }
  };

  const handleOpenModal = (id) => {
    setEditingWalletId(id || null);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingWalletId(null);
    fetchWallets();
  };

  const handleDelete = async (id, e) => {
    e.stopPropagation();
    if (window.confirm('Are you sure you want to delete this wallet?')) {
      try {
        await walletAPI.delete(id);
        fetchWallets();
      } catch (error) {
        console.error('Error deleting wallet:', error);
      }
    }
  };

  const totalBalance = wallets.reduce((acc, w) => acc + (w.balance || 0), 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-white uppercase">Accounts</h1>
          <p className="text-xs text-gray-400 font-medium tracking-widest uppercase mt-1">Manage your wallets and balances</p>
        </div>
        <button
          onClick={() => handleOpenModal()}
          className="flex items-center justify-center gap-2 bg-nova-orange hover:bg-nova-orange-hover text-black px-4 py-2.5 rounded-xl text-sm font-bold transition-colors uppercase tracking-tight"
        >
          <Plus className="w-5 h-5" />
          Add Account
        </button>
      </div>

      {/* Net Worth Summary */}
      <div className="bg-nova-card border border-nova-border rounded-2xl p-6 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-nova-orange/10 flex items-center justify-center text-nova-orange border border-nova-orange/20">
            <Wallet className="w-8 h-8" />
          </div>
          <div>
            <p className="text-xs font-semibold text-nova-text-muted uppercase tracking-wider mb-1">Total Balance</p>
            <h2 className="text-3xl font-bold tracking-tight text-white">{formatCurrency(totalBalance)}</h2>
          </div>
        </div>
      </div>

      {/* Wallets Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3 gap-4">
        {wallets.map(wallet => {
          const provider = PROVIDERS.find(p => p.name === wallet.bankName);
          const IconComponent = provider?.icon || Wallet;
          
          return (
            <div 
              key={wallet._id} 
              className="rounded-2xl p-6 relative group transition-all overflow-hidden shadow-lg hover:shadow-xl hover:-translate-y-1 border border-white/10"
              style={{ 
                background: `linear-gradient(135deg, ${wallet.color || '#3B82F6'}e6, ${wallet.color || '#3B82F6'})`,
                color: '#fff'
              }}
            >
              <div className="absolute top-0 right-0 opacity-10 pointer-events-none transform translate-x-4 -translate-y-4">
                <IconComponent className="w-32 h-32" />
              </div>

              <div className="relative z-10 flex justify-between items-start mb-8">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl bg-white/20 backdrop-blur-sm flex items-center justify-center shadow-sm">
                    <IconComponent className="w-7 h-7" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="text-lg font-bold tracking-tight shadow-sm">{wallet.name}</h3>
                    </div>
                    <div className="flex items-center gap-2">
                      <p className="text-xs font-medium text-white/80 shadow-sm">{wallet.bankName}</p>
                      <span className="text-[10px] font-bold tracking-wider px-2 py-0.5 rounded-full bg-white/20 uppercase backdrop-blur-sm shadow-sm">
                        {wallet.type}
                      </span>
                    </div>
                  </div>
                </div>
                
                <div className="flex items-center opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity bg-nova-bg/20 backdrop-blur-md rounded-lg p-1">
                  <button 
                    onClick={() => handleOpenModal(wallet._id)}
                    className="p-1.5 text-white/80 hover:text-white rounded-md transition-colors"
                  >
                    <Pencil className="w-4 h-4" />
                  </button>
                  <button 
                    onClick={(e) => handleDelete(wallet._id, e)}
                    className="p-1.5 text-white/80 hover:text-red-200 rounded-md transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="relative z-10">
                <p className="text-[11px] font-semibold text-white/80 uppercase tracking-wider mb-1 shadow-sm">Balance</p>
                <p className="text-3xl font-bold tracking-tight mb-2 shadow-sm">{formatCurrency(wallet.balance)}</p>
                
                {wallet.type === 'credit' && wallet.creditLimit && (
                  <div className="mt-4 pt-4 border-t border-white/20">
                    <div className="flex justify-between text-xs mb-2 font-medium">
                      <span className="text-white/80 shadow-sm">Available</span>
                      <span className="shadow-sm">{formatCurrency(wallet.creditLimit - wallet.balance)}</span>
                    </div>
                    <div className="h-1.5 w-full bg-nova-bg/20 rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-white rounded-full shadow-sm"
                        style={{ 
                          width: `${Math.min(100, (wallet.balance / wallet.creditLimit) * 100)}%`
                        }}
                      />
                    </div>
                  </div>
                )}
              </div>
            </div>
          );
        })}

        {wallets.length === 0 && (
          <div className="md:col-span-2 lg:col-span-3 p-16 text-center text-white/30 flex flex-col items-center bg-nova-card/20 border border-dashed border-white/10 rounded-3xl">
            <div className="w-16 h-16 bg-white/5 rounded-full flex items-center justify-center mb-6 shadow-inner border border-white/5">
              <Wallet className="w-8 h-8 opacity-20" />
            </div>
            <p className="text-lg font-bold text-white/60 tracking-tight">No wallets yet</p>
            <p className="text-sm font-medium tracking-wide max-w-xs mt-2">Add your first wallet to start tracking your finances.</p>
          </div>
        )}
      </div>

      <WalletModal 
        isOpen={isModalOpen} 
        onClose={handleCloseModal} 
        walletId={editingWalletId} 
      />
    </div>
  );
}
