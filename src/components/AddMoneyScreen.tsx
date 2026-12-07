import React, { useState } from 'react';
import { ArrowLeft, Building2, Check, Copy, CreditCard, Wallet } from 'lucide-react';
import { Language, WalletUser } from '../types/wallet';
import { t } from '../data/i18n';
import { formatPKR } from '../utils/formatters';

interface AddMoneyScreenProps {
  user: WalletUser;
  language: Language;
  onBack: () => void;
  onRequestDepositPin: (payload: {
    amount: number;
    method: string;
    counterparty: string;
    accountOrNumber: string;
  }) => void;
}

type DepositTab = 'bank' | 'card' | 'wallet';

export const AddMoneyScreen: React.FC<AddMoneyScreenProps> = ({
  user,
  language,
  onBack,
  onRequestDepositPin,
}) => {
  const [method, setMethod] = useState<DepositTab>('bank');
  const [amount, setAmount] = useState('5000');
  const [cardNumber, setCardNumber] = useState('4214 8810 3920 1104');
  const [cardExpiry, setCardExpiry] = useState('09/29');
  const [otherWallet, setOtherWallet] = useState('JazzCash');
  const [sourceNumber, setSourceNumber] = useState('0301 8841209');
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState('');

  const handleCopyIban = () => {
    navigator.clipboard?.writeText(user.iban).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const handleDeposit = (e: React.FormEvent) => {
    e.preventDefault();
    const numeric = parseFloat(amount);
    if (isNaN(numeric) || numeric < 100) {
      setError('Minimum deposit amount is Rs. 100.');
      return;
    }
    setError('');
    if (method === 'bank') {
      onRequestDepositPin({
        amount: numeric,
        method: 'Bank Transfer (IBFT)',
        counterparty: 'AlQamar Cash Account',
        accountOrNumber: user.iban,
      });
    } else if (method === 'card') {
      onRequestDepositPin({
        amount: numeric,
        method: 'Debit Card Top-up',
        counterparty: `Card •••• ${cardNumber.slice(-4)}`,
        accountOrNumber: cardNumber,
      });
    } else {
      onRequestDepositPin({
        amount: numeric,
        method: `From ${otherWallet}`,
        counterparty: otherWallet,
        accountOrNumber: sourceNumber,
      });
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-5">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onBack}
          className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl bg-white border border-[#DCE5E1] text-[#0E241C] hover:bg-[#F1F5F3]"
          aria-label="Back"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div>
          <h1 className="font-display font-bold text-xl text-[#0E241C]">
            {t(language, 'addMoneyTitle')}
          </h1>
          <p className="text-xs text-[#5D726A]">{t(language, 'chooseSource')}</p>
        </div>
      </div>

      {/* Demo IBAN Card */}
      <div className="rounded-3xl bg-[#0B3D2E] islamic-lattice text-white p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-[#E2C04D]">{t(language, 'alQamarAccount')}</p>
          <p className="font-display font-bold text-base mt-0.5">{user.name}</p>
          <p className="font-mono text-sm tracking-wider text-white/90 mt-2">{user.iban}</p>
        </div>
        <button
          type="button"
          onClick={handleCopyIban}
          className="min-h-[44px] px-4 py-2 rounded-xl bg-[#C9A227] hover:bg-[#D8B238] text-[#0B3D2E] font-semibold text-xs flex items-center justify-center gap-2 shrink-0 whitespace-nowrap"
        >
          {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
          <span>{copied ? t(language, 'copied') : t(language, 'copyIban')}</span>
        </button>
      </div>

      {/* Deposit Method Tabs */}
      <div className="bg-white rounded-3xl border border-[#E2EAE6] p-5 sm:p-6">
        <div className="grid grid-cols-3 gap-2 p-1 bg-[#F3F6F5] rounded-2xl mb-6">
          <button
            type="button"
            onClick={() => setMethod('bank')}
            className={`min-h-[44px] px-2 py-2 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-all whitespace-nowrap ${
              method === 'bank'
                ? 'bg-white text-[#0B3D2E] shadow-sm'
                : 'text-[#5D726A] hover:text-[#0E241C]'
            }`}
          >
            <Building2 className="w-4 h-4 shrink-0" />
            <span className="truncate">{t(language, 'bankTransfer')}</span>
          </button>
          <button
            type="button"
            onClick={() => setMethod('card')}
            className={`min-h-[44px] px-2 py-2 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-all whitespace-nowrap ${
              method === 'card'
                ? 'bg-white text-[#0B3D2E] shadow-sm'
                : 'text-[#5D726A] hover:text-[#0E241C]'
            }`}
          >
            <CreditCard className="w-4 h-4 shrink-0" />
            <span className="truncate">{t(language, 'debitCard')}</span>
          </button>
          <button
            type="button"
            onClick={() => setMethod('wallet')}
            className={`min-h-[44px] px-2 py-2 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-all whitespace-nowrap ${
              method === 'wallet'
                ? 'bg-white text-[#0B3D2E] shadow-sm'
                : 'text-[#5D726A] hover:text-[#0E241C]'
            }`}
          >
            <Wallet className="w-4 h-4 shrink-0" />
            <span className="truncate">{t(language, 'anotherWallet')}</span>
          </button>
        </div>

        <form onSubmit={handleDeposit} className="space-y-5">
          {method === 'bank' && (
            <div className="p-4 rounded-2xl bg-[#F6F8F7] border border-[#E5EBE8] text-xs text-[#3C5249] space-y-1.5">
              <p className="font-semibold text-[#0E241C]">Instant IBFT Demo Deposit</p>
              <p>
                In production, transfer from any Pakistani bank to your IBAN{' '}
                <span className="font-mono font-semibold text-[#0B3D2E]">{user.iban}</span>. Use the
                amount field below to simulate an instant inbound bank deposit.
              </p>
            </div>
          )}

          {method === 'card' && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-[#3C5249] mb-1">
                  Debit Card Number (Demo)
                </label>
                <input
                  type="text"
                  value={cardNumber}
                  onChange={(e) => setCardNumber(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-xl border border-[#D4DFDA] bg-[#F9FBFA] font-mono text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#3C5249] mb-1">Expiry</label>
                <input
                  type="text"
                  value={cardExpiry}
                  onChange={(e) => setCardExpiry(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-xl border border-[#D4DFDA] bg-[#F9FBFA] font-mono text-sm"
                />
              </div>
            </div>
          )}

          {method === 'wallet' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#3C5249] mb-1">
                  Source Wallet
                </label>
                <select
                  value={otherWallet}
                  onChange={(e) => setOtherWallet(e.target.value)}
                  className="w-full h-11 px-3 rounded-xl border border-[#D4DFDA] bg-[#F9FBFA] text-sm"
                >
                  <option value="JazzCash">JazzCash</option>
                  <option value="Easypaisa">Easypaisa</option>
                  <option value="SadaPay">SadaPay</option>
                  <option value="NayaPay">NayaPay</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#3C5249] mb-1">
                  Wallet Mobile Number
                </label>
                <input
                  type="tel"
                  value={sourceNumber}
                  onChange={(e) => setSourceNumber(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-xl border border-[#D4DFDA] bg-[#F9FBFA] font-mono text-sm"
                />
              </div>
            </div>
          )}

          {/* Amount Input + Quick Chips */}
          <div>
            <label className="block text-xs font-semibold text-[#3C5249] mb-1.5">
              {t(language, 'enterAmount')}
            </label>
            <input
              type="number"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="w-full h-13 px-4 rounded-xl border border-[#D4DFDA] bg-[#F9FBFA] font-mono text-2xl font-bold text-[#0B3D2E] focus:outline-none focus:border-[#0B3D2E]"
            />
            <div className="flex flex-wrap gap-2 mt-2.5">
              {[1000, 3000, 5000, 10000, 25000].map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setAmount(String(preset))}
                  className={`min-h-[38px] px-3 rounded-lg border text-xs font-mono font-semibold transition-colors ${
                    amount === String(preset)
                      ? 'bg-[#0B3D2E] text-white border-[#0B3D2E]'
                      : 'bg-[#F6F8F7] text-[#3C5249] border-[#DCE5E1] hover:border-[#0B3D2E]'
                  }`}
                >
                  {formatPKR(preset, false)}
                </button>
              ))}
            </div>
          </div>

          {error && <p className="text-xs font-medium text-red-600">{error}</p>}

          <button
            type="submit"
            className="w-full h-12 rounded-xl bg-[#0B3D2E] hover:bg-[#072A1F] text-white font-semibold text-sm transition-colors"
          >
            {t(language, 'depositNow')}
          </button>
        </form>
      </div>
    </div>
  );
};
