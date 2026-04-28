import { LayoutDashboard, Receipt, Target, PieChart, Wallet } from 'lucide-react';
import { cn } from '../../lib/utils';

export function Sidebar({ currentTab, setCurrentTab, isOpen, setIsOpen }) {
  const tabs = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'transactions', label: 'Transactions', icon: Receipt },
    { id: 'wallets', label: 'Wallets', icon: Wallet },
    { id: 'budgets', label: 'Budgets', icon: PieChart },
    { id: 'savings', label: 'Savings', icon: Target },
  ];

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-nova-bg/50 z-40 md:hidden" 
          onClick={() => setIsOpen(false)}
        />
      )}
      
      <aside className={cn(
        "fixed md:static inset-y-0 left-0 z-50 w-64 bg-nova-bg border-r border-nova-border transform transition-transform duration-200 ease-in-out md:transform-none flex flex-col",
        isOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"
      )}>
        <div className="flex h-16 items-center px-6 border-b border-nova-border">
          <div className="w-8 h-8 rounded-lg bg-nova-orange flex items-center justify-center mr-3">
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#000" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M22 12h-4l-3 9L9 3l-3 9H2"/></svg>
          </div>
          <span className="text-xl font-bold tracking-tight text-white uppercase">WALDAS</span>
        </div>
        
        <div className="px-4 py-8 flex-1">
          <div className="space-y-1">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = currentTab === tab.id;
              
              return (
                <button
                  key={tab.id}
                  onClick={() => {
                    setCurrentTab(tab.id);
                    setIsOpen(false);
                  }}
                  className={cn(
                    "w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200",
                    isActive 
                      ? "bg-nova-orange/10 text-nova-orange" 
                      : "text-nova-text-muted hover:bg-nova-card hover:text-white"
                  )}
                >
                  <Icon className="w-5 h-5" />
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Author Credit */}
        <div className="px-6 py-4 border-t border-nova-border">
          <div className="text-center">
            <p className="text-[10px] text-white/30 uppercase tracking-widest font-bold mb-1">Developed by</p>
            <p className="text-xs font-bold text-white/60 tracking-wide">Gabriel Salirungan</p>
            <p className="text-[9px] text-white/20 mt-1 font-medium">© 2026 All Rights Reserved</p>
          </div>
        </div>
      </aside>
    </>
  );
}
