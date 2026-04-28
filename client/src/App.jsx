import { useState } from 'react';
import { AppLayout } from './components/layout/AppLayout';
import Dashboard from './components/dashboard/Dashboard';
import TransactionList from './components/transactions/TransactionList';
import BudgetView from './components/budgets/BudgetView';
import SavingsView from './components/savings/SavingsView';
import WalletView from './components/wallets/WalletView';

export default function App() {
  const [currentTab, setCurrentTab] = useState('dashboard');

  return (
    <AppLayout currentTab={currentTab} setCurrentTab={setCurrentTab}>
      {currentTab === 'dashboard' && <Dashboard onOverview={() => setCurrentTab('transactions')} />}
      {currentTab === 'transactions' && <TransactionList />}
      {currentTab === 'wallets' && <WalletView />}
      {currentTab === 'budgets' && <BudgetView />}
      {currentTab === 'savings' && <SavingsView />}
    </AppLayout>
  );
}

