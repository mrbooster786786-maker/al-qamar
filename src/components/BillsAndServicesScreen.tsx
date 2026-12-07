import React, { useEffect, useState } from 'react';
import {
  Droplets,
  Flame,
  GraduationCap,
  HeartHandshake,
  PhoneCall,
  Plane,
  Search,
  Smartphone,
  Wifi,
  Zap,
} from 'lucide-react';
import { Language, ServiceRoute, TransactionCategory } from '../types/wallet';
import { t } from '../data/i18n';
import {
  BILLERS,
  INTERNET_BUNDLES,
  TELECOM_NETWORKS,
  TICKET_OPTIONS,
  ZAKAT_CHARITIES,
} from '../data/initialData';
import { formatPKR } from '../utils/formatters';

interface BillsAndServicesScreenProps {
  balance: number;
  language: Language;
  initialRoute: ServiceRoute;
  onRequestServicePin: (payload: {
    title: string;
    titleUr: string;
    counterparty: string;
    accountOrNumber: string;
    category: TransactionCategory;
    amount: number;
    purpose: string;
    method: string;
  }) => void;
}

type BillType = 'electricity' | 'gas' | 'water' | 'ptcl' | 'school-fee';

export const BillsAndServicesScreen: React.FC<BillsAndServicesScreenProps> = ({
  balance,
  language,
  initialRoute,
  onRequestServicePin,
}) => {
  const [activeMode, setActiveMode] = useState<ServiceRoute>(initialRoute);

  useEffect(() => {
    setActiveMode(initialRoute);
  }, [initialRoute]);

  // Bill payment state
  const billCategory: BillType =
    activeMode === 'gas' ||
    activeMode === 'water' ||
    activeMode === 'ptcl' ||
    activeMode === 'school-fee'
      ? activeMode
      : 'electricity';

  const [biller, setBiller] = useState<string>(BILLERS[billCategory][0]);
  const [consumerNo, setConsumerNo] = useState('14112209481203');
  const [fetching, setFetching] = useState(false);
  const [fetchedBill, setFetchedBill] = useState<{
    consumerName: string;
    dueDate: string;
    month: string;
    amount: number;
  } | null>(null);

  // Mobile Recharge state
  const [network, setNetwork] = useState(TELECOM_NETWORKS[0].name);
  const [rechargeNumber, setRechargeNumber] = useState('0300 4589120');
  const [rechargeAmount, setRechargeAmount] = useState('500');

  // Internet bundle state
  const [bundleId, setBundleId] = useState(INTERNET_BUNDLES[0].id);
  const [bundleMobile, setBundleMobile] = useState('0300 4589120');

  // Ticket state
  const [ticketId, setTicketId] = useState(TICKET_OPTIONS[0].id);
  const [passengerName, setPassengerName] = useState('Hamza Tariq Qureshi');
  const [seats, setSeats] = useState(1);

  // Zakat state
  const [charityId, setCharityId] = useState(ZAKAT_CHARITIES[0].id);
  const [zakatAmount, setZakatAmount] = useState('2500');

  const [error, setError] = useState('');

  useEffect(() => {
    setBiller(BILLERS[billCategory][0]);
    setFetchedBill(null);
    setError('');
  }, [billCategory]);

  const serviceCategories: { id: ServiceRoute; label: string; icon: React.ReactNode }[] = [
    { id: 'electricity', label: t(language, 'svcElectricity'), icon: <Zap className="w-4 h-4" /> },
    { id: 'gas', label: t(language, 'svcGas'), icon: <Flame className="w-4 h-4" /> },
    { id: 'water', label: t(language, 'svcWater'), icon: <Droplets className="w-4 h-4" /> },
    { id: 'ptcl', label: t(language, 'svcPtcl'), icon: <PhoneCall className="w-4 h-4" /> },
    { id: 'school-fee', label: t(language, 'svcSchoolFee'), icon: <GraduationCap className="w-4 h-4" /> },
    { id: 'mobile-recharge', label: t(language, 'svcMobileRecharge'), icon: <Smartphone className="w-4 h-4" /> },
    { id: 'internet-bundle', label: t(language, 'svcInternetBundle'), icon: <Wifi className="w-4 h-4" /> },
    { id: 'ticket-booking', label: t(language, 'svcTicketBooking'), icon: <Plane className="w-4 h-4" /> },
    { id: 'zakat-sadqa', label: t(language, 'svcZakat'), icon: <HeartHandshake className="w-4 h-4" /> },
  ];

  const handleFetchBill = (e: React.FormEvent) => {
    e.preventDefault();
    if (consumerNo.trim().length < 6) {
      setError('Enter a valid consumer / reference number (min 6 digits).');
      return;
    }
    setError('');
    setFetching(true);
    setFetchedBill(null);
    setTimeout(() => {
      const seed = consumerNo
        .split('')
        .reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
      const baseAmount =
        billCategory === 'school-fee'
          ? 14500 + (seed % 40) * 150
          : billCategory === 'electricity'
          ? 4200 + (seed % 50) * 120
          : billCategory === 'gas'
          ? 1650 + (seed % 30) * 90
          : 1200 + (seed % 25) * 80;

      setFetchedBill({
        consumerName: 'Hamza Tariq Qureshi',
        dueDate: '20 Dec 2026',
        month: 'December 2026',
        amount: baseAmount,
      });
      setFetching(false);
    }, 650);
  };

  const handlePayFetchedBill = () => {
    if (!fetchedBill) return;
    if (fetchedBill.amount > balance) {
      setError(t(language, 'insufficientFunds'));
      return;
    }
    setError('');
    onRequestServicePin({
      title: `${biller} Payment`,
      titleUr: `${biller} بل ادائیگی`,
      counterparty: biller,
      accountOrNumber: consumerNo.trim(),
      category: 'bills',
      amount: fetchedBill.amount,
      purpose: `${billCategory.toUpperCase()} Bill (${fetchedBill.month})`,
      method: 'Bill Payment',
    });
  };

  const handleMobileRecharge = (e: React.FormEvent) => {
    e.preventDefault();
    const amt = parseFloat(rechargeAmount);
    if (rechargeNumber.replace(/\D/g, '').length < 10) {
      setError('Enter a valid 11-digit mobile number.');
      return;
    }
    if (isNaN(amt) || amt < 50) {
      setError('Minimum mobile recharge is Rs. 50.');
      return;
    }
    if (amt > balance) {
      setError(t(language, 'insufficientFunds'));
      return;
    }
    setError('');
    onRequestServicePin({
      title: `${network} Mobile Recharge`,
      titleUr: `${network} موبائل لوڈ`,
      counterparty: network,
      accountOrNumber: rechargeNumber,
      category: 'recharge',
      amount: amt,
      purpose: 'Mobile Top-up',
      method: 'Mobile Load',
    });
  };

  const handleBuyBundle = (e: React.FormEvent) => {
    e.preventDefault();
    const bundle = INTERNET_BUNDLES.find((b) => b.id === bundleId) || INTERNET_BUNDLES[0];
    if (bundle.price > balance) {
      setError(t(language, 'insufficientFunds'));
      return;
    }
    setError('');
    onRequestServicePin({
      title: `${bundle.network} ${bundle.name}`,
      titleUr: `${bundle.network} انٹرنیٹ بنڈل`,
      counterparty: bundle.network,
      accountOrNumber: bundleMobile,
      category: 'recharge',
      amount: bundle.price,
      purpose: `Internet Bundle (${bundle.validity})`,
      method: 'Data Bundle',
    });
  };

  const handleBookTicket = (e: React.FormEvent) => {
    e.preventDefault();
    const ticket = TICKET_OPTIONS.find((tk) => tk.id === ticketId) || TICKET_OPTIONS[0];
    const total = ticket.price * seats;
    if (total > balance) {
      setError(t(language, 'insufficientFunds'));
      return;
    }
    setError('');
    onRequestServicePin({
      title: `${ticket.operator} (${ticket.route})`,
      titleUr: `${ticket.operator} ٹکٹ بکنگ`,
      counterparty: ticket.operator,
      accountOrNumber: `${passengerName} · ${seats} Seat(s)`,
      category: 'ticket',
      amount: total,
      purpose: `${ticket.type} Ticket · ${ticket.time}`,
      method: 'Ticket Booking',
    });
  };

  const handleZakatDonate = (e: React.FormEvent) => {
    e.preventDefault();
    const charity = ZAKAT_CHARITIES.find((c) => c.id === charityId) || ZAKAT_CHARITIES[0];
    const amt = parseFloat(zakatAmount);
    if (isNaN(amt) || amt < 50) {
      setError('Minimum Zakat / Sadqa amount is Rs. 50.');
      return;
    }
    if (amt > balance) {
      setError(t(language, 'insufficientFunds'));
      return;
    }
    setError('');
    onRequestServicePin({
      title: `${charity.name} (Zakat & Sadqa)`,
      titleUr: `${charity.name} (زکوٰۃ و صدقہ)`,
      counterparty: charity.name,
      accountOrNumber: charity.id.toUpperCase(),
      category: 'zakat',
      amount: amt,
      purpose: 'Zakat & Sadqa',
      method: 'Charity Transfer',
    });
  };

  const isUtilityMode =
    activeMode === 'bills-hub' ||
    activeMode === 'electricity' ||
    activeMode === 'gas' ||
    activeMode === 'water' ||
    activeMode === 'ptcl' ||
    activeMode === 'school-fee';

  return (
    <div className="max-w-3xl mx-auto space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="font-display font-bold text-2xl text-[#0E241C]">
          {t(language, 'billsTitle')}
        </h1>
        <span className="text-xs font-mono font-semibold text-[#0B3D2E] tabular-nums">
          Balance: {formatPKR(balance)}
        </span>
      </div>

      {/* Horizontal / Wrap Service Category Selector */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {serviceCategories.map((cat) => {
          const active =
            activeMode === cat.id || (activeMode === 'bills-hub' && cat.id === 'electricity');
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => {
                setActiveMode(cat.id);
                setError('');
              }}
              className={`min-h-[44px] px-3.5 py-2 rounded-xl border text-xs font-semibold flex items-center gap-2 shrink-0 whitespace-nowrap transition-colors ${
                active
                  ? 'bg-[#0B3D2E] text-white border-[#0B3D2E]'
                  : 'bg-white text-[#3C5249] border-[#DCE5E1] hover:border-[#0B3D2E]'
              }`}
            >
              {cat.icon}
              <span>{cat.label}</span>
            </button>
          );
        })}
      </div>

      <div className="bg-white rounded-3xl border border-[#E2EAE6] p-5 sm:p-6">
        {isUtilityMode && (
          <div className="space-y-5">
            <form onSubmit={handleFetchBill} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#3C5249] mb-1">
                    {t(language, 'selectBillType')}
                  </label>
                  <select
                    value={biller}
                    onChange={(e) => {
                      setBiller(e.target.value);
                      setFetchedBill(null);
                    }}
                    className="w-full h-11 px-3 rounded-xl border border-[#D4DFDA] bg-[#F9FBFA] text-sm"
                  >
                    {BILLERS[billCategory].map((b) => (
                      <option key={b} value={b}>
                        {b}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#3C5249] mb-1">
                    {t(language, 'consumerNumber')}
                  </label>
                  <input
                    type="text"
                    value={consumerNo}
                    onChange={(e) => setConsumerNo(e.target.value)}
                    placeholder="14112209481203"
                    className="w-full h-11 px-3.5 rounded-xl border border-[#D4DFDA] bg-[#F9FBFA] font-mono text-sm"
                  />
                </div>
              </div>

              {error && <p className="text-xs font-medium text-red-600">{error}</p>}

              <button
                type="submit"
                disabled={fetching}
                className="w-full sm:w-auto min-h-[46px] px-6 rounded-xl bg-[#0B3D2E] hover:bg-[#072A1F] text-white font-semibold text-sm flex items-center justify-center gap-2 transition-colors"
              >
                <Search className="w-4 h-4 text-[#C9A227]" />
                <span>{fetching ? t(language, 'fetchingBill') : t(language, 'fetchBill')}</span>
              </button>
            </form>

            {fetchedBill && (
              <div className="mt-4 pt-5 border-t border-[#EEF2F0] space-y-4">
                <div className="rounded-2xl bg-[#F6F8F7] border border-[#DCE5E1] p-4 space-y-2.5 text-sm">
                  <div className="flex items-center justify-between">
                    <span className="font-display font-bold text-[#0E241C]">
                      {t(language, 'billDetails')} · {biller}
                    </span>
                    <span className="text-xs font-semibold text-amber-700">Unpaid</span>
                  </div>
                  <div className="flex justify-between text-xs text-[#52665E]">
                    <span>Consumer Name</span>
                    <span className="font-semibold text-[#0E241C]">{fetchedBill.consumerName}</span>
                  </div>
                  <div className="flex justify-between text-xs text-[#52665E]">
                    <span>Billing Month · Due Date</span>
                    <span className="font-medium text-[#0E241C]">
                      {fetchedBill.month} · {fetchedBill.dueDate}
                    </span>
                  </div>
                  <div className="flex justify-between items-baseline pt-2 border-t border-[#E2EAE6]">
                    <span className="text-xs font-semibold text-[#3C5249]">Payable Amount</span>
                    <span className="font-mono font-bold text-xl text-[#0B3D2E] tabular-nums">
                      {formatPKR(fetchedBill.amount)}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handlePayFetchedBill}
                  className="w-full h-12 rounded-xl bg-[#C9A227] hover:bg-[#D8B238] text-[#0B3D2E] font-bold text-sm transition-colors"
                >
                  {t(language, 'payBillNow')}
                </button>
              </div>
            )}
          </div>
        )}

        {activeMode === 'mobile-recharge' && (
          <form onSubmit={handleMobileRecharge} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[#3C5249] mb-2">
                {t(language, 'selectNetwork')}
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {TELECOM_NETWORKS.map((net) => (
                  <button
                    key={net.id}
                    type="button"
                    onClick={() => setNetwork(net.name)}
                    className={`min-h-[46px] px-3 rounded-xl border text-xs font-bold transition-all ${
                      network === net.name
                        ? 'border-[#0B3D2E] bg-[#0B3D2E] text-white'
                        : 'border-[#DCE5E1] bg-[#F9FBFA] text-[#0E241C]'
                    }`}
                  >
                    {net.name}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#3C5249] mb-1">
                  Mobile Number
                </label>
                <input
                  type="tel"
                  value={rechargeNumber}
                  onChange={(e) => setRechargeNumber(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-xl border border-[#D4DFDA] bg-[#F9FBFA] font-mono text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#3C5249] mb-1">
                  {t(language, 'enterAmount')}
                </label>
                <input
                  type="number"
                  value={rechargeAmount}
                  onChange={(e) => setRechargeAmount(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-xl border border-[#D4DFDA] bg-[#F9FBFA] font-mono text-base font-bold"
                />
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              {[100, 300, 500, 1000].map((amt) => (
                <button
                  key={amt}
                  type="button"
                  onClick={() => setRechargeAmount(String(amt))}
                  className="min-h-[38px] px-3 rounded-lg border border-[#DCE5E1] bg-[#F6F8F7] font-mono text-xs font-semibold text-[#0B3D2E] hover:border-[#0B3D2E]"
                >
                  {formatPKR(amt, false)}
                </button>
              ))}
            </div>

            {error && <p className="text-xs font-medium text-red-600">{error}</p>}

            <button
              type="submit"
              className="w-full h-12 rounded-xl bg-[#0B3D2E] hover:bg-[#072A1F] text-white font-semibold text-sm"
            >
              {t(language, 'rechargeNow')}
            </button>
          </form>
        )}

        {activeMode === 'internet-bundle' && (
          <form onSubmit={handleBuyBundle} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[#3C5249] mb-1">
                Target Mobile Number
              </label>
              <input
                type="tel"
                value={bundleMobile}
                onChange={(e) => setBundleMobile(e.target.value)}
                className="w-full h-11 px-3.5 rounded-xl border border-[#D4DFDA] bg-[#F9FBFA] font-mono text-sm"
              />
            </div>

            <div className="space-y-2.5">
              <label className="block text-xs font-semibold text-[#3C5249]">
                {t(language, 'selectBundle')}
              </label>
              {INTERNET_BUNDLES.map((b) => (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => setBundleId(b.id)}
                  className={`w-full p-4 rounded-2xl border text-left flex items-center justify-between gap-3 transition-all ${
                    bundleId === b.id
                      ? 'border-[#0B3D2E] bg-[#0B3D2E]/5'
                      : 'border-[#E2EAE6] hover:border-[#0B3D2E]/40'
                  }`}
                >
                  <div>
                    <p className="font-semibold text-sm text-[#0E241C]">{b.name}</p>
                    <p className="text-xs text-[#5D726A] mt-0.5">
                      {b.network} · {b.validity}
                    </p>
                  </div>
                  <span className="font-mono font-bold text-sm text-[#0B3D2E] tabular-nums whitespace-nowrap">
                    {formatPKR(b.price, false)}
                  </span>
                </button>
              ))}
            </div>

            {error && <p className="text-xs font-medium text-red-600">{error}</p>}

            <button
              type="submit"
              className="w-full h-12 rounded-xl bg-[#0B3D2E] hover:bg-[#072A1F] text-white font-semibold text-sm"
            >
              Activate Bundle
            </button>
          </form>
        )}

        {activeMode === 'ticket-booking' && (
          <form onSubmit={handleBookTicket} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-[#3C5249] mb-1">
                  Passenger Full Name
                </label>
                <input
                  type="text"
                  value={passengerName}
                  onChange={(e) => setPassengerName(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-xl border border-[#D4DFDA] bg-[#F9FBFA] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#3C5249] mb-1">Seats</label>
                <select
                  value={seats}
                  onChange={(e) => setSeats(Number(e.target.value))}
                  className="w-full h-11 px-3 rounded-xl border border-[#D4DFDA] bg-[#F9FBFA] text-sm font-mono"
                >
                  {[1, 2, 3, 4].map((s) => (
                    <option key={s} value={s}>
                      {s} Seat{s > 1 ? 's' : ''}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="space-y-2.5">
              {TICKET_OPTIONS.map((tk) => (
                <button
                  key={tk.id}
                  type="button"
                  onClick={() => setTicketId(tk.id)}
                  className={`w-full p-4 rounded-2xl border text-left flex items-center justify-between gap-3 transition-all ${
                    ticketId === tk.id
                      ? 'border-[#0B3D2E] bg-[#0B3D2E]/5'
                      : 'border-[#E2EAE6] hover:border-[#0B3D2E]/40'
                  }`}
                >
                  <div>
                    <p className="font-semibold text-sm text-[#0E241C]">{tk.route}</p>
                    <p className="text-xs text-[#5D726A] mt-0.5">
                      {tk.type} · {tk.operator} · {tk.time}
                    </p>
                  </div>
                  <span className="font-mono font-bold text-sm text-[#0B3D2E] tabular-nums whitespace-nowrap">
                    {formatPKR(tk.price * seats, false)}
                  </span>
                </button>
              ))}
            </div>

            {error && <p className="text-xs font-medium text-red-600">{error}</p>}

            <button
              type="submit"
              className="w-full h-12 rounded-xl bg-[#0B3D2E] hover:bg-[#072A1F] text-white font-semibold text-sm"
            >
              {t(language, 'bookTicket')}
            </button>
          </form>
        )}

        {activeMode === 'zakat-sadqa' && (
          <form onSubmit={handleZakatDonate} className="space-y-4">
            <div className="space-y-2.5">
              {ZAKAT_CHARITIES.map((ch) => (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => {
                    setCharityId(ch.id);
                    setZakatAmount(String(ch.suggested));
                  }}
                  className={`w-full p-4 rounded-2xl border text-left flex items-center justify-between gap-3 transition-all ${
                    charityId === ch.id
                      ? 'border-[#C9A227] bg-[#FBF6E6]/60'
                      : 'border-[#E2EAE6] hover:border-[#C9A227]'
                  }`}
                >
                  <div>
                    <p className="font-semibold text-sm text-[#0E241C]">{ch.name}</p>
                    <p className="text-xs text-[#5D726A] mt-0.5">{ch.desc}</p>
                  </div>
                  <span className="font-mono text-xs font-semibold text-[#8C6E12] whitespace-nowrap">
                    Verified
                  </span>
                </button>
              ))}
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#3C5249] mb-1">
                {t(language, 'enterAmount')}
              </label>
              <input
                type="number"
                value={zakatAmount}
                onChange={(e) => setZakatAmount(e.target.value)}
                className="w-full h-12 px-4 rounded-xl border border-[#D4DFDA] bg-[#F9FBFA] font-mono text-xl font-bold text-[#0B3D2E]"
              />
            </div>

            {error && <p className="text-xs font-medium text-red-600">{error}</p>}

            <button
              type="submit"
              className="w-full h-12 rounded-xl bg-[#0B3D2E] hover:bg-[#072A1F] text-white font-semibold text-sm flex items-center justify-center gap-2"
            >
              <HeartHandshake className="w-4 h-4 text-[#C9A227]" />
              <span>{t(language, 'donateNow')}</span>
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
