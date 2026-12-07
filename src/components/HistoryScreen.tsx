import React, { useMemo, useState } from 'react';
import { ArrowDownLeft, ArrowUpRight, Search } from 'lucide-react';
import { Language, Transaction } from '../types/wallet';
import { t } from '../data/i18n';
import { formatPKR, formatTxDate } from '../utils/formatters';

interface HistoryScreenProps {
  transactions: Transaction[];
  language: Language;
  onSelectTransaction: (tx: Transaction) => void;
}

type FilterType = 'all' | 'sent' | 'received' | 'bills' | 'recharge';

export const HistoryScreen: React.FC<HistoryScreenProps> = ({
  transactions,
  language,
  onSelectTransaction,
}) => {
  const [filter, setFilter] = useState<FilterType>('all');
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return transactions.filter((tx) => {
      if (filter === 'sent' && tx.category !== 'sent' && tx.category !== 'zakat' && tx.category !== 'ticket') {
        return false;
      }
      if (filter === 'received' && tx.category !== 'received' && tx.category !== 'add_money') {
        return false;
      }
      if (filter === 'bills' && tx.category !== 'bills') {
        return false;
      }
      if (filter === 'recharge' && tx.category !== 'recharge') {
        return false;
      }

      if (!q) return true;
      return (
        tx.title.toLowerCase().includes(q) ||
        tx.titleUr.toLowerCase().includes(q) ||
        tx.counterparty.toLowerCase().includes(q) ||
        tx.accountOrNumber.toLowerCase().includes(q) ||
        tx.txRef.toLowerCase().includes(q)
      );
    });
  }, [transactions, filter, query]);

  const filterTabs: { id: FilterType; label: string }[] = [
    { id: 'all', label: t(language, 'filterAll') },
    { id: 'sent', label: t(language, 'filterSent') },
    { id: 'received', label: t(language, 'filterReceived') },
    { id: 'bills', label: t(language, 'filterBills') },
    { id: 'recharge', label: t(language, 'filterRecharge') },
  ];

  return (
    <div className="max-w-3xl mx-auto space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="font-display font-bold text-2xl text-[#0E241C]">
          {t(language, 'historyTitle')}
        </h1>
        <span className="text-xs font-medium text-[#5D726A] tabular-nums">
          {filtered.length} transactions
        </span>
      </div>

      <div className="bg-white rounded-3xl border border-[#E2EAE6] p-5 sm:p-6 space-y-4">
        {/* Search Bar */}
        <div className="relative">
          <Search className="w-4 h-4 text-[#6A7D76] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t(language, 'searchPlaceholder')}
            className="w-full h-11 pl-10 pr-4 rounded-xl border border-[#D4DFDA] bg-[#F9FBFA] text-sm focus:outline-none focus:border-[#0B3D2E]"
          />
        </div>

        {/* Filter Segmented Tabs */}
        <div className="flex items-center gap-1.5 p-1 bg-[#F3F6F5] rounded-2xl overflow-x-auto">
          {filterTabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`min-h-[40px] px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 transition-all ${
                filter === tab.id
                  ? 'bg-white text-[#0B3D2E] shadow-sm'
                  : 'text-[#5D726A] hover:text-[#0E241C]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Transaction List */}
        {filtered.length === 0 ? (
          <div className="py-12 text-center text-sm text-[#5D726A]">
            {t(language, 'noTransactions')}
          </div>
        ) : (
          <div className="divide-y divide-[#EEF2F0]">
            {filtered.map((tx) => {
              const isCredit = tx.category === 'received' || tx.category === 'add_money';
              return (
                <button
                  key={tx.id}
                  type="button"
                  onClick={() => onSelectTransaction(tx)}
                  className="w-full min-h-[68px] py-3.5 px-2 -mx-2 rounded-xl hover:bg-[#F6F8F7] transition-colors flex items-center justify-between gap-3 text-left"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${
                        isCredit ? 'bg-emerald-50 text-[#0B3D2E]' : 'bg-[#F4F6F5] text-[#2B4339]'
                      }`}
                    >
                      {isCredit ? (
                        <ArrowDownLeft className="w-4 h-4" />
                      ) : (
                        <ArrowUpRight className="w-4 h-4" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#0E241C] truncate">
                        {language === 'ur' ? tx.titleUr : tx.title}
                      </p>
                      <p className="text-xs text-[#61756D] truncate mt-0.5">
                        {tx.accountOrNumber} · {formatTxDate(tx.dateISO)}
                      </p>
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <p
                      className={`font-mono font-bold text-sm tabular-nums ${
                        isCredit ? 'text-[#0B3D2E]' : 'text-[#0E241C]'
                      }`}
                    >
                      {isCredit ? '+' : '-'} {formatPKR(tx.amount, false)}
                    </p>
                    <p
                      className={`text-[11px] font-semibold mt-0.5 ${
                        tx.status === 'Success'
                          ? 'text-[#0B3D2E]'
                          : tx.status === 'Pending'
                          ? 'text-amber-700'
                          : 'text-red-600'
                      }`}
                    >
                      {tx.status === 'Success'
                        ? '✓ Success'
                        : tx.status === 'Pending'
                        ? '⏳ Pending'
                        : '✕ Failed'}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
