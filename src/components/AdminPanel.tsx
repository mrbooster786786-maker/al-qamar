import React, { useMemo, useState } from 'react';
import { ArrowLeft, CheckCircle2, Lock, ShieldAlert, Unlock, Users, Wallet, XCircle } from 'lucide-react';
import { AdminManagedUser, Language, Transaction } from '../types/wallet';
import { t } from '../data/i18n';
import { formatPKR, formatTxDate } from '../utils/formatters';

interface AdminPanelProps {
  adminUsers: AdminManagedUser[];
  transactions: Transaction[];
  walletBalance: number;
  language: Language;
  onBack: () => void;
  onToggleBlockUser: (userId: string) => void;
  onApproveTransaction: (txId: string) => void;
  onRejectTransaction: (txId: string) => void;
}

export const AdminPanel: React.FC<AdminPanelProps> = ({
  adminUsers,
  transactions,
  walletBalance,
  language,
  onBack,
  onToggleBlockUser,
  onApproveTransaction,
  onRejectTransaction,
}) => {
  const [userSearch, setUserSearch] = useState('');

  const totalMoney = useMemo(() => {
    const others = adminUsers
      .filter((u) => u.id !== 'usr-001')
      .reduce((sum, u) => sum + u.balance, 0);
    return others + walletBalance;
  }, [adminUsers, walletBalance]);

  const pendingTransactions = useMemo(
    () => transactions.filter((tx) => tx.status === 'Pending'),
    [transactions]
  );

  const filteredUsers = useMemo(() => {
    const q = userSearch.trim().toLowerCase();
    if (!q) return adminUsers;
    return adminUsers.filter(
      (u) =>
        u.name.toLowerCase().includes(q) ||
        u.mobile.includes(q) ||
        u.cnic.includes(q)
    );
  }, [adminUsers, userSearch]);

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBack}
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl bg-white border border-[#DCE5E1] text-[#0E241C] hover:bg-[#F1F5F3]"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="font-display font-bold text-2xl text-[#0E241C]">
              {t(language, 'adminPanel')}
            </h1>
            <p className="text-xs text-[#5D726A]">AlQamar Cash Operations & Compliance</p>
          </div>
        </div>
      </div>

      {/* 3 Admin KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-3xl border border-[#E2EAE6] p-5">
          <div className="flex items-center justify-between text-[#5D726A] text-xs font-semibold">
            <span>{t(language, 'totalUsers')}</span>
            <Users className="w-4 h-4 text-[#0B3D2E]" />
          </div>
          <p className="font-mono font-bold text-3xl text-[#0E241C] mt-2 tabular-nums">
            {adminUsers.length}
          </p>
          <p className="text-xs text-[#5D726A] mt-1">
            {adminUsers.filter((u) => u.status === 'Active').length} active ·{' '}
            {adminUsers.filter((u) => u.status === 'Blocked').length} blocked
          </p>
        </div>

        <div className="bg-white rounded-3xl border border-[#E2EAE6] p-5">
          <div className="flex items-center justify-between text-[#5D726A] text-xs font-semibold">
            <span>{t(language, 'totalTx')}</span>
            <ShieldAlert className="w-4 h-4 text-[#C9A227]" />
          </div>
          <p className="font-mono font-bold text-3xl text-[#0E241C] mt-2 tabular-nums">
            {transactions.length}
          </p>
          <p className="text-xs text-[#5D726A] mt-1">
            {pendingTransactions.length} pending approval
          </p>
        </div>

        <div className="bg-[#0B3D2E] text-white rounded-3xl p-5">
          <div className="flex items-center justify-between text-[#E2C04D] text-xs font-semibold">
            <span>{t(language, 'totalMoney')}</span>
            <Wallet className="w-4 h-4 text-[#C9A227]" />
          </div>
          <p className="font-mono font-bold text-2xl sm:text-3xl text-white mt-2 tabular-nums">
            {formatPKR(totalMoney, false)}
          </p>
          <p className="text-xs text-white/70 mt-1">Total user balances across system</p>
        </div>
      </div>

      {/* Pending Transaction Approvals */}
      <section className="bg-white rounded-3xl border border-[#E2EAE6] p-5 sm:p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-display font-bold text-lg text-[#0E241C]">
            {t(language, 'txApprovals')}
          </h2>
          <span className="text-xs font-mono font-semibold text-amber-700">
            {pendingTransactions.length} Pending
          </span>
        </div>

        {pendingTransactions.length === 0 ? (
          <p className="text-sm text-[#5D726A] py-4">
            All transactions have been reviewed. No pending approvals right now.
          </p>
        ) : (
          <div className="divide-y divide-[#EEF2F0]">
            {pendingTransactions.map((tx) => (
              <div
                key={tx.id}
                className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div>
                  <p className="font-semibold text-sm text-[#0E241C]">{tx.title}</p>
                  <p className="text-xs text-[#5D726A] mt-0.5">
                    {tx.txRef} · {tx.counterparty} ({tx.accountOrNumber}) ·{' '}
                    {formatTxDate(tx.dateISO)}
                  </p>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <span className="font-mono font-bold text-sm text-[#0E241C] tabular-nums">
                    {formatPKR(tx.amount)}
                  </span>
                  <button
                    type="button"
                    onClick={() => onApproveTransaction(tx.id)}
                    className="min-h-[40px] px-3.5 rounded-xl bg-[#0B3D2E] hover:bg-[#072A1F] text-white text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#C9A227]" />
                    <span>{t(language, 'approve')}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onRejectTransaction(tx.id)}
                    className="min-h-[40px] px-3.5 rounded-xl border border-red-200 text-red-700 hover:bg-red-50 text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap"
                  >
                    <XCircle className="w-3.5 h-3.5" />
                    <span>{t(language, 'reject')}</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* User Management Directory */}
      <section className="bg-white rounded-3xl border border-[#E2EAE6] p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h2 className="font-display font-bold text-lg text-[#0E241C]">
            {t(language, 'userManagement')}
          </h2>
          <input
            type="text"
            value={userSearch}
            onChange={(e) => setUserSearch(e.target.value)}
            placeholder="Filter by name, mobile, or CNIC..."
            className="h-10 px-3.5 rounded-xl border border-[#D4DFDA] bg-[#F9FBFA] text-xs sm:w-64"
          />
        </div>

        <div className="divide-y divide-[#EEF2F0]">
          {filteredUsers.map((u) => {
            const displayBalance = u.id === 'usr-001' ? walletBalance : u.balance;
            return (
              <div
                key={u.id}
                className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <p className="font-semibold text-sm text-[#0E241C] flex items-center gap-2">
                    <span>{u.name}</span>
                    <span
                      className={`text-xs font-medium ${
                        u.status === 'Active' ? 'text-[#0B3D2E]' : 'text-red-600'
                      }`}
                    >
                      · {u.status}
                    </span>
                  </p>
                  <p className="text-xs text-[#5D726A] font-mono mt-0.5">
                    {u.mobile} · CNIC {u.cnic} · {u.totalTransactions} txns
                  </p>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-4 shrink-0">
                  <span className="font-mono font-bold text-sm text-[#0E241C] tabular-nums">
                    {formatPKR(displayBalance, false)}
                  </span>
                  <button
                    type="button"
                    onClick={() => onToggleBlockUser(u.id)}
                    className={`min-h-[40px] px-3.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap transition-colors ${
                      u.status === 'Active'
                        ? 'border border-red-200 text-red-700 hover:bg-red-50'
                        : 'bg-[#0B3D2E] text-white hover:bg-[#072A1F]'
                    }`}
                  >
                    {u.status === 'Active' ? (
                      <>
                        <Lock className="w-3.5 h-3.5" />
                        <span>{t(language, 'blockUser')}</span>
                      </>
                    ) : (
                      <>
                        <Unlock className="w-3.5 h-3.5 text-[#C9A227]" />
                        <span>{t(language, 'unblockUser')}</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
