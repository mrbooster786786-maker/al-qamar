import React, { useEffect, useState } from 'react';
import {
  Clock,
  Home,
  PlusCircle,
  ReceiptText,
  Send,
  Shield,
  User,
} from 'lucide-react';
import {
  AuthStage,
  Language,
  NavTab,
  ServiceRoute,
  Transaction,
  TransactionCategory,
  WalletPersistedState,
} from './types/wallet';
import { INITIAL_WALLET_STATE } from './data/initialData';
import { t } from './data/i18n';
import { generateTxRef } from './utils/formatters';
import { AlQamarLogo } from './components/AlQamarLogo';
import { AuthFlow } from './components/AuthFlow';
import { HomeDashboard } from './components/HomeDashboard';
import { AddMoneyScreen } from './components/AddMoneyScreen';
import { SendMoneyScreen } from './components/SendMoneyScreen';
import { BillsAndServicesScreen } from './components/BillsAndServicesScreen';
import { HistoryScreen } from './components/HistoryScreen';
import { ProfileScreen } from './components/ProfileScreen';
import { AdminPanel } from './components/AdminPanel';
import { PinModal } from './components/PinModal';
import { SuccessModal } from './components/SuccessModal';

const STORAGE_KEY = 'alqamar_cash_wallet_v1';

type PendingAction =
  | {
      kind: 'deposit';
      amount: number;
      method: string;
      counterparty: string;
      accountOrNumber: string;
    }
  | {
      kind: 'send';
      channel: string;
      recipientName: string;
      accountOrNumber: string;
      amount: number;
      fee: number;
      purpose: string;
    }
  | {
      kind: 'service';
      title: string;
      titleUr: string;
      counterparty: string;
      accountOrNumber: string;
      category: TransactionCategory;
      amount: number;
      purpose: string;
      method: string;
    };

function loadInitialState(): WalletPersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_WALLET_STATE;
    const parsed = JSON.parse(raw) as WalletPersistedState;
    if (!parsed || typeof parsed.balance !== 'number' || !Array.isArray(parsed.transactions)) {
      return INITIAL_WALLET_STATE;
    }
    return parsed;
  } catch {
    return INITIAL_WALLET_STATE;
  }
}

export default function App() {
  const [wallet, setWallet] = useState<WalletPersistedState>(loadInitialState);
  const [authStage, setAuthStage] = useState<AuthStage>('splash');
  const [activeTab, setActiveTab] = useState<NavTab>('home');
  const [subScreen, setSubScreen] = useState<'none' | 'add-money' | 'admin'>('none');
  const [serviceRoute, setServiceRoute] = useState<ServiceRoute>('electricity');

  const [pendingAction, setPendingAction] = useState<PendingAction | null>(null);
  const [receiptTx, setReceiptTx] = useState<Transaction | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(wallet));
    } catch {
      // Ignore storage quota errors
    }
  }, [wallet]);

  const lang: Language = wallet.language;

  const handleToggleLanguage = () => {
    setWallet((prev) => ({
      ...prev,
      language: prev.language === 'en' ? 'ur' : 'en',
    }));
  };

  const handleSaveNewPin = (pin: string, mobile: string) => {
    setWallet((prev) => ({
      ...prev,
      user: {
        ...prev.user,
        pin,
        mobile: mobile.trim() || prev.user.mobile,
      },
      hasCompletedSetup: true,
    }));
  };

  const handleAuthorizePendingAction = () => {
    if (!pendingAction) return;
    const nowISO = new Date().toISOString();
    const txRef = generateTxRef();

    if (pendingAction.kind === 'deposit') {
      const newTx: Transaction = {
        id: `tx-${Date.now()}`,
        txRef,
        title: `Added Money (${pendingAction.method})`,
        titleUr: `رقم شامل کی گئی (${pendingAction.method})`,
        counterparty: pendingAction.counterparty,
        accountOrNumber: pendingAction.accountOrNumber,
        category: 'add_money',
        amount: pendingAction.amount,
        fee: 0,
        status: 'Success',
        dateISO: nowISO,
        purpose: 'Wallet Top-up',
        method: pendingAction.method,
      };

      setWallet((prev) => ({
        ...prev,
        balance: prev.balance + pendingAction.amount,
        transactions: [newTx, ...prev.transactions],
        notifications: [
          {
            id: `n-${Date.now()}`,
            title: 'Money Added',
            titleUr: 'رقم شامل ہو گئی',
            message: `Rs. ${pendingAction.amount.toLocaleString()} added via ${pendingAction.method}.`,
            messageUr: `${pendingAction.amount.toLocaleString()} روپے آپ کے والٹ میں شامل ہو گئے۔`,
            time: 'Just now',
            read: false,
            type: 'credit',
          },
          ...prev.notifications,
        ],
      }));
      setPendingAction(null);
      setReceiptTx(newTx);
      setSubScreen('none');
      setActiveTab('home');
      return;
    }

    if (pendingAction.kind === 'send') {
      const totalDebit = pendingAction.amount + pendingAction.fee;
      const newTx: Transaction = {
        id: `tx-${Date.now()}`,
        txRef,
        title: `Sent to ${pendingAction.recipientName}`,
        titleUr: `${pendingAction.recipientName} کو رقم بھیجی`,
        counterparty: pendingAction.recipientName,
        accountOrNumber: pendingAction.accountOrNumber,
        category: 'sent',
        amount: pendingAction.amount,
        fee: pendingAction.fee,
        status: 'Success',
        dateISO: nowISO,
        purpose: pendingAction.purpose,
        method: pendingAction.channel,
      };

      setWallet((prev) => ({
        ...prev,
        balance: Math.max(0, prev.balance - totalDebit),
        freeTransfersUsed: prev.freeTransfersUsed + 1,
        transactions: [newTx, ...prev.transactions],
        notifications: [
          {
            id: `n-${Date.now()}`,
            title: 'Money Sent',
            titleUr: 'رقم بھیج دی گئی',
            message: `Rs. ${pendingAction.amount.toLocaleString()} sent to ${pendingAction.recipientName}.`,
            messageUr: `${pendingAction.recipientName} کو ${pendingAction.amount.toLocaleString()} روپے بھیج دیے گئے۔`,
            time: 'Just now',
            read: false,
            type: 'debit',
          },
          ...prev.notifications,
        ],
      }));
      setPendingAction(null);
      setReceiptTx(newTx);
      setSubScreen('none');
      setActiveTab('home');
      return;
    }

    if (pendingAction.kind === 'service') {
      const newTx: Transaction = {
        id: `tx-${Date.now()}`,
        txRef,
        title: pendingAction.title,
        titleUr: pendingAction.titleUr,
        counterparty: pendingAction.counterparty,
        accountOrNumber: pendingAction.accountOrNumber,
        category: pendingAction.category,
        amount: pendingAction.amount,
        fee: 0,
        status: 'Success',
        dateISO: nowISO,
        purpose: pendingAction.purpose,
        method: pendingAction.method,
      };

      setWallet((prev) => ({
        ...prev,
        balance: Math.max(0, prev.balance - pendingAction.amount),
        transactions: [newTx, ...prev.transactions],
        notifications: [
          {
            id: `n-${Date.now()}`,
            title: 'Payment Successful',
            titleUr: 'ادائیگی کامیاب',
            message: `${pendingAction.title} — Rs. ${pendingAction.amount.toLocaleString()} paid.`,
            messageUr: `${pendingAction.titleUr} — ${pendingAction.amount.toLocaleString()} روپے ادا ہو گئے۔`,
            time: 'Just now',
            read: false,
            type: 'debit',
          },
          ...prev.notifications,
        ],
      }));
      setPendingAction(null);
      setReceiptTx(newTx);
      setSubScreen('none');
      setActiveTab('home');
    }
  };

  const handleRequestMoneyReceive = (fromName: string, fromMobile: string, amount: number) => {
    const newTx: Transaction = {
      id: `tx-${Date.now()}`,
      txRef: generateTxRef(),
      title: `Received from ${fromName}`,
      titleUr: `${fromName} سے رقم موصول`,
      counterparty: fromName,
      accountOrNumber: fromMobile || '0333 7710294',
      category: 'received',
      amount,
      fee: 0,
      status: 'Success',
      dateISO: new Date().toISOString(),
      purpose: 'Money Request Fulfilled',
      method: 'AlQamar Request',
    };

    setWallet((prev) => ({
      ...prev,
      balance: prev.balance + amount,
      transactions: [newTx, ...prev.transactions],
    }));
    setReceiptTx(newTx);
  };

  const handleNavigateTab = (tab: NavTab) => {
    setSubScreen('none');
    setActiveTab(tab);
  };

  const handleOpenService = (route: ServiceRoute) => {
    setSubScreen('none');
    setServiceRoute(route);
    setActiveTab('bills');
  };

  if (authStage !== 'authenticated') {
    return (
      <AuthFlow
        stage={authStage}
        savedMobile={wallet.user.mobile}
        savedPin={wallet.user.pin}
        language={lang}
        onToggleLanguage={handleToggleLanguage}
        onStageChange={setAuthStage}
        onSaveNewPin={handleSaveNewPin}
      />
    );
  }

  // Blocked user notice if Admin blocks active demo user usr-001
  const activeAdminRecord = wallet.adminUsers.find((u) => u.id === 'usr-001');
  const isBlocked = activeAdminRecord?.status === 'Blocked';

  const navItems: { id: NavTab; label: string; icon: React.ReactNode }[] = [
    { id: 'home', label: t(lang, 'navHome'), icon: <Home className="w-5 h-5" /> },
    { id: 'send', label: t(lang, 'navSend'), icon: <Send className="w-5 h-5" /> },
    { id: 'bills', label: t(lang, 'navBills'), icon: <ReceiptText className="w-5 h-5" /> },
    { id: 'history', label: t(lang, 'navHistory'), icon: <Clock className="w-5 h-5" /> },
    { id: 'profile', label: t(lang, 'navProfile'), icon: <User className="w-5 h-5" /> },
  ];

  const pinSummaryAmount =
    pendingAction?.kind === 'send'
      ? pendingAction.amount + pendingAction.fee
      : pendingAction?.amount;

  const pinSummaryLabel =
    pendingAction?.kind === 'deposit'
      ? `Deposit · ${pendingAction.method}`
      : pendingAction?.kind === 'send'
      ? `Send to ${pendingAction.recipientName}`
      : pendingAction?.kind === 'service'
      ? pendingAction.title
      : undefined;

  return (
    <div className="min-h-screen bg-[#F6F8F7] flex flex-col lg:flex-row">
      {/* Desktop Left Navigation Rail */}
      <aside className="hidden lg:flex lg:w-68 lg:shrink-0 lg:flex-col lg:justify-between bg-[#0B3D2E] text-white p-6 sticky top-0 h-screen">
        <div className="space-y-8">
          <AlQamarLogo size="md" showText={true} darkSurface={true} />

          <nav className="space-y-1.5">
            {navItems.map((item) => {
              const isActive = subScreen === 'none' && activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavigateTab(item.id)}
                  className={`w-full min-h-[46px] px-4 rounded-xl flex items-center gap-3 text-sm font-semibold transition-colors whitespace-nowrap ${
                    isActive
                      ? 'bg-[#C9A227] text-[#0B3D2E]'
                      : 'text-white/85 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  {item.icon}
                  <span>{item.label}</span>
                </button>
              );
            })}

            <div className="pt-4 mt-4 border-t border-white/15 space-y-1.5">
              <button
                type="button"
                onClick={() => setSubScreen('add-money')}
                className={`w-full min-h-[46px] px-4 rounded-xl flex items-center gap-3 text-sm font-semibold transition-colors whitespace-nowrap ${
                  subScreen === 'add-money'
                    ? 'bg-[#C9A227] text-[#0B3D2E]'
                    : 'text-white/85 hover:bg-white/10 hover:text-white'
                }`}
              >
                <PlusCircle className="w-5 h-5" />
                <span>{t(lang, 'addMoney')}</span>
              </button>

              <button
                type="button"
                onClick={() => setSubScreen('admin')}
                className={`w-full min-h-[46px] px-4 rounded-xl flex items-center gap-3 text-sm font-semibold transition-colors whitespace-nowrap ${
                  subScreen === 'admin'
                    ? 'bg-[#C9A227] text-[#0B3D2E]'
                    : 'text-white/85 hover:bg-white/10 hover:text-white'
                }`}
              >
                <Shield className="w-5 h-5" />
                <span>{t(lang, 'adminPanel')}</span>
              </button>
            </div>
          </nav>
        </div>

        <div className="pt-4 border-t border-white/15 text-xs text-white/70 space-y-1">
          <p className="font-urdu text-sm text-[#E2C04D]">{t('ur', 'tagline')}</p>
          <p>{t(lang, 'demoLabel')}</p>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 px-4 sm:px-6 lg:px-10 pt-5 pb-24 lg:pb-10 max-w-6xl w-full mx-auto">
        {isBlocked && subScreen !== 'admin' && (
          <div className="mb-5 p-4 rounded-2xl bg-red-50 border border-red-200 text-red-800 text-xs sm:text-sm flex flex-wrap items-center justify-between gap-2">
            <span>
              Notice: Your demo account is currently marked as <strong>Blocked</strong> in the Admin
              Panel. Unblock it in Admin Panel to restore active status.
            </span>
            <button
              type="button"
              onClick={() => setSubScreen('admin')}
              className="px-3 py-1.5 rounded-lg bg-red-700 text-white font-semibold text-xs"
            >
              Open Admin Panel
            </button>
          </div>
        )}

        {subScreen === 'add-money' ? (
          <AddMoneyScreen
            user={wallet.user}
            language={lang}
            onBack={() => setSubScreen('none')}
            onRequestDepositPin={(payload) =>
              setPendingAction({ kind: 'deposit', ...payload })
            }
          />
        ) : subScreen === 'admin' ? (
          <AdminPanel
            adminUsers={wallet.adminUsers}
            transactions={wallet.transactions}
            walletBalance={wallet.balance}
            language={lang}
            onBack={() => setSubScreen('none')}
            onToggleBlockUser={(userId) =>
              setWallet((prev) => ({
                ...prev,
                adminUsers: prev.adminUsers.map((u) =>
                  u.id === userId
                    ? { ...u, status: u.status === 'Active' ? 'Blocked' : 'Active' }
                    : u
                ),
              }))
            }
            onApproveTransaction={(txId) =>
              setWallet((prev) => ({
                ...prev,
                transactions: prev.transactions.map((tx) =>
                  tx.id === txId ? { ...tx, status: 'Success' } : tx
                ),
              }))
            }
            onRejectTransaction={(txId) =>
              setWallet((prev) => {
                const target = prev.transactions.find((tx) => tx.id === txId);
                const refund =
                  target && target.status === 'Pending' && target.category === 'sent'
                    ? target.amount + target.fee
                    : 0;
                return {
                  ...prev,
                  balance: prev.balance + refund,
                  transactions: prev.transactions.map((tx) =>
                    tx.id === txId ? { ...tx, status: 'Failed' } : tx
                  ),
                };
              })
            }
          />
        ) : activeTab === 'home' ? (
          <HomeDashboard
            user={wallet.user}
            balance={wallet.balance}
            language={lang}
            transactions={wallet.transactions}
            notifications={wallet.notifications}
            onToggleLanguage={handleToggleLanguage}
            onNavigateTab={handleNavigateTab}
            onOpenAddMoney={() => setSubScreen('add-money')}
            onOpenService={handleOpenService}
            onSelectTransaction={(tx) => setReceiptTx(tx)}
            onMarkNotificationsRead={() =>
              setWallet((prev) => ({
                ...prev,
                notifications: prev.notifications.map((n) => ({ ...n, read: true })),
              }))
            }
            onRequestMoneyReceive={handleRequestMoneyReceive}
          />
        ) : activeTab === 'send' ? (
          <SendMoneyScreen
            balance={wallet.balance}
            freeTransfersUsed={wallet.freeTransfersUsed}
            language={lang}
            onRequestSendPin={(payload) =>
              setPendingAction({ kind: 'send', ...payload })
            }
          />
        ) : activeTab === 'bills' ? (
          <BillsAndServicesScreen
            balance={wallet.balance}
            language={lang}
            initialRoute={serviceRoute}
            onRequestServicePin={(payload) =>
              setPendingAction({ kind: 'service', ...payload })
            }
          />
        ) : activeTab === 'history' ? (
          <HistoryScreen
            transactions={wallet.transactions}
            language={lang}
            onSelectTransaction={(tx) => setReceiptTx(tx)}
          />
        ) : (
          <ProfileScreen
            user={wallet.user}
            language={lang}
            supportTickets={wallet.supportTickets}
            onToggleLanguage={handleToggleLanguage}
            onChangePin={(newPin) =>
              setWallet((prev) => ({
                ...prev,
                user: { ...prev.user, pin: newPin },
              }))
            }
            onUpdateLimits={(dailyLimit, monthlyLimit) =>
              setWallet((prev) => ({
                ...prev,
                user: { ...prev.user, dailyLimit, monthlyLimit },
              }))
            }
            onSubmitTicket={(subject, message) =>
              setWallet((prev) => ({
                ...prev,
                supportTickets: [
                  {
                    id: `tkt-${Date.now()}`,
                    subject,
                    message,
                    createdAt: new Date().toISOString(),
                    status: 'Submitted',
                  },
                  ...prev.supportTickets,
                ],
              }))
            }
            onOpenAdminPanel={() => setSubScreen('admin')}
            onResetDemo={() => {
              localStorage.removeItem(STORAGE_KEY);
              setWallet(INITIAL_WALLET_STATE);
              setSubScreen('none');
              setActiveTab('home');
            }}
            onLogout={() => {
              setSubScreen('none');
              setAuthStage('unlock-pin');
            }}
          />
        )}
      </main>

      {/* Mobile Fixed Bottom Navigation Bar (5 Tabs) */}
      <nav
        aria-label="Primary Bottom Navigation"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-[#DCE5E1] pb-safe"
      >
        <div className="grid grid-cols-5 items-center h-16 max-w-lg mx-auto px-1">
          {navItems.map((item) => {
            const isActive = subScreen === 'none' && activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavigateTab(item.id)}
                className={`min-h-[48px] flex flex-col items-center justify-center gap-0.5 rounded-xl transition-colors ${
                  isActive ? 'text-[#0B3D2E]' : 'text-[#6A7D76] hover:text-[#0E241C]'
                }`}
              >
                <span
                  className={`p-1 rounded-lg transition-colors ${
                    isActive ? 'bg-[#0B3D2E]/10 text-[#0B3D2E]' : ''
                  }`}
                >
                  {item.icon}
                </span>
                <span className="text-[10px] font-semibold tracking-tight whitespace-nowrap">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* PIN Confirmation Modal */}
      <PinModal
        isOpen={pendingAction !== null}
        expectedPin={wallet.user.pin}
        amount={pinSummaryAmount}
        summaryLabel={pinSummaryLabel}
        language={lang}
        onSuccess={handleAuthorizePendingAction}
        onClose={() => setPendingAction(null)}
      />

      {/* Transaction Success & Receipt Modal */}
      <SuccessModal
        transaction={receiptTx}
        userName={wallet.user.name}
        language={lang}
        onClose={() => setReceiptTx(null)}
      />
    </div>
  );
}
