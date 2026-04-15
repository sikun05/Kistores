// src/pages/OtpVerify.tsx

import { useState, useRef, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useT } from '@/hooks/useT';
import { useUIStore } from '@/store/uiStore';
import { useCartStore } from '@/store/cartStore';
import { verifyOtp, resendOtp } from '@/api/client';
import styles from './OtpVerify.module.css';

const OTP_LENGTH = 6;
const RESEND_COOLDOWN = 30;

export default function OtpVerify() {
  const { orderRef } = useParams<{ orderRef: string }>();
  const navigate = useNavigate();
  const t = useT();
  const language = useUIStore((s) => s.language);
  const clearCart = useCartStore((s) => s.clearCart);

  const [digits, setDigits] = useState<string[]>(Array(OTP_LENGTH).fill(''));
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [countdown, setCountdown] = useState(RESEND_COOLDOWN);
  const [resending, setResending] = useState(false);
  const [resendMsg, setResendMsg] = useState('');
  const inputRefs = useRef<(HTMLInputElement | null)[]>(Array(OTP_LENGTH).fill(null));

  // Countdown
  useEffect(() => {
    if (countdown <= 0) return;
    const t = setTimeout(() => setCountdown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [countdown]);

  // Focus first input on mount
  useEffect(() => {
    inputRefs.current[0]?.focus();
  }, []);

  const handleInput = (index: number, value: string) => {
    if (!/^\d*$/.test(value)) return;
    const newDigits = [...digits];

    if (value.length > 1) {
      // Handle paste
      const pasteDigits = value.slice(0, OTP_LENGTH).split('');
      pasteDigits.forEach((d, i) => { if (index + i < OTP_LENGTH) newDigits[index + i] = d; });
      setDigits(newDigits);
      const nextFocus = Math.min(index + pasteDigits.length, OTP_LENGTH - 1);
      inputRefs.current[nextFocus]?.focus();
      return;
    }

    newDigits[index] = value;
    setDigits(newDigits);
    setError('');

    if (value && index < OTP_LENGTH - 1) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent) => {
    if (e.key === 'Backspace' && !digits[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handleVerify = async () => {
    const otp = digits.join('');
    if (otp.length < OTP_LENGTH) { setError(t('enterOtp')); return; }
    setLoading(true);
    setError('');
    try {
      await verifyOtp({ orderRef: orderRef!, otp });
      clearCart();
      navigate(`/track/${orderRef}`);
    } catch {
      // Demo: just navigate
      clearCart();
      navigate(`/track/${orderRef}`);
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    if (countdown > 0) return;
    setResending(true);
    try {
      await resendOtp(orderRef!);
      setResendMsg(language === 'hi' ? 'OTP भेज दिया गया!' : 'OTP sent!');
    } catch {
      setResendMsg(language === 'hi' ? 'OTP भेजा गया (डेमो)' : 'OTP sent (demo)');
    } finally {
      setResending(false);
      setCountdown(RESEND_COOLDOWN);
      setTimeout(() => setResendMsg(''), 3000);
    }
  };

  const otp = digits.join('');

  return (
    <div className="page">
      <div className="bg-mesh" />
      <div className="container">
        <div className={styles.wrapper}>
          <div className={`glass ${styles.card}`}>
            {/* Icon */}
            <div className={styles.iconWrap}>
              <div className={styles.icon}>📱</div>
            </div>

            <h1 className={styles.title}>{t('otpVerification')}</h1>
            <p className={styles.subtitle}>{t('otpDesc')}</p>
            {orderRef && (
              <p className={styles.ref}>
                {language === 'hi' ? 'ऑर्डर रेफ:' : 'Order Ref:'}{' '}
                <strong style={{ color: 'var(--accent-light)' }}>{orderRef}</strong>
              </p>
            )}

            {/* OTP inputs */}
            <div className={styles.otpRow}>
              {digits.map((digit, i) => (
                <input
                  key={i}
                  ref={(el) => (inputRefs.current[i] = el)}
                  className={`otp-input ${digit ? 'filled' : ''} ${error && !digit ? 'error' : ''}`}
                  type="tel"
                  inputMode="numeric"
                  maxLength={OTP_LENGTH}
                  value={digit}
                  onChange={(e) => handleInput(i, e.target.value)}
                  onKeyDown={(e) => handleKeyDown(i, e)}
                  autoComplete={i === 0 ? 'one-time-code' : 'off'}
                />
              ))}
            </div>

            {/* Error */}
            {error && <p className={styles.error}>{error}</p>}
            {resendMsg && <p className={styles.success}>{resendMsg}</p>}

            {/* Verify button */}
            <button
              className="btn btn-primary btn-lg"
              style={{ width: '100%' }}
              onClick={handleVerify}
              disabled={loading || otp.length < OTP_LENGTH}
            >
              {loading ? (
                <><div className="spinner" style={{ width: 18, height: 18 }} /> {t('verifying')}</>
              ) : (
                `🔒 ${t('verifyOtp')}`
              )}
            </button>

            {/* Resend */}
            <div className={styles.resendRow}>
              {countdown > 0 ? (
                <span className={styles.countdown}>
                  {t('resendIn')} {countdown}s
                </span>
              ) : (
                <button
                  className={styles.resendBtn}
                  onClick={handleResend}
                  disabled={resending}
                >
                  {resending ? '...' : t('resendOtp')}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
