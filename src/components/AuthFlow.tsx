import React, { useEffect, useState } from 'react';
import { ArrowRight, CheckCircle2, Fingerprint, Globe, Lock, ShieldCheck, Smartphone } from 'lucide-react';
import { motion } from 'motion/react';
import { AuthStage, Language } from '../types/wallet';
import { t } from '../data/i18n';
import { AlQamarLogo } from './AlQamarLogo';

interface AuthFlowProps {
  stage: Exclude<AuthStage, 'authenticated'>;
  savedMobile: string;
  savedPin: string;
  language: Language;
  onToggleLanguage: () => void;
  onStageChange: (next: AuthStage) => void;
  onSaveNewPin: (pin: string, mobile: string) => void;
}

export const AuthFlow: React.FC<AuthFlowProps> = ({
  stage,
  savedMobile,
  savedPin,
  language,
  onToggleLanguage,
  onStageChange,
  onSaveNewPin,
}) => {
  const [mobile, setMobile] = useState(savedMobile || '0300 4589120');
  const [otp, setOtp] = useState('');
  const [resendSeconds, setResendSeconds] = useState(30);
  const [pinStep, setPinStep] = useState<'create' | 'confirm'>('create');
  const [firstPin, setFirstPin] = useState('');
  const [pinInput, setPinInput] = useState('');
  const [error, setError] = useState('');
  const [biometricScanning, setBiometricScanning] = useState(false);

  // Auto-advance splash after 1.8s
  useEffect(() => {
    if (stage === 'splash') {
      const timer = setTimeout(() => {
        onStageChange(savedPin ? 'unlock-pin' : 'login');
      }, 1750);
      return () => clearTimeout(timer);
    }
  }, [stage, savedPin, onStageChange]);

  // OTP resend timer
  useEffect(() => {
    if (stage !== 'otp') return;
    if (resendSeconds <= 0) return;
    const interval = setInterval(() => setResendSeconds((s) => s - 1), 1000);
    return () => clearInterval(interval);
  }, [stage, resendSeconds]);

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = mobile.replace(/\D/g, '');
    if (cleaned.length < 10) {
      setError('Please enter a valid Pakistani mobile number (e.g. 0300 4589120)');
      return;
    }
    setError('');
    setOtp('');
    setResendSeconds(30);
    onStageChange('otp');
  };

  const handleBiometricLogin = () => {
    setBiometricScanning(true);
    setTimeout(() => {
      setBiometricScanning(false);
      onStageChange('authenticated');
    }, 700);
  };

  const handleOtpVerify = (e: React.FormEvent) => {
    e.preventDefault();
    if (otp.trim().length !== 4) {
      setError('Enter the 4-digit OTP code (Demo: 1234)');
      return;
    }
    setError('');
    setPinInput('');
    setPinStep('create');
    onStageChange('setup-pin');
  };

  const handlePinPad = (digit: string) => {
    if (pinInput.length >= 4) return;
    const next = pinInput + digit;
    setPinInput(next);
    setError('');

    if (next.length === 4) {
      if (stage === 'unlock-pin') {
        if (next === savedPin) {
          setTimeout(() => onStageChange('authenticated'), 180);
        } else {
          setTimeout(() => {
            setError(t(language, 'pinIncorrect'));
            setPinInput('');
          }, 180);
        }
      } else if (stage === 'setup-pin') {
        if (pinStep === 'create') {
          setTimeout(() => {
            setFirstPin(next);
            setPinInput('');
            setPinStep('confirm');
          }, 160);
        } else {
          if (next === firstPin) {
            onSaveNewPin(next, mobile);
            setTimeout(() => onStageChange('authenticated'), 220);
          } else {
            setTimeout(() => {
              setError(t(language, 'pinMismatch'));
              setPinInput('');
              setPinStep('create');
              setFirstPin('');
            }, 200);
          }
        }
      }
    }
  };

  if (stage === 'splash') {
    return (
      <div className="min-h-screen bg-[#0B3D2E] islamic-lattice text-white flex flex-col items-center justify-between px-6 py-12">
        <div />
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-col items-center text-center"
        >
          <AlQamarLogo size="lg" showText={false} darkSurface={true} />
          <h1 className="font-display font-extrabold text-3xl sm:text-4xl tracking-tight mt-6 text-white">
            AlQamar Cash
          </h1>
          <p className="font-urdu text-2xl font-semibold text-[#E2C04D] mt-1">القمر کیش</p>
          <div className="w-16 h-0.5 bg-[#C9A227]/60 my-4 rounded-full" />
          <p className="font-urdu text-lg text-[#FBF6E6]">{t('ur', 'tagline')}</p>
          <p className="text-xs text-white/70 mt-1">{t('en', 'taglineSub')}</p>
        </motion.div>

        <div className="flex flex-col items-center gap-3">
          <button
            type="button"
            onClick={() => onStageChange(savedPin ? 'unlock-pin' : 'login')}
            className="min-h-[44px] px-6 py-2.5 rounded-xl bg-[#C9A227] hover:bg-[#D8B238] text-[#0B3D2E] font-semibold text-sm transition-colors"
          >
            {t(language, 'continueBtn')}
          </button>
          <p className="text-xs text-white/60">{t(language, 'demoLabel')}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F6F8F7] flex flex-col lg:flex-row">
      {/* Desktop Left Brand Showcase */}
      <div className="hidden lg:flex lg:w-5/12 bg-[#0B3D2E] islamic-lattice text-white p-12 flex-col justify-between">
        <AlQamarLogo size="md" showText={true} darkSurface={true} />
        <div className="max-w-md">
          <p className="text-xs font-semibold tracking-wider uppercase text-[#E2C04D] mb-3">
            Islamic Digital Wallet · Pakistan
          </p>
          <h1 className="font-display font-bold text-4xl leading-tight text-balance">
            {t(language, 'brandFull')}
          </h1>
          <p className="font-urdu text-2xl text-[#E2C04D] mt-3">{t('ur', 'tagline')}</p>
          <p className="text-sm text-white/75 mt-4 leading-relaxed">
            Instant mobile transfers, zero-fee starter transactions, utility bill fetching, mobile
            packages, and Shariah-inspired Zakat & Sadqa giving in one unified wallet.
          </p>
        </div>
        <div className="flex items-center gap-3 text-xs text-white/70">
          <ShieldCheck className="w-4 h-4 text-[#C9A227]" />
          <span>256-bit PIN-protected demo environment · {t(language, 'demoLabel')}</span>
        </div>
      </div>

      {/* Right Interactive Auth Container */}
      <div className="flex-1 flex flex-col justify-between px-5 py-6 sm:px-10 lg:px-16">
        {/* Top bar: Mobile logo + Language toggle */}
        <div className="flex items-center justify-between max-w-md w-full mx-auto">
          <div className="lg:hidden">
            <AlQamarLogo size="sm" showText={true} />
          </div>
          <div className="hidden lg:block" />
          <button
            type="button"
            onClick={onToggleLanguage}
            className="min-h-[44px] px-3.5 py-2 rounded-xl border border-[#D8E2DD] bg-white hover:bg-[#F0F4F2] text-xs font-semibold text-[#0B3D2E] flex items-center gap-2 transition-colors"
          >
            <Globe className="w-4 h-4 text-[#C9A227]" />
            <span>{language === 'en' ? 'اردو' : 'English'}</span>
          </button>
        </div>

        <motion.div
          key={stage + pinStep}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2 }}
          className="w-full max-w-md mx-auto bg-white rounded-3xl border border-[#E2EAE6] shadow-sm p-6 sm:p-8 my-6"
        >
          {stage === 'login' && (
            <form onSubmit={handleLoginSubmit} className="space-y-5">
              <div>
                <h2 className="font-display font-bold text-2xl text-[#0E241C]">
                  {t(language, 'welcomeBack')}
                </h2>
                <p className="text-sm text-[#5D726A] mt-1">{t(language, 'enterMobile')}</p>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#3C5249] mb-1.5">
                  {t(language, 'enterMobile')}
                </label>
                <div className="relative flex items-center">
                  <span className="absolute left-3.5 text-sm font-mono font-semibold text-[#0B3D2E] flex items-center gap-1.5">
                    <Smartphone className="w-4 h-4 text-[#C9A227]" />
                    +92
                  </span>
                  <input
                    type="tel"
                    value={mobile}
                    onChange={(e) => setMobile(e.target.value)}
                    placeholder={t(language, 'mobilePlaceholder')}
                    className="w-full h-12 pl-20 pr-4 rounded-xl border border-[#D4DFDA] bg-[#F9FBFA] font-mono text-base text-[#0E241C] focus:outline-none focus:border-[#0B3D2E] focus:ring-2 focus:ring-[#0B3D2E]/15"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => setMobile('0300 4589120')}
                  className="mt-2 text-xs font-medium text-[#0B3D2E] underline underline-offset-4 hover:text-[#C9A227]"
                >
                  {t(language, 'demoFillMobile')}
                </button>
              </div>

              {error && <p className="text-xs font-medium text-red-600">{error}</p>}

              <button
                type="submit"
                className="w-full h-12 rounded-xl bg-[#0B3D2E] hover:bg-[#072A1F] text-white font-semibold text-sm flex items-center justify-center gap-2 transition-colors"
              >
                <span>{t(language, 'continueBtn')}</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <div className="pt-2 border-t border-[#EEF2F0]">
                <button
                  type="button"
                  onClick={handleBiometricLogin}
                  disabled={biometricScanning}
                  className="w-full h-12 rounded-xl border border-[#D8E2DD] bg-[#FBF6E6]/60 hover:bg-[#FBF6E6] text-[#0B3D2E] font-semibold text-sm flex items-center justify-center gap-2.5 transition-colors"
                >
                  <Fingerprint className={`w-5 h-5 text-[#C9A227] ${biometricScanning ? 'animate-pulse' : ''}`} />
                  <span>
                    {biometricScanning ? 'Verifying Biometrics...' : t(language, 'useBiometric')}
                  </span>
                </button>
              </div>
            </form>
          )}

          {stage === 'otp' && (
            <form onSubmit={handleOtpVerify} className="space-y-5">
              <div>
                <h2 className="font-display font-bold text-2xl text-[#0E241C]">
                  {t(language, 'otpTitle')}
                </h2>
                <p className="text-sm text-[#5D726A] mt-1">
                  {t(language, 'otpSubtitle')} <span className="font-mono font-semibold text-[#0B3D2E]">{mobile}</span>
                </p>
              </div>

              <div className="p-3 rounded-xl bg-[#FBF6E6] border border-[#E8D79C] text-xs font-medium text-[#7A5E0D] flex items-center justify-between">
                <span>{t(language, 'otpDemoHint')}</span>
                <button
                  type="button"
                  onClick={() => setOtp('1234')}
                  className="font-semibold underline text-[#0B3D2E]"
                >
                  Auto-fill
                </button>
              </div>

              <div>
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={4}
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                  placeholder="• • • •"
                  className="w-full h-14 text-center font-mono text-2xl tracking-[0.65em] rounded-xl border border-[#D4DFDA] bg-[#F9FBFA] text-[#0E241C] focus:outline-none focus:border-[#0B3D2E]"
                />
              </div>

              {error && <p className="text-xs font-medium text-red-600">{error}</p>}

              <button
                type="submit"
                className="w-full h-12 rounded-xl bg-[#0B3D2E] hover:bg-[#072A1F] text-white font-semibold text-sm flex items-center justify-center gap-2 transition-colors"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>{t(language, 'verifyOtp')}</span>
              </button>

              <div className="flex items-center justify-between text-xs text-[#5D726A]">
                <button
                  type="button"
                  onClick={() => onStageChange('login')}
                  className="min-h-[40px] font-medium hover:text-[#0B3D2E]"
                >
                  ← Change Number
                </button>
                <button
                  type="button"
                  disabled={resendSeconds > 0}
                  onClick={() => setResendSeconds(30)}
                  className="min-h-[40px] font-semibold text-[#0B3D2E] disabled:text-[#9AA8A2]"
                >
                  {resendSeconds > 0 ? `${t(language, 'resendOtp')} (${resendSeconds}s)` : t(language, 'resendOtp')}
                </button>
              </div>
            </form>
          )}

          {(stage === 'setup-pin' || stage === 'unlock-pin') && (
            <div className="space-y-5">
              <div className="text-center">
                <div className="w-12 h-12 rounded-2xl bg-[#0B3D2E]/10 text-[#0B3D2E] flex items-center justify-center mx-auto mb-3">
                  <Lock className="w-6 h-6" />
                </div>
                <h2 className="font-display font-bold text-xl text-[#0E241C]">
                  {stage === 'unlock-pin'
                    ? t(language, 'unlockTitle')
                    : t(language, 'createPinTitle')}
                </h2>
                <p className="text-xs text-[#5D726A] mt-1">
                  {stage === 'unlock-pin'
                    ? t(language, 'unlockSubtitle')
                    : pinStep === 'create'
                    ? t(language, 'createPinSubtitle')
                    : t(language, 'confirmPinSubtitle')}
                </p>
              </div>

              <div className={`flex items-center justify-center gap-4 py-2 ${error ? 'animate-shake' : ''}`}>
                {[0, 1, 2, 3].map((i) => (
                  <div
                    key={i}
                    className={`w-4 h-4 rounded-full transition-all ${
                      i < pinInput.length
                        ? 'bg-[#0B3D2E] ring-4 ring-[#C9A227]/30 scale-110'
                        : 'bg-[#E2E8E5] border border-[#C6D2CD]'
                    }`}
                  />
                ))}
              </div>

              {error ? (
                <p className="text-center text-xs font-medium text-red-600">{error}</p>
              ) : (
                stage === 'unlock-pin' && (
                  <p className="text-center text-xs text-[#6A7D76]">Demo PIN: {savedPin}</p>
                )
              )}

              <div className="grid grid-cols-3 gap-2.5 max-w-[280px] mx-auto">
                {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => handlePinPad(d)}
                    className="h-12 rounded-2xl bg-[#F6F8F7] hover:bg-[#EAF0ED] active:scale-95 font-mono text-lg font-semibold text-[#0E241C] transition-all"
                  >
                    {d}
                  </button>
                ))}
                {stage === 'unlock-pin' ? (
                  <button
                    type="button"
                    onClick={handleBiometricLogin}
                    title={t(language, 'useBiometric')}
                    className="h-12 rounded-2xl bg-[#FBF6E6] hover:bg-[#F5E9C4] text-[#8C6E12] flex items-center justify-center"
                  >
                    <Fingerprint className="w-6 h-6" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => onStageChange('login')}
                    className="h-12 rounded-2xl bg-[#F6F8F7] text-xs font-medium text-[#5D726A]"
                  >
                    Back
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => handlePinPad('0')}
                  className="h-12 rounded-2xl bg-[#F6F8F7] hover:bg-[#EAF0ED] active:scale-95 font-mono text-lg font-semibold text-[#0E241C] transition-all"
                >
                  0
                </button>
                <button
                  type="button"
                  onClick={() => setPinInput((p) => p.slice(0, -1))}
                  className="h-12 rounded-2xl bg-[#F6F8F7] hover:bg-[#EAF0ED] text-sm font-semibold text-[#52665E]"
                >
                  ⌫
                </button>
              </div>

              {stage === 'unlock-pin' && (
                <div className="text-center pt-1">
                  <button
                    type="button"
                    onClick={() => onStageChange('login')}
                    className="text-xs font-medium text-[#0B3D2E] hover:underline"
                  >
                    Sign in with another mobile number
                  </button>
                </div>
              )}
            </div>
          )}
        </motion.div>

        <p className="text-center text-xs text-[#6A7D76]">
          {t(language, 'brandFull')} · {t(language, 'demoLabel')}
        </p>
      </div>
    </div>
  );
};
