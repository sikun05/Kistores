// src/pages/Checkout.tsx

import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCartStore } from '@/store/cartStore';
import { useUIStore } from '@/store/uiStore';
import { useT } from '@/hooks/useT';
import { formatPrice, DELIVERY_CHARGE } from '@/utils/format';
import { placeOrder } from '@/api/client';
import type { DeliveryMode, CustomerForm } from '@/types';
import styles from './Checkout.module.css';

type FormErrors = Partial<Record<keyof CustomerForm, string>>;

export default function Checkout() {
  const t = useT();
  const language = useUIStore((s) => s.language);
  const navigate = useNavigate();
  const { items, subtotal, clearCart } = useCartStore();

  const [mode, setMode] = useState<DeliveryMode>('delivery');
  const [form, setForm] = useState<CustomerForm>({
    name: '',
    email: '',
    phone: '',
    address: '',
    notes: '',
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState('');

  const deliveryFee = mode === 'delivery' ? DELIVERY_CHARGE : 0;
  const total = subtotal() + deliveryFee;

  if (items.length === 0) {
    navigate('/');
    return null;
  }

  const validate = (): boolean => {
    const e: FormErrors = {};
    if (!form.name.trim()) e.name = t('nameRequired');
    if (!form.email.trim()) e.email = t('emailRequired');
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = t('emailInvalid');
    if (!form.phone.trim()) e.phone = t('phoneRequired');
    else if (!/^[6-9]\d{9}$/.test(form.phone.replace(/\s/g, ''))) e.phone = t('phoneInvalid');
    if (mode === 'delivery' && !form.address.trim()) e.address = t('addressRequired');
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleChange = (field: keyof CustomerForm) => (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    setForm((f) => ({ ...f, [field]: e.target.value }));
    if (errors[field]) setErrors((er) => ({ ...er, [field]: undefined }));
  };

  const handleSubmit = async () => {
    if (!validate()) return;
    setLoading(true);
    setApiError('');
    try {
      const res = await placeOrder({
        items: items.map((i) => ({ productId: i.product.id, quantity: i.quantity })),
        deliveryMode: mode,
        customer: form,
      });
      navigate(`/verify/${res.orderRef}`);
    } catch (err) {
      // Demo mode: generate a fake order ref
      const fakeRef = 'KIS' + Date.now().toString(36).toUpperCase();
      navigate(`/verify/${fakeRef}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page">
      <div className="bg-mesh" />
      <div className="container">
        <h1 className={styles.title}>{t('checkout')}</h1>

        <div className={styles.layout}>
          {/* Left: Form */}
          <div className={styles.formCol}>
            {/* Delivery mode */}
            <div className={`glass ${styles.section}`}>
              <h2 className={styles.sectionTitle}>
                📦 {language === 'hi' ? 'डिलीवरी विकल्प' : 'Delivery Option'}
              </h2>
              <div className="toggle-group">
                <button
                  className={`toggle-option ${mode === 'delivery' ? 'active' : ''}`}
                  onClick={() => setMode('delivery')}
                >
                  🚴 {t('delivery')}
                </button>
                <button
                  className={`toggle-option ${mode === 'pickup' ? 'active' : ''}`}
                  onClick={() => setMode('pickup')}
                >
                  🏪 {t('selfPickup')}
                </button>
              </div>
              <p className={styles.modeDesc}>
                {mode === 'delivery' ? t('deliveryDesc') : t('pickupDesc')}
              </p>
            </div>

            {/* Customer details */}
            <div className={`glass ${styles.section}`}>
              <h2 className={styles.sectionTitle}>👤 {t('yourDetails')}</h2>

              <div className={styles.formGrid}>
                <div className={styles.formGroup}>
                  <label className="input-label">{t('fullName')}</label>
                  <input
                    className={`input-field ${errors.name ? 'error' : ''}`}
                    placeholder={language === 'hi' ? 'जैसे: राहुल शर्मा' : 'e.g. Rahul Sharma'}
                    value={form.name}
                    onChange={handleChange('name')}
                  />
                  {errors.name && <p className="input-error">{errors.name}</p>}
                </div>

                <div className={styles.formGroup}>
                  <label className="input-label">{t('phoneNumber')}</label>
                  <input
                    className={`input-field ${errors.phone ? 'error' : ''}`}
                    placeholder="9876543210"
                    type="tel"
                    maxLength={10}
                    value={form.phone}
                    onChange={handleChange('phone')}
                  />
                  {errors.phone && <p className="input-error">{errors.phone}</p>}
                </div>

                <div className={`${styles.formGroup} ${styles.fullSpan}`}>
                  <label className="input-label">{t('emailAddress')}</label>
                  <input
                    className={`input-field ${errors.email ? 'error' : ''}`}
                    placeholder="you@example.com"
                    type="email"
                    value={form.email}
                    onChange={handleChange('email')}
                  />
                  {errors.email && <p className="input-error">{errors.email}</p>}
                </div>

                {mode === 'delivery' && (
                  <div className={`${styles.formGroup} ${styles.fullSpan}`}>
                    <label className="input-label">{t('deliveryAddress')}</label>
                    <input
                      className={`input-field ${errors.address ? 'error' : ''}`}
                      placeholder={language === 'hi' ? 'पूरा पता दर्ज करें...' : 'House no., street, area...'}
                      value={form.address}
                      onChange={handleChange('address')}
                    />
                    {errors.address && <p className="input-error">{errors.address}</p>}
                  </div>
                )}

                <div className={`${styles.formGroup} ${styles.fullSpan}`}>
                  <label className="input-label">{t('notes')}</label>
                  <textarea
                    className="input-field"
                    placeholder={t('notesPlaceholder')}
                    rows={3}
                    value={form.notes}
                    onChange={handleChange('notes')}
                    style={{ resize: 'vertical' }}
                  />
                </div>
              </div>
            </div>

            {apiError && (
              <div className={styles.apiError}>{apiError}</div>
            )}
          </div>

          {/* Right: Summary */}
          <div className={styles.summaryCol}>
            <div className={`glass ${styles.summaryCard}`}>
              <h2 className={styles.sectionTitle}>🧾 {t('orderSummary')}</h2>

              <ul className={styles.itemList}>
                {items.map((item) => (
                  <li key={item.product.id} className={styles.lineItem}>
                    <span className={styles.lineEmoji}>{item.product.emoji}</span>
                    <span className={styles.lineName}>
                      {language === 'hi' ? item.product.nameHi : item.product.name}
                      <span className={styles.lineQty}> × {item.quantity}</span>
                    </span>
                    <span className={styles.linePrice}>
                      {formatPrice(item.product.price * item.quantity)}
                    </span>
                  </li>
                ))}
              </ul>

              <div className="divider" />

              <div className={styles.totals}>
                <div className={styles.totalRow}>
                  <span>{t('subtotal')}</span>
                  <span>{formatPrice(subtotal())}</span>
                </div>
                <div className={styles.totalRow}>
                  <span>{t('deliveryCharge')}</span>
                  <span className={deliveryFee === 0 ? styles.free : ''}>
                    {deliveryFee === 0 ? t('free') : formatPrice(deliveryFee)}
                  </span>
                </div>
                <div className={`${styles.totalRow} ${styles.grandTotal}`}>
                  <span>{t('total')}</span>
                  <strong>{formatPrice(total)}</strong>
                </div>
              </div>

              <button
                className="btn btn-primary btn-lg"
                style={{ width: '100%', marginTop: 16 }}
                onClick={handleSubmit}
                disabled={loading}
              >
                {loading ? (
                  <><div className="spinner" style={{ width: 18, height: 18 }} /> {t('placingOrder')}</>
                ) : (
                  `${t('placeOrder')} →`
                )}
              </button>

              <p className={styles.note}>
                {language === 'hi'
                  ? '📱 ऑर्डर के बाद आपको OTP मिलेगा'
                  : '📱 You\'ll receive an OTP to confirm your order'}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
