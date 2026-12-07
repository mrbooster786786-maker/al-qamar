import React, { useState } from 'react';
import {
  Check,
  ChevronRight,
  Globe,
  HelpCircle,
  KeyRound,
  LogOut,
  RotateCcw,
  Shield,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { Language, SupportTicket, WalletUser } from '../types/wallet';
import { t } from '../data/i18n';
import { formatPKR } from '../utils/formatters';

interface ProfileScreenProps {
  user: WalletUser;
  language: Language;
  supportTickets: SupportTicket[];
  onToggleLanguage: () => void;
  onChangePin: (newPin: string) => void;
  onUpdateLimits: (dailyLimit: number, monthlyLimit: number) => void;
  onSubmitTicket: (subject: string, message: string) => void;
  onOpenAdminPanel: () => void;
  onResetDemo: () => void;
  onLogout: () => void;
}

type ActiveSheet = null | 'pin' | 'limit' | 'help';

export const ProfileScreen: React.FC<ProfileScreenProps> = ({
  user,
  language,
  supportTickets,
  onToggleLanguage,
  onChangePin,
  onUpdateLimits,
  onSubmitTicket,
  onOpenAdminPanel,
  onResetDemo,
  onLogout,
}) => {
  const [sheet, setSheet] = useState<ActiveSheet>(null);

  // Change PIN form
  const [currentPin, setCurrentPin] = useState('');
  const [newPin, setNewPin] = useState('');
  const [confirmNewPin, setConfirmNewPin] = useState('');
  const [pinMsg, setPinMsg] = useState('');

  // Limit form
  const [selectedDaily, setSelectedDaily] = useState(user.dailyLimit);

  // Help form
  const [helpSubject, setHelpSubject] = useState('');
  const [helpMessage, setHelpMessage] = useState('');
  const [helpDone, setHelpDone] = useState(false);

  const handleSavePin = (e: React.FormEvent) => {
    e.preventDefault();
    if (currentPin !== user.pin) {
      setPinMsg('Current PIN is incorrect.');
      return;
    }
    if (!/^\d{4}$/.test(newPin)) {
      setPinMsg('New PIN must be exactly 4 digits.');
      return;
    }
    if (newPin !== confirmNewPin) {
      setPinMsg('New PINs do not match.');
      return;
    }
    onChangePin(newPin);
    setCurrentPin('');
    setNewPin('');
    setConfirmNewPin('');
    setPinMsg('Security PIN updated successfully!');
    setTimeout(() => {
      setPinMsg('');
      setSheet(null);
    }, 1000);
  };

  const handleSaveLimit = () => {
    onUpdateLimits(selectedDaily, selectedDaily * 5);
    setSheet(null);
  };

  const handleSendHelp = (e: React.FormEvent) => {
    e.preventDefault();
    if (!helpSubject.trim() || !helpMessage.trim()) return;
    onSubmitTicket(helpSubject.trim(), helpMessage.trim());
    setHelpSubject('');
    setHelpMessage('');
    setHelpDone(true);
    setTimeout(() => setHelpDone(false), 2000);
  };

  return (
    <div className="max-w-2xl mx-auto space-y-5">
      <h1 className="font-display font-bold text-2xl text-[#0E241C]">
        {t(language, 'profileTitle')}
      </h1>

      {/* Profile Identity Card */}
      <div className="bg-[#0B3D2E] islamic-lattice text-white rounded-3xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-full bg-[#C9A227] text-[#0B3D2E] font-display font-extrabold text-xl flex items-center justify-center shrink-0">
            {user.avatarInitials}
          </div>
          <div>
            <h2 className="font-display font-bold text-xl">{user.name}</h2>
            <p className="font-urdu text-sm text-[#E2C04D]">{user.nameUr}</p>
            <p className="text-xs text-white/75 mt-1 font-mono">
              {user.mobile} · {user.tier}
            </p>
          </div>
        </div>
      </div>

      {/* Account Details Table */}
      <div className="bg-white rounded-3xl border border-[#E2EAE6] p-5 sm:p-6 space-y-3 text-sm">
        <h3 className="font-display font-bold text-base text-[#0E241C] mb-2">
          {t(language, 'accountInfo')}
        </h3>
        <div className="flex justify-between py-2 border-b border-[#EEF2F0]">
          <span className="text-[#5D726A]">CNIC Number</span>
          <span className="font-mono font-medium text-[#0E241C]">{user.cnic}</span>
        </div>
        <div className="flex justify-between py-2 border-b border-[#EEF2F0]">
          <span className="text-[#5D726A]">Mobile Number</span>
          <span className="font-mono font-medium text-[#0E241C]">{user.mobile}</span>
        </div>
        <div className="flex justify-between py-2 border-b border-[#EEF2F0]">
          <span className="text-[#5D726A]">Email Address</span>
          <span className="font-medium text-[#0E241C] truncate max-w-[60%]">{user.email}</span>
        </div>
        <div className="flex justify-between py-2">
          <span className="text-[#5D726A]">Daily Limit</span>
          <span className="font-mono font-semibold text-[#0B3D2E] tabular-nums">
            {formatPKR(user.dailyLimit, false)}
          </span>
        </div>
      </div>

      {/* Interactive Settings List */}
      <div className="bg-white rounded-3xl border border-[#E2EAE6] divide-y divide-[#EEF2F0] overflow-hidden">
        <button
          type="button"
          onClick={() => setSheet('pin')}
          className="w-full min-h-[60px] px-5 flex items-center justify-between hover:bg-[#F6F8F7] transition-colors text-left"
        >
          <div className="flex items-center gap-3">
            <KeyRound className="w-5 h-5 text-[#0B3D2E]" />
            <span className="text-sm font-semibold text-[#0E241C]">{t(language, 'changePin')}</span>
          </div>
          <ChevronRight className="w-4 h-4 text-[#6A7D76]" />
        </button>

        <button
          type="button"
          onClick={onToggleLanguage}
          className="w-full min-h-[60px] px-5 flex items-center justify-between hover:bg-[#F6F8F7] transition-colors text-left"
        >
          <div className="flex items-center gap-3">
            <Globe className="w-5 h-5 text-[#0B3D2E]" />
            <span className="text-sm font-semibold text-[#0E241C]">
              {t(language, 'changeLanguage')}
            </span>
          </div>
          <span className="text-xs font-bold text-[#0B3D2E]">
            {language === 'en' ? 'English → اردو' : 'اردو → English'}
          </span>
        </button>

        <button
          type="button"
          onClick={() => {
            setSelectedDaily(user.dailyLimit);
            setSheet('limit');
          }}
          className="w-full min-h-[60px] px-5 flex items-center justify-between hover:bg-[#F6F8F7] transition-colors text-left"
        >
          <div className="flex items-center gap-3">
            <SlidersHorizontal className="w-5 h-5 text-[#0B3D2E]" />
            <span className="text-sm font-semibold text-[#0E241C]">{t(language, 'txLimit')}</span>
          </div>
          <span className="font-mono text-xs font-semibold text-[#5D726A] tabular-nums">
            {formatPKR(user.dailyLimit, false)}/day
          </span>
        </button>

        <button
          type="button"
          onClick={() => setSheet('help')}
          className="w-full min-h-[60px] px-5 flex items-center justify-between hover:bg-[#F6F8F7] transition-colors text-left"
        >
          <div className="flex items-center gap-3">
            <HelpCircle className="w-5 h-5 text-[#0B3D2E]" />
            <span className="text-sm font-semibold text-[#0E241C]">{t(language, 'helpCenter')}</span>
          </div>
          <ChevronRight className="w-4 h-4 text-[#6A7D76]" />
        </button>

        <button
          type="button"
          onClick={onOpenAdminPanel}
          className="w-full min-h-[60px] px-5 flex items-center justify-between hover:bg-[#FBF6E6]/60 transition-colors text-left"
        >
          <div className="flex items-center gap-3">
            <Shield className="w-5 h-5 text-[#C9A227]" />
            <span className="text-sm font-semibold text-[#0E241C]">{t(language, 'adminPanel')}</span>
          </div>
          <ChevronRight className="w-4 h-4 text-[#8C6E12]" />
        </button>

        <button
          type="button"
          onClick={onResetDemo}
          className="w-full min-h-[60px] px-5 flex items-center justify-between hover:bg-[#F6F8F7] transition-colors text-left"
        >
          <div className="flex items-center gap-3">
            <RotateCcw className="w-5 h-5 text-[#5D726A]" />
            <span className="text-sm font-semibold text-[#3C5249]">{t(language, 'resetDemo')}</span>
          </div>
          <ChevronRight className="w-4 h-4 text-[#6A7D76]" />
        </button>

        <button
          type="button"
          onClick={onLogout}
          className="w-full min-h-[60px] px-5 flex items-center justify-between hover:bg-red-50 transition-colors text-left text-red-700"
        >
          <div className="flex items-center gap-3">
            <LogOut className="w-5 h-5" />
            <span className="text-sm font-semibold">{t(language, 'logout')}</span>
          </div>
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      {/* Settings Modals */}
      <AnimatePresence>
        {sheet && (
          <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-xs p-0 sm:p-4">
            <motion.div
              initial={{ opacity: 0, y: 28 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 28 }}
              className="w-full max-w-md bg-white rounded-t-3xl sm:rounded-3xl p-6 shadow-2xl max-h-[85vh] overflow-y-auto"
            >
              <div className="flex items-center justify-between pb-3 border-b border-[#EEF2F0]">
                <h3 className="font-display font-bold text-lg text-[#0E241C]">
                  {sheet === 'pin'
                    ? t(language, 'changePin')
                    : sheet === 'limit'
                    ? t(language, 'txLimit')
                    : t(language, 'helpCenter')}
                </h3>
                <button
                  type="button"
                  onClick={() => setSheet(null)}
                  className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-[#5D726A] hover:bg-[#F3F6F5]"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {sheet === 'pin' && (
                <form onSubmit={handleSavePin} className="space-y-4 mt-4">
                  <div>
                    <label className="block text-xs font-semibold text-[#3C5249] mb-1">
                      Current 4-Digit PIN
                    </label>
                    <input
                      type="password"
                      maxLength={4}
                      inputMode="numeric"
                      value={currentPin}
                      onChange={(e) => setCurrentPin(e.target.value.replace(/\D/g, ''))}
                      className="w-full h-11 px-3.5 rounded-xl border border-[#D4DFDA] font-mono text-lg tracking-widest"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#3C5249] mb-1">
                      New 4-Digit PIN
                    </label>
                    <input
                      type="password"
                      maxLength={4}
                      inputMode="numeric"
                      value={newPin}
                      onChange={(e) => setNewPin(e.target.value.replace(/\D/g, ''))}
                      className="w-full h-11 px-3.5 rounded-xl border border-[#D4DFDA] font-mono text-lg tracking-widest"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#3C5249] mb-1">
                      Confirm New PIN
                    </label>
                    <input
                      type="password"
                      maxLength={4}
                      inputMode="numeric"
                      value={confirmNewPin}
                      onChange={(e) => setConfirmNewPin(e.target.value.replace(/\D/g, ''))}
                      className="w-full h-11 px-3.5 rounded-xl border border-[#D4DFDA] font-mono text-lg tracking-widest"
                    />
                  </div>
                  {pinMsg && (
                    <p
                      className={`text-xs font-semibold ${
                        pinMsg.includes('updated') ? 'text-[#0B3D2E]' : 'text-red-600'
                      }`}
                    >
                      {pinMsg}
                    </p>
                  )}
                  <button
                    type="submit"
                    className="w-full h-12 rounded-xl bg-[#0B3D2E] text-white font-semibold text-sm"
                  >
                    Update Security PIN
                  </button>
                </form>
              )}

              {sheet === 'limit' && (
                <div className="space-y-4 mt-4">
                  <p className="text-xs text-[#5D726A]">
                    Select your daily outgoing transfer and bill payment limit.
                  </p>
                  {[50000, 100000, 200000, 500000].map((lim) => (
                    <button
                      key={lim}
                      type="button"
                      onClick={() => setSelectedDaily(lim)}
                      className={`w-full p-3.5 rounded-2xl border flex items-center justify-between ${
                        selectedDaily === lim
                          ? 'border-[#0B3D2E] bg-[#0B3D2E]/5'
                          : 'border-[#DCE5E1]'
                      }`}
                    >
                      <div className="text-left">
                        <p className="font-mono font-bold text-sm text-[#0E241C] tabular-nums">
                          {formatPKR(lim, false)} / day
                        </p>
                        <p className="text-xs text-[#5D726A]">
                          Monthly cap: {formatPKR(lim * 5, false)}
                        </p>
                      </div>
                      {selectedDaily === lim && <Check className="w-5 h-5 text-[#0B3D2E]" />}
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={handleSaveLimit}
                    className="w-full h-12 rounded-xl bg-[#0B3D2E] text-white font-semibold text-sm"
                  >
                    Save Transaction Limit
                  </button>
                </div>
              )}

              {sheet === 'help' && (
                <div className="space-y-4 mt-4">
                  <div className="space-y-2.5 text-xs">
                    <div className="p-3 rounded-xl bg-[#F6F8F7]">
                      <p className="font-semibold text-[#0E241C]">How do free transfers work?</p>
                      <p className="text-[#52665E] mt-1">
                        Your first 3 outgoing transfers on AlQamar Cash have Rs. 0 fee.
                      </p>
                    </div>
                    <div className="p-3 rounded-xl bg-[#F6F8F7]">
                      <p className="font-semibold text-[#0E241C]">Need help with a pending bill?</p>
                      <p className="text-[#52665E] mt-1">
                        You can review or download receipts from the History tab at any time.
                      </p>
                    </div>
                  </div>

                  <form onSubmit={handleSendHelp} className="space-y-3 pt-2 border-t border-[#EEF2F0]">
                    <p className="text-xs font-semibold text-[#0E241C]">Contact Support</p>
                    <input
                      type="text"
                      value={helpSubject}
                      onChange={(e) => setHelpSubject(e.target.value)}
                      placeholder="Subject (e.g., Bill payment inquiry)"
                      className="w-full h-10 px-3 rounded-xl border border-[#D4DFDA] text-sm"
                    />
                    <textarea
                      rows={3}
                      value={helpMessage}
                      onChange={(e) => setHelpMessage(e.target.value)}
                      placeholder="Describe your question..."
                      className="w-full p-3 rounded-xl border border-[#D4DFDA] text-sm"
                    />
                    {helpDone && (
                      <p className="text-xs font-semibold text-[#0B3D2E]">
                        Support ticket submitted! Our team will respond shortly.
                      </p>
                    )}
                    <button
                      type="submit"
                      className="w-full h-11 rounded-xl bg-[#0B3D2E] text-white font-semibold text-sm"
                    >
                      Submit Support Request
                    </button>
                  </form>

                  {supportTickets.length > 0 && (
                    <div className="pt-2 border-t border-[#EEF2F0] space-y-1.5">
                      <p className="text-xs font-semibold text-[#5D726A]">Recent Tickets</p>
                      {supportTickets.map((tk) => (
                        <div key={tk.id} className="text-xs flex justify-between py-1">
                          <span className="font-medium text-[#0E241C] truncate">{tk.subject}</span>
                          <span className="text-[#0B3D2E] font-semibold">{tk.status}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
