import React, { useEffect, useState } from 'react';
import { Fingerprint, Lock, ShieldCheck, X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Language } from '../types/wallet';
import { t } from '../data/i18n';
import { formatPKR } from '../utils/formatters';

interface PinModalProps {
  isOpen: boolean;
  expectedPin: string;
  amount?: number;
  summaryLabel?: string;
  language: Language;
  onSuccess: () => void;
  onClose: () => void;
}

export const PinModal: React.FC<PinModalProps> = ({
  isOpen,
  expectedPin,
  amount,
  summaryLabel,
  language,
  onSuccess,
  onClose,
}) => {
  const [digits, setDigits] = useState<string>('');
  const [error, setError] = useState<string>('');
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setDigits('');
      setError('');
      setProcessing(false);
    }
  }, [isOpen]);

  const handleDigit = (d: string) => {
    if (processing || digits.length >= 4) return;
    const next = digits + d;
    setDigits(next);
    setError('');

    if (next.length === 4) {
      if (next === expectedPin) {
        setProcessing(true);
        setTimeout(() => {
          setProcessing(false);
          onSuccess();
        }, 750);
      } else {
        setTimeout(() => {
          setError(t(language, 'pinIncorrect'));
          setDigits('');
        }, 180);
      }
    }
  };

  const handleBackspace = () => {
    if (processing) return;
    setDigits((prev) => prev.slice(0, -1));
    setError('');
  };

  const handleBiometric = () => {
    if (processing) return;
    setDigits('••••');
    setProcessing(true);
    setTimeout(() => {
      setProcessing(false);
      onSuccess();
    }, 650);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/55 backdrop-blur-xs p-0 sm:p-4">
          <motion.div
            initial={{ opacity: 0, y: 36 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 36 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="w-full max-w-md bg-white rounded-t-3xl sm:rounded-3xl shadow-2xl overflow-hidden border border-[#E5EBE8]"
          >
            {/* Drag Handle on mobile */}
            <div className="sm:hidden w-10 h-1.5 bg-[#D3DDD9] rounded-full mx-auto mt-3" />

            <div className="flex items-center justify-between px-6 pt-4 pb-3 border-b border-[#EEF2F0]">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-[#0B3D2E]/10 text-[#0B3D2E] flex items-center justify-center">
                  <Lock className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-display font-bold text-base text-[#0E241C]">
                    {t(language, 'enterPinModal')}
                  </h3>
                  <p className="text-xs text-[#5D726A]">{t(language, 'enterPinPrompt')}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                disabled={processing}
                aria-label="Close"
                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-[#5D726A] hover:bg-[#F3F6F5] transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {processing ? (
              <div className="py-14 px-6 flex flex-col items-center justify-center text-center">
                <div className="w-14 h-14 rounded-full border-4 border-[#0B3D2E]/15 border-t-[#C9A227] animate-spin mb-4" />
                <p className="font-display font-semibold text-base text-[#0B3D2E]">
                  {t(language, 'processingTx')}
                </p>
                <p className="text-xs text-[#5D726A] mt-1">AlQamar Cash Secure Gateway</p>
              </div>
            ) : (
              <div className="p-6">
                {(amount !== undefined || summaryLabel) && (
                  <div className="mb-5 px-4 py-3 rounded-2xl bg-[#F6F8F7] border border-[#E5EBE8] flex items-center justify-between">
                    <span className="text-xs font-medium text-[#52665E] truncate max-w-[55%]">
                      {summaryLabel}
                    </span>
                    {amount !== undefined && (
                      <span className="font-mono font-bold text-base text-[#0B3D2E] tabular-nums">
                        {formatPKR(amount)}
                      </span>
                    )}
                  </div>
                )}

                {/* 4-dot PIN indicator */}
                <div className={`flex items-center justify-center gap-4 my-4 ${error ? 'animate-shake' : ''}`}>
                  {[0, 1, 2, 3].map((idx) => {
                    const filled = idx < digits.length;
                    return (
                      <div
                        key={idx}
                        className={`w-4 h-4 rounded-full transition-all duration-150 ${
                          filled
                            ? 'bg-[#0B3D2E] ring-4 ring-[#C9A227]/30 scale-110'
                            : 'bg-[#E2E8E5] border border-[#C6D2CD]'
                        }`}
                      />
                    );
                  })}
                </div>

                {error ? (
                  <p className="text-center text-xs font-medium text-red-600 mb-3">{error}</p>
                ) : (
                  <p className="text-center text-xs text-[#6A7D76] mb-3 flex items-center justify-center gap-1.5">
                    <ShieldCheck className="w-3.5 h-3.5 text-[#0B3D2E]" />
                    <span>Demo PIN: {expectedPin}</span>
                  </p>
                )}

                {/* Numeric Keypad */}
                <div className="grid grid-cols-3 gap-2.5 max-w-[290px] mx-auto mt-2">
                  {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((num) => (
                    <button
                      key={num}
                      type="button"
                      onClick={() => handleDigit(num)}
                      className="h-12 rounded-2xl bg-[#F6F8F7] hover:bg-[#EAF0ED] active:scale-95 font-mono text-lg font-semibold text-[#0E241C] transition-all"
                    >
                      {num}
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={handleBiometric}
                    title={t(language, 'useBiometric')}
                    className="h-12 rounded-2xl bg-[#FBF6E6] hover:bg-[#F5E9C4] active:scale-95 text-[#8C6E12] flex items-center justify-center transition-all"
                  >
                    <Fingerprint className="w-6 h-6" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDigit('0')}
                    className="h-12 rounded-2xl bg-[#F6F8F7] hover:bg-[#EAF0ED] active:scale-95 font-mono text-lg font-semibold text-[#0E241C] transition-all"
                  >
                    0
                  </button>
                  <button
                    type="button"
                    onClick={handleBackspace}
                    className="h-12 rounded-2xl bg-[#F6F8F7] hover:bg-[#EAF0ED] active:scale-95 text-sm font-semibold text-[#52665E] transition-all"
                  >
                    ⌫
                  </button>
                </div>
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
