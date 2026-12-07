import React, { useState } from 'react';
import { ArrowLeft, Building2, CheckCircle2, CreditCard, Send, Smartphone } from 'lucide-react';
import { Language } from '../types/wallet';
import { t } from '../data/i18n';
import { PAKISTAN_BANKS, RECENT_CONTACTS } from '../data/initialData';
import { formatPKR } from '../utils/formatters';

interface SendMoneyScreenProps {
  balance: number;
  freeTransfersUsed: number;
  language: Language;
  onRequestSendPin: (payload: {
    channel: string;
    recipientName: string;
    accountOrNumber: string;
    amount: number;
    fee: number;
    purpose: string;
  }) => void;
}

type SendChannel = 'mobile' | 'cnic' | 'bank';

export const SendMoneyScreen: React.FC<SendMoneyScreenProps> = ({
  balance,
  freeTransfersUsed,
  language,
  onRequestSendPin,
}) => {
  const [channel, setChannel] = useState<SendChannel>('mobile');
  const [step, setStep] = useState<'form' | 'confirm'>('form');
  const [recipientName, setRecipientName] = useState('Ayesha Siddiqui');
  const [mobile, setMobile] = useState('0321 9841205');
  const [cnic, setCnic] = useState('42101-7739102-4');
  const [bank, setBank] = useState(PAKISTAN_BANKS[0]);
  const [iban, setIban] = useState('PK88MEZN00018293011');
  const [amount, setAmount] = useState('1500');
  const [purpose, setPurpose] = useState('Family Support');
  const [error, setError] = useState('');

  const remainingFree = Math.max(0, 3 - freeTransfersUsed);
  const parsedAmount = parseFloat(amount) || 0;
  const fee = remainingFree > 0 ? 0 : 25;
  const totalDebit = parsedAmount + fee;

  const destinationAccount =
    channel === 'mobile' ? mobile : channel === 'cnic' ? cnic : `${bank} (${iban})`;

  const handleReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!recipientName.trim()) {
      setError('Please enter recipient name.');
      return;
    }
    if (channel === 'mobile' && mobile.replace(/\D/g, '').length < 10) {
      setError('Please enter a valid 11-digit mobile number.');
      return;
    }
    if (channel === 'cnic' && cnic.replace(/\D/g, '').length < 13) {
      setError('Please enter a valid 13-digit CNIC.');
      return;
    }
    if (channel === 'bank' && iban.trim().length < 8) {
      setError('Please enter a valid Bank Account or IBAN.');
      return;
    }
    if (parsedAmount <= 0) {
      setError('Please enter an amount greater than Rs. 0.');
      return;
    }
    if (totalDebit > balance) {
      setError(t(language, 'insufficientFunds'));
      return;
    }
    setError('');
    setStep('confirm');
  };

  const handleConfirmPay = () => {
    onRequestSendPin({
      channel:
        channel === 'mobile'
          ? 'Mobile Wallet'
          : channel === 'cnic'
          ? 'CNIC Transfer'
          : `Bank (${bank})`,
      recipientName: recipientName.trim(),
      accountOrNumber: channel === 'bank' ? iban.trim() : channel === 'cnic' ? cnic : mobile,
      amount: parsedAmount,
      fee,
      purpose,
    });
  };

  if (step === 'confirm') {
    return (
      <div className="max-w-xl mx-auto bg-white rounded-3xl border border-[#E2EAE6] p-6 sm:p-8 space-y-6">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setStep('form')}
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl bg-[#F6F8F7] text-[#0E241C]"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h2 className="font-display font-bold text-xl text-[#0E241C]">
            {t(language, 'reviewTransfer')}
          </h2>
        </div>

        <div className="rounded-2xl bg-[#0B3D2E] text-white p-5 text-center">
          <p className="text-xs text-[#E2C04D]">{t(language, 'totalDebit')}</p>
          <p className="font-mono font-bold text-3xl mt-1 tabular-nums">{formatPKR(totalDebit)}</p>
        </div>

        <div className="space-y-3 text-sm">
          <div className="flex justify-between py-2 border-b border-[#EEF2F0]">
            <span className="text-[#5D726A]">{t(language, 'recipientName')}</span>
            <span className="font-semibold text-[#0E241C]">{recipientName}</span>
          </div>
          <div className="flex justify-between py-2 border-b border-[#EEF2F0]">
            <span className="text-[#5D726A]">Destination</span>
            <span className="font-mono text-xs font-semibold text-[#0E241C] text-right max-w-[60%] truncate">
              {destinationAccount}
            </span>
          </div>
          <div className="flex justify-between py-2 border-b border-[#EEF2F0]">
            <span className="text-[#5D726A]">{t(language, 'purposeLabel')}</span>
            <span className="font-medium text-[#0E241C]">{purpose}</span>
          </div>
          <div className="flex justify-between py-2 border-b border-[#EEF2F0]">
            <span className="text-[#5D726A]">{t(language, 'transferFee')}</span>
            <span className="font-mono font-semibold text-[#0B3D2E]">
              {fee === 0 ? t(language, 'freeBadge') : formatPKR(fee)}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={handleConfirmPay}
          className="w-full h-12 rounded-xl bg-[#0B3D2E] hover:bg-[#072A1F] text-white font-semibold text-sm flex items-center justify-center gap-2 transition-colors"
        >
          <CheckCircle2 className="w-4 h-4 text-[#C9A227]" />
          <span>{t(language, 'confirmTransfer')}</span>
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="font-display font-bold text-2xl text-[#0E241C]">
            {t(language, 'sendMoneyTitle')}
          </h1>
          <p className="text-xs text-[#5D726A] mt-0.5">
            {remainingFree > 0
              ? `${remainingFree} ${t(language, 'freeTransfersLeft')}`
              : t(language, 'feeApplies')}
          </p>
        </div>
        <span className="text-xs font-mono font-semibold text-[#0B3D2E] tabular-nums">
          Balance: {formatPKR(balance)}
        </span>
      </div>

      {/* Channel Tabs */}
      <div className="bg-white rounded-3xl border border-[#E2EAE6] p-5 sm:p-6 space-y-5">
        <div className="grid grid-cols-3 gap-2 p-1 bg-[#F3F6F5] rounded-2xl">
          <button
            type="button"
            onClick={() => setChannel('mobile')}
            className={`min-h-[44px] px-2 py-2 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-all whitespace-nowrap ${
              channel === 'mobile' ? 'bg-white text-[#0B3D2E] shadow-sm' : 'text-[#5D726A]'
            }`}
          >
            <Smartphone className="w-4 h-4 shrink-0" />
            <span className="truncate">{t(language, 'toMobile')}</span>
          </button>
          <button
            type="button"
            onClick={() => setChannel('cnic')}
            className={`min-h-[44px] px-2 py-2 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-all whitespace-nowrap ${
              channel === 'cnic' ? 'bg-white text-[#0B3D2E] shadow-sm' : 'text-[#5D726A]'
            }`}
          >
            <CreditCard className="w-4 h-4 shrink-0" />
            <span className="truncate">{t(language, 'toCnic')}</span>
          </button>
          <button
            type="button"
            onClick={() => setChannel('bank')}
            className={`min-h-[44px] px-2 py-2 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-all whitespace-nowrap ${
              channel === 'bank' ? 'bg-white text-[#0B3D2E] shadow-sm' : 'text-[#5D726A]'
            }`}
          >
            <Building2 className="w-4 h-4 shrink-0" />
            <span className="truncate">{t(language, 'toBank')}</span>
          </button>
        </div>

        {/* Quick Contacts for Mobile channel */}
        {channel === 'mobile' && (
          <div>
            <p className="text-xs font-semibold text-[#5D726A] mb-2">Quick Contacts</p>
            <div className="flex gap-2.5 overflow-x-auto pb-1">
              {RECENT_CONTACTS.map((c) => (
                <button
                  key={c.mobile}
                  type="button"
                  onClick={() => {
                    setRecipientName(c.name);
                    setMobile(c.mobile);
                  }}
                  className={`min-h-[44px] px-3 py-2 rounded-xl border text-left flex items-center gap-2 shrink-0 transition-colors ${
                    mobile === c.mobile
                      ? 'border-[#0B3D2E] bg-[#0B3D2E]/5'
                      : 'border-[#E2EAE6] bg-[#F9FBFA]'
                  }`}
                >
                  <span className="w-7 h-7 rounded-full bg-[#0B3D2E] text-[#FBF6E6] text-[11px] font-bold flex items-center justify-center">
                    {c.initials}
                  </span>
                  <div className="text-xs">
                    <p className="font-semibold text-[#0E241C] whitespace-nowrap">{c.name}</p>
                    <p className="font-mono text-[11px] text-[#5D726A]">{c.mobile}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        <form onSubmit={handleReview} className="space-y-4">
          {channel === 'mobile' && (
            <div>
              <label className="block text-xs font-semibold text-[#3C5249] mb-1">
                {t(language, 'recipientNumber')}
              </label>
              <input
                type="tel"
                value={mobile}
                onChange={(e) => setMobile(e.target.value)}
                placeholder="0300 1234567"
                className="w-full h-11 px-3.5 rounded-xl border border-[#D4DFDA] bg-[#F9FBFA] font-mono text-sm"
              />
            </div>
          )}

          {channel === 'cnic' && (
            <div>
              <label className="block text-xs font-semibold text-[#3C5249] mb-1">
                {t(language, 'recipientCnic')}
              </label>
              <input
                type="text"
                value={cnic}
                onChange={(e) => setCnic(e.target.value)}
                placeholder="35202-1234567-1"
                className="w-full h-11 px-3.5 rounded-xl border border-[#D4DFDA] bg-[#F9FBFA] font-mono text-sm"
              />
            </div>
          )}

          {channel === 'bank' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#3C5249] mb-1">
                  {t(language, 'selectBank')}
                </label>
                <select
                  value={bank}
                  onChange={(e) => setBank(e.target.value)}
                  className="w-full h-11 px-3 rounded-xl border border-[#D4DFDA] bg-[#F9FBFA] text-sm"
                >
                  {PAKISTAN_BANKS.map((b) => (
                    <option key={b} value={b}>
                      {b}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#3C5249] mb-1">
                  {t(language, 'accountOrIban')}
                </label>
                <input
                  type="text"
                  value={iban}
                  onChange={(e) => setIban(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-xl border border-[#D4DFDA] bg-[#F9FBFA] font-mono text-sm"
                />
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#3C5249] mb-1">
                {t(language, 'recipientName')}
              </label>
              <input
                type="text"
                value={recipientName}
                onChange={(e) => setRecipientName(e.target.value)}
                className="w-full h-11 px-3.5 rounded-xl border border-[#D4DFDA] bg-[#F9FBFA] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#3C5249] mb-1">
                {t(language, 'purposeLabel')}
              </label>
              <select
                value={purpose}
                onChange={(e) => setPurpose(e.target.value)}
                className="w-full h-11 px-3 rounded-xl border border-[#D4DFDA] bg-[#F9FBFA] text-sm"
              >
                <option value="Family Support">Family Support</option>
                <option value="Business Payment">Business Payment</option>
                <option value="Education & Fees">Education & Fees</option>
                <option value="House Rent">House Rent</option>
                <option value="Gift / Eidi">Gift / Eidi</option>
                <option value="Other">Other</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#3C5249] mb-1">
              {t(language, 'enterAmount')}
            </label>
            <input
              type="number"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="w-full h-13 px-4 rounded-xl border border-[#D4DFDA] bg-[#F9FBFA] font-mono text-2xl font-bold text-[#0B3D2E]"
            />
          </div>

          {error && <p className="text-xs font-medium text-red-600">{error}</p>}

          <button
            type="submit"
            className="w-full h-12 rounded-xl bg-[#0B3D2E] hover:bg-[#072A1F] text-white font-semibold text-sm flex items-center justify-center gap-2 transition-colors"
          >
            <Send className="w-4 h-4 text-[#C9A227]" />
            <span>{t(language, 'reviewTransfer')}</span>
          </button>
        </form>
      </div>
    </div>
  );
};
