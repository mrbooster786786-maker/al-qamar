import React, { useState } from 'react';
import {
  ArrowDownLeft,
  ArrowUpRight,
  Bell,
  Check,
  Copy,
  Droplets,
  Eye,
  EyeOff,
  Flame,
  Globe,
  GraduationCap,
  HeartHandshake,
  PhoneCall,
  Plane,
  Plus,
  Send,
  Smartphone,
  Wifi,
  X,
  Zap,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Language,
  NavTab,
  NotificationItem,
  ServiceRoute,
  Transaction,
  WalletUser,
} from '../types/wallet';
import { t } from '../data/i18n';
import { formatPKR, formatTxDate } from '../utils/formatters';

interface HomeDashboardProps {
  user: WalletUser;
  balance: number;
  language: Language;
  transactions: Transaction[];
  notifications: NotificationItem[];
  onToggleLanguage: () => void;
  onNavigateTab: (tab: NavTab) => void;
  onOpenAddMoney: () => void;
  onOpenService: (route: ServiceRoute) => void;
  onSelectTransaction: (tx: Transaction) => void;
  onMarkNotificationsRead: () => void;
  onRequestMoneyReceive: (fromName: string, fromMobile: string, amount: number) => void;
}

export const HomeDashboard: React.FC<HomeDashboardProps> = ({
  user,
  balance,
  language,
  transactions,
  notifications,
  onToggleLanguage,
  onNavigateTab,
  onOpenAddMoney,
  onOpenService,
  onSelectTransaction,
  onMarkNotificationsRead,
  onRequestMoneyReceive,
}) => {
  const [showBalance, setShowBalance] = useState(true);
  const [copiedIban, setCopiedIban] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [requestOpen, setRequestOpen] = useState(false);
  const [reqFrom, setReqFrom] = useState('Bilal Ahmed');
  const [reqMobile, setReqMobile] = useState('0333 7710294');
  const [reqAmount, setReqAmount] = useState('2500');
  const [reqSubmitted, setReqSubmitted] = useState(false);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const handleCopyIban = () => {
    navigator.clipboard?.writeText(user.iban).catch(() => {});
    setCopiedIban(true);
    setTimeout(() => setCopiedIban(false), 1800);
  };

  const quickServices: {
    id: ServiceRoute;
    label: string;
    icon: React.ReactNode;
    accentBg: string;
    accentText: string;
  }[] = [
    {
      id: 'mobile-recharge',
      label: t(language, 'svcMobileRecharge'),
      icon: <Smartphone className="w-5 h-5" />,
      accentBg: 'bg-emerald-50',
      accentText: 'text-[#0B3D2E]',
    },
    {
      id: 'internet-bundle',
      label: t(language, 'svcInternetBundle'),
      icon: <Wifi className="w-5 h-5" />,
      accentBg: 'bg-sky-50',
      accentText: 'text-sky-800',
    },
    {
      id: 'electricity',
      label: t(language, 'svcElectricity'),
      icon: <Zap className="w-5 h-5" />,
      accentBg: 'bg-amber-50',
      accentText: 'text-amber-700',
    },
    {
      id: 'gas',
      label: t(language, 'svcGas'),
      icon: <Flame className="w-5 h-5" />,
      accentBg: 'bg-orange-50',
      accentText: 'text-orange-700',
    },
    {
      id: 'water',
      label: t(language, 'svcWater'),
      icon: <Droplets className="w-5 h-5" />,
      accentBg: 'bg-cyan-50',
      accentText: 'text-cyan-800',
    },
    {
      id: 'ptcl',
      label: t(language, 'svcPtcl'),
      icon: <PhoneCall className="w-5 h-5" />,
      accentBg: 'bg-teal-50',
      accentText: 'text-teal-800',
    },
    {
      id: 'school-fee',
      label: t(language, 'svcSchoolFee'),
      icon: <GraduationCap className="w-5 h-5" />,
      accentBg: 'bg-indigo-50',
      accentText: 'text-indigo-800',
    },
    {
      id: 'ticket-booking',
      label: t(language, 'svcTicketBooking'),
      icon: <Plane className="w-5 h-5" />,
      accentBg: 'bg-stone-100',
      accentText: 'text-stone-800',
    },
    {
      id: 'zakat-sadqa',
      label: t(language, 'svcZakat'),
      icon: <HeartHandshake className="w-5 h-5" />,
      accentBg: 'bg-[#FBF6E6]',
      accentText: 'text-[#8C6E12]',
    },
  ];

  const handleRequestSubmit = (simulateInstantCredit: boolean) => {
    const parsed = parseFloat(reqAmount);
    if (!reqFrom.trim() || isNaN(parsed) || parsed <= 0) return;
    if (simulateInstantCredit) {
      onRequestMoneyReceive(reqFrom.trim(), reqMobile.trim(), parsed);
      setRequestOpen(false);
      setReqSubmitted(false);
    } else {
      setReqSubmitted(true);
      setTimeout(() => {
        setReqSubmitted(false);
        setRequestOpen(false);
      }, 1400);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Greeting Header */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={() => onNavigateTab('profile')}
            className="w-11 h-11 rounded-full bg-[#0B3D2E] text-[#FBF6E6] font-display font-bold text-sm flex items-center justify-center shrink-0 ring-2 ring-[#C9A227]/60"
            aria-label="Open profile"
          >
            {user.avatarInitials}
          </button>
          <div className="min-w-0">
            <p className="text-xs text-[#5D726A] font-medium truncate">
              {t(language, 'assalam')}
            </p>
            <h1 className="font-display font-bold text-lg text-[#0E241C] truncate">
              {language === 'ur' ? user.nameUr : user.name}
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onToggleLanguage}
            className="min-h-[44px] px-3 rounded-xl border border-[#DCE5E1] bg-white hover:bg-[#F1F5F3] text-xs font-semibold text-[#0B3D2E] flex items-center gap-1.5 transition-colors whitespace-nowrap"
          >
            <Globe className="w-4 h-4 text-[#C9A227]" />
            <span>{language === 'en' ? 'اردو' : 'EN'}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setNotifOpen(true);
              onMarkNotificationsRead();
            }}
            aria-label="Notifications"
            className="relative min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl border border-[#DCE5E1] bg-white hover:bg-[#F1F5F3] text-[#0E241C] transition-colors"
          >
            <Bell className="w-5 h-5" />
            {unreadCount > 0 && (
              <span className="absolute top-2 right-2 w-4 h-4 rounded-full bg-[#C9A227] text-[#0B3D2E] text-[10px] font-bold flex items-center justify-center">
                {unreadCount}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Demo Version Subtle Label */}
      <div className="flex items-center justify-between text-xs text-[#5D726A] px-0.5">
        <span>{t(language, 'demoLabel')}</span>
        <span className="font-mono text-[#0B3D2E] font-medium">{user.tier}</span>
      </div>

      {/* Desktop 2-column / Mobile stacked top section */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Big Emerald Crescent Balance Card */}
        <div className="lg:col-span-7 relative overflow-hidden rounded-3xl bg-[#0B3D2E] islamic-lattice text-white p-6 sm:p-7 shadow-lg flex flex-col justify-between">
          {/* Decorative Crescent Moon SVG in background corner */}
          <svg
            aria-hidden="true"
            viewBox="0 0 160 160"
            className="absolute -right-6 -top-6 w-44 h-44 text-[#C9A227]/15 pointer-events-none"
            fill="currentColor"
          >
            <path d="M96 24C60.65 24 32 52.65 32 88C32 123.35 60.65 152 96 152C107.4 152 118.1 149 127.3 143.7C105.1 140.8 87.8 121.8 87.8 98.8C87.8 73.8 108.1 53.5 133.1 53.5C133.9 53.5 134.7 53.5 135.5 53.6C125.2 35.7 111.7 24 96 24Z" />
          </svg>

          <div className="relative z-10 flex items-start justify-between gap-4">
            <div>
              <p className="text-xs font-medium text-[#E2C04D] tracking-wide">
                {t(language, 'availableBalance')}
              </p>
              <div className="flex items-center gap-3 mt-2">
                <p className="font-mono font-bold text-3xl sm:text-4xl tracking-tight tabular-nums text-white">
                  {showBalance ? formatPKR(balance) : 'Rs. ••••••'}
                </p>
                <button
                  type="button"
                  onClick={() => setShowBalance((s) => !s)}
                  aria-label={showBalance ? t(language, 'hideBalance') : t(language, 'showBalance')}
                  className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl bg-white/10 hover:bg-white/20 text-[#FBF6E6] transition-colors"
                >
                  {showBalance ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>
          </div>

          {/* Account IBAN Footer */}
          <div className="relative z-10 mt-6 pt-4 border-t border-white/15 flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-[11px] text-white/70">{user.accountTitle}</p>
              <p className="font-mono text-xs text-[#FBF6E6] tracking-wider mt-0.5">
                {user.iban}
              </p>
            </div>
            <button
              type="button"
              onClick={handleCopyIban}
              className="min-h-[40px] px-3.5 py-1.5 rounded-xl bg-[#C9A227] hover:bg-[#D8B238] text-[#0B3D2E] font-semibold text-xs flex items-center gap-1.5 transition-colors whitespace-nowrap"
            >
              {copiedIban ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedIban ? t(language, 'copied') : t(language, 'copyIban')}</span>
            </button>
          </div>
        </div>

        {/* 4 Primary Action Buttons */}
        <div className="lg:col-span-5 bg-white rounded-3xl border border-[#E2EAE6] p-5 flex flex-col justify-center">
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-2 gap-3">
            <button
              type="button"
              onClick={onOpenAddMoney}
              className="min-h-[82px] p-3.5 rounded-2xl bg-[#F6F8F7] hover:bg-[#EBF2EE] active:scale-[0.98] transition-all flex flex-col items-center justify-center gap-2 text-center"
            >
              <div className="w-10 h-10 rounded-xl bg-[#0B3D2E] text-white flex items-center justify-center">
                <Plus className="w-5 h-5" />
              </div>
              <span className="text-xs font-semibold text-[#0E241C] whitespace-nowrap">
                {t(language, 'addMoney')}
              </span>
            </button>

            <button
              type="button"
              onClick={() => onNavigateTab('send')}
              className="min-h-[82px] p-3.5 rounded-2xl bg-[#F6F8F7] hover:bg-[#EBF2EE] active:scale-[0.98] transition-all flex flex-col items-center justify-center gap-2 text-center"
            >
              <div className="w-10 h-10 rounded-xl bg-[#C9A227] text-[#0B3D2E] flex items-center justify-center">
                <Send className="w-4 h-4" />
              </div>
              <span className="text-xs font-semibold text-[#0E241C] whitespace-nowrap">
                {t(language, 'sendMoney')}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setRequestOpen(true)}
              className="min-h-[82px] p-3.5 rounded-2xl bg-[#F6F8F7] hover:bg-[#EBF2EE] active:scale-[0.98] transition-all flex flex-col items-center justify-center gap-2 text-center"
            >
              <div className="w-10 h-10 rounded-xl bg-[#0B3D2E]/10 text-[#0B3D2E] flex items-center justify-center">
                <ArrowDownLeft className="w-5 h-5" />
              </div>
              <span className="text-xs font-semibold text-[#0E241C] whitespace-nowrap">
                {t(language, 'requestMoney')}
              </span>
            </button>

            <button
              type="button"
              onClick={() => onOpenService('mobile-recharge')}
              className="min-h-[82px] p-3.5 rounded-2xl bg-[#F6F8F7] hover:bg-[#EBF2EE] active:scale-[0.98] transition-all flex flex-col items-center justify-center gap-2 text-center"
            >
              <div className="w-10 h-10 rounded-xl bg-[#FBF6E6] text-[#8C6E12] flex items-center justify-center">
                <Smartphone className="w-5 h-5" />
              </div>
              <span className="text-xs font-semibold text-[#0E241C] whitespace-nowrap">
                {t(language, 'recharge')}
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* Quick Services Grid (9 services) */}
      <section className="bg-white rounded-3xl border border-[#E2EAE6] p-5 sm:p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-display font-bold text-base sm:text-lg text-[#0E241C]">
            {t(language, 'quickServices')}
          </h2>
          <button
            type="button"
            onClick={() => onNavigateTab('bills')}
            className="min-h-[40px] px-2 text-xs font-semibold text-[#0B3D2E] hover:underline"
          >
            {t(language, 'viewAll')}
          </button>
        </div>

        <div className="grid grid-cols-3 sm:grid-cols-5 lg:grid-cols-9 gap-2.5 sm:gap-3">
          {quickServices.map((svc) => (
            <button
              key={svc.id}
              type="button"
              onClick={() => onOpenService(svc.id)}
              className="min-h-[88px] p-2.5 rounded-2xl border border-[#EEF2F0] hover:border-[#C9A227] hover:bg-[#F9FBFA] active:scale-[0.97] transition-all flex flex-col items-center justify-center gap-2 text-center"
            >
              <div className={`w-10 h-10 rounded-xl ${svc.accentBg} ${svc.accentText} flex items-center justify-center`}>
                {svc.icon}
              </div>
              <span className="text-[11px] sm:text-xs font-medium text-[#223A30] leading-tight line-clamp-2">
                {svc.label}
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* Recent Transactions Preview */}
      <section className="bg-white rounded-3xl border border-[#E2EAE6] p-5 sm:p-6">
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-display font-bold text-base sm:text-lg text-[#0E241C]">
            {t(language, 'recentTransactions')}
          </h2>
          <button
            type="button"
            onClick={() => onNavigateTab('history')}
            className="min-h-[40px] px-2 text-xs font-semibold text-[#0B3D2E] hover:underline"
          >
            {t(language, 'viewAll')}
          </button>
        </div>

        <div className="divide-y divide-[#EEF2F0]">
          {transactions.slice(0, 5).map((tx) => {
            const isCredit = tx.category === 'received' || tx.category === 'add_money';
            return (
              <button
                key={tx.id}
                type="button"
                onClick={() => onSelectTransaction(tx)}
                className="w-full min-h-[64px] py-3 px-2 -mx-2 rounded-xl hover:bg-[#F6F8F7] transition-colors flex items-center justify-between gap-3 text-left"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${
                      isCredit ? 'bg-emerald-50 text-[#0B3D2E]' : 'bg-[#F4F6F5] text-[#2B4339]'
                    }`}
                  >
                    {isCredit ? <ArrowDownLeft className="w-4 h-4" /> : <ArrowUpRight className="w-4 h-4" />}
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#0E241C] truncate">
                      {language === 'ur' ? tx.titleUr : tx.title}
                    </p>
                    <p className="text-xs text-[#61756D] truncate mt-0.5">
                      {formatTxDate(tx.dateISO)} · {tx.txRef} ·{' '}
                      <span
                        className={
                          tx.status === 'Success'
                            ? 'text-[#0B3D2E] font-medium'
                            : tx.status === 'Pending'
                            ? 'text-amber-700 font-medium'
                            : 'text-red-600 font-medium'
                        }
                      >
                        {tx.status}
                      </span>
                    </p>
                  </div>
                </div>
                <span
                  className={`font-mono font-bold text-sm tabular-nums whitespace-nowrap shrink-0 ${
                    isCredit ? 'text-[#0B3D2E]' : 'text-[#0E241C]'
                  }`}
                >
                  {isCredit ? '+' : '-'} {formatPKR(tx.amount, false)}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Notifications Drawer */}
      <AnimatePresence>
        {notifOpen && (
          <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-xs p-0 sm:p-4">
            <motion.div
              initial={{ opacity: 0, y: 28 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 28 }}
              className="w-full max-w-md bg-white rounded-t-3xl sm:rounded-3xl p-6 shadow-2xl max-h-[80vh] flex flex-col"
            >
              <div className="flex items-center justify-between pb-3 border-b border-[#EEF2F0]">
                <h3 className="font-display font-bold text-lg text-[#0E241C]">Notifications</h3>
                <button
                  type="button"
                  onClick={() => setNotifOpen(false)}
                  className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-[#5D726A] hover:bg-[#F3F6F5]"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="overflow-y-auto divide-y divide-[#EEF2F0] mt-2">
                {notifications.map((n) => (
                  <div key={n.id} className="py-3.5">
                    <div className="flex items-center justify-between">
                      <p className="font-semibold text-sm text-[#0E241C]">
                        {language === 'ur' ? n.titleUr : n.title}
                      </p>
                      <span className="text-xs text-[#6A7D76]">{n.time}</span>
                    </div>
                    <p className="text-xs text-[#52665E] mt-1">
                      {language === 'ur' ? n.messageUr : n.message}
                    </p>
                  </div>
                ))}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Request Money Modal */}
      <AnimatePresence>
        {requestOpen && (
          <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-xs p-0 sm:p-4">
            <motion.div
              initial={{ opacity: 0, y: 28 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 28 }}
              className="w-full max-w-md bg-white rounded-t-3xl sm:rounded-3xl p-6 shadow-2xl"
            >
              <div className="flex items-center justify-between pb-3 border-b border-[#EEF2F0]">
                <h3 className="font-display font-bold text-lg text-[#0E241C]">
                  {t(language, 'requestMoney')}
                </h3>
                <button
                  type="button"
                  onClick={() => setRequestOpen(false)}
                  className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-[#5D726A] hover:bg-[#F3F6F5]"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {reqSubmitted ? (
                <div className="py-10 text-center">
                  <div className="w-12 h-12 rounded-full bg-[#0B3D2E] text-white flex items-center justify-center mx-auto mb-3">
                    <Check className="w-6 h-6" />
                  </div>
                  <p className="font-display font-bold text-base text-[#0E241C]">
                    Payment Request Sent!
                  </p>
                  <p className="text-xs text-[#5D726A] mt-1">
                    Request for {formatPKR(parseFloat(reqAmount) || 0)} sent to {reqFrom}.
                  </p>
                </div>
              ) : (
                <div className="space-y-4 mt-4">
                  <div>
                    <label className="block text-xs font-semibold text-[#3C5249] mb-1">
                      Request From (Name)
                    </label>
                    <input
                      type="text"
                      value={reqFrom}
                      onChange={(e) => setReqFrom(e.target.value)}
                      className="w-full h-11 px-3.5 rounded-xl border border-[#D4DFDA] bg-[#F9FBFA] text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#3C5249] mb-1">
                      Mobile Number
                    </label>
                    <input
                      type="tel"
                      value={reqMobile}
                      onChange={(e) => setReqMobile(e.target.value)}
                      className="w-full h-11 px-3.5 rounded-xl border border-[#D4DFDA] bg-[#F9FBFA] font-mono text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#3C5249] mb-1">
                      Amount (PKR)
                    </label>
                    <input
                      type="number"
                      value={reqAmount}
                      onChange={(e) => setReqAmount(e.target.value)}
                      className="w-full h-11 px-3.5 rounded-xl border border-[#D4DFDA] bg-[#F9FBFA] font-mono text-base font-bold"
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2">
                    <button
                      type="button"
                      onClick={() => handleRequestSubmit(false)}
                      className="min-h-[46px] px-4 rounded-xl border border-[#0B3D2E] text-[#0B3D2E] font-semibold text-xs hover:bg-[#0B3D2E]/5"
                    >
                      Send Request Link
                    </button>
                    <button
                      type="button"
                      onClick={() => handleRequestSubmit(true)}
                      className="min-h-[46px] px-4 rounded-xl bg-[#0B3D2E] text-white font-semibold text-xs hover:bg-[#072A1F]"
                    >
                      Simulate Instant Receive
                    </button>
                  </div>
                </div>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
