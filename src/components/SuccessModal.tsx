import React from 'react';
import { CheckCircle2, Download, X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Language, Transaction } from '../types/wallet';
import { t } from '../data/i18n';
import { downloadTransactionReceipt, formatPKR, formatTxDate } from '../utils/formatters';
import { AlQamarLogo } from './AlQamarLogo';

interface SuccessModalProps {
  transaction: Transaction | null;
  userName: string;
  language: Language;
  onClose: () => void;
}

export const SuccessModal: React.FC<SuccessModalProps> = ({
  transaction,
  userName,
  language,
  onClose,
}) => {
  return (
    <AnimatePresence>
      {transaction && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-xs p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.94 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="w-full max-w-md bg-white rounded-3xl shadow-2xl overflow-hidden border border-[#DCE5E1]"
          >
            {/* Emerald Crescent Header */}
            <div className="bg-[#0B3D2E] islamic-lattice px-6 pt-5 pb-6 text-white relative">
              <button
                type="button"
                onClick={onClose}
                aria-label="Close receipt"
                className="absolute top-3 right-3 min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-white/80 hover:text-white hover:bg-white/10 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
              <div className="flex flex-col items-center text-center">
                <AlQamarLogo size="sm" showText={true} darkSurface={true} />
                <div className="mt-4 w-14 h-14 rounded-full bg-[#C9A227] text-[#0B3D2E] flex items-center justify-center shadow-lg">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <h3 className="font-display font-bold text-xl mt-3">
                  {t(language, 'txSuccess')}
                </h3>
                <p className="font-mono text-3xl font-bold text-[#FBF6E6] mt-1 tabular-nums">
                  {formatPKR(transaction.amount)}
                </p>
              </div>
            </div>

            {/* Details */}
            <div className="p-6 space-y-3 text-sm">
              <div className="flex items-center justify-between py-1.5 border-b border-[#EEF2F0]">
                <span className="text-[#5D726A]">{t(language, 'txId')}</span>
                <span className="font-mono font-semibold text-[#0E241C]">{transaction.txRef}</span>
              </div>
              <div className="flex items-center justify-between py-1.5 border-b border-[#EEF2F0]">
                <span className="text-[#5D726A]">Description</span>
                <span className="font-medium text-[#0E241C] text-right max-w-[60%] truncate">
                  {language === 'ur' ? transaction.titleUr : transaction.title}
                </span>
              </div>
              <div className="flex items-center justify-between py-1.5 border-b border-[#EEF2F0]">
                <span className="text-[#5D726A]">Account / Number</span>
                <span className="font-mono text-xs font-medium text-[#0E241C]">
                  {transaction.accountOrNumber}
                </span>
              </div>
              <div className="flex items-center justify-between py-1.5 border-b border-[#EEF2F0]">
                <span className="text-[#5D726A]">{t(language, 'transferFee')}</span>
                <span className="font-mono font-medium text-[#0B3D2E]">
                  {transaction.fee === 0 ? t(language, 'freeBadge') : formatPKR(transaction.fee)}
                </span>
              </div>
              <div className="flex items-center justify-between py-1.5">
                <span className="text-[#5D726A]">Date & Time</span>
                <span className="text-xs text-[#52665E] tabular-nums">
                  {formatTxDate(transaction.dateISO)}
                </span>
              </div>

              <div className="pt-3 grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => downloadTransactionReceipt(transaction, userName)}
                  className="min-h-[46px] px-4 py-2.5 rounded-xl border border-[#0B3D2E] text-[#0B3D2E] hover:bg-[#0B3D2E]/5 font-semibold text-sm flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
                >
                  <Download className="w-4 h-4" />
                  <span>{t(language, 'downloadReceipt')}</span>
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="min-h-[46px] px-4 py-2.5 rounded-xl bg-[#0B3D2E] hover:bg-[#072A1F] text-white font-semibold text-sm flex items-center justify-center transition-colors whitespace-nowrap"
                >
                  {t(language, 'done')}
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
